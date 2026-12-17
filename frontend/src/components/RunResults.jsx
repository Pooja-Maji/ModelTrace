import React from "react";
import { formatLatency, formatTimestamp } from "../utils/formatting";
import DataTable from "./DataTable";
import StatusBadge from "./StatusBadge";

export default function RunResults({ run, timestamp }) {
  if (!run) {
    return (
      <div className="empty-state">
        <p className="empty-state__title">No run selected</p>
        <p className="empty-state__desc">
          Select a model version and execute a canary run to inspect individual test results.
        </p>
      </div>
    );
  }

  const effectiveTime = timestamp || run.executed_at || run.created_at;

  const columns = [
    {
      key: "test_id",
      header: "ID",
      width: "64px",
      cellClassName: "mono",
      render: (row) => `#${row.test_id}`,
    },
    {
      key: "test_name",
      header: "Canary test",
      render: (row) => (
        <div className="cell-stack">
          <strong>{row.test_name}</strong>
          <span className="cell-subtext mono">{row.prompt}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      width: "120px",
      render: (row) => (
        <StatusBadge status={row.passed ? "passed" : "failed"} />
      ),
    },
    {
      key: "expected_behavior",
      header: "Expected",
      cellClassName: "mono",
      render: (row) => <code className="inline-code">{row.expected_behavior}</code>,
    },
    {
      key: "response",
      header: "Actual response",
      cellClassName: "mono",
      render: (row) => (
        <code
          className={`inline-code ${
            row.passed ? "inline-code--pass" : "inline-code--fail"
          }`}
        >
          {row.response}
        </code>
      ),
    },
    {
      key: "latency_ms",
      header: "Latency",
      width: "110px",
      cellClassName: "mono",
      render: (row) => formatLatency(row.latency_ms),
    },
  ];

  return (
    <div className="run-results">
      <div className="run-summary-bar">
        <div className="run-summary-bar__item">
          <span className="run-summary-bar__label">Run ID</span>
          <strong className="mono">
            {run.run_id != null ? `#${run.run_id}` : "Not recorded (0 tests)"}
          </strong>
        </div>
        <div className="run-summary-bar__item">
          <span className="run-summary-bar__label">Model version</span>
          <strong className="mono">{run.model_version}</strong>
        </div>
        <div className="run-summary-bar__item">
          <span className="run-summary-bar__label">Total</span>
          <strong className="mono">{run.total_tests}</strong>
        </div>
        <div className="run-summary-bar__item">
          <span className="run-summary-bar__label">Passed</span>
          <strong className="mono text-success">{run.passed}</strong>
        </div>
        <div className="run-summary-bar__item">
          <span className="run-summary-bar__label">Failed</span>
          <strong className={`mono ${run.failed > 0 ? "text-danger" : ""}`}>
            {run.failed}
          </strong>
        </div>
        <div className="run-summary-bar__item">
          <span className="run-summary-bar__label">Timestamp</span>
          <strong className="mono">{formatTimestamp(effectiveTime)}</strong>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={run.results || []}
        rowKey={(row) => row.test_id}
        emptyTitle="No canary tests were executed"
        emptyDescription="Add at least one canary test in Test Suites before executing a run."
      />
    </div>
  );
}
