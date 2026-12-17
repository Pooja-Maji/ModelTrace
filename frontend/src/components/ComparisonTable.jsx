import React from "react";
import DataTable from "./DataTable";
import StatusBadge from "./StatusBadge";

const STATUS_CHANGE_LABEL = {
  newly_failing: "Newly failing",
  newly_passing: "Newly passing",
  both_passing: "Both passing",
  both_failing: "Both failing",
  partial: "Single run only",
};

export default function ComparisonTable({
  rows,
  labelA = "Baseline",
  labelB = "Candidate",
}) {
  const columns = [
    {
      key: "test_name",
      header: "Canary test",
      render: (row) => (
        <div className="cell-stack">
          <strong>{row.test_name}</strong>
          <span className="cell-subtext mono">{row.prompt}</span>
          <span className="cell-subtext">
            Expected: <code className="inline-code">{row.expected_behavior}</code>
          </span>
        </div>
      ),
    },
    {
      key: "outputA",
      header: labelA,
      render: (row) =>
        row.resultA ? (
          <div className="cell-stack">
            <StatusBadge status={row.resultA.passed ? "passed" : "failed"} />
            <code className="inline-code mono">{row.resultA.response}</code>
          </div>
        ) : (
          <span className="muted-text mono">Not in run</span>
        ),
    },
    {
      key: "outputB",
      header: labelB,
      render: (row) =>
        row.resultB ? (
          <div className="cell-stack">
            <StatusBadge status={row.resultB.passed ? "passed" : "failed"} />
            <code className="inline-code mono">{row.resultB.response}</code>
          </div>
        ) : (
          <span className="muted-text mono">Not in run</span>
        ),
    },
    {
      key: "outputDiff",
      header: "Output delta",
      width: "155px",
      render: (row) => {
        if (!row.resultA || !row.resultB) {
          return <StatusBadge status="partial" label="Incomplete" />;
        }
        return row.responseChanged ? (
          <StatusBadge status="changed" label="Changed" />
        ) : (
          <StatusBadge status="unchanged" label="Identical" />
        );
      },
    },
    {
      key: "statusChange",
      header: "Pass/fail shift",
      width: "155px",
      render: (row) => (
        <StatusBadge
          status={row.statusChange}
          label={STATUS_CHANGE_LABEL[row.statusChange] || row.statusChange}
        />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(row) => row.test_id}
      emptyTitle="No comparable tests found"
      emptyDescription="Execute runs for both model versions to compare test-by-test outputs."
    />
  );
}
