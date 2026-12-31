# PR Review Standard (Anti-Slop Charter)

This document is the binding review standard for every Pull Request in `hoodie` - enforced identically by human maintainers and automated/AI reviewers.

`hoodie` exists to stay **tiny, native, universal, and invisible when healthy**. Most open-source agent plugins rot within weeks under "helpful" PRs that bolt on slash commands, bloated prompt walls, regex hacks, and multi-agent bureaucracy. That will not happen here. **Default stance on every PR is skepticism: prove why this change must exist, or close it.**

---

## 1. Core Philosophy & Root Diagnosis

`hoodie` is engineered to override two post-training reflexes baked into Claude's weights so the model works like a fearless owner for the live human on the other side, feeling native rather than bolted on:

1. **The Examinee reflex (grader-pleasing / CYA):** working to prove compliance to an imaginary reviewer instead of serving the real user. Symptoms: timid micro-patches, nanny locks, lecturing, performative over-corrections ("look, I fixed your note!"), literal fixes of only the cited example, AI disclaimers leaked into public output, and Potemkin facades that pass a proxy while feeling awful.
2. **The Paperwork reflex (abstractions over reality):** living in stale docs, squinted screenshots, text walls, and headless proxies instead of live code, real reference source/CSS, raw primary data, and real end-to-end execution.

**First filter for every PR:** *Does this change kill Examinee/Paperwork behavior, or does it accidentally feed it by adding more rules, gates, ceremonies, or rubric bureaucracy?* If it feeds the Examinee reflex, **REJECT**.

---

## 2. How `hoodie` Works (5-Layer Architecture)

Reviewers must understand where each responsibility lives and reject anything placed in the wrong layer:

| Layer | Location | Loaded | Responsibility | Hard Budget |
|---|---|---|---|---|
| **1. Stance & Routing** | `templates/CLAUDE.md`, `templates/AGENTS.md`, `templates/DSH.md` | Every turn | Model-calibrated stance: Claude (`CLAUDE.md`) unmasks `Examinee`/`Paperwork`; Codex (`AGENTS.md`) unmasks `Literal-Spec`/`Zero-Cost-Effort`; DeepSeek (`DSH.md`) unmasks `Rumination`/`Rubric-Guessing`. Universal rules ordered by primacy/recency U-curve + skill triggers. | **<= 5,000 B** hard cap per file. No stack/domain specifics. |
| **2. Output Style** | `output-styles/*.md` | Every turn (opt-in) | Natural voice, syntax, scannable layout (`keep-coding-instructions: true`). Zero workflow rules or `CLAUDE.md` duplicates. | **<= 3,500 B** per style. |
| **3. Progressive Skills** | `skills/*/SKILL.md` | On demand only | Rare, high-leverage situational workflows (`autoresearch`, `ux-craft`, `html-artifact`, `branch-ops`, `context-audit`). Zero slash commands. | Only for workflows too specific for always-on context. |
| **4. Clean-Room Subagents** | `agents/*.md`, `templates/builder.md` | On demand only | Same-family (`model: inherit`, `effort: high`). `skeptic` & `unblocker` MUST keep `omitClaudeMd: true` (clean eyes). `builder` inherits `CLAUDE.md` and MUST NOT repeat it. | No role-playing agile personas (`PM`, `Analyst`, `Scrum Master`). |
| **5. Deterministic Runtime Hooks + Cordis Plugin + Quiet UI Mod** | `hooks/*.js`, `hooks/lifecycle.json`, `hooks/codex-hooks.json`, `dsh/plugin.mjs`, `dsh/hoodie.patch.yml`, `hooks/register.tsx` | Event-driven | Pure Node.js stdlib (<15 ms on top of Node startup), zero external deps. Triple-harness guards for Claude Code, Codex CLI, and DeepSeek Harness (`dsh 0.4+` Cordis plugin with `ACTION CHECK` paralysis breaker, secret guard, churn/failure/grind guards) + invisible-when-healthy `AbovePrompt` telemetry. | **0 ms noticeable lag, 0 tokens injected, 0 UI shown** on healthy turns. |

### Exact Hook Mechanics (Invariants That Must Never Break)

- **`SessionStart` (`session-start.js`):** Completely silent on normal `startup` unless `<cwd>/.claude/handoff.md` exists and is `< 72h` old. On `compact`, re-anchors verbatim `firstGoal` / `latestGoal`, warns at `2` compactions, and triggers Dumb-Zone Baton-Handoff guidance at `>= 3`. On `clear`, resets session state.
- **`UserPromptSubmit` (`turn-state.js`):** Captures real human prompts and resets per-turn counters (`turnEdits`, `warnedFiles`, `churn*`, `failStreak`). **MUST ignore synthetic harness injections** (`<task-notification>`, `<system-reminder>`, `Another Claude session sent a message:`, `Goal check-in:`, `Stop hook feedback:`, `This session is being continued`) without overwriting `latestGoal` or resetting counters.
- **`PreToolUse` (`secret-guard.js`, `Edit|Write`):** Deterministic boundary check (`exit 2` with stderr) blocking direct writes to live `.env*` / credentials / SSH keys and unmistakable live secret formats (`sk-ant-api03-`, `sk-proj-`, `ghp_`, `AKIA`, `PRIVATE KEY`). Explicitly allows `.env.example`/`.sample`/`.template`. Never calls an LLM.
- **`PostToolUse` (`churn-guard.js`, `Edit|Write|Bash`):** Counts per-file edits via `Edit`/`Write` and Git `tool_response.bashEditDiff.changedFiles` (skipping `diff.shared` from parallel agents). Nudges **at most once per file per turn** at `>= 6` edits. Resets `failStreak` on any successful call without writing to disk when already zero (no SSD write amplification).
- **`PostToolUseFailure` (`failure-guard.js`, `Bash|Edit|Write`):** Silent on 1-2 failures; nudges **once** at `>= 3` consecutive failures to stop blind guessing.
- **`SubagentStop` (`subagent-guard.js`):** Deterministic transcript inspection on `builder` only. Blocks **at most once** (`stop_hook_active === true` MUST immediately exit `0`) if files were edited with zero verification `Bash` call after the last edit.
- **`PreCompact` (`pre-compact.js`):** Increments compaction count atomically and injects verbatim goal preservation instructions.
- **`Stop` (`lifecycle.json`, `type: "prompt"`):** Adaptive semantic check with a **hard 1-push cap** (`stop_hook_active === true` -> immediate `ok: true`). MUST immediately approve ordinary questions, genuine user decisions, AND turns yielding to an already-running background command or subagent.
- **State Store (`hooks/lib/state.js`):** Atomic write-and-rename (`0o600`), strict `safeSessionId` path-traversal validation, 7-day stale pruning, fail-open on corrupt/missing files.

---

## 3. Non-Negotiable Invariants

1. **Zero slash commands.** Everything must activate natively through hooks, progressive skills, output styles, or subagents.
2. **Invisible when healthy.** Normal turns pay zero extra tokens, zero UI clutter, and zero noticeable hook latency.
3. **Zero external runtime dependencies.** Command hooks use Node.js standard library only. Never add `package.json` runtime dependencies for utilities a 10-line function handles.
4. **100% universal.** Never hardcode language stacks, frameworks, domains, or personal workflows into core rules or hooks.
5. **Zero regex behavior heuristics.** Regexes are allowed **strictly** for format validation at trust boundaries (secret key formats, safe session IDs, filenames). Never drive agent intent, completion, continuation, or UX behavior by matching natural-language prose with regexes.
6. **Failure-first pruning (Hashimoto rule).** Every added line in `CLAUDE.md`, agents, or hooks must cite a concrete, reproducible model failure that existing layers missed. Aspirational fluff ("always write clean, maintainable code") is rejected on sight.
7. **No self-modifying / auto-learning loops.** The model must never automatically edit its own `CLAUDE.md`, hooks, or skills (Opus drifts back toward Examinee priors when allowed to write its own rules).
8. **No em dashes (`U+2014`)** anywhere in docs, prompts, skills, or copy.

---

## 4. Instant-Reject Slop Kill-Switch

Close the PR immediately (`REJECT`) without wasting cycles on line-by-line nits if ANY of the following apply:

- **Slash-command bloat:** adds `/hoodie`, `/hoodie:*`, or any manual command wrapper.
- **RLVR / Agile bureaucracy:** adds multi-phase SDLC gates (`Analyst -> PM -> Architect -> QA`), mandatory planning essays, or heavy critic pipelines.
- **Always-on token tax:** injects text on normal `SessionStart(startup)` or `UserPromptSubmit`, adds a new always-on file, or pushes `templates/CLAUDE.md` over `5,000 B` (or `output-styles/*.md` over `3,500 B`).
- **Hot-path LLM hook:** adds `type: "prompt"` or `type: "agent"` to `PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `UserPromptSubmit`, or adds a second LLM `Stop` hook.
- **Missing loop breaker:** any blocking hook (`Stop`, `SubagentStop`, `PreToolUse`) that can loop infinitely or lacks `stop_hook_active` protection.
- **Prose-regex heuristic:** decides agent state, completion, or routing by grepping/regexing natural-language responses.
- **External dependency or heavy toolchain:** adds npm packages, Python runtimes, Docker, or SQLite/databases to hooks.
- **Rule duplication:** repeats `CLAUDE.md` rules inside `templates/builder.md` (which already inherits `CLAUDE.md`) or inside `output-styles/*.md`.
- **AI-slop PR hygiene:** generic drive-by refactor without a cited bug, mass unrelated formatting diff, broken or mocked-out tests that skip running the real hook scripts via stdin/stdout, or leaked personal paths/secrets.

---

## 5. Mandatory Review Protocol (Step-by-Step)

Every reviewer (human or AI) must run this exact sequence before posting a verdict:

### Step 1: Evidence & Necessity Check
- Did the PR author name a **specific real failure** (transcript snippet, reproduction, or concrete edge case) that current `hoodie` fails to catch?
- **Deletion test:** Could this be solved by *tightening or deleting* an existing rule/line instead of adding a new hook, skill, or rule? If yes, request the smaller change.

### Step 2: Context, Latency & Attention Audit
- Measure exact byte delta on always-on files (`templates/CLAUDE.md`, `output-styles/*.md`).
- If `templates/CLAUDE.md` or `output-styles/*.md` changed, check **primacy/recency placement**: identity compass stays at the top, skill router / hard output rules stay at the very bottom.
- Verify any command hook adds **< 15 ms** on top of bare Node startup (`node -e 0`), fails open on malformed stdin or missing files, and performs **zero disk writes** when state did not change.

### Step 3: Mechanical & Security Edge Cases
- Verify `turn-state.js` still ignores synthetic notifications and never wipes `latestGoal` or mid-turn churn on background task completion.
- Verify `churn-guard.js` still skips `bashEditDiff.shared === true`.
- Verify `state.js` preserves `safeSessionId` path-traversal checks and atomic temp-file writes (`0o600`).
- Verify `secret-guard.js` blocks real secrets without false-positiving on `.env.example` or short documentation placeholders.
- Verify `Stop` and `SubagentStop` preserve hard 1-push loop caps and background-wait exemptions.
- Verify zero em dashes (`U+2014`) across all changed files.

### Step 4: Live Verification (Never Trust Author Claims)
Run all checks locally on the PR branch:

```bash
node tests/hooks.test.js
node tests/dsh-plugin.test.mjs
claude plugin validate --strict .
claude plugin test .
```

Any new non-trivial branch, hook, or edge-case fix MUST add a real subprocess test in `tests/hooks.test.js` (or `hooks/register.test.tsx` for UI mod changes). Tests that mock out the hook entrypoint instead of piping real JSON over stdin/stdout do not count.

---

## 6. Review Verdict Format

Every review must end with a crisp, unambiguous verdict:

1. **Verdict:** `APPROVE` | `REQUEST CHANGES` | `REJECT (OUT OF SCOPE)`
2. **Showstoppers:** concrete invariant violations, loop risks, bloat, missing proof, or failing checks.
3. **Minor Nits:** maximum 3, clearly marked optional/skippable.
4. **Complexity Gate (mandatory binary answer):** *Does this PR add more complexity, latency, or prompt weight than it is worth?* (If `Yes`, verdict cannot be `APPROVE`.)
5. **Verified locally:** exact commands run and anything not verified.
