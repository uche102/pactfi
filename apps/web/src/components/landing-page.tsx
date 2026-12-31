'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleDot,
  Clock3,
  Code2,
  Coins,
  FileLock2,
  GitPullRequest,
  Layers,
  Link2,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import { Badge, Button, Card, PactFiMark } from '@pactfi/ui';
import { CirclePlanner } from './circle-planner';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
};

function Section({
  id,
  eyebrow,
  title,
  description,
  children,
  centered = false,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  centered?: boolean;
}) {
  return (
    <section id={id} className="scroll-mt-24 py-20 sm:py-28">
      <div className="container-wide">
        <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
          <p className="eyebrow text-brand-700">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-brand-950 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
            {title}
          </h2>
          {description && (
            <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
              {description}
            </p>
          )}
        </div>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}

/** Animated interlocking-circles composition for the hero. */
function CircleVisual() {
  const reduced = useReducedMotion();
  const animate = reduced ? {} : { rotate: 360 };
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      <div className="absolute inset-0 rounded-full bg-secondary/60 grid-dots" />
      <motion.div
        animate={animate}
        transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-6 rounded-full border border-dashed border-brand-900/15"
      />
      <svg viewBox="0 0 460 460" className="relative h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="lens" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C6F36A" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#9ED94B" stopOpacity="0.55" />
          </linearGradient>
          <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow
              dx="0"
              dy="14"
              stdDeviation="18"
              floodColor="#103E32"
              floodOpacity="0.12"
            />
          </filter>
        </defs>
        <circle
          cx="172"
          cy="230"
          r="112"
          fill="#FFFFFF"
          stroke="#103E32"
          strokeWidth="4"
          filter="url(#soft)"
        />
        <circle
          cx="288"
          cy="230"
          r="112"
          fill="#FFFFFF"
          fillOpacity="0.75"
          stroke="#103E32"
          strokeWidth="4"
          filter="url(#soft)"
        />
        <path d="M230 133.6a112 112 0 0 1 0 192.8 112 112 0 0 1 0-192.8Z" fill="url(#lens)" />
        <circle cx="172" cy="230" r="7" fill="#103E32" />
        <circle cx="288" cy="230" r="7" fill="#103E32" />
        <circle cx="230" cy="230" r="14" fill="#C6F36A" stroke="#103E32" strokeWidth="3" />
        <circle cx="230" cy="230" r="1.5" fill="#103E32" />
        {/* Orbiting member nodes */}
        {[0, 60, 120, 180, 240, 300].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x = 230 + Math.cos(rad) * 195;
          const y = 230 + Math.sin(rad) * 195;
          return <circle key={deg} cx={x} cy={y} r="5.5" fill="#103E32" fillOpacity="0.6" />;
        })}
      </svg>

      {/* Illustrative cycle card — explicitly not a live transaction */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="absolute -bottom-3 left-1/2 w-[88%] -translate-x-1/2 rounded-2xl border border-line bg-white/95 p-4 shadow-[0_18px_45px_-20px_rgba(16,62,50,0.3)] backdrop-blur sm:-bottom-6 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-900 text-accent">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-brand-950">Community Circle</p>
              <p className="text-[11px] text-ink-muted">5 members · weekly · USDC</p>
            </div>
          </div>
          <Badge variant="accent">Cycle 3 of 5</Badge>
        </div>
        <div className="mt-4 flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${i <= 3 ? 'bg-brand-900' : 'bg-secondary'}`}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] text-ink-muted">
          <span>Illustrative preview — no live transactions</span>
          <span className="font-mono">Soroban</span>
        </div>
      </motion.div>
    </div>
  );
}

const STEPS = [
  {
    icon: Link2,
    title: 'Create & invite',
    body: 'Set the contribution amount, cycle length and member limit. Share a private, unlisted invitation link with people you trust.',
  },
  {
    icon: Coins,
    title: 'Contribute in USDC',
    body: 'Each member contributes the same amount from their Stellar testnet wallet. Every transfer is signed by the member — never by an organizer.',
  },
  {
    icon: CircleDot,
    title: 'Receive in fixed order',
    body: 'Payout order is locked in join order. When a cycle is fully funded, the contract releases the entire pot to that cycle’s member.',
  },
  {
    icon: ShieldCheck,
    title: 'Repeat or resolve',
    body: 'The rotation continues until every member has received once. Missed contributions follow explicit cancellation and refund rules.',
  },
];

const FEATURES = [
  {
    icon: LockKeyhole,
    title: 'Contract-controlled payouts',
    body: 'No admin key can withdraw the pool. Payout logic lives in auditable Soroban Rust contracts.',
    span: 'lg:col-span-2',
    tone: 'dark' as const,
  },
  {
    icon: FileLock2,
    title: 'Private invitation links',
    body: 'Unlisted capability links gate joining; on-chain membership stays publicly verifiable.',
    span: '',
    tone: 'light' as const,
  },
  {
    icon: Clock3,
    title: 'Configurable schedules',
    body: 'Choose contribution size, cadence, member cap and grace window before anyone joins.',
    span: '',
    tone: 'light' as const,
  },
  {
    icon: Layers,
    title: 'Transparent history',
    body: 'Every contribution, payout and refund is an indexed event tied to a real transaction hash.',
    span: '',
    tone: 'light' as const,
  },
  {
    icon: Users,
    title: 'Fixed rotation, no favourites',
    body: 'Payout sequence is deterministic and immutable once the circle starts.',
    span: '',
    tone: 'light' as const,
  },
  {
    icon: ShieldCheck,
    title: 'Explicit default rules',
    body: 'A missed contribution past the grace period cancels the circle and unlocks safe refunds.',
    span: 'lg:col-span-2',
    tone: 'accent' as const,
  },
];

const RULES = [
  {
    title: 'Contribution',
    detail:
      'Each member signs a Soroban transaction transferring the exact configured testnet USDC amount for the current cycle only.',
    icon: Coins,
  },
  {
    title: 'Payout',
    detail:
      'Automatically executes inside contribute() when all members have paid. Recipient is members[current_cycle] from immutable join order.',
    icon: Check,
  },
  {
    title: 'Default',
    detail:
      'After cycle_start + grace_period, any member may call trigger_default. The circle is cancelled immediately; no funds move yet.',
    icon: XCircle,
  },
  {
    title: 'Cancellation & refund',
    detail:
      'Organizer may cancel before the circle starts. After a default, each member claims max(paid_total − received_total, 0) from the pool.',
    icon: ShieldCheck,
  },
];

export function LandingPage() {
  return (
    <>
      {/* Testnet assurance bar */}
      <div className="border-b border-brand-900/10 bg-brand-900 px-4 py-2 text-center text-xs font-medium text-canvas/90">
        <span className="inline-flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 font-bold text-brand-950">
            TESTNET
          </span>
          Open-source cooperative finance on Stellar · No real funds · Auditable Soroban contracts
        </span>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden pb-20 pt-14 sm:pb-24 sm:pt-20 lg:pt-24">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-accent/15 blur-3xl" />
        <div className="container-wide relative grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} className="max-w-xl">
            <Badge variant="outline" className="border-brand-900/15 bg-white/80">
              <Sparkles className="h-3.5 w-3.5 text-brand-700" />
              Built for the Drips Stellar Wave
            </Badge>
            <h1 className="mt-6 text-[2.75rem] font-extrabold leading-[1.04] tracking-[-0.045em] text-brand-950 sm:text-6xl lg:text-[4.15rem]">
              Save together.
              <br />
              <span className="relative inline-block">
                Grow together.
                <svg
                  viewBox="0 0 360 16"
                  fill="none"
                  className="absolute -bottom-2 left-0 h-3 w-full text-accent"
                  aria-hidden="true"
                >
                  <path
                    d="M2 11C88 2 240 2 358 10"
                    stroke="currentColor"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="mt-8 max-w-lg text-base leading-relaxed text-ink-muted sm:text-lg">
              PactFi brings Ajo, Esusu, Adashe, Chama and Stokvel on-chain with transparent,
              programmable Soroban contracts. Contributions and rotating payouts are enforced by
              code — not by trust in an organizer.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button asChild variant="accent" size="lg">
                <Link href="/dashboard">
                  Open dashboard <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/#how-it-works">How it works</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-ink-muted">
              <span className="inline-flex items-center gap-2">
                <PactFiMark size={20} /> Stellar + Soroban
              </span>
              <span className="inline-flex items-center gap-2">
                <Code2 className="h-4 w-4 text-brand-700" /> Open source (MIT)
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-700" /> Testnet USDC only
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="pb-10"
          >
            <CircleVisual />
          </motion.div>
        </div>
      </section>

      {/* Cultural roots */}
      <div className="border-y border-line bg-secondary/50">
        <div className="container-wide flex flex-col items-center justify-between gap-4 py-6 md:flex-row">
          <p className="eyebrow text-brand-700">Rooted in community finance traditions</p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm font-bold tracking-wide text-brand-900/70">
            <span>Ajo</span>
            <span className="text-accent-dark">·</span>
            <span>Esusu</span>
            <span className="text-accent-dark">·</span>
            <span>Adashe</span>
            <span className="text-accent-dark">·</span>
            <span>Chama</span>
            <span className="text-accent-dark">·</span>
            <span>Stokvel</span>
          </div>
        </div>
      </div>

      {/* How it works */}
      <Section
        id="how-it-works"
        eyebrow="How a circle works"
        title="The pact is written in code."
        description="A rotating savings circle is simple when the rules are unambiguous and the ledger is shared. Every step is verifiable on Stellar testnet."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <motion.div
              key={step.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              transition={{ delay: index * 0.06 }}
            >
              <Card className="h-full p-6 transition-shadow hover:shadow-md">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-900 text-accent">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-bold text-ink-muted/50">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold tracking-tight text-brand-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.body}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Feature bento */}
      <Section
        eyebrow="Built for trust"
        title="Modern fintech clarity. Radical transparency."
        description="Designed like a serious financial product, backed by deterministic on-chain rules."
      >
        <div className="grid gap-4 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card
              key={feature.title}
              className={`${feature.span} p-7 ${
                feature.tone === 'dark'
                  ? 'border-brand-900 bg-brand-900 text-canvas'
                  : feature.tone === 'accent'
                    ? 'border-brand-900/10 bg-accent/35'
                    : 'bg-white'
              }`}
            >
              <span
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                  feature.tone === 'dark'
                    ? 'bg-accent text-brand-950'
                    : 'bg-secondary text-brand-900'
                }`}
              >
                <feature.icon className="h-5 w-5" />
              </span>
              <h3
                className={`mt-5 text-lg font-bold tracking-tight ${
                  feature.tone === 'dark' ? 'text-canvas' : 'text-brand-950'
                }`}
              >
                {feature.title}
              </h3>
              <p
                className={`mt-2 max-w-md text-sm leading-relaxed ${
                  feature.tone === 'dark' ? 'text-canvas/70' : 'text-ink-muted'
                }`}
              >
                {feature.body}
              </p>
            </Card>
          ))}
        </div>
      </Section>

      {/* Interactive planner */}
      <Section
        id="protocol"
        eyebrow="Protocol preview"
        title="See the rotation before you commit."
        description="Explore how contribution size, membership and payout order determine each cycle. Educational only — no funds or transactions are created."
      >
        <CirclePlanner />
      </Section>

      {/* Rules */}
      <Section
        id="rules"
        eyebrow="Explicit rules"
        title="Know exactly what happens when life gets in the way."
        description="Default, cancellation and refund behaviour is defined in the smart contract before you join. No hidden fees, no discretionary rescues."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {RULES.map((rule) => (
            <Card key={rule.title} className="flex gap-4 p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-brand-900">
                <rule.icon className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-base font-bold text-brand-950">{rule.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{rule.detail}</p>
              </div>
            </Card>
          ))}
        </div>
        <p className="mt-5 text-xs text-ink-muted">
          Full specification, including the refund invariant and contract error codes, is in{' '}
          <Link
            href="/docs/protocol"
            className="font-semibold text-brand-800 underline underline-offset-4"
          >
            docs/protocol
          </Link>
          .
        </p>
      </Section>

      {/* Architecture */}
      <section className="bg-brand-950 py-20 text-canvas sm:py-24">
        <div className="container-wide grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-accent">Architecture</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              The chain is the source of truth.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-canvas/70">
              Soroban contracts hold USDC and enforce every financial rule. Supabase is limited to
              profiles, unlisted invites, notifications and an indexed cache of on-chain events — it
              can never alter a balance or a payout.
            </p>
            <Button asChild variant="accent" className="mt-8">
              <Link href="/docs">
                Read developer docs <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="rounded-3xl border border-canvas/10 bg-brand-900/50 p-6 sm:p-8">
            <div className="space-y-3">
              {[
                { label: 'Web app · Next.js + Stellar Wallets Kit', tag: 'UI', icon: Users },
                { label: 'PactFi SDK · typed Soroban RPC invocation', tag: 'SDK', icon: Code2 },
                {
                  label: 'Factory + Savings Circle · Rust / Soroban',
                  tag: 'TRUTH',
                  icon: ShieldCheck,
                },
                {
                  label: 'Indexer + Supabase · events, profiles, invites',
                  tag: 'CACHE',
                  icon: Layers,
                },
              ].map((row, index) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-canvas/10 bg-brand-950/60 px-4 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
                      <row.icon className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-medium">{row.label}</span>
                  </div>
                  <Badge
                    variant={row.tag === 'TRUTH' ? 'accent' : 'dark'}
                    className="shrink-0 text-[10px]"
                  >
                    {row.tag}
                  </Badge>
                  {index < 3 && <span className="sr-only">flows to next layer</span>}
                </div>
              ))}
            </div>
            <p className="mt-5 text-center text-xs text-canvas/45">
              Testnet USDC · Soroban RPC · Stellar protocol
            </p>
          </div>
        </div>
      </section>

      {/* Contribute / Drips Wave */}
      <Section
        id="contribute"
        eyebrow="Open source"
        title="Build the future of cooperative finance."
      >
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="relative overflow-hidden border-brand-900/15 bg-white p-8 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/25 blur-2xl" />
            <Badge variant="accent">Drips Stellar Wave</Badge>
            <h3 className="mt-5 max-w-lg text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
              Real infrastructure, scoped for real contributors.
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted">
              PactFi is structured so new contributors can own meaningful, testable work — from
              Soroban contract test suites and indexer adapters to localization, accessibility and
              analytics — without touching core custody invariants.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="primary">
                <a
                  href="https://github.com/uche102/pactfi/blob/main/CONTRIBUTING.md"
                  target="_blank"
                  rel="noreferrer"
                >
                  <GitPullRequest className="h-4 w-4" /> Contributing guide
                </a>
              </Button>
              <Button asChild variant="outline">
                <a
                  href="https://github.com/uche102/pactfi/blob/main/docs/CONTRIBUTOR_BACKLOG.md"
                  target="_blank"
                  rel="noreferrer"
                >
                  Contributor backlog <ArrowUpRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </Card>

          <Card className="bg-secondary/60 p-8">
            <p className="eyebrow text-brand-700">For contributors</p>
            <ul className="mt-5 space-y-4 text-sm text-brand-950">
              {[
                'Clear architecture and protocol specification',
                'Reproducible local dev setup and CI checks',
                'Trivial / Medium / High scoped work',
                'Security-first review and honest scope',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-900 text-accent">
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Section>

      {/* Final CTA */}
      <section className="pb-24">
        <div className="container-wide">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-900 px-6 py-14 text-center text-canvas sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full border-[28px] border-accent/15" />
            <div className="pointer-events-none absolute -bottom-28 -right-16 h-72 w-72 rounded-full border-[28px] border-canvas/10" />
            <div className="relative mx-auto max-w-2xl">
              <PactFiMark size={48} tone="light" className="mx-auto" />
              <h2 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Ready to form your first circle?
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-canvas/70 sm:text-base">
                Connect a Stellar testnet wallet and explore the app. No real funds, no fake
                transactions — just transparent cooperative finance infrastructure.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button asChild variant="accent" size="lg">
                  <Link href="/dashboard">
                    Launch dashboard <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-canvas/25 bg-transparent text-canvas hover:bg-canvas/10"
                >
                  <Link href="/circles/new">Create a circle</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
