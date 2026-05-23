"use client";

import { useState } from "react";
import { createIntent } from "@/lib/api";
import { useRouter } from "next/navigation";

const RISK_OPTIONS = [
  {
    value: "conservative",
    label: "Conservative",
    desc: "Lower risk, stable returns. Max 5% drawdown.",
    color: "text-success",
  },
  {
    value: "moderate",
    label: "Moderate",
    desc: "Balanced risk/reward. Max 15% drawdown.",
    color: "text-warning",
  },
  {
    value: "aggressive",
    label: "Aggressive",
    desc: "Higher risk for higher returns. Max 30% drawdown.",
    color: "text-danger",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [goal, setGoal] = useState("");
  const [amount, setAmount] = useState("");
  const [token, setToken] = useState("USDC");
  const [risk, setRisk] = useState("moderate");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const intent = (await createIntent({
        goalText: goal,
        depositAmount: Number(amount),
        depositToken: token,
        riskTolerance: risk,
      })) as { id: string };

      router.push(`/plan?intentId=${intent.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Personal CFO Agent
          </h1>
          <p className="text-muted text-lg">
            Tell me your goal. I&apos;ll handle the rest.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Goal */}
          <div>
            <label className="block text-sm font-medium mb-2">
              What&apos;s your goal?
            </label>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder='e.g. "Grow my USDC steadily with low risk" or "Maximize yield on my SOL"'
              className="w-full bg-card border border-card-border rounded-xl p-4 text-foreground placeholder:text-muted resize-none h-24 focus:outline-none focus:ring-2 focus:ring-accent"
              required
            />
          </div>

          {/* Amount + Token */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2">Amount</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100"
                min="1"
                step="any"
                className="w-full bg-card border border-card-border rounded-xl p-4 text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                required
              />
            </div>
            <div className="w-32">
              <label className="block text-sm font-medium mb-2">Token</label>
              <select
                value={token}
                onChange={(e) => setToken(e.target.value)}
                aria-label="Deposit token"
                className="w-full bg-card border border-card-border rounded-xl p-4 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="USDC">USDC</option>
                <option value="SOL">SOL</option>
                <option value="USDT">USDT</option>
              </select>
            </div>
          </div>

          {/* Risk Tolerance */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Risk tolerance
            </label>
            <div className="grid grid-cols-3 gap-3">
              {RISK_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRisk(opt.value)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    risk === opt.value
                      ? "border-accent bg-accent/10"
                      : "border-card-border bg-card hover:border-muted"
                  }`}
                >
                  <div className={`font-semibold text-sm ${opt.color}`}>
                    {opt.label}
                  </div>
                  <div className="text-xs text-muted mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-danger text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !goal || !amount}
            className="w-full bg-accent hover:bg-accent-light disabled:opacity-50 text-white font-semibold py-4 rounded-xl transition-colors text-lg"
          >
            {loading ? "Creating plan..." : "Let my CFO handle it"}
          </button>
        </form>
      </div>
    </main>
  );
}
