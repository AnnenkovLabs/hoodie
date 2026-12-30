---
name: ux-craft
description: Automatically apply when designing, auditing, simplifying, testing, or reviewing user-facing flows, interfaces, onboarding, forms, settings, or PRs that change UI. Measures real flow friction (clicks, fields, screens, KLM time), audits the 14-state unhappy-path matrix and recovery cost, applies ranked friction-reduction levers, and asserts UX click/field budgets in E2E tests.
version: 1.0.0
---

# Mechanical UX Craft

Users do not experience your architecture; they experience the clicks, fields, waits, decisions, and dead ends between them and their goal. Measure friction mechanically instead of guessing from taste alone.

## 1. Happy-path friction audit (count the real route)

Define **start state -> goal state**, **persona** (first-time vs returning), and **platform** (mouse, keyboard, touch). Trace through the actual routes, components, handlers, validation, and network calls - and walk it live in a browser when available.

Tag every number with its source: **Measured** (live run/test), **Traced** (from code), or **Estimated** (ambiguous; say why).

Count totals:
- **Clicks** (activations of buttons, links, options, tabs, opening dropdowns, closing modals; focusing a text input is part of filling it)
- **Fields** and realistic **characters typed**
- **Screens / modals**, **Decisions**, **Blocking waits**, **Context switches** (leaving the app), **Scrolls**
- For desktop comparisons, estimate expert time via **KLM** (`M=1.35s` mental prep before a decision/field/new screen, `P=1.1s` point, `BB=0.2s` click, `H=0.4s` hand switch, `K=0.2-0.28s` keystroke, `R` system wait). On touch, count taps and fields instead of reusing mouse KLM.

Apply friction reductions in impact order (state trade-offs honestly):
1. **Remove the step** (replace confirmation dialogs with reliable undo).
2. **Default or infer** from existing context, profile, last value, or URL.
3. **Defer** non-essential fields until after first value.
4. **Merge inline** instead of modals or extra screens.
5. **Improve the input** (pickers for short closed lists, autocomplete/search for long lists, proper `type`/`autocomplete`).
6. **Shorten the route** (contextual entry points, deep links).
7. **Eliminate waits** (prefetch, optimistic updates, parallel fetches).
8. **Keyboard-first** (autofocus, Enter submit, Escape dismiss).
9. **Kill context switches** (autofill/inline instead of app-hopping).

## 2. Unhappy-path matrix & recovery cost

Check every step of a changed or critical flow against applicable failure states (skip impossible ones with a one-line reason):

`Loading` (stable layout/skeleton) · `Slow (>1s, >10s)` (feedback, cancel, timeout) · `Empty` (explains + primary create action) · `Validation error` (inline, user terms, focus moves, **input kept**) · `Server error (4xx/5xx)` (caught, retry/next step, **input kept**) · `Offline` · `Permission denied` (hide unreachable entry or explain how to unlock) · `Session expired` (preserve work) · `Double submit` (disable while pending + idempotent) · `Refresh / back / deep link` · `Concurrent change` · `Disabled` (say why and what unlocks it) · `Limits` (long strings, +40% translations, 0/1/1000s items) · `Partial success`.

Classify each cell:
- **Dead end** (cannot move forward or back without reload/leaving) or **Missing** (crash, blank screen, infinite spinner, silent failure) -> **always a Blocker; fix first**.
- **Weak** (generic message, lost input, high **recovery cost** in clicks/fields to get back on track) -> fix with existing design-system patterns.
- **Handled** -> clear cause and next action.

## 3. UX budget ratchet (for E2E suites)

When writing or updating E2E tests for core flows, count real user interactions inside the page (`click` where `event.isTrusted`, unique `input`/`change` targets via `WeakSet`, main-frame navigations) reset at start state and asserted at goal state (`clicks <= N`, `fields <= M`). Ratchet the budget down whenever a change shortens a flow, and flag any PR that increases flow cost without explicit justification.
