import type { ActionLog } from "@cfo/shared";

export interface FeedCard {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  txSignature: string | null;
  status: "success" | "failed" | "rejected";
}

/**
 * Explain: Convert an ActionLog into a human-readable feed card.
 * No LLM needed — the reasoning was already generated in the Reason step.
 */
export function explain(log: ActionLog): FeedCard {
  const statusLabel = log.status === "success"
    ? "success"
    : log.status === "rejected"
      ? "rejected"
      : "failed";

  const title = buildTitle(log);
  const description = buildDescription(log);

  return {
    id: log.id,
    timestamp: log.timestamp,
    title,
    description,
    txSignature: log.txSignature,
    status: statusLabel,
  };
}

function buildTitle(log: ActionLog): string {
  switch (log.type) {
    case "swap":
      return `Swapped ${log.params.inputToken} → ${log.params.outputToken}`;
    case "open_position":
      return `Opened ${log.params.tokenA ?? ""}/${log.params.tokenB ?? ""} position`;
    case "close_position":
      return `Closed position`;
    case "claim_fees":
      return `Claimed fees`;
    case "copy_position":
      return `Copied top farmer position`;
    case "rebalance":
      return `Rebalanced portfolio`;
    default:
      return `Executed ${log.type}`;
  }
}

function buildDescription(log: ActionLog): string {
  if (log.status === "rejected") {
    return `Blocked by guardrails: ${log.guardrailVerdict?.reason ?? "unknown"}`;
  }
  if (log.status === "failed") {
    return `Failed: ${log.error ?? "unknown error"}`;
  }
  return log.reasoning;
}
