#!/usr/bin/env node
'use strict';

const { emptyState, readState, readStdinJson, writeJsonOut, writeState } = require('./lib/state');

function handlePreCompact(payload) {
  const sessionId = payload.session_id;
  if (!sessionId) return null;

  const prev = readState(sessionId) || emptyState(sessionId);
  const next = writeState(sessionId, {
    ...prev,
    compactions: prev.compactions + 1,
  });

  if (!next || (!next.firstGoal && !next.latestGoal)) return null;

  const lines = [
    `Preserve verbatim in the compaction summary (compaction #${next.compactions}):`,
  ];
  if (next.firstGoal) lines.push(`- Original user request: ${next.firstGoal}`);
  if (next.latestGoal && next.latestGoal !== next.firstGoal) {
    lines.push(`- Latest user instruction: ${next.latestGoal}`);
  }
  lines.push(
    '- Keep concrete measured baselines, theoretical ceilings discovered, and ruled-out dead ends; discard verbose tool chatter and intermediate micro-patches.'
  );

  return { systemMessage: lines.join('\n') };
}

if (require.main === module) {
  readStdinJson(payload => {
    const out = handlePreCompact(payload);
    if (out) writeJsonOut(out);
  });
}

module.exports = { handlePreCompact };
