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

<p>A Claude Code plugin that points Claude at the person who'll use the result, then stays out of sight until a session goes sideways.</p>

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

Rewinding the match is the reason to update, so it belongs in the headline. The load-test worry belongs to you, so it stays in the chat.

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

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/care-label-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/care-label-light.svg">
  <img src="assets/readme/care-label-dark.svg" alt="A garment care label with laundry symbols: 0 commands to learn, 0 npm packages, 2k tokens per session, 32 ms per hook, $0.002 per end-of-turn check. Keeps your request, in your words, through every compaction. Tugs Claude's sleeve on the sixth edit of the same file. Refuses edits to .env files and SSH keys, and hardcoded live tokens. Returns half-finished work, once, before it reaches you." width="840">
</picture>

<table>
  <tr>
    <td width="33%"><a href="#one-question-before-every-move"><strong>One question</strong></a><br>What changes in how Claude works</td>
    <td width="33%"><a href="#the-right-playbook-opens-by-itself"><strong>Five playbooks</strong></a><br>They open when the task needs them</td>
    <td width="33%"><a href="#two-pairs-of-fresh-eyes"><strong>Fresh eyes</strong></a><br>A tough judge and a way out of a rut</td>
  </tr>
  <tr>
    <td><a href="#it-remembers-what-you-asked-for"><strong>Memory</strong></a><br>Your request outlives the long chat</td>
    <td><a href="#it-notices-when-claude-goes-in-circles"><strong>Sleeve tugs</strong></a><br>One nudge when work starts looping</td>
    <td><a href="#quick-start"><strong>Quick start</strong></a><br>Two commands, then talk as usual</td>
  </tr>
</table>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/cord-attitude-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/cord-attitude-light.svg">
  <img src="assets/readme/cord-attitude-dark.svg" alt="The attitude" width="840">
</picture>

## One question before every move

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/back-print-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/back-print-light.svg">
  <img align="right" src="assets/readme/back-print-dark.svg" alt="The back of a hoodie with a printed question: would it feel great or embarrassing?" width="36%">
</picture>

A great coder still writes differently in an exam. Caveats go in for cover. Something shiny goes in because it looks finished. The bold idea stays out, because bold ideas can lose points.

hoodie takes the examiner out of the room. Before every move Claude asks itself what you'd ask: **if I opened this as a real user, would it feel great or embarrassing?**

- **The best part goes first.** Public copy leads with what people came for. Doubts and open questions come to you.
- **"Can't get any faster" needs proof.** Claude measures where you are and where the limit is before it calls something done.
- **You get something to click early.** One slice that works end to end, then the next, instead of ten half-built layers.
- **No rules you didn't ask for.** No surprise cooldowns, ranks, or locked buttons.
- **One broken thing is a clue.** Claude goes looking for its siblings and fixes the cause.

<br clear="all">

## The right playbook opens by itself

Nobody remembers twenty commands, so there are none. Say what you want, and Claude picks up the craft that fits.

| You say | Claude picks up | And then |
|:---|:---|:---|
| *"This page is slow, make it fly"* | **Autoresearch** | Measures first, tries different ideas, keeps what wins, and undoes everything else |
| *"Signup feels clunky"* | **UX craft** | Counts every click, field, and wait on the real path, then removes them |
| *"Help me choose between these three"* | **HTML artifact** | Builds a page you can poke at, with a button that copies your picks back to Claude |
| *"What's the deal with this old branch?"* | **Branch ops** | Says drop it or finish it, in about 15 seconds of reading |
| *"My CLAUDE.md is a mess"* | **Context audit** | Shows which rules no longer earn their place, and edits nothing until you agree |

## Two pairs of fresh eyes

After three hours in the same code, nobody sees it clearly. Claude can call in a helper that hasn't read the chat or your house rules.

- **The skeptic** judges finished work. It opens the real files, skips the author's summary, and compares the result with a real rival when there is one. The answer is win or lose, never "8 out of 10".
- **The unblocker** arrives when work is stuck. It looks for the one wrong assumption everything else is standing on, then comes back with a single next move.

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/cord-tangle-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/cord-tangle-light.svg">
  <img src="assets/readme/cord-tangle-dark.svg" alt="When a session goes sideways" width="840">
</picture>

## It remembers what you asked for

When a chat gets long, Claude Code squeezes it into a summary to free up room. Then it squeezes the summary. A few rounds later, *"keep the old cart links alive"* is gone, and so are the links.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/memory-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/memory-light.svg">
  <img src="assets/readme/memory-dark.svg" alt="You, this morning: 'Make checkout work offline. Keep the old cart links alive.' The chat gets compacted. Claude, hours later, still has the same two sentences. A drawstring runs through all three." width="840">
</picture>

hoodie ties a string to it. Your first request and your latest one come back after every squeeze **in your own words**, up to 800 characters each.

By the third squeeze, hoodie suggests writing a short handoff note and starting fresh. For the next three days, any new session in that folder is told the note is waiting.

## It notices when Claude goes in circles

Six edits to one file in a single turn usually means the idea is wrong and the seventh edit won't save it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/sleeve-tug-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/sleeve-tug-light.svg">
  <img src="assets/readme/sleeve-tug-dark.svg" alt="What you see: a quiet line above the prompt, '6x edits on checkout.ts'. What Claude hears: 'You have edited checkout.ts 6 times in this single turn. Pause and zoom out: are you patching symptoms of a flawed foundation? You have explicit permission to rethink...'" width="840">
</picture>

You see one quiet line. Claude gets one tug on the sleeve and permission to throw the approach away.

| When this happens | hoodie does this |
|:---|:---|
| The same file is edited a sixth time in one turn | Asks Claude to question the approach |
| Three things fail in a row | Sends it back to the raw error instead of another guess |
| Claude stops halfway to ask *"should I continue?"* | Sends it back to finish |
| Claude is about to edit `.env` or an SSH key, or paste a live token into code | Blocks the edit. `.env.example` still works |

Every nudge is limited, so hoodie can't trap Claude in a loop of its own.

## Everything else you expect (yes, it's built in)

<table>
  <tr>
    <td width="25%">✓ Any language, any stack</td>
    <td width="25%">✓ Nothing to configure</td>
    <td width="25%">✓ Silent when all is well</td>
    <td width="25%">✓ Pure Node.js, no packages</td>
  </tr>
  <tr>
    <td width="25%">✓ Helpers run on your model</td>
    <td width="25%">✓ <code>/clear</code> really clears</td>
    <td width="25%">✓ Old session notes tidy themselves</td>
    <td width="25%">✓ Notes stay in your Claude folder</td>
  </tr>
</table>

**And if hoodie itself trips, your session keeps going.** A damaged note counts as empty, and a hook that gets nonsense steps aside.

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/cord-bow-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/cord-bow-light.svg">
  <img src="assets/readme/cord-bow-dark.svg" alt="Put it on" width="840">
</picture>

## Quick start

**1. Install the plugin.** This brings the memory, the sleeve tugs, the playbooks, and the fresh eyes.

```bash
claude plugin install hoodie --marketplace AnnenkovLabs/hoodie
```

**2. Add the attitude.** The release notes on the right were written with this in place. It goes at the end of your own `CLAUDE.md`, and everything already there stays.

```bash
printf '\n' | cat - ~/.claude/plugins/marketplaces/hoodie/templates/CLAUDE.md >> ~/.claude/CLAUDE.md
```

Start a new session and talk to Claude the way you always do.

<details>
<summary><strong>Extras:</strong> a disciplined helper, a Russian and Ukrainian voice, sharper code sense</summary>

<br>

**A helper that checks its own work.** `builder` takes one small slice of a big job. If it edits files and tries to leave without running a check, hoodie sends it back.

```bash
mkdir -p ~/.claude/agents && cp ~/.claude/plugins/marketplaces/hoodie/templates/builder.md ~/.claude/agents/hoodie-builder.md
```

**Warm, natural Russian and Ukrainian.** Add this to `~/.claude/settings.json`:

```json
{ "outputStyle": "hoodie:natural-russian" }
```

**Real errors instead of guesses.** hoodie works well next to the official language plugins: `typescript-lsp`, `rust-analyzer-lsp`, `pyright-lsp`, and `jdtls-lsp`.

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
| [Changelog](CHANGELOG.md) | What shipped and when |
| [Contributing](CONTRIBUTING.md) | How to send a change |
| [The anti-slop charter](PR_REVIEW.md) | Why most pull requests here should delete something |
| [Security](SECURITY.md) | What the secret guard covers, and how to report a hole |

**Standing on shoulders.** hoodie borrows its best ideas from `be-ambitious` by Felix Rieseberg, `robonuggets/gauntlet-loop`, `html-it`, `doctor-plus`, `Trystan-SA/product-engineer-skills`, `t3dotgg/tstack`, `snflkd/fluent-korean`, `DietrichGebert/ponytail`, Karpathy's `autoresearch`, Shopify's `pi-autoresearch` and `Roast`, Dex Horthy, Mitchell Hashimoto, Boris Cherny, and Trail of Bits.

<p align="center"><br>Made by <a href="https://github.com/AnnenkovLabs">AnnenkovLabs</a> · <a href="LICENSE">MIT</a></p>
