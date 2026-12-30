<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/hero-light.svg">
  <img src="assets/readme/hero-dark.svg" alt="The word hoodie with a real hood pulled over its two o letters, which glow like eyes. Two orange drawstrings hang below." width="840">
</picture>

<p>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-1.0.0-E4622A?style=flat-square" alt="Version 1.0.0"></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/made%20for-Claude%20Code-2B2F36?style=flat-square" alt="Made for Claude Code"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2B2F36?style=flat-square" alt="MIT License"></a>
</p>

<h3>Claude works like someone is grading it. Put the hoodie on.</h3>

<p>We don't need smarter models anymore. We need better harnesses. <strong>hoodie</strong> strips away Claude's timid, exam-taking attitude so it believes 10x leaps are doable, works like an owner, and feels that way straight from the weights - with zero slash commands.</p>

</div>

```bash
claude plugin install hoodie --marketplace AnnenkovLabs/hoodie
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
    <td width="33%"><a href="#two-reflexes-holding-claude-back"><strong>Two reflexes killed</strong></a><br>Why Opus plays it too safe by default</td>
    <td width="33%"><a href="#the-owner-rules"><strong>The owner rules</strong></a><br>Self-belief, bold sweeps, zero AI slop</td>
    <td width="33%"><a href="#the-right-playbook-opens-by-itself"><strong>Five playbooks</strong></a><br>Zero commands; they load when needed</td>
  </tr>
  <tr>
    <td><a href="#two-pairs-of-fresh-eyes"><strong>Fresh eyes</strong></a><br>Clean-room judge and deadlock breaker</td>
    <td><a href="#quiet-safety-net-underneath"><strong>Quiet safety net</strong></a><br>Silent memory, loop, and secret guards</td>
    <td><a href="#quick-start"><strong>Quick start</strong></a><br>Two commands, then talk as usual</td>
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

Most harnesses try to fix this by bolting on 25 slash commands, Agile roleplay (`PM -> Analyst -> QA`), and 15 KB prompt rubrics - which only **feed the Examinee reflex** and turn Claude into a checklist robot. **hoodie does the opposite:** it names both reflexes bluntly, gives Claude an owner's mindset, and stays invisible so it feels like the model was trained this way from the weights.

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
- **Breaks blind loops once:** nudges Claude once on the 6th edit to the same file in one turn (including Git-tracked `Bash` script edits) or the 3rd consecutive tool failure, giving explicit permission to rethink instead of guessing.
- **Keeps secrets and stops honest:** blocks direct writes to live `.env*`, SSH keys, and hardcoded live provider tokens (`.env.example` still works); pushes back once if Claude stops halfway or if a `builder` subagent edits files without running a check, while instantly approving turns waiting on background tasks.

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

**1. Install the plugin.** Brings the five adaptive playbooks, the clean-room skeptic and unblocker, and the silent safety net.

```bash
claude plugin install hoodie --marketplace AnnenkovLabs/hoodie
```

**2. Add the attitude (the main event).** This is what overrides the Examinee and Paperwork reflexes and turns on automatic playbook routing. It appends cleanly to your existing `CLAUDE.md` without overwriting anything:

```bash
printf '\n' | cat - ~/.claude/plugins/marketplaces/hoodie/templates/CLAUDE.md >> ~/.claude/CLAUDE.md
```

Start a new session and talk to Claude the way you always do.

<details>
<summary><strong>Extras:</strong> a disciplined slice builder, a Russian and Ukrainian voice, real compiler eyes</summary>

<br>

**A tight slice helper (`builder`).** Takes one small parallel or mechanical slice without turning into a multi-compaction marathon, and verifies before handing back:

```bash
mkdir -p ~/.claude/agents && cp ~/.claude/plugins/marketplaces/hoodie/templates/builder.md ~/.claude/agents/builder.md
```

**Warm, natural Russian and Ukrainian.** Add this to `~/.claude/settings.json`:

```json
{ "outputStyle": "hoodie:natural-russian" }
```

**Real compiler eyes instead of guessing via grep.** hoodie pairs cleanly with official LSP plugins: `typescript-lsp`, `rust-analyzer-lsp`, `pyright-lsp`, and `jdtls-lsp`.

</details>

<details>
<summary><strong>Take it off</strong></summary>

<br>

```bash
claude plugin uninstall hoodie
```

Then delete the part of `~/.claude/CLAUDE.md` from `# Default stance` down to the line that starts with `**MANDATORY:`.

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
