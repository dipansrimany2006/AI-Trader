"use client";

import { useEffect, useState } from "react";
import { getDashboard, startAgent, stopAgent } from "@/lib/api";
import Link from "next/link";

interface DashboardData {
  intent: { id: string; goalText: string; status: string } | null;
  agentRunning: boolean;
  portfolio: {
    totalValue: number;
    walletValue: number;
    positionsValue: number;
    positionCount: number;
    balances: Array<{ symbol: string; amount: number; usdValue: number }>;
  } | null;
  lastLoop: {
    timestamp: string;
    actionsProposed: number;
    actionsExecuted: number;
    error: string | null;
  } | null;
  error?: string;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 15_000);
    return () => clearInterval(interval);
  }, []);

  async function fetchDashboard() {
    try {
      const d = (await getDashboard()) as DashboardData;
      setData(d);
    } catch {
      // silent fail on polling
    } finally {
      setLoading(false);
    }
  }

  async function toggleAgent() {
    if (!data) return;
    if (data.agentRunning) {
      await stopAgent();
    } else {
      await startAgent();
    }
    fetchDashboard();
  }

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
      </main>
    );
  }

  const p = data?.portfolio;

  return (
    <main className="flex-1 p-6 max-w-4xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          {data?.intent && (
            <p className="text-muted text-sm mt-1">
              &quot;{data.intent.goalText}&quot;
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              data?.agentRunning ? "bg-success animate-pulse" : "bg-muted"
            }`}
          />
          <span className="text-sm text-muted">
            {data?.agentRunning ? "Agent active" : "Agent paused"}
          </span>
          <button
            onClick={toggleAgent}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              data?.agentRunning
                ? "bg-danger/10 text-danger hover:bg-danger/20"
                : "bg-success/10 text-success hover:bg-success/20"
            }`}
          >
            {data?.agentRunning ? "Pause" : "Resume"}
          </button>
        </div>
      </div>

      {/* Portfolio Cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="text-muted text-xs uppercase tracking-wider mb-1">
            Total Value
          </div>
          <div className="text-2xl font-bold">
            ${p?.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "—"}
          </div>
        </div>
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="text-muted text-xs uppercase tracking-wider mb-1">
            In Positions
          </div>
          <div className="text-2xl font-bold">
            ${p?.positionsValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "—"}
          </div>
          <div className="text-xs text-muted mt-1">
            {p?.positionCount ?? 0} active
          </div>
        </div>
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="text-muted text-xs uppercase tracking-wider mb-1">
            Wallet
          </div>
          <div className="text-2xl font-bold">
            ${p?.walletValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "—"}
          </div>
        </div>
      </div>

      {/* Balances */}
      {p?.balances && p.balances.length > 0 && (
        <div className="bg-card border border-card-border rounded-xl p-5 mb-8">
          <h2 className="font-semibold mb-3">Wallet Balances</h2>
          <div className="space-y-2">
            {p.balances.map((b) => (
              <div
                key={b.symbol}
                className="flex items-center justify-between text-sm"
              >
                <span className="font-mono">{b.symbol}</span>
                <span>
                  {b.amount.toLocaleString()} (${b.usdValue.toFixed(2)})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Agent Status */}
      {data?.lastLoop && (
        <div className="bg-card border border-card-border rounded-xl p-5 mb-8">
          <h2 className="font-semibold mb-2">Last Agent Cycle</h2>
          <div className="text-sm text-muted space-y-1">
            <p>
              Time: {new Date(data.lastLoop.timestamp).toLocaleString()}
            </p>
            <p>
              Actions: {data.lastLoop.actionsProposed} proposed,{" "}
              {data.lastLoop.actionsExecuted} executed
            </p>
            {data.lastLoop.error && (
              <p className="text-danger">{data.lastLoop.error}</p>
            )}
          </div>
        </div>
      )}

      {/* Quick Nav */}
      <div className="flex gap-3">
        <Link
          href="/activity"
          className="flex-1 bg-card border border-card-border rounded-xl p-4 text-center hover:border-accent transition-colors"
        >
          <span className="text-sm font-medium">View Activity Feed</span>
        </Link>
        <Link
          href="/"
          className="flex-1 bg-card border border-card-border rounded-xl p-4 text-center hover:border-accent transition-colors"
        >
          <span className="text-sm font-medium">New Goal</span>
        </Link>
      </div>

      {data?.error && (
        <p className="text-warning text-sm text-center mt-6">{data.error}</p>
      )}
    </main>
  );
}
