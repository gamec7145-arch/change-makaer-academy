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
// FCM (APK) ekhono ekhane pathano hoy na — device_tokens shudhu guna
// hoy; web push (Chrome/PWA) age chalu hobe, FCM pore.
// ============================================================

import { sendWebPush } from "./webpush.ts";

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
