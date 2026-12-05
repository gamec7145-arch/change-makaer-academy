-- ============================================================
-- CHANGE MAKER ACADEMY — COMMUNITY STORIES (Facebook-style)
-- Supabase Dashboard → SQL Editor → ei file er content Run koro.
--
-- Story = 24 ghontar photo / choto video. Feed-er upore gol
-- circle row-e dekhabe (na dekha = lal ring, dekha = dhushor).
-- 24 ghonta por nije thekei shesh — query-te
-- expires_at > now() filter kora hoy, tai purono story ar
-- ashbe na (delete korar dorkar nai, chaile nije muche felte
-- parbe).
--
-- 1) Notun table: cma_stories
--    (user_id, media_url, media_type image|video,
--     created_at, expires_at = created_at + 24 hours)
-- 2) Notun table: cma_story_views — ke kon story dekhse
--    (story_id, user_id — ek user ek story ekbar-i)
-- ============================================================

create table if not exists public.cma_stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  media_url text not null,
  media_type text not null check (media_type in ('image', 'video')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create index if not exists cma_stories_expires_idx
  on public.cma_stories (expires_at);
create index if not exists cma_stories_user_created_idx
  on public.cma_stories (user_id, created_at desc);

alter table public.cma_stories enable row level security;

drop policy if exists "cma_stories_select" on public.cma_stories;
create policy "cma_stories_select" on public.cma_stories
  for select using (auth.role() = 'authenticated');

drop policy if exists "cma_stories_insert_own" on public.cma_stories;
create policy "cma_stories_insert_own" on public.cma_stories
  for insert with check (auth.uid() = user_id);

drop policy if exists "cma_stories_delete_own" on public.cma_stories;
create policy "cma_stories_delete_own" on public.cma_stories
  for delete using (auth.uid() = user_id);

create table if not exists public.cma_story_views (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.cma_stories(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  unique (story_id, user_id)
);

create index if not exists cma_story_views_story_idx
  on public.cma_story_views (story_id);

alter table public.cma_story_views enable row level security;

drop policy if exists "cma_story_views_select_own" on public.cma_story_views;
create policy "cma_story_views_select_own" on public.cma_story_views
  for select using (auth.uid() = user_id);

drop policy if exists "cma_story_views_insert_own" on public.cma_story_views;
create policy "cma_story_views_insert_own" on public.cma_story_views
  for insert with check (auth.uid() = user_id);
