-- ============================================================
-- LAST_SEEN BACKFILL — profile pic-er kunar active time
-- ============================================================
-- Active tracking deploy-er age keu app khulle tar last_seen
-- chilo na (NULL), tai profile badge-e kono shomoy dekhacchilo
-- na. Ekhane shobar last_seen-e tader ashol shesh login-er
-- shomoy boshano hocche (auth.users.last_sign_in_at; na thakle
-- profile-r updated_at). Erpor theke heartbeat (shared.js)
-- 60s por por last_seen nutun rakhbe.
-- ============================================================

UPDATE public.cma_community_profiles p
SET last_seen = COALESCE(u.last_sign_in_at, p.updated_at)
FROM auth.users u
WHERE p.user_id = u.id
  AND p.last_seen IS NULL
  AND COALESCE(u.last_sign_in_at, p.updated_at) IS NOT NULL;
