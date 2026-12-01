-- ============================================================
-- Change Maker Academy — OMR Checker + Coaching Management
-- Supabase Dashboard → SQL Editor-e run koro.
-- Table: cma_batches, cma_batch_students, cma_fee_payments,
--        cma_omr_results
-- RLS: shudhu admin (cma_admin_users-e jara ache) select/insert/
-- update/delete korte parbe. Hazira/attendance-er kono table nai.
-- ============================================================

-- ---------- 1) Batches ----------
create table if not exists public.cma_batches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  class_name text,
  subject text,
  monthly_fee numeric not null default 0,
  created_by uuid,
  created_at timestamptz not null default now()
);

-- ---------- 2) Batch students ----------
create table if not exists public.cma_batch_students (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.cma_batches(id) on delete cascade,
  name text not null,
  phone text,
  roll text,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists cma_batch_students_batch_idx
  on public.cma_batch_students (batch_id);

-- ---------- 3) Fee payments ----------
create table if not exists public.cma_fee_payments (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.cma_batches(id) on delete cascade,
  student_id uuid not null references public.cma_batch_students(id) on delete cascade,
  student_name text not null default '',
  month text not null,
  amount numeric not null,
  method text not null default 'cash',
  receipt_no text not null unique,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists cma_fee_payments_batch_idx
  on public.cma_fee_payments (batch_id);
create index if not exists cma_fee_payments_student_idx
  on public.cma_fee_payments (student_id);

-- ---------- 4) OMR results ----------
create table if not exists public.cma_omr_results (
  id uuid primary key default gen_random_uuid(),
  exam_post_id text not null,
  exam_title text not null default '',
  student_name text not null,
  roll text,
  answers text not null default '',
  correct int not null default 0,
  total int not null default 0,
  percent int not null default 0,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists cma_omr_results_exam_idx
  on public.cma_omr_results (exam_post_id);

-- ---------- 5) Row Level Security (admin-only) ----------
alter table public.cma_batches enable row level security;
alter table public.cma_batch_students enable row level security;
alter table public.cma_fee_payments enable row level security;
alter table public.cma_omr_results enable row level security;

-- helper: admin check (proti policy-te use hoy)
-- exists (select 1 from public.cma_admin_users where user_id = auth.uid())

drop policy if exists "cma_batches_admin_all" on public.cma_batches;
create policy "cma_batches_admin_all" on public.cma_batches
  for all using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  ) with check (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );

drop policy if exists "cma_batch_students_admin_all" on public.cma_batch_students;
create policy "cma_batch_students_admin_all" on public.cma_batch_students
  for all using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  ) with check (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );

drop policy if exists "cma_fee_payments_admin_all" on public.cma_fee_payments;
create policy "cma_fee_payments_admin_all" on public.cma_fee_payments
  for all using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  ) with check (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );

drop policy if exists "cma_omr_results_admin_all" on public.cma_omr_results;
create policy "cma_omr_results_admin_all" on public.cma_omr_results
  for all using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  ) with check (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );
