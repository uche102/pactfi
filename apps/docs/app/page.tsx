import Link from 'next/link';
import { Badge, Card } from '@pactfi/ui';

export default function DocsHome() {
  return (
    <div>
      <Badge variant="accent">Developer documentation · v0.1</Badge>
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-brand-950">PactFi</h1>
      <p className="mt-3 text-lg leading-relaxed text-ink-muted">
        Open-source decentralized cooperative finance protocol on Stellar/Soroban. Save Together.
        Grow Together.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-brand-950">Quick start</h2>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-brand-950 p-4 text-xs leading-relaxed text-canvas">
            <code>{`pnpm install
cp .env.example .env.local
pnpm dev
pnpm test
pnpm contracts:test  # requires Rust + Soroban SDK`}</code>
          </pre>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-bold text-brand-950">Core principle</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            The blockchain is the source of truth for financial operations. Supabase indexes events
            and stores profiles, invites and notifications — it never holds authoritative balances.
            Testnet only; no real funds.
          </p>
        </Card>
      </div>
      <div className="mt-8 flex gap-3">
        <Link
          href="/protocol"
          className="rounded-full bg-brand-900 px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-brand-800"
        >
          Protocol spec
        </Link>
        <Link
          href="/contracts"
          className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-brand-900 hover:bg-secondary"
        >
          Contract reference
        </Link>
      </div>
    </div>
  );
}
