"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { generatePlan, approvePlan } from "@/lib/api";

interface Plan {
  intentId: string;
  summary: string;
  steps: Array<{
    type: string;
    params: Record<string, unknown>;
    reasoning: string;
    estimatedImpact: string;
  }>;
  estimatedApr: string;
  risks: string[];
}

export default function PlanPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const intentId = searchParams.get("intentId");

  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!intentId) return;
    generatePlan(intentId)
      .then((data) => setPlan(data as Plan))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [intentId]);

  async function handleApprove() {
    if (!intentId) return;
    setApproving(true);
    try {
      await approvePlan(intentId);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Approval failed");
    } finally {
      setApproving(false);
    }
  }

  if (!intentId) {
    return (
      <main className="flex-1 flex items-center justify-center p-6">
        <p className="text-muted">No intent ID provided.</p>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted">Your CFO is analyzing the market...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-danger mb-4">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="text-accent hover:text-accent-light"
          >
            Go back
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <h1 className="text-2xl font-bold mb-2">Your Investment Plan</h1>
        <p className="text-muted mb-8">
          Review the strategy below. Once approved, your CFO will execute
          autonomously.
        </p>

        {/* Strategy Summary */}
        <div className="bg-card border border-card-border rounded-xl p-6 mb-6">
          <h2 className="font-semibold text-lg mb-2">Strategy</h2>
          <p className="text-foreground">{plan?.summary}</p>
          <div className="mt-4 inline-block bg-accent/10 text-accent px-3 py-1 rounded-full text-sm font-medium">
            Est. APR: {plan?.estimatedApr}
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-3 mb-6">
          <h2 className="font-semibold text-lg">Planned Actions</h2>
          {plan?.steps.map((step, i) => (
            <div
              key={i}
              className="bg-card border border-card-border rounded-xl p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-accent/20 text-accent text-xs font-mono px-2 py-0.5 rounded">
                  {step.type}
                </span>
                <span className="text-sm text-muted">Step {i + 1}</span>
              </div>
              <p className="text-sm">{step.reasoning}</p>
              <p className="text-xs text-muted mt-1">{step.estimatedImpact}</p>
            </div>
          ))}
        </div>

        {/* Risks */}
        {plan?.risks && plan.risks.length > 0 && (
          <div className="bg-card border border-warning/30 rounded-xl p-4 mb-8">
            <h3 className="text-warning font-medium text-sm mb-2">
              Risks to be aware of
            </h3>
            <ul className="text-sm text-muted space-y-1">
              {plan.risks.map((r, i) => (
                <li key={i}>- {r}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Approve */}
        <button
          onClick={handleApprove}
          disabled={approving}
          className="w-full bg-accent hover:bg-accent-light disabled:opacity-50 text-white font-semibold py-4 rounded-xl transition-colors text-lg"
        >
          {approving ? "Activating agent..." : "Approve & Start Agent"}
        </button>
      </div>
    </main>
  );
}
