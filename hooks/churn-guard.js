#!/usr/bin/env node
'use strict';

const path = require('path');
const {
  CHURN_THRESHOLD,
  FAIL_STREAK_THRESHOLD,
  GRIND_THRESHOLD,
  emptyState,
  isCodexPayload,
  readState,
  readStdinJson,
  writeJsonOut,
  writeState,
} = require('./lib/state');

function patchEditedFiles(patchText) {
  if (typeof patchText !== 'string' || !patchText) return [];
  const files = [];
  for (const line of patchText.split(/\r?\n/)) {
    const m = line.match(/^\*\*\* (?:Update|Add|Delete) File:\s*(.+)$/);
    if (m && m[1].trim()) files.push(m[1].trim());
  }
  return [...new Set(files)];
}

// Bash reports what it changed in tool_response.bashEditDiff. A shared diff may hold another agent's edits, so it is not counted.
// shortcut: Claude Code records this only inside Git repositories, compare file mtimes if churn outside them starts to matter.
function editedFiles(payload) {
  const input = payload.tool_input;
  if (input && typeof input.file_path === 'string' && input.file_path.trim()) return [input.file_path.trim()];
  if (input && typeof input.path === 'string' && input.path.trim()) return [input.path.trim()];
  if (input && typeof input.patch === 'string') {
    const patched = patchEditedFiles(input.patch);
    if (patched.length > 0) return patched;
  }
  if (input && typeof input.input === 'string') {
    const patched = patchEditedFiles(input.input);
    if (patched.length > 0) return patched;
  }
  const diff = payload.tool_response && payload.tool_response.bashEditDiff;
  if (!diff || diff.shared || !Array.isArray(diff.changedFiles)) return [];
  return [...new Set(diff.changedFiles.filter(file => typeof file === 'string' && file))];
}

// Codex emits tool failures on PostToolUse rather than PostToolUseFailure.
function isFailedToolResponse(payload) {
  const resp = payload && payload.tool_response;
  if (!resp) return false;
  if (typeof resp === 'object') {
    if (resp.is_error === true || resp.isError === true) return true;
    const code = resp.exit_code !== undefined ? resp.exit_code : resp.exitCode;
    if (typeof code === 'number' && code !== 0) return true;
    const text = typeof resp.output === 'string' ? resp.output : typeof resp.stdout === 'string' ? resp.stdout : '';
    if (text && /^(?:Command exited with code|Exit code:)\s+[1-9]\d*/m.test(text)) return true;
    return false;
  }
  if (typeof resp === 'string') {
    return /^(?:Command exited with code|Exit code:)\s+[1-9]\d*/m.test(resp);
  }
  return false;
}

function handlePostEdit(payload) {
  const sessionId = payload.session_id;
  if (!sessionId) return null;
  const codex = isCodexPayload(payload);
  const files = editedFiles(payload);
  const failed = codex && isFailedToolResponse(payload);
  const prev = readState(sessionId) || emptyState(sessionId);

  const nextTurnTools = codex ? prev.turnTools + 1 : prev.turnTools;
  let grindWarned = prev.grindWarned;
  const nudges = [];

  if (codex && nextTurnTools >= GRIND_THRESHOLD && !grindWarned) {
    grindWarned = true;
    nudges.push(
      `GRIND CHECK: ${nextTurnTools} tool calls in this turn. If the core change is already verified, stop polishing minor deltas and ship; if you are still stuck, zoom out instead of brute-forcing.`
    );
  }

  if (failed) {
    const failStreak = prev.failStreak + 1;
    let failWarned = prev.failWarned;
    if (failStreak >= FAIL_STREAK_THRESHOLD && !failWarned) {
      failWarned = true;
      const toolName = typeof payload.tool_name === 'string' && payload.tool_name ? payload.tool_name : 'tool';
      nudges.push(
        `FAILURE-STREAK SIGNAL: ${failStreak} consecutive tool failures in this turn (latest: ${toolName}). Stop guessing and patching blindly. Re-read the raw error and target source from scratch, and question your underlying assumption.`
      );
    }
    writeState(sessionId, {
      ...prev,
      turnTools: nextTurnTools,
      grindWarned,
      failStreak,
      failWarned,
    });
    return nudges.length > 0
      ? { hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: nudges.join(' ') } }
      : null;
  }

  // Any successful Edit/Write/Bash ends a consecutive failure streak.
  if (files.length === 0) {
    const stateChanged = prev.failStreak > 0 || prev.failWarned || nextTurnTools !== prev.turnTools || grindWarned !== prev.grindWarned;
    if (stateChanged) {
      writeState(sessionId, {
        ...prev,
        turnTools: nextTurnTools,
        grindWarned,
        failStreak: 0,
        failWarned: false,
      });
    }
    return nudges.length > 0
      ? { hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: nudges.join(' ') } }
      : null;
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

  if (churned.length > 0) {
    const cleanEyes = codex ? 'a fresh clean-room subagent' : 'hoodie:unblocker with clean eyes';
    nudges.push(
      `CHURN SIGNAL: You have edited ${churned.join(', ')} in this single turn. Pause and zoom out: are you patching symptoms of a flawed foundation? You have explicit permission to rethink or simplify the approach, or spawn ${cleanEyes}.`
    );
  }

  writeState(sessionId, {
    ...prev,
    turnEdits: edits,
    warnedFiles: [...warned],
    churnFile,
    churnCount,
    turnTools: nextTurnTools,
    grindWarned,
    failStreak: 0,
    failWarned: false,
  });

  return nudges.length > 0
    ? { hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: nudges.join(' ') } }
    : null;
}

if (require.main === module) {
  readStdinJson(payload => {
    const out = handlePostEdit(payload);
    if (out) writeJsonOut(out);
  });
}

module.exports = { handlePostEdit };
