// =====================================================
// CHANGE MAKER ACADEMY - NEXA AI SERVER REPLY (Messages)
// POST /api/nexa-reply   (login badhyo)
//
// Power Home/Messages Nexa-r shathe hubohu same — api/_nexa-core.js
// thekei prompt/model/limit ashe. Eita streaming na, puro reply
// collect kore DB-te save kore JSON return kore. Dui mode:
//
//   mode "reply":  { messages, chat_id?, save_user? }
//     Streaming fail hole frontend eita call kore. User message
//     age thekei DB-te thakle save_user false; na thakle server
//     user+assistant duitai save kore.
//   mode "resume": { chat_id? }
//     App khulle frontend call kore jodi DB-te sesh message user-er
//     hoy ar assistant reply na thake (app bondho kore dile
//     streaming reply hariye jay). Sesh user message 45 second-er
//     purono holei generate hoy, jate cholti streaming-er shathe
//     duplicate reply/quota na hoy. Insert-er age abar check hoy
//     onno device reply diye diyeche kina.
//
// DB write user-er nijer token diye hoy (RLS: nijer row-i), tai
// service-role key lage na. Push notification ekhane pathano hoy
// na: send-push Edge Function admin token ba webhook secret chay,
// jeta Vercel env-e nai — secret env-e bosale pore jog hobe.
// =====================================================

const {
  generateReply, verifyUser, cleanMessages, limited, originOk,
  SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY
} = require("./_nexa-core");

const RESUME_MIN_AGE_MS = 45_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function dbHeaders(token) {
  return {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    Authorization: "Bearer " + token,
    "Content-Type": "application/json"
  };
}

// User-er token diye cma_ai_messages-e row insert (RLS own-row).
async function insertMessage(token, row) {
  try {
    const r = await fetch(SUPABASE_URL + "/rest/v1/cma_ai_messages", {
      method: "POST",
      headers: { ...dbHeaders(token), Prefer: "return=minimal" },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(8000)
    });
    return r.ok;
  } catch (e) {
    return false;
  }
}

async function fetchRecent(token, userId, chatId, limit) {
  const chatFilter = chatId
    ? "chat_id=eq." + encodeURIComponent(chatId)
    : "chat_id=is.null";
  const url = SUPABASE_URL + "/rest/v1/cma_ai_messages" +
    "?select=id,role,content,created_at" +
    "&user_id=eq." + encodeURIComponent(userId) +
    "&" + chatFilter +
    "&order=created_at.desc&limit=" + limit;
  const r = await fetch(url, {
    headers: dbHeaders(token),
    signal: AbortSignal.timeout(8000)
  });
  if (!r.ok) return null;
  const rows = await r.json().catch(() => null);
  return Array.isArray(rows) ? rows : null;
}

module.exports = async function handler(req, res) {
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
  if (!originOk(req)) return json(403, { error: "Forbidden" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};

  const mode = body.mode;
  if (mode !== "reply" && mode !== "resume") {
    return json(400, { error: "mode lagbe: reply ba resume" });
  }
  const chatId = body.chat_id == null ? null : String(body.chat_id);
  if (chatId !== null && !UUID_RE.test(chatId)) {
    return json(400, { error: "chat_id thik nai" });
  }

  let contents = null;
  let lastUserText = "";
  if (mode === "reply") {
    contents = cleanMessages(body.messages);
    if (!contents.length || contents[contents.length - 1].role !== "user") {
      return json(400, { error: "কোনো প্রশ্ন পাওয়া যায়নি।" });
    }
    lastUserText = contents[contents.length - 1].parts[0].text;
  }

  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) return json(500, { error: "Nexa AI এখনো সেটআপ করা হয়নি (GEMINI_API_KEY নেই)।" });

  const auth = String(req.headers["authorization"] || "");
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const userId = await verifyUser(req);
  if (!userId || !token) return json(401, { error: "Nexa AI ব্যবহার করতে আগে login করো।" });

  const ip = String(req.headers["x-forwarded-for"] || (req.socket && req.socket.remoteAddress) || "unknown")
    .split(",")[0].trim();
  const lim = limited("u:" + userId) || limited("ip:" + ip);
  if (lim === "min") return json(429, { error: "অনেক তাড়াতাড়ি প্রশ্ন করছো। একটু পরে আবার চেষ্টা করো।" });
  if (lim === "day") return json(429, { error: "আজকের প্রশ্নের সীমা শেষ। কাল আবার চেষ্টা করো।" });

  // ---- resume: DB history theke hariye jawa reply banaw ----
  let resumeUserMsgId = null;
  if (mode === "resume") {
    const rows = await fetchRecent(token, userId, chatId, 16);
    if (!rows || !rows.length) return json(200, { ok: true, resumed: false });
    const last = rows[0];
    if (last.role !== "user") return json(200, { ok: true, resumed: false });
    const age = Date.now() - (Date.parse(last.created_at) || 0);
    if (age < RESUME_MIN_AGE_MS) return json(200, { ok: true, resumed: false, pending: true });
    resumeUserMsgId = last.id;
    const history = rows.slice().reverse()
      .map((r) => ({ role: r.role, content: r.content }));
    contents = cleanMessages(history);
    if (!contents.length || contents[contents.length - 1].role !== "user") {
      return json(200, { ok: true, resumed: false });
    }
  }

  const result = await generateReply(key, contents, null);
  if (!result.ok) {
    if (result.status === 429) return json(429, { error: "Nexa AI এখন অনেক ব্যস্ত। একটু পরে আবার চেষ্টা করো।" });
    if (result.status === 500) return json(500, { error: "Nexa AI-এর API key ঠিক নেই।" });
    return json(502, { error: "Nexa AI উত্তর দিতে পারলো না। আবার চেষ্টা করো।" });
  }
  const reply = result.text;

  // Resume race guard: generate hote hote onno device/streaming
  // reply diye dile duplicate insert korbo na.
  if (mode === "resume") {
    const rows = await fetchRecent(token, userId, chatId, 1);
    if (rows && rows.length && rows[0].id !== resumeUserMsgId) {
      return json(200, { ok: true, resumed: false, already: true });
    }
  }

  let saved = true;
  if (mode === "reply" && body.save_user) {
    saved = await insertMessage(token, {
      user_id: userId, role: "user", content: lastUserText, chat_id: chatId
    }) && saved;
  }
  saved = await insertMessage(token, {
    user_id: userId, role: "assistant", content: reply, chat_id: chatId
  }) && saved;

  return json(200, { ok: true, resumed: mode === "resume", reply, saved });
};
module.exports.config = { maxDuration: 60 };
