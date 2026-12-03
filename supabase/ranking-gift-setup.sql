-- ============================================================
-- CHANGE MAKER ACADEMY — WEEKLY TOP-3 RANKING GIFT / REWARD
-- Supabase Dashboard → SQL Editor → ei file er puro content Run koro.
-- Kono secret / key ekhane likhbe na.
--
-- Niyom (user-er plan, 2026-12-04):
-- - Ranking-e (jekono class/subject) Top 3-e uthle detail card-e
--   X-er pashe gol gift box ashbe. Click korle 6-ta card ULTO
--   (face-down) ashbe — ekta chaple flip hoye gift ber hobe.
--   6-ta gift: 50 point / Creator 1 din / 100 point /
--   50% off course / Share your story / Profile banner-e.
-- - Flip-er por click korle gift show + pin hoye card-e atke
--   thakbe sara week. Week: Friday rat 12:00 AM theke porer
--   Friday rat 12:00 AM porjonto (Friday rat 12 = Saturday
--   00:00 Asia/Dhaka). Card-e countdown timer thakbe.
-- - Rule ektai: Keep your position. Rank theke pore gele
--   "Return to the rank" dekhabe, timer choltei thakbe;
--   Friday rat 12-tar age rank-e fire ashle claim kora jabe.
-- - Friday rat 12-tay gift glow korbe → click korle claim:
--   * 50/100 point → auto account point-e add (claim_points-er
--     moto ledger + claims, source_type='ranking_gift').
--   * Creator 1 din → claim-er somoy theke 24 ghonta Creator
--     Panel-e post (creator panel cma_ranking_gifts check kore).
--   * 50% off → stored discount grant (ekhon paid course nei,
--     pore add hole apply hobe).
--   * Share your story → claim-er somoy video link form
--     (YouTube unlisted link) + submit → admin-e msg jabe.
--   * Profile banner → claim-e admin-e msg jabe
--     (profile info + rank + details).
-- - Admin: Management-er vitore Gift Management section-e
--   cma_gift_claims-er msg-gula dekhabe.
--
-- Point-er motoi: pick/claim shudhu RPC diye — SECURITY DEFINER,
-- RLS bypass kore atomic kaj kore. Client theke gift/claims table-e
-- DIRECT INSERT/UPDATE policy dewa hoy NAI.
-- ============================================================

-- ---------- 1) Week helper ----------
-- Current week-er shuru: shobcheye kacher Saturday 00:00
-- (Asia/Dhaka) — karon "Friday rat 12" mane Friday shesh howar
-- midnight, mane Saturday 00:00. Week shesh: +7 din.
create or replace function public.cma_ranking_week_start()
returns timestamptz
language sql
stable
as $$
  select (
    date_trunc('day', (now() at time zone 'Asia/Dhaka'))
    - (((extract(dow from (now() at time zone 'Asia/Dhaka'))::int + 1) % 7)
       || ' days')::interval
  ) at time zone 'Asia/Dhaka';
$$;

-- ---------- 2) Weekly gift picks ----------
create table if not exists public.cma_ranking_gifts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  week_start timestamptz not null,
  class_no text not null,
  subject text not null,
  rank int not null,
  gift_type text not null check (gift_type in
    ('points50', 'creator', 'points100', 'discount50', 'story', 'banner')),
  status text not null default 'picked'
    check (status in ('picked', 'claimed', 'expired')),
  picked_at timestamptz not null default now(),
  claimed_at timestamptz,
  claim_details jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, week_start, class_no, subject)
);
create index if not exists cma_ranking_gifts_user_idx
  on public.cma_ranking_gifts (user_id, week_start desc);
create index if not exists cma_ranking_gifts_week_idx
  on public.cma_ranking_gifts (week_start desc);

-- ---------- 3) Gift claim messages (admin Gift Management) ----------
create table if not exists public.cma_gift_claims (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.cma_ranking_gifts(id),
  user_id uuid not null,
  user_name text,
  user_email text,
  member_id text,
  gift_type text not null,
  class_no text,
  subject text,
  rank int,
  details jsonb,
  status text not null default 'pending'
    check (status in ('pending', 'reviewed', 'done')),
  created_at timestamptz not null default now()
);
create index if not exists cma_gift_claims_status_idx
  on public.cma_gift_claims (status, created_at desc);
create index if not exists cma_gift_claims_user_idx
  on public.cma_gift_claims (user_id);

-- ---------- 4) Row Level Security ----------
alter table public.cma_ranking_gifts enable row level security;
alter table public.cma_gift_claims enable row level security;

-- gifts: nijer row dekhte parbe (picker/pin/timer/claim UI-er jonno);
-- admin shob dekhte parbe. INSERT/UPDATE policy NEI (shudhu RPC).
drop policy if exists "cma_ranking_gifts_select_own" on public.cma_ranking_gifts;
create policy "cma_ranking_gifts_select_own" on public.cma_ranking_gifts
  for select using (auth.uid() = user_id);
drop policy if exists "cma_ranking_gifts_select_admin" on public.cma_ranking_gifts;
create policy "cma_ranking_gifts_select_admin" on public.cma_ranking_gifts
  for select using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );

-- claims: nijer row dekhte parbe; admin shob dekhte + status
-- update korte parbe. INSERT policy NEI (shudhu claim RPC).
drop policy if exists "cma_gift_claims_select_own" on public.cma_gift_claims;
create policy "cma_gift_claims_select_own" on public.cma_gift_claims
  for select using (auth.uid() = user_id);
drop policy if exists "cma_gift_claims_select_admin" on public.cma_gift_claims;
create policy "cma_gift_claims_select_admin" on public.cma_gift_claims
  for select using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );
drop policy if exists "cma_gift_claims_update_admin" on public.cma_gift_claims;
create policy "cma_gift_claims_update_admin" on public.cma_gift_claims
  for update using (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  ) with check (
    exists (select 1 from public.cma_admin_users where user_id = auth.uid())
  );

-- ---------- 5) RPC: pick_ranking_gift ----------
-- Ek week-e ek class+subject-e ekbar-i gift pick kora jay.
-- Second time {ok:false, already:true, gift} ferot jabe.
create or replace function public.pick_ranking_gift(
  p_class_no text,
  p_subject text,
  p_rank int,
  p_gift_type text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_week timestamptz := public.cma_ranking_week_start();
  v_gift_id uuid;
  v_existing record;
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'login-lagbe');
  end if;
  if p_class_no is null or p_class_no = '' or p_subject is null or p_subject = '' then
    return jsonb_build_object('ok', false, 'error', 'class-subject-lagbe');
  end if;
  if p_rank is null or p_rank < 1 or p_rank > 3 then
    return jsonb_build_object('ok', false, 'error', 'rank-top3-lagbe');
  end if;
  if p_gift_type is null or p_gift_type not in
    ('points50', 'creator', 'points100', 'discount50', 'story', 'banner') then
    return jsonb_build_object('ok', false, 'error', 'gift-thik-na');
  end if;

  select * into v_existing from public.cma_ranking_gifts
  where user_id = v_user and week_start = v_week
    and class_no = p_class_no and subject = p_subject;
  if found then
    return jsonb_build_object(
      'ok', false, 'already', true, 'gift_id', v_existing.id,
      'gift_type', v_existing.gift_type, 'status', v_existing.status,
      'week_start', v_existing.week_start
    );
  end if;

  insert into public.cma_ranking_gifts
    (user_id, week_start, class_no, subject, rank, gift_type)
  values (v_user, v_week, p_class_no, p_subject, p_rank, p_gift_type)
  returning id into v_gift_id;

  return jsonb_build_object(
    'ok', true, 'gift_id', v_gift_id, 'week_start', v_week
  );
end;
$$;

-- ---------- 6) RPC: claim_ranking_gift ----------
-- Gift claim: week shesh (Friday rat 12) howar por, ar user
-- ekhono Top 3-e thakle (client check kore) claim kora jay.
-- Claim window: current week + ager week (2 week-er beshi purono
-- gift claim hobe na — expired).
-- * points50/points100 → point ledger-e add (idempotent:
--   cma_point_claims unique key, source_type='ranking_gift').
-- * creator/discount50/story/banner → cma_gift_claims-e admin
--   msg insert (story-te video_url lagbei).
create or replace function public.claim_ranking_gift(
  p_gift_id uuid,
  p_details jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_week timestamptz := public.cma_ranking_week_start();
  g record;
  v_points int := 0;
  v_claim_id uuid;
  v_balance int := 0;
  v_email text;
  v_name text;
  v_member text;
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'login-lagbe');
  end if;
  if p_gift_id is null then
    return jsonb_build_object('ok', false, 'error', 'gift-lagbe');
  end if;

  select * into g from public.cma_ranking_gifts where id = p_gift_id;
  if not found or g.user_id <> v_user then
    return jsonb_build_object('ok', false, 'error', 'gift-pawa-jayni');
  end if;
  if g.status = 'claimed' then
    return jsonb_build_object('ok', false, 'already_claimed', true);
  end if;
  if g.status <> 'picked' then
    return jsonb_build_object('ok', false, 'error', 'gift-expired');
  end if;
  -- Week shesh hoy nai (ekhono claim-er somoy hoy nai), ba
  -- 2 week-er beshi purono gift.
  if g.week_start + interval '7 days' > now() then
    return jsonb_build_object('ok', false, 'error', 'week-shesh-hoyni');
  end if;
  if g.week_start < v_week - interval '7 days' then
    update public.cma_ranking_gifts
      set status = 'expired', updated_at = now() where id = p_gift_id;
    return jsonb_build_object('ok', false, 'error', 'gift-expired');
  end if;

  if g.gift_type = 'story' then
    if p_details is null or coalesce(p_details ->> 'video_url', '') = '' then
      return jsonb_build_object('ok', false, 'error', 'video-link-lagbe');
    end if;
  end if;

  update public.cma_ranking_gifts
    set status = 'claimed', claimed_at = now(),
        claim_details = coalesce(p_details, '{}'::jsonb),
        updated_at = now()
    where id = p_gift_id;

  -- ----- points: ledger-e add -----
  if g.gift_type in ('points50', 'points100') then
    v_points := case when g.gift_type = 'points100' then 100 else 50 end;

    insert into public.cma_point_claims (user_id, source_type, source_id, points)
    values (v_user, 'ranking_gift', p_gift_id::text, v_points)
    on conflict (user_id, source_type, source_id) do nothing
    returning id into v_claim_id;

    if v_claim_id is not null then
      insert into public.cma_point_ledger (user_id, source_type, source_id, points)
      values (v_user, 'ranking_gift', p_gift_id::text, v_points);
    end if;

    select coalesce(sum(points), 0) into v_balance
      from public.cma_point_ledger where user_id = v_user;
    return jsonb_build_object(
      'ok', true, 'gift_type', g.gift_type,
      'points', v_points, 'balance', v_balance
    );
  end if;

  -- ----- onno gift: admin-e msg -----
  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name',
                  split_part(u.email, '@', 1))
    into v_email, v_name
    from auth.users u where u.id = v_user;
  v_member := upper(substr(v_user::text, 1, 8));

  insert into public.cma_gift_claims
    (gift_id, user_id, user_name, user_email, member_id,
     gift_type, class_no, subject, rank, details)
  values (p_gift_id, v_user, v_name, v_email, v_member,
          g.gift_type, g.class_no, g.subject, g.rank,
          coalesce(p_details, '{}'::jsonb));

  return jsonb_build_object('ok', true, 'gift_type', g.gift_type);
end;
$$;

-- RPC gulo shudhu login kora user chalate parbe (anon na).
revoke execute on function public.cma_ranking_week_start() from public;
grant execute on function public.cma_ranking_week_start() to authenticated;
revoke execute on function public.pick_ranking_gift(text, text, int, text) from public;
grant execute on function public.pick_ranking_gift(text, text, int, text) to authenticated;
revoke execute on function public.claim_ranking_gift(uuid, jsonb) from public;
grant execute on function public.claim_ranking_gift(uuid, jsonb) to authenticated;

-- ============================================================
-- SQL run korar por: site-er ranking gift UI (js/ranking-gift.js)
-- ei table/RPC gulo-i use korbe. Admin Gift Management
-- (admin-panel.js) cma_gift_claims pore.
-- ============================================================
