import type { ProposedAction, RiskProfile, MarketState, GuardrailVerdict } from "@cfo/shared";
import { ALL_RULES } from "./rules.js";

export function checkGuardrails(
  action: ProposedAction,
  risk: RiskProfile,
  state: MarketState,
): GuardrailVerdict {
  const failures: string[] = [];
  const reasons: string[] = [];

  for (const rule of ALL_RULES) {
    const result = rule.check(action, risk, state);
    if (result !== null) {
      failures.push(rule.name);
      reasons.push(result);
    }
  }

  return {
    approved: failures.length === 0,
    reason: failures.length === 0
      ? "All guardrail checks passed"
      : reasons.join("; "),
    rulesFailed: failures,
  };
}
