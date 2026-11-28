import os
import json
from pathlib import Path
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pandas as pd
import numpy as np
import joblib

app = FastAPI(
    title="RiskTrace ML Service",
    description="XGBoost Vulnerability Risk Prioritization & CISA KEV Membership Prediction Engine",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = BASE_DIR / "risktrace_artifacts"
MODEL_PATH = ARTIFACTS_DIR / "risktrace_xgb_pipeline.joblib"
CONFIG_PATH = ARTIFACTS_DIR / "model_config.json"

# Global state
pipeline = None
model_config = {}
SELECTED_THRESHOLD = 0.6086586117744446

INPUT_FEATURES = [
    "cvss_score",
    "epss",
    "percentile",
    "created_year",
    "description_length",
    "cvss_version",
    "cvss_severity",
    "cwe_category",
    "cpe_part",
    "vendor",
    "product",
    "status",
]

@app.on_event("startup")
def load_model():
    global pipeline, model_config, SELECTED_THRESHOLD
    if CONFIG_PATH.exists():
        with open(CONFIG_PATH, "r", encoding="utf-8") as f:
            model_config = json.load(f)
            SELECTED_THRESHOLD = model_config.get("selected_threshold", SELECTED_THRESHOLD)
            print(f"[RiskTrace ML] Loaded model config with threshold {SELECTED_THRESHOLD}")

    if MODEL_PATH.exists():
        try:
            pipeline = joblib.load(MODEL_PATH)
            print(f"[RiskTrace ML] Successfully loaded XGBoost pipeline from {MODEL_PATH}")
        except Exception as e:
            print(f"[RiskTrace ML] Error loading joblib pipeline: {e}")
            pipeline = None
    else:
        print(f"[RiskTrace ML] Warning: Model file not found at {MODEL_PATH}")

class VulnerabilityRecord(BaseModel):
    cve_id: Optional[str] = None
    cvss_score: Optional[float] = 5.0
    epss: Optional[float] = 0.05
    percentile: Optional[float] = 0.50
    created_year: Optional[int] = 2023
    description_length: Optional[int] = 120
    cvss_version: Optional[str] = "3.1"
    cvss_severity: Optional[str] = "MEDIUM"
    cwe_category: Optional[str] = "UNKNOWN"
    cpe_part: Optional[str] = "a"
    vendor: Optional[str] = "unknown"
    product: Optional[str] = "unknown"
    status: Optional[str] = "Analyzed"

class PredictionRequest(BaseModel):
    vulnerabilities: List[VulnerabilityRecord]

class PredictionResponse(BaseModel):
    cve_id: Optional[str] = None
    kev_membership_score: float
    predicted_kev_membership: int
    model_prediction: str
    risk_level: str
    priority_tier: str
    explanation: str

class BatchPredictionResponse(BaseModel):
    model_name: str
    threshold_used: float
    total_processed: int
    kev_positive_count: int
    predictions: List[PredictionResponse]

@app.get("/health")
def health_check():
    return {
        "status": "healthy" if pipeline is not None else "degraded (pipeline not loaded)",
        "model_loaded": pipeline is not None,
        "selected_threshold": SELECTED_THRESHOLD,
        "metrics": {
            "test_roc_auc": model_config.get("test_roc_auc", 0.9524),
            "test_pr_auc": model_config.get("test_pr_auc", 0.3154),
            "test_precision": model_config.get("test_precision", 0.3088),
            "test_recall": model_config.get("test_recall", 0.4228),
            "test_f1": model_config.get("test_f1", 0.3569),
            "test_accuracy": 0.9924,
        },
        "target": "in_kev (CISA Known Exploited Vulnerability catalogue membership)",
    }

@app.post("/predict", response_model=BatchPredictionResponse)
def predict(request: PredictionRequest):
    if not request.vulnerabilities:
        return BatchPredictionResponse(
            model_name=model_config.get("model_name", "RiskTrace XGBoost KEV Classifier"),
            threshold_used=SELECTED_THRESHOLD,
            total_processed=0,
            kev_positive_count=0,
            predictions=[],
        )

    data_dicts = []
    for v in request.vulnerabilities:
        data_dicts.append({
            "cvss_score": v.cvss_score if v.cvss_score is not None else 5.0,
            "epss": v.epss if v.epss is not None else 0.05,
            "percentile": v.percentile if v.percentile is not None else 0.50,
            "created_year": v.created_year if v.created_year is not None else 2023,
            "description_length": v.description_length if v.description_length is not None else 100,
            "cvss_version": str(v.cvss_version or "3.1"),
            "cvss_severity": str(v.cvss_severity or "MEDIUM").upper(),
            "cwe_category": str(v.cwe_category or "UNKNOWN"),
            "cpe_part": str(v.cpe_part or "a"),
            "vendor": str(v.vendor or "unknown").lower(),
            "product": str(v.product or "unknown").lower(),
            "status": str(v.status or "Analyzed"),
        })

    df = pd.DataFrame(data_dicts)[INPUT_FEATURES]

    if pipeline is not None:
        try:
            probabilities = pipeline.predict_proba(df)[:, 1]
        except Exception as e:
            print(f"[RiskTrace ML] Inference failed with pipeline: {e}, using heuristic")
            probabilities = fallback_score(df)
    else:
        probabilities = fallback_score(df)

    results = []
    kev_count = 0
    for idx, (prob, v) in enumerate(zip(probabilities, request.vulnerabilities)):
        score = float(prob)
        is_kev = int(score >= SELECTED_THRESHOLD)
        if is_kev:
            kev_count += 1
            pred_label = "KEV-like"
            priority = "P1_CRITICAL"
            risk_lvl = "CRITICAL"
            explanation = (
                f"Flagged as KEV-like ({score*100:.1f}% confidence). Vulnerability profile strongly matches "
                f"CISA Known Exploited Vulnerabilities pattern with elevated EPSS ({v.epss or 0:.4f}) and CVSS ({v.cvss_score or 0:.1f})."
            )
        else:
            pred_label = "Standard"
            if score >= 0.35 or (v.cvss_score and v.cvss_score >= 8.5):
                priority = "P2_HIGH"
                risk_lvl = "HIGH"
                explanation = f"High severity risk with moderate exploitation likelihood ({score*100:.1f}%)."
            elif score >= 0.15 or (v.cvss_score and v.cvss_score >= 5.5):
                priority = "P3_MEDIUM"
                risk_lvl = "MEDIUM"
                explanation = f"Moderate risk level with low exploitation likelihood ({score*100:.1f}%)."
            else:
                priority = "P4_LOW"
                risk_lvl = "LOW"
                explanation = f"Standard low-priority vulnerability ({score*100:.1f}%)."

        results.append(PredictionResponse(
            cve_id=v.cve_id,
            kev_membership_score=round(score, 4),
            predicted_kev_membership=is_kev,
            model_prediction=pred_label,
            risk_level=risk_lvl,
            priority_tier=priority,
            explanation=explanation,
        ))

    return BatchPredictionResponse(
        model_name=model_config.get("model_name", "RiskTrace XGBoost KEV Classifier"),
        threshold_used=SELECTED_THRESHOLD,
        total_processed=len(results),
        kev_positive_count=kev_count,
        predictions=results,
    )

def fallback_score(df: pd.DataFrame) -> np.ndarray:
    scores = []
    for _, row in df.iterrows():
        epss = float(row.get("epss", 0.05))
        pct = float(row.get("percentile", 0.5))
        cvss = float(row.get("cvss_score", 5.0)) / 10.0
        sev = str(row.get("cvss_severity", "MEDIUM")).upper()

        sev_weight = {"CRITICAL": 0.25, "HIGH": 0.15, "MEDIUM": 0.05, "LOW": 0.01}.get(sev, 0.05)
        raw = (epss * 0.45) + (pct * 0.25) + (cvss * 0.15) + sev_weight
        scores.append(min(0.9999, max(0.0001, raw)))
    return np.array(scores)
