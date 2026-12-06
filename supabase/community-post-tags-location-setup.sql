-- ============================================================
-- CHANGE MAKER ACADEMY — CREATE POST: TAG PEOPLE + CHECK IN
-- Supabase Dashboard → SQL Editor → ei file er content Run koro.
--
-- Create Post screen theke post-e manush tag kora ar jayga
-- (check in) jog kora jabe. Alada table na — ager
-- cma_community_posts table-ei duita column jog holo:
--
--   tagged_user_ids uuid[] (tag kora user-der id, default {})
--   location text (check in-er jaygar naam, khali thakte pare)
--
-- Purono shob post-er tagged_user_ids '{}' ar location NULL
-- hoye jabe, tai ager post gulo thik motoi dekhabe.
-- RLS policy bodlano hoy nai — post-er ager niyom-i cholbe.
-- ============================================================

alter table public.cma_community_posts
  add column if not exists tagged_user_ids uuid[] not null default '{}',
  add column if not exists location text;
