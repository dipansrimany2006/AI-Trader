import { execByreal } from "./exec.js";
import type { CliPoolInfo } from "./types.js";
import type { PoolSnapshot } from "@cfo/shared";

export async function listPools(): Promise<PoolSnapshot[]> {
  const result = await execByreal<CliPoolInfo[]>(["pools", "list"]);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to list pools: ${result.error}`);
  }
  return result.data.map(mapPool);
}

export async function getPoolInfo(poolId: string): Promise<PoolSnapshot> {
  const result = await execByreal<CliPoolInfo>(["pools", "info", poolId]);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to get pool info: ${result.error}`);
  }
  return mapPool(result.data);
}

export async function analyzePool(
  poolId: string,
): Promise<{ pool: PoolSnapshot; analysis: string }> {
  const result = await execByreal<CliPoolInfo & { analysis: string }>([
    "pools",
    "analyze",
    poolId,
  ]);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to analyze pool: ${result.error}`);
  }
  const { analysis, ...poolData } = result.data;
  return { pool: mapPool(poolData), analysis };
}

function mapPool(raw: CliPoolInfo): PoolSnapshot {
  return {
    poolId: raw.id,
    tokenA: raw.tokenA.symbol,
    tokenB: raw.tokenB.symbol,
    tvl: raw.tvl,
    apr24h: raw.apr24h,
    volume24h: raw.volume24h,
    price: raw.price,
    feeTier: raw.feeTier,
  };
}
