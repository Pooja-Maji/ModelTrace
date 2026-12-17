import React from "react";
import { Cpu, Database, Server, Shield } from "lucide-react";
import { API_BASE_URL } from "../services/api";
import StatusBadge from "../components/StatusBadge";

const PROVIDERS = [
  {
    name: "MockModelProvider",
    version: "mock-v1",
    mode: "Simulated local provider",
    status: "Available",
  },
  {
    name: "MockModelProvider",
    version: "mock-v2",
    mode: "Simulated local provider",
    status: "Available",
  },
];

export default function SettingsPage({ health, healthError }) {
  const envMode = import.meta.env.MODE || "development";
  const backendHealthy = !healthError && health?.status === "healthy";
  const dbHealthy = !healthError && health?.checks?.database === "ok";

  return (
    <div className="page-stack">
      <div className="settings-grid">
        <section className="panel">
          <div className="panel__header">
            <div>
              <h3 className="panel__title">Application configuration</h3>
              <p className="panel__subtitle">
                Runtime client configuration (non-sensitive values only)
              </p>
            </div>
            <Server size={18} className="panel__icon" aria-hidden="true" />
          </div>

          <div className="kv-list">
            <div className="kv-row">
              <span>Backend API base URL</span>
              <code className="inline-code mono">{API_BASE_URL}</code>
            </div>
            <div className="kv-row">
              <span>Config source</span>
              <span className="mono muted-text">
                {import.meta.env.VITE_API_URL
                  ? "VITE_API_URL"
                  : "Local fallback (http://localhost:8000)"}
              </span>
            </div>
            <div className="kv-row">
              <span>Frontend build mode</span>
              <span className="mono">{envMode}</span>
            </div>
            <div className="kv-row">
              <span>Backend service</span>
              <StatusBadge
                status={healthError ? "offline" : backendHealthy ? "healthy" : "degraded"}
                label={healthError ? "Offline" : health?.status || "Unknown"}
              />
            </div>
            <div className="kv-row">
              <span>SQLite database</span>
              <StatusBadge
                status={dbHealthy ? "ok" : healthError ? "offline" : "degraded"}
                label={dbHealthy ? "Responding" : "Not verified"}
              />
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel__header">
            <div>
              <h3 className="panel__title">Environment &amp; security</h3>
              <p className="panel__subtitle">
                Observability boundaries and credential policy
              </p>
            </div>
            <Shield size={18} className="panel__icon" aria-hidden="true" />
          </div>

          <div className="kv-list">
            <div className="kv-row">
              <span>API keys / provider secrets</span>
              <span className="muted-text">
                Not stored or exposed in the frontend
              </span>
            </div>
            <div className="kv-row">
              <span>Persistence engine</span>
              <span className="mono">SQLite (backend/data/modeltrace.db)</span>
            </div>
            <div className="kv-row">
              <span>Evaluation rule</span>
              <span className="mono">Trimmed case-insensitive exact match</span>
            </div>
            <div className="kv-row">
              <span>Per-run detail retrieval</span>
              <span className="mono">GET /api/runs/&#123;run_id&#125;</span>
            </div>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h3 className="panel__title">Available model providers</h3>
            <p className="panel__subtitle">
              Supported model versions configured in backend/app/test_engine.py
            </p>
          </div>
          <Cpu size={18} className="panel__icon" aria-hidden="true" />
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Model version</th>
                <th>Execution mode</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {PROVIDERS.map((p) => (
                <tr key={p.version}>
                  <td>{p.name}</td>
                  <td className="mono">{p.version}</td>
                  <td>{p.mode}</td>
                  <td>
                    <StatusBadge status="accent" label={p.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h3 className="panel__title">Platform capabilities status</h3>
            <p className="panel__subtitle">
              Clear separation between active backend capabilities and pending extensions
            </p>
          </div>
          <Database size={18} className="panel__icon" aria-hidden="true" />
        </div>

        <div className="kv-list">
          <div className="kv-row">
            <span>Canary test CRUD &amp; simulated run execution</span>
            <StatusBadge status="healthy" label="Operational" />
          </div>
          <div className="kv-row">
            <span>Historical run summary persistence (SQLite)</span>
            <StatusBadge status="healthy" label="Operational" />
          </div>
          <div className="kv-row">
            <span>Historical per-test results endpoint (GET /api/runs/:id)</span>
            <StatusBadge status="healthy" label="Operational" />
          </div>
          <div className="kv-row">
            <span>External production LLM provider connectors</span>
            <StatusBadge status="neutral" label="Not implemented in backend" />
          </div>
        </div>
      </section>
    </div>
  );
}
