import React from "react";

export default function MetricCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = "default",
  mono = false,
}) {
  return (
    <article className={`metric-card metric-card--${tone}`}>
      <div className="metric-card__header">
        <span className="metric-card__label">{label}</span>
        {Icon && (
          <span className="metric-card__icon" aria-hidden="true">
            <Icon size={16} strokeWidth={1.8} />
          </span>
        )}
      </div>
      <div className={`metric-card__value ${mono ? "mono" : ""}`}>
        {value}
      </div>
      {subtext && <p className="metric-card__subtext">{subtext}</p>}
    </article>
  );
}
