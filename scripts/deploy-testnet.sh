#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../contracts"

# Deployment template for Stellar testnet only.
# Requires the Stellar CLI (`stellar`), a funded testnet deployer account and
# compiled WASM artifacts. Never use mainnet or real-value assets with this script.
if ! command -v stellar >/dev/null 2>&1; then
  echo "Stellar CLI not found: https://developers.stellar.org/docs/tools/developer-tools" >&2
  exit 1
fi

: "${STELLAR_DEPLOYER:?Set STELLAR_DEPLOYER to a testnet account name or public key}"
: "${PACTFI_USDC_CONTRACT:?Set PACTFI_USDC_CONTRACT to the testnet USDC token contract ID}"

bash ../scripts/build-contracts.sh
WASM="target/wasm32v1-none/release"

echo "Uploading savings-circle WASM..."
CIRCLE_HASH=$(stellar contract upload --network testnet --source "$STELLAR_DEPLOYER" --wasm "$WASM/pactfi_savings_circle.wasm" --json | python3 -c "import sys,json;print(json.load(sys.stdin)['hash'])")
echo "Uploading factory WASM..."
FACTORY_ID=$(stellar contract deploy --network testnet --source "$STELLAR_DEPLOYER" --wasm "$WASM/pactfi_factory.wasm" --json | python3 -c "import sys,json;print(json.load(sys.stdin)['contract_id'])")

echo "Initializing factory $FACTORY_ID..."
stellar contract invoke --network testnet --source "$STELLAR_DEPLOYER" --id "$FACTORY_ID" -- initialize \
  --admin "$STELLAR_DEPLOYER" --circle_wasm_hash "$CIRCLE_HASH"

echo ""
echo "Deployment complete (TESTNET ONLY)."
echo "Add to .env.local:"
echo "  NEXT_PUBLIC_PACTFI_FACTORY_CONTRACT=$FACTORY_ID"
echo "  NEXT_PUBLIC_USDC_CONTRACT=$PACTFI_USDC_CONTRACT"
