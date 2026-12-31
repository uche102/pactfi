# Drips Stellar Wave Application Brief — PactFi

## Problem

Rotating savings circles (Ajo, Esusu, Adashe, Chama, Stokvel) coordinate trust socially.
When groups grow, coordination fails: unclear payout order, disputed missed contributions,
no verifiable ledger, and organizer custody risk.

## Solution

PactFi encodes the circle rules in Soroban smart contracts on Stellar. Contributions and
payouts move testnet USDC under deterministic contract control; the payout order is fixed
at join time; default, cancellation and refund behavior is explicit and auditable before
anyone joins. The blockchain is the source of truth; Supabase only indexes events and
stores profiles and unlisted invitation capabilities.

## Why this fits Stellar Wave

- Built specifically for Stellar / Soroban (Rust contracts + Stellar JS SDK + Wallets Kit).
- Real-world financial inclusion use case with clear cultural grounding and a testnet USDC path.
- Modular codebase with genuinely separable contributor work: contract test expansion,
  indexer adapters, notification delivery, SDK helpers, accessibility/i18n, analytics,
  documentation, and future roadmap modules (collateral, reputation, governance).
- Maintainer-owned core financial invariants stay centralized while peripheral modules
  are scoped for community contributions.

## Current status (honest)

The foundation, landing page, app architecture, contract specification, smart contract
implementation, documentation, and CI are in this repository. Deployment of WASM to
Stellar testnet and live end-to-end wallet verification are tracked in Milestones 5–6 of
`docs/IMPLEMENTATION_PLAN.md`. Until deployed contract IDs are configured, the app does
not display any simulated balances or transactions.

## Application checklist (maintainer actions, not automatable)

1. Ensure GitHub org/repo is public and Drips Wave GitHub App is installed with least privilege.
2. Sign in at https://www.drips.network/wave and apply the repo to the Stellar Wave Program.
3. Wait for organizer approval; if rejected, make substantive improvements before appealing.
4. Scope real issues from `docs/CONTRIBUTOR_BACKLOG.md` with Trivial / Medium / High complexity.
5. Assign applicants quickly and leave two-way reviews within 14 days of resolution.
