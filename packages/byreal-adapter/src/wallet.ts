import { execByreal } from "./exec.js";
import type { CliWalletBalance, CliOverview } from "./types.js";
import type { TokenBalance } from "@cfo/shared";

export async function getWalletAddress(): Promise<string> {
  const result = await execByreal<CliOverview>(["wallet", "address"]);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to get wallet address: ${result.error}`);
  }
  return result.data.wallet;
}

export async function getWalletBalance(): Promise<{
  address: string;
  balances: TokenBalance[];
}> {
  const result = await execByreal<CliWalletBalance>(["wallet", "balance"]);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to get wallet balance: ${result.error}`);
  }
  return {
    address: result.data.address,
    balances: result.data.balances.map((b) => ({
      mint: b.mint,
      symbol: b.symbol,
      amount: b.amount,
      usdValue: b.usdValue,
    })),
  };
}

export async function getOverview(): Promise<CliOverview> {
  const result = await execByreal<CliOverview>(["overview"]);
  if (!result.ok || !result.data) {
    throw new Error(`Failed to get overview: ${result.error}`);
  }
  return result.data;
}
