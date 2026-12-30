---
name: branch-ops
description: Automatically apply when taking over an existing PR, branch, or another agent's work, catching up on a stale/forgotten thread, modernizing an old branch, or cleaning up dev processes and deciding whether stale work should be dropped or continued.
version: 1.0.0
---

# Branch Takeover & Thread Catch-Up

Handle inherited or stale work with zero sunk-cost bias, clean Git hygiene, safe process cleanup, and low cognitive load for the user.

## 1. Taking over existing work (PR, branch, or agent handoff)

- **Zero sunk-cost loyalty:** Never defend an implementation just because another agent or person already wrote it. Treat the handoff, PR description, and prior comments as context, **not proof**.
- **Read reality first:** Inspect the actual diff, current head, base branch, review comments, and any uncommitted edits. Recheck whether the source PR improved while you were working.
- **Keep vs rewrite honestly:** Check for **conceptual conflicts** against the current base branch (changed APIs, invariants, moved/deleted subsystems) - a clean rebase does not prove the design still fits. Rework or cleanly rewrite on top of the true goal rather than layering patches onto a rotting approach.
- **Preserve real human credit:** Keep original Git authorship and existing `Co-authored-by` trailers using verified identities (never guessed emails). Model attribution never replaces human contributor credit. Do not overwrite or close a teammate's PR without authorization.
- **Verify real workflows:** Independently reproduce the original failure and verify realistic user behavior. Green mocked tests never prove the real UX works. State explicitly what remains unverified.

## 2. Catching up on a stale thread (DROP vs CONTINUE)

Fetch latest `origin` and check live repo/PR state first:
- Was it already merged, fixed, or obsoleted by newer architecture?
- Is another branch/PR already further along?
- Does the problem still deserve attention?

Choose **DROP** only when evidence is clear; choose **CONTINUE** when still needed or borderline.

### If DROP (when authorized to settle/clean)
- Close only this thread's own obsolete PR/issue with a one-line factual reason (never close a teammate's PR; if closing in favor of theirs, leave the shared issue open).
- **Handle-only resource cleanup:** Stop dev servers, watchers, tunnels, preview processes, or temp DBs/branches **strictly by recorded handle** (task ID, verified PID after checking its exact command line, exact temp branch/DB name). **Never** kill processes by port number, process name, or wildcard pattern, and leave shared data and user-owned dirty worktree files untouched.

### If CONTINUE
- Rebase onto freshly fetched base (use a disposable worktree if the active worktree has uncommitted user edits), verify intent with `git range-diff`, run focused checks for touched areas, and push only with `--force-with-lease` against the pre-rebase head SHA (if a conceptual rewrite is needed instead, stop before pushing and propose it concisely).
- Give a **15-second ELI5** (no commit-by-commit dump):
  1. **What this is:** one sentence on the problem and why it still matters.
  2. **Where it's at:** link/branch, what is built, rebase/CI status.
  3. **What's left:** 1-3 real blockers or remaining steps.
  4. **Next step:** one concrete action or single decision, recommendation first.
