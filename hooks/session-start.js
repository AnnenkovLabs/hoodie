#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const {
  emptyState,
  pruneStaleStates,
  readState,
  readStdinJson,
  writeJsonOut,
  writeState,
} = require('./lib/state');

const HANDOFF_MAX_AGE_MS = 72 * 60 * 60 * 1000;

function checkWorkspaceHandoff(cwd) {
  if (typeof cwd !== 'string' || !cwd.trim()) return '';
  const handoffPath = path.join(cwd, '.claude', 'handoff.md');
  try {
    const st = fs.statSync(handoffPath);
    if (!st.isFile() || st.size === 0) return '';
    const ageMs = Date.now() - st.mtimeMs;
    if (ageMs < 0 || ageMs > HANDOFF_MAX_AGE_MS) return '';
    const hrs = Math.max(1, Math.round(ageMs / (60 * 60 * 1000)));
    return `HANDOFF PRESENT: .claude/handoff.md exists in this workspace (updated ~${hrs}h ago). Read it if continuing that work, and delete or archive it once superseded.`;
  } catch {
    return '';
  }
}

function buildCompactAnchor(state) {
  if (!state) return '';
  const lines = [];
  if (state.firstGoal || state.latestGoal) {
    lines.push(`SESSION RE-ANCHOR AFTER COMPACTION #${Math.max(1, state.compactions)}:`);
    if (state.firstGoal) lines.push(`- Original user request: ${state.firstGoal}`);
    if (state.latestGoal && state.latestGoal !== state.firstGoal) {
      lines.push(`- Latest user instruction: ${state.latestGoal}`);
    }
  }
  if (state.compactions >= 3) {
    lines.push(
      `DUMB-ZONE RISK (${state.compactions} compactions): context rot compounds sharply here. At the next natural milestone, write a tight baton handoff file to .claude/handoff.md (goal, verified working state, ruled-out dead ends, exact next step) and suggest continuing in a fresh session instead of grinding further in a bloated window. Or spawn hoodie:unblocker with clean eyes.`
    );
  } else if (state.compactions === 2) {
    lines.push(
      `This session has compacted ${state.compactions} times. Watch for sunk-cost tunnel vision: avoid endless patching of an earlier approach. If gains are small or fixes keep breaking edge cases, zoom out or spawn hoodie:unblocker with clean eyes.`
    );
  }
  return lines.join('\n');
}

readStdinJson(payload => {
  const source = typeof payload.source === 'string' ? payload.source : 'startup';
  const sessionId = payload.session_id;

  if (source === 'startup') {
    pruneStaleStates();
    const handoffHint = checkWorkspaceHandoff(payload.cwd);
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
    const ctx = buildCompactAnchor(readState(sessionId));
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
