from contextlib import asynccontextmanager
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import check_database, initialize_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="ModelTrace API",
    description="Backend API for the ModelTrace observability platform.",
    version="0.1.0",
    lifespan=lifespan,
)

allowed_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"service": "ModelTrace API", "status": "running"}


@app.get("/api/health")
def health():
    database_ok = check_database()
    return {
        "status": "healthy" if database_ok else "degraded",
        "service": "modeltrace-api",
        "checks": {
            "database": "ok" if database_ok else "error",
        },
    }
