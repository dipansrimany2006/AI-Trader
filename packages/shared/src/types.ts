// ─── Risk Profile ───────────────────────────────────────────────
export type RiskTolerance = "conservative" | "moderate" | "aggressive";

export interface RiskProfile {
  tolerance: RiskTolerance;
  maxDrawdownPct: number;       // e.g. 10 = halt if portfolio drops 10%
  maxPositionPct: number;       // max % of portfolio in a single position
  maxSlippageBps: number;       // max slippage in basis points
  minPoolTvl: number;           // minimum TVL (USD) for pool allow-list
  minPoolAgeDays: number;       // minimum age of pool in days
}

// ─── User Intent ────────────────────────────────────────────────
export interface Intent {
  id: string;
  createdAt: string;            // ISO 8601
  goalText: string;             // plain-language goal from user
  depositAmount: number;        // USD value to deploy
  depositToken: string;         // token symbol (e.g. "SOL", "USDC")
  risk: RiskProfile;
  status: "pending_plan" | "pending_approval" | "active" | "paused" | "completed";
}

// ─── Proposed Action ────────────────────────────────────────────
export type ActionType =
  | "swap"
  | "open_position"
  | "close_position"
  | "claim_fees"
  | "rebalance"
  | "copy_position";

export interface ProposedAction {
  id: string;
  intentId: string;
  createdAt: string;
  type: ActionType;
  params: Record<string, unknown>;  // action-specific parameters
  reasoning: string;                 // LLM-generated explanation
  estimatedImpact: string;           // human-readable impact summary
}

// ─── Guardrail Verdict ──────────────────────────────────────────
export interface GuardrailVerdict {
  approved: boolean;
  reason: string;
  rulesFailed: string[];
}

// ─── Action Log ─────────────────────────────────────────────────
export type ActionStatus = "proposed" | "approved" | "rejected" | "executing" | "success" | "failed";

export interface ActionLog {
  id: string;
  intentId: string;
  actionId: string;
  timestamp: string;
  status: ActionStatus;
  type: ActionType;
  params: Record<string, unknown>;
  reasoning: string;
  guardrailVerdict: GuardrailVerdict | null;
  txSignature: string | null;       // full on-chain tx signature — never truncate
  error: string | null;
}

// ─── Market / Portfolio State (Sense output) ────────────────────
export interface TokenBalance {
  mint: string;
  symbol: string;
  amount: number;
  usdValue: number;
}

export interface PoolSnapshot {
  poolId: string;
  tokenA: string;
  tokenB: string;
  tvl: number;
  apr24h: number;
  volume24h: number;
  price: number;
  feeTier: number;
}

export interface PositionSnapshot {
  positionId: string;
  poolId: string;
  tokenA: string;
  tokenB: string;
  liquidity: number;
  priceLower: number;
  priceUpper: number;
  currentPrice: number;
  unclaimedFeesA: number;
  unclaimedFeesB: number;
  usdValue: number;
}

export interface MarketState {
  timestamp: string;
  wallet: {
    address: string;
    balances: TokenBalance[];
    totalUsdValue: number;
  };
  pools: PoolSnapshot[];
  positions: PositionSnapshot[];
}

// ─── Agent Plan (shown to user for approval) ────────────────────
export interface AgentPlan {
  intentId: string;
  summary: string;                   // plain-English strategy explanation
  steps: ProposedAction[];
  estimatedApr: string;
  risks: string[];
}

// ─── CLI adapter types ──────────────────────────────────────────
export interface CliResult<T = unknown> {
  ok: boolean;
  data: T | null;
  error: string | null;
  rawOutput: string;
  exitCode: number;
  durationMs: number;
}
