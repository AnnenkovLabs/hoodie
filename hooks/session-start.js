#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const {
  emptyState,
  isCodexPayload,
  pruneStaleStates,
  readState,
  readStdinJson,
  writeJsonOut,
  writeState,
} = require('./lib/state');

const HANDOFF_MAX_AGE_MS = 72 * 60 * 60 * 1000;

function checkWorkspaceHandoff(cwd, codex) {
  if (typeof cwd !== 'string' || !cwd.trim()) return '';
  const candidates = codex
    ? [path.join('.codex', 'handoff.md'), path.join('.claude', 'handoff.md')]
    : [path.join('.claude', 'handoff.md'), path.join('.codex', 'handoff.md')];
  for (const rel of candidates) {
    const handoffPath = path.join(cwd, rel);
    try {
      const st = fs.statSync(handoffPath);
      if (!st.isFile() || st.size === 0) continue;
      const ageMs = Date.now() - st.mtimeMs;
      if (ageMs < 0 || ageMs > HANDOFF_MAX_AGE_MS) continue;
      const hrs = Math.max(1, Math.round(ageMs / (60 * 60 * 1000)));
      const display = rel.replace(/\\/g, '/');
      return `HANDOFF PRESENT: ${display} exists in this workspace (updated ~${hrs}h ago). Read it if continuing that work, and delete or archive it once superseded.`;
    } catch {}
  }
  return '';
}

function buildCompactAnchor(state, codex) {
  if (!state) return '';
  const lines = [];
  if (state.firstGoal || state.latestGoal) {
    lines.push(`SESSION RE-ANCHOR AFTER COMPACTION #${Math.max(1, state.compactions)}:`);
    if (state.firstGoal) lines.push(`- Original user request: ${state.firstGoal}`);
    if (state.latestGoal && state.latestGoal !== state.firstGoal) {
      lines.push(`- Latest user instruction: ${state.latestGoal}`);
    }
  }
  const handoffFile = codex ? '.codex/handoff.md' : '.claude/handoff.md';
  const cleanEyes = codex ? 'a fresh clean-room subagent' : 'hoodie:unblocker with clean eyes';
  if (state.compactions >= 3) {
    lines.push(
      `DUMB-ZONE RISK (${state.compactions} compactions): context rot compounds sharply here. At the next natural milestone, write a tight baton handoff file to ${handoffFile} (goal, verified working state, ruled-out dead ends, exact next step) and suggest continuing in a fresh session instead of grinding further in a bloated window. Or spawn ${cleanEyes}.`
    );
  } else if (state.compactions === 2) {
    lines.push(
      `This session has compacted ${state.compactions} times. Watch for sunk-cost tunnel vision: avoid endless patching of an earlier approach. If gains are small or fixes keep breaking edge cases, zoom out or spawn ${cleanEyes}.`
    );
  }
  return lines.join('\n');
}

readStdinJson(payload => {
  const source = typeof payload.source === 'string' ? payload.source : 'startup';
  const sessionId = payload.session_id;
  const codex = isCodexPayload(payload);

  if (source === 'startup') {
    pruneStaleStates();
    const handoffHint = checkWorkspaceHandoff(payload.cwd, codex);
    if (handoffHint) {
      writeJsonOut({
        hookSpecificOutput: {
          hookEventName: 'SessionStart',
          additionalContext: handoffHint,
        },
      });
    }
    return;
  }

  if (source === 'clear' && sessionId) {
    writeState(sessionId, emptyState(sessionId));
    return;
  }

  if (source === 'compact' && sessionId) {
    const ctx = buildCompactAnchor(readState(sessionId), codex);
    if (ctx) {
      writeJsonOut({
        hookSpecificOutput: {
          hookEventName: 'SessionStart',
          additionalContext: ctx,
        },
      });
    }
  }
});
