# Changelog

## 1.0.0 - 2026-12-30

Initial release of `hoodie` - a zero-command, invisible-when-healthy native layer for Claude Code built to eliminate the **Examinee** and **Paperwork** reflexes.

### Highlights
- **8 native lifecycle hooks + quiet `AbovePrompt` UI mod** (pure Node.js stdlib, zero external deps, 0 tokens and 0 UI noise on healthy turns):
  - `SessionStart`: silent startup with automatic `< 72h` `.claude/handoff.md` pickup, verbatim goal re-anchoring after compaction, and Dumb-Zone Baton-Handoff guidance at `>= 3` compactions.
  - `UserPromptSubmit`: captures real user intent while filtering synthetic notifications (`<task-notification>`, `<system-reminder>`, subagent hand-backs, hook feedback).
  - `PreToolUse`: deterministic `< 3 ms` secret and credential-file guard (`exit 2`, allows `.env.example`).
  - `PostToolUse`: structural edit-churn guard (`>= 6` edits per file per turn across `Edit`, `Write`, and Git-tracked `Bash` diffs, ignoring shared parallel-agent diffs).
  - `PostToolUseFailure`: 3-strike consecutive failure-streak breaker that resets on any success.
  - `SubagentStop`: deterministic backpressure on `builder` subagents ensuring verification ran after the last edit (hard 1-push cap via `stop_hook_active`).
  - `PreCompact`: atomic compaction tracking and verbatim goal preservation.
  - `Stop`: adaptive semantic check with hard 1-push cap and explicit exemption for waiting on background tasks/subagents.
- **5 auto-activating progressive skills:** `hoodie:autoresearch`, `hoodie:ux-craft`, `hoodie:html-artifact`, `hoodie:branch-ops`, `hoodie:context-audit`.
- **2 clean-room same-family subagents (`omitClaudeMd: true`):** `hoodie:skeptic` and `hoodie:unblocker`.
- **Templates & optional output style:** `templates/CLAUDE.md` (primacy/recency U-curve stance + skill router), `templates/builder.md`, and `output-styles/natural-russian.md`.
- **Anti-slop governance:** `PR_REVIEW.md`, GitHub Issue/PR templates, and automated CI checks for hook tests, byte budgets, and hygiene invariants.
