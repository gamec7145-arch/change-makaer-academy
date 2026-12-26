# Supabase SQL — Setup Order (Change Maker Academy)

Ei folder-e **kono SQL copy nai** — eita shudhu ekta index/order guide.
Asol SQL file gula ek folder upore (`supabase/*.sql`) ache, ar sheigulai
single source of truth. Numbered copy (0001_..., 0002_...) banano hoy nai,
karon copy korle eki SQL dui jaygay thakto — ekta bodlale onnota purono
hoye jeto (duplicate maintenance risk). Tai nuton project setup korte hole
nicher order-e `supabase/` folder-er file gula chalao.

Shob file Supabase Dashboard → SQL Editor-e paste kore Run korte hoy
(ba Management API diye). Kono file-e secret/key likhbe na.

## ⚠️ Age jano: base schema repo-te nai

Live project-er beshirbhag purono table (86 ta table-er moddhe onek gula)
repo-r kono SQL file-e banano nai — sheigula age Dashboard theke haate
banano hoisilo. Tai **shudhu ei repo diye ekdom nuton Supabase project
puro ready hobe na.** Age nicher base table gula thakte hobe, na hole
porer file gula error dibe:

- Community base: `cma_community_profiles`, `cma_community_posts`,
  `cma_community_comments`, `cma_community_reactions`,
  `cma_community_friendships`, `cma_community_notifications`,
  `cma_conversations`, `cma_conversation_participants`,
  `community_creator_roles`, `cma_admin_users`
- Academy base: `free_enrollments`, `guide_posts`, admission/class-prep
  table gula, banner table, storage bucket gula

Nuton project-e boshaite hole live project theke schema dump niye age
base banate hobe, tarpor nicher order. (Future kaj: base schema dump
repo-te rakha.)

## Chalano order (nuton project / fresh setup)

### Dhap 1 — Profile / account
1. `../username-setup.sql` — profiles-e `username` column + format/unique
   constraint + purono user-der username backfill + `check_username_available`
   ar `get_email_for_username` RPC. **Dependency:** `cma_community_profiles`.
2. `../signup-dob-setup.sql` — profiles-e `date_of_birth` column.
3. `../active-tracking-setup.sql` — profiles-e `last_seen` column + index
   ("Active X ago" badge).
4. `../multi-role-setup.sql` — `community_creator_roles`-er PK
   `(user_id)` theke `(user_id, role)` kore (ek account-e Admin + Creator
   ekshathe). ⚠️ **Ekbar-i chalate hoy, idempotent na** — ditiyo bar
   chalale constraint error dibe. Data muchbe na.
5. `../owner-all-roles-setup.sql` — owner account-ke 4 ta role dey.
   ⚠️ **Owner-specific:** file-er vitore ekta nirdishto user UUID hardcode
   kora ache; onno project-e chalanor age nijer user_id boshate hobe.
   Dependency: dhap 4 age (na hole on-conflict target milbe na).

### Dhap 2 — Community feature
6. `../community-reels-setup.sql` — posts-e `media_type` column (video post).
7. `../community-post-tags-location-setup.sql` — posts-e `tagged_user_ids`
   + `location` column.
8. `../community-stories-setup.sql` — `cma_stories` + `cma_story_views`
   table + policy.
9. `../comment-reactions-setup.sql` — `cma_community_comment_reactions`
   table + policy. **Dependency:** `cma_community_comments`,
   `cma_community_reactions`.
10. `../conversation-delete-policy-setup.sql` — nijer conversation
    participant row delete korar policy. **Dependency:**
    `cma_conversation_participants`.
11. `../community-neaara-port-2026-12-26.sql` — Groups, Pages,
    Marketplace, Events, Ad Requests, Profile Views, Shares, Sounds,
    Nexa AI chats (`cma_groups`, `cma_pages`, `cma_marketplace_items`,
    `cma_events`, `cma_ad_requests`, `cma_profile_views`,
    `cma_community_shares`, `cma_sounds`, `cma_ai_chats`,
    `cma_ai_messages`) + posts-e extra column + 32 policy +
    `cma_profile_view_count` function. **Dependency:** profiles, posts,
    `cma_admin_users`. ✅ Live-e applied (2026-12-26).

### Dhap 3 — Academy / course
12. `../course-management-setup.sql` — `cma_course_codes` +
    `cma_course_settings` table + `check_course_code` RPC.
    **Dependency:** `cma_admin_users`.
13. `../course-prices-public-setup.sql` — course price anon SELECT policy.
    **Dependency:** dhap 12 age.
14. `../free-enrollments-entry-pin-setup.sql` — `free_enrollments`-e
    `entry_pin` column. **Dependency:** `free_enrollments`.
15. `../guide-post-pdf-setup.sql` — `guide_posts`-e `pdf_url` column.
    **Dependency:** `guide_posts`.
16. `../omr-coaching-setup.sql` — `cma_batches`, `cma_batch_students`,
    `cma_fee_payments`, `cma_omr_results` table + policy (coaching/OMR).
    **Dependency:** `cma_admin_users`.

### Dhap 4 — Points / ranking (order guruttopurno)
17. `../point-settings-setup.sql` — `cma_point_settings` table + default
    value. ⚠️ **points-setup-er AGE chalate hobe** (file-er header-eo
    bola ache; `request_redeem` ei table theke min/rate pore).
18. `../points-setup.sql` — `cma_point_ledger`, `cma_point_claims`,
    `cma_point_redeems`, `cma_video_comments` + `claim_points` /
    `request_redeem` / `decide_redeem` RPC. **Dependency:** dhap 17,
    `cma_admin_users`.
19. `../ranking-gift-setup.sql` — `cma_ranking_gifts`, `cma_gift_claims`
    + gift RPC. **Dependency:** dhap 18 (gift point ledger-e jay),
    `cma_admin_users`.

### Dhap 5 — Push notification
20. `../push-setup.sql` — `push_subscriptions`, `app_broadcasts`,
    `device_tokens`, `push_log` table + `register_device_token` RPC.
    Edge Function secret alada (`PUSH-SETUP.md` dekho). ✅ Live-e applied.
21. `../security-fix-push-broadcast.sql` — broadcast insert shudhu admin,
    push subscription direct write bondho, save/remove RPC
    (`register_push_subscription` / `remove_push_subscription`).
    ⚠️ **Dhap 20-er porei chalate hobe, ulta order-e chalale security
    fix muche jabe** (push-setup purono khola policy ferot anbe).
    ✅ Live-e applied (2026-12-26 audit fix).

### Dhap 6 — Tracking (optional)
22. `../click-history-setup.sql` — `cma_click_events` table + policy.
    Anon insert khola (click tracking-er jonno iccha korei); spam hole
    rate-limit/porishkar niye vabte hobe.

### Ekbar-i / purono data fix (fresh project-e lagbe na)
- `../username-fix.sql` — prothom username backfill-er bug fix
  (boro hater okkhor muche gesilo). `username-setup.sql` ekhon thik
  ache, tai **fresh project-e chalano lagbe na**; shudhu purono live
  data-r jonno chilo. Chalale user-er nije beche newa username bodlay na.
- `../lastseen-backfill.sql` — `last_seen` NULL thaka purono user-der
  last login boshay. **Dependency:** dhap 3 (`active-tracking`) age.
  Ekbar chalanor jinish; abar chalale khoti nai (shudhu NULL row dhore).

## Idempotent kina (abar chalale khoti hobe?)

Besirbhag file **idempotent** — `create table if not exists`,
`add column if not exists`, `drop policy if exists` + `create policy`,
`create or replace function`, `on conflict do nothing` pattern use kore.
Abar chalale data muchbe na.

Batikrom (sabdhan):
- `multi-role-setup.sql` — **idempotent na** (PK constraint drop/add;
  ditiyo bar error). Ekbar-i chalao.
- `owner-all-roles-setup.sql` — idempotent, kintu owner UUID hardcode.
- `username-setup.sql` / `username-fix.sql` / `lastseen-backfill.sql` —
  backfill UPDATE ache; abar chalale shudhu khali/vul row dhore, tobu
  proyojon chara chalabe na.
- `security-fix-push-broadcast.sql` — RPC-r vitore endpoint diye
  `delete from push_subscriptions` ache, eita normal kaj (nijer
  subscription sorano), file chalanote data muche na.

## Destructive statement check (2026-12-26)

24 ta SQL file-i pora hoise. **Kono file-e `drop table`, `truncate` ba
data-mocha `delete` nai.** `drop policy if exists` ache onek jaygay —
sheita policy notun kore bananor age puronota soray, data-r khoti nai.
`point-settings-setup.sql`-e `drop trigger if exists` (trigger abar
banano hoy). `multi-role-setup.sql`-e PK constraint drop (data thake).

## Edge Function (`supabase/functions/`)

SQL na, Deno function: `send-push` (web push pathano), `list-users`,
`ranking`. Deploy alada kore korte hoy; secret Edge Function-er
Secrets-e jay, repo-te na.

## Live RLS spot-check (2026-12-26, read-only)

Live project-e read-only check kore paoa:
- Public schema-te **86 table, 85-tay RLS on, mot 221 policy.**
- Nuton community table gula (groups/pages/marketplace/events/
  ad_requests/profile_views/shares/sounds/ai_chats/ai_messages)
  shob gulay policy ache. ✅
- RLS on kintu policy nai: `push_subscriptions`, `push_log`,
  `device_tokens`, `push_tokens`, `push_config`, `cma_admins` —
  eigula service-role/RPC diye chole, iccha korei bondho. ✅
- `using(true)` write policy 2 ta: `cma_click_events` anon insert
  (tracking-er jonno iccha kore), ar posts-er creator guard UPDATE
  policy — sheita RESTRICTIVE (extra tala), khola na. ✅
- ⚠️ **`cma_msg_reactions` table-e RLS off** — ekmatro table jeta
  RLS chara. Fix kora uchit (RLS on + own-row policy), kintu live DB-te
  change alada approval niye korte hobe — ei stage-e shudhu flag kora holo.
