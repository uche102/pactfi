# Contributing to PactFi

Thank you for helping build open-source cooperative finance infrastructure on Stellar. PactFi is
structured so contributors can own meaningful, testable work while core financial invariants remain
tightly reviewed.

## Before you start

- Read [docs/PROTOCOL_SPEC.md](./docs/PROTOCOL_SPEC.md) and [SECURITY.md](./SECURITY.md).
- Read [docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md) to understand what is built vs.
  planned.
- Browse [docs/CONTRIBUTOR_BACKLOG.md](./docs/CONTRIBUTOR_BACKLOG.md) and [ROADMAP.md](./ROADMAP.md).
- **Never use real funds or mainnet.** All work targets Stellar testnet.

## Drips Stellar Wave workflow

When PactFi is approved for the Drips Stellar Wave Program, scoped issues will carry the
`Stellar Wave` label and a complexity tier:

| Complexity | Points (program scoring) | Typical work                                           |
| ---------- | ------------------------ | ------------------------------------------------------ |
| Trivial    | 100                      | Small bug fixes, copy, docs, localized strings         |
| Medium     | 150                      | Standard features, test expansion, adapters            |
| High       | 200                      | Complex refactors, contract features, new integrations |

Points are the Wave program's scoring unit; they are not a payment promise. The Drips Wave
Terms & Rules apply: https://docs.drips.network/wave/terms-and-rules/.

1. Comment on the issue and wait to be **assigned** before starting work.
2. Fork the repo and branch from `main`: `git checkout -b feat/short-description`.
3. Keep PRs focused on one issue and include `Closes #<issue-id>` in the description.
4. Run all applicable checks locally before opening the PR.
5. Be responsive during review; maintainers aim to review promptly within the active Wave window.
   If an issue is not resolved during a Wave, it rolls over to the next cycle.

**Do not submit** untested code, trivial typo farming, or changes you do not understand. Quality
and security matter more than volume in financial infrastructure.

## Local checks

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm contracts:test     # requires Rust + wasm32v1-none target
pnpm format:check
```

CI runs these on every pull request. Fork pull requests require maintainer approval before
workflows execute; never merge a PR whose checks have not run.

## Coding conventions

- TypeScript strict mode, no `any` in new code; prefer shared types from `@pactfi/types`.
- UI primitives live in `packages/ui`; design tokens are defined in `packages/ui/src/styles.css`.
- **All financial reads/writes go through `@pactfi/sdk` and Soroban contracts.** Supabase is a
  cache, never a ledger.
- Rust contracts must document invariants, emit events for state transitions, use checked
  arithmetic, and add tests for both happy and failure paths.
- Append-only contract error codes: add new codes in `contracts/shared/src/lib.rs` and mirror them
  in `packages/types/src/index.ts`. Do not renumber existing codes.
- Never add mock transaction data to the UI. Illustrative educational visuals must be clearly
  labeled as such.

## Security reports

See [SECURITY.md](./SECURITY.md). Please do not open public issues for vulnerabilities.

## Code of conduct

All participants are expected to follow our [Code of Conduct](./CODE_OF_CONDUCT.md).
