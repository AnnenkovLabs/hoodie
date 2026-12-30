#!/usr/bin/env node
'use strict';

const {
  FAIL_STREAK_THRESHOLD,
  emptyState,
  readState,
  readStdinJson,
  writeJsonOut,
  writeState,
} = require('./lib/state');

function handleToolFailure(payload) {
  const sessionId = payload.session_id;
  if (!sessionId) return null;

  const prev = readState(sessionId) || emptyState(sessionId);
  const failStreak = prev.failStreak + 1;
  let failWarned = prev.failWarned;
  let nudge = null;

  if (failStreak >= FAIL_STREAK_THRESHOLD && !failWarned) {
    failWarned = true;
    const toolName = typeof payload.tool_name === 'string' && payload.tool_name ? payload.tool_name : 'tool';
    nudge = {
      hookSpecificOutput: {
        hookEventName: 'PostToolUseFailure',
        additionalContext: [
          `FAILURE-STREAK SIGNAL: ${failStreak} consecutive tool failures in this turn (latest: ${toolName}).`,
          'Stop guessing and patching blindly. Re-read the raw error and target source from scratch, question your underlying assumption, or spawn hoodie:unblocker with clean eyes.',
        ].join(' '),
      },
    };
  }

  writeState(sessionId, {
    ...prev,
    failStreak,
    failWarned,
  });

  return nudge;
}

if (require.main === module) {
  readStdinJson(payload => {
    const out = handleToolFailure(payload);
    if (out) writeJsonOut(out);
  });
}

module.exports = { handleToolFailure };
