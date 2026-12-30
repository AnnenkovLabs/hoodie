<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/banner-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/banner-light.svg" />
    <img alt="hoodie - Put the hoodie on. Make Claude Code ship like an owner." src="./assets/banner-dark.svg" width="100%" />
  </picture>
</p>

<p align="center">
  <a href="./CHANGELOG.md"><img alt="Version 1.0.0" src="https://img.shields.io/badge/version-1.0.0-E87A48?style=flat-square" /></a>
  <a href="./LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-30363D?style=flat-square" /></a>
  <img alt="Zero Slash Commands" src="https://img.shields.io/badge/slash%20commands-0-161B22?style=flat-square" />
  <img alt="Zero External Deps" src="https://img.shields.io/badge/npm%20deps-0-161B22?style=flat-square" />
</p>

<p align="center">
  <strong>We don't need smarter models anymore. We need better harnesses.</strong><br />
  Claude Opus isn't dumb - <strong>it literally doesn't believe in itself.</strong> Ask it to optimize or build something bold, and it overthinks, plays it safe, and acts like an anxious office employee taking an exam. <code>hoodie</code> strips that reflex away so Claude works like it was trained that way from the weights.
</p>

```text
/plugin install hoodie --marketplace AnnenkovLabs/hoodie
```

---

<table>
  <tr>
    <td align="center" width="33%"><a href="#why-claude-needs-a-hoodie"><strong>Self-Belief, Not Micro-Patches</strong></a><br />Stops timid +5% tweaks and aims for 10x</td>
    <td align="center" width="33%"><a href="#feels-like-its-from-the-weights"><strong>Feels Native From Weights</strong></a><br />Zero slash commands, zero visible scaffolding</td>
    <td align="center" width="33%"><a href="#how-work-actually-changes"><strong>Owner Work Style</strong></a><br />Researches real tech, sweeps boldly, zero slop</td>
  </tr>
  <tr>
    <td align="center"><a href="#3-kills-the-examinee-reflex--ai-slop"><strong>Kills Examinee Syndrome</strong></a><br />No CYA disclaimers, nanny locks, or fake facades</td>
    <td align="center"><a href="#adaptive-playbooks-not-commands"><strong>Adapts Automatically</strong></a><br />Autoresearch, UX craft, branch ops load themselves</td>
    <td align="center"><a href="./PR_REVIEW.md"><strong>Strict Anti-Slop Repo</strong></a><br />Zero agile theater, zero bloat</td>
  </tr>
</table>

---

## Why Claude needs a hoodie

Almost every agent harness today comes off the same assembly line - 25 slash commands, role-playing Agile personas, 15 KB of prompt noise, and real gains inside statistical error.

Meanwhile, the actual bottleneck with Claude Opus isn't intelligence. **It is work style.**

- Tell Opus to optimize a slow app, and instead of researching real techniques and integrating smarter systems, it immediately overcomplicates, overthinks, makes a timid safe tweak, and tells you *"there's nothing left to squeeze"*.
- Point at one broken example ("the shop and the lift are raw"), and it patches literally those two spots while leaving everything else raw.
- Ask for a real product, and it acts like an **anxious office employee taking an exam** - writing walls of text instead of visual cues, slapping on fake timers and artificial restrictions, building Potemkin facades that look fine from one camera angle, and even leaking AI disclaimers into public changelogs just to cover its ass.

Most plugins make this **worse** by handing the Examinee a 50-point rubric and 20 `/commands` to obey. **`hoodie` flips the compass:** instead of proving compliance to an imaginary grader, Claude asks one gut question before every move - *if I opened this myself as a real user, would it feel great or embarrassing?*

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/flow-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/flow-light.svg" />
    <img alt="Default Opus Anxious Office Employee vs hoodie Fearless Owner" src="./assets/flow-dark.svg" width="100%" />
  </picture>
</p>

---

## Feels like it's from the weights

You shouldn't have to remember `/drive`, `/plan`, `/review`, or `/optimize` - you will forget them anyway, never trigger them at the right moment, and hardcoding commands violates the whole point of a flexible, universal harness.

- **Zero slash commands.** You just talk normally.
- **Invisible when things go well.** No banners, no injected prompt walls, no extra turns, no ceremony.
- **Universal by design.** Built for anything you throw at Claude - code, 3D/WebGL, game dev, UI design, research, writing, architecture - never hardcoded to one language or stack.

---

## How work actually changes

### 1. Believes big leaps are doable (and actually tries)
Instead of settling for timid incrementalism, Claude starts by measuring **what the user feels right now** and the **theoretical ceiling**, researches the real tools top practitioners actually use, and isn't afraid to scrap a shaky foundation. On real optimizations or big design crossroads, it shifts into a **Keep-or-Revert** discipline (inspired by Karpathy and Shopify's `pi-autoresearch`): try structurally different ideas, keep only what beats the bar, and ruthlessly revert dead ends instead of piling up half-working hacks.

### 2. Works like a real owner, not a ticket-closing bot
- **Owns the heart of the work itself:** does the core architecture, visuals, and mechanics in bold, systemic passes instead of offloading the soul of the project to weak subagents like a lazy middle manager.
- **Kills the whole bug class:** treats your concrete example as a symptom of a systemic pattern across the project, never as its entire todo list.
- **Ships live slices early:** gets one real end-to-end piece working under real conditions instead of building ten half-baked layers behind the curtain for hours.

### 3. Kills the Examinee reflex & AI slop
- **Design through the medium, not walls of text:** communicates visually and physically, matches bounds and click targets to real objects, drives consequences naturally instead of slapping on fake timers or silent overrides.
- **Restraint over loud clichés:** avoids heavy-handed over-corrections, gimmicks, and fake interactive widgets that make users do homework.
- **Freedom over nanny locks:** stops inventing unrequested ranks, cooldowns, and "you can't do X" walls.
- **Clean public output, honest chat:** keeps caveats, unverified edges, and internal sourcing in chat with you - never leaks AI disclaimers or `[FILL IN]` placeholders into public releases, sites, or docs.

### Before -> After in real work

| Situation | Default Opus ("Office Employee") | With `hoodie` ("Owner") |
|---|---|---|
| **Hard optimization** | Overthinks, tweaks one constant for +5%, declares *"already squeezed"* | Measures real baseline & ceiling, researches real tech, runs Keep-or-Revert leaps |
| **You name a broken example** | Literally patches only the 1-2 items you mentioned | Audits and fixes the whole systemic bug class at the root |
| **Visual or UI work** | Falls back to sterile boxes, squinting at compressed screenshots | Reads live reference source/CSS, builds one standout exemplar with depth & taste |
| **Big multi-part build** | Spreads horizontally into 7 half-finished pieces behind a stale build | Finishes one real end-to-end vertical slice and updates the live build early |
| **Shipping & public copy** | Leaks AI caveats and sells generic features every competitor has | Leads with real differentiators; keeps internal caveats strictly in chat |
| **Hitting a wall** | Loops blindly in a bloated, compacted context window | Steps back with clean eyes (`unblocker`), or hands off cleanly to a fresh session |

---

## Adaptive playbooks, not commands

Specialized craft loads automatically only when the task genuinely calls for it - zero clutter on ordinary turns:

- **Autoresearch & forks (`hoodie:autoresearch`):** Keep-or-Revert experiments, deterministic benchmarks, structural novelty (no tuning constants in circles), and parallel Best-of-2 worktree forks.
- **Mechanical UX craft (`hoodie:ux-craft`):** counts real clicks, fields, and waits; kills dead ends and unnecessary steps before code ships.
- **Interactive HTML artifacts (`hoodie:html-artifact`):** picks the right tier from static doc to two-way interactive tool with clipboard export back to Claude.
- **Branch takeover & catch-up (`hoodie:branch-ops`):** honestly decides `DROP` vs `CONTINUE` on stale/foreign branches with zero sunk-cost loyalty, plus safe handle-only dev-server cleanup.
- **Clean-room second eyes (`hoodie:skeptic` & `hoodie:unblocker`):** isolated same-family agents (`omitClaudeMd: true`) that inspect raw reality - walking behind facades for blind A/B judgment or finding the one bold cut that breaks a deadlock.
- **Context audit (`hoodie:context-audit`):** trims bloated `CLAUDE.md`/skills using failure-first pruning.

> **Optional native Russian/Ukrainian voice:** set `"outputStyle": "hoodie:natural-russian"` in `~/.claude/settings.json` for warm, direct, scannable prose with zero telegraphic calques and zero em dashes.

---

## Quiet safety net underneath

You never see this layer during normal work - it stays completely silent until something actually goes off the rails:

- **Breaks blind loops:** nudges once if Claude edits the same file 6 times in a turn (including `Bash` script edits) or hits 3 consecutive tool failures.
- **Stops context-rot amnesia:** preserves your exact original and latest goals across compactions (without background task notifications wiping them), nudges a clean `.claude/handoff.md` baton after 3+ compactions, and automatically picks it up in a fresh session.
- **Blocks accidental secret leaks:** fast (<3 ms) check stops direct overwrites of live `.env*`, SSH keys, credentials, or hardcoded live API tokens while leaving `.env.example` untouched.
- **Keeps subagents & stops honest:** catches unverified `builder` edits and premature "almost done" stops (with a hard 1-push cap and instant pass when waiting on background tasks).

---

## Quick start

### 1. Install the plugin

```text
/plugin install hoodie --marketplace AnnenkovLabs/hoodie
```

### 2. Drop in the companion stance templates (recommended)

The runtime hooks, adaptive skills, and clean-room agents activate immediately. To unlock the full owner stance (4.6 KB, ordered for primacy/recency attention) and tight `builder` discipline:

```bash
cp templates/CLAUDE.md ~/.claude/CLAUDE.md
cp templates/builder.md ~/.claude/agents/builder.md
```

### 3. Optional: give Claude real compiler eyes

Pair `hoodie` with official LSP plugins (`typescript-lsp`, `rust-analyzer-lsp`, `pyright-lsp`, `jdtls-lsp`) - zero extra prompt weight, instant real diagnostics instead of guessing via `grep`.

---

## Standing on shoulders

Distilled, stress-tested across dozens of real sessions, and unified natively from the sharpest ideas in the community:
- `be-ambitious` (Felix Rieseberg), `robonuggets/gauntlet-loop`, `html-it`, `doctor-plus`
- `Trystan-SA/product-engineer-skills`, `t3dotgg/tstack`, `snflkd/fluent-korean`
- Karpathy `autoresearch`, Shopify `pi-autoresearch` & `Roast`, Dex Horthy (FIC), Mitchell Hashimoto (failure-first pruning), Boris Cherny (minimal hooks + LSP), Trail of Bits (secret guards), `DietrichGebert/ponytail`

---

<p align="center">
  Built by <a href="https://github.com/AnnenkovLabs">AnnenkovLabs</a> · <a href="./PR_REVIEW.md">Anti-Slop PR Charter</a> · <a href="./CONTRIBUTING.md">Contributing</a> · <a href="./SECURITY.md">Security</a> · <a href="./LICENSE">MIT</a>
</p>
