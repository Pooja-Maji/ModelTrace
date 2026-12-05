import os
import sqlite3
from pathlib import Path

DATABASE_PATH = os.getenv("DATABASE_PATH", "data/modeltrace.db")


def get_connection() -> sqlite3.Connection:
    """Open a SQLite connection and return rows by column name."""
    db_path = Path(DATABASE_PATH)
    db_path.parent.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(db_path)
    connection.execute("PRAGMA foreign_keys = ON")
    connection.row_factory = sqlite3.Row
    return connection



def initialize_database() -> None:
    """Create the tables required by ModelTrace."""

    with get_connection() as connection:

        # 1. Store synthetic canary tests
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS canary_tests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                prompt TEXT NOT NULL,
                expected_behavior TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        # 2. Store each test execution
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS test_runs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                run_type TEXT NOT NULL,
                provider_name TEXT NOT NULL,
                model_version TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        # 3. Store individual test results
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS test_results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                run_id INTEGER NOT NULL,
                test_id INTEGER NOT NULL,
                response_text TEXT,
                latency_ms REAL,
                passed INTEGER NOT NULL,
                FOREIGN KEY (run_id) REFERENCES test_runs(id),
                FOREIGN KEY (test_id) REFERENCES canary_tests(id)
            )
            """
        )

        # 4. Save all database changes
        connection.commit()



def check_database() -> bool:
    """Return True when SQLite can execute a simple query."""
    try:
        with get_connection() as connection:
            connection.execute("SELECT 1").fetchone()
        return True
    except sqlite3.Error:
        return False
