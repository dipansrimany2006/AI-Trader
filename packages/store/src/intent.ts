import { randomUUID } from "node:crypto";
import { getDb } from "./db.js";
import type { Intent, RiskProfile } from "@cfo/shared";

export function createIntent(
  goalText: string,
  depositAmount: number,
  depositToken: string,
  risk: RiskProfile,
): Intent {
  const db = getDb();
  const intent: Intent = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    goalText,
    depositAmount,
    depositToken,
    risk,
    status: "pending_plan",
  };

  db.prepare(`
    INSERT INTO intents (id, created_at, goal_text, deposit_amount, deposit_token,
      risk_tolerance, max_drawdown_pct, max_position_pct, max_slippage_bps,
      min_pool_tvl, min_pool_age_days, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    intent.id, intent.createdAt, intent.goalText,
    intent.depositAmount, intent.depositToken,
    risk.tolerance, risk.maxDrawdownPct, risk.maxPositionPct,
    risk.maxSlippageBps, risk.minPoolTvl, risk.minPoolAgeDays,
    intent.status,
  );

  return intent;
}

export function getIntent(id: string): Intent | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM intents WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return rowToIntent(row);
}

export function getActiveIntent(): Intent | null {
  const db = getDb();
  const row = db.prepare(
    "SELECT * FROM intents WHERE status = 'active' ORDER BY created_at DESC LIMIT 1",
  ).get() as Record<string, unknown> | undefined;
  if (!row) return null;
  return rowToIntent(row);
}

export function listIntents(): Intent[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM intents ORDER BY created_at DESC").all() as Record<string, unknown>[];
  return rows.map(rowToIntent);
}

export function updateIntentStatus(id: string, status: Intent["status"]): void {
  const db = getDb();
  db.prepare("UPDATE intents SET status = ? WHERE id = ?").run(status, id);
}

function rowToIntent(row: Record<string, unknown>): Intent {
  return {
    id: row.id as string,
    createdAt: row.created_at as string,
    goalText: row.goal_text as string,
    depositAmount: row.deposit_amount as number,
    depositToken: row.deposit_token as string,
    risk: {
      tolerance: row.risk_tolerance as Intent["risk"]["tolerance"],
      maxDrawdownPct: row.max_drawdown_pct as number,
      maxPositionPct: row.max_position_pct as number,
      maxSlippageBps: row.max_slippage_bps as number,
      minPoolTvl: row.min_pool_tvl as number,
      minPoolAgeDays: row.min_pool_age_days as number,
    },
    status: row.status as Intent["status"],
  };
}
