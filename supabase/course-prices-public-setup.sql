-- ============================================================
-- CHANGE MAKER ACADEMY — COURSE PRICES PUBLIC READ
-- Supabase Dashboard → SQL Editor → ei file er content Run koro.
--
-- Course-er Value (price) homepage-er Game Changer 2.0 card-e
-- dekhate hobe, tai student (anon) cma_course_settings SELECT
-- korte parbe (shudhu read). Write (insert/update/delete)
-- ekhono shudhu admin (cma_admin_users) korte parbe.
-- ============================================================

drop policy if exists "cma_course_settings_select_public" on public.cma_course_settings;
create policy "cma_course_settings_select_public" on public.cma_course_settings
  for select using (true);
