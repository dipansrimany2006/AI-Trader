import { Router } from "express";
import { startScheduler, stopScheduler, isSchedulerRunning, getLastResult } from "@cfo/agent";

export const agentRoutes = Router();

// POST /api/agent/start — start the autonomous loop
agentRoutes.post("/start", (_req, res) => {
  startScheduler();
  res.json({ running: true });
});

// POST /api/agent/stop — pause the autonomous loop
agentRoutes.post("/stop", (_req, res) => {
  stopScheduler();
  res.json({ running: false });
});

// GET /api/agent/status
agentRoutes.get("/status", (_req, res) => {
  res.json({
    running: isSchedulerRunning(),
    lastResult: getLastResult(),
  });
});
