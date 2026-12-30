#!/usr/bin/env node
'use strict';

const fs = require('fs');
const { readStdinJson, writeJsonOut } = require('./lib/state');

// Deterministic backpressure on builder subagents: inspect the subagent's own tool trace
// without an LLM call or prose heuristics. Hard 1-push cap via stop_hook_active.
function inspectTranscript(transcriptPath) {
  if (typeof transcriptPath !== 'string' || !transcriptPath.trim()) return null;
  let raw;
  try {
    raw = fs.readFileSync(transcriptPath, 'utf8');
  } catch {
    return null;
  }

  let compactions = 0;
  let editCount = 0;
  let lastEditIdx = -1;
  let lastBashIdx = -1;
  let idx = 0;

  for (const line of raw.split('\n')) {
    if (!line.trim()) continue;
    let obj;
    try {
      obj = JSON.parse(line);
    } catch {
      continue;
    }
    if (obj.type === 'system' && obj.subtype === 'compact_boundary') {
      compactions += 1;
      continue;
    }
    const content = obj.message && obj.message.content;
    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (!block || typeof block !== 'object' || block.type !== 'tool_use') continue;
      idx += 1;
      if (block.name === 'Edit' || block.name === 'Write') {
        editCount += 1;
        lastEditIdx = idx;
      } else if (block.name === 'Bash') {
        lastBashIdx = idx;
      }
    }
  }

  return { compactions, editCount, lastEditIdx, lastBashIdx };
}

function handleSubagentStop(payload) {
  if (payload.stop_hook_active === true) return null;
  const agentType = String(payload.agent_type || payload.subagent_type || '').trim();
  if (agentType !== 'builder') return null;

  const stats = inspectTranscript(payload.agent_transcript_path);
  if (!stats) return null;

  if (stats.editCount > 0 && stats.lastBashIdx < stats.lastEditIdx) {
    const compactNote =
      stats.compactions >= 2
        ? ` Note also: this subagent compacted ${stats.compactions} times, so re-check the diff against the original slice.`
        : '';
    return {
      decision: 'block',
      reason:
        `You made ${stats.editCount} file edit(s) with no verification command after the last edit. Run the relevant check/typecheck/test once before handing back, or explicitly explain why no live check could be run.${compactNote}`,
    };
  }

  return null;
}

if (require.main === module) {
  readStdinJson(payload => {
    const out = handleSubagentStop(payload);
    if (out) writeJsonOut(out);
  });
}

module.exports = { handleSubagentStop, inspectTranscript };
