import React, { useState } from "react";
import { FlaskConical, Trash2 } from "lucide-react";
import TestForm from "../components/TestForm";
import DataTable from "../components/DataTable";
import { formatTimestamp } from "../utils/formatting";

export default function TestSuitesPage({
  canaryTests,
  loading,
  onCreateTest,
  onDeleteTest,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  async function handleCreate(payload) {
    setSubmitting(true);
    setFeedback(null);
    try {
      const created = await onCreateTest(payload);
      setFeedback({
        type: "success",
        message: `Created canary test "${created.name}" (#${created.id}).`,
      });
      return true;
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to create canary test.",
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete(test) {
    setDeletingId(test.id);
    setFeedback(null);
    try {
      const res = await onDeleteTest(test.id);
      const removedResults = res?.deleted_results ?? 0;
      setFeedback({
        type: "success",
        message:
          removedResults > 0
            ? `Deleted "${test.name}" (#${test.id}) along with ${removedResults} recorded result(s).`
            : `Deleted canary test "${test.name}" (#${test.id}).`,
      });
      setConfirmDeleteId(null);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to delete canary test.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  const columns = [
    {
      key: "id",
      header: "ID",
      width: "64px",
      cellClassName: "mono",
      render: (row) => `#${row.id}`,
    },
    {
      key: "name",
      header: "Test name",
      render: (row) => <strong>{row.name}</strong>,
    },
    {
      key: "prompt",
      header: "Prompt",
      cellClassName: "mono",
      render: (row) => <span className="wrap-cell">{row.prompt}</span>,
    },
    {
      key: "expected_behavior",
      header: "Expected behaviour",
      cellClassName: "mono",
      render: (row) => <code className="inline-code">{row.expected_behavior}</code>,
    },
    {
      key: "created_at",
      header: "Created",
      width: "185px",
      cellClassName: "mono",
      render: (row) => formatTimestamp(row.created_at),
    },
    {
      key: "actions",
      header: "Actions",
      width: "210px",
      render: (row) =>
        confirmDeleteId === row.id ? (
          <div className="inline-confirm">
            <button
              type="button"
              className="btn btn--danger btn--xs"
              onClick={() => handleConfirmDelete(row)}
              disabled={deletingId === row.id}
            >
              {deletingId === row.id ? "Deleting..." : "Confirm delete"}
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--xs"
              onClick={() => setConfirmDeleteId(null)}
              disabled={deletingId === row.id}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn--ghost btn--xs text-danger"
            onClick={() => setConfirmDeleteId(row.id)}
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        ),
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
            <h3 className="panel__title">Create canary test</h3>
            <p className="panel__subtitle">
              Define a deterministic prompt and expected response saved to SQLite
            </p>
          </div>
          <FlaskConical size={18} className="panel__icon" aria-hidden="true" />
        </div>
        <TestForm onSubmit={handleCreate} submitting={submitting} />
      </section>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h3 className="panel__title">
              Saved canary tests ({canaryTests.length})
            </h3>
            <p className="panel__subtitle">
              All tests below are executed on each canary run
            </p>
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={canaryTests}
          loading={loading}
          emptyTitle="No canary tests configured"
          emptyDescription="Use the form above to add your first synthetic prompt and expected behaviour."
        />
      </section>
    </div>
  );
}
