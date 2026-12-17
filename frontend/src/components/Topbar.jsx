import React from "react";
import { Menu, RefreshCw } from "lucide-react";
import { Link } from "../router";

export default function Topbar({
  title,
  subtitle,
  onRefresh,
  refreshing,
  lastUpdated,
  onOpenMenu,
}) {
  const mode = import.meta.env.MODE === "production" ? "Production" : "Development";
  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <div>
          <div className="topbar__crumb">
            <span>ModelTrace Workspace</span>
            <span aria-hidden="true">/</span>
            <span>{title}</span>
          </div>
          <h1 className="topbar__title">{title}</h1>
          {subtitle && <p className="topbar__subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar__actions">
        <span className="topbar__date mono">{todayLabel}</span>
        <span className="env-pill">{mode}</span>
        {lastUpdated && (
          <span className="topbar__updated mono" title="Last data refresh">
            Synced{" "}
            {lastUpdated.toLocaleTimeString(undefined, {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </span>
        )}
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={onRefresh}
          disabled={refreshing}
        >
          <RefreshCw size={14} className={refreshing ? "spin" : ""} />
          <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
        </button>
        <Link to="/" className="btn btn--ghost btn--sm topbar__home-link">
          Public Site
        </Link>
      </div>
    </header>
  );
}
