-- ============================================================
-- USERNAME (@handle) — Community user ID-r bodle @username
-- ============================================================
-- 1. username column (khali rakha jay — purono row-r jonno
--    niche backfill ache; notun sign-up-e username required).
-- 2. Format + unique constraint (3-30 okkhor, choto hater
--    okkhor diye shuru, shudhu a-z, 0-9, _).
-- 3. Backfill: age theke jara ache, tader nam theke username
--    banano hobe (Md. Abdullah Al Mamun -> md_abdullah_al_mamun).
--    Nam mile gele sheshe random 4-digit number jora hobe.
-- 4. check_username_available RPC — sign-up-er age username
--    khali ache kina check korar jonno (anon-o call korte pare).
-- ============================================================

ALTER TABLE public.cma_community_profiles
  ADD COLUMN IF NOT EXISTS username text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'cma_profiles_username_format'
  ) THEN
    ALTER TABLE public.cma_community_profiles
      ADD CONSTRAINT cma_profiles_username_format
      CHECK (username IS NULL OR username ~ '^[a-z][a-z0-9_]{2,29}$');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'cma_profiles_username_unique'
  ) THEN
    ALTER TABLE public.cma_community_profiles
      ADD CONSTRAINT cma_profiles_username_unique
      UNIQUE (username);
  END IF;
END $$;

-- ---------- Backfill: nam theke username ----------
DO $$
DECLARE
  r RECORD;
  v_base TEXT;
  v_try TEXT;
  v_n INT;
BEGIN
  FOR r IN
    SELECT user_id, full_name
    FROM public.cma_community_profiles
    WHERE username IS NULL
    ORDER BY user_id
  LOOP
    v_base := lower(
      regexp_replace(COALESCE(r.full_name, ''), '[^a-z0-9]+', '_', 'g')
    );
    v_base := regexp_replace(v_base, '^_+|_+$', '', 'g');

    -- Shonkha diye shuru hole ba khub choto hole fallback.
    IF v_base = '' OR length(v_base) < 3 THEN
      v_base := 'user_' || substr(replace(r.user_id::text, '-', ''), 1, 6);
    END IF;
    IF v_base ~ '^[0-9]' THEN
      v_base := 'u_' || v_base;
    END IF;
    IF length(v_base) > 26 THEN
      v_base := substr(v_base, 1, 26);
    END IF;

    v_try := v_base;
    v_n := 0;
    WHILE EXISTS (
      SELECT 1 FROM public.cma_community_profiles
      WHERE username = v_try
    ) LOOP
      v_n := v_n + 1;
      v_try := v_base || '_' || (1000 + floor(random() * 9000))::int;
      IF v_n > 20 THEN
        v_try := v_base || '_' || substr(md5(random()::text), 1, 6);
        EXIT;
      END IF;
    END LOOP;

    UPDATE public.cma_community_profiles
    SET username = v_try
    WHERE user_id = r.user_id;
  END LOOP;
END $$;

-- ---------- Username khali ache kina (sign-up check) ----------
CREATE OR REPLACE FUNCTION public.check_username_available(p_username text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.cma_community_profiles
    WHERE username = lower(trim(p_username))
  );
$$;

GRANT EXECUTE ON FUNCTION public.check_username_available(text)
  TO anon, authenticated;

-- ---------- Username diye login-er jonno email khujo ----------
-- Login form-e ekhon sudhu username + password thakbe. Supabase
-- Auth-e email lage, tai username theke email ber korte ei RPC.
-- SECURITY DEFINER bole auth.users porte pare; shudhu oi
-- username-r email-tai ferot dey, ar kichu na. Email janleo
-- password chara login hobe na.
CREATE OR REPLACE FUNCTION public.get_email_for_username(p_username text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.email
  FROM auth.users u
  JOIN public.cma_community_profiles p ON p.user_id = u.id
  WHERE p.username = lower(trim(p_username))
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_email_for_username(text)
  TO anon, authenticated;
