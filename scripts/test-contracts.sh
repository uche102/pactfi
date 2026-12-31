#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../contracts"

if ! command -v cargo >/dev/null 2>&1; then
  echo "Rust toolchain not found; skipping Soroban contract tests." >&2
  exit 1
fi

WASM="target/wasm32v1-none/release/pactfi_savings_circle.wasm"
if [ -x "$(command -v rustup)" ] && ! rustup target list --installed | grep -q "^wasm32v1-none$" &&
   rustup target list --installed | grep -q "^wasm32-unknown-unknown$"; then
  WASM="target/wasm32-unknown-unknown/release/pactfi_savings_circle.wasm"
fi

if [ ! -f "$WASM" ]; then
  bash ../scripts/build-contracts.sh
fi

PACTFI_CIRCLE_WASM_PATH="$WASM" cargo test --workspace
