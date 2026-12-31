# Security Policy

PactFi handles cooperative savings logic. Although the MVP targets **Stellar testnet only** with
no real funds, we treat the codebase as financial infrastructure from day one.

## Supported versions

| Version          | Status                                               |
| ---------------- | ---------------------------------------------------- |
| `main` (pre-1.0) | Active development; security fixes applied to `main` |
| v0.1.x           | Security fixes for deployed testnet contracts        |

**Not audited.** No independent security audit has been completed. Do not deploy with real-value
assets.

## Reporting a vulnerability

Use **GitHub Private Vulnerability Reporting** (Security tab → Report a vulnerability) on
`uche102/pactfi`, or email the maintainers via the contact shown in the GitHub organization
profile. Do **not** open a public issue or discuss unpatched vulnerabilities in Discord, X, or PR
descriptions.

Please include:

- Affected component (Rust contract, SDK, web app, indexer, Supabase policy).
- Reproduction steps or a minimal test.
- Impact assessment and any suggested remediation.

We will acknowledge reports within 72 hours and coordinate disclosure after a fix is released.
Reporters who follow this process will be credited in the release notes unless they prefer to
remain anonymous.

## Financial invariants (must never be broken)

1. **Contract-controlled custody**: only the savings-circle contract holds pooled USDC. No admin
   or organizer function may withdraw pooled funds.
2. **Fixed payout order**: `members[current_cycle]` is immutable join order and cannot be
   reordered after the circle activates.
3. **Payout only on full funding**: a payout occurs only when every member has contributed for the
   current cycle.
4. **Refund invariant**: `refund` pays `max(paid_total - received_total, 0)` once per member after
   cancellation; the pool must always cover all valid claims.
5. **Testnet enforcement**: wallet connection rejects any network other than
   `Test SDF Network ; September 2015`.
6. **No simulated financial data**: UI never presents fabricated balances or transactions as real.

## Threat considerations

- **Griefing by forced joins**: `join` requires the member's own authorization.
- **Unauthorized cancellation**: `cancel` is organizer-only and allowed only while Forming.
- **Default trigger**: any member may trigger default only after the grace deadline passes.
- **Contract TTL**: instance and persistent entries extend TTL on state transitions; a keeper for
  proactive TTL renewal is a future roadmap item.
- **Invite capability**: invite links are unlisted HMAC-signed tokens. They are _not_ on-chain
  privacy; Stellar ledger data is public.
- **RLS**: Supabase tables holding invites, notifications and indexer state have no anon write
  access. Indexer writes use `service_role` only on the server.

## Dependency & CI hygiene

- Fork PR workflow runs require maintainer approval. Never merge a PR whose security checks have
  not executed.
- CI includes contract tests/clippy, TypeScript typecheck/tests/build, formatting and secret
  scanning.
- Never commit `.env.local`, private keys, or service-role credentials.
