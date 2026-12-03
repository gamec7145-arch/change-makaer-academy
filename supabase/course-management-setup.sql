-- ============================================================
-- CHANGE MAKER ACADEMY — COURSE MANAGEMENT (SSC / HSC / ADMISSION)
-- Supabase Dashboard → SQL Editor → ei file er puro content Run koro.
-- Kono secret / key ekhane likhbe na.
--
-- Admin Panel → Management → Course Management:
-- - 3-ta course-er (SSC, HSC, Admission) Value (price, ৳)
--   nirdharon / edit kora jabe (cma_course_settings).
-- - Input new code: course select (SSC/HSC/Admission) + 6-digit
--   code diye Add korle code-ta oi course-er jonno save hobe
--   (cma_course_codes). User course-e dhukar somoy (Entry pin
--   field-e) oi code-ta likhle tobei entry pabe.
-- - Code check shudhu RPC diye (check_course_code) — SECURITY
--   DEFINER, RLS bypass kore. Client theke codes table-e DIRECT
--   SELECT policy dewa hoy NAI (jate keu shob code list korte
--   na pare). Admin shob manage korte parbe (cma_admin_users).
-- - Code ekhon REUSABLE (jekono jon oi code diye dhukte parbe).
--   Admin code delete korle code-ta ar kaj korbe na.
-- ============================================================

-- ---------- 1) Course Value (price) ----------
create table if not exists public.cma_course_settings (
  course text primary key check (course in ('ssc', 'hsc', 'admission')),
  value numeric not null default 0 check (value >= 0),
  updated_at timestamptz not null default now()
);

insert into public.cma_course_settings (course, value)
values ('ssc', 0), ('hsc', 0), ('admission', 0)
on conflict (course) do nothing;

-- ---------- 2) Entry codes (6-digit, per course) ----------
create table if not exists public.cma_course_codes (
  id uuid primary key default gen_random_uuid(),
  course text not null check (course in ('ssc', 'hsc', 'admission')),
  code text not null check (code ~ '^[0-9]{6}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (course, code)
);
create index if not exists cma_course_codes_course_idx
  on public.cma_course_codes (course, code);

-- ---------- 3) Row Level Security (admin-only) ----------
alter table public.cma_course_settings enable row level security;
alter table public.cma_course_codes enable row level security;

-- settings: admin shob korte parbe (select/insert/update).
drop policy if exists "cma_course_settings_admin" on public.cma_course_settings;
create policy "cma_course_settings_admin" on public.cma_course_settings
  for all using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  ) with check (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );

-- codes: admin shob korte parbe (select/insert/delete).
-- Student (anon/authenticated) DIRECT select korte parbe NA —
-- code check shudhu RPC diye.
drop policy if exists "cma_course_codes_admin" on public.cma_course_codes;
create policy "cma_course_codes_admin" on public.cma_course_codes
  for all using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  ) with check (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );

-- ---------- 4) RPC: check_course_code ----------
-- Course-er jonno dewa code-ta thik kina check kore.
-- Guest student-o enroll-er somoy chalate parbe (anon).
create or replace function public.check_course_code(
  p_course text,
  p_code text
)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.cma_course_codes
    where course = p_course
      and code = p_code
      and is_active = true
  );
$$;

revoke execute on function public.check_course_code(text, text) from public;
grant execute on function public.check_course_code(text, text) to anon, authenticated;

-- ============================================================
-- SQL run korar por: Admin Panel → Management → Course
-- Management-e Value + code manage kora jabe; student enroll
-- form (SSC/HSC/Admission) Entry pin RPC diye check korbe.
-- ============================================================
