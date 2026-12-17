import React from "react";

const TONE_MAP = {
  healthy: { tone: "success", label: "Healthy" },
  ok: { tone: "success", label: "Connected" },
  passed: { tone: "success", label: "Passed" },
  newly_passing: { tone: "success", label: "Newly passing" },
  both_passing: { tone: "success", label: "Both passing" },
  unchanged: { tone: "neutral", label: "Unchanged" },
  degraded: { tone: "warning", label: "Degraded" },
  changed: { tone: "warning", label: "Response changed" },
  partial: { tone: "warning", label: "Single run only" },
  failed: { tone: "danger", label: "Failed" },
  offline: { tone: "danger", label: "Offline" },
  newly_failing: { tone: "danger", label: "Newly failing" },
  both_failing: { tone: "danger", label: "Both failing" },
  accent: { tone: "accent", label: "Active" },
  neutral: { tone: "neutral", label: "Unknown" },
};

export default function StatusBadge({ status, label, mono = false }) {
  const mapped = TONE_MAP[status] || { tone: "neutral", label: status || "Unknown" };
  const text = label || mapped.label;

  return (
    <span className={`status-badge status-badge--${mapped.tone} ${mono ? "mono" : ""}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      {text}
    </span>
  );
}
