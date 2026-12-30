#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const HOOKS_DIR = path.join(__dirname, '..', 'hooks');
const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'hoodie-native-test-'));
const env = { ...process.env, CLAUDE_CONFIG_DIR: tmpHome };

function runHook(script, payload) {
  const out = execFileSync(process.execPath, [path.join(HOOKS_DIR, script)], {
    input: JSON.stringify(payload),
    env,
    encoding: 'utf8',
    timeout: 5000,
  });
  return out.trim() ? JSON.parse(out) : null;
}

try {
  // 1. Startup stays completely silent (zero always-on token tax).
  assert.strictEqual(runHook('session-start.js', { session_id: 's1', source: 'startup' }), null);

  // 2. Normal prompt is captured silently into state without injecting tokens.
  assert.strictEqual(
    runHook('turn-state.js', { session_id: 's1', prompt: 'Make this architecture radically faster and simpler' }),
    null
  );

  // 3. Up to 5 edits on one file stay quiet; 6th edit triggers ONE churn nudge, 7th stays quiet.
  for (let i = 1; i <= 5; i++) {
    assert.strictEqual(
      runHook('churn-guard.js', { session_id: 's1', tool_input: { file_path: '/proj/src/post.js' } }),
      null,
      `edit ${i} should not nudge`
    );
  }
  const churn = runHook('churn-guard.js', { session_id: 's1', tool_input: { file_path: '/proj/src/post.js' } });
  assert.ok(churn && churn.hookSpecificOutput.additionalContext.includes('CHURN SIGNAL'));
  assert.ok(churn.hookSpecificOutput.additionalContext.includes('post.js 6 times'));
  assert.strictEqual(
    runHook('churn-guard.js', { session_id: 's1', tool_input: { file_path: '/proj/src/post.js' } }),
    null,
    'must warn at most once per file per turn'
  );

  // 4. New user prompt resets turn edit counters while preserving original firstGoal.
  runHook('turn-state.js', { session_id: 's1', prompt: 'Now check mobile too' });
  assert.strictEqual(
    runHook('churn-guard.js', { session_id: 's1', tool_input: { file_path: '/proj/src/post.js' } }),
    null
  );

  // 4b. Edits made through Bash count too; shared diffs and commands that change nothing do not.
  const bash = bashEditDiff =>
    runHook('churn-guard.js', { session_id: 's2', tool_name: 'Bash', tool_input: { command: 'x' }, tool_response: { stdout: '', bashEditDiff } });
  for (let i = 1; i <= 8; i++) {
    assert.strictEqual(bash({ changedFiles: ['/proj/a.rs'], shared: true }), null);
    assert.strictEqual(bash(undefined), null);
  }
  for (let i = 1; i <= 4; i++) assert.strictEqual(bash({ changedFiles: ['/proj/a.rs', '/proj/b.rs'] }), null);
  runHook('churn-guard.js', { session_id: 's2', tool_name: 'Edit', tool_input: { file_path: '/proj/a.rs' } });
  const bashChurn = bash({ changedFiles: ['/proj/a.rs', '/proj/b.rs'] });
  assert.ok(bashChurn.hookSpecificOutput.additionalContext.includes('edited a.rs 6 times in'));
  assert.strictEqual(bash({ changedFiles: ['/proj/a.rs'] }), null);

  // 4c. Synthetic notifications (background tasks, subagent hand-backs, hooks) must never overwrite latestGoal or wipe churn state.
  runHook('turn-state.js', { session_id: 's1', prompt: '<task-notification>\n<summary>Build completed</summary>\n</task-notification>' });
  runHook('turn-state.js', { session_id: 's1', prompt: 'Another Claude session sent a message: hand-back' });
  runHook('turn-state.js', { session_id: 's1', prompt: 'Stop hook feedback: [something]' });
  for (let i = 1; i <= 4; i++) {
    assert.strictEqual(
      runHook('churn-guard.js', { session_id: 's1', tool_input: { file_path: '/proj/src/post.js' } }),
      null
    );
  }
  const keptChurn = runHook('churn-guard.js', { session_id: 's1', tool_input: { file_path: '/proj/src/post.js' } });
  assert.ok(keptChurn && keptChurn.hookSpecificOutput.additionalContext.includes('post.js 6 times'));

  // 5. PreCompact preserves both firstGoal and latestGoal; SessionStart(compact) re-anchors, warns at 2, and nudges Baton-Handoff at >=3.
  const pre1 = runHook('pre-compact.js', { session_id: 's1' });
  assert.ok(pre1 && pre1.systemMessage.includes('radically faster and simpler'));
  assert.ok(pre1.systemMessage.includes('Now check mobile too'));

  const pre2 = runHook('pre-compact.js', { session_id: 's1' });
  assert.ok(pre2 && pre2.systemMessage.includes('compaction #2'));

  const afterCompact2 = runHook('session-start.js', { session_id: 's1', source: 'compact' });
  assert.ok(afterCompact2.hookSpecificOutput.additionalContext.includes('SESSION RE-ANCHOR AFTER COMPACTION #2'));
  assert.ok(afterCompact2.hookSpecificOutput.additionalContext.includes('hoodie:unblocker'));

  runHook('pre-compact.js', { session_id: 's1' });
  const afterCompact3 = runHook('session-start.js', { session_id: 's1', source: 'compact' });
  assert.ok(afterCompact3.hookSpecificOutput.additionalContext.includes('DUMB-ZONE RISK (3 compactions)'));
  assert.ok(afterCompact3.hookSpecificOutput.additionalContext.includes('baton handoff'));

  // 5b. Failure-streak breaker stays quiet on 1-2 failures, fires ONCE on 3rd, and resets on success.
  assert.strictEqual(runHook('failure-guard.js', { session_id: 's3', tool_name: 'Bash' }), null);
  assert.strictEqual(runHook('failure-guard.js', { session_id: 's3', tool_name: 'Bash' }), null);
  const fail3 = runHook('failure-guard.js', { session_id: 's3', tool_name: 'Bash' });
  assert.ok(fail3 && fail3.hookSpecificOutput.additionalContext.includes('FAILURE-STREAK SIGNAL: 3 consecutive'));
  assert.strictEqual(runHook('failure-guard.js', { session_id: 's3', tool_name: 'Bash' }), null, 'must nudge once per streak');
  // Successful Bash resets streak, allowing a fresh streak later.
  assert.strictEqual(runHook('churn-guard.js', { session_id: 's3', tool_name: 'Bash', tool_input: { command: 'true' }, tool_response: {} }), null);
  assert.strictEqual(runHook('failure-guard.js', { session_id: 's3', tool_name: 'Edit' }), null);
  assert.strictEqual(runHook('failure-guard.js', { session_id: 's3', tool_name: 'Edit' }), null);
  const fail3Again = runHook('failure-guard.js', { session_id: 's3', tool_name: 'Edit' });
  assert.ok(fail3Again && fail3Again.hookSpecificOutput.additionalContext.includes('3 consecutive'));

  // 5c. SubagentStop blocks builder with unverified edits once, allows verified or non-builder or stop_hook_active=true.
  const trUnverified = path.join(tmpHome, 'sub-unverified.jsonl');
  fs.writeFileSync(
    trUnverified,
    [
      JSON.stringify({ type: 'system', subtype: 'compact_boundary' }),
      JSON.stringify({ type: 'system', subtype: 'compact_boundary' }),
      JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Edit', input: { file_path: 'a.ts' } }] } }),
    ].join('\n')
  );
  const subBlock = runHook('subagent-guard.js', {
    agent_type: 'builder',
    agent_transcript_path: trUnverified,
    stop_hook_active: false,
  });
  assert.ok(subBlock && subBlock.decision === 'block' && subBlock.reason.includes('compacted 2 times'));
  assert.strictEqual(
    runHook('subagent-guard.js', { agent_type: 'builder', agent_transcript_path: trUnverified, stop_hook_active: true }),
    null,
    'hard 1-push cap via stop_hook_active'
  );
  assert.strictEqual(
    runHook('subagent-guard.js', { agent_type: 'Explore', agent_transcript_path: trUnverified, stop_hook_active: false }),
    null,
    'must not touch non-builder subagents'
  );
  const trVerified = path.join(tmpHome, 'sub-verified.jsonl');
  fs.writeFileSync(
    trVerified,
    [
      JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Edit', input: { file_path: 'a.ts' } }] } }),
      JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: { command: 'bun test' } }] } }),
    ].join('\n')
  );
  assert.strictEqual(
    runHook('subagent-guard.js', { agent_type: 'builder', agent_transcript_path: trVerified, stop_hook_active: false }),
    null
  );

  // 5d. Secret guard blocks live .env & real keys (exit 2), allows .env.example & normal code.
  function runHookRaw(script, payload) {
    try {
      const out = execFileSync(process.execPath, [path.join(HOOKS_DIR, script)], {
        input: JSON.stringify(payload),
        env,
        encoding: 'utf8',
        timeout: 5000,
      });
      return { code: 0, stdout: out, stderr: '' };
    } catch (err) {
      return { code: err.status, stdout: String(err.stdout || ''), stderr: String(err.stderr || '') };
    }
  }
  assert.strictEqual(runHookRaw('secret-guard.js', { tool_input: { file_path: '/proj/.env.example', content: 'API_KEY=your_key_here' } }).code, 0);
  const blockedEnv = runHookRaw('secret-guard.js', { tool_input: { file_path: '/proj/.env.local', content: 'A=1' } });
  assert.strictEqual(blockedEnv.code, 2);
  assert.ok(blockedEnv.stderr.includes('live .env'));
  const blockedKey = runHookRaw('secret-guard.js', {
    tool_input: { file_path: '/proj/src/cfg.ts', new_string: 'const k = "sk-ant-api03-abcdefghijklmnopqrstuvwx";' },
  });
  assert.strictEqual(blockedKey.code, 2);
  assert.ok(blockedKey.stderr.includes('Anthropic API key'));
  assert.strictEqual(
    runHookRaw('secret-guard.js', { tool_input: { file_path: '/proj/src/cfg.ts', new_string: 'const k = process.env.API_KEY;' } }).code,
    0
  );

  // 5e. Cross-session Baton-Handoff auto-pickup stays silent without .claude/handoff.md and surfaces hint when present.
  const fakeRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'hoodie-handoff-repo-'));
  try {
    assert.strictEqual(runHook('session-start.js', { session_id: 's4', source: 'startup', cwd: fakeRepo }), null);
    fs.mkdirSync(path.join(fakeRepo, '.claude'), { recursive: true });
    fs.writeFileSync(path.join(fakeRepo, '.claude', 'handoff.md'), '# Handoff\nNext step: finish tests.\n');
    const handoff = runHook('session-start.js', { session_id: 's4', source: 'startup', cwd: fakeRepo });
    assert.ok(handoff && handoff.hookSpecificOutput.additionalContext.includes('HANDOFF PRESENT: .claude/handoff.md'));
  } finally {
    fs.rmSync(fakeRepo, { recursive: true, force: true });
  }

  // 6. Sessions stay strictly isolated and path traversal session IDs are ignored.
  assert.strictEqual(runHook('session-start.js', { session_id: 'other', source: 'compact' }), null);
  runHook('turn-state.js', { session_id: '../../etc/passwd', prompt: 'evil' });
  assert.strictEqual(fs.existsSync(path.join(tmpHome, 'etc')), false);

  // 7. Clear resets session state cleanly.
  runHook('session-start.js', { session_id: 's1', source: 'clear' });
  assert.strictEqual(runHook('session-start.js', { session_id: 's1', source: 'compact' }), null);

  // 8. Codex CLI dual-harness checks: CODEX_HOME state isolation, apply_patch secret/churn guard, PostToolUse failure streak, Grind-Cap, .codex/handoff.md.
  const tmpCodexHome = fs.mkdtempSync(path.join(os.tmpdir(), 'hoodie-codex-test-'));
  const codexEnv = { ...process.env, CODEX_HOME: tmpCodexHome };
  delete codexEnv.CLAUDE_CONFIG_DIR;
  function runCodexHook(script, payload) {
    const out = execFileSync(process.execPath, [path.join(HOOKS_DIR, script)], {
      input: JSON.stringify(payload),
      env: codexEnv,
      encoding: 'utf8',
      timeout: 5000,
    });
    return out.trim() ? JSON.parse(out) : null;
  }
  function runCodexHookRaw(script, payload) {
    try {
      const out = execFileSync(process.execPath, [path.join(HOOKS_DIR, script)], {
        input: JSON.stringify(payload),
        env: codexEnv,
        encoding: 'utf8',
        timeout: 5000,
      });
      return { code: 0, stdout: out, stderr: '' };
    } catch (err) {
      return { code: err.status, stdout: String(err.stdout || ''), stderr: String(err.stderr || '') };
    }
  }
  try {
    // 8a. Secret guard blocks .codex/auth.json and hardcoded keys inside apply_patch.
    const blockedCodexAuth = runCodexHookRaw('secret-guard.js', {
      model: 'gpt-6.3-astra',
      tool_name: 'apply_patch',
      tool_input: { patch: '*** Begin Patch\n*** Update File: /srv/.codex/auth.json\n+{"token":"x"}\n*** End Patch' },
    });
    assert.strictEqual(blockedCodexAuth.code, 2);
    assert.ok(blockedCodexAuth.stderr.includes('Codex auth'));

    const blockedPatchKey = runCodexHookRaw('secret-guard.js', {
      model: 'gpt-6.2-sol',
      tool_name: 'apply_patch',
      tool_input: { patch: '*** Begin Patch\n*** Update File: src/api.ts\n+const k = "sk-proj-abcdefghijklmnopqrstuvwxyz1234";\n*** End Patch' },
    });
    assert.strictEqual(blockedPatchKey.code, 2);
    assert.ok(blockedPatchKey.stderr.includes('OpenAI project key'));

    // 8b. apply_patch file churn triggers at 6th edit with Codex clean-room wording (not Claude hoodie:unblocker).
    runCodexHook('turn-state.js', { session_id: 'cx1', model: 'gpt-6.3-astra', prompt: 'Fix search ranking' });
    const patchPayload = {
      session_id: 'cx1',
      model: 'gpt-6.3-astra',
      tool_name: 'apply_patch',
      tool_input: { patch: '*** Begin Patch\n*** Update File: src/search.js\n+const x = 1;\n*** End Patch' },
      tool_response: { exit_code: 0 },
    };
    for (let i = 1; i <= 5; i++) assert.strictEqual(runCodexHook('churn-guard.js', patchPayload), null);
    const cxChurn = runCodexHook('churn-guard.js', patchPayload);
    assert.ok(cxChurn && cxChurn.hookSpecificOutput.additionalContext.includes('CHURN SIGNAL'));
    assert.ok(cxChurn.hookSpecificOutput.additionalContext.includes('search.js 6 times'));
    assert.ok(cxChurn.hookSpecificOutput.additionalContext.includes('fresh clean-room subagent'));

    // 8c. Codex PostToolUse failure streak fires ONCE at 3 consecutive non-zero exit codes, resets on 0.
    runCodexHook('turn-state.js', { session_id: 'cx2', model: 'gpt-6.2-sol', prompt: 'Run tests' });
    const failCmd = { session_id: 'cx2', model: 'gpt-6.2-sol', tool_name: 'exec_command', tool_input: { command: 'false' }, tool_response: { exit_code: 1 } };
    assert.strictEqual(runCodexHook('churn-guard.js', failCmd), null);
    assert.strictEqual(runCodexHook('churn-guard.js', failCmd), null);
    const cxFail3 = runCodexHook('churn-guard.js', failCmd);
    assert.ok(cxFail3 && cxFail3.hookSpecificOutput.additionalContext.includes('FAILURE-STREAK SIGNAL: 3 consecutive'));
    assert.strictEqual(runCodexHook('churn-guard.js', failCmd), null);
    assert.strictEqual(
      runCodexHook('churn-guard.js', { session_id: 'cx2', model: 'gpt-6.2-sol', tool_name: 'exec_command', tool_input: { command: 'true' }, tool_response: { exit_code: 0 } }),
      null
    );

    // 8d. Codex Grind-Cap fires ONCE on 35th tool call in one turn and resets on a new user prompt.
    runCodexHook('turn-state.js', { session_id: 'cx3', model: 'gpt-6.3-astra', prompt: 'Optimize index' });
    const okCmd = { session_id: 'cx3', model: 'gpt-6.3-astra', tool_name: 'exec_command', tool_input: { command: 'node bench.js' }, tool_response: { exit_code: 0 } };
    for (let i = 1; i <= 34; i++) assert.strictEqual(runCodexHook('churn-guard.js', okCmd), null, `call ${i} should not grind-warn`);
    const grind35 = runCodexHook('churn-guard.js', okCmd);
    assert.ok(grind35 && grind35.hookSpecificOutput.additionalContext.includes('GRIND CHECK: 35 tool calls'));
    assert.strictEqual(runCodexHook('churn-guard.js', okCmd), null, 'grind check must fire at most once per turn');
    runCodexHook('turn-state.js', { session_id: 'cx3', model: 'gpt-6.3-astra', prompt: 'Now write summary' });
    assert.strictEqual(runCodexHook('churn-guard.js', okCmd), null);

    // 8e. .codex/handoff.md auto-pickup and Codex compaction anchor wording.
    const cxRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'hoodie-cx-handoff-'));
    try {
      fs.mkdirSync(path.join(cxRepo, '.codex'), { recursive: true });
      fs.writeFileSync(path.join(cxRepo, '.codex', 'handoff.md'), '# Handoff\nResume search refactor.\n');
      const cxHandoff = runCodexHook('session-start.js', { session_id: 'cx4', model: 'gpt-6.3-astra', source: 'startup', cwd: cxRepo });
      assert.ok(cxHandoff && cxHandoff.hookSpecificOutput.additionalContext.includes('HANDOFF PRESENT: .codex/handoff.md'));
    } finally {
      fs.rmSync(cxRepo, { recursive: true, force: true });
    }
    runCodexHook('pre-compact.js', { session_id: 'cx1', model: 'gpt-6.3-astra' });
    runCodexHook('pre-compact.js', { session_id: 'cx1', model: 'gpt-6.3-astra' });
    runCodexHook('pre-compact.js', { session_id: 'cx1', model: 'gpt-6.3-astra' });
    const cxCompact3 = runCodexHook('session-start.js', { session_id: 'cx1', model: 'gpt-6.3-astra', source: 'compact' });
    assert.ok(cxCompact3 && cxCompact3.hookSpecificOutput.additionalContext.includes('.codex/handoff.md'));
    assert.ok(fs.existsSync(path.join(tmpCodexHome, 'hoodie-sessions', 'cx1.json')));
  } finally {
    fs.rmSync(tmpCodexHome, { recursive: true, force: true });
  }

  console.log('ALL NATIVE HOODIE HOOK TESTS PASSED');
} finally {
  fs.rmSync(tmpHome, { recursive: true, force: true });
}
