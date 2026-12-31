<div align="center">

# PactFi

**Save Together. Grow Together.**

Open-source decentralized cooperative finance protocol on **Stellar / Soroban**.

[![License: MIT](https://img.shields.io/badge/License-MIT-C6F36A?style=for-the-badge&labelColor=103E32)](./LICENSE)
[![Stellar Testnet](https://img.shields.io/badge/Network-Testnet%20Only-C6F36A?style=for-the-badge&labelColor=103E32)](./docs/PROTOCOL_SPEC.md)
[![Drips Stellar Wave](https://img.shields.io/badge/Drips-Stellar%20Wave-C6F36A?style=for-the-badge&labelColor=103E32)](./docs/DRIPS_WAVE_BRIEF.md)

</div>

---

PactFi modernizes rotating savings traditions — **Ajo, Esusu, Adashe, Chama, Stokvel** — with
transparent, programmable smart contracts. Members contribute a fixed amount of testnet USDC per
cycle and receive the full pot in a fixed rotating order enforced by Soroban code, not by trust in
an organizer.

> **Testnet only. Never send real funds.** PactFi is financial infrastructure under active
> development. Do not deploy it with real-value assets until an independent security audit is
> completed.

## Core principles

1. **The blockchain is the source of truth.** Contributions, payouts, membership order, defaults
   and refunds live in Soroban contracts. Supabase stores profiles, unlisted invitation
   capabilities, notifications and an _indexed cache_ of on-chain events — never authoritative
   balances.
2. **No custodian, no admin withdrawal.** Payout executes inside `contribute()` when a cycle is
   fully funded. No privileged key can move pooled funds.
3. **Explicit default, cancellation and refund rules.** Defined before anyone joins and encoded in
   Rust. See [PROTOCOL_SPEC.md](./docs/PROTOCOL_SPEC.md).
4. **No simulated transactions.** Until testnet contract IDs are configured, the UI shows honest
   empty states rather than mock balances or activity.
5. **Honest privacy.** Invitation links are unlisted, signed capabilities gating the join flow;
   membership and transfers are public on the Stellar ledger.

## Architecture

```mermaid
flowchart TB
    subgraph Client["Client (apps/web · Next.js App Router)"]
        UI["Landing + Dashboard + Circle flows"]
        WK["Stellar Wallets Kit<br/>(Freighter / xBull / Lobstr · TESTNET)"]
        SDK["@pactfi/sdk<br/>typed Soroban RPC invocation"]
        UI --> WK --> SDK
    end

    subgraph Chain["Stellar Testnet · Soroban (source of truth)"]
        FACTORY["Factory Contract<br/>deploys + registers circles"]
        CIRCLE["Savings Circle Contract<br/>USDC custody · payout · default · refund"]
        USDC["Testnet USDC<br/>Soroban Token"]
        SDK -->|"sign + submit XDR"| FACTORY
        FACTORY -->|"deploy + initialize"| CIRCLE
        CIRCLE <-->|"transfer"| USDC
    end

    subgraph Offchain["Off-chain (derived data only)"]
        INDEXER["apps/indexer<br/>getEvents poller"]
        SUPA[("Supabase PostgreSQL<br/>profiles · invites · notifications<br/>indexed event cache")]
        INDEXER -->|"service_role upsert"| SUPA
        SDK -.->|"read events"| INDEXER
        SUPA -.->|"UI cache reads"| UI
    end

    FACTORY -.->|"events"| INDEXER
    CIRCLE -.->|"events"| INDEXER
```

### Circle payout sequence

```mermaid
sequenceDiagram
    participant M1 as Member 1 (position 0)
    participant M2 as Member 2 (position 1)
    participant M3 as Member 3 (position 2)
    participant C as Savings Circle Contract
    participant T as Testnet USDC Token

    Note over C: Cycle 0 · payout order = join order [M1, M2, M3]
    M1->>C: contribute(M1, 0)
    C->>T: transfer(M1 → contract, amount)
    M2->>C: contribute(M2, 0)
    C->>T: transfer(M2 → contract, amount)
    M3->>C: contribute(M3, 0)
    C->>T: transfer(M3 → contract, amount)
    C->>T: transfer(contract → M1, 3 × amount)
    Note over C: cycle → 1 · next recipient = M2
```

## Monorepo layout

| Path                       | Purpose                                                                       |
| -------------------------- | ----------------------------------------------------------------------------- |
| `apps/web`                 | Next.js App Router: landing page, wallet connection, dashboard, circle flows  |
| `apps/indexer`             | Soroban RPC event poller writing an idempotent cache to Supabase              |
| `apps/docs`                | Standalone developer documentation site                                       |
| `contracts/factory`        | Rust/Soroban circle factory and registry                                      |
| `contracts/savings-circle` | Rust/Soroban circle custody, payout, default and refund logic                 |
| `contracts/shared`         | Shared constants and append-only error codes                                  |
| `packages/sdk`             | Typed Stellar/Soroban client, transaction builders, event decoding            |
| `packages/ui`              | shadcn/ui-style primitives, design tokens and interlocking-circles brand mark |
| `packages/types`           | Domain types, formatting helpers, invite payload encoding                     |
| `docs/`                    | Implementation plan, protocol spec, contributor backlog, Wave brief           |
| `scripts/`                 | Reproducible setup, contract build/test and testnet deploy templates          |
| `supabase/migrations/`     | PostgreSQL schema with row-level security                                     |

## Quick start

Requirements: **Node.js 22+**, **pnpm 9+** (via corepack), and for contracts **Rust stable +
Soroban WASM target** (`wasm32v1-none`).

```bash
pnpm install
cp .env.example .env.local
pnpm dev              # http://localhost:3000
pnpm typecheck
pnpm test
pnpm build
```

Contracts (requires Rust):

```bash
pnpm contracts:test   # builds WASM then runs cargo test
pnpm contracts:build  # produces WASM artifacts under contracts/target/
```

See [docs/LOCAL_DEV.md](./docs/LOCAL_DEV.md) for detailed setup and environment variables.

## Current status

| Milestone                                                               | Status                                          |
| ----------------------------------------------------------------------- | ----------------------------------------------- |
| 0 · Drips Stellar Wave research & plan                                  | Done                                            |
| 1 · Monorepo, branding, landing page, app architecture, OSS scaffolding | Done                                            |
| 2 · Soroban contracts + unit/integration tests                          | Implemented; verify locally with Rust toolchain |
| 3 · Wallet + SDK + core app flows                                       | Foundation implemented                          |
| 4 · Supabase schema, indexer, notifications                             | Schema + indexer skeleton implemented           |
| 5 · Testnet deployment & E2E verification                               | Pending (see `scripts/deploy-testnet.sh`)       |
| 6 · Drips Wave application & issue scoping                              | Pending                                         |

No mainnet deployment exists and no real funds are handled. See
[docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md) for the full milestone breakdown.

## Contributing

PactFi is being built for the **Drips Stellar Wave Program**. We welcome real, scoped
contributions — not filler issues. Start with [CONTRIBUTING.md](./CONTRIBUTING.md),
[docs/CONTRIBUTOR_BACKLOG.md](./docs/CONTRIBUTOR_BACKLOG.md) and [ROADMAP.md](./ROADMAP.md).

Please read [SECURITY.md](./SECURITY.md) before reporting a vulnerability. Do not disclose
unpatched vulnerabilities in public issues.

## License

[MIT](./LICENSE) © 2026 PactFi contributors.
