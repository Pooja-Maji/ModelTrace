from contextlib import asynccontextmanager, contextmanager
import os
import sqlite3
from typing import Iterator

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ValidationInfo, field_validator

from app.database import check_database, get_connection, initialize_database
from app.test_engine import run_canary_tests, validate_model_version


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
    "http://localhost:5173,http://127.0.0.1:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CanaryTestCreate(BaseModel):
    name: str
    prompt: str
    expected_behavior: str

    @field_validator("name", "prompt", "expected_behavior")
    @classmethod
    def validate_non_empty(cls, value: str, info: ValidationInfo) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError(f"{info.field_name} must not be empty")
        return cleaned


class CanaryTestResponse(BaseModel):
    id: int
    name: str
    prompt: str
    expected_behavior: str
    created_at: str


class DeleteCanaryTestResponse(BaseModel):
    detail: str
    id: int
    deleted_results: int


class RunCreateRequest(BaseModel):
    model_version: str

    @field_validator("model_version")
    @classmethod
    def validate_version(cls, value: str) -> str:
        return validate_model_version(value.strip())


class TestResultResponse(BaseModel):
    test_id: int
    test_name: str
    prompt: str
    expected_behavior: str
    response: str
    latency_ms: float
    passed: bool


class RunExecutionResponse(BaseModel):
    run_id: int | None
    model_version: str
    total_tests: int
    passed: int
    failed: int
    results: list[TestResultResponse]


class TestRunSummaryResponse(BaseModel):
    id: int
    run_type: str
    provider_name: str
    model_version: str
    created_at: str
    total_tests: int
    passed: int
    failed: int


class TestRunDetailResponse(TestRunSummaryResponse):
    run_id: int
    results: list[TestResultResponse]


@contextmanager
def database_session() -> Iterator[sqlite3.Connection]:
    """Yield a managed SQLite connection that commits on success and always closes."""
    connection = get_connection()
    try:
        with connection:
            yield connection
    finally:
        connection.close()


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


@app.get("/api/canary-tests", response_model=list[CanaryTestResponse])
def list_canary_tests():
    try:
        with database_session() as connection:
            rows = connection.execute(
                """
                SELECT id, name, prompt, expected_behavior, created_at
                FROM canary_tests
                ORDER BY id
                """
            ).fetchall()
        return [dict(row) for row in rows]
    except sqlite3.Error as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve canary tests from database.",
        ) from exc


@app.post(
    "/api/canary-tests",
    response_model=CanaryTestResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_canary_test(payload: CanaryTestCreate):
    try:
        with database_session() as connection:
            cursor = connection.execute(
                """
                INSERT INTO canary_tests (name, prompt, expected_behavior)
                VALUES (?, ?, ?)
                """,
                (payload.name, payload.prompt, payload.expected_behavior),
            )
            created_row = connection.execute(
                """
                SELECT id, name, prompt, expected_behavior, created_at
                FROM canary_tests
                WHERE id = ?
                """,
                (cursor.lastrowid,),
            ).fetchone()
        return dict(created_row)
    except sqlite3.Error as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save canary test to database.",
        ) from exc


@app.delete(
    "/api/canary-tests/{test_id}",
    response_model=DeleteCanaryTestResponse,
)
def delete_canary_test(test_id: int):
    try:
        with database_session() as connection:
            existing = connection.execute(
                "SELECT id FROM canary_tests WHERE id = ?",
                (test_id,),
            ).fetchone()
            if existing is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Canary test {test_id} not found.",
                )

            results_cursor = connection.execute(
                "DELETE FROM test_results WHERE test_id = ?",
                (test_id,),
            )
            connection.execute(
                "DELETE FROM canary_tests WHERE id = ?",
                (test_id,),
            )

        return {
            "detail": f"Canary test {test_id} deleted.",
            "id": test_id,
            "deleted_results": results_cursor.rowcount,
        }
    except HTTPException:
        raise
    except sqlite3.Error as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete canary test from database.",
        ) from exc


@app.post("/api/runs", response_model=RunExecutionResponse)
def execute_canary_run(payload: RunCreateRequest):
    try:
        return run_canary_tests(payload.model_version)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except sqlite3.Error as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to execute canary test run.",
        ) from exc


@app.get("/api/runs", response_model=list[TestRunSummaryResponse])
def list_test_runs():
    try:
        with database_session() as connection:
            rows = connection.execute(
                """
                SELECT
                    r.id,
                    r.run_type,
                    r.provider_name,
                    r.model_version,
                    r.created_at,
                    COUNT(tr.id) AS total_tests,
                    COALESCE(SUM(CASE WHEN tr.passed = 1 THEN 1 ELSE 0 END), 0) AS passed,
                    COALESCE(SUM(CASE WHEN tr.passed = 0 THEN 1 ELSE 0 END), 0) AS failed
                FROM test_runs r
                LEFT JOIN test_results tr ON tr.run_id = r.id
                GROUP BY r.id, r.run_type, r.provider_name, r.model_version, r.created_at
                ORDER BY r.id DESC
                """
            ).fetchall()
        return [dict(row) for row in rows]
    except sqlite3.Error as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve test runs from database.",
        ) from exc


@app.get("/api/runs/{run_id}", response_model=TestRunDetailResponse)
def get_test_run_detail(run_id: int):
    try:
        with database_session() as connection:
            run_row = connection.execute(
                """
                SELECT id, run_type, provider_name, model_version, created_at
                FROM test_runs
                WHERE id = ?
                """,
                (run_id,),
            ).fetchone()
            if run_row is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Test run {run_id} not found.",
                )

            result_rows = connection.execute(
                """
                SELECT
                    tr.test_id,
                    ct.name AS test_name,
                    ct.prompt,
                    ct.expected_behavior,
                    tr.response_text AS response,
                    COALESCE(tr.latency_ms, 0.0) AS latency_ms,
                    tr.passed
                FROM test_results tr
                INNER JOIN canary_tests ct ON ct.id = tr.test_id
                WHERE tr.run_id = ?
                ORDER BY tr.id
                """,
                (run_id,),
            ).fetchall()

        results = [
            {
                "test_id": row["test_id"],
                "test_name": row["test_name"],
                "prompt": row["prompt"],
                "expected_behavior": row["expected_behavior"],
                "response": row["response"] if row["response"] is not None else "",
                "latency_ms": float(row["latency_ms"]),
                "passed": bool(row["passed"]),
            }
            for row in result_rows
        ]
        passed = sum(1 for item in results if item["passed"])
        failed = len(results) - passed

        return {
            "id": run_row["id"],
            "run_id": run_row["id"],
            "run_type": run_row["run_type"],
            "provider_name": run_row["provider_name"],
            "model_version": run_row["model_version"],
            "created_at": run_row["created_at"],
            "total_tests": len(results),
            "passed": passed,
            "failed": failed,
            "results": results,
        }
    except HTTPException:
        raise
    except sqlite3.Error as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve test run details from database.",
        ) from exc
