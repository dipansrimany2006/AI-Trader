import { Router } from "express";
import { getActiveIntent } from "@cfo/store";
import { sense, getLastResult, isSchedulerRunning } from "@cfo/agent";

export const dashboardRoutes = Router();

// GET /api/dashboard — main dashboard data
dashboardRoutes.get("/", async (_req, res) => {
  const intent = getActiveIntent();

  try {
    const state = await sense();
    const lastLoop = getLastResult();
    const totalValue =
      state.wallet.totalUsdValue +
      state.positions.reduce((sum, p) => sum + p.usdValue, 0);

    res.json({
      intent: intent ?? null,
      agentRunning: isSchedulerRunning(),
      portfolio: {
        totalValue,
        walletValue: state.wallet.totalUsdValue,
        positionsValue: state.positions.reduce((sum, p) => sum + p.usdValue, 0),
        positionCount: state.positions.length,
        balances: state.wallet.balances,
      },
      lastLoop: lastLoop
        ? {
            timestamp: lastLoop.timestamp,
            actionsProposed: lastLoop.actionsProposed,
            actionsExecuted: lastLoop.actionsExecuted,
            error: lastLoop.error,
          }
        : null,
    });
  } catch (err) {
    // If sense fails (e.g. CLI not configured), return partial data
    res.json({
      intent: intent ?? null,
      agentRunning: isSchedulerRunning(),
      portfolio: null,
      lastLoop: getLastResult(),
      error: err instanceof Error ? err.message : "Failed to fetch market state",
    });
  }
});
