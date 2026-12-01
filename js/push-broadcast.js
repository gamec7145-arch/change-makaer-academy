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
  var DEDUPE_MS = 15 * 1000; // double-click / double-save guard — 15 second; asol dedupe server e (push_log, broadcast_id diye)
  var LS_LAST = "cma_push_last_result"; // sheshe pathano notification er folafol (Admin Panel e dekhay)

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

  // Table -> notification lekha. Shob table er jonno notification jay —
  // jekono add/edit ei phone e janiye dewa hoy.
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
        return { title: isNew ? "New banner" : "Banner updated", body: name + " — homepage e dekho", page: "?page=home" };
      case "free_subjects":
        return { title: isNew ? "New subject" : "Subject updated", body: name, page: "?page=home" };
      case "free_chapters":
        return { title: isNew ? "New chapter" : "Chapter updated", body: name + " — ekhoni dekho", page: "?page=home" };
      default:
        return { title: isNew ? "New update" : "Update", body: name, page: "?" };
    }
  }

  // Sheshe pathano notification er folafol save koro — Admin Panel
  // Push Notifications page e dekhay (koto phone e gelo, mot koto
  // phone subscribe kore ache). 0 ta phone mane keu bell chap diye
  // notification ON kore nai — tokhon karor phone ei jabe na.
  function saveLast(r) {
    try {
      localStorage.setItem(LS_LAST, JSON.stringify({
        ok: !!r.ok, sent: r.sent || 0, failed: r.failed || 0,
        subscriptions: (r.subscriptions != null ? r.subscriptions : null),
        fcm_sent: r.fcm_sent || 0, fcm_tokens: (r.fcm_tokens != null ? r.fcm_tokens : null),
        fcm_note: r.fcm_note || null,
        deduped: !!r.deduped, reason: r.reason || null, at: Date.now()
      }));
    } catch (e) {}
    return r;
  }

  // Fail er karon Bangla te — Admin Panel e dekhay.
  function reasonText(reason) {
    reason = String(reason || "");
    if (reason === "empty") return "Title ba Message faka chilo.";
    if (reason === "no-supabase") return "Supabase connect hoy nai — page reload diye abar try koro.";
    if (reason === "edge-unreachable") return "Edge Function er sathe jogajog hocche na — net / Supabase check koro, tarpor abar try koro.";
    if (reason === "push-broadcast-missing") return "Push code load hoy nai — page reload dao.";
    if (reason.indexOf("edge-401") === 0 || /Not authorized/i.test(reason)) return "Admin login Edge Function e accept hoy nai — Admin Panel theke logout kore abar login koro, tarpor try koro.";
    if (reason.indexOf("edge-") === 0) return "Edge Function error (" + reason + ") — abar try koro.";
    return reason || "Ojana karon.";
  }

  // Asol pathano: broadcast row + Edge Function call.
  async function send(opts) {
    var title = String(opts.title || "").trim();
    var body = String(opts.body || "").trim();
    var page = String(opts.page || "?").trim() || "?";
    // opts.user_id thakle shudhu oi user-er phone-e jabe (Edge Function
    // age thekei support kore). opts.notify_admins true hole shob
    // admin-er phone-e jabe (redeem request ashle admin der janate).
    var userId = opts.user_id ? String(opts.user_id) : null;
    var notifyAdmins = !!opts.notify_admins;
    if (!title || !body) return saveLast({ ok: false, reason: "empty" });
    var client = db();
    if (!client) return saveLast({ ok: false, reason: "no-supabase" });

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
        body: JSON.stringify(Object.assign(
          { title: title, body: body, page: page, broadcast_id: broadcastId },
          userId ? { user_id: userId } : {},
          notifyAdmins ? { notify_admins: true } : {}
        )),
        signal: AbortSignal.timeout(15000)
      });
      var data = null;
      try { data = await res.json(); } catch (e) {}
      if (!res.ok) {
        return saveLast({ ok: false, reason: (data && data.error) || ("edge-" + res.status) });
      }
      return saveLast({
        ok: true,
        sent: data && data.sent != null ? data.sent : 0,
        failed: data && data.failed != null ? data.failed : 0,
        subscriptions: data && data.subscriptions != null ? data.subscriptions : null,
        fcm_sent: data && data.fcm_sent != null ? data.fcm_sent : 0,
        fcm_tokens: data && data.fcm_tokens != null ? data.fcm_tokens : null,
        fcm_note: data && data.fcm_note ? data.fcm_note : null,
        deduped: !!(data && data.deduped)
      });
    } catch (e) {
      return saveLast({ ok: false, reason: "edge-unreachable" });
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
    metaFor: metaFor,
    reasonText: reasonText,
    lastResult: function () {
      try { var raw = localStorage.getItem(LS_LAST); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
    }
  };
})();
