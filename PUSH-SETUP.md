# Push Notification — asol setup (ekbar korlei hobe)

> Age jeta chilo: Admin Panel theke Send korle shudhu `app_broadcasts`
> table e ekta row jomto — keu phone e pathato na. Ar website e
> (Chrome/PWA) push er code-i chilo na, shudhu APK te FCM chilo.
> Tai phone e notification ashto na. Ekhon ja banano hoise:
>
> - **Website / PWA push (VAPID)** — Chrome-Android e site bondho
>   thakleo notification ashe.
> - **Admin add/edit trigger** — Free Class / Teacher / PDF / Exam /
>   Story / Guide add ba edit korlei automatic notification jay.
> - **Manual broadcast** — Admin Panel → Push Notifications → Send.
> - **APK (FCM)** — ekhono pathano hoy na; web push age, FCM pore.

## A) Supabase SQL (2 min)

Dashboard → SQL Editor → `supabase/push-setup.sql` er puro content
paste kore Run koro. Eita banabe:

- `push_subscriptions` — phone/browser er push subscription
- `app_broadcasts` — broadcast er record (age theke thakle skip)
- `device_tokens` + `register_device_token()` — APK er FCM token
- `push_log` — ek broadcast ekbar-i jabe (dedupe)

## B) VAPID keys — private key ta shudhu ekhane dibe, kothao commit korbe na

Public key ta age thekei `js/web-push.js` e bosano ache.

Private key (Supabase Edge Function secret e dibe):

```
<tomar VAPID private key — Muse tomake chat e alada kore dibe>
```

> ⚠️ Eita tomar project er private key — kauke dibe na, GitHub e
> tulbe na, screenshot e dekhabe na. Key ta harale ba leak hole
> notun keypair banate hobe (amake bolo, ami baniye dibo).

## C) Edge Function deploy (Dashboard diye, CLI lagbe na)

1. Supabase Dashboard → Edge Functions → **Create a new function**,
   naam: `send-push`
2. `supabase/functions/send-push/index.ts` er content paste koro,
   **Deploy** chap dao. Tarpor `webpush.ts` file tao oi function er
   pashe lagbe — Dashboard e file add kora na gele CLI diye koro:
   ```
   supabase functions deploy send-push --no-verify-jwt
   ```
   (CLI thakle repo root theke ei command-i enough — duita file-i jabe.)
3. Function er **Secrets** e ei 3 ta add koro:
   - `PUSH_VAPID_PUBLIC_KEY` =
     `BIdD6_PI0WrS480C3vc-9sD1ZXv8JZxBtQ8TP5jP6X9D7ALIm7B1im0kW81pSp8cUPwOPK5p9Bsn_or1dr-Xvcw`
   - `PUSH_VAPID_PRIVATE_KEY` = `<tomar private key — Muse chat e dibe>`
   - `PUSH_WEBHOOK_SECRET` = nijer banano ekta lomba random string
     (jemon 32 character er — eita B) er key na, alada ekta secret)
4. (Optional, webhook — na korleo cholbe, Admin Panel nijei call kore)
   Dashboard → Database → Webhooks → **Create a new webhook** →
   Table: `app_broadcasts`, Events: `INSERT` →
   URL: `https://egldvxcwtdpqbjreojsq.supabase.co/functions/v1/send-push`
   → HTTP Headers: `x-push-secret: <tomar PUSH_WEBHOOK_SECRET>`

## D) Test koro

1. Phone e Chrome diye site kholo → niche bell (🔔) button asbe,
   ba 4 second pore "Notification On koro" prompt asbe → **On koro**
   → browser permission **Allow** dao.
2. Admin Panel → Push Notifications → ekta test message Send koro.
3. Phone e notification ashar kotha — site bondho thakleo.
4. Tarpor ekta Free Class / Teacher / PDF add ba edit koro —
   sathe sathe notification jabe (2 minute er moddhe ekoi jinish
   duibar korle 2nd ta jabe na — spam atkate).

## E) Jodi notification na ashe

| Symptom | Karon / koronio |
|---|---|
| Bell button-i dekha jay na | Purono tab khula chilo — tab bondho kore notun kore site kholo. Chrome chara onno browser hole Chrome diye try koro. |
| Permission deny hoye gese | Chrome → site er address bar er pashe 🔒 → Site settings → Notifications → Allow. |
| Send korle "Edge Function setup baki" lekha ashe | C step hoyni — function deploy + secrets check koro. |
| Send korle "0 phone" lekha ashe | Keu ekhono bell diye On koreni — D step 1 age koro. |
| APK te ashe na | APK te ekhono FCM pathano hoy na — web (Chrome/PWA) diye test koro. FCM lagle bolo. |

## Kivabe kaj kore

- Student bell chaple browser er PushManager subscription
  `push_subscriptions` e joma hoy (VAPID public key diye).
- Admin kichu add/edit korle `js/push-broadcast.js` broadcast row
  banay + Edge Function ke call kore (admin er login token diye).
- Edge Function shob subscription e VAPID diye encrypt kore push
  pathay; `sw.js` er `push` handler phone e notification dekhay,
  tap korle oi page e niye jay.
- Ekoi content 2 minute e ekadhik add/edit korle shudhu prothom ta
  jay (spam atkate). Banner add korle notification jay na.
- Community DM / message er phone notification ekhono nei —
  oita per-user push, alada kore korte hobe (chaile bolo).
