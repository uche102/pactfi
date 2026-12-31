import Link from 'next/link';
import { ArrowRight, BookOpen, Code2, FileText, ShieldCheck } from 'lucide-react';
import { Badge, Card } from '@pactfi/ui';
import { AppNav } from '@/components/app-nav';

const RESOURCES = [
  {
    href: '/docs/protocol',
    title: 'Protocol specification',
    description:
      'Circle lifecycle, contribution & payout math, default, cancellation and refund invariants, error codes and events.',
    icon: ShieldCheck,
  },
  {
    href: 'https://github.com/uche102/pactfi/blob/main/README.md',
    title: 'Architecture & local setup',
    description:
      'Workspace layout, architecture diagram, reproducible pnpm setup and environment configuration.',
    icon: Code2,
  },
  {
    href: 'https://github.com/uche102/pactfi/blob/main/CONTRIBUTING.md',
    title: 'Contributing guide',
    description:
      'Development workflow, CI gates, Wave complexity tiers, and how to claim scoped work.',
    icon: FileText,
  },
];

export default function DocsPage() {
  return (
    <>
      <AppNav />
      <div className="container-wide max-w-4xl py-12 sm:py-16">
        <Badge variant="accent">
          <BookOpen className="h-3.5 w-3.5" /> Documentation
        </Badge>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-brand-950">
          Build with PactFi
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
          PactFi is open-source cooperative savings infrastructure on Stellar/Soroban. The chain is
          the source of truth; all UI and indexing layers are derived from contract state and
          events.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {RESOURCES.map((r) => (
            <Card key={r.href} className="p-6 transition-shadow hover:shadow-md">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-brand-900">
                <r.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-lg font-bold text-brand-950">{r.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{r.description}</p>
              <Link
                href={r.href}
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-800 hover:underline"
              >
                Read <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
          ))}
          <Card className="border-brand-900/15 bg-brand-900 p-6 text-canvas">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-brand-950">
              <BookOpen className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold">Standalone docs site</h2>
            <p className="mt-2 text-sm leading-relaxed text-canvas/70">
              <code>apps/docs</code> is a dedicated Next.js documentation workspace in the monorepo
              for long-form guides and contract references.
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
