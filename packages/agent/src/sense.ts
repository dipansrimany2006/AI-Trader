import type { MarketState } from "@cfo/shared";
import { getWalletBalance, listPools, listPositions } from "@cfo/byreal-adapter";

/**
 * Sense: Read-only observation of the world.
 * Gathers wallet state, pool data, and open positions into a single snapshot.
 */
export async function sense(): Promise<MarketState> {
  const [walletData, pools, positions] = await Promise.all([
    getWalletBalance(),
    listPools(),
    listPositions(),
  ]);

  const totalUsdValue = walletData.balances.reduce(
    (sum, b) => sum + b.usdValue,
    0,
  );

  return {
    timestamp: new Date().toISOString(),
    wallet: {
      address: walletData.address,
      balances: walletData.balances,
      totalUsdValue,
    },
    pools,
    positions,
  };
}
