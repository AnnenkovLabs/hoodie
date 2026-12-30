#!/usr/bin/env node
'use strict';

const path = require('path');
const {
  CHURN_THRESHOLD,
  emptyState,
  readState,
  readStdinJson,
  writeJsonOut,
  writeState,
} = require('./lib/state');

// Bash reports what it changed in tool_response.bashEditDiff. A shared diff may hold another agent's edits, so it is not counted.
// shortcut: Claude Code records this only inside Git repositories, compare file mtimes if churn outside them starts to matter.
function editedFiles(payload) {
  const input = payload.tool_input;
  if (input && typeof input.file_path === 'string' && input.file_path.trim()) return [input.file_path.trim()];
  const diff = payload.tool_response && payload.tool_response.bashEditDiff;
  if (!diff || diff.shared || !Array.isArray(diff.changedFiles)) return [];
  return [...new Set(diff.changedFiles.filter(file => typeof file === 'string' && file))];
}

function handlePostEdit(payload) {
  const sessionId = payload.session_id;
  if (!sessionId) return null;
  const files = editedFiles(payload);
  const prev = readState(sessionId) || emptyState(sessionId);

  // Any successful Edit/Write/Bash ends a consecutive failure streak.
  if (files.length === 0) {
    if (prev.failStreak > 0 || prev.failWarned) {
      writeState(sessionId, { ...prev, failStreak: 0, failWarned: false });
    }
    return null;
  }

  const edits = { ...prev.turnEdits };
  const warned = new Set(prev.warnedFiles);
  let churnFile = prev.churnFile;
  let churnCount = prev.churnCount;
  const churned = [];
  for (const filePath of files) {
    const count = (edits[filePath] || 0) + 1;
    edits[filePath] = count;
    if (count >= churnCount) {
      churnFile = path.basename(filePath);
      churnCount = count;
    }
    if (count >= CHURN_THRESHOLD && !warned.has(filePath)) {
      warned.add(filePath);
      churned.push(`${path.basename(filePath)} ${count} times`);
    }
  }

  let nudge = null;
  if (churned.length > 0) {
    nudge = {
      hookSpecificOutput: {
        hookEventName: 'PostToolUse',
        additionalContext: [
          `CHURN SIGNAL: You have edited ${churned.join(', ')} in this single turn.`,
          'Pause and zoom out: are you patching symptoms of a flawed foundation? You have explicit permission to rethink or simplify the approach, or spawn hoodie:unblocker with clean eyes.',
        ].join(' '),
      },
    };
  }

  writeState(sessionId, {
    ...prev,
    turnEdits: edits,
    warnedFiles: [...warned],
    churnFile,
    churnCount,
    failStreak: 0,
    failWarned: false,
  });

  return nudge;
}

if (require.main === module) {
  readStdinJson(payload => {
    const out = handlePostEdit(payload);
    if (out) writeJsonOut(out);
  });
}

module.exports = { handlePostEdit };
