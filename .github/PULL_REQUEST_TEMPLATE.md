## 1. Real Failure Evidence (Required)
<!-- Link or paste the concrete model failure, bug, or transcript pattern this PR fixes. Aspirational rules without a real failure will be closed per PR_REVIEW.md. -->

## 2. Why Deletion/Editing Existing Lines Was Not Enough
<!-- Explain why this could not be solved by tightening or deleting an existing rule, hook, or skill. -->

## 3. Non-Negotiable Budget & Architecture Check
- [ ] Zero slash commands added
- [ ] Zero external runtime dependencies added
- [ ] Invisible on healthy turns (0 tokens injected, 0 UI noise, <15 ms command hook on top of Node startup)
- [ ] Zero domain/stack hardcoding (remains universal)
- [ ] Zero regex heuristics on natural-language prose
- [ ] Hard loop breaker preserved (`stop_hook_active`) for any blocking hook
- [ ] Zero em dashes (`U+2014`) in prose/docs
- Always-on byte delta (`templates/CLAUDE.md` / `output-styles/*.md`): `+/- ___ B`

## 4. Local Verification Output
```bash
node tests/hooks.test.js
claude plugin validate --strict .
claude plugin test .
```
<!-- Paste actual pass/fail output and name the new unit test covering this change. -->
