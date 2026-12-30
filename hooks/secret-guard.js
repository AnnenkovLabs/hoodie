#!/usr/bin/env node
'use strict';

const path = require('path');
const { readStdinJson } = require('./lib/state');

// Boundary format validators only (Trail of Bits deterministic secret guard, <3ms, zero LLM).
const SECRET_PATTERNS = [
  { name: 'private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
  { name: 'Anthropic API key', re: /\bsk-ant-api03-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'OpenAI project key', re: /\bsk-proj-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'GitHub personal token', re: /\bghp_[A-Za-z0-9]{30,}\b/ },
  { name: 'AWS access key ID', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Slack bot token', re: /\bxoxb-[0-9]{10,}-[A-Za-z0-9-]{16,}\b/ },
];

const SAFE_ENV_SUFFIXES = ['.example', '.sample', '.template', '.dist', '.schema'];

function isProtectedPath(filePath) {
  if (typeof filePath !== 'string' || !filePath.trim()) return null;
  const norm = filePath.replace(/\\/g, '/').trim();
  const base = path.basename(norm).toLowerCase();

  if (norm.includes('/.claude/.credentials.json') || base === '.credentials.json') {
    return 'Claude credentials file';
  }
  if (norm.includes('/.aws/credentials') || /\/\.ssh\/id_[^/.]+$/.test(norm)) {
    return 'system credential or private SSH key';
  }
  if (base === '.env' || (base.startsWith('.env.') && !SAFE_ENV_SUFFIXES.some(s => base.endsWith(s)))) {
    return 'live .env secret file';
  }
  return null;
}

function findSecretInPayload(input) {
  if (!input || typeof input !== 'object') return null;
  const chunks = [];
  if (typeof input.content === 'string') chunks.push(input.content);
  if (typeof input.new_string === 'string') chunks.push(input.new_string);
  const text = chunks.join('\n');
  if (!text) return null;
  for (const { name, re } of SECRET_PATTERNS) {
    if (re.test(text)) return name;
  }
  return null;
}

function checkPreWrite(payload) {
  const input = payload && payload.tool_input;
  if (!input || typeof input !== 'object') return null;

  const protectedReason = isProtectedPath(input.file_path);
  if (protectedReason) {
    return `Blocked direct write to ${protectedReason} (${input.file_path}). Ask the user to edit secrets directly or use an explicit .env.example template.`;
  }

  const secretHit = findSecretInPayload(input);
  if (secretHit) {
    return `Blocked hardcoded ${secretHit} in ${input.file_path || 'file write'}. Load secrets from environment variables or a secret store instead.`;
  }

  return null;
}

if (require.main === module) {
  readStdinJson(payload => {
    const err = checkPreWrite(payload);
    if (err) {
      process.stderr.write(`${err}\n`);
      process.exit(2);
    }
  });
}

module.exports = { checkPreWrite, findSecretInPayload, isProtectedPath };
