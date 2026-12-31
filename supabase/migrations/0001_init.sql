-- PactFi Supabase schema
-- Blockchain is the source of truth. These tables are: profiles, unlisted
-- invitation capabilities, notifications, and an indexed cache of on-chain events.

create extension if not exists pgcrypto;

-- ── Profiles ───────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  wallet_address text primary key check (wallet_address ~ '^G[A-Z2-7]{55}$'),
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "profiles are publicly readable" on public.profiles
  for select to anon, authenticated using (true);
-- All writes go through the server using wallet-signed challenges or service_role.

-- ── Indexed circles (cache of factory + circle contract state) ─────────────
create table if not exists public.circles (
  circle_id text primary key check (circle_id ~ '^C[A-Z2-7]{55}$'),
  factory_id text not null,
  organizer text not null,
  token_id text not null,
  name text not null,
  contribution_amount numeric(30, 0) not null check (contribution_amount > 0),
  cycle_duration_secs bigint not null check (cycle_duration_secs > 0),
  start_time bigint not null,
  grace_period_secs bigint not null check (grace_period_secs > 0),
  max_members integer not null check (max_members between 2 and 50),
  status text not null default 'Forming'
    check (status in ('Forming', 'Active', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now(),
  indexed_at timestamptz not null default now()
);

alter table public.circles enable row level security;
create policy "indexed circles are publicly readable" on public.circles
  for select to anon, authenticated using (true);

-- ── Indexed member positions ───────────────────────────────────────────────
create table if not exists public.circle_members (
  circle_id text not null references public.circles(circle_id) on delete cascade,
  wallet_address text not null,
  position integer not null check (position >= 0),
  joined_at timestamptz not null default now(),
  primary key (circle_id, wallet_address),
  unique (circle_id, position)
);

alter table public.circle_members enable row level security;
create policy "indexed membership is publicly readable" on public.circle_members
  for select to anon, authenticated using (true);

-- ── Indexed on-chain events (idempotent by tx_hash + event index) ──────────
create table if not exists public.circle_events (
  tx_hash text not null,
  event_index integer not null,
  ledger bigint not null,
  circle_id text not null,
  event_type text not null,
  wallet_address text,
  cycle integer,
  amount numeric(30, 0),
  occurred_at timestamptz not null default now(),
  indexed_at timestamptz not null default now(),
  primary key (tx_hash, event_index)
);

create index if not exists circle_events_circle_idx on public.circle_events (circle_id, ledger desc);
create index if not exists circle_events_wallet_idx on public.circle_events (wallet_address, occurred_at desc);

alter table public.circle_events enable row level security;
create policy "indexed events are publicly readable" on public.circle_events
  for select to anon, authenticated using (true);

-- ── Unlisted invitation capabilities ──────────────────────────────────────
-- No anon SELECT policy: invite tokens are never listable. Verified server-side.
create table if not exists public.circle_invites (
  token text primary key,
  circle_id text not null references public.circles(circle_id) on delete cascade,
  issuer text not null,
  expires_at timestamptz not null,
  max_uses integer not null default 1 check (max_uses > 0),
  uses integer not null default 0,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists circle_invites_circle_idx on public.circle_invites (circle_id);
alter table public.circle_invites enable row level security;

-- ── Notifications (wallet-scoped; served via server routes) ────────────────
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  wallet_address text not null,
  type text not null,
  title text not null,
  body text not null,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_wallet_idx on public.notifications (wallet_address, created_at desc);
alter table public.notifications enable row level security;

-- ── Indexer checkpoint ─────────────────────────────────────────────────────
create table if not exists public.indexer_state (
  id text primary key,
  last_ledger bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.indexer_state enable row level security;
