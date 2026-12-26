-- ============================================================
-- CHANGE MAKER ACADEMY — PUSH / BROADCAST SECURITY FIX
-- 2026-12-26 audit-e paoa 2 ta critical somossa fix:
--   1) app_broadcasts: jekono logged-in user insert korte parto.
--      Ekhon shudhu admin (cma_admin_users) parbe.
--   2) push_subscriptions: update/delete sobar jonno khola chilo.
--      Ekhon direct table write bondho; nijer subscription save/remove
--      shudhu niche RPC diye hobe (endpoint jana thakai proman).
-- ============================================================

-- ---------- 1) Broadcast insert shudhu admin ----------
-- "admins manage broadcasts" policy age thekei admin-ke sob odhikar
-- dey, tai khola insert policy-ta soriye dilei hobe.
drop policy if exists "app_broadcasts_insert" on public.app_broadcasts;

-- ---------- 2) Push subscription RPC ----------
create or replace function public.register_push_subscription(
  p_endpoint text,
  p_p256dh text,
  p_auth text,
  p_platform text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_endpoint is null or length(p_endpoint) < 20 or length(p_endpoint) > 2000
     or p_p256dh is null or length(p_p256dh) > 500
     or p_auth is null or length(p_auth) > 500 then
    raise exception 'invalid push subscription';
  end if;
  insert into public.push_subscriptions (endpoint, p256dh, auth, user_id, platform)
  values (p_endpoint, p_p256dh, p_auth, auth.uid(), coalesce(nullif(p_platform, ''), 'web'))
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh,
        auth = excluded.auth,
        user_id = coalesce(excluded.user_id, public.push_subscriptions.user_id),
        platform = excluded.platform;
end;
$$;

create or replace function public.remove_push_subscription(p_endpoint text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.push_subscriptions where endpoint = p_endpoint;
$$;

revoke all on function public.register_push_subscription(text, text, text, text) from public;
revoke all on function public.remove_push_subscription(text) from public;
grant execute on function public.register_push_subscription(text, text, text, text) to anon, authenticated;
grant execute on function public.remove_push_subscription(text) to anon, authenticated;

-- ---------- 3) Direct table write bondho ----------
-- NOTE: ei ongsho run korar age website-e RPC-wala code deploy thakte
-- hobe, naile purono code-er subscription save bondho hoye jabe.
drop policy if exists "push_subscriptions_insert" on public.push_subscriptions;
drop policy if exists "push_subscriptions_update" on public.push_subscriptions;
drop policy if exists "push_subscriptions_delete" on public.push_subscriptions;
