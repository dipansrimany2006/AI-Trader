import { Router } from "express";
import { getIntent, updateIntentStatus } from "@cfo/store";
import { generatePlan, sense } from "@cfo/agent";

export const planRoutes = Router();

// POST /api/plan/:intentId — generate a plan for an intent
planRoutes.post("/:intentId", async (req, res) => {
  const intent = getIntent(req.params.intentId);
  if (!intent) {
    res.status(404).json({ error: "Intent not found" });
    return;
  }

  try {
    const state = await sense();
    const plan = await generatePlan(intent, state);

    updateIntentStatus(intent.id, "pending_approval");

    res.json({
      intentId: intent.id,
      ...plan,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Plan generation failed",
    });
  }
});

// POST /api/plan/:intentId/approve — approve the plan, start the agent
planRoutes.post("/:intentId/approve", (req, res) => {
  const intent = getIntent(req.params.intentId);
  if (!intent) {
    res.status(404).json({ error: "Intent not found" });
    return;
  }

  updateIntentStatus(intent.id, "active");
  res.json({ ok: true, status: "active" });
});
