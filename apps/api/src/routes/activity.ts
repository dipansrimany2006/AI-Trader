import { Router } from "express";
import { getActionLogs, getRecentActions } from "@cfo/store";
import { explain } from "@cfo/agent";

export const activityRoutes = Router();

// GET /api/activity — recent activity feed cards
activityRoutes.get("/", (req, res) => {
  const limit = Number(req.query.limit ?? 20);
  const logs = getRecentActions(limit);
  const cards = logs.map(explain);
  res.json(cards);
});

// GET /api/activity/:intentId — activity for a specific intent
activityRoutes.get("/:intentId", (req, res) => {
  const limit = Number(req.query.limit ?? 50);
  const logs = getActionLogs(req.params.intentId, limit);
  const cards = logs.map(explain);
  res.json(cards);
});
