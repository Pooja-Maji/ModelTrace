import React from "react";
import { AlertCircle, HelpCircle, Info } from "lucide-react";
import {
  buildDiagnosticHypotheses,
  computeOutputDifference,
  formatLatency,
  formatTimestamp,
} from "../utils/formatting";
import StatusBadge from "./StatusBadge";

export default function DiagnosticPanel({ failure }) {
  const {
    test_id,
    test_name,
    prompt,
    expected_behavior,
    response,
    latency_ms,
    run_id,
    model_version,
    timestamp,
    counterpartResult,
  } = failure;

  const diff = computeOutputDifference(expected_behavior, response);
  const hypotheses = buildDiagnosticHypotheses(
    failure,
    model_version,
    counterpartResult
  );

  return (
    <article className="diagnostic-card">
      <div className="diagnostic-card__header">
        <div className="diagnostic-card__title-group">
          <div className="diagnostic-card__title-row">
            <AlertCircle size={17} className="text-danger" aria-hidden="true" />
            <h3>{test_name}</h3>
            <StatusBadge status="failed" />
          </div>
          <div className="diagnostic-card__meta mono">
            <span>Test #{test_id}</span>
            <span>Run #{run_id}</span>
            <span>Model: {model_version}</span>
            <span>Latency: {formatLatency(latency_ms)}</span>
            <span>Recorded: {formatTimestamp(timestamp)}</span>
          </div>
        </div>
      </div>

      <div className="diagnostic-card__prompt">
        <span className="diagnostic-label">Prompt</span>
        <p className="mono">{prompt}</p>
      </div>

      <div className="diagnostic-evidence-panel">
        <div className="diagnostic-evidence-panel__bar">
          <span>Recorded response evidence</span>
          <span className="mono">
            expected_len={diff.expectedLength} · actual_len={diff.actualLength}
          </span>
        </div>
        <div className="diagnostic-diff-grid">
          <div className="diagnostic-diff-col">
            <span className="diagnostic-diff-tag diagnostic-diff-tag--expected">
              Expected behaviour
            </span>
            <pre className="mono">{expected_behavior}</pre>
          </div>
          <div className="diagnostic-diff-col">
            <span className="diagnostic-diff-tag diagnostic-diff-tag--actual">
              Actual response ({model_version})
            </span>
            <pre className="mono">{response}</pre>
          </div>
        </div>
        <div className="diagnostic-diff-summary">
          <strong>Observed difference:</strong> {diff.summary}
        </div>
      </div>

      <div className="diagnostic-hypotheses">
        <div className="diagnostic-hypotheses__heading">
          <HelpCircle size={15} aria-hidden="true" />
          <span>Possible explanations (Hypotheses — unverified)</span>
        </div>
        <ul className="diagnostic-hypotheses__list">
          {hypotheses.map((item, idx) => (
            <li key={idx}>
              <strong>{item.title}:</strong> {item.detail}
            </li>
          ))}
        </ul>
        <p className="diagnostic-hypotheses__disclaimer">
          <Info size={13} aria-hidden="true" />
          <span>
            Hypotheses are derived strictly from recorded inputs and outputs. ModelTrace does not inspect private model-provider weights, prompts, or internals.
          </span>
        </p>
      </div>
    </article>
  );
}
