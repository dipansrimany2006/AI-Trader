import { getActiveIntent } from "@cfo/store";
import { runLoop, type LoopResult } from "./loop.js";

const DEFAULT_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

let timer: ReturnType<typeof setInterval> | null = null;
let running = false;
let lastResult: LoopResult | null = null;

export function startScheduler(intervalMs?: number): void {
  if (timer) return; // already running

  const interval = intervalMs ?? Number(process.env.AGENT_INTERVAL_SECONDS ?? 300) * 1000;

  console.log(`[scheduler] Starting with ${interval / 1000}s interval`);

  // Run immediately, then on interval
  tick();
  timer = setInterval(tick, interval);
}

export function stopScheduler(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
    console.log("[scheduler] Stopped");
  }
}

export function isSchedulerRunning(): boolean {
  return timer !== null;
}

export function getLastResult(): LoopResult | null {
  return lastResult;
}

async function tick(): Promise<void> {
  if (running) {
    console.log("[scheduler] Previous tick still running, skipping");
    return;
  }

  const intent = getActiveIntent();
  if (!intent) {
    console.log("[scheduler] No active intent, skipping");
    return;
  }

  running = true;
  console.log(`[scheduler] Running loop for intent ${intent.id}`);

  try {
    lastResult = await runLoop(intent);
    console.log(
      `[scheduler] Loop complete: ${lastResult.actionsProposed} proposed, ${lastResult.actionsExecuted} executed`,
    );
    if (lastResult.error) {
      console.error(`[scheduler] Loop error: ${lastResult.error}`);
    }
  } catch (err) {
    console.error("[scheduler] Unexpected error:", err);
  } finally {
    running = false;
  }
}
