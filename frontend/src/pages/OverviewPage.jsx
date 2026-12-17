import React, { useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  GitCompare,
  PlayCircle,
  XCircle,
} from "lucide-react";
import { Link } from "../router";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import ChartPanel from "../components/ChartPanel";
import DataTable from "../components/DataTable";
import {
  compareRunResults,
  formatLatency,
  formatPercent,
  formatTimestamp,
} from "../utils/formatting";

export default function OverviewPage({
  health,
  healthError,
  canaryTests,
  runs,
  runDetails,
  loading,
}) {
  const latestRun = runs[0] || null;
  const latestV1 = useMemo(
    () => runs.find((r) => r.model_version === "mock-v1") || null,
    [runs]
  );
  const latestV2 = useMemo(
    () => runs.find((r) => r.model_version === "mock-v2") || null,
    [runs]
  );

  const detailedV1 = latestV1 ? runDetails[String(latestV1.id)] : null;
  const detailedV2 = latestV2 ? runDetails[String(latestV2.id)] : null;
  const comparison = useMemo(
    () => compareRunResults(detailedV1, detailedV2),
    [detailedV1, detailedV2]
  );

  const recentFailures = useMemo(() => {
    const list = [];
    for (const run of runs) {
      const detail = runDetails[String(run.id)];
      if (!detail || !Array.isArray(detail.results)) continue;
      for (const item of detail.results) {
        if (!item.passed) {
          list.push({
            ...item,
            run_id: run.id,
            model_version: run.model_version,
            created_at: run.created_at,
          });
        }
      }
      if (list.length >= 6) break;
    }
    return list.slice(0, 6);
  }, [runs, runDetails]);

  const backendHealthy = !healthError && health?.status === "healthy";
  const dbHealthy = !healthError && health?.checks?.database === "ok";

  const behaviourChangesValue =
    detailedV1 && detailedV2
      ? String(comparison.summary.changedResponses)
      : "Not measured";

  const behaviourChangesSubtext =
    detailedV1 && detailedV2
      ? `${comparison.summary.newlyFailing} newly failing across mock-v1 vs mock-v2`
      : "Run mock-v1 and mock-v2 to compare outputs";

  const activityColumns = [
    {
      key: "id",
      header: "Run",
      width: "76px",
      cellClassName: "mono",
      render: (r) => `#${r.id}`,
    },
    {
      key: "model_version",
      header: "Model",
      cellClassName: "mono",
      render: (r) => r.model_version,
    },
    {
      key: "result",
      header: "Passed / Failed",
      cellClassName: "mono",
      render: (r) => (
        <span>
          <span className="text-success">{r.passed}</span> /{" "}
          <span className={r.failed > 0 ? "text-danger" : ""}>{r.failed}</span>{" "}
          <span className="muted-text">({r.total_tests})</span>
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Executed",
      cellClassName: "mono",
      render: (r) => formatTimestamp(r.created_at),
    },
  ];

  const failureColumns = [
    {
      key: "test_name",
      header: "Test",
      render: (row) => (
        <div className="cell-stack">
          <strong>{row.test_name}</strong>
          <span className="cell-subtext mono">
            Run #{row.run_id} · {row.model_version}
          </span>
        </div>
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
      header: "Actual",
      cellClassName: "mono",
      render: (row) => (
        <code className="inline-code inline-code--fail">{row.response}</code>
      ),
    },
    {
      key: "latency_ms",
      header: "Latency",
      width: "100px",
      cellClassName: "mono",
      render: (row) => formatLatency(row.latency_ms),
    },
  ];

  const v1Rate = latestV1
    ? formatPercent(latestV1.passed, latestV1.total_tests)
    : null;
  const v2Rate = latestV2
    ? formatPercent(latestV2.passed, latestV2.total_tests)
    : null;

  return (
    <div className="page-stack">
      <section className="metrics-grid metrics-grid--5">
        <MetricCard
          label="Total canary tests"
          value={loading ? "—" : String(canaryTests.length)}
          subtext={
            canaryTests.length === 0
              ? "Add tests in Test Suites"
              : "Active synthetic assertions in SQLite"
          }
          icon={FlaskConical}
          tone="accent"
          mono
        />
        <MetricCard
          label="Latest test run"
          value={latestRun ? `#${latestRun.id} · ${latestRun.model_version}` : "None yet"}
          subtext={
            latestRun
              ? formatTimestamp(latestRun.created_at)
              : "Execute a run in Test Runs"
          }
          icon={PlayCircle}
          mono
        />
        <MetricCard
          label="Passed tests (latest)"
          value={latestRun ? String(latestRun.passed) : "—"}
          subtext={
            latestRun
              ? `Out of ${latestRun.total_tests} tests`
              : "No latest run recorded"
          }
          icon={CheckCircle2}
          tone={latestRun && latestRun.passed > 0 ? "success" : "default"}
          mono
        />
        <MetricCard
          label="Failed tests (latest)"
          value={latestRun ? String(latestRun.failed) : "—"}
          subtext={
            latestRun
              ? latestRun.failed > 0
                ? "Inspect evidence in Diagnostics"
                : "All assertions matched"
              : "No latest run recorded"
          }
          icon={XCircle}
          tone={latestRun && latestRun.failed > 0 ? "danger" : "default"}
          mono
        />
        <MetricCard
          label="Behaviour changes"
          value={behaviourChangesValue}
          subtext={behaviourChangesSubtext}
          icon={AlertTriangle}
          tone={
            detailedV1 && detailedV2 && comparison.summary.changedResponses > 0
              ? "warning"
              : "default"
          }
          mono
        />
      </section>

      <div className="overview-grid">
        <ChartPanel
          title="Test run history"
          subtitle="Pass and fail counts recorded per execution in SQLite"
          runs={runs}
        />

        <section className="panel">
          <div className="panel__header">
            <div>
              <h3 className="panel__title">System health</h3>
              <p className="panel__subtitle">Live connectivity from /api/health</p>
            </div>
            <Activity size={18} className="panel__icon" aria-hidden="true" />
          </div>

          <div className="kv-list">
            <div className="kv-row">
              <span>FastAPI backend</span>
              <StatusBadge
                status={healthError ? "offline" : backendHealthy ? "healthy" : "degraded"}
                label={healthError ? "Offline" : backendHealthy ? "Healthy" : "Degraded"}
              />
            </div>
            <div className="kv-row">
              <span>SQLite database</span>
              <StatusBadge
                status={dbHealthy ? "ok" : healthError ? "offline" : "degraded"}
                label={dbHealthy ? "Connected" : "Unverified"}
              />
            </div>
            <div className="kv-row">
              <span>Service identifier</span>
              <span className="mono muted-text">
                {health?.service || "modeltrace-api"}
              </span>
            </div>
          </div>

          <div className="panel__divider" />

          <div className="panel__header panel__header--compact">
            <div>
              <h4 className="panel__subhead">Model version comparison</h4>
              <p className="panel__subtitle">
                Latest recorded pass rates across supported mock versions
              </p>
            </div>
            <GitCompare size={16} className="panel__icon" aria-hidden="true" />
          </div>

          <div className="version-bars">
            <div className="version-bar-row">
              <div className="version-bar-row__meta">
                <span className="mono">mock-v1</span>
                <span className="mono">
                  {latestV1
                    ? `${latestV1.passed}/${latestV1.total_tests} (${v1Rate ?? 0}%)`
                    : "Not run yet"}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill progress-fill--accent"
                  style={{ width: `${v1Rate ?? 0}%` }}
                />
              </div>
            </div>

            <div className="version-bar-row">
              <div className="version-bar-row__meta">
                <span className="mono">mock-v2</span>
                <span className="mono">
                  {latestV2
                    ? `${latestV2.passed}/${latestV2.total_tests} (${v2Rate ?? 0}%)`
                    : "Not run yet"}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill progress-fill--accent"
                  style={{ width: `${v2Rate ?? 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="panel__footer-link">
            <Link to="/dashboard/comparison" className="text-link">
              <span>Open detailed model comparison</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>

      <div className="overview-grid">
        <section className="panel">
          <div className="panel__header">
            <div>
              <h3 className="panel__title">Recent test activity</h3>
              <p className="panel__subtitle">Latest runs returned by GET /api/runs</p>
            </div>
            <Link to="/dashboard/runs" className="text-link">
              <span>View all runs</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <DataTable
            columns={activityColumns}
            rows={runs.slice(0, 5)}
            loading={loading}
            emptyTitle="No test runs recorded"
            emptyDescription="Run your canary suite against mock-v1 or mock-v2 to record activity."
            emptyAction={
              <Link to="/dashboard/runs" className="btn btn--primary btn--sm">
                Go to Test Runs
              </Link>
            }
          />
        </section>

        <section className="panel">
          <div className="panel__header">
            <div>
              <h3 className="panel__title">Recent failures</h3>
              <p className="panel__subtitle">
                Failed assertions captured from executed runs
              </p>
            </div>
            <Link to="/dashboard/diagnostics" className="text-link">
              <span>Open Diagnostics</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <DataTable
            columns={failureColumns}
            rows={recentFailures}
            rowKey={(row) => `${row.run_id}-${row.test_id}`}
            loading={loading}
            emptyTitle={
              runs.length === 0
                ? "No failures recorded yet"
                : Object.keys(runDetails).length === 0
                ? "Per-test failure details not captured in this session"
                : "No failures in recorded run details"
            }
            emptyDescription={
              runs.length > 0 && Object.keys(runDetails).length === 0
                ? "Execute a run from Test Runs to capture individual response evidence."
                : "Execute canary runs to inspect failing assertions here."
            }
          />
        </section>
      </div>
    </div>
  );
}
