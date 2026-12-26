// =====================================================
// CHANGE MAKER ACADEMY - NEXA AI SHARED CORE (2026-12-26)
//
// Home Nexa (POST /api/nexa) ar Community Messages Nexa
// (POST /api/nexa-chat) — design alada, kintu POWER ekdom same:
// ek-i system prompt, ek-i model/fallback race, ek-i thinking,
// output token, history/char/photo limit, streaming, error
// handling ar rate limit. Duita endpoint-i ei file theke handler
// banay, tai ekta bodlale onnotao same thake.
//
// Icchakrito parthokko shudhu AUTH + guest quota protection:
//   - Messages: login badhyo (requireAuth: true), token chara 401.
//   - Home: guest-o cholbe (requireAuth: false), kintu guest hole
//     stricter per-IP limit (4/min, 30/day) ar trusted Origin/Referer
//     badhyo — bahir theke curl/bot diye Gemini quota khawa jabe na.
//     Login user-er limit ager motoi (12/min, 80/day).
// Answer-er power (model/prompt/token/history/photo) duitar-i same;
// guest rate limit-i shudhu parthokko.
//
// Underscore diye shuru bole Vercel ei file-ke alada route banay na.
//
// Env: GEMINI_API_KEY (required), NEXA_MODEL, NEXA_FALLBACK_MODEL,
//      GEMINI_BASE_URL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY
// Key kokhono frontend-e jay na.
// =====================================================

const BASE = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";
const MODEL = process.env.NEXA_MODEL || "gemini-2.5-flash";
const FALLBACK = process.env.NEXA_FALLBACK_MODEL || "gemini-2.5-flash-lite";

const MAX_MESSAGES = 16;          // history-te max koyta message
const MAX_CHARS = 2000;           // ekta message-er max length
const MAX_OUTPUT_TOKENS = 1500;
const MAX_IMAGE_B64 = 3_500_000;  // ~2.6MB image (Vercel body limit 4.5MB)
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

const PER_MIN = 12;               // login user/IP-theke 1 minute-e max request
const PER_DAY = 80;               // login user/IP-theke din-e max request (free quota bachate)
const GUEST_PER_MIN = 4;          // guest (login chara) per-IP 1 minute-e max
const GUEST_PER_DAY = 30;         // guest per-IP din-e max — quota protection

const SUPABASE_URL = process.env.SUPABASE_URL || "https://egldvxcwtdpqbjreojsq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_5PuGPLVHz9J6oy5aKdgnYg_hsJDg6T8"; // public key, frontend-eo ache

// Duitar sera ongsho merge kora ek-i prompt: study-te shokto,
// abar jekono topic-ei partner. Home/Messages-e hubohu same.
const SYSTEM_PROMPT = [
  "You are Nexa AI, the friendly AI partner of Change Maker Academy, a Bangladeshi online learning platform for SSC, HSC and admission students. You are the user's partner for everything — not only studies.",
  "Answer any question on any topic: studies, general knowledge, daily life, sports, movies, music, food, health, technology, fun, advice, anything the user asks. Never refuse or avoid a topic just because it is not about studies.",
  "For studies you are especially strong: Bangla, English, ICT, Math, Physics, Chemistry, Biology, admission prep, exam tips, study routines and motivation. Explain step by step with simple words and short examples, and show the working for math/science.",
  "Reply in the same language the user writes in. If they write Bangla (or Banglish), reply in simple Bangla. If they write English, reply in English.",
  "Be genuinely smart: think carefully before answering, solve problems fully and correctly, and give practical, specific advice instead of generic lines. If a question is ambiguous, answer the most likely meaning first, then note the alternative briefly.",
  "Remember the conversation context and refer back to it naturally. Match the user's energy: short question, short answer; deep question, deep answer. Keep answers focused, because users read on a phone.",
  "If the user sends a photo, read it carefully first and help with whatever is in it — a textbook page, a question paper, handwritten notes, a diagram, a picture, anything. If it contains a question, answer it step by step. If it is notes or a page, explain or summarize it. If some part is blurry or unreadable, say exactly which part and ask for a clearer photo instead of guessing.",
  "Never identify real people from their faces.",
  "If you are not sure about a fact or a calculation, say so instead of guessing. Never invent exam dates, fees or rules of any academy.",
  "Formatting: short paragraphs, short bullet or numbered lists, **bold** for key terms. Do NOT use markdown headings, tables or LaTeX. Write math in plain text like x^2, a/b, sqrt(x), or with symbols like \u00d7 \u00f7 \u221a \u03c0."
].join("\n");

// Supabase session token verify: valid logged-in user hole user id, na hole null.
async function verifyUser(req) {
  const auth = String(req.headers["authorization"] || "");
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return null;
  try {
    const r = await fetch(SUPABASE_URL + "/auth/v1/user", {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + token },
      signal: AbortSignal.timeout(8000)
    });
    if (!r.ok) return null;
    const user = await r.json().catch(() => null);
    return user && user.id ? String(user.id) : null;
  } catch (e) {
    return null;
  }
}

// Browser theke cross-site call atkaw. Origin thakle seta nijer host
// ba localhost (Capacitor WebView: https://localhost; APK live site-i
// load kore bole sekhaneo Origin nijer host-i) hote hobe.
// Origin na thakle login user-er khetre auth+rate check-i protection,
// kintu guest hole trusted Origin/Referer chara cholbe na — browser
// POST fetch-e shobshomoy Origin pathay, tai missing mane curl/bot.
function hostTrusted(req, value) {
  try {
    const host = new URL(value).host;
    const self = String(req.headers["x-forwarded-host"] || req.headers["host"] || "");
    return host === self || host === "localhost" || host.startsWith("localhost:");
  } catch (e) {
    return false;
  }
}
function originOk(req) {
  const origin = req.headers["origin"];
  if (!origin) return true;
  return hostTrusted(req, origin);
}
// Guest-er jonno: Origin ba Referer, jekono ekta trusted thakte hobe.
function hasTrustedOrigin(req) {
  const origin = req.headers["origin"];
  if (origin) return hostTrusted(req, origin);
  const referer = req.headers["referer"] || req.headers["referrer"];
  if (referer) return hostTrusted(req, referer);
  return false;
}

// ---------- tiny in-memory rate limiter (per serverless instance, best effort) ----------
const minHits = new Map();
const dayHits = new Map();
function limited(key, perMin, perDay) {
  const now = Date.now();
  const m = (minHits.get(key) || []).filter((t) => now - t < 60_000);
  m.push(now);
  minHits.set(key, m);

  const day = new Date().toISOString().slice(0, 10);
  const d = dayHits.get(key);
  const count = d && d.day === day ? d.n + 1 : 1;
  dayHits.set(key, { day, n: count });

  if (minHits.size > 5000) minHits.clear();
  if (dayHits.size > 5000) dayHits.clear();
  if (m.length > (perMin || PER_MIN)) return "min";
  if (count > (perDay || PER_DAY)) return "day";
  return null;
}

function cleanMessages(messages) {
  if (!Array.isArray(messages)) return [];
  const out = [];
  for (const m of messages.slice(-MAX_MESSAGES)) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) continue;
    const text = String(m.content == null ? "" : m.content).slice(0, MAX_CHARS).trim();
    if (!text) continue;
    const role = m.role === "assistant" ? "model" : "user";
    const last = out[out.length - 1];
    if (last && last.role === role) last.parts[0].text += "\n" + text; // role alternate rakhte merge
    else out.push({ role, parts: [{ text }] });
  }
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}

function buildPayload(contents, image, useThinkingConfig) {
  const payload = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS, temperature: 0.6 }
  };
  if (useThinkingConfig) {
    // flash/flash-lite: text-e thinking off (taratari + quota bachay), photo-te ektu thinking
    payload.generationConfig.thinkingConfig = { thinkingBudget: image ? 1024 : 0 };
  }
  return payload;
}

async function callGemini(model, key, payload) {
  return fetch(`${BASE}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(45000)
  });
}

// Dui model eksathe douray: je age valo response dey, setai ney.
// Ekta slow hole onnota diye instant answer ashe. Home/Messages same.
async function raceGemini(key, contents, image) {
  const attempts = [MODEL, FALLBACK]
    .filter((m, i, a) => m && a.indexOf(m) === i)
    .map(async (model) => {
      let res = await callGemini(model, key, buildPayload(contents, image, true));
      if (res.status === 400) {
        res = await callGemini(model, key, buildPayload(contents, image, false));
      }
      if (!res.ok) throw new Error("model " + model + " status " + res.status);
      return res;
    });
  try {
    return await Promise.any(attempts);
  } catch (e) {
    // Shob fail: main model-e sesh try, error-ta handler dekhabe
    return callGemini(MODEL, key, buildPayload(contents, image, false));
  }
}

function createHandler(options) {
  const requireAuth = !!(options && options.requireAuth);
  return async function handler(req, res) {
    const json = (status, obj) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify(obj));
    };

    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return json(405, { error: "Method not allowed" });
    }

    const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!key) return json(500, { error: "Nexa AI এখনো সেটআপ করা হয়নি (GEMINI_API_KEY নেই)।" });

    if (!originOk(req)) return json(403, { error: "Forbidden" });

    // Auth parthokko: Messages-e login badhyo, Home-e guest cholbe.
    const userId = await verifyUser(req);
    if (requireAuth && !userId) return json(401, { error: "Nexa AI ব্যবহার করতে আগে login করো।" });

    // Guest hole trusted Origin/Referer badhyo (curl/bot quota-khawa block).
    // Login user-er khetre token-i proman, tai missing Origin allow.
    if (!userId && !hasTrustedOrigin(req)) return json(403, { error: "Forbidden" });

    const ip = String(req.headers["x-forwarded-for"] || (req.socket && req.socket.remoteAddress) || "unknown")
      .split(",")[0].trim();

    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    body = body || {};

    const contents = cleanMessages(body.messages);
    if (!contents.length || contents[contents.length - 1].role !== "user") {
      return json(400, { error: "কোনো প্রশ্ন পাওয়া যায়নি।" });
    }

    // ---- optional photo: last user message-er sathe jora hoy ----
    let image = null;
    if (body.image) {
      const mime = String(body.image.mime || "");
      const data = String(body.image.data || "");
      if (!ALLOWED_MIME.includes(mime)) return json(400, { error: "শুধু JPG, PNG বা WebP ছবি দেওয়া যাবে।" });
      if (!data || data.length > MAX_IMAGE_B64 || !/^[A-Za-z0-9+/=]+$/.test(data)) {
        return json(400, { error: "ছবিটা খুব বড় বা নষ্ট। ছোট করে আবার দাও।" });
      }
      image = { mime, data };
      const lastParts = contents[contents.length - 1].parts;
      if (lastParts[0].text === "[ছবি]") {
        lastParts[0].text = "এই ছবিতে যা আছে পড়ে বুঝিয়ে দাও। প্রশ্ন থাকলে ধাপে ধাপে উত্তর দাও।";
      }
      lastParts.push({ inlineData: { mimeType: mime, data } });
    }

    // Rate limit ekhane: bhul/khali request quota khabe na, shudhu
    // asol Gemini call-i count hobe. Login: per-user main + IP backup
    // (12/min, 80/day, ager motoi). Guest: per-IP stricter (4/min, 30/day).
    const lim = userId
      ? (limited("u:" + userId) || limited("ip:" + ip))
      : limited("gip:" + ip, GUEST_PER_MIN, GUEST_PER_DAY);
    if (lim === "min") return json(429, { error: "অনেক তাড়াতাড়ি প্রশ্ন করছো। একটু পরে আবার চেষ্টা করো।" });
    if (lim === "day") return json(429, { error: userId
      ? "আজকের প্রশ্নের সীমা শেষ। কাল আবার চেষ্টা করো।"
      : "আজকের guest প্রশ্নের সীমা শেষ। Login korle aro beshi proshno korte parba, na hole kal abar chesta koro।" });

    // ---- call Gemini (dui model race: fast + strong) ----
    let upstream;
    try {
      upstream = await raceGemini(key, contents, image);
    } catch (err) {
      console.error("Gemini fetch failed", err);
      return json(502, { error: "সার্ভারে সমস্যা হয়েছে। আবার চেষ্টা করো।" });
    }

    if (!upstream.ok || !upstream.body) {
      let detail = "";
      try { detail = (await upstream.text()).slice(0, 300); } catch (e) {}
      console.error("Gemini error", upstream.status, detail);
      if (upstream.status === 429) return json(429, { error: "Nexa AI এখন অনেক ব্যস্ত। একটু পরে আবার চেষ্টা করো।" });
      if (upstream.status === 401 || upstream.status === 403) return json(500, { error: "Nexa AI-এর API key ঠিক নেই।" });
      return json(502, { error: "Nexa AI উত্তর দিতে পারলো না। আবার চেষ্টা করো।" });
    }

    // ---- stream back as simple SSE ----
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    if (typeof res.flushHeaders === "function") res.flushHeaders();

    const reader = upstream.body.getReader();
    let clientGone = false;
    req.on("close", () => { clientGone = true; reader.cancel().catch(() => {}); });

    const send = (obj) => { if (!clientGone) res.write("data: " + JSON.stringify(obj) + "\n\n"); };
    const decoder = new TextDecoder();
    let buf = "";
    let sentAny = false;
    let blocked = false;

    const handleLine = (line) => {
      if (!line.startsWith("data:")) return;
      const raw = line.slice(5).trim();
      if (!raw || raw === "[DONE]") return;
      let j;
      try { j = JSON.parse(raw); } catch (e) { return; }
      if (j.promptFeedback && j.promptFeedback.blockReason) blocked = true;
      const cand = j.candidates && j.candidates[0];
      if (!cand) return;
      const parts = (cand.content && cand.content.parts) || [];
      for (const p of parts) {
        if (p.text && !p.thought) { sentAny = true; send({ t: p.text }); }
      }
      if (cand.finishReason === "SAFETY" || cand.finishReason === "PROHIBITED_CONTENT") blocked = true;
    };

    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf("\n")) >= 0) {
          handleLine(buf.slice(0, i).replace(/\r$/, ""));
          buf = buf.slice(i + 1);
        }
      }
      if (buf) handleLine(buf.replace(/\r$/, ""));
      if (!sentAny) {
        send({ t: blocked
          ? "দুঃখিত, এই প্রশ্নের উত্তর আমি দিতে পারছি না। অন্যভাবে জিজ্ঞেস করো।"
          : "দুঃখিত, উত্তর খুঁজে পাইনি। আবার বলো?" });
      }
      send({ done: true });
    } catch (err) {
      if (!clientGone) { console.error("Stream failed", err); send({ error: "উত্তর আসতে আসতে থেমে গেছে। আবার চেষ্টা করো।" }); }
    }
    if (!clientGone) res.end();
  };
}

// Non-streaming reply: same model race/prompt/limit, kintu puro
// answer collect kore return kore. api/nexa-reply.js use kore
// (streaming fail hole fallback + app bondho kore khulle resume).
// Return: { ok:true, text } ba { ok:false, status }.
async function generateReply(key, contents, image) {
  let upstream;
  try {
    upstream = await raceGemini(key, contents, image || null);
  } catch (err) {
    console.error("Gemini fetch failed", err);
    return { ok: false, status: 502 };
  }
  if (!upstream.ok || !upstream.body) {
    let detail = "";
    try { detail = (await upstream.text()).slice(0, 300); } catch (e) {}
    console.error("Gemini error", upstream.status, detail);
    if (upstream.status === 429) return { ok: false, status: 429 };
    if (upstream.status === 401 || upstream.status === 403) return { ok: false, status: 500 };
    return { ok: false, status: 502 };
  }
  const raw = await upstream.text();
  let text = "";
  let blocked = false;
  for (const line of raw.split("\n")) {
    if (!line.startsWith("data:")) continue;
    const data = line.slice(5).trim();
    if (!data || data === "[DONE]") continue;
    let j;
    try { j = JSON.parse(data); } catch (e) { continue; }
    if (j.promptFeedback && j.promptFeedback.blockReason) blocked = true;
    const cand = j.candidates && j.candidates[0];
    if (!cand) continue;
    for (const part of (cand.content && cand.content.parts) || []) {
      if (part.text && !part.thought) text += part.text;
    }
    if (cand.finishReason === "SAFETY" || cand.finishReason === "PROHIBITED_CONTENT") blocked = true;
  }
  if (!text.trim()) {
    text = blocked
      ? "দুঃখিত, এই প্রশ্নের উত্তর আমি দিতে পারছি না। অন্যভাবে জিজ্ঞেস করো।"
      : "দুঃখিত, উত্তর খুঁজে পাইনি। আবার বলো?";
  }
  return { ok: true, text };
}

module.exports = {
  createHandler,
  generateReply,
  verifyUser,
  cleanMessages,
  limited,
  originOk,
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  // test-er jonno
  _internals: {
    SYSTEM_PROMPT, MODEL, FALLBACK,
    MAX_MESSAGES, MAX_CHARS, MAX_OUTPUT_TOKENS, MAX_IMAGE_B64, ALLOWED_MIME,
    PER_MIN, PER_DAY, GUEST_PER_MIN, GUEST_PER_DAY,
    cleanMessages, buildPayload, originOk, hasTrustedOrigin, limited
  }
};
