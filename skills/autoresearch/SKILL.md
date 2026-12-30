---
name: autoresearch
description: Automatically apply when running performance optimization, benchmark leaps, algorithmic/rendering speedups, or major architectural/design forks where multiple fundamentally different approaches should compete. Combines Shopify pi-autoresearch / Karpathy Keep-or-Revert, Roast deterministic harnesses, MAP-Elites structural novelty, and Parallel Worktree Best-of-2.
version: 1.0.0
---

# Autoresearch Loop (Keep-or-Revert + Structural Diversity)

When chasing a real leap in speed, size, quality, or architecture, stop patching your first idea. Run disciplined, fast experiments backed by deterministic checks and ruthless reverts.

## 1. Freeze baseline & build deterministic backpressure (Roast pattern)

Before touching production code:
- **Anchor a clean rollback point** (`git rev-parse HEAD` or a dedicated ref/branch/WIP commit so every failed experiment reverts in one command with zero leftover mess).
- **Build or name one fast deterministic harness script** that prints both:
  - **Hard invariants** (full test suite, typecheck, visual/correctness assertions - must exit `0`).
  - **Primary metric(s)** (real user-facing latency, FPS, VRAM, bundle size, allocations, accuracy).
- **Measure two numbers upfront:** current **baseline** and the **theoretical ceiling** (isolate major components to find where the real 2x-10x lives instead of tuning a 3% bottleneck).
- Keep the harness deterministic in code/scripts; use your own turns for thinking and structural changes, never manual repetitive bookkeeping.

## 2. The Keep-or-Revert loop (Karpathy / Shopify `pi-autoresearch`)

For each experiment:
1. State **one concrete hypothesis** and the expected order-of-magnitude impact.
2. Implement it cleanly and run the exact harness script.
3. Apply the binary gate without ego:
   - **KEEP:** metric meaningfully improved AND all hard invariants pass -> commit cleanly as the new baseline.
   - **REVERT:** regressed, flat, or broke invariants -> **hard revert immediately** (`git checkout -- .` / `git reset --hard <baseline>`). Never keep half-working code, dead flags, or "just in case" fallbacks from a failed experiment.
4. Keep a compact 1-line ledger (`# | mechanism | metric | kept/reverted`) in a scratch note or commit messages so you never re-test a dead end.

## 3. Structural novelty & Best-of-2 forks (MAP-Elites + Worktrees)

- **Novelty filter (anti-local-minimum):** Never spend 4 rounds nudging constants inside the same mediocre mechanism. Each new experiment must change the **algorithm, data layout, pipeline stage, or architecture** (or combine winning parts of two distinct ideas).
- **Major design or architectural forks (Best-of-2):** When taste or structural trade-offs matter more than a single scalar (e.g., landing page direction, UI layout, core module seam), prototype **2 genuinely opposite architectures** (using isolated `git worktree` when helpful), compare them blind side-by-side via `hoodie:skeptic` against a real named reference bar, keep the winner, and delete the loser completely.

## 4. Stop cleanly

Stop when you hit the target, reach the measured physical ceiling, or two genuinely different structural approaches fail to beat the baseline. Report **Baseline -> Best**, the exact mechanisms kept, and the ruled-out dead ends.
