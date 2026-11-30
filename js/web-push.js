/* ============================================================
   CMA — WEB PUSH (website / PWA, Chrome-Android soho)
   - User "Notification On koro" chaple browser permission niye
     PushManager subscription banay, Supabase push_subscriptions
     table e joma dey.
   - Tarpor Admin Panel theke kichu add/edit korle ba manual
     broadcast pathale Supabase Edge Function (send-push) oi
     subscription gulo te asol phone notification pathay — site
     bondho thakleo ashe (Chrome/PWA install kora thakle aro valo).
   - Site khola thakle app_broadcasts poll kore in-app toast-o dekhay,
     jate push enable na korleo notun kichu chokhe pore.
   VAPID public key — eta public, code e thaka thik ache.
   Private key kokhono ekhane likhbe na (Edge Function secret e thake).
   ============================================================ */
(function () {
  "use strict";

  var VAPID_PUBLIC_KEY = "BIdD6_PI0WrS480C3vc-9sD1ZXv8JZxBtQ8TP5jP6X9D7ALIm7B1im0kW81pSp8cUPwOPK5p9Bsn_or1dr-Xvcw";
  var LS_SUB = "cma_push_subscribed";
  var LS_SEEN = "cma_push_last_broadcast";
  var LS_DISMISSED = "cma_push_prompt_dismissed";

  // Native APK te FCM (js/push.js) er kaj — web push ekhane cholbe na.
  var C = window.Capacitor;
  if (C && C.isNativePlatform && C.isNativePlatform()) return;
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;

  function urlBase64ToUint8Array(base64String) {
    var padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    var base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    var raw = window.atob(base64);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function db() { return window.cmaSupabase || null; }

  async function waitForDb() {
    for (var i = 0; i < 50 && !db(); i++) {
      await new Promise(function (r) { setTimeout(r, 100); });
    }
    return db();
  }

  async function currentUserId() {
    try {
      var client = db();
      if (!client || !client.auth || !client.auth.getUser) return null;
      var res = await client.auth.getUser();
      return res && res.data && res.data.user ? res.data.user.id : null;
    } catch (e) { return null; }
  }

  async function getSubscription() {
    try {
      var reg = await navigator.serviceWorker.ready;
      return await reg.pushManager.getSubscription();
    } catch (e) { return null; }
  }

  async function saveSubscription(sub) {
    var client = await waitForDb();
    if (!client || !sub) return false;
    try {
      var json = sub.toJSON();
      var uid = await currentUserId();
      var res = await client.from("push_subscriptions").upsert({
        endpoint: sub.endpoint,
        p256dh: json.keys.p256dh,
        auth: json.keys.auth,
        user_id: uid,
        platform: "web"
      }, { onConflict: "endpoint" });
      if (res.error) { console.warn("push save:", res.error.message); return false; }
      try { localStorage.setItem(LS_SUB, "1"); } catch (e) {}
      return true;
    } catch (e) { console.warn("push save:", e); return false; }
  }

  async function removeSubscription(sub) {
    try {
      if (sub) {
        var client = await waitForDb();
        if (client) await client.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
        await sub.unsubscribe();
      }
    } catch (e) { console.warn("push unsubscribe:", e); }
    try { localStorage.removeItem(LS_SUB); } catch (e) {}
  }

  async function enable() {
    try {
      if (!("Notification" in window)) return { ok: false, why: "unsupported" };
      var perm = Notification.permission;
      if (perm === "denied") return { ok: false, why: "denied" };
      if (perm !== "granted") perm = await Notification.requestPermission();
      if (perm !== "granted") return { ok: false, why: perm };

      var reg = await navigator.serviceWorker.ready;
      var sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });
      }
      var saved = await saveSubscription(sub);
      if (!saved) return { ok: false, why: "save-failed" };
      refreshUI(true);
      return { ok: true };
    } catch (e) {
      console.warn("web push enable:", e);
      return { ok: false, why: String(e && e.message || e) };
    }
  }

  async function disable() {
    var sub = await getSubscription();
    await removeSubscription(sub);
    refreshUI(false);
    return { ok: true };
  }

  // ---------- UI: Account page er bell button + prothombar prompt ----------
  // Bell button ekhon homepage e vasoman thakbe na — Account page er
  // My Account card er upore dan kunay thakbe (js/account.js e render hoy).
  // Account page SPA te pore render hote pare, tai MutationObserver
  // diye button ta ashle bind kora hoy.
  var bellBtn = null;
  var promptBar = null;
  var lastOn = false;

  function bellSVG() {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/></svg>';
  }

  function refreshUI(on) {
    lastOn = !!on;
    if (bellBtn) {
      bellBtn.classList.toggle("cma-push-on", !!on);
      bellBtn.setAttribute("aria-label", on ? "Notification on ache — bondho korte chap dao" : "Notification on koro");
      bellBtn.title = on ? "Notification ON ache" : "Notification ON koro";
    }
    var st = document.getElementById("cmaPushStatus");
    if (st) {
      st.textContent = on
        ? "Notification ON ache — notun class / PDF / exam ashle phone e janiye dewa hobe."
        : "Notification OFF ache — bell chap diye ON koro, tahole notun kichu ashle phone e janiye dewa hobe.";
    }
  }

  async function onBellClick() {
    var sub = await getSubscription();
    if (sub) {
      if (confirm("Notification bondho korbe?")) await disable();
    } else {
      var r = await enable();
      if (!r.ok && r.why === "denied") {
        alert("Phone er Settings theke ei site er notification allow korte hobe — browser e block kora ache.");
      } else if (!r.ok) {
        alert("Notification on kora jayni. Abar try koro.");
      }
    }
  }

  function bindAccountBell() {
    var btn = document.getElementById("cmaPushBell");
    if (!btn || btn === bellBtn) return;
    if (btn.dataset.cmaPushBound === "1") { bellBtn = btn; refreshUI(lastOn); return; }
    btn.dataset.cmaPushBound = "1";
    if (!btn.innerHTML.trim()) btn.innerHTML = bellSVG();
    btn.addEventListener("click", onBellClick);
    bellBtn = btn;
    refreshUI(lastOn);
  }

  function makeUI() {
    var css = document.createElement("style");
    css.textContent =
      ".cma-push-bar{position:fixed;left:12px;right:12px;bottom:86px;z-index:61;background:#1c2236;color:#fff;border-radius:16px;padding:12px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 16px 32px -12px rgba(0,0,0,.5);font:inherit;font-size:14px}" +
      ".cma-push-bar b{flex:1;font-weight:800}" +
      ".cma-push-bar button{border:0;border-radius:12px;padding:9px 14px;font:inherit;font-weight:800;cursor:pointer}" +
      ".cma-push-bar .yes{background:#ef4a52;color:#fff}" +
      ".cma-push-bar .no{background:transparent;color:#cbd2e0}";
    document.head.appendChild(css);
  }

  function maybePrompt() {
    try {
      if (localStorage.getItem(LS_SUB) === "1") return;
      if (localStorage.getItem(LS_DISMISSED) === "1") return;
      if (!("Notification" in window) || Notification.permission !== "default") return;
    } catch (e) { return; }
    if (promptBar) return;
    promptBar = document.createElement("div");
    promptBar.className = "cma-push-bar";
    var b = document.createElement("b");
    b.textContent = "Notun class / PDF / exam ashle phone e notification pete chao?";
    var yes = document.createElement("button");
    yes.className = "yes"; yes.type = "button"; yes.textContent = "On koro";
    var no = document.createElement("button");
    no.className = "no"; no.type = "button"; no.textContent = "Pore";
    yes.addEventListener("click", async function () {
      promptBar.remove(); promptBar = null;
      await enable();
    });
    no.addEventListener("click", function () {
      try { localStorage.setItem(LS_DISMISSED, "1"); } catch (e) {}
      promptBar.remove(); promptBar = null;
    });
    promptBar.append(b, yes, no);
    document.body.appendChild(promptBar);
  }

  // ---------- Fallback: site khola thakle notun broadcast e in-app toast ----------
  function toast(title, body) {
    var t = document.createElement("div");
    t.className = "cma-push-bar";
    t.style.bottom = "150px";
    var b = document.createElement("b");
    b.textContent = title + " — " + body;
    var x = document.createElement("button");
    x.className = "no"; x.type = "button"; x.textContent = "✕";
    x.addEventListener("click", function () { t.remove(); });
    t.append(b, x);
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 8000);
    t.addEventListener("click", function (e) {
      if (e.target === x) return;
      t.remove();
    });
  }

  async function pollBroadcasts() {
    try {
      var client = db();
      if (!client) return;
      var res = await client.from("app_broadcasts")
        .select("id,title,body,page,created_at")
        .order("created_at", { ascending: false }).limit(1);
      if (res.error || !res.data || !res.data.length) return;
      var latest = res.data[0];
      var seen = null;
      try { seen = localStorage.getItem(LS_SEEN); } catch (e) {}
      if (!seen) {
        try { localStorage.setItem(LS_SEEN, String(latest.id)); } catch (e) {}
        return; // prothombar purono ta dekhiye birokto korbo na
      }
      if (String(latest.id) !== seen) {
        try { localStorage.setItem(LS_SEEN, String(latest.id)); } catch (e) {}
        toast(latest.title || "Change Maker Academy", latest.body || "");
      }
    } catch (e) { /* poll fail korle chupchap */ }
  }

  async function boot() {
    makeUI();
    bindAccountBell();
    try {
      var obs = new MutationObserver(function () { bindAccountBell(); });
      obs.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    var sub = await getSubscription();
    refreshUI(!!sub);
    if (sub) {
      // subscription ache kintu DB te save hoyeche kina nischit koro
      try { if (localStorage.getItem(LS_SUB) !== "1") await saveSubscription(sub); } catch (e) {}
    } else {
      setTimeout(maybePrompt, 4000);
    }
    await waitForDb();
    setInterval(pollBroadcasts, 60000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) pollBroadcasts();
    });
  }

  window.CMAWebPush = {
    enable: enable,
    disable: disable,
    isSubscribed: async function () { return !!(await getSubscription()); },
    status: function () {
      return ("Notification" in window) ? Notification.permission : "unsupported";
    }
  };

  if (document.readyState === "complete") setTimeout(boot, 1000);
  else window.addEventListener("load", function () { setTimeout(boot, 1000); });
})();
