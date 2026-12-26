# Change Maker Academy

Bangladeshi student-der jonno ekta learning + community web app —
course, exam preparation, community (post/reel/story/group/page/
marketplace/event), point system, ranking gift, push notification,
ar Nexa AI assistant.

**Live:** https://change-makaer-academy.vercel.app/

## Stack

- **Frontend:** Vanilla HTML/CSS/JavaScript (kono framework/build step nai),
  PWA (service worker `sw.js`, `manifest.webmanifest`)
- **Backend:** Supabase (Postgres + Auth + Storage + Edge Functions),
  Vercel serverless function (`api/` — Nexa AI)
- **Hosting:** Vercel — GitHub `main` branch-e push holei auto-deploy
- **Android:** Capacitor app (`android-app/`), APK `downloads/` theke
  update hoy (`version.json` diye version check)

## Project structure

```
index.html            Main page (shob section ekhane load hoy)
css/                  Style (main, dark theme, community design)
js/                   Feature onujaye JS (home, course, points, push...)
js/cma-community/     Community feature gula (feed, messaging, friends...)
api/                  Vercel serverless (Nexa AI chat)
supabase/             SQL setup file + Edge Functions
supabase/migrations/  SQL chalanor order guide (age eita poro)
android-app/          Capacitor Android project
downloads/            Android APK (app update ekhan theke hoy)
guides/               Guide PDF/image
docs/                 Founder document
admin-panel.html      Admin panel
PUSH-SETUP.md         Push notification setup guide
```

## Database setup

Supabase SQL file gula kun order-e chalate hobe, konta age konta pore,
konta ekbar-i chalate hoy — shob
[`supabase/migrations/README.md`](supabase/migrations/README.md)-te ache.
**SQL chalano age oi file-ta poro**, bisesh kore push security fix-er
order ar base schema niye warning-ta.

## Deploy flow

1. Code change kore GitHub `main` branch-e push koro.
2. Vercel nijei deploy kore dey (alada kichu korte hoy na).
3. Frontend bodlale `sw.js`-er `VERSION` barate hobe, na hole user-er
   phone-e purono cache theke jabe.
4. Android APK nuton version dile `downloads/change-maker-academy.apk`
   replace kore `version.json`-er `versionCode`/`versionName` barate hobe.

## Sabdhanota

- Kono secret/key (Supabase service role, push VAPID private key, AI API
  key) repo-te likhbe na — sheigula Vercel Environment Variables ar
  Supabase Edge Function Secrets-e thake.
- `.env` file commit hobe na (`.gitignore`-e ache).
- Live database-e SQL chalanor age bujhe nao file-ta ki kore —
  order guide-e destructive/idempotent flag dewa ache.
