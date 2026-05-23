import { execByreal } from "./exec.js";
import type { CliPosition, CliPositionResult, CliClaimResult } from "./types.js";
import type { PositionSnapshot } from "@cfo/shared";

export async function listPositions(): Promise<PositionSnapshot[]> {
  const result = await execByreal<CliPosition[]>(["positions", "list"]);
  // If no positions, CLI may return empty array
  if (!result.ok) {
    throw new Error(`Failed to list positions: ${result.error}`);
  }
  return (result.data ?? []).map(mapPosition);
}

export interface OpenPositionParams {
  poolId: string;
  tokenAAmount: number;
  tokenBAmount: number;
  priceLower: number;
  priceUpper: number;
}

export async function openPosition(
  params: OpenPositionParams,
): Promise<CliPositionResult> {
  const result = await execByreal<CliPositionResult>([
    "positions",
    "open",
    "--pool", params.poolId,
    "--tokenA", String(params.tokenAAmount),
    "--tokenB", String(params.tokenBAmount),
    "--lower", String(params.priceLower),
    "--upper", String(params.priceUpper),
  ]);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to open position: ${result.error}`);
  }
  return result.data;
}

export async function closePosition(
  positionId: string,
): Promise<CliPositionResult> {
  const result = await execByreal<CliPositionResult>([
    "positions",
    "close",
    positionId,
  ]);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to close position: ${result.error}`);
  }
  return result.data;
}

export async function claimFees(positionId: string): Promise<CliClaimResult> {
  const result = await execByreal<CliClaimResult>([
    "positions",
    "claim",
    positionId,
  ]);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to claim fees: ${result.error}`);
  }
  return result.data;
}

export interface CopyPositionParams {
  positionId: string;    // source position to copy
  amount?: number;       // override amount
}

export async function copyPosition(
  params: CopyPositionParams,
): Promise<CliPositionResult> {
  const args = ["positions", "copy", params.positionId];
  if (params.amount !== undefined) {
    args.push("--amount", String(params.amount));
  }
  const result = await execByreal<CliPositionResult>(args);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to copy position: ${result.error}`);
  }
  return result.data;
}

export async function analyzePosition(
  positionId: string,
): Promise<{ position: PositionSnapshot; analysis: string }> {
  const result = await execByreal<CliPosition & { analysis: string }>([
    "positions",
    "analyze",
    positionId,
  ]);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to analyze position: ${result.error}`);
  }
  const { analysis, ...posData } = result.data;
  return { position: mapPosition(posData), analysis };
}

function mapPosition(raw: CliPosition): PositionSnapshot {
  return {
    positionId: raw.id,
    poolId: raw.poolId,
    tokenA: raw.tokenA.symbol,
    tokenB: raw.tokenB.symbol,
    liquidity: Number(raw.liquidity),
    priceLower: raw.priceLower,
    priceUpper: raw.priceUpper,
    currentPrice: raw.currentPrice,
    unclaimedFeesA: raw.unclaimedFeesA,
    unclaimedFeesB: raw.unclaimedFeesB,
    usdValue: raw.usdValue,
  };
}
