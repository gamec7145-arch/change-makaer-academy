/* CMA: Real push notification — APK (FCM) + Web (VAPID)
   - Web (Chrome/PWA): FCM ekhane cholbe na — VAPID web push er file ta
     load koro (js/web-push.js). index.html 13MB howay ei loader diyei
     web push jora holo, index.html e hat dite hoy ni.
   - Native APK: FCM token Supabase device_tokens e save korbe.
     Notification ON/OFF hobe My Account card er bell theke
     (js/account.js #cmaPushBell) — web er bell er motoi, ek-i
     jaiga, ek-i niyom. Bell OFF korle ar token register hobe na,
     unregister kore token muchhe dewa hobe.
   - Firebase na thakle (purono APK, UA te "CMAPush" nai) bell
     chaple sposhto kore janabe je notun APK lagbe — chup kore
     kichu korbe na, app crash-o korbe na. */
(function () {
  "use strict";
  // PWA install loader: index.html 13MB howay oita edit kore push
  // kora jay na (413), tai manifest link + install button er kaj
  // js/pwa-install.js theke hoy — ei file ta shob page ei load hoy.
  // pwa-install.js nijei <link rel="manifest"> jog kore dey, ar
  // APK er bhitore kichu kore na.
  try {
    var pi = document.createElement("script");
    pi.src = "js/pwa-install.js";
    pi.defer = true;
    document.head.appendChild(pi);
  } catch (e) {}

  // Point system loader: index.html 13MB howay oita edit kora jay na,
  // tai js/points.js (window.CMAPoints) ekhan thekei load hoy —
  // web + APK duita tei, karon ei file ta shob page ei load hoy.
  try {
    var pts = document.createElement("script");
    pts.src = "js/points.js";
    pts.defer = true;
    document.head.appendChild(pts);
  } catch (e) {}

  // Click History tracker: kon user kun section-e click korlo, sheta
  // Supabase cma_click_events-e joma hoy — Admin Panel-er Dashboard >
  // Click History-te graph dekha jay. Table na thakle chupchap kichu
  // kore na (insert fail holeo site cholbe).
  try {
    var ct = document.createElement("script");
    ct.src = "js/click-track.js";
    ct.defer = true;
    document.head.appendChild(ct);
  } catch (e) {}

  // Ranking page loader: homepage-r bottom nav Ranking button theke
  // ?page=ranking khule — js/ranking.js (window.CMARanking) ekhan
  // thekei load hoy, index.html 13MB howay oita edit kora jay na.
  // ranking.js nijei nav button-ta chalu kore (data-cma-unavailable
  // soriye ?page=ranking bosay).
  try {
    var rk = document.createElement("script");
    rk.src = "js/ranking.js";
    rk.defer = true;
    document.head.appendChild(rk);
  } catch (e) {}

  // Weekly Top-3 Ranking Gift loader: js/ranking-gift.js
  // (window.CMARankingGift) — ranking detail card-er gift box,
  // flip picker, pin, timer, glow/claim. ranking.js openUserCard()
  // theke hook kora hoy, tai ranking.js-er pore load holei hobe.
  try {
    var rg = document.createElement("script");
    rg.src = "js/ranking-gift.js";
    rg.defer = true;
    document.head.appendChild(rg);
  } catch (e) {}

  // Game Changer 2.0 course price loader: js/course-prices.js
  // index.html 13MB howay oita edit kora jay na, tai homepage-er
  // .gc-card gulote course Value (price) JS diye bosano hoy —
  // card-er vitore, "বিস্তারিত দেখো"-er upore. Game Changer 2.0
  // heading theke "ফ্রি" lekha-o sorano hoy.
  try {
    var cp = document.createElement("script");
    cp.src = "js/course-prices.js";
    cp.defer = true;
    document.head.appendChild(cp);
  } catch (e) {}

  // Developer page loader: ?page=developer khule — js/developer.js
  // (window.CMADeveloper) ekhan thekei load hoy. Ei file-i
  // hamburger menu-tao sajay (Exam > Guide > Nexa AI > Teachers >
  // Admin Panel > About Us > Developer), index.html edit na kore.
  try {
    var dv = document.createElement("script");
    dv.src = "js/developer.js";
    dv.defer = true;
    document.head.appendChild(dv);
  } catch (e) {}

  // Founder page loader: ?page=founder khule — js/founder.js
  // (window.CMAFounder) ekhan thekei load hoy.
  try {
    var fd = document.createElement("script");
    fd.src = "js/founder.js";
    fd.defer = true;
    document.head.appendChild(fd);
  } catch (e) {}

  // Language switcher loader: ?page=language khule +
  // English mode-e UI translate kore — js/language.js
  // (window.CMALanguage) ekhan thekei load hoy.
  try {
    var lg = document.createElement("script");
    lg.src = "js/language.js";
    lg.defer = true;
    document.head.appendChild(lg);
  } catch (e) {}

  // Onboarding (3 step: Language > Auth > Theme) sorano
  // hoise (2026-12-03) — prothombar khulle ar dekhabe
  // na, app sorasori home-e khulbe.
  var C = window.Capacitor;
  // Web: web-push loader (ager motoi)
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) {
    var s = document.createElement("script");
    s.src = "js/web-push.js";
    s.defer = true;
    document.head.appendChild(s);
    return;
  }

  var LS_ENABLED = "cma_push_enabled"; // "1" = ON, "0" = OFF (user er pochondo)
  var LS_TOKEN = "cma_push_token";
  var hasFirebase = /CMAPush/.test(navigator.userAgent);

  var P = (C.Plugins || {});
  var Push = P.PushNotifications;
  var Local = P.LocalNotifications;

  var CHANNEL = "cma_default";
  var started = false;
  var bellBtn = null;
  var lastOn = null;

  function isOn() {
    try { return localStorage.getItem(LS_ENABLED) !== "0"; } catch (e) { return true; }
  }
  function setOn(v) {
    try { localStorage.setItem(LS_ENABLED, v ? "1" : "0"); } catch (e) {}
    lastOn = !!v;
    refreshUI(!!v);
  }

  function goTo(page) {
    page = String(page || "").trim();
    if (!page || page === "?") { return; }
    if (page.charAt(0) !== "?") page = "?" + page.replace(/^\/+/, "");
    window.location.href = window.location.origin + "/" + page;
  }

  async function saveToken(token) {
    try {
      var db = window.cmaSupabase;
      if (!db || !token) return;
      var uid = null;
      try { var u = await db.auth.getUser(); uid = u && u.data && u.data.user ? u.data.user.id : null; } catch (e) {}
      var res = await db.rpc("register_device_token", { p_token: token, p_user: uid, p_platform: "android" });
      if (res.error) console.warn("push token save:", res.error.message);
      else { try { localStorage.setItem(LS_TOKEN, token); } catch (e) {} }
    } catch (e) { console.warn("push token save:", e); }
  }

  async function deleteToken() {
    try {
      var token = null;
      try { token = localStorage.getItem(LS_TOKEN); } catch (e) {}
      var db = window.cmaSupabase;
      if (db && token) {
        try { await db.from("device_tokens").delete().eq("token", token); } catch (e) {}
      }
    } catch (e) {}
    try { localStorage.removeItem(LS_TOKEN); } catch (e) {}
  }

  async function start() {
    if (started) return;
    if (!hasFirebase || !Push) return;
    if (!isOn()) return;
    started = true;
    try {
      var perm = await Push.checkPermissions();
      if (perm.receive === "prompt" || perm.receive === "prompt-with-rationale") perm = await Push.requestPermissions();
      if (perm.receive !== "granted") { started = false; setOn(false); return; }

      try { await Push.createChannel({ id: CHANNEL, name: "Change Maker Academy", description: "Class, PDF ও অন্যান্য আপডেট", importance: 5, visibility: 1 }); } catch (e) {}

      Push.addListener("registration", function (t) { saveToken(t && t.value); });
      Push.addListener("registrationError", function (e) { console.warn("push registration:", e); });

      // App khola thakle FCM nijer notification dekhay na, tai nijera dekhai
      Push.addListener("pushNotificationReceived", async function (n) {
        try {
          if (!Local) return;
          await Local.schedule({ notifications: [{
            id: Math.floor(Date.now() % 2147483000),
            title: n.title || "Change Maker Academy",
            body: n.body || "",
            channelId: CHANNEL,
            extra: n.data || {}
          }] });
        } catch (e) {}
      });
      Push.addListener("pushNotificationActionPerformed", function (a) {
        var d = (a && a.notification && a.notification.data) || {};
        goTo(d.page);
      });
      if (Local && Local.addListener) {
        Local.addListener("localNotificationActionPerformed", function (a) {
          var d = (a && a.notification && a.notification.extra) || {};
          goTo(d.page);
        });
      }

      await Push.register();
      setOn(true);
    } catch (e) { console.warn("push start:", e); started = false; }
  }

  async function enable() {
    if (!hasFirebase || !Push) {
      alert("Ei APK te notification (Firebase) nai — notun APK install korle bell theke ON korte parbe.");
      refreshUI(false);
      return { ok: false, why: "no-firebase" };
    }
    setOn(true);
    started = false;
    await start();
    return { ok: true };
  }

  async function disable() {
    setOn(false);
    try { if (Push && Push.unregister) await Push.unregister(); } catch (e) {}
    await deleteToken();
    started = false;
    return { ok: true };
  }

  // ---------- Bell: My Account card er upore dan kunar bell ----------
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
      if (!hasFirebase || !Push) {
        st.textContent = "APK notification: ei APK te Firebase nai — notun APK install korle ekhan theke ON/OFF korte parbe.";
      } else {
        st.textContent = on
          ? "Notification ON ache — notun class / PDF / exam ashle phone e janiye dewa hobe."
          : "Notification OFF ache — bell chap diye ON koro, tahole notun kichu ashle phone e janiye dewa hobe.";
      }
    }
  }

  async function onBellClick() {
    if (!hasFirebase || !Push) {
      alert("Ei APK te notification (Firebase) nai — notun APK install korle bell theke ON korte parbe.");
      refreshUI(false);
      return;
    }
    if (isOn()) {
      if (confirm("Notification bondho korbe?")) await disable();
    } else {
      var r = await enable();
      if (!r.ok) alert("Notification on kora jayni. Abar try koro.");
    }
  }

  function bindAccountBell() {
    var btn = document.getElementById("cmaPushBell");
    if (!btn || btn === bellBtn) return;
    if (btn.dataset.cmaPushBound === "1") { bellBtn = btn; refreshUI(lastOn == null ? isOn() : lastOn); return; }
    btn.dataset.cmaPushBound = "1";
    if (!btn.innerHTML.trim()) btn.innerHTML = bellSVG();
    btn.addEventListener("click", onBellClick);
    bellBtn = btn;
    refreshUI(lastOn == null ? isOn() : lastOn);
  }

  // Account page SPA te pore render hote pare, tai MutationObserver
  if (document.body) {
    new MutationObserver(function () { bindAccountBell(); }).observe(document.body, { childList: true, subtree: true });
  }
  bindAccountBell();

  // expose — Admin / debug thekeo check kora jay
  window.CMANativePush = {
    isNative: true,
    hasFirebase: hasFirebase,
    isOn: isOn,
    enable: enable,
    disable: disable
  };

  function boot() { setTimeout(start, 2000); }
  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !started && isOn()) start(); });
})();
