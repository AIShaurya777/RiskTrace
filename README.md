# RiskTrace

RiskTrace is a supply chain risk analysis tool for open-source software dependencies. It scans a GitHub repository, extracts direct and transitive dependencies, matches them against known vulnerability databases, and produces a risk score with actionable recommendations.

## Links
- live-site: https://risk-trace.vercel.app
- github-pages: https://aishaurya777.github.io/RiskTrace/

## Team

| Name | Roll Number |
|------|-------------|
| Shaurya Sangwan | 1024030462 |
| Abhishek Batra | 1024030463 |
| Sushain Sharma | 1024030439 |

## Directory Structure

```
RiskTrace/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml        # GitHub Pages deployment workflow
├── code/
│   ├── backend/                    # Node.js + Prisma + PostgreSQL API
│   ├── frontend/                   # React + Vite + Tailwind UI
│   ├── ml-service/                 # Python 3.11 + FastAPI + XGBoost KEV Prioritization microservice
│   │   ├── app/                    # FastAPI application & endpoints
│   │   ├── risktrace_artifacts/    # Trained XGBoost pipeline (.joblib) & model configuration
│   │   ├── training/               # Offline model research & training notebook (Software_eng.ipynb)
│   │   ├── Dockerfile
│   │   └── requirements.txt
│   ├── docker-compose.yml          # Multi-container Docker setup (Postgres + ML + Backend + Frontend)
│   ├── .env.example
│   └── README.md                   # Code-specific setup instructions
├── docs/
│   ├── diagrams/                   # UML & architecture diagrams (activity, architecture, data-flow, ER, use-case)
│   └── gantt-chart-risktrace.xlsx  # Project Gantt chart
├── deliverables/                  # Final report and presentation
│   ├── final-report.pdf
│   ├── project-presentation.pdf
│   └── final-report-source/       # Editable LaTeX source and artwork
├── github-pages/                   # GitHub Pages project website (HTML/CSS/JS)
├── journals/                       # Individual contribution logs per team member
├── proposal/                       # Project proposal (LaTeX + PDF)
├── prototype/                      # Prototype report and LaTeX source
└── README.md
```

## Datasets & ML Ground Truth

- [OSS Vulnerabilities Dataset (Kaggle)](https://www.kaggle.com/datasets/japkeeratsingh/oss-vulnerabilities/data)
- [CISA Known Exploited Vulnerabilities (KEV) Catalogue](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
- [FIRST Exploit Prediction Scoring System (EPSS)](https://www.first.org/epss/)
- [NVD NIST Annual Feeds (2002–2023)](https://nvd.nist.gov/vuln/data-feeds)
- [Malicious Software Packages Dataset (DataDog)](https://github.com/DataDog/malicious-software-packages-dataset)

## Machine Learning Results

- **Model:** XGBoost Classifier with `scale_pos_weight=160.02`
- **Chronological Split:** 2010–2020 (Train: 106,916), 2021 (Validation: 20,154), 2022–2023 (Test: 29,872)
- **Optimal Decision Threshold:** `0.6086586`
- **Test Metrics:** ROC-AUC: **95.24%**, PR-AUC: **31.54%**, Accuracy: **99.24%**, Precision: **30.88%**, Recall: **42.28%**, F1-score: **35.69%**

## Code

For the full source code and setup instructions, refer to the [`code/`](./code/) directory. It contains the backend (Node.js + Prisma + PostgreSQL), frontend (React + Vite), and ML service (Python + FastAPI + XGBoost) applications along with Docker configuration.
