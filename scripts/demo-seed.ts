/**
 * Demo seed: creates a sample intent and fake action logs
 * so the UI has data to show without a live Byreal CLI connection.
 */
import { createIntent, logAction } from "@cfo/store";
import { randomUUID } from "node:crypto";

const intent = createIntent(
  "Grow my USDC steadily with low risk",
  500,
  "USDC",
  {
    tolerance: "moderate",
    maxDrawdownPct: 15,
    maxPositionPct: 35,
    maxSlippageBps: 100,
    minPoolTvl: 100_000,
    minPoolAgeDays: 7,
  },
);

console.log(`Created intent: ${intent.id}`);

// Simulate some action logs
const actions = [
  {
    type: "swap" as const,
    params: { inputToken: "USDC", outputToken: "SOL", amount: 50 },
    reasoning: "Converting a portion of USDC to SOL for liquidity provision in SOL/USDC pool",
    status: "success" as const,
    txSignature: "5KtPn1LGuxhFiwjxErkxTb5dTMKEZLDsmr7Xr5wQhNMF8RMvG3wGewDr9HcPZAdNFHT4bJ2tN3LMxV96sCmREgN",
  },
  {
    type: "open_position" as const,
    params: { poolId: "pool-sol-usdc-1", tokenAAmount: 0.5, tokenBAmount: 75, priceLower: 120, priceUpper: 180 },
    reasoning: "Opening concentrated liquidity position in high-TVL SOL/USDC pool at current price range for steady yield",
    status: "success" as const,
    txSignature: "3xKrNvPCDwUPqM7tH5JTGfCReqFBwBZSgAYzPJhJbK6w9vWzFq2U8ePNGZAHvqcXxT2KkQ5pE7dLNsMR6wYfVn7",
  },
  {
    type: "copy_position" as const,
    params: { sourcePositionId: "top-farmer-pos-42", amount: 100 },
    reasoning: "Copying top farmer position in BONK/SOL pool — this farmer has 47% APR over 30 days with low IL",
    status: "approved" as const,
    txSignature: null,
  },
  {
    type: "swap" as const,
    params: { inputToken: "SOL", outputToken: "BONK", amount: 0.3, slippageBps: 250 },
    reasoning: "Swapping SOL to BONK for pool entry",
    status: "rejected" as const,
    txSignature: null,
  },
  {
    type: "claim_fees" as const,
    params: { positionId: "pos-sol-usdc-1" },
    reasoning: "Claiming accumulated fees from SOL/USDC position — $12.40 unclaimed",
    status: "success" as const,
    txSignature: "2mJfZBYvEeLKFKxyX9gNkZCdM4vGMjNMxJEaqSCPRkxFhT5N7Y4vQ8bRwWzAHuJpPvZGkN8Ls9tYxDqJ3fWqkVe",
  },
];

for (const a of actions) {
  logAction({
    intentId: intent.id,
    actionId: randomUUID(),
    status: a.status,
    type: a.type,
    params: a.params,
    reasoning: a.reasoning,
    guardrailVerdict: a.status === "rejected"
      ? { approved: false, reason: "Slippage 250bps exceeds max 100bps", rulesFailed: ["max_slippage"] }
      : { approved: true, reason: "All guardrail checks passed", rulesFailed: [] },
    txSignature: a.txSignature,
    error: null,
  });
}

console.log(`Seeded ${actions.length} action logs`);
console.log("Done! Run the API server to see data in the UI.");
