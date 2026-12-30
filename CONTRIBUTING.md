# Contributing to `hoodie`

Read [PR_REVIEW.md](./PR_REVIEW.md) completely before opening an issue or Pull Request.

Short version:
- **Zero slash commands, zero external deps, invisible when healthy, 100% universal.**
- Every new rule or hook must trace to a concrete, reproducible model failure (no wish-list prompts, no agile personas, no RLVR gate pipelines, no prose regexes, no auto-learning loops).
- Deletion and simplification beat addition. Always-on files (`templates/CLAUDE.md` <= 5,000 B, `output-styles/*.md` <= 3,500 B) have hard size caps enforced by CI.
- Every PR must pass `node tests/hooks.test.js`, `claude plugin validate --strict .`, and `claude plugin test .`, with a real subprocess test for any new hook behavior.
