-- ============================================================
-- CHANGE MAKER ACADEMY — PUSH NOTIFICATION SETUP
-- Supabase Dashboard → SQL Editor → ei file er puro content Run koro.
-- Kono secret / key ekhane likhbe na — key gulo Edge Function er
-- Secrets e jabe (PUSH-SETUP.md dekho).
-- ============================================================

-- ---------- 1) Web push subscriptions (website / PWA user) ----------
-- Browser er PushManager theke pawa subscription ekhane joma hoy.
-- Endpoint + keys diyei Edge Function phone e notification pathay.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  platform text not null default 'web',
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx
  on public.push_subscriptions (user_id);

-- ---------- 2) Broadcasts (admin ja pathay / add-edit korle ja hoy) ----------
-- Admin Panel age thekei ei table e insert kore; na thakle toiri hobe.
create table if not exists public.app_broadcasts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  page text not null default '?',
  created_at timestamptz not null default now()
);

-- ---------- 3) FCM device tokens (APK app er phone) ----------
-- js/push.js (APK) token save korte ei RPC ta khuje.
create table if not exists public.device_tokens (
  token text primary key,
  user_id uuid,
  platform text not null default 'android',
  updated_at timestamptz not null default now()
);

create or replace function public.register_device_token(
  p_token text,
  p_user uuid,
  p_platform text
)
returns void
language sql
security definer
as $$
  insert into public.device_tokens (token, user_id, platform, updated_at)
  values (p_token, p_user, coalesce(p_platform, 'android'), now())
  on conflict (token) do update
    set user_id = excluded.user_id,
        platform = excluded.platform,
        updated_at = now();
$$;

-- ---------- 4) Push log (ek broadcast ekbar-i jabe — dedupe) ----------
create table if not exists public.push_log (
  id uuid primary key default gen_random_uuid(),
  broadcast_id text,
  sent_count int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists push_log_broadcast_idx
  on public.push_log (broadcast_id);

-- ---------- 5) Row Level Security ----------
alter table public.push_subscriptions enable row level security;
alter table public.app_broadcasts enable row level security;
alter table public.device_tokens enable row level security;
alter table public.push_log enable row level security;

-- push_subscriptions: jekono visitor nijer subscription joma dite parbe
-- (endpoint random URL, onno karota onuman kora jay na). Porar odhikar
-- shudhu service_role er (Edge Function) — tai select policy nei.
drop policy if exists "push_subscriptions_insert" on public.push_subscriptions;
create policy "push_subscriptions_insert" on public.push_subscriptions
  for insert with check (true);
drop policy if exists "push_subscriptions_update" on public.push_subscriptions;
create policy "push_subscriptions_update" on public.push_subscriptions
  for update using (true) with check (true);
drop policy if exists "push_subscriptions_delete" on public.push_subscriptions;
create policy "push_subscriptions_delete" on public.push_subscriptions
  for delete using (true);

-- app_broadcasts: shobai dekhte parbe (in-app inbox / fallback), kintu
-- insert korte hole login thakte hobe (admin panel theke admin-i kore).
drop policy if exists "app_broadcasts_select" on public.app_broadcasts;
create policy "app_broadcasts_select" on public.app_broadcasts
  for select using (true);
drop policy if exists "app_broadcasts_insert" on public.app_broadcasts;
create policy "app_broadcasts_insert" on public.app_broadcasts
  for insert with check (auth.role() = 'authenticated');
