#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../contracts"

if ! command -v cargo >/dev/null 2>&1; then
  echo "Rust toolchain not found. Install rustup and the Soroban WASM target:" >&2
  echo "  rustup toolchain install stable" >&2
  echo "  rustup target add wasm32v1-none" >&2
  exit 1
fi

TARGET="wasm32v1-none"
if ! rustup target list --installed | grep -q "^${TARGET}$"; then
  if rustup target list --installed | grep -q "^wasm32-unknown-unknown$"; then
    TARGET="wasm32-unknown-unknown"
  else
    echo "Installing ${TARGET}..." >&2
    rustup target add "${TARGET}"
  fi
fi

cargo build --release --target "${TARGET}" --workspace
echo "Built WASM artifacts in contracts/target/${TARGET}/release/"
