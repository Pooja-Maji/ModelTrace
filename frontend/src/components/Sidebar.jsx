import React from "react";
import {
  Activity,
  ArrowLeft,
  FlaskConical,
  GitCompare,
  LayoutDashboard,
  PlayCircle,
  SearchCheck,
  Settings,
  X,
} from "lucide-react";
import { Link, useRouter } from "../router";
import StatusBadge from "./StatusBadge";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/dashboard/tests", label: "Test Suites", icon: FlaskConical },
  { to: "/dashboard/runs", label: "Test Runs", icon: PlayCircle },
  { to: "/dashboard/comparison", label: "Model Comparison", icon: GitCompare },
  { to: "/dashboard/diagnostics", label: "Diagnostics", icon: SearchCheck },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ health, healthError, mobileOpen, onClose }) {
  const { pathname } = useRouter();

  const backendStatus = healthError
    ? "offline"
    : health?.status === "healthy"
    ? "healthy"
    : health
    ? "degraded"
    : "neutral";

  const backendLabel = healthError
    ? "Offline"
    : health?.status === "healthy"
    ? "API Connected"
    : health
    ? "Degraded"
    : "Checking";

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar--open" : ""}`}>
        <div className="sidebar__top">
          <Link to="/" className="brand-link" onClick={onClose}>
            <span className="brand-mark" aria-hidden="true">
              <Activity size={18} strokeWidth={2.1} />
            </span>
            <span className="brand-text">
              <strong>ModelTrace</strong>
              <span>OBSERVABILITY CONSOLE</span>
            </span>
          </Link>
          <button
            type="button"
            className="sidebar__close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar__section-label">MONITORING</div>
        <nav className="sidebar__nav" aria-label="Dashboard navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const isActive = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                onClick={onClose}
                className={`sidebar__item ${isActive ? "sidebar__item--active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={17} strokeWidth={1.85} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__health">
            <span className="sidebar__health-label">Backend status</span>
            <StatusBadge status={backendStatus} label={backendLabel} />
          </div>
          <Link to="/" className="sidebar__back-link" onClick={onClose}>
            <ArrowLeft size={14} />
            <span>Back to landing page</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
