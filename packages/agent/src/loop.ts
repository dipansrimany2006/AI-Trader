import type { Intent, MarketState, ActionLog } from "@cfo/shared";
import { sense } from "./sense.js";
import { reason } from "./reason.js";
import { decide } from "./decide.js";
import { explain, type FeedCard } from "./explain.js";
import { executeAction } from "@cfo/executor";

export interface LoopResult {
  timestamp: string;
  state: MarketState;
  actionsProposed: number;
  actionsExecuted: number;
  feedCards: FeedCard[];
  error: string | null;
}

/**
 * One full Sense → Reason → Decide → Execute → Explain cycle.
 * This is the agentic core — runs on a schedule.
 */
export async function runLoop(intent: Intent): Promise<LoopResult> {
  const feedCards: FeedCard[] = [];
  let state: MarketState;

  try {
    // 1. SENSE — observe the world
    state = await sense();
  } catch (err) {
    return {
      timestamp: new Date().toISOString(),
      state: null as unknown as MarketState,
      actionsProposed: 0,
      actionsExecuted: 0,
      feedCards: [],
      error: `Sense failed: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  try {
    // 2. REASON — LLM analysis
    const reasoning = await reason(intent, state);

    // 3. DECIDE — convert to typed actions (deterministic)
    const proposedActions = decide(intent.id, reasoning.recommendations);

    if (proposedActions.length === 0) {
      return {
        timestamp: new Date().toISOString(),
        state,
        actionsProposed: 0,
        actionsExecuted: 0,
        feedCards: [],
        error: null,
      };
    }

    // 4. EXECUTE — through guardrail gate, then on-chain
    let executed = 0;
    for (const action of proposedActions) {
      const log = await executeAction(action, intent.risk, state);
      const card = explain(log);
      feedCards.push(card);
      if (log.status === "success") executed++;
    }

    return {
      timestamp: new Date().toISOString(),
      state,
      actionsProposed: proposedActions.length,
      actionsExecuted: executed,
      feedCards,
      error: null,
    };
  } catch (err) {
    return {
      timestamp: new Date().toISOString(),
      state,
      actionsProposed: 0,
      actionsExecuted: 0,
      feedCards,
      error: `Loop error: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}
