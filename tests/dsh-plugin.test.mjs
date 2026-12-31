#!/usr/bin/env node
'use strict';

import assert from 'node:assert/strict';
import { apply, name } from '../dsh/plugin.mjs';

assert.equal(name, 'hoodie');

// Minimal Cordis-compatible event bus mock exercising the exact dsh 0.4.0-rc.2 hook contracts.
function createFakeCtx() {
  const listeners = new Map();
  return {
    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, []);
      listeners.get(event).push(fn);
    },
    async runPre(exec) {
      const fns = listeners.get('tools/pre-execute') || [];
      let idx = 0;
      const next = async () => (idx < fns.length ? fns[idx++](exec, next) : { kind: 'allow' });
      return next();
    },
    async runPreStep(payload) {
      const fns = listeners.get('agent/pre-step') || [];
      let idx = 0;
      const next = async () => (idx < fns.length ? fns[idx++](payload, next) : { kind: 'enter', messages: payload.messages });
      return next();
    },
    async runPost(exec, result) {
      const fns = listeners.get('tools/post-execute') || [];
      let idx = 0;
      const next = async () => (idx < fns.length ? fns[idx++](exec, result, next) : { kind: 'accept' });
      return next();
    },
  };
}

const ctx = createFakeCtx();
apply(ctx, { actionCheckStep: 5, churnThreshold: 6, failStreakThreshold: 3, grindThreshold: 30 });
const agent = { id: 'agent-1' };

// 1. Secret guard blocks live .env, .dsh/.credentials.yaml, and hardcoded keys; allows .env.example.
const denyCred = await ctx.runPre({
  agent,
  name: 'write',
  arguments: { file_path: '/srv/.dsh/.credentials.yaml', content: 'apiKey: x' },
});
assert.equal(denyCred.kind, 'deny');
assert.ok(denyCred.reason.includes('DeepSeek Harness credentials'));

const denyKey = await ctx.runPre({
  agent,
  name: 'apply_patch',
  arguments: { patch: '*** Begin Patch\n*** Update File: src/a.js\n+const k = "sk-proj-abcdefghijklmnopqrstuvwxyz1234";\n*** End Patch' },
});
assert.equal(denyKey.kind, 'deny');
assert.ok(denyKey.reason.includes('OpenAI project key'));

const allowExample = await ctx.runPre({
  agent,
  name: 'write',
  arguments: { file_path: '/proj/.env.example', content: 'API_KEY=replace_me' },
});
assert.equal(allowExample.kind, 'allow');

// 2. Analysis-paralysis breaker fires ONCE at step 5 with 0 project edits (ignoring /tmp writes), silent before.
await ctx.runPreStep({ agent, messages: [{ source: { kind: 'user' } }] });
for (let s = 1; s <= 4; s++) {
  if (s > 1) await ctx.runPreStep({ agent, messages: [] });
  const r = await ctx.runPost({ agent, name: 'read', arguments: { file_path: 'src/search.js' } }, { isError: false });
  assert.equal(r.additionalContexts, undefined, `step ${s} should stay silent`);
}
await ctx.runPreStep({ agent, messages: [] });
const act5 = await ctx.runPost({ agent, name: 'bash', arguments: { command: 'cat > /tmp/probe.py' } }, { isError: false });
assert.ok(act5.additionalContexts && act5.additionalContexts[0].content[0].text.includes('ACTION CHECK: You are on step 5'));
const act6 = await ctx.runPost({ agent, name: 'read', arguments: { file_path: 'src/a.js' } }, { isError: false });
assert.equal(act6.additionalContexts, undefined, 'action check must fire at most once per turn');

// 3. Edit-churn fires ONCE on 6th edit to the same file.
for (let i = 1; i <= 5; i++) {
  const r = await ctx.runPost({ agent, name: 'edit', arguments: { file_path: 'src/search.js' } }, { isError: false });
  assert.equal(r.additionalContexts, undefined);
}
const churn6 = await ctx.runPost({ agent, name: 'edit', arguments: { file_path: 'src/search.js' } }, { isError: false });
assert.ok(churn6.additionalContexts && churn6.additionalContexts[0].content[0].text.includes('CHURN SIGNAL'));
const churn7 = await ctx.runPost({ agent, name: 'edit', arguments: { file_path: 'src/search.js' } }, { isError: false });
assert.equal(churn7.additionalContexts, undefined);

// 4. Failure streak fires ONCE at 3 consecutive failures and resets on success.
assert.equal((await ctx.runPost({ agent, name: 'bash', arguments: { command: 'false' } }, { isError: true })).additionalContexts, undefined);
assert.equal((await ctx.runPost({ agent, name: 'bash', arguments: { command: 'false' } }, { isError: true })).additionalContexts, undefined);
const fail3 = await ctx.runPost({ agent, name: 'bash', arguments: { command: 'false' } }, { isError: true });
assert.ok(fail3.additionalContexts && fail3.additionalContexts[0].content[0].text.includes('FAILURE-STREAK SIGNAL: 3 consecutive'));
assert.equal((await ctx.runPost({ agent, name: 'bash', arguments: { command: 'false' } }, { isError: true })).additionalContexts, undefined);
assert.equal((await ctx.runPost({ agent, name: 'bash', arguments: { command: 'true' } }, { isError: false })).additionalContexts, undefined);

// 5. Grind-cap fires ONCE on 30th tool call in one turn and resets on a new user message.
await ctx.runPreStep({ agent, messages: [{ source: { kind: 'user' } }] });
await ctx.runPost({ agent, name: 'write', arguments: { file_path: 'src/ok.js' } }, { isError: false });
for (let i = 2; i <= 29; i++) {
  const r = await ctx.runPost({ agent, name: 'bash', arguments: { command: 'node test.js' } }, { isError: false });
  assert.equal(r.additionalContexts, undefined, `call ${i} should stay quiet`);
}
const grind30 = await ctx.runPost({ agent, name: 'bash', arguments: { command: 'node test.js' } }, { isError: false });
assert.ok(grind30.additionalContexts && grind30.additionalContexts[0].content[0].text.includes('GRIND CHECK: 30 tool calls'));
assert.equal((await ctx.runPost({ agent, name: 'bash', arguments: { command: 'node test.js' } }, { isError: false })).additionalContexts, undefined);

// Fresh user turn resets all counters cleanly.
await ctx.runPreStep({ agent, messages: [{ source: { kind: 'user' } }] });
assert.equal((await ctx.runPost({ agent, name: 'read', arguments: { file_path: 'src/ok.js' } }, { isError: false })).additionalContexts, undefined);

console.log('ALL DSH CORDIS PLUGIN TESTS PASSED');
