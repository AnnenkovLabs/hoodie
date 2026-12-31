# Changelog

## 1.2.0 - 2026-12-31

Added native **DeepSeek Harness (`dsh 0.4+`)** support for **DeepSeek V4.1 Flash (`1214` and `1017`, `high` and `max`)** in the same zero-dependency repository, calibrated from 52 real local `dsh` sessions and 24 fresh `dsh 0.4.0-rc.2` baseline diagnostic runs.

### Highlights
- **Native `dsh` Cordis plugin & drop-in patch overlay (`dsh/plugin.mjs`, `dsh/hoodie.patch.yml`):** pure Node.js ESM Cordis plugin with zero npm packages. Mounts via `dsh <profile> --patch /path/to/hoodie/dsh/hoodie.patch.yml`:
  - `tools/pre-execute`: reuses shared `hooks/secret-guard.js` to block writes to live `.env*`, SSH keys, `.dsh/.credentials.yaml`, `.claude/.credentials.json`, `.codex/auth.json`, and hardcoded live provider keys.
  - `tools/post-execute` + `agent/pre-step`: adds a once-per-turn **Action Check** at step 5 if zero target project files were edited (breaking DeepSeek's `diff=0B` rumination/probe timeouts), plus 6-edit churn, 3-strike failure-streak, and 30-call Grind-Cap nudges.
- **Model-calibrated DeepSeek stance (`templates/DSH.md`):** unmasks **The Rumination reflex** (10k-62k char circular `<thinking>` monologues and throwaway `/tmp` probes instead of editing production code) and **The Rubric-Guessing reflex** (speculating about hidden eval rubrics, obeying stale `CONTRIBUTING.md` draft/em-dash traps, leaking dev-laptop caveats into public copy, or fixing only 1 of 5 sibling modules on `1214-high`).
- **Tests & CI:** added `tests/dsh-plugin.test.mjs` and wired `templates/DSH.md` budget + `dsh` plugin test checks into `.github/workflows/ci.yml`.

## 1.1.0 - 2026-12-31

Added native **OpenAI Codex CLI** support (`gpt-6.2-sol` and `gpt-6.3-astra`) alongside Claude Code in one zero-dependency repository, calibrated from 106 real Sol/Astra rollout sessions, 31 Codex rollout memories, and 21 live A/B benchmark runs.

### Highlights
- **Native Codex plugin & self-hosted marketplace:** added `.codex-plugin/plugin.json` and `.agents/plugins/marketplace.json` so Codex installs cleanly via `codex plugin marketplace add AnnenkovLabs/hoodie` + `codex plugin add hoodie@hoodie`.
- **Model-calibrated Codex stance (`templates/AGENTS.md`):** targets the actual GPT/Sol/Astra weight reflexes instead of copying Claude's rubric verbatim - unmasks **The Literal-Spec reflex** (closing formal checkboxes while staying blind to the live user, venue, or visual composition) and **The Zero-Cost-Effort reflex** (no stopping brake: 35-140 tool-call grinding, 4k-char walls of text, idle waiting on background subagents, em dashes), with selective non-bloating skill triggers.
- **Dual-harness zero-dep hooks (`hooks/codex-hooks.json` + upgraded `hooks/*.js`):**
  - `PreToolUse` (`secret-guard.js`): now also inspects Codex `apply_patch` payloads and protects `~/.codex/auth.json`.
  - `PostToolUse` (`churn-guard.js`): adds `apply_patch` file-churn tracking, Codex 3-strike failure-streak detection on non-zero `tool_response` exits, and a once-per-turn **35-call Grind-Cap nudge** for Codex turns.
  - `SessionStart` (`session-start.js`): auto-picks up `.codex/handoff.md` alongside `.claude/handoff.md` and uses harness-native wording on compaction anchors.
  - `state.js`: supports `CODEX_HOME` state isolation alongside `CLAUDE_CONFIG_DIR`.
- **Updated tests & CI:** expanded `tests/hooks.test.js` with full Codex subprocess coverage and added `templates/AGENTS.md` + `.codex-plugin/` + `.agents/` validation to `.github/workflows/ci.yml`.

## 1.0.0 - 2026-12-30

Initial release of `hoodie` - a zero-command, invisible-when-healthy native layer for Claude Code built to eliminate the **Examinee** and **Paperwork** reflexes.

### Highlights
- **8 native lifecycle hooks + quiet `AbovePrompt` UI mod** (pure Node.js stdlib, zero external deps, 0 tokens and 0 UI noise on healthy turns):
  - `SessionStart`: silent startup with automatic `< 72h` `.claude/handoff.md` pickup, verbatim goal re-anchoring after compaction, and Dumb-Zone Baton-Handoff guidance at `>= 3` compactions.
  - `UserPromptSubmit`: captures real user intent while filtering synthetic notifications (`<task-notification>`, `<system-reminder>`, subagent hand-backs, hook feedback).
  - `PreToolUse`: deterministic secret and credential-file guard (`exit 2`, allows `.env.example`).
  - `PostToolUse`: structural edit-churn guard (`>= 6` edits per file per turn across `Edit`, `Write`, and Git-tracked `Bash` diffs, ignoring shared parallel-agent diffs).
  - `PostToolUseFailure`: 3-strike consecutive failure-streak breaker that resets on any success.
  - `SubagentStop`: deterministic backpressure on `builder` subagents ensuring verification ran after the last edit (hard 1-push cap via `stop_hook_active`).
  - `PreCompact`: atomic compaction tracking and verbatim goal preservation.
  - `Stop`: adaptive semantic check with hard 1-push cap and explicit exemption for waiting on background tasks/subagents.
- **5 auto-activating progressive skills:** `hoodie:autoresearch`, `hoodie:ux-craft`, `hoodie:html-artifact`, `hoodie:branch-ops`, `hoodie:context-audit`.
- **2 clean-room same-family subagents (`omitClaudeMd: true`):** `hoodie:skeptic` and `hoodie:unblocker`.
- **Templates & optional output style:** `templates/CLAUDE.md` (primacy/recency U-curve stance + skill router), `templates/builder.md`, and `output-styles/natural-russian.md`.
- **Anti-slop governance:** `PR_REVIEW.md`, GitHub Issue/PR templates, and automated CI checks for hook tests, byte budgets, and hygiene invariants.
