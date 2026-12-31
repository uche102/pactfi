import type { Metadata } from 'next';
import Link from 'next/link';
import { PactFiWordmark } from '@pactfi/ui';
import './globals.css';

export const metadata: Metadata = {
  title: 'PactFi Developer Docs',
  description:
    'Architecture, protocol specification and contributor documentation for PactFi on Stellar/Soroban.',
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-canvas text-ink">
        <header className="border-b border-line bg-white/80 backdrop-blur">
          <div className="container-wide flex h-16 items-center justify-between">
            <Link href="/">
              <PactFiWordmark size={30} />
            </Link>
            <nav className="flex items-center gap-6 text-sm font-medium text-ink-muted">
              <Link href="/" className="hover:text-brand-900">
                Overview
              </Link>
              <Link href="/protocol" className="hover:text-brand-900">
                Protocol
              </Link>
              <Link href="/contracts" className="hover:text-brand-900">
                Contracts
              </Link>
              <a
                href="https://github.com/uche102/pactfi"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-900"
              >
                GitHub
              </a>
            </nav>
          </div>
        </header>
        <div className="container-wide max-w-4xl py-12">{children}</div>
      </body>
    </html>
  );
}
