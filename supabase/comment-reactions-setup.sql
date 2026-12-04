-- ============================================================
-- CHANGE MAKER ACADEMY — COMMENT REACTIONS (Facebook-style)
-- Supabase Dashboard → SQL Editor → ei file er content Run koro.
--
-- Post-er moto comment-eo Facebook-style react: choto Like
-- button, long-press-e 6 emoji (like, love, haha, wow, sad,
-- angry), corner-e choto badge, click korle ke ke dise.
--
-- 1) Notun table: cma_community_comment_reactions
--    (comment_id, user_id, reaction_type) — ek user ek
--    comment-e ekta-i reaction dite parbe.
-- 2) Post-er cma_community_reactions table-er reaction_type
--    check (jodi thake) 6 emoji-te barano holo (sad, angry jog).
-- ============================================================

create table if not exists public.cma_community_comment_reactions (
  id uuid primary key default gen_random_uuid(),
  comment_id uuid not null references public.cma_community_comments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reaction_type text not null check (reaction_type in ('like','love','haha','wow','sad','angry')),
  created_at timestamptz not null default now(),
  unique (comment_id, user_id)
);

alter table public.cma_community_comment_reactions enable row level security;

drop policy if exists "cma_comment_reactions_select" on public.cma_community_comment_reactions;
create policy "cma_comment_reactions_select" on public.cma_community_comment_reactions
  for select using (auth.role() = 'authenticated');

drop policy if exists "cma_comment_reactions_insert_own" on public.cma_community_comment_reactions;
create policy "cma_comment_reactions_insert_own" on public.cma_community_comment_reactions
  for insert with check (auth.uid() = user_id);

drop policy if exists "cma_comment_reactions_update_own" on public.cma_community_comment_reactions;
create policy "cma_comment_reactions_update_own" on public.cma_community_comment_reactions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "cma_comment_reactions_delete_own" on public.cma_community_comment_reactions;
create policy "cma_comment_reactions_delete_own" on public.cma_community_comment_reactions
  for delete using (auth.uid() = user_id);

-- Post reactions: shobai shobar reaction dekhte parbe
-- (count + ke ke dise — who-reacted list-er jonno dorkar).
drop policy if exists "cma_community_reactions_select" on public.cma_community_reactions;
create policy "cma_community_reactions_select" on public.cma_community_reactions
  for select using (auth.role() = 'authenticated');

-- Post reactions: sad + angry jog (purono check thakle age sorano)
do $$
declare
  r record;
begin
  for r in
    select conname
    from pg_constraint
    where conrelid = 'public.cma_community_reactions'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%reaction_type%'
  loop
    execute 'alter table public.cma_community_reactions drop constraint ' || quote_ident(r.conname);
  end loop;
end $$;

alter table public.cma_community_reactions
  drop constraint if exists cma_community_reactions_type_check;

alter table public.cma_community_reactions
  add constraint cma_community_reactions_type_check
  check (reaction_type in ('like','love','haha','wow','sad','angry'));
