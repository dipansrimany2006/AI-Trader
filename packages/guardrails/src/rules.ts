import type { ProposedAction, RiskProfile, MarketState, GuardrailVerdict } from "@cfo/shared";

export interface Rule {
  name: string;
  check: (action: ProposedAction, risk: RiskProfile, state: MarketState) => string | null;
  // returns null if passed, or a reason string if failed
}

export const MAX_POSITION_SIZE: Rule = {
  name: "max_position_size",
  check: (action, risk, state) => {
    if (action.type !== "open_position" && action.type !== "copy_position") return null;
    const amount = (action.params.tokenAAmount as number ?? 0) + (action.params.tokenBAmount as number ?? 0);
    const portfolioValue = state.wallet.totalUsdValue;
    if (portfolioValue === 0) return "Portfolio value is zero";
    const pct = (amount / portfolioValue) * 100;
    if (pct > risk.maxPositionPct) {
      return `Position would be ${pct.toFixed(1)}% of portfolio, exceeding max ${risk.maxPositionPct}%`;
    }
    return null;
  },
};

export const MAX_SLIPPAGE: Rule = {
  name: "max_slippage",
  check: (action, risk) => {
    if (action.type !== "swap") return null;
    const slippage = action.params.slippageBps as number | undefined;
    if (slippage !== undefined && slippage > risk.maxSlippageBps) {
      return `Slippage ${slippage}bps exceeds max ${risk.maxSlippageBps}bps`;
    }
    return null;
  },
};

export const MIN_POOL_TVL: Rule = {
  name: "min_pool_tvl",
  check: (action, risk, state) => {
    const poolId = action.params.poolId as string | undefined;
    if (!poolId) return null;
    const pool = state.pools.find((p) => p.poolId === poolId);
    if (!pool) return `Pool ${poolId} not found in market state`;
    if (pool.tvl < risk.minPoolTvl) {
      return `Pool TVL $${pool.tvl.toLocaleString()} is below minimum $${risk.minPoolTvl.toLocaleString()}`;
    }
    return null;
  },
};

export const DRAWDOWN_LIMIT: Rule = {
  name: "drawdown_limit",
  check: (_action, risk, state) => {
    // Compare current portfolio value against initial deposit
    // This is a simplified check — in production, track high-water mark
    const totalValue = state.wallet.totalUsdValue +
      state.positions.reduce((sum, p) => sum + p.usdValue, 0);
    // We'd need the initial value stored somewhere; for now, pass through
    // TODO: track high-water mark in store
    return null;
  },
};

export const ALL_RULES: Rule[] = [
  MAX_POSITION_SIZE,
  MAX_SLIPPAGE,
  MIN_POOL_TVL,
  DRAWDOWN_LIMIT,
];
