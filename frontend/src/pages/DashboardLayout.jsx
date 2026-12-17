import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import OverviewPage from "./OverviewPage";
import TestSuitesPage from "./TestSuitesPage";
import TestRunsPage from "./TestRunsPage";
import ComparisonPage from "./ComparisonPage";
import DiagnosticsPage from "./DiagnosticsPage";
import SettingsPage from "./SettingsPage";
import {
  createCanaryTest,
  deleteCanaryTest,
  executeCanaryRun,
  getCanaryTests,
  getHealth,
  getTestRunDetail,
  getTestRuns,
  loadRunDetailsCache,
  reconcileRunDetailsCache,
  saveRunDetailToCache,
} from "../services/api";

const PAGE_META = {
  "/dashboard": {
    title: "Overview",
    subtitle: "Live status, canary suite coverage, and recent execution activity",
  },
  "/dashboard/tests": {
    title: "Test Suites",
    subtitle: "Create, inspect, and manage synthetic canary tests stored in SQLite",
  },
  "/dashboard/runs": {
    title: "Test Runs",
    subtitle: "Execute canary suites against mock-v1 or mock-v2 and inspect historical runs",
  },
  "/dashboard/comparison": {
    title: "Model Comparison",
    subtitle: "Compare test-by-test responses and pass rates across model versions",
  },
  "/dashboard/diagnostics": {
    title: "Diagnostics",
    subtitle: "Inspect failed assertions, output deltas, and evidence-based hypotheses",
  },
  "/dashboard/settings": {
    title: "Settings",
    subtitle: "Application configuration, supported model versions, and environment status",
  },
};

export default function DashboardLayout({ pathname }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState("");
  const [canaryTests, setCanaryTests] = useState([]);
  const [runs, setRuns] = useState([]);
  const [runDetails, setRunDetails] = useState(() => loadRunDetailsCache());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const syncRunDetailsFromBackend = useCallback(async (runsList) => {
    const validIds = new Set(runsList.map((r) => String(r.id)));
    const cached = reconcileRunDetailsCache(runsList.map((r) => r.id));
    const missingRuns = runsList.filter((r) => !cached[String(r.id)]);

    if (missingRuns.length === 0) {
      setRunDetails(cached);
      return;
    }

    const detailResults = await Promise.allSettled(
      missingRuns.map((r) => getTestRunDetail(r.id))
    );

    const nextDetails = { ...cached };
    for (const res of detailResults) {
      if (res.status === "fulfilled" && res.value && res.value.run_id != null) {
        const key = String(res.value.run_id);
        if (validIds.has(key)) {
          nextDetails[key] = res.value;
          saveRunDetailToCache(res.value);
        }
      }
    }
    setRunDetails(nextDetails);
  }, []);

  const loadDashboardData = useCallback(async ({ isManual = false } = {}) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    setApiError("");

    const [healthRes, testsRes, runsRes] = await Promise.allSettled([
      getHealth(),
      getCanaryTests(),
      getTestRuns(),
    ]);

    if (healthRes.status === "fulfilled") {
      setHealth(healthRes.value);
      setHealthError("");
    } else {
      setHealth(null);
      setHealthError(healthRes.reason?.message || "Backend unreachable.");
    }

    if (testsRes.status === "fulfilled") {
      setCanaryTests(Array.isArray(testsRes.value) ? testsRes.value : []);
    }

    if (runsRes.status === "fulfilled") {
      const nextRuns = Array.isArray(runsRes.value) ? runsRes.value : [];
      setRuns(nextRuns);
      await syncRunDetailsFromBackend(nextRuns);
    }

    const firstFailure = [healthRes, testsRes, runsRes].find(
      (res) => res.status === "rejected"
    );
    if (firstFailure) {
      setApiError(
        firstFailure.reason?.message || "Could not load data from the backend API."
      );
    }

    setLastUpdated(new Date());
    setLoading(false);
    setRefreshing(false);
  }, [syncRunDetailsFromBackend]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  async function handleCreateTest(payload) {
    const created = await createCanaryTest(payload);
    setCanaryTests((prev) => [...prev, created]);
    return created;
  }

  async function handleDeleteTest(testId) {
    const res = await deleteCanaryTest(testId);
    setCanaryTests((prev) => prev.filter((item) => item.id !== testId));
    // Refresh runs and re-fetch details because deleted test results change historical run counts
    try {
      const updatedRuns = await getTestRuns();
      setRuns(updatedRuns);
      const refreshed = await Promise.allSettled(
        updatedRuns.map((r) => getTestRunDetail(r.id))
      );
      const nextDetails = {};
      for (const item of refreshed) {
        if (item.status === "fulfilled" && item.value && item.value.run_id != null) {
          nextDetails[String(item.value.run_id)] = item.value;
          saveRunDetailToCache(item.value);
        }
      }
      setRunDetails(nextDetails);
    } catch {
      // Non-blocking refresh
    }
    return res;
  }

  async function handleExecuteRun(modelVersion) {
    const result = await executeCanaryRun(modelVersion);
    if (result && result.run_id != null) {
      setRunDetails(loadRunDetailsCache());
      try {
        const updatedRuns = await getTestRuns();
        setRuns(updatedRuns);
      } catch {
        // Non-blocking refresh
      }
    }
    return result;
  }

  const meta = PAGE_META[pathname] || PAGE_META["/dashboard"];

  function renderPage() {
    switch (pathname) {
      case "/dashboard":
        return (
          <OverviewPage
            health={health}
            healthError={healthError}
            canaryTests={canaryTests}
            runs={runs}
            runDetails={runDetails}
            loading={loading}
          />
        );
      case "/dashboard/tests":
        return (
          <TestSuitesPage
            canaryTests={canaryTests}
            loading={loading}
            onCreateTest={handleCreateTest}
            onDeleteTest={handleDeleteTest}
          />
        );
      case "/dashboard/runs":
        return (
          <TestRunsPage
            canaryTests={canaryTests}
            runs={runs}
            runDetails={runDetails}
            loading={loading}
            onExecuteRun={handleExecuteRun}
          />
        );
      case "/dashboard/comparison":
        return (
          <ComparisonPage
            canaryTests={canaryTests}
            runs={runs}
            runDetails={runDetails}
            onExecuteRun={handleExecuteRun}
          />
        );
      case "/dashboard/diagnostics":
        return <DiagnosticsPage runs={runs} runDetails={runDetails} />;
      case "/dashboard/settings":
        return <SettingsPage health={health} healthError={healthError} />;
      default:
        return (
          <OverviewPage
            health={health}
            healthError={healthError}
            canaryTests={canaryTests}
            runs={runs}
            runDetails={runDetails}
            loading={loading}
          />
        );
    }
  }

  return (
    <div className="dashboard-shell">
      <Sidebar
        health={health}
        healthError={healthError}
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="dashboard-workspace">
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          onRefresh={() => loadDashboardData({ isManual: true })}
          refreshing={refreshing}
          lastUpdated={lastUpdated}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />

        <main className="dashboard-main">
          {apiError && (
            <div className="alert-banner alert-banner--error" role="alert">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>{apiError}</span>
            </div>
          )}
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
