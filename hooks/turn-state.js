#!/usr/bin/env node
'use strict';

const { emptyState, readState, readStdinJson, writeState } = require('./lib/state');

const SYNTHETIC_PREFIXES = [
  '<task-notification>',
  '<system-reminder>',
  '<environment_context>',
  '# AGENTS.md instructions for',
  'Another Claude session sent a message:',
  'Goal check-in:',
  'Stop hook feedback:',
  'This session is being continued',
];

function isSyntheticInput(text) {
  return SYNTHETIC_PREFIXES.some(prefix => text.startsWith(prefix));
}

function handleTurnStart(payload) {
  const sessionId = payload.session_id;
  if (!sessionId) return;
  const raw = String(payload.prompt || payload.user_prompt || '').trim();
  // Synthetic harness notifications (background tasks, subagent hand-backs, hooks) must never overwrite the user's goal or reset mid-turn churn counters.
  if (raw.length > 0 && isSyntheticInput(raw)) return;
  const prev = readState(sessionId) || emptyState(sessionId);

  // Ignore bare slash commands when capturing the user's real goal.
  const isRealPrompt = raw.length > 0 && !raw.startsWith('/');
  const firstGoal = prev.firstGoal || (isRealPrompt ? raw : '');
  const latestGoal = isRealPrompt ? raw : prev.latestGoal;

  writeState(sessionId, {
    ...prev,
    firstGoal,
    latestGoal,
    turnEdits: {},
    warnedFiles: [],
    churnFile: '',
    churnCount: 0,
    turnTools: 0,
    grindWarned: false,
    failStreak: 0,
    failWarned: false,
  });
}

if (require.main === module) {
  readStdinJson(payload => {
    handleTurnStart(payload);
  });
}

module.exports = { handleTurnStart };
