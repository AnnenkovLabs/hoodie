---
name: context-audit
description: Automatically apply when the user asks to audit, clean up, trim, or modernize CLAUDE.md, AGENTS.md, skills, rules, prompts, or workspace agent setup. Runs claude doctor and audits loaded context by principles against Anthropic's 6 then-and-now Claude 5 context-engineering shifts, reporting exact citations before changing anything.
version: 1.0.0
---

# Context Engineering Audit (6 Shifts)

Modern frontier models need far less prompt micromanagement than earlier generations (Anthropic cut ~80% of Claude Code's own system prompt for Claude 5). Audit workspace context by **principles, not surface keyword matching**, and never soften intentional hard safety/money/backup/destructive rules.

## Part 1 - Built-in checkup
Run `claude doctor` (on Claude Code), `codex doctor` (on Codex CLI), or `dsh --profile <name> --dump-config` (on DeepSeek Harness) with a 60s timeout if non-interactive. If it requires an interactive terminal or hangs, note that the user can run `/doctor` directly and proceed immediately to Part 2.

## Part 2 - Audit the actually loaded context tree
Map everything the agent actually loads (always-on guidance files like `CLAUDE.md`/`AGENTS.md`, output styles, skills, hooks, rules, memory indexes - excluding VCS internals, backups, `node_modules`, caches, and generated artifacts). Evaluate against all 6 shifts:

| # | Then (debt) | Now (target) | What to look for |
|---|---|---|---|
| 1 | Give rules | **Let Claude use judgment** | Rigid micromanaging rules on taste/style or conflicting directives (never flag genuine safety/money/approval boundaries) |
| 2 | Give examples | **Design interfaces** | Long worked-example walls where clearer parameter names, schemas, or structure would carry the behavior |
| 3 | Put it all upfront | **Progressive disclosure** | Occasionally-needed detail bloating always-loaded files instead of living in on-demand skills/references |
| 4 | Repeat yourself | **One authoritative home** | Same rule restated in multiple files (especially copies that drifted apart) |
| 5 | Memory in `CLAUDE.md` | **Auto-memory** | Project/user facts, dates, preferences, and decisions sitting as static prose in guidance files |
| 6 | Simple specs | **Rich references** | Plain prose descriptions steering work where a real reference (code, test suite, live HTML mockup, benchmark, rubric) exists or is cheap to build |
| 7 | Aspirational wishlists | **Failure-first pruning** | Rules not traced to a real past agent failure, or old guardrails the latest model already obeys on its own - delete aggressively; graduate path-specific rules into `.claude/rules/*.md` with `paths:` |

## Part 3 - Report first, edit only on approval
Present one compact findings table (`Shift | Verdict (PASS/FLAG) | Exact file & passage | Concrete fix`). Cite real files and passages only - zero vibes. Change nothing until the user approves, then apply approved fixes shift by shift and re-verify.
