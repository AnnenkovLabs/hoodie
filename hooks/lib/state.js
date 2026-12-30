#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const STALE_MS = 7 * 24 * 60 * 60 * 1000;
const CHURN_THRESHOLD = 6;
const FAIL_STREAK_THRESHOLD = 3;
const GRIND_THRESHOLD = 35;
const MAX_GOAL_CHARS = 800;

function getClaudeDir() {
  return process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
}

function getStateDir() {
  if (process.env.CLAUDE_CONFIG_DIR) return path.join(process.env.CLAUDE_CONFIG_DIR, 'hoodie-sessions');
  if (process.env.CODEX_HOME) return path.join(process.env.CODEX_HOME, 'hoodie-sessions');
  return path.join(getClaudeDir(), 'hoodie-sessions');
}

function isCodexPayload(payload) {
  if (payload && typeof payload.model === 'string' && /^(?:gpt-|o[134])/i.test(payload.model.trim())) {
    return true;
  }
  return Boolean(process.env.CODEX_HOME && !process.env.CLAUDE_CONFIG_DIR);
}

function safeSessionId(sessionId) {
  if (typeof sessionId !== 'string') return null;
  const trimmed = sessionId.trim();
  if (!trimmed || trimmed.length > 128) return null;
  if (!/^[A-Za-z0-9._-]+$/.test(trimmed)) return null;
  if (trimmed === '.' || trimmed === '..' || trimmed.includes('..')) return null;
  return trimmed;
}

function statePathFor(sessionId) {
  const safe = safeSessionId(sessionId);
  if (!safe) return null;
  return path.join(getStateDir(), `${safe}.json`);
}

function emptyState(sessionId) {
  return {
    sessionId: safeSessionId(sessionId) || '',
    firstGoal: '',
    latestGoal: '',
    compactions: 0,
    turnEdits: {},
    warnedFiles: [],
    churnFile: '',
    churnCount: 0,
    turnTools: 0,
    grindWarned: false,
    failStreak: 0,
    failWarned: false,
    updatedAt: Date.now(),
  };
}

function normalizeCounts(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof k === 'string' && Number.isInteger(v) && v >= 0) out[k] = v;
  }
  return out;
}

function readState(sessionId) {
  const file = statePathFor(sessionId);
  if (!file) return null;
  try {
    const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return {
      sessionId: safeSessionId(parsed.sessionId) || safeSessionId(sessionId),
      firstGoal: typeof parsed.firstGoal === 'string' ? parsed.firstGoal.slice(0, MAX_GOAL_CHARS) : '',
      latestGoal: typeof parsed.latestGoal === 'string' ? parsed.latestGoal.slice(0, MAX_GOAL_CHARS) : '',
      compactions: Number.isInteger(parsed.compactions) && parsed.compactions >= 0 ? parsed.compactions : 0,
      turnEdits: normalizeCounts(parsed.turnEdits),
      warnedFiles: Array.isArray(parsed.warnedFiles)
        ? parsed.warnedFiles.filter(x => typeof x === 'string').slice(0, 64)
        : [],
      churnFile: typeof parsed.churnFile === 'string' ? parsed.churnFile : '',
      churnCount: Number.isInteger(parsed.churnCount) && parsed.churnCount >= 0 ? parsed.churnCount : 0,
      turnTools: Number.isInteger(parsed.turnTools) && parsed.turnTools >= 0 ? parsed.turnTools : 0,
      grindWarned: parsed.grindWarned === true,
      failStreak: Number.isInteger(parsed.failStreak) && parsed.failStreak >= 0 ? parsed.failStreak : 0,
      failWarned: parsed.failWarned === true,
      updatedAt: Number.isFinite(parsed.updatedAt) ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

function writeState(sessionId, state) {
  const file = statePathFor(sessionId);
  if (!file) return null;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const normalized = {
    sessionId: safeSessionId(sessionId),
    firstGoal: typeof state.firstGoal === 'string' ? state.firstGoal.slice(0, MAX_GOAL_CHARS) : '',
    latestGoal: typeof state.latestGoal === 'string' ? state.latestGoal.slice(0, MAX_GOAL_CHARS) : '',
    compactions: Number.isInteger(state.compactions) && state.compactions >= 0 ? state.compactions : 0,
    turnEdits: normalizeCounts(state.turnEdits),
    warnedFiles: Array.isArray(state.warnedFiles)
      ? state.warnedFiles.filter(x => typeof x === 'string').slice(0, 64)
      : [],
    churnFile: typeof state.churnFile === 'string' ? state.churnFile : '',
    churnCount: Number.isInteger(state.churnCount) && state.churnCount >= 0 ? state.churnCount : 0,
    turnTools: Number.isInteger(state.turnTools) && state.turnTools >= 0 ? state.turnTools : 0,
    grindWarned: state.grindWarned === true,
    failStreak: Number.isInteger(state.failStreak) && state.failStreak >= 0 ? state.failStreak : 0,
    failWarned: state.failWarned === true,
    updatedAt: Date.now(),
  };
  const tmp = `${file}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  const fd = fs.openSync(tmp, 'wx', 0o600);
  try {
    try {
      fs.writeFileSync(fd, JSON.stringify(normalized, null, 2), 'utf8');
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(tmp, file);
  } catch (err) {
    try {
      fs.unlinkSync(tmp);
    } catch {}
    throw err;
  }
  return normalized;
}

function pruneStaleStates(now = Date.now()) {
  const dir = getStateDir();
  try {
    for (const name of fs.readdirSync(dir)) {
      if (!name.endsWith('.json')) continue;
      const full = path.join(dir, name);
      try {
        if (now - fs.statSync(full).mtimeMs > STALE_MS) fs.unlinkSync(full);
      } catch {}
    }
  } catch {}
}

function readStdinJson(onDone) {
  let buf = '';
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    let payload = {};
    try {
      const cleaned = buf.replace(/^\uFEFF/, '').trim();
      if (cleaned) payload = JSON.parse(cleaned);
    } catch {
      payload = {};
    }
    try {
      onDone(payload);
    } catch {}
    process.exit(0);
  };
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    buf += chunk;
  });
  process.stdin.on('end', finish);
  process.stdin.on('error', finish);
  setTimeout(finish, 1000);
}

function writeJsonOut(obj) {
  fs.writeSync(1, JSON.stringify(obj));
}

module.exports = {
  CHURN_THRESHOLD,
  FAIL_STREAK_THRESHOLD,
  GRIND_THRESHOLD,
  MAX_GOAL_CHARS,
  emptyState,
  getClaudeDir,
  getStateDir,
  isCodexPayload,
  pruneStaleStates,
  readState,
  readStdinJson,
  safeSessionId,
  statePathFor,
  writeJsonOut,
  writeState,
};
