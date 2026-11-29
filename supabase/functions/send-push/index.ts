// ============================================================
// CMA send-push — Supabase Edge Function (Deno, no dependencies)
// POST /functions/v1/send-push
//
//   { title, body, page?, broadcast_id?, user_id? }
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

// FCM (APK) ekhono ekhane pathano hoy na — device_tokens shudhu guna
// hoy; web push (Chrome/PWA) age chalu hobe, FCM pore.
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
  const title = String(input.title ?? record.title ?? "").trim();
  const bodyText = String(input.body ?? record.body ?? "").trim();
  const page = String(input.page ?? record.page ?? "?").trim() || "?";
  const broadcastId = String(
    input.broadcast_id ?? record.id ?? "",
  ).trim() || null;
  const targetUser = String(input.user_id ?? record.user_id ?? "").trim() || null;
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
  const subQuery = targetUser
    ? `push_subscriptions?select=endpoint,p256dh,auth&user_id=eq.${encodeURIComponent(targetUser)}&limit=1000`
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

  if (broadcastId) {
    try {
      await sb("push_log", {
        method: "POST",
        body: JSON.stringify({ broadcast_id: broadcastId, sent_count: sent }),
      });
    } catch { /* ignore */ }
  }

  // FCM (APK) — ekhono pathano hoy na, shudhu hisheb
  let fcmTokens = 0;
  try {
    const r = await sb("device_tokens?select=token&limit=1", { headers: { Prefer: "count=exact" } });
    const count = r.headers.get("content-range") ?? "";
    const m = /\/(\d+)$/.exec(count);
    fcmTokens = m ? Number(m[1]) : 0;
  } catch { /* ignore */ }

  return json(200, {
    ok: true,
    sent,
    failed,
    pruned: dead.length,
    subscriptions: subs.length,
    fcm_tokens: fcmTokens,
    fcm_sent: 0,
    fcm_note: fcmTokens > 0
      ? "APK (FCM) ekhono pathano hoy na — Firebase service account lagbe, pore jog hobe."
      : "Kono APK device token nei.",
  });
});
