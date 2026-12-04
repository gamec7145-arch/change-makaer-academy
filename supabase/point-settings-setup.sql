-- ============================================================
-- CMA Point Settings — kun section-e koto point, admin bodlate pare
-- Admin Panel > Management > Point Management > Point Value tab
-- theke value bodlano jay; student client (points.js / account.js /
-- community) ekhan theke pore — hardcoded 100/20/10/500/10 ar na.
--
-- RUN ORDER: ei file-ta AGE chalao, tarpor points-setup.sql
-- (request_redeem settings table theke min/rate pore).
--
-- Keys:
--   video_points           — Video bundle: puro video + comment (default 100)
--   post_points            — Community post (default 20)
--   comment_points         — Community comment (default 10)
--   redeem_min_points      — Redeem minimum point (default 500)
--   redeem_points_per_taka — Redeem: 1 takar jonno koto point (default 10)
-- Exam-er point fixed niyom (joto percent, toto point) — settings-e nai.
-- Ranking gift-er point (50 / 100) gift option-e fixed — settings-e nai.
-- ============================================================

create table if not exists public.cma_point_settings (
  key text primary key,
  value numeric not null check (value > 0),
  label text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.cma_point_settings (key, value, label) values
  ('video_points', 100, 'Video — puro video + comment'),
  ('post_points', 20, 'Community post'),
  ('comment_points', 10, 'Community comment'),
  ('redeem_min_points', 500, 'Redeem minimum point'),
  ('redeem_points_per_taka', 10, 'Redeem — 1 takar jonno koto point')
on conflict (key) do nothing;

-- updated_at auto
create or replace function public.cma_point_settings_touch()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists cma_point_settings_touch on public.cma_point_settings;
create trigger cma_point_settings_touch before update on public.cma_point_settings
  for each row execute function public.cma_point_settings_touch();

alter table public.cma_point_settings enable row level security;

-- SELECT: shobai porte parbe (student client value pore)
drop policy if exists "cma_point_settings_read" on public.cma_point_settings;
create policy "cma_point_settings_read" on public.cma_point_settings
  for select using (true);

-- INSERT / UPDATE / DELETE: shudhu admin (cma_admin_users)
drop policy if exists "cma_point_settings_admin" on public.cma_point_settings;
create policy "cma_point_settings_admin" on public.cma_point_settings
  for all using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  ) with check (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );
