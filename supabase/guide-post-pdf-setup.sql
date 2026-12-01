-- ============================================================
-- CMA Guide: post-er PDF (oi dhap-ei upload)
-- guide_posts table-e pdf_url column jog koro.
-- Run koro: Supabase Dashboard -> SQL Editor -> paste -> Run.
-- Verify: Table Editor-e guide_posts khule pdf_url column dekho,
--   ba SQL Editor-e chalao: select id, title, pdf_url from guide_posts limit 5;
-- ============================================================
alter table public.guide_posts add column if not exists pdf_url text;
