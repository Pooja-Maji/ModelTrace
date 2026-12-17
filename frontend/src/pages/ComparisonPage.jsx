import React, { useEffect, useMemo, useState } from "react";
import { GitCompare, Info, Play } from "lucide-react";
import { Link } from "../router";
import MetricCard from "../components/MetricCard";
import ComparisonTable from "../components/ComparisonTable";
import { compareRunResults, formatTimestamp } from "../utils/formatting";

export default function ComparisonPage({
  canaryTests,
  runs,
  runDetails,
  onExecuteRun,
}) {
  const comparableRuns = useMemo(
    () => runs.filter((r) => Boolean(runDetails[String(r.id)])),
    [runs, runDetails]
  );

  const [runAId, setRunAId] = useState("");
  const [runBId, setRunBId] = useState("");
  const [runningPair, setRunningPair] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (comparableRuns.length === 0) {
      setRunAId("");
      setRunBId("");
      return;
    }

    const v1 = comparableRuns.find((r) => r.model_version === "mock-v1");
    const v2 = comparableRuns.find((r) => r.model_version === "mock-v2");

    setRunAId((prev) => {
      if (prev && comparableRuns.some((r) => String(r.id) === prev)) return prev;
      return v1 ? String(v1.id) : String(comparableRuns[0].id);
    });

    setRunBId((prev) => {
      if (prev && comparableRuns.some((r) => String(r.id) === prev)) return prev;
      if (v2) return String(v2.id);
      return comparableRuns.length > 1
        ? String(comparableRuns[1].id)
        : String(comparableRuns[0].id);
    });
  }, [comparableRuns]);

  async function handleRunComparisonPair() {
    if (canaryTests.length === 0) {
      setFeedback({
        type: "warning",
        message: "Create at least one canary test in Test Suites before running a comparison.",
      });
      return;
    }

    setRunningPair(true);
    setFeedback(null);
    try {
      const resV1 = await onExecuteRun("mock-v1");
      const resV2 = await onExecuteRun("mock-v2");
      if (resV1?.run_id != null) setRunAId(String(resV1.run_id));
      if (resV2?.run_id != null) setRunBId(String(resV2.run_id));
      setFeedback({
        type: "success",
        message: `Executed mock-v1 (Run #${resV1.run_id}) and mock-v2 (Run #${resV2.run_id}).`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to execute comparison runs.",
      });
    } finally {
      setRunningPair(false);
    }
  }

  const runAMeta = comparableRuns.find((r) => String(r.id) === runAId) || null;
  const runBMeta = comparableRuns.find((r) => String(r.id) === runBId) || null;
  const detailA = runAId ? runDetails[runAId] || null : null;
  const detailB = runBId ? runDetails[runBId] || null : null;

  const { rows, summary } = useMemo(
    () => compareRunResults(detailA, detailB),
    [detailA, detailB]
  );

  const labelA = runAMeta
    ? `#${runAMeta.id} (${runAMeta.model_version})`
    : "Baseline";
  const labelB = runBMeta
    ? `#${runBMeta.id} (${runBMeta.model_version})`
    : "Candidate";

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
            <h3 className="panel__title">Compare model versions</h3>
            <p className="panel__subtitle">
              Select two runs with captured outputs, or run mock-v1 and mock-v2 now
            </p>
          </div>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={handleRunComparisonPair}
            disabled={runningPair}
          >
            <Play size={14} />
            <span>
              {runningPair
                ? "Running mock-v1 & mock-v2..."
                : "Run mock-v1 & mock-v2 comparison"}
            </span>
          </button>
        </div>

        <div className="comparison-selectors">
          <div className="form-field">
            <label htmlFor="compare-run-a" className="form-label">
              Baseline run (A)
            </label>
            <select
              id="compare-run-a"
              className="form-input mono"
              value={runAId}
              onChange={(e) => setRunAId(e.target.value)}
              disabled={comparableRuns.length === 0}
            >
              {comparableRuns.length === 0 ? (
                <option value="">No detailed runs available</option>
              ) : (
                comparableRuns.map((r) => (
                  <option key={r.id} value={String(r.id)}>
                    Run #{r.id} · {r.model_version} · {r.passed}/{r.total_tests} passed ·{" "}
                    {formatTimestamp(r.created_at)}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="compare-run-b" className="form-label">
              Candidate run (B)
            </label>
            <select
              id="compare-run-b"
              className="form-input mono"
              value={runBId}
              onChange={(e) => setRunBId(e.target.value)}
              disabled={comparableRuns.length === 0}
            >
              {comparableRuns.length === 0 ? (
                <option value="">No detailed runs available</option>
              ) : (
                comparableRuns.map((r) => (
                  <option key={r.id} value={String(r.id)}>
                    Run #{r.id} · {r.model_version} · {r.passed}/{r.total_tests} passed ·{" "}
                    {formatTimestamp(r.created_at)}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <p className="neutral-note">
          <Info size={14} aria-hidden="true" />
          <span>
            Changed responses indicate output divergence between runs and are not automatically labelled harmful. Review expected behaviour before classifying a shift as a regression.
          </span>
        </p>
      </section>

      {detailA && detailB ? (
        <>
          <section className="metrics-grid metrics-grid--4">
            <MetricCard
              label={`Pass rate (${runAMeta?.model_version || "A"})`}
              value={summary.passRateA != null ? `${summary.passRateA}%` : "—"}
              subtext={`${detailA.passed} passed of ${detailA.total_tests}`}
              icon={GitCompare}
              mono
            />
            <MetricCard
              label={`Pass rate (${runBMeta?.model_version || "B"})`}
              value={summary.passRateB != null ? `${summary.passRateB}%` : "—"}
              subtext={`${detailB.passed} passed of ${detailB.total_tests}`}
              icon={GitCompare}
              mono
            />
            <MetricCard
              label="Changed responses"
              value={String(summary.changedResponses)}
              subtext={`Out of ${summary.totalCompared} shared tests`}
              tone={summary.changedResponses > 0 ? "warning" : "default"}
              mono
            />
            <MetricCard
              label="Newly failing tests"
              value={String(summary.newlyFailing)}
              subtext={`${summary.newlyPassing} newly passing`}
              tone={summary.newlyFailing > 0 ? "danger" : "default"}
              mono
            />
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h3 className="panel__title">Test-by-test output comparison</h3>
                <p className="panel__subtitle">
                  Comparing {labelA} against {labelB}
                </p>
              </div>
            </div>
            <ComparisonTable rows={rows} labelA={labelA} labelB={labelB} />
          </section>
        </>
      ) : (
        <section className="panel">
          <div className="empty-state">
            <p className="empty-state__title">No comparison runs ready</p>
            <p className="empty-state__desc">
              {canaryTests.length === 0
                ? "Create canary tests in Test Suites first, then execute mock-v1 and mock-v2 to compare outputs."
                : "Click \"Run mock-v1 & mock-v2 comparison\" above (or execute runs in Test Runs) to inspect side-by-side outputs."}
            </p>
            {canaryTests.length === 0 && (
              <div className="empty-state__action">
                <Link to="/dashboard/tests" className="btn btn--primary btn--sm">
                  Go to Test Suites
                </Link>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
