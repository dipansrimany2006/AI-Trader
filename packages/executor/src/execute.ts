import type { ProposedAction, ActionLog, RiskProfile, MarketState } from "@cfo/shared";
import { checkGuardrails } from "@cfo/guardrails";
import {
  executeSwap,
  openPosition,
  closePosition,
  claimFees,
  copyPosition,
} from "@cfo/byreal-adapter";
import { logAction, updateActionStatus } from "@cfo/store";

/**
 * The single path that spends money.
 * 1. Run guardrails
 * 2. If approved, execute via byreal-adapter
 * 3. Log everything
 */
export async function executeAction(
  action: ProposedAction,
  risk: RiskProfile,
  state: MarketState,
): Promise<ActionLog> {
  // Step 1: Guardrail gate
  const verdict = checkGuardrails(action, risk, state);

  // Log the proposal
  const entry = logAction({
    intentId: action.intentId,
    actionId: action.id,
    status: verdict.approved ? "approved" : "rejected",
    type: action.type,
    params: action.params,
    reasoning: action.reasoning,
    guardrailVerdict: verdict,
    txSignature: null,
    error: null,
  });

  if (!verdict.approved) {
    return entry;
  }

  // Step 2: Execute on-chain
  updateActionStatus(entry.id, "executing");

  try {
    let txSignature: string;

    switch (action.type) {
      case "swap": {
        const result = await executeSwap({
          inputToken: action.params.inputToken as string,
          outputToken: action.params.outputToken as string,
          amount: action.params.amount as number,
          slippageBps: action.params.slippageBps as number | undefined,
        });
        txSignature = result.txSignature;
        break;
      }
      case "open_position": {
        const result = await openPosition({
          poolId: action.params.poolId as string,
          tokenAAmount: action.params.tokenAAmount as number,
          tokenBAmount: action.params.tokenBAmount as number,
          priceLower: action.params.priceLower as number,
          priceUpper: action.params.priceUpper as number,
        });
        txSignature = result.txSignature;
        break;
      }
      case "close_position": {
        const result = await closePosition(action.params.positionId as string);
        txSignature = result.txSignature;
        break;
      }
      case "claim_fees": {
        const result = await claimFees(action.params.positionId as string);
        txSignature = result.txSignature;
        break;
      }
      case "copy_position": {
        const result = await copyPosition({
          positionId: action.params.sourcePositionId as string,
          amount: action.params.amount as number | undefined,
        });
        txSignature = result.txSignature;
        break;
      }
      case "rebalance": {
        // Rebalance = close old + open new (compound action)
        // For now, treat as a swap-based rebalance
        const result = await executeSwap({
          inputToken: action.params.inputToken as string,
          outputToken: action.params.outputToken as string,
          amount: action.params.amount as number,
        });
        txSignature = result.txSignature;
        break;
      }
      default:
        throw new Error(`Unknown action type: ${action.type}`);
    }

    updateActionStatus(entry.id, "success", { txSignature });
    return { ...entry, status: "success", txSignature };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    updateActionStatus(entry.id, "failed", { error: errorMsg });
    return { ...entry, status: "failed", error: errorMsg };
  }
}
