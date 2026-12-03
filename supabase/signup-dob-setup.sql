-- ============================================================
-- CHANGE MAKER ACADEMY — SIGN-UP: DATE OF BIRTH
-- Supabase Dashboard → SQL Editor → ei file er content Run koro.
--
-- Sign-up form-e ekhon Name, Date of Birth, Email, Password,
-- Confirm Password thakbe. DOB Auth user_metadata-te save hoy
-- (signUp options.data.date_of_birth) ar Community profile
-- sync (js/cma-community/cma-community-core.js) seta
-- cma_community_profiles.date_of_birth-e copy kore. Admin Panel
-- Dashboard > Users section-e DOB dekhabe (Mail + Member ID +
-- Sign up / Last login-er pashe).
-- ============================================================

alter table public.cma_community_profiles
add column if not exists date_of_birth date;

-- Purono user-der DOB nai (NULL) — notun sign-up theke ashbe.
-- RLS bodlay nai: profile SELECT any authenticated,
-- UPDATE/INSERT shudhu nijer row.
