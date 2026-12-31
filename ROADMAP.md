# PactFi Roadmap

PactFi is developed in milestones. Core financial invariants are intentionally kept in maintainer-
owned Soroban contracts; peripheral modules are designed as contributor opportunities.
See [docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md) for detailed milestone tasks and
[docs/CONTRIBUTOR_BACKLOG.md](./docs/CONTRIBUTOR_BACKLOG.md) for scoped work.

## Phase 1 · Foundation (v0.1)

- [x] Monorepo, design system, interlocking-circles brand identity
- [x] Responsive landing page with clearly labeled educational previews
- [x] Stellar testnet wallet integration (Stellar Wallets Kit)
- [x] Core app routes: dashboard, create circle, join via invite, circle detail
- [x] Soroban Rust contracts: factory + savings circle with explicit rules
- [x] Supabase schema and Soroban event indexer skeleton
- [x] Open-source docs, CI, issue/PR templates
- [ ] Verify Soroban contract test suite with Rust toolchain
- [ ] Deploy contracts to Stellar testnet and complete documented E2E walkthrough

## Phase 2 · Production-grade MVP (v0.2)

- [ ] Real-time circle progress and member tracking from indexed events
- [ ] Contribution and transaction history with Stellar Expert links
- [ ] Notification delivery (wallet-signed challenge + Supabase notifications)
- [ ] Profile editing and contributor attribution
- [ ] Comprehensive CI E2E test against testnet and automated contract verification
- [ ] Localization-ready copy and accessibility audit

## Phase 3 · Community features (contributor-led)

- [ ] Collateralized savings circles / optional escrow guarantees
- [ ] Reputation & attestation system for circle history
- [ ] Community governance for protocol parameters
- [ ] Advanced analytics dashboard (Recharts) derived from indexed events
- [ ] Developer SDK release to npm + generated contract bindings
- [ ] Localization (French, Yoruba, Igbo, Hausa, Swahili, Spanish, Portuguese)
- [ ] Cooperative treasuries and emergency savings funds
- [ ] Goal-based group savings circles

## Non-goals for MVP

- Mainnet deployment or real-value assets
- Custodial accounts, email/password logins or recovery of lost keys
- Private/confidential on-chain amounts (Stellar ledger is public)
- Automated credit scoring or lending
