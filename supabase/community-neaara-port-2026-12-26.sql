-- ============================================================
-- CMA COMMUNITY — Neaara community system port (2026-12-26)
-- Shudhu missing table/column/policy add kore; purono CMA
-- data/table drop kore na. Idempotent: abar run kora jabe.
-- ============================================================

-- ---------- Menu: Groups / Pages / Marketplace / Events / Ads ----------
create table if not exists public.cma_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.cma_pages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.cma_marketplace_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  price numeric(12, 2) not null default 0 check (price >= 0),
  description text,
  image_url text,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.cma_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  description text,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.cma_ad_requests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  ad_text text not null,
  budget numeric(12, 2) not null default 0 check (budget >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.cma_groups enable row level security;
alter table public.cma_pages enable row level security;
alter table public.cma_marketplace_items enable row level security;
alter table public.cma_events enable row level security;
alter table public.cma_ad_requests enable row level security;

drop policy if exists "Groups read" on public.cma_groups;
create policy "Groups read" on public.cma_groups
  for select to authenticated using (true);
drop policy if exists "Groups create" on public.cma_groups;
create policy "Groups create" on public.cma_groups
  for insert to authenticated with check (auth.uid() = created_by);
drop policy if exists "Groups update own" on public.cma_groups;
create policy "Groups update own" on public.cma_groups
  for update to authenticated using (auth.uid() = created_by)
  with check (auth.uid() = created_by);
drop policy if exists "Groups delete own" on public.cma_groups;
create policy "Groups delete own" on public.cma_groups
  for delete to authenticated using (auth.uid() = created_by);

drop policy if exists "Pages read" on public.cma_pages;
create policy "Pages read" on public.cma_pages
  for select to authenticated using (true);
drop policy if exists "Pages create" on public.cma_pages;
create policy "Pages create" on public.cma_pages
  for insert to authenticated with check (auth.uid() = created_by);
drop policy if exists "Pages update own" on public.cma_pages;
create policy "Pages update own" on public.cma_pages
  for update to authenticated using (auth.uid() = created_by)
  with check (auth.uid() = created_by);
drop policy if exists "Pages delete own" on public.cma_pages;
create policy "Pages delete own" on public.cma_pages
  for delete to authenticated using (auth.uid() = created_by);

drop policy if exists "Marketplace read" on public.cma_marketplace_items;
create policy "Marketplace read" on public.cma_marketplace_items
  for select to authenticated using (true);
drop policy if exists "Marketplace create" on public.cma_marketplace_items;
create policy "Marketplace create" on public.cma_marketplace_items
  for insert to authenticated with check (auth.uid() = created_by);
drop policy if exists "Marketplace update own" on public.cma_marketplace_items;
create policy "Marketplace update own" on public.cma_marketplace_items
  for update to authenticated using (auth.uid() = created_by)
  with check (auth.uid() = created_by);
drop policy if exists "Marketplace delete own" on public.cma_marketplace_items;
create policy "Marketplace delete own" on public.cma_marketplace_items
  for delete to authenticated using (auth.uid() = created_by);

drop policy if exists "Events read" on public.cma_events;
create policy "Events read" on public.cma_events
  for select to authenticated using (true);
drop policy if exists "Events create" on public.cma_events;
create policy "Events create" on public.cma_events
  for insert to authenticated with check (auth.uid() = created_by);
drop policy if exists "Events update own" on public.cma_events;
create policy "Events update own" on public.cma_events
  for update to authenticated using (auth.uid() = created_by)
  with check (auth.uid() = created_by);
drop policy if exists "Events delete own" on public.cma_events;
create policy "Events delete own" on public.cma_events
  for delete to authenticated using (auth.uid() = created_by);

-- Ad request: nijer-ta nije, admin sob dekhte/manage korte parbe.
drop policy if exists "Ad requests read" on public.cma_ad_requests;
create policy "Ad requests read" on public.cma_ad_requests
  for select to authenticated using (
    auth.uid() = created_by
    or exists (select 1 from public.cma_admin_users a where a.user_id = auth.uid())
  );
drop policy if exists "Ad requests create" on public.cma_ad_requests;
create policy "Ad requests create" on public.cma_ad_requests
  for insert to authenticated with check (auth.uid() = created_by);
drop policy if exists "Ad requests update own" on public.cma_ad_requests;
create policy "Ad requests update own" on public.cma_ad_requests
  for update to authenticated using (
    auth.uid() = created_by
    or exists (select 1 from public.cma_admin_users a where a.user_id = auth.uid())
  ) with check (
    auth.uid() = created_by
    or exists (select 1 from public.cma_admin_users a where a.user_id = auth.uid())
  );
drop policy if exists "Ad requests delete own" on public.cma_ad_requests;
create policy "Ad requests delete own" on public.cma_ad_requests
  for delete to authenticated using (
    auth.uid() = created_by
    or exists (select 1 from public.cma_admin_users a where a.user_id = auth.uid())
  );

grant select, insert, update, delete on public.cma_groups to authenticated;
grant select, insert, update, delete on public.cma_pages to authenticated;
grant select, insert, update, delete on public.cma_marketplace_items to authenticated;
grant select, insert, update, delete on public.cma_events to authenticated;
grant select, insert, update, delete on public.cma_ad_requests to authenticated;

create index if not exists cma_groups_created_at_idx on public.cma_groups (created_at desc);
create index if not exists cma_pages_created_at_idx on public.cma_pages (created_at desc);
create index if not exists cma_marketplace_items_created_at_idx on public.cma_marketplace_items (created_at desc);
create index if not exists cma_events_event_date_idx on public.cma_events (event_date asc);
create index if not exists cma_ad_requests_created_by_idx on public.cma_ad_requests (created_by, created_at desc);

-- ---------- Profile views ----------
create table if not exists public.cma_profile_views (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references auth.users (id) on delete cascade,
  viewer_id uuid not null references auth.users (id) on delete cascade,
  viewed_at timestamptz not null default now(),
  unique (profile_id, viewer_id)
);
alter table public.cma_profile_views enable row level security;
drop policy if exists "Profile views read own" on public.cma_profile_views;
create policy "Profile views read own" on public.cma_profile_views
  for select to authenticated using (auth.uid() = profile_id);
drop policy if exists "Profile views insert own" on public.cma_profile_views;
create policy "Profile views insert own" on public.cma_profile_views
  for insert to authenticated with check (auth.uid() = viewer_id);
drop policy if exists "Profile views update own" on public.cma_profile_views;
create policy "Profile views update own" on public.cma_profile_views
  for update to authenticated using (auth.uid() = viewer_id)
  with check (auth.uid() = viewer_id);
drop policy if exists "Profile views delete own" on public.cma_profile_views;
create policy "Profile views delete own" on public.cma_profile_views
  for delete to authenticated using (auth.uid() = viewer_id);
grant select, insert, update, delete on public.cma_profile_views to authenticated;

create or replace function public.cma_profile_view_count(p_profile_id uuid)
returns bigint
language sql
security definer
set search_path = public
stable
as $$
  select count(*) from public.cma_profile_views where profile_id = p_profile_id;
$$;
revoke all on function public.cma_profile_view_count(uuid) from public;
grant execute on function public.cma_profile_view_count(uuid) to authenticated;
create index if not exists cma_profile_views_profile_idx
  on public.cma_profile_views (profile_id, viewed_at desc);
create index if not exists cma_profile_views_viewer_idx
  on public.cma_profile_views (viewer_id, viewed_at desc);

-- ---------- Reel share count ----------
create table if not exists public.cma_community_shares (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.cma_community_posts(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists cma_community_shares_post_idx
  on public.cma_community_shares (post_id);
alter table public.cma_community_shares enable row level security;
drop policy if exists "cma_community_shares_select" on public.cma_community_shares;
create policy "cma_community_shares_select" on public.cma_community_shares
  for select to authenticated using (true);
drop policy if exists "cma_community_shares_insert_own" on public.cma_community_shares;
create policy "cma_community_shares_insert_own" on public.cma_community_shares
  for insert to authenticated with check (auth.uid() = user_id);
grant select, insert on public.cma_community_shares to authenticated;

-- ---------- Sounds + video post columns ----------
create table if not exists public.cma_sounds (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  audio_url text not null,
  cover_url text,
  source_type text not null default 'library'
    check (source_type in ('library', 'reel')),
  source_post_id uuid references public.cma_community_posts(id) on delete set null,
  author_id uuid,
  created_at timestamptz not null default now()
);
alter table public.cma_sounds enable row level security;
drop policy if exists "sounds read" on public.cma_sounds;
create policy "sounds read" on public.cma_sounds
  for select to authenticated using (true);
drop policy if exists "sounds insert own" on public.cma_sounds;
create policy "sounds insert own" on public.cma_sounds
  for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "sounds update own" on public.cma_sounds;
create policy "sounds update own" on public.cma_sounds
  for update to authenticated using (auth.uid() = author_id)
  with check (auth.uid() = author_id);
drop policy if exists "sounds delete own" on public.cma_sounds;
create policy "sounds delete own" on public.cma_sounds
  for delete to authenticated using (auth.uid() = author_id);
grant select, insert, update, delete on public.cma_sounds to authenticated;

alter table public.cma_community_posts
  add column if not exists sound_id uuid references public.cma_sounds(id) on delete set null,
  add column if not exists description text,
  add column if not exists thumbnail_url text,
  add column if not exists hide_reactions boolean not null default false,
  add column if not exists video_overlays jsonb,
  add column if not exists video_filter text,
  add column if not exists video_effect text,
  add column if not exists comments_enabled boolean not null default true,
  add column if not exists made_for_kids boolean not null default false;
create index if not exists cma_sounds_source_post_idx on public.cma_sounds (source_post_id);
create index if not exists cma_posts_sound_idx on public.cma_community_posts (sound_id);

-- ---------- Nexa AI chat (Messages-er pinned AI thread) ----------
create table if not exists public.cma_ai_chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New chat',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.cma_ai_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  chat_id uuid references public.cma_ai_chats(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.cma_ai_chats enable row level security;
alter table public.cma_ai_messages enable row level security;
drop policy if exists cma_ai_chats_own on public.cma_ai_chats;
create policy cma_ai_chats_own on public.cma_ai_chats
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists cma_ai_messages_own on public.cma_ai_messages;
create policy cma_ai_messages_own on public.cma_ai_messages
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.cma_ai_chats to authenticated;
grant select, insert, update, delete on public.cma_ai_messages to authenticated;
create index if not exists cma_ai_chats_user_idx on public.cma_ai_chats (user_id, updated_at desc);
create index if not exists cma_ai_messages_user_idx on public.cma_ai_messages (user_id, created_at);
create index if not exists cma_ai_messages_chat_idx on public.cma_ai_messages (chat_id, created_at);

-- ---------- Realtime (badge + chat reactions) ----------
do $$
begin
  if not exists (select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'cma_community_friendships') then
    alter publication supabase_realtime add table public.cma_community_friendships;
  end if;
  if not exists (select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'cma_community_notifications') then
    alter publication supabase_realtime add table public.cma_community_notifications;
  end if;
  if not exists (select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'cma_msg_reactions') then
    alter publication supabase_realtime add table public.cma_msg_reactions;
  end if;
end $$;
