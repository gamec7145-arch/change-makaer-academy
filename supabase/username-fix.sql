-- ============================================================
-- USERNAME BACKFILL FIX — prothom backfill-e vul chilo
-- ============================================================
-- Prothom backfill-e lower() AGE regexp_replace() cholto, tai
-- boro hater okkhor (A-Z) muche giyechilo: "Nirif Khan" ->
-- "irif_han", "Md. Abdullah Al Mamun" -> "d_bdullah_l_amun".
-- Ekhane shudhu oi vul kore banano username-guloi thik kora
-- hocche (nam theke age lower, tarpor replace): "Nirif Khan"
-- -> "nirif_khan". User nije beche newa kono username-e hat
-- dewa hobe na — vul derivation-er shathe na mille skip.
-- ============================================================

DO $$
DECLARE
  r RECORD;
  v_buggy TEXT;
  v_base TEXT;
  v_try TEXT;
  v_n INT;
BEGIN
  FOR r IN
    SELECT user_id, full_name, username
    FROM public.cma_community_profiles
  LOOP
    -- Vul derivation (prothom backfill jevabe baniyechilo).
    v_buggy := lower(
      regexp_replace(COALESCE(r.full_name, ''), '[^a-z0-9]+', '_', 'g')
    );
    v_buggy := regexp_replace(v_buggy, '^_+|_+$', '', 'g');
    IF v_buggy = '' OR length(v_buggy) < 3 THEN
      v_buggy := 'user_' || substr(replace(r.user_id::text, '-', ''), 1, 6);
    END IF;
    IF v_buggy ~ '^[0-9]' THEN
      v_buggy := 'u_' || v_buggy;
    END IF;
    IF length(v_buggy) > 26 THEN
      v_buggy := substr(v_buggy, 1, 26);
    END IF;

    -- Eta vul kore banano na hole (user nije beche niyeche) — skip.
    IF r.username IS NULL OR r.username <> v_buggy THEN
      CONTINUE;
    END IF;

    -- Thik derivation: AGE lower, tarpor replace.
    v_base := regexp_replace(
      lower(COALESCE(r.full_name, '')), '[^a-z0-9]+', '_', 'g'
    );
    v_base := regexp_replace(v_base, '^_+|_+$', '', 'g');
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
      WHERE username = v_try AND user_id <> r.user_id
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
