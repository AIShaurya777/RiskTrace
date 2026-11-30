# RiskTrace application

This folder contains the four-service local application: a Vite frontend, Fastify API, Python ML service, and PostgreSQL database. The API uses Prisma for persistence and runs the checked-in migrations before starting in Docker.

## Components

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS | Repository submission, scan history, and result views |
| API | Node.js, TypeScript, Fastify | GitHub collection, manifest parsing, OSV matching, scoring, and API routes |
| ML service | Python, FastAPI, XGBoost, scikit-learn | Vulnerability feature scoring and KEV-membership prioritization |
| Database | PostgreSQL, Prisma | Repositories, scans, dependencies, and vulnerability records |

## Scan pipeline

1. The API validates a public GitHub repository URL, obtains repository metadata, and shallow-clones the repository.
2. The explorer finds supported manifests: npm (`package.json`, `package-lock.json`), Python (`requirements.txt`, `pyproject.toml`), and Go (`go.mod`).
3. Ecosystem parsers normalize dependency names, versions, and direct/indirect metadata when the source manifest provides it.
4. The vulnerability matcher queries OSV.dev and associates advisory records with dependencies.
5. The API calls the ML service at `/predict` to enrich vulnerability records with KEV-membership estimates and priority tiers. If that service is unavailable, the backend falls back to its local heuristic.
6. Prisma stores completed scan results in PostgreSQL. The frontend can list prior scans and reload their details.

## Run locally with Docker Compose

### Prerequisites

- Docker Desktop with Docker Compose
- Node.js and npm only if running a service outside Docker
- A GitHub token is optional; it can raise GitHub API rate limits

### Start the complete stack

From PowerShell:

```powershell
cd code
Copy-Item .env.example .env
# Optionally edit .env and set GITHUB_TOKEN.
docker compose up --build
```

The services are available at:

- Frontend: <http://localhost:5173>
- API health: <http://localhost:3001/health>
- API scans: <http://localhost:3001/api/scans>
- ML health: <http://localhost:8000/health>
- PostgreSQL: `localhost:5432`

The Compose API starts after PostgreSQL and the ML service report healthy. Its container runs `npx prisma migrate deploy` before starting Fastify.

Stop the stack with `Ctrl+C`. To stop and remove containers while retaining the named database volume, run `docker compose down` from `code/`.

## Environment variables

| Variable | Used by | Purpose |
|---|---|---|
| `DATABASE_URL` | Backend / Prisma | PostgreSQL URL for application queries |
| `DIRECT_URL` | Prisma CLI | Direct PostgreSQL connection used for migrations |
| `PORT` | Backend or ML service | HTTP listen port; Render provides this in deployment |
| `HOST` | Backend or ML service | Listen host; use `0.0.0.0` in containers |
| `GITHUB_TOKEN` | Backend | Optional token for GitHub API access |
| `ML_SERVICE_URL` | Backend | Base URL of the ML service; the backend appends `/predict` |
| `VITE_API_URL` | Vite development server | Optional backend target for the local Vite proxy; it is not a secret |

The Compose file configures its internal database and ML service URLs. For Render, set `DATABASE_URL`, `DIRECT_URL`, `ML_SERVICE_URL`, and any `GITHUB_TOKEN` in the backend service environment. Use a Neon pooled URL for `DATABASE_URL` and a direct URL for `DIRECT_URL`. Never put database URLs or tokens in frontend variables or commit them to Git.

## Production deployment settings

### Render ML service

- Root directory: `code/ml-service`
- Runtime: Python 3
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/health`

The `risktrace_artifacts/` model files must be present in the repository for the trained pipeline to load.

### Render backend service

- Root directory: `code/backend`
- Runtime: Docker; use `code/backend/Dockerfile`
- Required environment: `DATABASE_URL`, `DIRECT_URL`, `ML_SERVICE_URL`
- Optional environment: `GITHUB_TOKEN`

The Docker startup command applies migrations before launching the API. If the migration command fails, the API does not start successfully.

### Vercel frontend

- Root directory: `code/frontend`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://<backend-service>.onrender.com` (no trailing slash)

`VITE_` variables are included in the browser build. Only use this prefix for values safe to expose publicly, such as the backend base URL.

### GitHub Pages project website

The static information site is in `github-pages/`. The workflow at `.github/workflows/deploy-pages.yml` publishes that folder when changes are pushed to `main`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health check |
| POST | `/api/scans` | Submit and run a repository scan |
| GET | `/api/scans` | List saved scans |
| GET | `/api/scans/:id` | Read one saved scan |
| GET | `/api/scans/:id/dependencies` | Read scan dependencies |
| GET | `/api/scans/:id/vulnerabilities` | Read scan vulnerabilities |
| GET | `/api/repositories` | List saved repositories |

Example scan request:

```http
POST /api/scans
Content-Type: application/json

{"repositoryUrl":"https://github.com/expressjs/express"}
```

## Database migrations

Migration files are under `backend/prisma/migrations/`. For local development, use `npx prisma migrate dev` against a development database to create a new migration. For deployment, use `npx prisma migrate deploy` to apply committed migrations. The Docker backend runs the deploy command automatically at startup.

## Model evaluation

The training materials record an XGBoost KEV-membership classifier evaluated on a chronological test split. Reported metrics are ROC-AUC 0.9524, PR-AUC 0.3154, precision 0.3088, recall 0.4228, and accuracy 0.9924. The model output is a prioritization estimate, not proof of exploitation. If the trained artifact is missing or the ML service is unavailable, the system has fallback scoring paths.