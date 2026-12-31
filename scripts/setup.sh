#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> Checking toolchain"
node -v
pnpm -v

if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "==> Created .env.local from .env.example"
fi

echo "==> Installing workspace dependencies"
pnpm install --frozen-lockfile || pnpm install

echo "==> Typechecking and testing TypeScript packages"
pnpm typecheck
pnpm test

echo ""
echo "PactFi foundation is ready."
echo "  pnpm dev                Start the web app (http://localhost:3000)"
echo "  pnpm contracts:test     Run Soroban contract tests (requires Rust + wasm target)"
echo "  pnpm build              Production build of web + docs"
echo ""
echo "Note: financial operations require deployed testnet contract IDs in .env.local."
