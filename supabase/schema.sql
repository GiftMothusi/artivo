-- ============================================================
--  MZANSI EPK — Supabase Schema
--  Paste this entire file into Supabase SQL Editor and run it.
-- ============================================================

create extension if not exists "uuid-ossp";

-- ── Users ─────────────────────────────────────────────────────────────────────
create table if not exists public.users (
  id            uuid primary key default uuid_generate_v4(),
  email         text unique not null,
  password_hash text not null,
  artist_name   text not null,
  plan          text not null default 'free' check (plan in ('free', 'pro', 'studio')),
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ── EPKs ──────────────────────────────────────────────────────────────────────
create table if not exists public.epks (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references public.users(id) on delete cascade,
  slug         text unique,
  name         text not null default '',
  tagline      text default '',
  location     text default '',
  genres       text[] default '{}',
  bio          text default '',
  email        text default '',
  phone        text default '',
  whatsapp     text default '',
  website      text default '',
  social       jsonb default '{}',
  stats        jsonb default '[]',
  tracks       jsonb default '[]',
  press        jsonb default '[]',
  shows        jsonb default '[]',
  photos       jsonb default '[]',
  is_published boolean default false,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ── Transactions ──────────────────────────────────────────────────────────────
create table if not exists public.transactions (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references public.users(id) on delete cascade,
  plan          text not null,
  amount        text default '0',
  pf_payment_id text default '',
  status        text not null default 'pending',
  created_at    timestamptz default now()
);

-- ── Auto-update updated_at ────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create or replace trigger users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

create or replace trigger epks_updated_at
  before update on public.epks
  for each row execute function public.set_updated_at();

-- ── Row Level Security ────────────────────────────────────────────────────────
alter table public.users        enable row level security;
alter table public.epks         enable row level security;
alter table public.transactions enable row level security;

-- Our API uses service role for writes and anon key for public reads.
-- These permissive policies allow that while keeping RLS active.
create policy "allow_all_users"        on public.users        for all using (true) with check (true);
create policy "allow_all_epks"         on public.epks         for all using (true) with check (true);
create policy "allow_all_transactions" on public.transactions for all using (true) with check (true);

-- ── Indexes ───────────────────────────────────────────────────────────────────
create index if not exists idx_epks_user_id   on public.epks(user_id);
create index if not exists idx_epks_slug      on public.epks(slug) where slug is not null;
create index if not exists idx_epks_published on public.epks(is_published) where is_published = true;
create index if not exists idx_tx_user_id     on public.transactions(user_id);

-- ── Storage Bucket ────────────────────────────────────────────────────────────
-- Run this separately in Supabase Storage section OR uncomment below:
-- insert into storage.buckets (id, name, public)
-- values ('epk-assets', 'epk-assets', true)
-- on conflict do nothing;
