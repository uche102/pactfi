# PactFi Protocol Specification (v0.1)

**Authoritative implementation:** `contracts/savings-circle/src/lib.rs` and
`contracts/factory/src/lib.rs`. This document explains the rules for humans; where ambiguity
exists, the Rust contracts govern.

## 1. Scope and assets

- Network: **Stellar testnet only** (`Test SDF Network ; September 2015`).
- Asset: a Soroban token contract implementing `transfer(from, to, amount)` and `balance(id)`.
  MVP targets testnet USDC with 7 decimal places (1 USDC = 10,000,000 stroops).
- All amounts are integer `i128` stroops. No floating point is used in contracts.

## 2. State machine

```
                  initialize
                      │
                      ▼
   ┌──────────────── Forming ─────────────────┐
   │ join (organizer: cancel)                  │ start (now >= start_time, members >= 2)
   └───────────────────────────────────────────┘
                      │
                      ▼
                   Active ◄─── contribute (cycle fully funded → payout, advance cycle)
                   │   │
     trigger_default│   └── current_cycle == members.len()
     (after grace)  │
                      ▼                        ▼
                  Cancelled                 Completed
                      │
                   refund (once per member)
```

### 2.1 Configuration (immutable after `initialize`)

| Field                 | Constraint                                      |
| --------------------- | ----------------------------------------------- |
| `token`               | Soroban token contract address                  |
| `organizer`           | Stellar address (may cancel only while Forming) |
| `name`                | Circle name (String)                            |
| `contribution_amount` | `> 0` stroops                                   |
| `cycle_duration_secs` | `> 0`                                           |
| `start_time`          | `>= ledger.timestamp()` at initialization       |
| `grace_period_secs`   | `> 0`                                           |
| `max_members`         | `2 <= max_members <= 50`                        |

## 3. Membership and fixed payout order

- `join(member)` requires `member.require_auth()`, `status == Forming`, and
  `now < start_time`.
- Rejects duplicate members (`AlreadyMember`) and over-capacity (`CircleFull`).
- `members` is an append-only `Vec<Address>`. Its index is the member's **payout position** and
  cannot be changed after joining.
- Membership and all transfers are public on the Stellar ledger. Invitation links are unlisted
  capabilities, not cryptographic privacy.

## 4. Contributions and payouts

`contribute(member, cycle)`:

1. `member.require_auth()`.
2. If `status == Forming` and `now >= start_time`, activate the circle automatically (requires at
   least `MIN_MEMBERS = 2`).
3. Require `status == Active` and `cycle == current_cycle` and `cycle < members.len()`.
4. Require `member` is in `members` and has not yet paid for `cycle`.
5. Require `now <= cycle_start + grace_period_secs`.
6. Transfer `contribution_amount` from `member` to the contract via the Soroban token interface.
7. Record `CyclePaid(cycle, member) = true`, increment `member.paid_total`, increment `state.pool`
   and `state.cycle_paid_count`, emit `contribution`.
8. **If `cycle_paid_count == members.len()`**:
   - `recipient = members[current_cycle]` (fixed rotation).
   - `payout = contribution_amount * members.len()`.
   - Transfer `payout` from contract to `recipient` in the same invocation.
   - Increment `recipient.received_total`, decrement `state.pool` by `payout`, emit `payout`.
   - `current_cycle += 1`, `cycle_paid_count = 0`, `cycle_start += cycle_duration_secs`.
   - If `current_cycle >= members.len()`, set `status = Completed` and emit `completed`.

**Invariants:** `state.pool` always equals the sum of token units currently held by the contract;
no privileged withdrawal exists; payout is strictly deterministic and requires no keeper.

## 5. Default, cancellation and refunds

### 5.1 Default (`trigger_default(caller, cycle)`)

- Callable by **any circle member** (requires auth).
- Requires `status == Active`, `cycle == current_cycle`, and
  `now > cycle_start + grace_period_secs`.
- Sets `status = Cancelled`, `defaulted_cycle = Some(cycle)`, emits `defaulted`.
- Does **not** move funds. MVP deliberately halts the circle on the first missed cycle instead of
  socializing losses or introducing collateral; collateralized continuation is a Phase 3
  contributor feature.

### 5.2 Pre-start cancellation (`cancel(caller)`)

- Organizer only, `status == Forming`. Since no contributions have been collected, no refunds are
  due.

### 5.3 Refunds (`refund(member)`)

- Requires `status == Cancelled` and `member` in circle.
- `net = paid_total - received_total`.
- If `net > 0`, transfers `net` from contract to member and subtracts from `state.pool`.
- Sets `refund_claimed = true` (single claim), emits `refund`, returns `net`.

**Refund coverage proof (MVP invariant):** A payout only occurs on a fully funded cycle. A default
can only be triggered for the _current_ cycle after its deadline, so all earlier cycles were fully
funded and settled. Therefore the pool consists solely of contributions collected in the defaulted
cycle. Members who received payouts in earlier cycles have `received_total >= paid_total` or a net
positive claim no larger than what they paid in the defaulted cycle; the sum of positive net claims
equals the pool. Hence `state.pool >= net` for every valid claim. If a future feature allows
partial-cycle payouts or collateral, this proof must be revisited.

## 6. Events

Topics follow `(event_name, [primary address], [cycle])`, with amounts as the event data:

| Event                      | Topics                                      | Data           |
| -------------------------- | ------------------------------------------- | -------------- |
| `circle_created` (factory) | `circle_created`, organizer, circle address | name           |
| `joined`                   | `joined`, member                            | position (u32) |
| `started`                  | `started`                                   | `()`           |
| `contribution`             | `contribution`, member, cycle               | amount (i128)  |
| `payout`                   | `payout`, recipient, cycle                  | amount (i128)  |
| `defaulted`                | `defaulted`, caller, cycle                  | `()`           |
| `cancelled`                | `cancelled`, caller                         | `()`           |
| `refund`                   | `refund`, member                            | amount (i128)  |
| `completed`                | `completed`                                 | `()`           |

## 7. Error codes (append-only, mirrored in `@pactfi/types`)

| #   | Name                   | Meaning                                       |
| --- | ---------------------- | --------------------------------------------- |
| 1   | `AlreadyInitialized`   | Contract already initialized                  |
| 2   | `Unauthorized`         | Caller is not a member / organizer            |
| 3   | `CircleNotForming`     | Operation requires Forming state              |
| 4   | `AlreadyMember`        | Duplicate join                                |
| 5   | `CircleFull`           | Member cap reached                            |
| 6   | `InvalidAmount`        | Amount <= 0 or arithmetic overflow            |
| 7   | `InvalidSchedule`      | Invalid duration, grace or start time         |
| 8   | `InvalidMemberLimit`   | Outside 2..=50 or below minimum to start      |
| 9   | `CircleNotActive`      | Operation requires Active state               |
| 10  | `InvalidCycle`         | Wrong cycle number                            |
| 11  | `AlreadyPaid`          | Member already contributed this cycle         |
| 12  | `DeadlinePassed`       | Grace window expired                          |
| 13  | `NoDefault`            | Default called before deadline                |
| 14  | `NotCancelled`         | Refund requested on non-cancelled circle      |
| 15  | `RefundAlreadyClaimed` | Duplicate refund claim                        |
| 16  | `InsufficientPool`     | Pool cannot cover claim (invariant violation) |
| 17  | `CircleNotStarted`     | Start called before start_time                |
| 18  | `CircleEnded`          | Reserved                                      |
| 19  | `MissingWasmHash`      | Factory WASM hash not set                     |

## 8. Known limitations (MVP)

- Joining is closed once the circle starts, keeping the payout denominator fixed.
- No collateral, reputation, or guaranteed payout if a member defaults; circles halt with refunds.
- Contract storage TTL is extended on state transitions; a keeper for idle circles is future work.
- No confidential amounts; Stellar ledger data is public.
- Not audited; testnet only.
