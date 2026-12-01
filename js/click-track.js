/* Click History tracker v2 — website/app-e ke kun section-er kun jinish-e
   click korlo, sheta Supabase cma_click_events table-e pathay.
   Admin Panel-er Dashboard > Click History-te topic-wise drill-down
   (Free Classes / Online Exam / Game Changer 2.0 / Community) dekha jay.
   js/push.js theke load hoy (index.html 13MB howay edit kora jay na).
   NOTE: tracking chalu howar POR theke data jombe — ager click-er
   kono hisab nai. */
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

  // ?page=... theke section — SPA page bodle gele etai thik section dey.
  var PAGE_SECTIONS = [
    [/free-video-/, "Free Classes"],
    [/free-?classes/, "Free Classes"],
    [/online-exam|class-chapter|exam-prep|chironton/i, "Online Exam"],
    [/game-?changer/i, "Game Changer 2.0"],
    [/community/i, "Community"],
    [/admission/i, "Admission"],
    [/live-?class/i, "Live Class"],
    [/teacher/i, "Teachers"],
  ];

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

  function pageSection() {
    var q = location.search || "";
    for (var i = 0; i < PAGE_SECTIONS.length; i++) {
      if (PAGE_SECTIONS[i][0].test(q)) return PAGE_SECTIONS[i][1];
    }
    var hash = (location.hash || "").replace(/^#\/?/, "");
    if (hash) {
      var first = hash.split(/[?\/]/)[0];
      if (SECTION_LABELS[first]) return SECTION_LABELS[first];
      return first;
    }
    return null;
  }

  function sectionOf(el) {
    var ps = pageSection();
    if (ps) return ps;
    var node = el;
    while (node && node !== document.body) {
      if (node.getAttribute && node.getAttribute("data-section")) {
        return node.getAttribute("data-section");
      }
      if (node.id && SECTION_LABELS[node.id]) return SECTION_LABELS[node.id];
      node = node.parentElement;
    }
    var path = (location.pathname || "/").replace(/^\/+|\.html$/g, "");
    if (path && path !== "index") return path;
    return "Home";
  }

  function textOf(el) {
    var t = (el.getAttribute && (el.getAttribute("aria-label") || el.getAttribute("title"))) || "";
    if (!t) t = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
    if (!t && el.tagName === "IMG") t = el.getAttribute("alt") || "";
    return t;
  }

  // Kun jinish-e click holo — drill-down-er jonno item ber koro.
  function resolveItem(el) {
    if (!el || !el.closest) return { item: null, label: null };
    // Free Classes video card: <a href="?page=free-video-ID">
    var free = el.closest('a[href*="free-video-"]');
    if (free) {
      var m = /free-video-([^&?#]+)/.exec(free.getAttribute("href") || "");
      var titleEl = free.querySelector ? free.querySelector(".cma-free-title") : null;
      var title = titleEl ? (titleEl.textContent || "").replace(/^\s*(SSC|HSC)-/, "").trim() : "";
      return { item: m ? "free:" + decodeURIComponent(m[1]) : null, label: title || null };
    }
    // Exam course video card
    var vcard = el.closest(".exam-video-card");
    if (vcard) {
      var vt = vcard.querySelector ? vcard.querySelector(".exam-video-title") : null;
      var vtitle = vt ? (vt.textContent || "").trim() : "";
      return { item: vtitle ? vtitle.slice(0, 80) : null, label: vtitle ? vtitle.slice(0, 60) : null };
    }
    // Jekono card-link (?page=...): card-er title-i item
    var link = el.closest('a[href^="?page="]');
    if (link) {
      var txt = textOf(link);
      return { item: txt ? txt.slice(0, 80) : null, label: txt ? txt.slice(0, 60) : null };
    }
    return { item: null, label: null };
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
    var resolved = resolveItem(el);
    var label = resolved.label || textOf(el).slice(0, 60) || null;
    // Eki jinish-e porpor double click — ekbar-i gonbe.
    var key = section + "|" + (resolved.item || "") + "|" + (label || "");
    var now = Date.now();
    if (key === lastKey && now - lastAt < 2000) return;
    lastKey = key; lastAt = now;
    send({
      user_id: me ? me.id : null,
      user_email: me ? me.email : null,
      section: section,
      item: resolved.item,
      label: label,
      page: location.pathname + location.search + location.hash,
    });
  }

  refreshMe();
  document.addEventListener("click", onClick, true);
})();
