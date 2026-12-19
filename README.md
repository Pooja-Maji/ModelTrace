# ModelTrace

ModelTrace is a customer-side model behaviour monitoring and change-attribution platform. It uses repeatable canary tests to compare model responses across model versions, detect behavioural changes, and present evidence that helps users investigate those changes.

## What ModelTrace currently demonstrates

- **Canary test management:** create, view, and delete test cases with expected responses.
- **Version-based test runs:** execute the same canary tests against selected model versions.
- **Behavioural change detection:** compare a candidate run with a baseline run and identify changed responses and newly failing tests.
- **Run history:** review previous test runs and inspect their detailed results.
- **Diagnostics:** view expected and actual responses, test status, model version, and available run evidence.
- **Dashboard:** view service/database health and summaries of test and run activity.

## Demo scenario

The current demonstration uses a mock model provider so the behaviour change is deterministic and easy to reproduce:

1. The `mock-v1` model returns **Paris** for the capital-city canary test. The test expects Paris, so it passes.
2. The `mock-v2` model returns **London** for the same test. The test fails.
3. ModelTrace compares the runs and highlights the changed response and newly failing test.

This demonstrates the monitoring and comparison workflow. The mock provider is for demonstration; a live third-party model provider integration is not included in this version. Diagnostic hypotheses are investigative suggestions, not verified root causes.

## Technology stack

- **Frontend:** React + Vite
- **Backend:** Python + FastAPI
- **Database:** SQLite
- **Local container setup:** Dockerfiles and Docker Compose

## Run locally

### Option 1: Run with Docker Compose

Requirements: Docker Desktop with Docker Compose.

From the repository root:

```bash
docker compose up --build
```

Then open:

- Frontend: http://localhost:5173
- Backend health: http://localhost:8000/api/health
- API documentation: http://localhost:8000/docs

Stop the services with `Ctrl+C`, then optionally run:

```bash
docker compose down
```

### Option 2: Run without Docker

Start the backend:

```bash
cd backend
python -m venv .venv
```

On Windows, activate the environment:

```powershell
.venv\Scripts\Activate.ps1
```

On macOS/Linux:

```bash
source .venv/bin/activate
```

Install dependencies and start FastAPI:

```bash
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

In a second terminal, start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The frontend uses the backend at http://localhost:8000 by default; configure `VITE_API_URL` if your backend runs at a different address.

## Main API endpoints

- `GET /api/health` — backend and database health
- `GET /api/canary-tests` — list canary tests
- `POST /api/canary-tests` — create a canary test
- `DELETE /api/canary-tests/{test_id}` — delete a canary test
- `POST /api/runs` — execute a test run
- `GET /api/runs` — list test runs
- `GET /api/runs/{run_id}` — retrieve a run and its detailed results

## Project structure

- `frontend/` — React + Vite dashboard and UI components
- `backend/` — FastAPI application, mock provider, canary test engine, and SQLite access
- `docker-compose.yml` — local multi-container setup

## Scope and limitations

This version demonstrates canary-based behavioural monitoring using a mock provider. It does not currently connect to a live external model provider, run a separate background worker, or establish verified root causes for behavioural changes. The current Docker Compose configuration is intended for local development; a successful public cloud deployment has not yet been verified.
