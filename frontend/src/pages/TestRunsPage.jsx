import React, { useEffect, useState } from "react";
import { Play, PlayCircle } from "lucide-react";
import { Link } from "../router";
import RunResults from "../components/RunResults";
import DataTable from "../components/DataTable";
import StatusBadge from "../components/StatusBadge";
import { formatTimestamp } from "../utils/formatting";

export default function TestRunsPage({
  canaryTests,
  runs,
  runDetails,
  loading,
  onExecuteRun,
}) {
  const [modelVersion, setModelVersion] = useState("mock-v1");
  const [executing, setExecuting] = useState(false);
  const [selectedRunId, setSelectedRunId] = useState(null);
  const [lastEmptyRun, setLastEmptyRun] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (selectedRunId == null && runs.length > 0) {
      const firstWithDetail = runs.find((r) => runDetails[String(r.id)]);
      if (firstWithDetail) {
        setSelectedRunId(firstWithDetail.id);
      }
    }
  }, [runs, runDetails, selectedRunId]);

  async function handleRun() {
    setExecuting(true);
    setFeedback(null);
    setLastEmptyRun(null);

    try {
      const result = await onExecuteRun(modelVersion);
      if (result.run_id == null) {
        setLastEmptyRun(result);
        setFeedback({
          type: "warning",
          message:
            "No canary tests exist in the database. Create at least one test in Test Suites before running.",
        });
      } else {
        setSelectedRunId(result.run_id);
        setFeedback({
          type: result.failed > 0 ? "warning" : "success",
          message: `Run #${result.run_id} (${result.model_version}) completed: ${result.passed} passed, ${result.failed} failed.`,
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to execute canary test run.",
      });
    } finally {
      setExecuting(false);
    }
  }

  const activeRunMeta = runs.find((r) => r.id === selectedRunId) || null;
  const activeRunDetail =
    selectedRunId != null
      ? runDetails[String(selectedRunId)] || null
      : lastEmptyRun;

  const historyColumns = [
    {
      key: "id",
      header: "Run ID",
      width: "84px",
      cellClassName: "mono",
      render: (row) => `#${row.id}`,
    },
    {
      key: "model_version",
      header: "Model version",
      cellClassName: "mono",
      render: (row) => row.model_version,
    },
    {
      key: "provider_name",
      header: "Provider",
      cellClassName: "mono",
      render: (row) => `${row.provider_name} (${row.run_type})`,
    },
    {
      key: "status",
      header: "Outcome",
      width: "130px",
      render: (row) => (
        <StatusBadge
          status={row.failed > 0 ? "failed" : "passed"}
          label={row.failed > 0 ? `${row.failed} failed` : "All passed"}
        />
      ),
    },
    {
      key: "counts",
      header: "Passed / Total",
      width: "130px",
      cellClassName: "mono",
      render: (row) => `${row.passed} / ${row.total_tests}`,
    },
    {
      key: "created_at",
      header: "Timestamp",
      cellClassName: "mono",
      render: (row) => formatTimestamp(row.created_at),
    },
    {
      key: "inspect",
      header: "Details",
      width: "145px",
      render: (row) => {
        const hasDetail = Boolean(runDetails[String(row.id)]);
        return hasDetail ? (
          <button
            type="button"
            className={`btn btn--xs ${
              selectedRunId === row.id ? "btn--primary" : "btn--secondary"
            }`}
            onClick={() => setSelectedRunId(row.id)}
          >
            {selectedRunId === row.id ? "Viewing" : "Inspect"}
          </button>
        ) : (
          <span className="muted-text mono">Summary only</span>
        );
      },
    },
  ];

  return (
    <div className="page-stack">
      {feedback && (
        <div
          className={`alert-banner alert-banner--${feedback.type}`}
          role="status"
        >
          {feedback.message}
        </div>
      )}

      <section className="panel">
        <div className="panel__header">
          <div>
            <h3 className="panel__title">Execute canary run</h3>
            <p className="panel__subtitle">
              Run all {canaryTests.length} saved canary test(s) against a supported mock model version
            </p>
          </div>
          <PlayCircle size={18} className="panel__icon" aria-hidden="true" />
        </div>

        <div className="run-controls">
          <div className="form-field run-controls__select">
            <label htmlFor="model-version-select" className="form-label">
              Target model version
            </label>
            <select
              id="model-version-select"
              className="form-input mono"
              value={modelVersion}
              onChange={(e) => setModelVersion(e.target.value)}
              disabled={executing}
            >
              <option value="mock-v1">mock-v1 (Simulated provider v1)</option>
              <option value="mock-v2">mock-v2 (Simulated provider v2)</option>
            </select>
          </div>

          <div className="run-controls__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleRun}
              disabled={executing}
            >
              <Play size={15} />
              <span>
                {executing ? `Running on ${modelVersion}...` : "Execute canary tests"}
              </span>
            </button>
            {canaryTests.length === 0 && (
              <Link to="/dashboard/tests" className="btn btn--secondary">
                Add canary tests first
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h3 className="panel__title">Run results</h3>
            <p className="panel__subtitle">
              Individual prompt responses, expected behaviour, and execution latency
            </p>
          </div>
        </div>

        <RunResults
          run={activeRunDetail}
          timestamp={activeRunMeta?.created_at || activeRunDetail?.executed_at}
        />
      </section>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h3 className="panel__title">Historical test runs ({runs.length})</h3>
            <p className="panel__subtitle">
              Pass/fail counts and per-test outputs persisted in SQLite. Select any run to inspect its recorded responses.
            </p>
          </div>
        </div>

        <DataTable
          columns={historyColumns}
          rows={runs}
          loading={loading}
          emptyTitle="No historical runs yet"
          emptyDescription="Execute a test run above to record results in SQLite."
        />
      </section>
    </div>
  );
}
