# Contributor Backlog

These are **real work items** derived from `ROADMAP.md` and the current implementation gaps.
They are documented here for planning; do not create artificial GitHub issues. When PactFi is
approved for the Drips Stellar Wave Program, a curated subset will be opened as Wave issues with
explicit complexity (Trivial / Medium / High) and acceptance criteria.

Guidance: [CONTRIBUTING.md](../CONTRIBUTING.md) · [LOCAL_DEV.md](./LOCAL_DEV.md) ·
[PROTOCOL_SPEC.md](./PROTOCOL_SPEC.md)

---

## Contracts & security (Rust / Soroban)

| Area            | Real work                                                                                                                   | Suggested tier |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------- |
| Contract tests  | Add property-style tests for arbitrary member counts (2..=50), amounts and grace boundaries; fuzz arithmetic overflow paths | Medium         |
| Integration     | End-to-end factory → circle → full rotation test against a local Soroban RPC / testnet                                      | High           |
| TTL keeper      | Design and implement a permissionless `extend_ttl` helper/crank for idle circles                                            | Medium         |
| Upgrade safety  | Document and test factory WASM hash upgrade constraints and circle immutability                                             | Medium         |
| Error coverage  | Expand negative test matrix for every code in `PactFiError`                                                                 | Medium         |
| Static analysis | Add `cargo clippy -D warnings` and `cargo fmt --check` gates to contract CI                                                 | Trivial        |

## SDK & wallet integration (TypeScript)

| Area                | Real work                                                                                  | Suggested tier   |
| ------------------- | ------------------------------------------------------------------------------------------ | ---------------- |
| Error decoding      | Map every Soroban host/contract error into localized, actionable UI messages               | Trivial / Medium |
| Transaction helpers | Add retry with fresh ledger footprint when `tx_bad_seq` or footprint expiry occurs         | Medium           |
| Wallet support      | Verify and document Freighter/Varial, xBull and Lobstr testnet flows across desktop/mobile | Medium           |
| Read batching       | Reduce RPC round trips when loading circle config, state and members                       | Medium           |
| Bindings            | Generate typed TypeScript bindings from contract specs (`stellar bindings`)                | High             |

## Web app (Next.js / UI)

| Area               | Real work                                                                                 | Suggested tier   |
| ------------------ | ----------------------------------------------------------------------------------------- | ---------------- |
| Accessibility      | Keyboard navigation, focus management and ARIA audit of dialogs, forms and charts         | Medium           |
| Empty/error states | Consistent, honest error handling for RPC outages and rejected signatures                 | Trivial          |
| History view       | Transaction history table from indexed events with Stellar Expert links and cycle filters | Medium           |
| Analytics          | Recharts dashboard of contribution consistency and rotation progress from indexed events  | Medium           |
| i18n scaffolding   | Extract UI copy into locale dictionaries and add a language switcher (starting with en)   | Medium           |
| Localization       | Add French, Yoruba, Igbo, Hausa or Swahili translations                                   | Medium           |
| Mobile polish      | Test and refine small-screen create/join/contribute flows                                 | Trivial / Medium |

## Indexer, Supabase & notifications

| Area                   | Real work                                                                                   | Suggested tier |
| ---------------------- | ------------------------------------------------------------------------------------------- | -------------- |
| Circle state hydration | Hydrate `circles` and `circle_members` tables from factory/circle events in `apps/indexer`  | Medium         |
| Indexer tests          | Unit tests for checkpointing, idempotent upserts and event decoding                         | Medium         |
| Wallet challenge       | SIWS-style signed challenge + server route for profile updates                              | High           |
| Notifications          | Deliver contribution reminders and payout alerts from indexed events                        | Medium         |
| Invite revocation      | Wire `circle_invites` Supabase table into `/api/invites` for revocable, usage-limited links | Medium         |

## Documentation & developer experience

| Area              | Real work                                                                                        | Suggested tier   |
| ----------------- | ------------------------------------------------------------------------------------------------ | ---------------- |
| Local dev guide   | Expand `docs/LOCAL_DEV.md` with Freighter testnet setup and Friendbot funded-account walkthrough | Trivial          |
| Contract API docs | Auto-generate contract API reference from Rust doc comments                                      | Medium           |
| E2E walkthrough   | Record real testnet transaction hashes and Soroban Expert verification steps                     | Medium           |
| Diagrams          | Add state-machine and threat-model diagrams to `docs/PROTOCOL_SPEC.md`                           | Trivial / Medium |

## Phase 3 feature modules (High)

- Collateralized savings circles with on-chain escrow rules
- Reputation / attestation registry
- Community governance for protocol parameters
- Cooperative treasuries and emergency savings funds
- Goal-based group savings circles
- Developer SDK package published to npm with semantic versioning

**Maintainer-owned boundary:** changes to `contracts/savings-circle/src/lib.rs` payout math,
custody, default or refund invariants require explicit maintainer review and additional independent
tests. Peripheral contributions are strongly encouraged.
