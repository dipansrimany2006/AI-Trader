const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// Intent
export function createIntent(data: {
  goalText: string;
  depositAmount: number;
  depositToken: string;
  riskTolerance: string;
}) {
  return fetchApi("/api/intent", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getIntents() {
  return fetchApi("/api/intent");
}

// Plan
export function generatePlan(intentId: string) {
  return fetchApi(`/api/plan/${intentId}`, { method: "POST" });
}

export function approvePlan(intentId: string) {
  return fetchApi(`/api/plan/${intentId}/approve`, { method: "POST" });
}

// Dashboard
export function getDashboard() {
  return fetchApi("/api/dashboard");
}

// Activity
export function getActivity(limit = 20) {
  return fetchApi(`/api/activity?limit=${limit}`);
}

// Agent
export function startAgent() {
  return fetchApi("/api/agent/start", { method: "POST" });
}

export function stopAgent() {
  return fetchApi("/api/agent/stop", { method: "POST" });
}

export function getAgentStatus() {
  return fetchApi("/api/agent/status");
}
