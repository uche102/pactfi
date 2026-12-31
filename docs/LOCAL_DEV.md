# Local Development

## Toolchain

| Tool        | Version                                                     | Notes                                                        |
| ----------- | ----------------------------------------------------------- | ------------------------------------------------------------ |
| Node.js     | 22+                                                         | `node -v`                                                    |
| pnpm        | 9+                                                          | `corepack enable && corepack prepare pnpm@9.15.9 --activate` |
| Rust        | stable                                                      | Only for Soroban contracts                                   |
| WASM target | `wasm32v1-none` (or `wasm32-unknown-unknown` for older SDK) | `rustup target add wasm32v1-none`                            |
| Stellar CLI | latest                                                      | Only for testnet deployment                                  |

## Setup

```bash
git clone https://github.com/uche102/pactfi.git
cd pactfi
bash scripts/setup.sh
pnpm dev
```

`scripts/setup.sh` installs dependencies, runs typecheck + unit tests, and creates `.env.local`
from `.env.example` if absent.

## Environment variables

| Variable                                                     | Required for            | Notes                                                     |
| ------------------------------------------------------------ | ----------------------- | --------------------------------------------------------- |
| `NEXT_PUBLIC_STELLAR_NETWORK`                                | All                     | Must remain `testnet`; SDK throws on any other passphrase |
| `NEXT_PUBLIC_SOROBAN_RPC_URL`                                | Live reads/tx           | Default: `https://soroban-testnet.stellar.org`            |
| `NEXT_PUBLIC_USDC_CONTRACT`                                  | Contributions/balances  | Testnet USDC token contract ID                            |
| `NEXT_PUBLIC_PACTFI_FACTORY_CONTRACT`                        | Circle creation/listing | Deployed factory contract ID                              |
| `INVITE_SIGNING_SECRET`                                      | Private invite links    | `openssl rand -hex 32`                                    |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Cached reads            | Optional until Milestone 4                                |
| `SUPABASE_SERVICE_ROLE_KEY`                                  | Indexer only            | Server-only; never prefix with `NEXT_PUBLIC_`             |

**Until factory/USDC IDs are configured, the app shows honest empty states and does not fabricate
any balances or transactions.**

## Wallet setup (testnet)

1. Install Freighter (or xBull / Lobstr) and switch to **Testnet**.
2. Fund your testnet account using Stellar Friendbot:
   `curl "https://friendbot.stellar.org?addr=<YOUR_G_PUBLIC_KEY>"`
3. Obtain testnet USDC from a testnet issuer/swap path configured for your environment. Never use
   mainnet USDC.
4. Connect the wallet in PactFi. The app rejects wallets not on
   `Test SDF Network ; September 2015`.

## Contracts

```bash
pnpm contracts:test    # builds circle WASM then runs cargo test --workspace
pnpm contracts:build   # WASM artifacts in contracts/target/<target>/release/
bash scripts/deploy-testnet.sh  # requires Stellar CLI + STELLAR_DEPLOYER + PACTFI_USDC_CONTRACT
```

After deploying, copy the printed `NEXT_PUBLIC_PACTFI_FACTORY_CONTRACT` and
`NEXT_PUBLIC_USDC_CONTRACT` into `.env.local` and restart `pnpm dev`.

## Checks before opening a PR

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm format:check
pnpm contracts:test   # if you touched Rust or contract specs
```

CI runs these checks on every pull request. Fork PRs need maintainer approval to run Actions.
