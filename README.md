# Personal CFO Agent

**An autonomous Personal CFO for your crypto.** State a goal once in plain language — a RealClaw-based agent manages your on-chain money via Byreal CLMM pools, rebalances, takes profit, and reports in human terms.

Built for the **Mantle Turing Test Hackathon 2026** — Agentic Economy Track.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up Byreal CLI (keys stored locally, never transmitted)
npx byreal setup

# 3. Copy env and add your Anthropic API key
cp .env.example .env

# 4. Seed demo data (optional — shows UI without live CLI)
npm run demo:seed

# 5. Start dev servers (API + Next.js)
npm run dev
```

- **Frontend:** http://localhost:3000
- **API:** http://localhost:3001

## How It Works

1. **Onboarding** — User states a goal ("Grow my USDC steadily") + risk tolerance. No token picking.
2. **Plan Approval** — Agent returns a plain-English strategy. One Approve button.
3. **Autonomous Loop** — Agent runs Sense → Reason → Decide → Execute on a schedule.
4. **Activity Feed** — Every action logged as a card: what, why, full tx signature.

## Architecture

```
Experience Layer (Next.js)
  ↓
API Layer (Express)
  ↓
Agent Brain (Sense → Reason → Decide → Explain)
  ↓
Guardrail Gate (max position, slippage, TVL, drawdown)
  ↓
Executor (only path that spends)
  ↓
Byreal Adapter (only code that touches CLI)
  ↓
Byreal CLI → Solana
```

Strict one-way dependency. Guardrails as a visible, separate layer = safety story. Full action logs = verifiability story.

## Byreal Integration

- **Agent Skills used:** CLMM swap, LP (open/close positions), positions copy, fee claiming, pool analysis
- **Scenario:** Autonomous personal crypto management for a time-poor professional
- Keys stored locally via `byreal-cli setup` (mode 0600), never transmitted, never accepted in chat
- All addresses and tx signatures shown in full — never truncated

## Tech Stack

TypeScript monorepo — same language as byreal-cli, zero cross-process boundaries.

| Layer | Tech |
|-------|------|
| Frontend | Next.js + Tailwind CSS |
| API | Express |
| Agent | Claude (reasoning) + deterministic rules |
| Store | SQLite (better-sqlite3) |
| Chain | Solana via Byreal CLI |

## Project Structure

```
packages/
  shared/        — types (Intent, ProposedAction, ActionLog, etc.)
  byreal-adapter — CLI spawn + JSON parse + timeout/error handling
  agent/         — sense, reason, decide, explain, loop, scheduler
  guardrails/    — rules + check gate
  executor/      — the only path that spends money
  store/         — SQLite persistence
apps/
  api/           — Express server + routes
  web/           — Next.js frontend (4 screens)
```
