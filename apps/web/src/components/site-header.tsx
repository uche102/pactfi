'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { Button, PactFiWordmark } from '@pactfi/ui';
import { ConnectWalletButton } from './connect-wallet-button';

const NAV = [
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Protocol', href: '/#protocol' },
  { label: 'Rules', href: '/#rules' },
  { label: 'Contribute', href: '/#contribute' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur-xl">
      <div className="container-wide flex h-[72px] items-center justify-between gap-4">
        <Link href="/" aria-label="PactFi home" className="shrink-0">
          <PactFiWordmark size={34} />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink-muted transition-colors hover:text-brand-900"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/docs"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted transition-colors hover:text-brand-900"
          >
            Docs <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="accent" size="sm" className="hidden sm:inline-flex">
            <Link href="/dashboard">Launch app</Link>
          </Button>
          <ConnectWalletButton />
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-full p-2 text-brand-900 hover:bg-secondary lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-canvas px-5 pb-6 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-brand-900 hover:bg-secondary"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/docs"
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-brand-900 hover:bg-secondary"
            >
              Documentation
            </Link>
            <Button asChild variant="accent" className="mt-3">
              <Link href="/dashboard" onClick={() => setOpen(false)}>
                Launch app
              </Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
