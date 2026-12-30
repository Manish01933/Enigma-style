-- ENIGMA Mentalism Platform — Supabase / PostgreSQL Schema
-- All tables enforce Row Level Security (RLS).

create extension if not exists "pgcrypto";

-- 1. profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null default '',
  stage_name text not null default '',
  role text not null default 'performer' check (role in ('performer', 'admin')),
  avatar_url text,
  reduced_motion boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. subscriptions
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  tier text not null default 'free' check (tier in ('free', 'pro', 'master')),
  status text not null default 'active' check (status in ('active', 'trialing', 'past_due', 'cancelled', 'expired')),
  provider text check (provider in ('razorpay', 'google_play', 'manual')),
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

-- 3. effects
create table if not exists public.effects (
  id text primary key,
  title text not null,
  category text not null,
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced', 'Signature')),
  required_tier text not null default 'free' check (required_tier in ('free', 'pro', 'master')),
  summary text not null,
  spectator_config jsonb not null default '{}'::jsonb,
  performer_config jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  is_offline_capable boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. effect_versions
create table if not exists public.effect_versions (
  id uuid primary key default gen_random_uuid(),
  effect_id text not null references public.effects(id) on delete cascade,
  version_number integer not null,
  changelog text not null default '',
  snapshot jsonb not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (effect_id, version_number)
);

-- 5. user_favourites
create table if not exists public.user_favourites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  effect_id text not null references public.effects(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, effect_id)
);

-- 6. performance_sessions
create table if not exists public.performance_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  effect_id text not null references public.effects(id) on delete restrict,
  mode text not null default 'standard' check (mode in ('standard', 'invisible', 'practice')),
  status text not null default 'draft' check (status in ('draft', 'armed', 'performing', 'revealed', 'reset')),
  secret_payload_encrypted jsonb,
  started_at timestamptz,
  revealed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 7. performance_history
create table if not exists public.performance_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  session_id uuid references public.performance_sessions(id) on delete set null,
  effect_id text not null references public.effects(id) on delete restrict,
  effect_title text not null,
  mode text not null default 'standard',
  venue_note text not null default '',
  duration_seconds integer not null default 0,
  performed_at timestamptz not null default now()
);

-- 8. tutorials
create table if not exists public.tutorials (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  chapter_label text not null,
  summary text not null,
  body_markdown text not null,
  required_tier text not null default 'free' check (required_tier in ('free', 'pro', 'master')),
  duration_minutes integer not null default 8,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 9. purchases
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  tier text not null check (tier in ('pro', 'master')),
  provider text not null check (provider in ('razorpay', 'google_play')),
  provider_order_id text not null,
  provider_payment_id text,
  amount_minor integer not null,
  currency text not null default 'INR',
  status text not null default 'created' check (status in ('created', 'pending', 'verified', 'failed', 'refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. audit_logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Helper: admin role check
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.effects enable row level security;
alter table public.effect_versions enable row level security;
alter table public.user_favourites enable row level security;
alter table public.performance_sessions enable row level security;
alter table public.performance_history enable row level security;
alter table public.tutorials enable row level security;
alter table public.purchases enable row level security;
alter table public.audit_logs enable row level security;

-- Policies: profiles
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy "profiles_admin_all" on public.profiles
  for all using (public.is_admin());

-- Policies: subscriptions
create policy "subscriptions_select_own_or_admin" on public.subscriptions
  for select using (user_id = auth.uid() or public.is_admin());
create policy "subscriptions_admin_write" on public.subscriptions
  for all using (public.is_admin());

-- Policies: effects & versions
create policy "effects_read_published" on public.effects
  for select using (is_published = true or public.is_admin());
create policy "effects_admin_write" on public.effects
  for all using (public.is_admin());
create policy "effect_versions_admin_only" on public.effect_versions
  for all using (public.is_admin());

-- Policies: user_favourites
create policy "favourites_own" on public.user_favourites
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Policies: performance_sessions (strictly owner only — never exposed publicly)
create policy "sessions_own" on public.performance_sessions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Policies: performance_history
create policy "history_own_or_admin_read" on public.performance_history
  for select using (user_id = auth.uid() or public.is_admin());
create policy "history_own_write" on public.performance_history
  for insert with check (user_id = auth.uid());
create policy "history_own_delete" on public.performance_history
  for delete using (user_id = auth.uid());

-- Policies: tutorials
create policy "tutorials_read_published" on public.tutorials
  for select using (is_published = true or public.is_admin());
create policy "tutorials_admin_write" on public.tutorials
  for all using (public.is_admin());

-- Policies: purchases
create policy "purchases_select_own_or_admin" on public.purchases
  for select using (user_id = auth.uid() or public.is_admin());
create policy "purchases_admin_write" on public.purchases
  for all using (public.is_admin());

-- Policies: audit_logs
create policy "audit_logs_admin_read" on public.audit_logs
  for select using (public.is_admin());
create policy "audit_logs_admin_insert" on public.audit_logs
  for insert with check (public.is_admin());

-- Indexes
create index if not exists idx_user_favourites_user on public.user_favourites(user_id);
create index if not exists idx_sessions_user on public.performance_sessions(user_id, created_at desc);
create index if not exists idx_history_user on public.performance_history(user_id, performed_at desc);
create index if not exists idx_purchases_user on public.purchases(user_id, created_at desc);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);
