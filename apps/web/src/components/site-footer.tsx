import Link from 'next/link';
import { PactFiWordmark } from '@pactfi/ui';
import { GitBranch, BookOpen, ShieldCheck } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-brand-950 text-canvas">
      <div className="container-wide py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <PactFiWordmark tone="light" size={34} />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-canvas/65">
              Save Together. Grow Together. Open-source cooperative savings infrastructure built on
              Stellar and Soroban. Testnet only — never send real funds.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-canvas/15 px-3 py-1.5 text-xs text-accent">
              <ShieldCheck className="h-3.5 w-3.5" />
              Blockchain is the source of truth
            </div>
          </div>

          <div>
            <h3 className="eyebrow text-canvas/50">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-canvas/75">
              <li>
                <Link href="/dashboard" className="hover:text-accent">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/circles/new" className="hover:text-accent">
                  Create a circle
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-accent">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/#rules" className="hover:text-accent">
                  Default &amp; refund rules
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="eyebrow text-canvas/50">Open source</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-canvas/75">
              <li>
                <a
                  href="https://github.com/uche102/pactfi"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-accent"
                >
                  <GitBranch className="h-3.5 w-3.5" /> GitHub
                </a>
              </li>
              <li>
                <Link href="/docs" className="inline-flex items-center gap-1.5 hover:text-accent">
                  <BookOpen className="h-3.5 w-3.5" /> Developer docs
                </Link>
              </li>
              <li>
                <Link href="/#contribute" className="hover:text-accent">
                  Contribute
                </Link>
              </li>
              <li>
                <a
                  href="https://docs.drips.network/wave/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-accent"
                >
                  Drips Stellar Wave
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-canvas/10 pt-6 text-xs text-canvas/45 sm:flex-row">
          <span>© 2026 PactFi contributors · MIT License</span>
          <span>Built for the Stellar ecosystem · Testnet only, no real funds</span>
        </div>
      </div>
    </footer>
  );
}
