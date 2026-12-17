import React, { useMemo, useState } from "react";
import { SearchCheck } from "lucide-react";
import { Link } from "../router";
import DiagnosticPanel from "../components/DiagnosticPanel";

export default function DiagnosticsPage({ runs, runDetails }) {
  const [modelFilter, setModelFilter] = useState("all");

  const detailedRuns = useMemo(
    () =>
      runs
        .filter((r) => Boolean(runDetails[String(r.id)]))
        .map((r) => ({ ...r, detail: runDetails[String(r.id)] })),
    [runs, runDetails]
  );

  // Build map of latest result per (model_version, test_id) to find counterpart results
  const latestByModelAndTest = useMemo(() => {
    const map = new Map();
    for (const run of detailedRuns) {
      for (const res of run.detail.results || []) {
        const key = `${run.model_version}:${res.test_id}`;
        if (!map.has(key)) {
          map.set(key, { ...res, modelVersion: run.model_version, runId: run.id });
        }
      }
    }
    return map;
  }, [detailedRuns]);

  const failures = useMemo(() => {
    const items = [];
    for (const run of detailedRuns) {
      if (modelFilter !== "all" && run.model_version !== modelFilter) {
        continue;
      }
      const otherVersion = run.model_version === "mock-v1" ? "mock-v2" : "mock-v1";
      for (const res of run.detail.results || []) {
        if (!res.passed) {
          const counterpart =
            latestByModelAndTest.get(`${otherVersion}:${res.test_id}`) || null;
          items.push({
            ...res,
            run_id: run.id,
            model_version: run.model_version,
            timestamp: run.created_at || run.detail.executed_at,
            counterpartResult: counterpart,
          });
        }
      }
    }
    return items;
  }, [detailedRuns, modelFilter, latestByModelAndTest]);

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="panel__header">
          <div>
            <h3 className="panel__title">Failure diagnostics</h3>
            <p className="panel__subtitle">
              Recorded failure evidence and observable-output hypotheses across executed runs
            </p>
          </div>
          <div className="filter-bar">
            <label htmlFor="diag-model-filter" className="form-label">
              Model filter
            </label>
            <select
              id="diag-model-filter"
              className="form-input form-input--compact mono"
              value={modelFilter}
              onChange={(e) => setModelFilter(e.target.value)}
            >
              <option value="all">All models</option>
              <option value="mock-v1">mock-v1</option>
              <option value="mock-v2">mock-v2</option>
            </select>
          </div>
        </div>
      </section>

      {failures.length === 0 ? (
        <section className="panel">
          <div className="empty-state">
            <SearchCheck size={28} className="empty-state__icon" aria-hidden="true" />
            <p className="empty-state__title">
              {detailedRuns.length === 0
                ? "No detailed run failures captured yet"
                : "No failed tests matching the current filter"}
            </p>
            <p className="empty-state__desc">
              {detailedRuns.length === 0
                ? "Execute a canary run from Test Runs (or Model Comparison) to capture failing test evidence for investigation."
                : "All recorded tests in the selected runs matched their expected behaviour."}
            </p>
            <div className="empty-state__action">
              <Link to="/dashboard/runs" className="btn btn--primary btn--sm">
                Go to Test Runs
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <div className="diagnostics-list">
          {failures.map((failure) => (
            <DiagnosticPanel
              key={`${failure.run_id}-${failure.test_id}`}
              failure={failure}
            />
          ))}
        </div>
      )}
    </div>
  );
}
