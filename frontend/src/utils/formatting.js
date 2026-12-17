export function formatTimestamp(value) {
  if (!value) return "—";
  // SQLite CURRENT_TIMESTAMP produces "YYYY-MM-DD HH:MM:SS" in UTC
  const normalized =
    typeof value === "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
      ? `${value.replace(" ", "T")}Z`
      : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatShortTime(value) {
  if (!value) return "—";
  const normalized =
    typeof value === "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
      ? `${value.replace(" ", "T")}Z`
      : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatLatency(latencyMs) {
  if (latencyMs === null || latencyMs === undefined || Number.isNaN(Number(latencyMs))) {
    return "—";
  }
  const num = Number(latencyMs);
  if (num < 1) {
    return `${num.toFixed(3)} ms`;
  }
  return `${num.toFixed(2)} ms`;
}

export function formatPercent(part, total) {
  if (!total || total <= 0) return null;
  return Number(((part / total) * 100).toFixed(1));
}

export function compareRunResults(runA, runB) {
  if (!runA || !runB) {
    return {
      rows: [],
      summary: {
        totalCompared: 0,
        changedResponses: 0,
        newlyFailing: 0,
        newlyPassing: 0,
        passRateA: null,
        passRateB: null,
      },
    };
  }

  const mapA = new Map((runA.results || []).map((item) => [item.test_id, item]));
  const mapB = new Map((runB.results || []).map((item) => [item.test_id, item]));
  const allIds = Array.from(new Set([...mapA.keys(), ...mapB.keys()])).sort(
    (a, b) => a - b
  );

  const rows = allIds.map((testId) => {
    const a = mapA.get(testId) || null;
    const b = mapB.get(testId) || null;
    const base = b || a;

    const responseChanged = Boolean(
      a &&
        b &&
        String(a.response ?? "").trim() !== String(b.response ?? "").trim()
    );

    let statusChange = "partial";
    if (a && b) {
      if (a.passed && !b.passed) statusChange = "newly_failing";
      else if (!a.passed && b.passed) statusChange = "newly_passing";
      else if (a.passed && b.passed) statusChange = "both_passing";
      else statusChange = "both_failing";
    }

    return {
      test_id: testId,
      test_name: base.test_name,
      prompt: base.prompt,
      expected_behavior: base.expected_behavior,
      resultA: a,
      resultB: b,
      responseChanged,
      statusChange,
    };
  });

  const sharedRows = rows.filter((row) => row.resultA && row.resultB);
  const changedResponses = sharedRows.filter((row) => row.responseChanged).length;
  const newlyFailing = sharedRows.filter(
    (row) => row.statusChange === "newly_failing"
  ).length;
  const newlyPassing = sharedRows.filter(
    (row) => row.statusChange === "newly_passing"
  ).length;

  return {
    rows,
    summary: {
      totalCompared: sharedRows.length,
      changedResponses,
      newlyFailing,
      newlyPassing,
      passRateA: formatPercent(runA.passed, runA.total_tests),
      passRateB: formatPercent(runB.passed, runB.total_tests),
    },
  };
}

export function computeOutputDifference(expected, actual) {
  const expStr = String(expected ?? "");
  const actStr = String(actual ?? "");
  const expNorm = expStr.trim().toLowerCase();
  const actNorm = actStr.trim().toLowerCase();

  if (!actStr.trim()) {
    return {
      kind: "empty_response",
      summary: "Model returned an empty or whitespace-only response.",
      expectedLength: expStr.length,
      actualLength: actStr.length,
    };
  }

  if (expNorm === actNorm && expStr !== actStr) {
    return {
      kind: "formatting_only",
      summary: "Normalized text matches, but casing or surrounding whitespace differs.",
      expectedLength: expStr.length,
      actualLength: actStr.length,
    };
  }

  if (actNorm.includes(expNorm) && expNorm.length > 0) {
    return {
      kind: "extra_content",
      summary:
        "Actual response contains the expected text alongside additional tokens, failing exact-match evaluation.",
      expectedLength: expStr.length,
      actualLength: actStr.length,
    };
  }

  return {
    kind: "value_mismatch",
    summary: `Expected "${expStr}" but observed "${actStr}".`,
    expectedLength: expStr.length,
    actualLength: actStr.length,
  };
}

export function buildDiagnosticHypotheses(failedResult, modelVersion, counterpartResult) {
  const hypotheses = [];
  const diff = computeOutputDifference(
    failedResult.expected_behavior,
    failedResult.response
  );

  if (diff.kind === "empty_response") {
    hypotheses.push({
      title: "Empty provider output",
      detail:
        "The model response contained no non-whitespace characters, causing the expectation check to fail.",
    });
  } else if (diff.kind === "extra_content") {
    hypotheses.push({
      title: "Strict exact-match sensitivity",
      detail:
        "The response includes the expected value plus surrounding wording. The current canary evaluator uses full-string trimmed case-insensitive equality.",
    });
  } else {
    hypotheses.push({
      title: "Model output diverged from expected behaviour",
      detail: `Model version ${modelVersion} produced "${failedResult.response}" instead of "${failedResult.expected_behavior}".`,
    });
  }

  if (counterpartResult) {
    if (counterpartResult.passed) {
      hypotheses.push({
        title: "Version-specific behaviour shift",
        detail: `Another recorded run (${counterpartResult.modelVersion}) passed this same canary test with "${counterpartResult.response}", pointing to a change between model versions rather than an invalid test definition.`,
      });
    } else if (
      String(counterpartResult.response ?? "").trim() ===
      String(failedResult.response ?? "").trim()
    ) {
      hypotheses.push({
        title: "Consistent failure across compared versions",
        detail: `Both ${modelVersion} and ${counterpartResult.modelVersion} returned "${failedResult.response}". Verify whether the expected behaviour matches the provider's intended output.`,
      });
    }
  } else {
    hypotheses.push({
      title: "Single-version observation",
      detail:
        "No comparison run from another model version is available in this session to isolate whether this failure is version-specific.",
    });
  }

  return hypotheses;
}
