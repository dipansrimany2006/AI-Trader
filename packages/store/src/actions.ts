import { randomUUID } from "node:crypto";
import { getDb } from "./db.js";
import type { ActionLog, ActionStatus, ActionType, GuardrailVerdict } from "@cfo/shared";

export function logAction(
  entry: Omit<ActionLog, "id" | "timestamp">,
): ActionLog {
  const db = getDb();
  const log: ActionLog = {
    ...entry,
    id: randomUUID(),
    timestamp: new Date().toISOString(),
  };

  db.prepare(`
    INSERT INTO action_logs (id, intent_id, action_id, timestamp, status, type,
      params, reasoning, guardrail_verdict, tx_signature, error)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    log.id, log.intentId, log.actionId, log.timestamp, log.status, log.type,
    JSON.stringify(log.params), log.reasoning,
    log.guardrailVerdict ? JSON.stringify(log.guardrailVerdict) : null,
    log.txSignature, log.error,
  );

  return log;
}

export function updateActionStatus(
  id: string,
  status: ActionStatus,
  extra?: { txSignature?: string; error?: string },
): void {
  const db = getDb();
  if (extra?.txSignature) {
    db.prepare("UPDATE action_logs SET status = ?, tx_signature = ? WHERE id = ?")
      .run(status, extra.txSignature, id);
  } else if (extra?.error) {
    db.prepare("UPDATE action_logs SET status = ?, error = ? WHERE id = ?")
      .run(status, extra.error, id);
  } else {
    db.prepare("UPDATE action_logs SET status = ? WHERE id = ?")
      .run(status, id);
  }
}

export function getActionLogs(intentId: string, limit = 50): ActionLog[] {
  const db = getDb();
  const rows = db.prepare(
    "SELECT * FROM action_logs WHERE intent_id = ? ORDER BY timestamp DESC LIMIT ?",
  ).all(intentId, limit) as Record<string, unknown>[];
  return rows.map(rowToActionLog);
}

export function getRecentActions(limit = 20): ActionLog[] {
  const db = getDb();
  const rows = db.prepare(
    "SELECT * FROM action_logs ORDER BY timestamp DESC LIMIT ?",
  ).all(limit) as Record<string, unknown>[];
  return rows.map(rowToActionLog);
}

function rowToActionLog(row: Record<string, unknown>): ActionLog {
  return {
    id: row.id as string,
    intentId: row.intent_id as string,
    actionId: row.action_id as string,
    timestamp: row.timestamp as string,
    status: row.status as ActionStatus,
    type: row.type as ActionType,
    params: JSON.parse(row.params as string),
    reasoning: row.reasoning as string,
    guardrailVerdict: row.guardrail_verdict
      ? JSON.parse(row.guardrail_verdict as string) as GuardrailVerdict
      : null,
    txSignature: (row.tx_signature as string) ?? null,
    error: (row.error as string) ?? null,
  };
}
