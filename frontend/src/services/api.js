const rawBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

const RUN_DETAILS_STORAGE_KEY = "modeltrace_run_details_v1";

export class ApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

function extractErrorMessage(payload, fallback) {
  if (!payload) return fallback;
  if (typeof payload.detail === "string") return payload.detail;
  if (Array.isArray(payload.detail)) {
    return payload.detail
      .map((item) => item?.msg || JSON.stringify(item))
      .join("; ");
  }
  if (typeof payload.message === "string") return payload.message;
  return fallback;
}

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const headers = {
    Accept: "application/json",
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch (err) {
    throw new ApiError(
      `Unable to reach the ModelTrace backend at ${API_BASE_URL}. Verify the FastAPI server is running.`,
      0,
      null
    );
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message = extractErrorMessage(
      typeof data === "object" ? data : null,
      `Request failed with HTTP ${response.status}`
    );
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export async function getHealth() {
  return request("/api/health");
}

export async function getCanaryTests() {
  return request("/api/canary-tests");
}

export async function createCanaryTest({ name, prompt, expected_behavior }) {
  return request("/api/canary-tests", {
    method: "POST",
    body: JSON.stringify({ name, prompt, expected_behavior }),
  });
}

export async function deleteCanaryTest(testId) {
  return request(`/api/canary-tests/${encodeURIComponent(testId)}`, {
    method: "DELETE",
  });
}

export async function executeCanaryRun(modelVersion) {
  const result = await request("/api/runs", {
    method: "POST",
    body: JSON.stringify({ model_version: modelVersion }),
  });

  if (result && result.run_id != null) {
    saveRunDetailToCache({
      ...result,
      executed_at: new Date().toISOString(),
    });
  }

  return result;
}

export async function getTestRuns() {
  return request("/api/runs");
}

export async function getTestRunDetail(runId) {
  return request(`/api/runs/${encodeURIComponent(runId)}`);
}

export function loadRunDetailsCache() {
  try {
    const raw = window.localStorage.getItem(RUN_DETAILS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveRunDetailToCache(runDetail) {
  if (!runDetail || runDetail.run_id == null) return;
  try {
    const existing = loadRunDetailsCache();
    existing[String(runDetail.run_id)] = runDetail;
    window.localStorage.setItem(
      RUN_DETAILS_STORAGE_KEY,
      JSON.stringify(existing)
    );
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function reconcileRunDetailsCache(validRunIds) {
  const validSet = new Set(validRunIds.map((id) => String(id)));
  const current = loadRunDetailsCache();
  const reconciled = {};
  let changed = false;

  for (const [key, value] of Object.entries(current)) {
    if (validSet.has(key)) {
      reconciled[key] = value;
    } else {
      changed = true;
    }
  }

  if (changed) {
    try {
      window.localStorage.setItem(
        RUN_DETAILS_STORAGE_KEY,
        JSON.stringify(reconciled)
      );
    } catch {
      // Ignore storage errors
    }
  }

  return reconciled;
}
