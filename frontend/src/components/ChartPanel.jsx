import React from "react";
import { BarChart3 } from "lucide-react";
import { formatShortTime } from "../utils/formatting";

export default function ChartPanel({
  title,
  subtitle,
  runs = [],
  emptyMessage = "Execute a canary run to populate historical pass/fail trends.",
}) {
  // Display oldest-to-newest left-to-right (up to last 12 runs)
  const chartRuns = [...runs].slice(0, 12).reverse();
  const maxTotal = Math.max(
    1,
    ...chartRuns.map((r) => Number(r.total_tests || 0))
  );

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <h3 className="panel__title">{title}</h3>
          {subtitle && <p className="panel__subtitle">{subtitle}</p>}
        </div>
        <BarChart3 size={18} className="panel__icon" aria-hidden="true" />
      </div>

      {chartRuns.length === 0 ? (
        <div className="empty-state empty-state--compact">
          <p className="empty-state__title">No test run history yet</p>
          <p className="empty-state__desc">{emptyMessage}</p>
        </div>
      ) : (
        <div className="chart-container">
          <div className="chart-legend">
            <span className="chart-legend__item">
              <span className="chart-legend__swatch chart-legend__swatch--pass" />
              Passed
            </span>
            <span className="chart-legend__item">
              <span className="chart-legend__swatch chart-legend__swatch--fail" />
              Failed
            </span>
            <span className="chart-legend__meta mono">
              Showing {chartRuns.length} {chartRuns.length === 1 ? "run" : "runs"}
            </span>
          </div>

          <div className="bar-chart" role="img" aria-label="Historical test run pass and fail counts">
            {chartRuns.map((run) => {
              const total = Number(run.total_tests || 0);
              const passed = Number(run.passed || 0);
              const failed = Number(run.failed || 0);
              const passHeight = total > 0 ? Math.round((passed / maxTotal) * 100) : 0;
              const failHeight = total > 0 ? Math.round((failed / maxTotal) * 100) : 0;

              return (
                <div
                  key={run.id}
                  className="bar-chart__col"
                  title={`Run #${run.id} (${run.model_version}): ${passed} passed, ${failed} failed of ${total} tests`}
                >
                  <div className="bar-chart__counts mono">
                    {passed}/{total}
                  </div>
                  <div className="bar-chart__track">
                    {failed > 0 && (
                      <div
                        className="bar-chart__segment bar-chart__segment--fail"
                        style={{ height: `${Math.max(failHeight, 6)}%` }}
                      />
                    )}
                    {passed > 0 && (
                      <div
                        className="bar-chart__segment bar-chart__segment--pass"
                        style={{ height: `${Math.max(passHeight, 6)}%` }}
                      />
                    )}
                  </div>
                  <div className="bar-chart__label mono">#{run.id}</div>
                  <div className="bar-chart__sublabel mono">{run.model_version}</div>
                  <div className="bar-chart__time mono">
                    {formatShortTime(run.created_at)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
