import Link from 'next/link';
import { LayoutDashboard, PlusCircle, Ticket, BookOpen, GitBranch } from 'lucide-react';

const LINKS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/circles/new', label: 'Create circle', icon: PlusCircle },
  { href: '/join', label: 'Join with invite', icon: Ticket },
  { href: '/docs', label: 'Docs', icon: BookOpen },
];

export function AppNav() {
  return (
    <nav aria-label="Application navigation" className="border-b border-line bg-white/70">
      <div className="container-wide flex items-center gap-1 overflow-x-auto py-2.5">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-secondary hover:text-brand-900"
          >
            <link.icon className="h-4 w-4" />
            {link.label}
          </Link>
        ))}
        <a
          href="https://github.com/uche102/pactfi"
          target="_blank"
          rel="noreferrer"
          className="ml-auto hidden shrink-0 items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-brand-900 sm:inline-flex"
        >
          <GitBranch className="h-4 w-4" /> Source
        </a>
      </div>
    </nav>
  );
}
