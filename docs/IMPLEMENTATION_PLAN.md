# PactFi — Implementation Plan

**Last researched:** 2026-12-31 (UTC)
**Target program:** Drips Stellar Wave Program (SDF ecosystem)

---

## 1. Drips Stellar Wave Maintainer Requirements (Research Findings)

Sources: [Drips Wave overview](https://docs.drips.network/wave/), [Participating in a Wave](https://docs.drips.network/wave/maintainers/participating-in-a-wave/), [Points & Rewards](https://docs.drips.network/wave/points-and-rewards/), [Terms & Rules](https://docs.drips.network/wave/terms-and-rules/), [Stellar Wave program](https://www.drips.network/wave/stellar), [Approved Stellar repos](https://www.drips.network/wave/stellar/repos).

### Official requirements

| Requirement             | Detail                                                                                                                                                                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public repository       | Repository must be public to sync with the Drips Wave GitHub App.                                                                                                                                                                                               |
| Org onboarding          | Sign in at drips.network/wave → Maintainers → Orgs and Repos → install the Drips Wave GitHub App on the org → select public repos → explicitly apply to the **Stellar Wave Program**.                                                                           |
| Organizer approval      | SDF / Wave organizers review and approve or reject each repository. Approval is at their sole discretion. Rejected repos cannot be re-applied; appeal in-app after 2 weeks (1-month cooldown between appeals, max 3 appeals), with substantive change required. |
| Issue sizing            | Trivial = 100 pts, Medium = 150 pts, High = 200 pts. Maintainer sets complexity.                                                                                                                                                                                |
| Wave lifecycle          | Monthly ~7-day sprints. Contributors apply; maintainer assigns quickly (dashboard or GitHub assignment). Issues unresolved during a wave roll over.                                                                                                             |
| Resolution & review     | Merge PR and close issue during an active wave for points to be awarded; two-way review within 14 days.                                                                                                                                                         |
| Participant eligibility | 18+, not in comprehensively sanctioned jurisdictions or on sanctions lists, KYC/KYB required to claim rewards.                                                                                                                                                  |
| Conduct                 | Terms prohibit low-effort point farming, untested/ununderstood LLM-generated submissions, account sharing, sybil behavior, and malicious code.                                                                                                                  |

### What is _not_ an official requirement

No Drips rule mandates a demo video, a deployed site, a deployed contract, or public transaction evidence to _apply_. PactFi will nevertheless pursue all four as internal quality gates because financial infrastructure needs verifiable working code.

### Implication for PactFi

The approval bar is practical rather than a checklist: a real, public, well-documented codebase with passing CI, honest testnet deployment, explicit safety rules, and non-artificial, genuinely scoped contributor issues. We should **not** open dozens of empty placeholder issues to look active.

---

## 2. Product & Protocol Principles

1. **Blockchain is the source of truth** for all financial state, membership order, contributions, payouts, defaults and refunds. Supabase stores profiles, unlisted invite capabilities, notifications, and an _indexed cache_ of on-chain events — never authoritative balances.
2. **Testnet only, no real funds.** Mainnet is out of scope for MVP; wallet UI enforces the Stellar testnet passphrase.
3. **No simulated transactions.** The UI never displays fake balances, fake transactions, or fake circle data. Disconnected / undeployed states are explicit empty states.
4. **Deterministic, custodian-free payouts.** No admin key can withdraw pooled contributions. Payout happens inside `contribute()` the moment the cycle is fully funded, in fixed join order.
5. **Explicit default, cancellation and refund rules.** A missed contribution past the grace period cancels the circle and unlocks pro-rata-safe refunds of net positive positions. See `docs/PROTOCOL_SPEC.md`.
6. **Honest privacy.** Invitation links are unlisted capability URLs gating the join UI; membership and transfers are public on Stellar, as expected for a transparent cooperative.

---

## 3. Milestones

### Milestone 0 — Research & project framing ✅

- [x] Research Drips Stellar Wave maintainer requirements and current program state.
- [x] Inspect repository (empty checkout with `# pactfi`).
- [x] Write this milestone plan and `docs/DRIPS_WAVE_BRIEF.md`.

### Milestone 1 — Foundation, brand & landing page ✅

- [x] pnpm workspace: `apps/web`, `apps/indexer`, `apps/docs`, `contracts/{factory,savings-circle,shared}`, `packages/{sdk,ui,types}`, `docs`, `scripts`.
- [x] Design tokens (`#103E32`, `#C6F36A`, `#F7F8F4`, `#17201C`, `#E4EEE7`), Manrope typography, interlocking-circles brand mark.
- [x] shadcn/ui-style primitives in `packages/ui`, Tailwind v4 CSS, Motion, Lucide, Recharts.
- [x] Premium responsive landing page with honest illustrative previews.
- [x] Core app shell: Stellar Wallets Kit (testnet-only) provider, dashboard, circle creation/join/detail screens with real transaction builders gated on deployed contract IDs.
- [x] Open-source scaffolding: README (architecture diagrams), CONTRIBUTING, SECURITY, ROADMAP, CODE_OF_CONDUCT, issue/PR templates, CI workflows, reproducible local setup, contributor backlog doc.
- [x] Verified 2026-12-31: `pnpm install`, `pnpm typecheck`, `pnpm lint`, `pnpm test` (14 tests), `pnpm build`, `pnpm format:check`, `scripts/check-secrets.py`, `scripts/check-links.py` all pass.

### Milestone 2 — Soroban contracts & test suite (code complete; toolchain verification pending)

- [x] `contracts/shared`: constants, status enum, error codes.
- [x] `contracts/savings-circle`: initialize, join, start, contribute (auto payout), trigger_default, refund, cancel, views, events.
- [x] `contracts/factory`: deterministic deploy (`deploy_v2` with salted address), circle registry, events.
- [x] `cargo test` unit + integration suites written (happy-path rotation, immediate payout, duplicate join/contribution, full circle, wrong cycle, default + net refunds with numeric assertions, unauthorized cancel, amount/member-limit guards, factory WASM deploy integration). **Not yet executed** — no Rust toolchain was available in the authoring sandbox; APIs were verified against the Soroban SDK 22.0.8 source and sources parse cleanly. First CI run on a machine with cargo is the remaining gate.
- [ ] Build WASM artifacts via `scripts/build-contracts.sh` (requires Rust + Soroban toolchain).
- [ ] Security review of contract arithmetic, auth, reentrancy (Soroban is non-reentrant by design), and TTL handling.

### Milestone 3 — On-chain app flows & SDK (code complete; live verification pending testnet deployment)

- [x] `packages/sdk`: typed Soroban RPC client, transaction assembly via `prepareTransaction`, wallet signing/submission with result polling, testnet USDC balance helpers, contract error decoding.
- [x] Dashboard reads live wallet USDC balance and on-chain circle state where configured; membership/progress/deadline views are driven by RPC reads (no mock data).
- [x] Circle creation via factory, HMAC-signed private invite issuance/verification, join via invite, contribute/refund/trigger_default, and transaction history from contract events — all gated on deployed contract IDs.
- [x] Explicit empty states until testnet contracts are deployed and configured.

### Milestone 4 — Supabase, indexer & notifications (code complete; project provisioning pending)

- [ ] Apply `supabase/migrations/0001_init.sql` (profiles, circles cache, members, circle_events, circle_invites, notifications) with RLS.
- [x] `apps/indexer`: Soroban RPC `getEvents` poller with idempotent upserts (`tx_hash,event_index`) and ledger checkpointing, unit-tested with mocked RPC/Supabase.
- [ ] Wallet-signed challenge for profile/invite mutations; notification delivery from indexed events.
- [ ] Vercel deployment + Supabase project wired to testnet config.

### Milestone 5 — Testnet deployment & E2E verification

- [x] Deploy testnet USDC-aware factory & circle WASM; record contract IDs in `docs/DEPLOYMENT.md` (factory `CDE3BHHXTCKCOUKNA4WHCAU3A6OFX76DE2V4BXUM35ELHE2HJ4HVI7HB`, deployed + initialized 2027-01-01).
- [ ] Documented E2E walkthrough with 2–3 test accounts: create → invite → join → contribute → payout → default/refund.
- [x] Record real testnet transaction hashes and Soroban Expert / Stellar Lab verification links (see `docs/DEPLOYMENT.md`).
- [ ] CI: Rust fmt/clippy/test, pnpm lint/typecheck/test/build, secret scan, link check. (TypeScript suite passes locally; Rust crates compile locally. GitHub Actions execution blocked by account billing lock.)

### Milestone 6 — Open-source launch & Wave application

- [ ] Tag v0.1.0 with honest release notes and known limitations.
- [ ] Scope **real** Wave issues (from the actual backlog in `docs/CONTRIBUTOR_BACKLOG.md`) with reproducible acceptance criteria, Trivial/Medium/High sizing, and clear ownership boundaries.
- [ ] Onboard org, install Drips Wave GitHub App, apply `uche102/pactfi` to Stellar Wave Program.
- [ ] Add `Stellar Wave` label to approved issues only, review applications promptly, leave two-way reviews within 14 days.

---

## 4. Definition of Done for the Wave Application

- Public repo with working `pnpm install && pnpm build` and green CI.
- Soroban contracts with unit/integration tests passing (`cargo test`).
- Accurate README, CONTRIBUTING, SECURITY, ROADMAP, CODE_OF_CONDUCT, protocol spec, and local dev docs.
- Honest status of what is deployed vs. what remains to be deployed — no simulated on-chain activity.
- A curated backlog of genuinely needed features sized for Trivial / Medium / High, without artificial filler issues.
