-- ============================================================
-- CHANGE MAKER ACADEMY — GAME CHANGER 2.0 ENROLLMENT: ENTRY PIN
-- Supabase Dashboard → SQL Editor → ei file er content Run koro.
--
-- Game Changer 2.0 (Free Courses) information form-e ekhon
-- "তোমার এন্ট্রি পিন" field thakbe (shudhu course gulotei).
-- Pin-ta free_enrollments.entry_pin-e save hobe.
-- ============================================================

alter table public.free_enrollments
add column if not exists entry_pin text;
