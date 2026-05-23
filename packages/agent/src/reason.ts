import Anthropic from "@anthropic-ai/sdk";
import type { Intent, MarketState } from "@cfo/shared";
import { SYSTEM_PROMPT, PLAN_PROMPT } from "./prompts/system.js";

const client = new Anthropic();
const MODEL = "claude-sonnet-4-20250514";

interface ReasoningOutput {
  analysis: string;
  recommendations: Array<{
    type: string;
    params: Record<string, unknown>;
    reasoning: string;
    estimatedImpact: string;
    urgency: string;
  }>;
  holdReasoning?: string;
}

interface PlanOutput {
  summary: string;
  steps: Array<{
    type: string;
    params: Record<string, unknown>;
    reasoning: string;
    estimatedImpact: string;
  }>;
  estimatedApr: string;
  risks: string[];
}

/**
 * Reason: LLM synthesis of market state + intent → recommended actions.
 * This is pure analysis — no execution, no side effects.
 */
export async function reason(
  intent: Intent,
  state: MarketState,
): Promise<ReasoningOutput> {
  const userMessage = buildReasoningPrompt(intent, state);

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const text = response.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");

  // Extract JSON from response (may be wrapped in markdown code blocks)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("LLM did not return valid JSON");
  }

  return JSON.parse(jsonMatch[0]) as ReasoningOutput;
}

/**
 * Generate an initial plan for user approval.
 */
export async function generatePlan(
  intent: Intent,
  state: MarketState,
): Promise<PlanOutput> {
  const userMessage = `User's Goal: "${intent.goalText}"
Deposit: ${intent.depositAmount} ${intent.depositToken}
Risk Tolerance: ${intent.risk.tolerance}
Max Drawdown: ${intent.risk.maxDrawdownPct}%
Max Position Size: ${intent.risk.maxPositionPct}% of portfolio

Current Market State:
${JSON.stringify(state, null, 2)}`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: PLAN_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const text = response.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("LLM did not return valid plan JSON");
  }

  return JSON.parse(jsonMatch[0]) as PlanOutput;
}

function buildReasoningPrompt(intent: Intent, state: MarketState): string {
  return `## Current Intent
Goal: "${intent.goalText}"
Risk Tolerance: ${intent.risk.tolerance}
Max Position Size: ${intent.risk.maxPositionPct}% of portfolio
Max Slippage: ${intent.risk.maxSlippageBps}bps
Min Pool TVL: $${intent.risk.minPoolTvl.toLocaleString()}

## Portfolio
Wallet: ${state.wallet.address}
Total Value: $${state.wallet.totalUsdValue.toFixed(2)}
Balances:
${state.wallet.balances.map((b) => `  ${b.symbol}: ${b.amount} ($${b.usdValue.toFixed(2)})`).join("\n")}

## Open Positions (${state.positions.length})
${state.positions.map((p) => `  ${p.tokenA}/${p.tokenB} — $${p.usdValue.toFixed(2)}, range [${p.priceLower}-${p.priceUpper}], current ${p.currentPrice}, fees: ${p.unclaimedFeesA} ${p.tokenA} + ${p.unclaimedFeesB} ${p.tokenB}`).join("\n") || "  None"}

## Available Pools (top by TVL)
${state.pools.slice(0, 15).map((p) => `  ${p.tokenA}/${p.tokenB} — TVL $${p.tvl.toLocaleString()}, APR ${p.apr24h.toFixed(1)}%, Vol $${p.volume24h.toLocaleString()}, Fee ${p.feeTier}bps`).join("\n")}

Based on the above, what actions (if any) should the agent take? Consider:
1. Are any positions out of range and need rebalancing?
2. Are there unclaimed fees worth claiming?
3. Are there better pools to move liquidity to?
4. Should we copy any top-performing positions?
5. Is holding the best option right now?`;
}
