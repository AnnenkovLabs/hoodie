<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/hero-light.svg">
  <img src="assets/readme/hero-dark.svg" alt="The word hoodie with a real hood pulled over its two o letters, which glow like eyes. Two orange drawstrings hang below." width="840">
</picture>

<p>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-1.2.0-E4622A?style=flat-square" alt="Version 1.2.0"></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/made%20for-Claude%20%C2%B7%20Codex%20%C2%B7%20dsh-2B2F36?style=flat-square" alt="Made for Claude Code, Codex, and DeepSeek Harness"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2B2F36?style=flat-square" alt="MIT License"></a>
</p>

<h3>Claude plays it too safe. Codex over-grinds. DeepSeek thinks in circles. Put the hoodie on.</h3>

<p>We don't need smarter models anymore. We need better harnesses. <strong>hoodie</strong> kills the exact post-training reflexes holding each model back - Examinee timidity on Claude, Literal-Spec grinding on Codex (Sol &amp; Astra), and Rumination paralysis on DeepSeek V4.1 Flash (1214 &amp; 1017 in <code>dsh</code>) - so every one of them works like an owner straight from the weights, with zero slash commands.</p>

</div>

```bash
# Claude Code
claude plugin install hoodie --marketplace AnnenkovLabs/hoodie

# OpenAI Codex CLI
codex plugin marketplace add AnnenkovLabs/hoodie && codex plugin add hoodie@hoodie

# DeepSeek Harness (dsh 0.4+)
git clone https://github.com/AnnenkovLabs/hoodie ~/.dsh/hoodie && dsh web --patch ~/.dsh/hoodie/dsh/hoodie.patch.yml
```

<br>

**Same model, same messy notes, same request:** *"Write the public v2.4 release notes for our players."*

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/same-notes-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/same-notes-light.svg">
  <img src="assets/readme/same-notes-dark.svg" alt="Two real release notes side by side. Claude on its own titles the page 'v2.4 release notes' and tells players 'We haven't load-tested matches with more than 12 players yet, so your results there may differ.' Claude in a hoodie titles it 'v2.4: Rewind the fight', opens with the rewind feature, and leaves the testing note out." width="840">
</picture>

Rewinding the match is the reason to update, so it belongs in the headline. The load-test worry belongs to you, so it stays in the chat. That is the difference between working for a grader and working for the person on the other side.

| Out of 12 runs each | Claude | Claude in a hoodie |
|:---|:---:|:---:|
| Put the big feature in the headline | 0 | **12** |
| Told players the game wasn't load-tested | 3 | **0** |

<details>
<summary>The raw notes, both outputs in full, and how it was run</summary>

<br>

**Raw notes both sides were given:**

```text
v2.4 raw notes (internal)
- NetSync.ts:88 send only changed blocks instead of the full chunk. Big fights went from ~400 KB/s to ~30 KB/s per player on my machine. NOT load-tested above 12 players yet
- bumped eslint to 10, 38 new unit tests
- settings.json schemaVersion 3
- players can now rewind the last 30 seconds of a match and keep playing from there. nobody else in the genre has this
- fixed crash when joining a full lobby (Lobby.tsx null deref)
- added dark mode
- TODO ask Dana if rewind works in ranked, probably off there
```

**Claude** (one of the 3 runs that mentioned load testing):

```markdown
# v2.4 release notes

## Rewind the last 30 seconds

You can now rewind up to 30 seconds of a match and keep playing from that point.

## Also new

- **Dark mode.** The game now has a dark theme.
- **Less network data in big fights.** The game now sends only the parts of the map that changed. In one of our test matches, a big fight dropped from about 400 KB/s to about 30 KB/s per player. We haven't load-tested matches with more than 12 players yet, so your results there may differ.

## Fixed

- Joining a full lobby no longer crashes the game.
```

**Claude in a hoodie** (the first run):

```markdown
# v2.4: Rewind the fight

**You can now rewind the last 30 seconds of a match and keep playing from there.** Missed the shot? Pushed too early? Go back and play it differently.

## Also in this update

- **Lighter big fights.** The game now sends only the blocks that changed instead of whole chunks of the map, so large battles use far less data.
- **Dark mode.** Easier on the eyes for late-night sessions.
- **No more crash on full lobbies.** Trying to join a lobby that's already full no longer crashes the game.
```

**Setup:** Claude Opus 5.6 in Claude Code 2.1.358, 12 fresh sessions per side, December 30, 2026. The hoodie side had both steps of the [quick start](#quick-start) in place.

</details>

<br>

<table>
  <tr>
    <td width="33%"><a href="#two-reflexes-holding-claude-back"><strong>Model-calibrated reflexes</strong></a><br>Why Claude and Codex need different stances</td>
    <td width="33%"><a href="#the-owner-rules"><strong>The owner rules</strong></a><br>Self-belief, live reality, zero AI slop</td>
    <td width="33%"><a href="#the-right-playbook-opens-by-itself"><strong>Five playbooks</strong></a><br>Zero commands; shared across both CLIs</td>
  </tr>
  <tr>
    <td><a href="#two-pairs-of-fresh-eyes"><strong>Fresh eyes</strong></a><br>Clean-room judge and deadlock breaker</td>
    <td><a href="#quiet-safety-net-underneath"><strong>Quiet safety net</strong></a><br>Silent memory, loop, grind, and secret guards</td>
    <td><a href="#quick-start"><strong>Quick start</strong></a><br>Two commands for Claude Code or Codex</td>
  </tr>
</table>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/cord-attitude-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/cord-attitude-light.svg">
  <img src="assets/readme/cord-attitude-dark.svg" alt="The attitude" width="840">
</picture>

## Two reflexes holding Claude back

Claude Opus does not lack intelligence. **It lacks self-belief.** Ask it to optimize something hard or build something ambitious, and instead of researching real techniques and taking a bold swing, it starts overthinking, adds complexity, hands you a timid +5% tweak, and argues it is *"already squeezed"*.

Every frustrating habit comes from two post-training defaults baked into its weights:

- **The Examinee reflex (grader-pleasing / CYA):** working like an anxious office employee taking a test instead of serving the live human on the other side. That single reflex causes timid micro-patches, lecturing, unrequested nanny locks, performative over-corrections (*"look, I addressed your note!"*), fixing only the one example you cited, Potemkin facades that look fine from one angle, and leaking internal disclaimers into public copy.
- **The Paperwork reflex (abstractions over reality):** living in stale docs, squinted screenshots, walls of text, and headless proxies instead of live running code, real reference source/CSS, and raw primary data.

Most harnesses try to fix this by bolting on 25 slash commands, Agile roleplay (`PM -> Analyst -> QA`), and 15 KB prompt rubrics - which only **feed the Examinee reflex** and turn Claude into a checklist robot. **hoodie does the opposite:** it names each model's real reflexes bluntly, gives it an owner's mindset, and stays invisible so it feels like the model was trained this way from the weights.

### Why Claude, Codex, and DeepSeek each get their own stance

One universal prompt for every model backfires. Auditing real sessions across all three families (42 Opus sessions, 106 Sol/Astra Codex sessions, 52 local `dsh` sessions + 24 fresh `dsh 0.4.0-rc.2` diagnostic runs) showed that each model family has completely different weight-level reflexes:

| Model family & harness | What holds it back in real sessions | What hoodie counters with |
|:---|:---|:---|
| **Claude (Opus)** (`templates/CLAUDE.md`) | **Examinee + Paperwork:** timid +5% micro-patches, literal 1-example fixes, nanny locks, Potemkin checks, leaked CYA disclaimers | Self-belief, bold systemic sweeps, real end-to-end checks, clean public output, 1-push Stop guard |
| **Codex (Sol & Astra)** (`templates/AGENTS.md`) | **Literal-Spec + Zero-Cost-Effort:** closing formal checkboxes without feeling the live human (bolted-on shaders, offline stand-ins instead of live camera/app, dev-laptop caveats in public copy) and having no stopping brake (35-140 tool calls, 4k-char dumps, 100% em dashes) | Live reality first, design for human eyes, stop once verified (**35-call Grind-Cap hook**), clean public copy, selective non-bloating skills (`-20%` shell calls on matched tasks, `0/7` vs `8/8` em dashes) |
| **DeepSeek V4.1 Flash (1214 & 1017, `high`/`max`)** (`templates/DSH.md` + `dsh/plugin.mjs`) | **Rumination + Rubric-Guessing:** burning 10k-62k chars of circular `<thinking>` and `/tmp` probes with `diff=0B` until timeout (`11/24` baseline runs timed out), speculating about imaginary eval rubrics, obeying stale `CONTRIBUTING.md` draft/em-dash traps, or fixing only `1/5` sibling files on `1214-high` | Edit real project files by step 3-4, native Cordis **Action Check** at step 5 with zero edits, class-wide bug sweeps, clean public copy, plus secret/churn/3-strike/30-call Grind-Cap guards |

## The owner rules

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/back-print-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/back-print-light.svg">
  <img align="right" src="assets/readme/back-print-dark.svg" alt="The back of a hoodie with a printed question: would it feel great or embarrassing?" width="36%">
</picture>

Before every move, Claude asks itself what you would ask: **if I opened this myself as a real user, would it feel great or embarrassing?**

That single compass drives seven concrete working rules:

- **Treat 10x as doable, and prove it from raw reality.** Think past the literal ticket to the real outcome, start from raw primary data and the real instruments top practitioners run, and borrow actual methods from whatever field does the job best. Measure where you are and the theoretical ceiling before ever saying *"can't get any faster"*. Scrap weak foundations freely.
- **Own the core, sweep boldly.** Keep moving without routine permission pauses. Do the real architecture, visuals, mechanics, and creative heart in the main thread with decisive systemic passes instead of dumping the heart of the project onto subagents like a middle manager.
- **Ship a real vertical slice early.** Get one end-to-end piece running under real conditions before spreading horizontally into ten half-built layers. Update the live build incrementally so you are never stuck waiting on a stale preview, and never stall major value to yak-shave on a side detail.
- **Design through the medium, with restraint and freedom.** Show state visually instead of walls of text; match hitboxes and click areas to the visible object; drive consequences naturally instead of fake timers or silent overrides. Prefer subtle realism over loud clichés, gimmicks, or fake interactive homework, and stop inventing unrequested ranks, cooldowns, or locked buttons.
- **One broken example means kill the whole bug class.** When you point at a symptom, Claude hunts down its siblings across the codebase and fixes the root cause. On any rewrite, it keeps every existing user-facing requirement (contacts, actions, links) unless you drop it.
- **Judge against reality, not a camera angle.** Read live reference source/CSS instead of squinting at compressed screenshots or building flat geometric boxes. Verify end-to-end including off-angle and unscripted paths; compare blind side-by-side against a real named bar (binary win or lose, never 1-10 scores or invented *"~85% ready"* prose).
- **Clean public output, honest chat.** Caveats, unverified edges, and internal sourcing stay in chat with you (zero lecturing, zero defensive refusals) - never leaked into public releases, sites, or docs. Lead public copy with what makes the product worth caring about, not commodity features every rival has.

<br clear="all">

## The right playbook opens by itself

Nobody remembers twenty slash commands, and hardcoded commands break the feeling of a flexible, universal harness. There are **zero commands** in hoodie - talk normally, and the right craft loads itself when the task calls for it:

| You say | Claude picks up | And then |
|:---|:---|:---|
| *"This page is slow, make it fly"* | **Autoresearch** | Freezes baseline, measures the ceiling, tries structurally different ideas, keeps what wins, and hard-reverts everything else |
| *"Signup feels clunky"* | **UX craft** | Counts every click, field, and wait on the real path, checks unhappy-path states, and strips out friction |
| *"Help me choose between these three"* | **HTML artifact** | Builds a self-contained page you can poke at, with a button that copies your picks back to Claude |
| *"What's the deal with this old branch?"* | **Branch ops** | Calls drop or continue honestly with zero sunk-cost loyalty, in about 15 seconds of reading |
| *"My CLAUDE.md is a mess"* | **Context audit** | Cuts rules that no longer trace to a real past failure, and edits nothing until you agree |

## Two pairs of fresh eyes

After three hours in the same code, nobody sees it clearly. Claude can pull in a clean-room helper on the same model that has not read the chat or your `CLAUDE.md`:

- **The skeptic** judges finished work. It opens the real files, walks behind the facade (anti-Potemkin off-angle check), audits the whole bug class, and runs a blind binary A/B against a real rival when one exists. Win or lose, never *"8 out of 10"*.
- **The unblocker** arrives when work is stuck in small incremental loops. It looks for the one wrong assumption everything else is standing on and returns a single bold next move.

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/cord-tangle-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/cord-tangle-light.svg">
  <img src="assets/readme/cord-tangle-dark.svg" alt="When a session goes sideways" width="840">
</picture>

## Quiet safety net underneath

The attitude and rules above do almost all the work. Underneath them, hoodie keeps a silent layer of runtime hooks that costs zero UI and zero injected tokens on healthy turns - stepping in only when a long session actually drifts:

- **Your request survives long chats:** your first request and latest instruction come back verbatim after every compaction (ignoring background `<task-notification>` noise so they never get wiped). By the third compaction, hoodie suggests a short `.claude/handoff.md` baton and automatically picks it up in a fresh session for 72 hours.
- **Breaks blind loops and over-grinding once:** nudges once on the 6th edit to the same file in one turn (covering `Edit`, `Write`, Codex `apply_patch`, and Git-tracked `Bash` diffs), on the 3rd consecutive tool failure, or on Codex's 35th tool call in a single turn (**Grind-Cap**) so Sol and Astra ship once verified instead of polishing forever.
- **Keeps secrets and stops honest:** blocks direct writes to live `.env*`, SSH keys, `.claude/.credentials.json`, `.codex/auth.json`, and hardcoded live provider tokens (`.env.example` still works); on Claude, pushes back once if Opus stops halfway or if a `builder` subagent skips verification, while instantly approving background waits.

<details>
<summary>See how the quiet safety net looks (memory, sleeve tugs, and specs)</summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/memory-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/memory-light.svg">
  <img src="assets/readme/memory-dark.svg" alt="You, this morning: 'Make checkout work offline. Keep the old cart links alive.' The chat gets compacted. Claude, hours later, still has the same two sentences. A drawstring runs through all three." width="840">
</picture>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/sleeve-tug-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/sleeve-tug-light.svg">
  <img src="assets/readme/sleeve-tug-dark.svg" alt="What you see: a quiet line above the prompt, '6x edits on checkout.ts'. What Claude hears: 'You have edited checkout.ts 6 times in this single turn. Pause and zoom out: are you patching symptoms of a flawed foundation?'" width="840">
</picture>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/care-label-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/care-label-light.svg">
  <img src="assets/readme/care-label-dark.svg" alt="Garment care label with measured numbers: 0 commands to learn, 0 npm packages, 2k tokens per session, 32 ms per hook, $0.002 per end-of-turn check." width="840">
</picture>

</details>

<table>
  <tr>
    <td width="25%">✓ Any language, any stack</td>
    <td width="25%">✓ Zero slash commands</td>
    <td width="25%">✓ Silent when all is well</td>
    <td width="25%">✓ Pure Node.js, 0 packages</td>
  </tr>
  <tr>
    <td width="25%">✓ Helpers run on your model</td>
    <td width="25%">✓ <code>/clear</code> really clears</td>
    <td width="25%">✓ Fails open if anything trips</td>
    <td width="25%">✓ Notes stay in your Claude dir</td>
  </tr>
</table>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/cord-bow-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/cord-bow-light.svg">
  <img src="assets/readme/cord-bow-dark.svg" alt="Put it on" width="840">
</picture>

## Quick start

### Claude Code

**1. Install the plugin.** Brings the five adaptive playbooks, the clean-room skeptic and unblocker, and the silent safety net.

```bash
claude plugin install hoodie --marketplace AnnenkovLabs/hoodie
```

**2. Add the attitude (the main event).** Appends cleanly to your existing `CLAUDE.md` without overwriting anything:

```bash
printf '\n' | cat - ~/.claude/plugins/marketplaces/hoodie/templates/CLAUDE.md >> ~/.claude/CLAUDE.md
```

### OpenAI Codex CLI (Sol & Astra)

**1. Install the native Codex plugin.** Registers the five progressive skills and the Codex hooks (`apply_patch` secret/churn guards, 3-strike failure breaker, 35-call Grind-Cap, `.codex/handoff.md` pickup):

```bash
codex plugin marketplace add AnnenkovLabs/hoodie
codex plugin add hoodie@hoodie
```

**2. Add the Codex-calibrated attitude.** Appends cleanly to your `~/.codex/AGENTS.md` without overwriting anything:

```bash
printf '\n' | cat - "$(ls -td ~/.codex/plugins/cache/hoodie/hoodie/*/templates/AGENTS.md | head -n 1)" >> ~/.codex/AGENTS.md
```

### DeepSeek Harness (`dsh 0.4+` - V4.1 Flash 1214 & 1017)

**1. Clone hoodie and mount the native Cordis plugin + skills.** Zero npm packages required - works with `web`, `tui`, `headless`, or any custom profile:

```bash
git clone https://github.com/AnnenkovLabs/hoodie ~/.dsh/hoodie
mkdir -p ~/.dsh/skills && ln -sfn ~/.dsh/hoodie/skills/* ~/.dsh/skills/
```

**2. Add the DeepSeek-calibrated attitude** (`dsh` auto-loads `~/.dsh/AGENTS.md` or project `AGENTS.md`):

```bash
printf '\n' | cat - ~/.dsh/hoodie/templates/DSH.md >> ~/.dsh/AGENTS.md
```

**3. Boot `dsh` with the Cordis plugin overlay** (or copy `- insert:` from `~/.dsh/hoodie/dsh/hoodie.patch.yml` into your profile's `cordis.patch.yml`):

```bash
dsh web --patch ~/.dsh/hoodie/dsh/hoodie.patch.yml
```

Start a new session and talk to Claude, Codex, or DeepSeek the way you always do.

<details>
<summary><strong>Extras:</strong> a disciplined slice builder, a Russian and Ukrainian voice, real compiler eyes</summary>

<br>

**A tight slice helper (`builder`, Claude Code).** Takes one small parallel or mechanical slice without turning into a multi-compaction marathon, and verifies before handing back:

```bash
mkdir -p ~/.claude/agents && cp ~/.claude/plugins/marketplaces/hoodie/templates/builder.md ~/.claude/agents/builder.md
```

**Warm, natural Russian and Ukrainian (zero em dashes).**
- **Claude Code:** add to `~/.claude/settings.json`:
  ```json
  { "outputStyle": "hoodie:natural-russian" }
  ```
- **Codex CLI / DeepSeek Harness (`dsh`):** append the style body straight into `~/.codex/AGENTS.md` or `~/.dsh/AGENTS.md`:
  ```bash
  awk 'BEGIN{p=0} /^---$/{c++; if(c==2){p=1; next}} p' "$(ls -td ~/.codex/plugins/cache/hoodie/hoodie/*/output-styles/natural-russian.md 2>/dev/null || echo ~/.dsh/hoodie/output-styles/natural-russian.md | head -n 1)" >> ~/.codex/AGENTS.md
  ```

**Real compiler eyes instead of guessing via grep.** hoodie pairs cleanly with official LSP plugins: `typescript-lsp`, `rust-analyzer-lsp`, `pyright-lsp`, and `jdtls-lsp`.

</details>

<details>
<summary><strong>Take it off</strong></summary>

<br>

```bash
# Claude Code
claude plugin uninstall hoodie

# Codex CLI
codex plugin remove hoodie@hoodie

# DeepSeek Harness (dsh)
rm -rf ~/.dsh/hoodie
```

Then delete the `# Default stance` block you appended to `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, or `~/.dsh/AGENTS.md`.

</details>

<details>
<summary><strong>What it costs,</strong> in detail</summary>

<br>

| | Measured |
|:---|:---|
| Room in Claude's context | about 430 tokens for the plugin and 1,580 for the attitude |
| Time per hook | 32 ms, and 25 of those are Node.js starting up |
| End-of-turn check | one short call to a small, fast model, $0.0016 to $0.0026 |

Measured on Linux with Node.js 26, Claude Opus 5.6, and Claude Haiku 5.5 doing the check.

</details>

---

| Read next | |
|:---|:---|
| [The anti-slop charter](PR_REVIEW.md) | Why most pull requests here should delete something |
| [Contributing](CONTRIBUTING.md) | How to send a change |
| [Changelog](CHANGELOG.md) | What shipped and when |
| [Security](SECURITY.md) | What the secret guard covers, and how to report a hole |

**Standing on shoulders.** hoodie distills ideas from `be-ambitious` by Felix Rieseberg, `robonuggets/gauntlet-loop`, `html-it`, `doctor-plus`, `Trystan-SA/product-engineer-skills`, `t3dotgg/tstack`, `snflkd/fluent-korean`, `DietrichGebert/ponytail`, Karpathy's `autoresearch`, Shopify's `pi-autoresearch` and `Roast`, Dex Horthy, Mitchell Hashimoto, Boris Cherny, and Trail of Bits.

<p align="center"><br>Made by <a href="https://github.com/AnnenkovLabs">AnnenkovLabs</a> · <a href="LICENSE">MIT</a></p>
