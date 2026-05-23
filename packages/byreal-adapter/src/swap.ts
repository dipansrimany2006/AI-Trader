import { execByreal } from "./exec.js";
import type { CliSwapResult } from "./types.js";

export interface SwapParams {
  inputToken: string;
  outputToken: string;
  amount: number;
  slippageBps?: number;
}

export async function executeSwap(params: SwapParams): Promise<CliSwapResult> {
  const args = [
    "swap",
    "execute",
    "--input", params.inputToken,
    "--output", params.outputToken,
    "--amount", String(params.amount),
  ];
  if (params.slippageBps !== undefined) {
    args.push("--slippage", String(params.slippageBps));
  }

  const result = await execByreal<CliSwapResult>(args);
  if (!result.ok || !result.data) {
    throw new Error(`Swap failed: ${result.error}`);
  }
  return result.data;
}
