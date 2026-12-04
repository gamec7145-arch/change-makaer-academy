-- ============================================================
-- ACTIVE TRACKING — "Active X ago" + profile corner badge
-- ============================================================
-- Facebook/Messenger-er moto: prottek user kotokkhon age
-- active chilo, sheta dekhate `last_seen` lage. App khula
-- thakle (js/shared.js heartbeat, 60s por por) nijer row-r
-- last_seen update hoy. SELECT policy age thekei
-- select-any-authenticated, tai shobai onner last_seen
-- porte pare; UPDATE shudhu nijer row (update-own policy).
-- ============================================================

ALTER TABLE public.cma_community_profiles
  ADD COLUMN IF NOT EXISTS last_seen timestamptz;

CREATE INDEX IF NOT EXISTS cma_community_profiles_last_seen_idx
  ON public.cma_community_profiles (last_seen);
