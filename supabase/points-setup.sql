-- ============================================================
-- CHANGE MAKER ACADEMY — POINT SYSTEM SETUP
-- Supabase Dashboard → SQL Editor → ei file er puro content Run koro.
-- Kono secret / key ekhane likhbe na.
--
-- Point joma hoy shudhu RPC (claim_points / request_redeem /
-- decide_redeem) diye — SECURITY DEFINER function, RLS bypass kore
-- atomic kaj kore. Client theke ledger / claims e DIRECT INSERT
-- policy dewa hoy NAI — na hole je keu nijeke point dite parto.
-- ============================================================

-- ---------- 1) Point ledger (shob + / - point er hisab) ----------
create table if not exists public.cma_point_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  source_type text,
  source_id text,
  points int not null,
  created_at timestamptz not null default now()
);
create index if not exists cma_point_ledger_user_idx
  on public.cma_point_ledger (user_id);

-- ---------- 2) Claims (ek source theke ekbar-i claim) ----------
-- exam / video / post / comment / video_comment — prottek
-- (user, source_type, source_id) ekbar-i claim kora jay.
create table if not exists public.cma_point_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  source_type text not null,
  source_id text not null,
  points int not null,
  created_at timestamptz not null default now(),
  unique (user_id, source_type, source_id)
);
create index if not exists cma_point_claims_user_idx
  on public.cma_point_claims (user_id);

-- ---------- 3) Redeem requests (Point Redeem) ----------
create table if not exists public.cma_point_redeems (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  user_email text,
  user_name text,
  points int not null,
  taka numeric not null,
  method text not null check (method in ('bkash', 'nagad')),
  number text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'cancelled')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index if not exists cma_point_redeems_user_idx
  on public.cma_point_redeems (user_id);
create index if not exists cma_point_redeems_status_idx
  on public.cma_point_redeems (status, created_at desc);

-- ---------- 4) Exam video comments (prottek comment-e 20 point) ----------
-- video_key = courseId + ':' + videoId (exam video) — watch gift er
-- source_id-r sathe milano. Free class / admission er comment
-- alada table-e (free_comments / admission_comments) thake, kintu
-- claim key shob jaigatei comment-er id diyei hoy.
create table if not exists public.cma_video_comments (
  id uuid primary key default gen_random_uuid(),
  video_key text not null,
  user_id uuid not null,
  user_name text,
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists cma_video_comments_key_idx
  on public.cma_video_comments (video_key, created_at desc);

-- ---------- 5) Row Level Security ----------
alter table public.cma_point_ledger enable row level security;
alter table public.cma_point_claims enable row level security;
alter table public.cma_point_redeems enable row level security;
alter table public.cma_video_comments enable row level security;

-- ledger: nijer row dekhte parbe; INSERT policy NEI (shudhu RPC).
drop policy if exists "cma_point_ledger_select_own" on public.cma_point_ledger;
create policy "cma_point_ledger_select_own" on public.cma_point_ledger
  for select using (auth.uid() = user_id);
drop policy if exists "cma_point_ledger_select_admin" on public.cma_point_ledger;
create policy "cma_point_ledger_select_admin" on public.cma_point_ledger
  for select using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );

-- claims: nijer row dekhte parbe; INSERT policy NEI (shudhu RPC).
drop policy if exists "cma_point_claims_select_own" on public.cma_point_claims;
create policy "cma_point_claims_select_own" on public.cma_point_claims
  for select using (auth.uid() = user_id);
drop policy if exists "cma_point_claims_select_admin" on public.cma_point_claims;
create policy "cma_point_claims_select_admin" on public.cma_point_claims
  for select using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );

-- redeems: nijer row insert + select; admin shob dekhte + update korte parbe.
-- (INSERT policy thakleo point kata shudhu request_redeem RPC diye hoy;
-- decide_redeem approve-er age ledger-e kata ache kina check kore.)
drop policy if exists "cma_point_redeems_insert_own" on public.cma_point_redeems;
create policy "cma_point_redeems_insert_own" on public.cma_point_redeems
  for insert with check (auth.uid() = user_id);
drop policy if exists "cma_point_redeems_select_own" on public.cma_point_redeems;
create policy "cma_point_redeems_select_own" on public.cma_point_redeems
  for select using (auth.uid() = user_id);
drop policy if exists "cma_point_redeems_select_admin" on public.cma_point_redeems;
create policy "cma_point_redeems_select_admin" on public.cma_point_redeems
  for select using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );
drop policy if exists "cma_point_redeems_update_admin" on public.cma_point_redeems;
create policy "cma_point_redeems_update_admin" on public.cma_point_redeems
  for update using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  ) with check (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );

-- video_comments: login kora user nijer comment dite parbe, shobai dekhte parbe.
drop policy if exists "cma_video_comments_insert_own" on public.cma_video_comments;
create policy "cma_video_comments_insert_own" on public.cma_video_comments
  for insert with check (auth.uid() = user_id);
drop policy if exists "cma_video_comments_select_all" on public.cma_video_comments;
create policy "cma_video_comments_select_all" on public.cma_video_comments
  for select using (true);

-- ---------- 6) RPC: claim_points ----------
-- Ek source theke ekbar-i point — second time {ok:false, already_claimed:true}.
-- Exam hole age cma_exam_results-e row ache kina check kore (result
-- save na hole claim hobe na — saveExamResult insert hoy result
-- dekhanor shathe shathe, tai client 6s porjonto wait kore).
create or replace function public.claim_points(
  p_source_type text,
  p_source_id text,
  p_points int
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_balance int := 0;
  v_claim_id uuid;
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'login-lagbe');
  end if;
  if p_points is null or p_points <= 0 then
    return jsonb_build_object('ok', false, 'error', 'point-thik-na');
  end if;

  if p_source_type = 'exam' then
    if not exists (
      select 1 from public.cma_exam_results
      where user_id = v_user and exam_id = p_source_id
    ) then
      return jsonb_build_object('ok', false, 'error', 'exam-result-pawa-jayni');
    end if;
  end if;

  insert into public.cma_point_claims (user_id, source_type, source_id, points)
  values (v_user, p_source_type, p_source_id, p_points)
  on conflict (user_id, source_type, source_id) do nothing
  returning id into v_claim_id;

  if v_claim_id is null then
    select coalesce(sum(points), 0) into v_balance
      from public.cma_point_ledger where user_id = v_user;
    return jsonb_build_object('ok', false, 'already_claimed', true, 'balance', v_balance);
  end if;

  insert into public.cma_point_ledger (user_id, source_type, source_id, points)
  values (v_user, p_source_type, p_source_id, p_points);

  select coalesce(sum(points), 0) into v_balance
    from public.cma_point_ledger where user_id = v_user;
  return jsonb_build_object('ok', true, 'balance', v_balance);
end;
$$;

-- ---------- 7) RPC: request_redeem ----------
-- Redeem minimum + rate Admin > Point Management > Point Value theke
-- ashe (cma_point_settings: redeem_min_points / redeem_points_per_taka);
-- table na thakle default 500 / 10. Taka server-ei hisab kore milay;
-- number 11 digit, 01 diye shuru; balance kom hole error.
-- Point ekhanei kete newa hoy (ledger-e -points) — admin approve
-- korle ar kata hoy na, cancel korle ferot jay.
create or replace function public.request_redeem(
  p_points int,
  p_taka numeric,
  p_method text,
  p_number text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_email text;
  v_name text;
  v_balance int := 0;
  v_redeem_id uuid;
  v_min int := 500;
  v_rate numeric := 10;
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'login-lagbe');
  end if;
  -- Point Value theke min/rate poro (table na thakle default thakbe)
  begin
    select coalesce((select value from public.cma_point_settings where key = 'redeem_min_points'), 500) into v_min;
  exception when undefined_table then v_min := 500;
  end;
  begin
    select coalesce((select value from public.cma_point_settings where key = 'redeem_points_per_taka'), 10) into v_rate;
  exception when undefined_table then v_rate := 10;
  end;
  if p_points is null or p_points < v_min then
    return jsonb_build_object('ok', false, 'error', 'min-500');
  end if;
  if p_method is null or p_method not in ('bkash', 'nagad') then
    return jsonb_build_object('ok', false, 'error', 'method-thik-na');
  end if;
  if p_number is null or p_number !~ '^01[3-9][0-9]{8}$' then
    return jsonb_build_object('ok', false, 'error', 'number-thik-na');
  end if;
  if p_taka is null or p_taka <> floor(p_points / v_rate) then
    return jsonb_build_object('ok', false, 'error', 'taka-thik-na');
  end if;

  select coalesce(sum(points), 0) into v_balance
    from public.cma_point_ledger where user_id = v_user;
  if v_balance < p_points then
    return jsonb_build_object('ok', false, 'error', 'balance-kom', 'balance', v_balance);
  end if;

  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', split_part(u.email, '@', 1))
    into v_email, v_name
    from auth.users u where u.id = v_user;

  insert into public.cma_point_redeems
    (user_id, user_email, user_name, points, taka, method, number, status)
  values (v_user, v_email, v_name, p_points, p_taka, p_method, p_number, 'pending')
  returning id into v_redeem_id;

  insert into public.cma_point_ledger (user_id, source_type, source_id, points)
  values (v_user, 'redeem', v_redeem_id::text, -p_points);

  select coalesce(sum(points), 0) into v_balance
    from public.cma_point_ledger where user_id = v_user;
  return jsonb_build_object('ok', true, 'redeem_id', v_redeem_id, 'balance', v_balance);
end;
$$;

-- ---------- 8) RPC: decide_redeem (admin) ----------
-- Shudhu cma_admin_users-er keu call korte parbe. Pending chara
-- onno status hole error. Approve-er age check kore je request-er
-- somoy point kata hoyeche kina (ledger-e 'redeem' row) — na thakle
-- approve hobe na (direct insert kore fake request banano jabe na).
-- Cancel korle point ledger-e ferot jay (redeem_refund).
create or replace function public.decide_redeem(
  p_redeem_id uuid,
  p_approve boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := auth.uid();
  r record;
  v_has_deduction boolean := false;
  v_status text;
begin
  if v_admin is null or not exists (
    select 1 from public.cma_admin_users where user_id = v_admin
  ) then
    return jsonb_build_object('ok', false, 'error', 'admin-na');
  end if;

  select * into r from public.cma_point_redeems where id = p_redeem_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'redeem-pawa-jayni');
  end if;
  if r.status <> 'pending' then
    return jsonb_build_object('ok', false, 'error', 'agei-decide-hoise', 'status', r.status);
  end if;

  if p_approve then
    select exists (
      select 1 from public.cma_point_ledger
      where user_id = r.user_id
        and source_type = 'redeem'
        and source_id = p_redeem_id::text
        and points = -r.points
    ) into v_has_deduction;
    if not v_has_deduction then
      return jsonb_build_object('ok', false, 'error', 'point-kata-hoyni');
    end if;
    v_status := 'approved';
  else
    v_status := 'cancelled';
  end if;

  update public.cma_point_redeems
    set status = v_status, decided_at = now()
    where id = p_redeem_id;

  if not p_approve then
    insert into public.cma_point_ledger (user_id, source_type, source_id, points)
    values (r.user_id, 'redeem_refund', p_redeem_id::text, r.points);
  end if;

  return jsonb_build_object(
    'ok', true, 'status', v_status, 'user_id', r.user_id,
    'points', r.points, 'taka', r.taka, 'method', r.method, 'number', r.number
  );
end;
$$;

-- RPC gulo shudhu login kora user chalate parbe (anon na).
revoke execute on function public.claim_points(text, text, int) from public;
grant execute on function public.claim_points(text, text, int) to authenticated;
revoke execute on function public.request_redeem(int, numeric, text, text) from public;
grant execute on function public.request_redeem(int, numeric, text, text) to authenticated;
revoke execute on function public.decide_redeem(uuid, boolean) from public;
grant execute on function public.decide_redeem(uuid, boolean) to authenticated;

-- ============================================================
-- PORER DHAP (Dashboard-e, SQL-er pore):
-- 1) Database → Webhooks → Create webhook:
--    Table: cma_point_redeems, Events: INSERT
--    URL: https://egldvxcwtdpqbjreojsq.supabase.co/functions/v1/send-push
--    Method: POST, Header: x-push-secret = PUSH_WEBHOOK_SECRET
--    (Redeem request ashle shob admin-er phone-e notification jabe.)
-- 2) Edge Function send-push redeploy (notify_admins support soho).
-- ============================================================
