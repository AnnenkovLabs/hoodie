// Native DeepSeek Harness (dsh 0.4+) Cordis plugin for hoodie.
// Pure Node.js stdlib (zero npm dependencies). Reuses shared secret-guard boundary checks.
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { checkPreWrite } = require('../hooks/secret-guard.js');

const CHURN_THRESHOLD = 6;
const FAIL_STREAK_THRESHOLD = 3;
const GRIND_THRESHOLD = 30;
const ACTION_CHECK_STEP = 5;

const WRITE_TOOLS = new Set(['write', 'edit', 'apply_patch', 'str_replace_editor', 'Write', 'Edit']);
const READ_OR_PROBE_TOOLS = new Set(['read', 'read_image', 'bash', 'skill', 'glob', 'grep', 'ls', 'search']);

export const name = 'hoodie';

function makeNotice(text, summary) {
  return Object.freeze({
    id: randomUUID(),
    role: 'user',
    content: Object.freeze([Object.freeze({ type: 'text', text })]),
    source: Object.freeze({
      kind: 'context',
      producer: 'hoodie',
      form: 'notice',
      summary: summary.length <= 120 ? summary : `${summary.slice(0, 119)}...`,
    }),
  });
}

function prependContexts(notices, existing) {
  return notices.length > 0 ? [...notices, ...(existing || [])] : existing;
}

function extractTargetFiles(toolName, args) {
  if (!args || typeof args !== 'object') return [];
  if (typeof args.file_path === 'string' && args.file_path.trim()) return [args.file_path.trim()];
  if (typeof args.path === 'string' && args.path.trim()) return [args.path.trim()];
  const patchText = typeof args.patch === 'string' ? args.patch : typeof args.input === 'string' ? args.input : '';
  if (patchText && (toolName === 'apply_patch' || patchText.includes('*** '))) {
    const out = [];
    for (const line of patchText.split(/\r?\n/)) {
      const m = line.match(/^\*\*\* (?:Update|Add|Delete) File:\s*(.+)$/);
      if (m && m[1].trim()) out.push(m[1].trim());
    }
    return [...new Set(out)];
  }
  return [];
}

function isWorkspaceWriteBash(args) {
  if (!args || typeof args.command !== 'string') return false;
  const cmd = args.command;
  // Detect direct shell writes to project files (excluding /tmp probes).
  return /(?:>|sed\s+-i|tee\s+|python3?\s+-c.*write_text|node\s+-e.*writeFile)/.test(cmd) && !/>\s*\/tmp\//.test(cmd);
}

function emptyTurnState() {
  return {
    steps: 0,
    toolCalls: 0,
    projectEdits: 0,
    actionWarned: false,
    grindWarned: false,
    failStreak: 0,
    failWarned: false,
    fileEdits: new Map(),
    warnedFiles: new Set(),
  };
}

export function apply(ctx, config = {}) {
  const churnThreshold = Number.isInteger(config.churnThreshold) && config.churnThreshold >= 2 ? config.churnThreshold : CHURN_THRESHOLD;
  const failThreshold = Number.isInteger(config.failStreakThreshold) && config.failStreakThreshold >= 2 ? config.failStreakThreshold : FAIL_STREAK_THRESHOLD;
  const grindThreshold = Number.isInteger(config.grindThreshold) && config.grindThreshold >= 5 ? config.grindThreshold : GRIND_THRESHOLD;
  const actionStep = Number.isInteger(config.actionCheckStep) && config.actionCheckStep >= 2 ? config.actionCheckStep : ACTION_CHECK_STEP;

  const states = new WeakMap();
  const getState = agent => {
    let st = states.get(agent);
    if (!st) {
      st = emptyTurnState();
      states.set(agent, st);
    }
    return st;
  };

  // 1. Pre-execute deterministic secret & credential file guard.
  ctx.on('tools/pre-execute', async (exec, next) => {
    if (exec && WRITE_TOOLS.has(exec.name)) {
      const reason = checkPreWrite({ tool_name: exec.name, tool_input: exec.arguments });
      if (reason) return { kind: 'deny', reason };
    }
    return next();
  });

  // 2. Step lifecycle: reset turn state on fresh user prompts, advance step counter.
  ctx.on('agent/pre-step', (payload, next) => {
    if (payload && payload.agent) {
      const msgs = Array.isArray(payload.messages) ? payload.messages : [];
      if (msgs.some(m => m && m.source && m.source.kind === 'user')) {
        states.set(payload.agent, emptyTurnState());
      }
      const st = getState(payload.agent);
      st.steps += 1;
    }
    return next();
  });

  // 3. Post-execute: analysis-paralysis breaker, edit-churn breaker, 3-strike failure breaker, grind-cap.
  ctx.on('tools/post-execute', async (exec, result, next) => {
    const downstream = await next();
    if (!exec || !exec.agent || exec.parent !== undefined) return downstream;

    const st = getState(exec.agent);
    st.toolCalls += 1;
    const notices = [];

    // Failure streak tracking
    if (result && result.isError) {
      st.failStreak += 1;
      if (st.failStreak >= failThreshold && !st.failWarned) {
        st.failWarned = true;
        notices.push(
          makeNotice(
            `FAILURE-STREAK SIGNAL: ${st.failStreak} consecutive tool failures in this turn (latest: ${exec.name}). Stop guessing and patching blindly. Re-read the raw error and target source from scratch, and question your underlying assumption.`,
            `failure streak x${st.failStreak}`
          )
        );
      }
    } else {
      st.failStreak = 0;
      st.failWarned = false;
    }

    // Track workspace edits + per-file churn
    const isWriteTool = WRITE_TOOLS.has(exec.name);
    if (isWriteTool) {
      const files = extractTargetFiles(exec.name, exec.arguments);
      const workspaceFiles = files.filter(f => !f.startsWith('/tmp/'));
      if (workspaceFiles.length > 0) st.projectEdits += workspaceFiles.length;
      const churned = [];
      for (const filePath of workspaceFiles) {
        const count = (st.fileEdits.get(filePath) || 0) + 1;
        st.fileEdits.set(filePath, count);
        if (count >= churnThreshold && !st.warnedFiles.has(filePath)) {
          st.warnedFiles.add(filePath);
          churned.push(`${path.basename(filePath)} ${count} times`);
        }
      }
      if (churned.length > 0) {
        notices.push(
          makeNotice(
            `CHURN SIGNAL: You have edited ${churned.join(', ')} in this single turn. Pause and zoom out: are you patching symptoms of a flawed foundation? You have explicit permission to simplify or rewrite the approach cleanly.`,
            `edit churn: ${churned[0]}`
          )
        );
      }
    } else if (exec.name === 'bash' && isWorkspaceWriteBash(exec.arguments)) {
      st.projectEdits += 1;
    }

    // Analysis-paralysis breaker (DeepSeek V4.1 Flash rumination killer):
    // Fires at most once if >= actionStep steps passed with zero project edits while still reading/probing.
    if (
      st.steps >= actionStep &&
      st.projectEdits === 0 &&
      !st.actionWarned &&
      READ_OR_PROBE_TOOLS.has(exec.name)
    ) {
      st.actionWarned = true;
      notices.push(
        makeNotice(
          `ACTION CHECK: You are on step ${st.steps} (${st.toolCalls} tool calls) with zero edits to target project files yet. Stop ruminating in prose or running throwaway probes - write your cleanest working v1 directly to the target project files now, then verify live.`,
          `action check at step ${st.steps}`
        )
      );
    }

    // Grind-cap: fires at most once per turn when tool calls pile up.
    if (st.toolCalls >= grindThreshold && !st.grindWarned) {
      st.grindWarned = true;
      notices.push(
        makeNotice(
          `GRIND CHECK: ${st.toolCalls} tool calls in this turn. If the core change is already verified, stop polishing minor deltas and ship; if you are still stuck, zoom out instead of brute-forcing.`,
          `grind check at ${st.toolCalls} calls`
        )
      );
    }

    if (notices.length === 0) return downstream;
    return {
      ...downstream,
      additionalContexts: prependContexts(notices, downstream.additionalContexts),
    };
  });
}
