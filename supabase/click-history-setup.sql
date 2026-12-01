-- Click History: website/app-e ke kun section-e click korse, shetar log.
-- js/click-track.js prottek click ekhane insert kore; Admin Panel-er
-- Dashboard > Click History-te graph akare dekha jay.
-- Supabase Dashboard > SQL Editor-e run koro.

create table if not exists public.cma_click_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  user_email text,
  section text not null,
  label text,
  page text,
  created_at timestamptz not null default now()
);

alter table public.cma_click_events enable row level security;

-- Log lekha: login kora ba na-kora — je keu click korlei insert korte parbe.
drop policy if exists "cma_click_events_insert_any" on public.cma_click_events;
create policy "cma_click_events_insert_any" on public.cma_click_events
  for insert to anon, authenticated with check (true);

-- Porha: shudhu admin (cma_admin_users-e thaka user).
drop policy if exists "cma_click_events_select_admin" on public.cma_click_events;
create policy "cma_click_events_select_admin" on public.cma_click_events
  for select to authenticated
  using (exists (select 1 from public.cma_admin_users where user_id = auth.uid()));

-- v2 (2026-12-02): drill-down-er jonno kon jinish-e click holo (video id,
-- class/subject, SSC/HSC/Admission) — sheta item column-e thake.
-- NOTE: item index-er AGE alter kora lage, na hole notun DB-te
-- "column 'item' does not exist" (42703) ashe.
alter table public.cma_click_events
  add column if not exists item text;

create index if not exists cma_click_events_created_idx
  on public.cma_click_events (created_at desc);
create index if not exists cma_click_events_section_idx
  on public.cma_click_events (section);
create index if not exists cma_click_events_item_idx
  on public.cma_click_events (item);
