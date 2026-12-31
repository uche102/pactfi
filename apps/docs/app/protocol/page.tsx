export default function ProtocolPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-brand-950">
        Protocol specification
      </h1>
      <p className="text-sm leading-relaxed text-ink-muted">
        Authoritative specification: <code>docs/PROTOCOL_SPEC.md</code> and the Rust source in{' '}
        <code>contracts/savings-circle/src/lib.rs</code>.
      </p>
      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold text-brand-950">Lifecycle</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          <strong>Forming</strong> → <strong>Active</strong> → <strong>Completed</strong> or{' '}
          <strong>Cancelled</strong>. Members join in Forming, fixing payout order. Each cycle
          collects one contribution from every member and pays the full pot to the member at the
          current cycle index.
        </p>
      </section>
      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold text-brand-950">Default &amp; refunds</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          A cycle not fully funded after the grace window can be defaulted by any member, cancelling
          the circle. Members then claim <code>max(paid_total − received_total, 0)</code> exactly
          once. Payouts only happen on fully funded cycles, so the pool always covers valid refund
          claims.
        </p>
      </section>
    </div>
  );
}
