/* Click History tracker — website/app-e ke kun section-e click korlo,
   sheta Supabase cma_click_events table-e pathay.
   Admin Panel-er Dashboard > Click History-te graph akare dekha jay.
   js/push.js theke load hoy (index.html 13MB howay edit kora jay na).
   NOTE: tracking chalu howar POR theke data jombe — ager click-er
   kono hisab nai, tai graph prothome khali thakbe. */
(function () {
  "use strict";
  var SUPABASE_URL = "https://egldvxcwtdpqbjreojsq.supabase.co";
  var ANON_KEY = "sb_publishable_5PuGPLVHz9J6oy5aKdgnYg_hsJDg6T8";

  var SECTION_LABELS = {
    home: "Home",
    "live-class": "Live Class",
    exam: "Exam",
    "exam-preparation": "Exam Preparation",
    "free-courses": "Free Classes",
    "free-classes": "Free Classes",
    community: "Community",
    account: "Account",
    admission: "Admission",
    "game-changer": "Game Changer 2.0",
    teachers: "Teachers",
    "cma-video": "Video",
    "class-prep": "Class Preparation",
  };

  var me = null; // {id, email} — login kora thakle
  var meCheckedAt = 0;

  function client() { return window.cmaSupabase || null; }

  function refreshMe() {
    var now = Date.now();
    if (now - meCheckedAt < 60000) return;
    meCheckedAt = now;
    try {
      var sb = client();
      if (!sb || !sb.auth || !sb.auth.getUser) return;
      sb.auth.getUser().then(function (res) {
        var u = res && res.data && res.data.user;
        me = u ? { id: u.id, email: u.email || null } : null;
      }).catch(function () {});
    } catch (e) {}
  }

  function sectionOf(el) {
    var node = el;
    while (node && node !== document.body) {
      if (node.getAttribute && node.getAttribute("data-section")) {
        return node.getAttribute("data-section");
      }
      if (node.id && SECTION_LABELS[node.id]) return SECTION_LABELS[node.id];
      node = node.parentElement;
    }
    // Hash route (SPA page) theke section
    var hash = (location.hash || "").replace(/^#\/?/, "");
    if (hash) {
      var first = hash.split(/[?\/]/)[0];
      if (SECTION_LABELS[first]) return SECTION_LABELS[first];
      return first;
    }
    var path = (location.pathname || "/").replace(/^\/+|\.html$/g, "");
    if (path && path !== "index") return path;
    return "Home";
  }

  function labelOf(el) {
    var t = (el.getAttribute && (el.getAttribute("aria-label") || el.getAttribute("title"))) || "";
    if (!t) t = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
    if (!t && el.tagName === "IMG") t = el.getAttribute("alt") || "";
    return t.slice(0, 60) || null;
  }

  var lastKey = "";
  var lastAt = 0;

  function send(row) {
    var sb = client();
    if (sb) {
      try {
        sb.from("cma_click_events").insert(row).then(function () {}).catch(function () {});
        return;
      } catch (e) {}
    }
    try {
      fetch(SUPABASE_URL + "/rest/v1/cma_click_events", {
        method: "POST",
        keepalive: true,
        headers: {
          apikey: ANON_KEY,
          Authorization: "Bearer " + ANON_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(row),
      }).catch(function () {});
    } catch (e) {}
  }

  function onClick(event) {
    var el = event.target && event.target.closest
      ? event.target.closest("a, button, [data-track]")
      : null;
    if (!el) return;
    var tag = (el.tagName || "").toLowerCase();
    if (tag === "input" || tag === "select" || tag === "textarea") return;
    refreshMe();
    var section = sectionOf(el);
    var label = labelOf(el);
    // Eki button-e porpor double click — ekbar-i gonbe.
    var key = section + "|" + (label || "");
    var now = Date.now();
    if (key === lastKey && now - lastAt < 2000) return;
    lastKey = key; lastAt = now;
    send({
      user_id: me ? me.id : null,
      user_email: me ? me.email : null,
      section: section,
      label: label,
      page: location.pathname + location.hash,
    });
  }

  refreshMe();
  document.addEventListener("click", onClick, true);
})();
