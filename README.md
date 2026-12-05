# ModelTrace

ModelTrace is a model-behaviour observability and change-attribution platform. It will use synthetic canary tests to compare model responses against a baseline, detect unexpected changes, and investigate likely causes.

## Current milestone: application foundation

This first milestone provides:
- A React + Vite dashboard.
- A Python + FastAPI backend.
- A SQLite database initialized by the backend.
- A health endpoint at `/api/health`.
- A frontend status check that calls the backend.
- Dockerfiles and Docker Compose for local development.

The monitoring and attribution engines will be added in later milestones. They are not implemented yet.

## Run locally with Docker Compose

Requirements: Docker Desktop with Docker Compose.

From the repository root:

```bash
docker compose up --build
```

Then open:
- Frontend: http://localhost:5173
- Backend health: http://localhost:8000/api/health
- API docs: http://localhost:8000/docs

Stop the services with `Ctrl+C`, then optionally run:

```bash
docker compose down
```

## Run without Docker

Backend:

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend, in another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend expects the backend at `http://localhost:8000` by default. Set `VITE_API_URL` if it runs elsewhere.

## Project structure

- `frontend/`: React user interface.
- `backend/`: FastAPI application and SQLite access.
- `docker-compose.yml`: local multi-container development setup.

## Current limitations

This is a foundation, not the completed ModelTrace product. It does not yet execute model probes, compare baselines, attribute changes, or monitor a real model provider.
