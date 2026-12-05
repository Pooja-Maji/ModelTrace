import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  CircleHelp,
  Clock3,
  Gauge,
  Layers3,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastChecked, setLastChecked] = useState(null);
  const [error, setError] = useState("");

  async function checkBackend() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/health`);
      if (!response.ok) {
        throw new Error(`Backend returned HTTP ${response.status}`);
      }
      const result = await response.json();
      setHealth(result);
      setLastChecked(new Date());
    } catch (err) {
      setHealth(null);
      setError(err.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    checkBackend();
  }, []);

  const backendHealthy = health?.status === "healthy";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Activity size={21} />
          </div>
          <div>
            <strong>ModelTrace</strong>
            <span>MODEL OBSERVABILITY</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <div className="nav-item active">
          <Layers3 size={18} /> Overview
        </div>
        <div className="nav-item muted">
          <Activity size={18} /> Test suites <small>Coming soon</small>
        </div>
        <div className="nav-item muted">
          <ShieldCheck size={18} /> Change detection <small>Coming soon</small>
        </div>
        <div className="nav-item muted">
          <Gauge size={18} /> Diagnostics <small>Coming soon</small>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-dot" /> Foundation milestone
          </div>
          <span>Built for reliable model operations</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">WORKSPACE / OVERVIEW</span>
            <h1>System overview</h1>
          </div>
          <div className="topbar-right">
            <span className="environment">Development</span>
            <div className="avatar">MT</div>
          </div>
        </header>

        <section className="intro">
          <div>
            <p className="eyebrow">MODELTRACE CONTROL CENTER</p>
            <h2>Know when model behaviour changes.</h2>
            <p className="intro-copy">
              A single place to test, compare and investigate model behaviour.
              Your monitoring foundation is being set up.
            </p>
          </div>
          <div className="intro-icon">
            <Activity size={34} />
          </div>
        </section>

        <section className="section-heading">
          <div>
            <h3>Platform health</h3>
            <p>Live status from the ModelTrace backend</p>
          </div>
          <button
            className="refresh-button"
            onClick={checkBackend}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />{" "}
            {loading ? "Checking..." : "Refresh"}
          </button>
        </section>

        <section className="metrics-grid">
          <article className="metric-card">
            <div className="metric-top">
              <span>Backend API</span>
              <Activity size={18} />
            </div>
            <strong className={backendHealthy ? "good-value" : "neutral-value"}>
              {backendHealthy ? "Healthy" : error ? "Offline" : "Checking"}
            </strong>
            <span className="metric-foot">
              {backendHealthy
                ? "Health endpoint responding"
                : "Waiting for health check"}
            </span>
          </article>
          <article className="metric-card">
            <div className="metric-top">
              <span>Canary tests</span>
              <Layers3 size={18} />
            </div>
            <strong>Not configured</strong>
            <span className="metric-foot">Synthetic test engine is next</span>
          </article>
          <article className="metric-card">
            <div className="metric-top">
              <span>Behaviour changes</span>
              <AlertTriangle size={18} />
            </div>
            <strong>Not measured</strong>
            <span className="metric-foot">Baseline comparison is next</span>
          </article>
          <article className="metric-card">
            <div className="metric-top">
              <span>Average latency</span>
              <Clock3 size={18} />
            </div>
            <strong>Not measured</strong>
            <span className="metric-foot">Performance tracking is next</span>
          </article>
        </section>

        <section className="content-grid">
          <article className="panel">
            <div className="panel-heading">
              <div>
                <h3>Service connectivity</h3>
                <p>Application foundation checks</p>
              </div>
              <CheckCircle2 size={19} />
            </div>
            <div className="check-row">
              <span>React dashboard</span>
              <span className="check-ok">Running in browser</span>
            </div>
            <div className="check-row">
              <span>FastAPI backend</span>
              <span className={backendHealthy ? "check-ok" : "check-wait"}>
                {backendHealthy ? "Connected" : "Not connected"}
              </span>
            </div>
            <div className="check-row">
              <span>SQLite database</span>
              <span
                className={
                  health?.checks?.database === "ok" ? "check-ok" : "check-wait"
                }
              >
                {health?.checks?.database === "ok"
                  ? "Responding"
                  : "Not verified"}
              </span>
            </div>
            {error && (
              <div className="error-note">
                <AlertTriangle size={16} /> {error}. Start the backend, then
                refresh.
              </div>
            )}
            <div className="last-checked">
              Last checked:{" "}
              {lastChecked
                ? lastChecked.toLocaleTimeString()
                : "Not checked yet"}
            </div>
          </article>

          <article className="panel next-panel">
            <div className="panel-heading">
              <div>
                <h3>Next milestone</h3>
                <p>Build the first monitoring capability</p>
              </div>
              <ArrowUpRight size={19} />
            </div>
            <div className="milestone-number">
              01 <span> / 04</span>
            </div>
            <h4>Synthetic canary testing</h4>
            <p className="milestone-copy">
              Create repeatable test prompts, record expected behaviour and
              execute them against a model provider.
            </p>
            <div className="milestone-progress">
              <span />
            </div>
            <div className="milestone-foot">
              <span>Foundation</span>
              <span>In progress</span>
            </div>
          </article>
        </section>

        <footer>
          <span>ModelTrace · Early development build</span>
          <span>
            <CircleHelp size={14} /> Monitoring metrics appear as features are
            implemented
          </span>
        </footer>
      </main>
    </div>
  );
}
