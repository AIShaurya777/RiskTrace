# RiskTrace

RiskTrace is a software supply-chain analysis application. It scans a public GitHub repository, inventories dependencies from supported manifests, checks packages against OSV.dev, and prioritizes vulnerability findings using a KEV-membership model and risk scoring.

## Live projects

- **Application:** [risk-trace.vercel.app](https://risk-trace.vercel.app)
- **Project website:** [aishaurya777.github.io/RiskTrace](https://aishaurya777.github.io/RiskTrace/)
- **Backend health:** [risktrace-backend.onrender.com/health](https://risktrace-backend.onrender.com/health)

## How a scan works

1. The user submits a public GitHub repository URL from the web application.
2. The Fastify API validates the URL, retrieves repository metadata, and clones the repository for inspection.
3. The scanner discovers supported dependency manifests and extracts package names, versions, ecosystems, and direct/indirect status where available.
4. The backend queries OSV.dev for known vulnerability records and severity information.
5. The backend asks the Python ML service to score vulnerability records for CISA KEV membership. If the ML call is unavailable, the backend uses its fallback scoring path.
6. Prisma saves the repository, scan, dependency, and vulnerability records in PostgreSQL. The web application displays the results and can reload saved scans from history.

The model estimates KEV-catalogue membership from vulnerability features. Its prediction supplements advisory data; it is not a guarantee that a vulnerability is being exploited.

## Deployment architecture

- **Vercel:** React and Vite application (`code/frontend`).
- **Render:** Fastify API (`code/backend`) and FastAPI/XGBoost service (`code/ml-service`).
- **Neon:** PostgreSQL database. The backend uses `DATABASE_URL` for runtime queries and `DIRECT_URL` for Prisma migrations.
- **GitHub Pages:** Static project website from `github-pages/`, deployed by the workflow in `.github/workflows/deploy-pages.yml`.

The browser calls the backend over HTTPS. The backend communicates with Neon, GitHub, OSV.dev, and the ML service. Database credentials and API tokens belong in server-side environment settings, never in the Vite frontend.

For service setup, environment variables, migrations, and local development, see [`code/README.md`](./code/README.md).

## Repository structure

```text
RiskTrace/
├── .github/workflows/             # GitHub Pages deployment workflow
├── code/
│   ├── backend/                   # Fastify API, Prisma schema, and migrations
│   ├── frontend/                  # React, TypeScript, and Vite application
│   ├── ml-service/               # FastAPI service and trained model artifacts
│   ├── docker-compose.yml         # Local PostgreSQL, ML, API, and frontend stack
│   ├── .env.example               # Local environment example
│   └── README.md                  # Setup, architecture, API, and deployment details
├── deliverables/
│   ├── final-report.pdf
│   ├── project-presentation.pdf
│   ├── project-presentation.pptx
│   └── final-report-source-tex/   # Editable report source and required artwork
├── docs/
│   ├── diagrams/                 # System and UML diagrams
│   ├── gantt-chart-risktrace.pdf
│   └── risktrace-manual-test-cases.pdf
├── github-pages/                 # Static project website
├── journals/                     # Team contribution journals
├── proposal/                     # Project proposal and proposal presentation
├── prototype/                    # Prototype report, presentation, and LaTeX source
└── README.md
```

## Supported dependency manifests

| Ecosystem | Manifest files |
|---|---|
| npm | `package.json`, `package-lock.json` |
| PyPI | `requirements.txt`, `pyproject.toml` |
| Go | `go.mod` |

The dependency depth and version accuracy depend on the manifest or lockfile available in the scanned repository.

## Model evaluation

The checked-in training work records a chronological evaluation split: 2010–2020 for training, 2021 for validation, and 2022–2023 for testing. On that test set, the reported XGBoost metrics are ROC-AUC 95.24%, PR-AUC 31.54%, precision 30.88%, recall 42.28%, F1 35.69%, and accuracy 99.24%. The data is class-imbalanced, so accuracy alone should not be used to judge model quality. These are training/evaluation results, not a claim of production detection accuracy.

## Team

| Name | Roll Number |
|---|---|
| Shaurya Sangwan | 1024030462 |
| Abhishek Batra | 1024030463 |
| Sushain Sharma | 1024030439 |