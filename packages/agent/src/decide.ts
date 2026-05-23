import { randomUUID } from "node:crypto";
import type { ProposedAction, ActionType, Intent } from "@cfo/shared";

interface Recommendation {
  type: string;
  params: Record<string, unknown>;
  reasoning: string;
  estimatedImpact: string;
  urgency: string;
}

/**
 * Decide: Convert LLM recommendations into typed ProposedActions.
 * This is a deterministic mapping — no LLM calls, no network.
 * Filters out invalid types and applies hard rules.
 */
export function decide(
  intentId: string,
  recommendations: Recommendation[],
): ProposedAction[] {
  const validTypes: ActionType[] = [
    "swap", "open_position", "close_position",
    "claim_fees", "rebalance", "copy_position",
  ];

  return recommendations
    .filter((r) => validTypes.includes(r.type as ActionType))
    .filter((r) => r.urgency !== "low") // skip low-urgency in automated mode
    .map((r) => ({
      id: randomUUID(),
      intentId,
      createdAt: new Date().toISOString(),
      type: r.type as ActionType,
      params: r.params,
      reasoning: r.reasoning,
      estimatedImpact: r.estimatedImpact,
    }));
}
