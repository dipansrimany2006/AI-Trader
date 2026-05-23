// Raw CLI response shapes — mapped to shared types by the adapter functions

export interface CliPoolInfo {
  id: string;
  tokenA: { symbol: string; mint: string };
  tokenB: { symbol: string; mint: string };
  tvl: number;
  apr24h: number;
  volume24h: number;
  price: number;
  feeTier: number;
}

export interface CliTokenInfo {
  mint: string;
  symbol: string;
  name: string;
  decimals: number;
}

export interface CliPosition {
  id: string;
  poolId: string;
  tokenA: { symbol: string; mint: string };
  tokenB: { symbol: string; mint: string };
  liquidity: string;
  priceLower: number;
  priceUpper: number;
  currentPrice: number;
  unclaimedFeesA: number;
  unclaimedFeesB: number;
  usdValue: number;
}

export interface CliWalletBalance {
  address: string;
  balances: Array<{
    mint: string;
    symbol: string;
    amount: number;
    usdValue: number;
  }>;
}

export interface CliSwapResult {
  txSignature: string;
  inputToken: string;
  outputToken: string;
  inputAmount: number;
  outputAmount: number;
  priceImpact: number;
}

export interface CliPositionResult {
  txSignature: string;
  positionId: string;
}

export interface CliClaimResult {
  txSignature: string;
  claimedA: number;
  claimedB: number;
}

export interface CliOverview {
  version: string;
  network: string;
  wallet: string;
}
