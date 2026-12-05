from sqlite3 import Connection
from typing import Any

from app.database import get_connection
from app.mock_provider import MockModelProvider


SUPPORTED_MODEL_VERSIONS = ("mock-v1", "mock-v2")


def validate_model_version(model_version: str) -> str:
    """Validate and return a supported mock model version."""

    if model_version not in SUPPORTED_MODEL_VERSIONS:
        supported = ", ".join(SUPPORTED_MODEL_VERSIONS)
        raise ValueError(
            f"Unsupported model version '{model_version}'. "
            f"Accepted versions: {supported}"
        )
    return model_version


def get_canary_tests(connection: Connection) -> list[dict[str, Any]]:
    """Read all synthetic canary tests from the database."""

    rows = connection.execute(
        """
        SELECT id, name, prompt, expected_behavior
        FROM canary_tests
        ORDER BY id
        """
    ).fetchall()
    return [dict(row) for row in rows]


def create_test_run(
    connection: Connection,
    model_version: str,
) -> int:
    """Create a mock-provider test run and return its database ID."""

    cursor = connection.execute(
        """
        INSERT INTO test_runs (run_type, provider_name, model_version)
        VALUES (?, ?, ?)
        """,
        ("synthetic", "mock", model_version),
    )
    return int(cursor.lastrowid)


def execute_test(
    provider: MockModelProvider,
    test: dict[str, Any],
) -> dict[str, Any]:
    """Execute one canary test and compare its response with the expectation."""

    result = provider.generate_response(test["prompt"])
    passed = responses_match(
        result["response"],
        test["expected_behavior"],
    )

    return {
        "test_id": test["id"],
        "test_name": test["name"],
        "prompt": test["prompt"],
        "expected_behavior": test["expected_behavior"],
        "response": result["response"],
        "latency_ms": result["latency_ms"],
        "passed": passed,
    }


def responses_match(actual: str, expected: str) -> bool:
    """Compare two responses using case-insensitive, whitespace-trimmed matching."""

    return actual.strip().casefold() == expected.strip().casefold()


def save_test_result(
    connection: Connection,
    run_id: int,
    test_result: dict[str, Any],
) -> None:
    """Save one individual canary test result for a test run."""

    connection.execute(
        """
        INSERT INTO test_results
            (run_id, test_id, response_text, latency_ms, passed)
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            run_id,
            test_result["test_id"],
            test_result["response"],
            test_result["latency_ms"],
            1 if test_result["passed"] else 0,
        ),
    )


def run_canary_tests(model_version: str) -> dict[str, Any]:
    """Run all database canary tests once with a supported mock model version."""

    model_version = validate_model_version(model_version)
    connection = get_connection()

    try:
        with connection:
            tests = get_canary_tests(connection)

            if not tests:
                return {
                    "run_id": None,
                    "model_version": model_version,
                    "total_tests": 0,
                    "passed": 0,
                    "failed": 0,
                    "results": [],
                }

            run_id = create_test_run(connection, model_version)
            provider = MockModelProvider(model_version)
            individual_results = []

            for test in tests:
                test_result = execute_test(provider, test)
                save_test_result(connection, run_id, test_result)
                individual_results.append(test_result)

        passed = sum(1 for result in individual_results if result["passed"])
        failed = len(individual_results) - passed

        return {
            "run_id": run_id,
            "model_version": model_version,
            "total_tests": len(individual_results),
            "passed": passed,
            "failed": failed,
            "results": individual_results,
        }
    finally:
        connection.close()
