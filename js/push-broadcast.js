/* ============================================================
   CMA — ADMIN PUSH BROADCAST TRIGGER
   Admin Panel theke kichu ADD / EDIT korle ba manual Send korle
   ei file ta:
     1) app_broadcasts table e ekta row joma dey, tarpor
     2) Supabase Edge Function (send-push) ke call kore, jeta
        shob subscribed phone e asol push notification pathay.
   Edge Function deploy / secret na thakle save ATKABE NA —
   shudhu console + return value te karon janabe, admin ke
   PUSH-SETUP.md er dike dekhabe.
   ============================================================ */
(function () {
  "use strict";

  var EDGE_URL = "https://egldvxcwtdpqbjreojsq.supabase.co/functions/v1/send-push";
  var DEDUPE_MS = 2 * 60 * 1000; // ekoi content 2 minute e ekbar-i

  function db() { return window.cmaSupabase || null; }

  async function accessToken() {
    try {
      var client = db();
      if (!client || !client.auth || !client.auth.getSession) return null;
      var res = await client.auth.getSession();
      return res && res.data && res.data.session ? res.data.session.access_token : null;
    } catch (e) { return null; }
  }

  function dedupeKey(table, title) {
    return "cma_push_dedupe_" + table + "_" + String(title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
  }

  function isDuplicate(table, title) {
    try {
      var last = Number(localStorage.getItem(dedupeKey(table, title)) || 0);
      if (last && Date.now() - last < DEDUPE_MS) return true;
      localStorage.setItem(dedupeKey(table, title), String(Date.now()));
      return false;
    } catch (e) { return false; }
  }

  // Table -> notification lekha. Banner / subject-er jonno null
  // (banner add korle notification jay na — PUSH-SETUP.md).
  function metaFor(table, title, isNew) {
    var name = String(title || "").trim() || "Change Maker Academy";
    switch (table) {
      case "free_videos":
        return { title: isNew ? "New free class" : "Free class updated", body: name + " — class ti ekhoni dekho", page: "?page=home" };
      case "cma_teachers":
        return { title: isNew ? "New teacher is here" : "Teacher updated", body: name + " — dekhe nao ke ashlen", page: "?page=teachers" };
      case "student_stories":
        return { title: isNew ? "Success story" : "Story updated", body: name + " — onuprerona nao", page: "?" };
      case "guide_posts":
        return { title: isNew ? "New guide" : "Guide updated", body: name, page: "?page=guide" };
      case "guide_items":
        return { title: isNew ? "Guide subject" : "Guide updated", body: name, page: "?page=guide" };
      case "guide_chapters":
        return { title: isNew ? "New PDF is here" : "PDF updated", body: name + " — PDF ti ekhoni poro", page: "?page=guide" };
      case "admission_sheets":
        return { title: isNew ? "New PDF is here" : "PDF updated", body: name, page: "?page=adm-start" };
      case "admission_classes":
        return { title: isNew ? "New admission class" : "Class updated", body: name, page: "?page=adm-start" };
      case "admission_mcq_posts":
      case "class_prep_mcq_posts":
        return { title: isNew ? "Are you ready?" : "Exam updated", body: name + " — tomar exam paper opekkha korche", page: "?page=home" };
      case "banners":
      case "free_subjects":
      case "free_chapters":
        return null;
      default:
        return { title: isNew ? "New update" : "Update", body: name, page: "?" };
    }
  }

  // Asol pathano: broadcast row + Edge Function call.
  async function send(opts) {
    var title = String(opts.title || "").trim();
    var body = String(opts.body || "").trim();
    var page = String(opts.page || "?").trim() || "?";
    if (!title || !body) return { ok: false, reason: "empty" };
    var client = db();
    if (!client) return { ok: false, reason: "no-supabase" };

    var broadcastId = opts.broadcast_id || null;
    if (!broadcastId) {
      try {
        var ins = await client.from("app_broadcasts")
          .insert({ title: title, body: body, page: page })
          .select("id").single();
        if (!ins.error && ins.data) broadcastId = ins.data.id;
      } catch (e) { console.warn("push broadcast insert:", e); }
    }

    var token = await accessToken();
    try {
      var res = await fetch(EDGE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {})
        },
        body: JSON.stringify({ title: title, body: body, page: page, broadcast_id: broadcastId }),
        signal: AbortSignal.timeout(15000)
      });
      var data = null;
      try { data = await res.json(); } catch (e) {}
      if (!res.ok) {
        return { ok: false, reason: (data && data.error) || ("edge-" + res.status) };
      }
      return { ok: true, sent: data && data.sent != null ? data.sent : 0, deduped: !!(data && data.deduped) };
    } catch (e) {
      return { ok: false, reason: "edge-unreachable" };
    }
  }

  // Admin save (add/edit) theke call hobe — fire-and-forget, save atkabe na.
  async function fromSave(opts) {
    var table = opts.table;
    var title = opts.title;
    var isNew = !!opts.isNew;
    var meta = metaFor(table, title, isNew);
    if (!meta) return { ok: true, skipped: true };
    if (isDuplicate(table, meta.title + "|" + meta.body)) {
      return { ok: true, deduped: true };
    }
    return send(meta);
  }

  window.CMAPushBroadcast = {
    send: send,
    fromSave: fromSave,
    metaFor: metaFor
  };
})();
