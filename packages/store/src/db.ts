import Database from "better-sqlite3";
import path from "node:path";

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), "cfo-agent.db");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    migrate(_db);
  }
  return _db;
}

function migrate(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS intents (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      goal_text TEXT NOT NULL,
      deposit_amount REAL NOT NULL,
      deposit_token TEXT NOT NULL,
      risk_tolerance TEXT NOT NULL,
      max_drawdown_pct REAL NOT NULL,
      max_position_pct REAL NOT NULL,
      max_slippage_bps REAL NOT NULL,
      min_pool_tvl REAL NOT NULL,
      min_pool_age_days REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending_plan'
    );

    CREATE TABLE IF NOT EXISTS action_logs (
      id TEXT PRIMARY KEY,
      intent_id TEXT NOT NULL REFERENCES intents(id),
      action_id TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      status TEXT NOT NULL,
      type TEXT NOT NULL,
      params TEXT NOT NULL,
      reasoning TEXT NOT NULL,
      guardrail_verdict TEXT,
      tx_signature TEXT,
      error TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_action_logs_intent ON action_logs(intent_id);
    CREATE INDEX IF NOT EXISTS idx_action_logs_timestamp ON action_logs(timestamp);
  `);
}

export function closeDb(): void {
  if (_db) {
    _db.close();
    _db = null;
  }
}
