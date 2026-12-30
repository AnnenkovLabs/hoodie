# Security Policy

## Scope of `hooks/secret-guard.js`

`hoodie` includes a fast (<3 ms), zero-dependency `PreToolUse` guard that blocks Claude from directly overwriting live `.env*` files, SSH private keys, or credential stores, and blocks unmistakable hardcoded live secret formats (`sk-ant-api03-`, `sk-proj-`, `ghp_`, `AKIA`, `PRIVATE KEY`).

This guard is a **last-mile safety net against accidental agent leaks**, not a replacement for OS permissions, Git pre-commit secret scanners, or dedicated secret managers.

## Reporting a Vulnerability

If you discover a security bug in `hoodie` (such as path traversal in `hooks/lib/state.js`, command injection, or hook bypass), please report it privately via GitHub Security Advisories on `AnnenkovLabs/hoodie` or email `oleksandr@annenkov.me`. Do not open a public issue with exploit details before a fix is released.
