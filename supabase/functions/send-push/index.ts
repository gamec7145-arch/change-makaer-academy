// ============================================================
// CMA send-push — Supabase Edge Function (Deno, no dependencies)
// POST /functions/v1/send-push
//
//   { title, body, page?, broadcast_id?, user_id? }
//   user_id: shudhu oi user-er phone-e jabe.
//   notify_admins: true hole shob admin-er (cma_admin_users) phone-e jabe.
//   Database Webhook (cma_point_redeems INSERT) theke ashle title/body
//   record theke banano hoy, ar shob admin-e jay. Webhook setup:
//   Database → Webhooks → cma_point_redeems INSERT →
//   POST https://egldvxcwtdpqbjreojsq.supabase.co/functions/v1/send-push
//   header: x-push-secret: <PUSH_WEBHOOK_SECRET>
//
// Auth — dutor ektar ekta lagbe:
//   1) Admin: Authorization: Bearer <Supabase access token>
//      (cma_admin_users table e user thakte hobe — Admin Panel er gate-i)
//   2) Database Webhook: x-push-secret: <PUSH_WEBHOOK_SECRET>
//      (Supabase Dashboard → Database → Webhooks → app_broadcasts INSERT)
//
// Secrets (Dashboard → Edge Functions → send-push → Secrets):
//   PUSH_VAPID_PUBLIC_KEY   — VAPID public key (base64url, 87 char)
//   PUSH_VAPID_PRIVATE_KEY  — VAPID private scalar (base64url, 43 char)
//   PUSH_WEBHOOK_SECRET     — nijer banano long random string
//   FIREBASE_SERVICE_ACCOUNT_JSON — Firebase service account er puro JSON
//     (Firebase Console → Project Settings → Service accounts →
//      Generate new private key). Eta na thakle APK (FCM) te jabe na,
//      web push cholbe. JSON ta secret e ek line e bosate hobe.
//   (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY Edge Function e auto thake)
// ---------- Web Push helpers (ek file-i, Dashboard paste er jonno) ----------
function b64urlEncode(bytes: Uint8Array): string {
  let s = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    s += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(s: string): Uint8Array {
  const norm = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(norm + "=".repeat((4 - (norm.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}

// ---- HKDF (RFC 5869, SHA-256), haate lekha — WebCrypto te
// ---- shudhu Extract kora jay na, tai HMAC diye nijei kori.
async function hmac(keyBytes: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, data));
}

async function hkdfExtract(salt: Uint8Array, ikm: Uint8Array): Promise<Uint8Array> {
  return hmac(salt.length ? salt : new Uint8Array(32), ikm);
}

async function hkdfExpand(
  prk: Uint8Array, info: Uint8Array, length: number,
): Promise<Uint8Array> {
  const out = new Uint8Array(length);
  let t = new Uint8Array(0);
  let done = 0;
  let counter = 1;
  while (done < length) {
    const data = new Uint8Array(t.length + info.length + 1);
    data.set(t, 0);
    data.set(info, t.length);
    data[data.length - 1] = counter;
    t = await hmac(prk, data);
    const take = Math.min(t.length, length - done);
    out.set(t.subarray(0, take), done);
    done += take;
    counter++;
  }
  return out;
}

// VAPID keypair: public = base64url(65-byte uncompressed point),
// private = base64url(32-byte scalar). Dono-i ekshathe toiri korte hobe.
function vapidPublicXY(publicKeyB64: string): { x: string; y: string } {
  const point = b64urlDecode(publicKeyB64);
  if (point.length !== 65 || point[0] !== 4) throw new Error("bad VAPID public key");
  return {
    x: b64urlEncode(point.subarray(1, 33)),
    y: b64urlEncode(point.subarray(33, 65)),
  };
}

async function importVapidPrivate(
  publicKeyB64: string, privateScalarB64: string,
): Promise<CryptoKey> {
  const { x, y } = vapidPublicXY(publicKeyB64);
  return crypto.subtle.importKey(
    "jwk",
    { kty: "EC", crv: "P-256", x, y, d: privateScalarB64, ext: true },
    { name: "ECDSA", namedCurve: "P-256" },
    false, ["sign"],
  );
}

// ---- VAPID Authorization header (RFC 8292) ----
async function vapidAuthHeader(
  endpoint: string, publicKeyB64: string, privateScalarB64: string,
  subject: string,
): Promise<string> {
  const aud = new URL(endpoint).origin;
  const exp = Math.floor(Date.now() / 1000) + 12 * 60 * 60;
  const header = b64urlEncode(new TextEncoder().encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const payload = b64urlEncode(new TextEncoder().encode(JSON.stringify({ aud, exp, sub: subject })));
  const unsigned = `${header}.${payload}`;
  const key = await importVapidPrivate(publicKeyB64, privateScalarB64);
  const sig = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key, new TextEncoder().encode(unsigned),
  );
  return `vapid t=${unsigned}.${b64urlEncode(new Uint8Array(sig))}, k=${publicKeyB64}`;
}

// ---- Payload encrypt (RFC 8291, aes128gcm) ----
// Receiver er p256dh/auth diye encrypt kore; push service shudhu
// opaque ciphertext dekhe, decrypt kore browser nije.
// Body er salt ar encryption er salt EKTAAI hote hobe, tai salt
// ekhanei baniye ferot dewa hoy.
async function encryptPayload(
  p256dhB64: string, authB64: string, plaintext: string,
): Promise<{ salt: Uint8Array; ciphertext: Uint8Array; localPublicKey: Uint8Array }> {
  const remotePublic = b64urlDecode(p256dhB64);
  const authSecret = b64urlDecode(authB64);
  const salt = crypto.getRandomValues(new Uint8Array(16));

  const local = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"],
  );
  const localPublicKey = new Uint8Array(await crypto.subtle.exportKey("raw", local.publicKey));
  const sharedSecret = new Uint8Array(await crypto.subtle.deriveBits(
    { name: "ECDH", public: await crypto.subtle.importKey(
      "raw", remotePublic, { name: "ECDH", namedCurve: "P-256" }, false, [],
    ) },
    local.privateKey, 256,
  ));

  // RFC 8291 §3.4: PRK = HKDF-Extract(auth_secret, shared_secret)
  const prk = await hkdfExtract(authSecret, sharedSecret);
  const keyInfo = concat(
    new TextEncoder().encode("Content-Encoding: aes128gcm"),
    new Uint8Array([0]), remotePublic, localPublicKey,
  );
  const nonceInfo = concat(
    new TextEncoder().encode("Content-Encoding: nonce"),
    new Uint8Array([0]), remotePublic, localPublicKey,
  );
  const cek = await hkdfExpand(prk, keyInfo, 16);
  const nonce = await hkdfExpand(prk, nonceInfo, 12);

  const aesKey = await crypto.subtle.importKey(
    "raw", cek, { name: "AES-GCM" }, false, ["encrypt"],
  );
  const data = concat(new TextEncoder().encode(plaintext), new Uint8Array([2]));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: nonce }, aesKey, data,
  ));
  return { salt, ciphertext, localPublicKey };
}

// Ekta subscription e push pathano — 200/201 hole ok, 404/410 hole dead.
async function sendWebPush(
  sub: { endpoint: string; p256dh: string; auth: string },
  payload: string,
  vapid: { publicKey: string; privateKey: string; subject: string },
): Promise<{ ok: boolean; dead: boolean; status: number }> {
  const { salt, ciphertext, localPublicKey } = await encryptPayload(sub.p256dh, sub.auth, payload);
  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096);
  const body = concat(salt, rs, new Uint8Array([65]), localPublicKey, ciphertext);

  const authHeader = await vapidAuthHeader(sub.endpoint, vapid.publicKey, vapid.privateKey, vapid.subject);
  let res: Response;
  try {
    res = await fetch(sub.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Encoding": "aes128gcm",
        "Authorization": authHeader,
        "TTL": "86400",
      },
      body,
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return { ok: false, dead: false, status: 0 };
  }
  return { ok: res.status === 200 || res.status === 201, dead: res.status === 404 || res.status === 410, status: res.status };
}

// ---------- FCM (APK) — Firebase HTTP v1, dependency chara ----------
// Service account JSON theke RS256 JWT baniye Google theke access
// token niye, tarpor protita device token e FCM pathano hoy.
// Secret na thakle fcmConfigured=false hobe — tokhon APK te pathano
// hobe na, kintu web push cholbe (eta-i ager behaviour chilo).
function parseServiceAccount(): { projectId: string; clientEmail: string; privateKey: string } | null {
  const raw = Deno.env.get("FIREBASE_SERVICE_ACCOUNT_JSON") ?? "";
  if (!raw) return null;
  try {
    const j = JSON.parse(raw);
    if (!j.project_id || !j.client_email || !j.private_key) return null;
    return { projectId: j.project_id, clientEmail: j.client_email, privateKey: String(j.private_key) };
  } catch { return null; }
}

function pemToBytes(pem: string): Uint8Array {
  const b64 = pem.replace(/-----BEGIN [^-]+-----/g, "").replace(/-----END [^-]+-----/g, "").replace(/\s+/g, "");
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function getFcmAccessToken(sa: { clientEmail: string; privateKey: string }): Promise<string | null> {
  try {
    const now = Math.floor(Date.now() / 1000);
    const header = b64urlEncode(new TextEncoder().encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
    const payload = b64urlEncode(new TextEncoder().encode(JSON.stringify({
      iss: sa.clientEmail,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: "https://oauth2.googleapis.com/token",
      exp: now + 3600,
      iat: now,
    })));
    const unsigned = `${header}.${payload}`;
    const key = await crypto.subtle.importKey(
      "pkcs8", pemToBytes(sa.privateKey),
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"],
    );
    const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
    const jwt = `${unsigned}.${b64urlEncode(new Uint8Array(sig))}`;
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(jwt)}`,
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.access_token === "string" ? data.access_token : null;
  } catch { return null; }
}

async function sendFcm(
  token: string, title: string, bodyText: string, page: string,
  accessToken: string, projectId: string,
): Promise<{ ok: boolean; dead: boolean }> {
  try {
    const res = await fetch(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/messages:send`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          token,
          notification: { title, body: bodyText },
          data: { page, title, body: bodyText },
          android: { priority: "HIGH", notification: { channel_id: "cma_default" } },
        },
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) return { ok: true, dead: false };
    let errCode = "";
    try { const d = await res.json(); errCode = String(d?.error?.details?.[0]?.reason || d?.error?.status || ""); } catch { /* ignore */ }
    const dead = res.status === 404 || /UNREGISTERED|INVALID_ARGUMENT/.test(errCode);
    return { ok: false, dead };
  } catch { return { ok: false, dead: false }; }
}
// ============================================================


const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const VAPID_PUBLIC = Deno.env.get("PUSH_VAPID_PUBLIC_KEY") ?? "";
const VAPID_PRIVATE = Deno.env.get("PUSH_VAPID_PRIVATE_KEY") ?? "";
const WEBHOOK_SECRET = Deno.env.get("PUSH_WEBHOOK_SECRET") ?? "";
const SUBJECT = "https://change-makaer-academy.vercel.app";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-push-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(status: number, data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

async function sb(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
}

async function isAdmin(accessToken: string): Promise<boolean> {
  try {
    const me = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${accessToken}` },
    });
    if (!me.ok) return false;
    const user = await me.json();
    if (!user?.id) return false;
    const r = await sb(
      `cma_admin_users?select=user_id&user_id=eq.${encodeURIComponent(user.id)}`,
    );
    if (!r.ok) return false;
    const rows = await r.json();
    return Array.isArray(rows) && rows.length > 0;
  } catch {
    return false;
  }
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { error: "POST only" });
  if (!SUPABASE_URL || !SERVICE_KEY) {
    return json(500, { error: "Supabase env missing in Edge Function" });
  }
  if (!VAPID_PUBLIC || !VAPID_PRIVATE) {
    return json(500, { error: "VAPID keys not configured (PUSH_VAPID_PUBLIC_KEY / PUSH_VAPID_PRIVATE_KEY)" });
  }

  // ---------- auth ----------
  const webhookOk = WEBHOOK_SECRET !== "" &&
    req.headers.get("x-push-secret") === WEBHOOK_SECRET;
  let adminOk = false;
  const authHeader = req.headers.get("authorization") ?? "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    adminOk = await isAdmin(authHeader.slice(7).trim());
  }
  if (!webhookOk && !adminOk) {
    return json(401, { error: "Not authorized: admin login or webhook secret needed" });
  }

  // ---------- body: direct call / DB webhook — duitai chole ----------
  let input: Record<string, unknown> = {};
  try { input = await req.json(); } catch { return json(400, { error: "Invalid JSON" }); }
  const record = (input.record ?? {}) as Record<string, unknown>;
  // Redeem webhook: Database Webhook (cma_point_redeems INSERT) theke
  // ashle title/body record theke banano hoy, ar notification jay
  // shob admin-er kache (redeem kora user-er kache na).
  const isRedeemWebhook = input.type === "INSERT" && input.table === "cma_point_redeems";
  const notifyAdmins = input.notify_admins === true || isRedeemWebhook;
  let title = String(input.title ?? record.title ?? "").trim();
  let bodyText = String(input.body ?? record.body ?? "").trim();
  let page = String(input.page ?? record.page ?? "?").trim() || "?";
  if (isRedeemWebhook) {
    const nm = String(record.user_name || record.user_email || "Ekjon student");
    const pts = String(record.points ?? "?");
    const tk = String(record.taka ?? "?");
    const md = String(record.method || "");
    const num = String(record.number || "");
    title = "Notun Point Redeem";
    bodyText = `${nm} ${pts} point (৳${tk}) redeem chaiche — ${md} ${num}`;
    page = "admin-panel.html";
  }
  const broadcastId = String(
    input.broadcast_id ?? record.id ?? "",
  ).trim() || null;
  // Direct call-e shudhu input.user_id target hoy — webhook er
  // record.user_id (redeem kora user) target na, sheta admin der kache jabe.
  const directUser = String(input.user_id ?? "").trim() || null;
  let targetUsers: string[] | null = null; // null = shobai
  if (notifyAdmins) {
    try {
      const ar = await sb(`cma_admin_users?select=user_id&limit=100`);
      if (ar.ok) {
        const rows = await ar.json();
        targetUsers = (Array.isArray(rows) ? rows : [])
          .map((x) => String((x as { user_id?: unknown }).user_id ?? ""))
          .filter(Boolean);
      }
    } catch { /* niche guard */ }
    if (!targetUsers || targetUsers.length === 0) {
      return json(500, { error: "Admin list pawa jayni — notify_admins pathano jayni" });
    }
  } else if (directUser) {
    targetUsers = [directUser];
  }
  if (!title || !bodyText) return json(400, { error: "title + body lagbe" });

  // ---------- dedupe: ek broadcast ekbar-i ----------
  if (broadcastId) {
    try {
      const r = await sb(`push_log?select=id&broadcast_id=eq.${encodeURIComponent(broadcastId)}&limit=1`);
      if (r.ok) {
        const rows = await r.json();
        if (Array.isArray(rows) && rows.length > 0) {
          return json(200, { ok: true, deduped: true, sent: 0 });
        }
      }
    } catch { /* log check fail korle pathate thako */ }
  }

  // ---------- subscriptions ----------
  const subQuery = targetUsers
    ? `push_subscriptions?select=endpoint,p256dh,auth&user_id=in.(${targetUsers.map((u) => encodeURIComponent(u)).join(",")})&limit=1000`
    : `push_subscriptions?select=endpoint,p256dh,auth&limit=1000`;
  const subsRes = await sb(subQuery);
  if (!subsRes.ok) {
    return json(500, { error: "push_subscriptions pora jayni: " + subsRes.status });
  }
  const subs = (await subsRes.json()) as Array<{ endpoint: string; p256dh: string; auth: string }>;

  const payload = JSON.stringify({ title, body: bodyText, page });
  let sent = 0;
  let failed = 0;
  const dead: string[] = [];

  // 20 ta kore batch — ekta slow endpoint bakider atkabe na
  for (let i = 0; i < subs.length; i += 20) {
    const batch = subs.slice(i, i + 20);
    const results = await Promise.all(
      batch.map((s) => sendWebPush(s, payload, {
        publicKey: VAPID_PUBLIC, privateKey: VAPID_PRIVATE, subject: SUBJECT,
      })),
    );
    results.forEach((r, j) => {
      if (r.ok) sent++;
      else {
        failed++;
        if (r.dead) dead.push(batch[j].endpoint);
      }
    });
  }

  // dead subscription muchhe felo — ar kokhono try korbe na
  for (const endpoint of dead) {
    try {
      await sb(`push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`, { method: "DELETE" });
    } catch { /* ignore */ }
  }

  // ---------- FCM (APK) — web er motoi, ekoi title/body/page ----------
  let fcmTokens = 0;
  let fcmSent = 0;
  let fcmFailed = 0;
  let fcmNote = "Kono APK device token nei.";
  const fcmDead: string[] = [];
  try {
    const tokenQuery = targetUsers
      ? `device_tokens?select=token&user_id=in.(${targetUsers.map((u) => encodeURIComponent(u)).join(",")})&limit=1000`
      : `device_tokens?select=token&limit=1000`;
    const tokRes = await sb(tokenQuery);
    if (tokRes.ok) {
      const tokens = (await tokRes.json()) as Array<{ token: string }>;
      fcmTokens = tokens.length;
      const sa = parseServiceAccount();
      if (fcmTokens === 0) {
        fcmNote = "Kono APK device token nei.";
      } else if (!sa) {
        fcmNote = "APK te jay nai — Firebase service account secret (FIREBASE_SERVICE_ACCOUNT_JSON) Edge Function e bosano hoy nai. Web e geche.";
      } else {
        const accessToken = await getFcmAccessToken(sa);
        if (!accessToken) {
          fcmNote = "APK te jay nai — Firebase access token neya jay nai (service account check koro). Web e geche.";
        } else {
          for (let i = 0; i < tokens.length; i += 20) {
            const batch = tokens.slice(i, i + 20);
            const results = await Promise.all(
              batch.map((t) => sendFcm(t.token, title, bodyText, page, accessToken, sa.projectId)),
            );
            results.forEach((r, j) => {
              if (r.ok) fcmSent++;
              else {
                fcmFailed++;
                if (r.dead) fcmDead.push(batch[j].token);
              }
            });
          }
          fcmNote = fcmSent > 0
            ? `APK te ${fcmSent} ta phone e geche.`
            : "APK token ache, kintu pathano jay nai — token / Firebase check koro.";
        }
      }
    }
  } catch { /* FCM fail hole web push er folafol thik thakbe */ }

  // dead FCM token muchhe felo
  for (const token of fcmDead) {
    try {
      await sb(`device_tokens?token=eq.${encodeURIComponent(token)}`, { method: "DELETE" });
    } catch { /* ignore */ }
  }

  if (broadcastId) {
    try {
      await sb("push_log", {
        method: "POST",
        body: JSON.stringify({ broadcast_id: broadcastId, sent_count: sent + fcmSent }),
      });
    } catch { /* ignore */ }
  }

  return json(200, {
    ok: true,
    sent,
    failed,
    pruned: dead.length,
    subscriptions: subs.length,
    fcm_tokens: fcmTokens,
    fcm_sent: fcmSent,
    fcm_failed: fcmFailed,
    fcm_note: fcmNote,
  });
});
