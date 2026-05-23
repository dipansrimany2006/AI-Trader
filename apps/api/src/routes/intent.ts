import { Router } from "express";
import { createIntent, getIntent, listIntents, updateIntentStatus } from "@cfo/store";
import type { RiskProfile, RiskTolerance } from "@cfo/shared";

export const intentRoutes = Router();

// Default risk profiles by tolerance
const RISK_PRESETS: Record<RiskTolerance, RiskProfile> = {
  conservative: {
    tolerance: "conservative",
    maxDrawdownPct: 5,
    maxPositionPct: 20,
    maxSlippageBps: 50,
    minPoolTvl: 500_000,
    minPoolAgeDays: 14,
  },
  moderate: {
    tolerance: "moderate",
    maxDrawdownPct: 15,
    maxPositionPct: 35,
    maxSlippageBps: 100,
    minPoolTvl: 100_000,
    minPoolAgeDays: 7,
  },
  aggressive: {
    tolerance: "aggressive",
    maxDrawdownPct: 30,
    maxPositionPct: 50,
    maxSlippageBps: 200,
    minPoolTvl: 25_000,
    minPoolAgeDays: 3,
  },
};

// POST /api/intent — create a new intent from onboarding
intentRoutes.post("/", (req, res) => {
  const { goalText, depositAmount, depositToken, riskTolerance } = req.body;

  if (!goalText || !depositAmount || !depositToken || !riskTolerance) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const risk = RISK_PRESETS[riskTolerance as RiskTolerance];
  if (!risk) {
    res.status(400).json({ error: "Invalid risk tolerance" });
    return;
  }

  const intent = createIntent(goalText, depositAmount, depositToken, risk);
  res.json(intent);
});

// GET /api/intent — list all intents
intentRoutes.get("/", (_req, res) => {
  res.json(listIntents());
});

// GET /api/intent/:id
intentRoutes.get("/:id", (req, res) => {
  const intent = getIntent(req.params.id);
  if (!intent) {
    res.status(404).json({ error: "Intent not found" });
    return;
  }
  res.json(intent);
});

// PATCH /api/intent/:id/status — update intent status
intentRoutes.patch("/:id/status", (req, res) => {
  const { status } = req.body;
  updateIntentStatus(req.params.id, status);
  res.json({ ok: true });
});
