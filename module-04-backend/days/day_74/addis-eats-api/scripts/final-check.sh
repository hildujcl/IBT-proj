#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

fail() { printf '\n[FAIL] %s\n' "$1" >&2; exit 1; }
pass() { printf '[PASS] %s\n' "$1"; }

command -v node >/dev/null 2>&1 || fail "Node.js is not installed. Install Node.js 20 or newer."
command -v npm >/dev/null 2>&1 || fail "npm is not installed."
node -e "const major=Number(process.versions.node.split('.')[0]); if (major < 20) process.exit(1)" || fail "Node.js 20 or newer is required."
pass "Node.js and npm are available."

if [[ -f package-lock.json ]]; then
  npm ci || fail "npm ci failed."
else
  printf '[WARN] package-lock.json is missing; using npm install. Commit a reviewed lockfile for reproducible clean-clone installs.\n'
  npm install || fail "npm install failed."
fi
pass "Dependencies installed."

npm run lint || fail "Lint failed."
pass "Lint passed."
npm run build || fail "Build failed."
pass "Build passed."
npm test -- --runInBand || fail "Unit tests failed."
pass "Unit tests passed."

printf '\n[PASS] Local code checks are green.\n'
printf '[NOTE] This script does not prove Redis/BullMQ runtime delivery, WebSocket room isolation, Postman execution, classmate setup, or the timed demo. Verify those separately as documented in demo.md.\n'
