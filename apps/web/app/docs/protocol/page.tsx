import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Badge, Card } from '@pactfi/ui';
import { AppNav } from '@/components/app-nav';

export default function ProtocolDocsPage() {
  return (
    <>
      <AppNav />
      <div className="container-wide max-w-3xl py-12 sm:py-16">
        <Link
          href="/docs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-brand-900"
        >
          <ArrowLeft className="h-4 w-4" /> All docs
        </Link>
        <Badge variant="accent" className="mt-6">
          Specification v0.1
        </Badge>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-brand-950">
          PactFi protocol rules
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-muted">
          This is the human-readable summary of the Soroban contracts in{' '}
          <code>contracts/savings-circle</code> and <code>contracts/factory</code>. The Rust code is
          authoritative.
        </p>

        <div className="mt-10 space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold text-brand-950">1. Configuration (immutable)</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              At creation, the circle fixes the testnet USDC token contract, organizer, name,
              contribution amount (integer stroops, 7 decimals), cycle duration, start timestamp,
              grace window and member cap (2–50). None of these can be changed after initialization.
            </p>
          </Card>
          <Card className="p-6">
            <h2 className="text-xl font-bold text-brand-950">2. Membership &amp; payout order</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Members join while the circle is <strong>Forming</strong> (before start time). The
              address list in join order is the immutable payout order: member at index{' '}
              <code>i</code> receives the payout of cycle <code>i</code>. No duplicate membership is
              permitted.
            </p>
          </Card>
          <Card className="p-6">
            <h2 className="text-xl font-bold text-brand-950">3. Contributions &amp; payout</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Each member signs a <code>contribute(member, cycle)</code> invocation for the current
              cycle within <code>[cycle_start, cycle_start + grace_period]</code>. The contract
              pulls exactly <code>contribution_amount</code> from the member via the Soroban token
              interface. When all members have paid the cycle, the contract immediately transfers{' '}
              <code>contribution_amount × member_count</code> to <code>members[current_cycle]</code>{' '}
              and advances the cycle. There is no keeper, no admin withdrawal, and no fee.
            </p>
          </Card>
          <Card className="p-6">
            <h2 className="text-xl font-bold text-brand-950">
              4. Default, cancellation &amp; refunds
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              If the current cycle is not fully funded after <code>cycle_start + grace_period</code>
              , any member may call <code>trigger_default(caller, cycle)</code>. The circle
              transitions to <strong>Cancelled</strong>; no funds move at that moment. Each member
              then calls <code>refund(member)</code> once to withdraw{' '}
              <code>max(paid_total − received_total, 0)</code> from the contract pool.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              <strong>Refund invariant:</strong> payouts only occur on fully funded cycles, and a
              default cancels the circle at the first incomplete cycle. Therefore the pool equals
              the sum of current-cycle contributions, which exactly covers the positive net claims
              of those who contributed in that cycle. No member can receive more than their net
              contribution.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Before the start time, the organizer may call <code>cancel(caller)</code> to end a
              Forming circle. No funds have been collected, so refunds are zero.
            </p>
          </Card>
          <Card className="p-6">
            <h2 className="text-xl font-bold text-brand-950">5. Full specification</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              See <code>docs/PROTOCOL_SPEC.md</code> in the repository for the complete state
              machine, event topics, error code table and threat model.
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
