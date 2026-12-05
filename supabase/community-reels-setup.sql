-- ============================================================
-- CHANGE MAKER ACADEMY — COMMUNITY REELS (video posts)
-- Supabase Dashboard → SQL Editor → ei file er content Run koro.
--
-- Reels = community post-e video. Alada table na — ager
-- cma_community_posts table-ei ekta column jog holo:
--
--   media_type text ('image' | 'video', default 'image')
--
-- Purono shob post-er media_type 'image' hoye jabe, tai
-- ager post gulo thik motoi dekhabe. Video post-er video
-- file-er URL-o ager image_url column-ei thakbe.
-- RLS policy bodlano hoy nai — post-er ager niyom-i cholbe.
-- ============================================================

alter table public.cma_community_posts
  add column if not exists media_type text not null default 'image'
  check (media_type in ('image', 'video'));

create index if not exists cma_community_posts_media_type_idx
  on public.cma_community_posts (media_type, created_at desc);
