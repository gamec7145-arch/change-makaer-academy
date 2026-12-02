// ============================================================
// CMA Onboarding — prothombar app khulle (first install)
// Opening animation (splash) -> 3 page:
//   1. Language selection (বাংলা / English)
//   2. Sign Up / Sign In (pore kora jabe — Skip ache)
//   3. Theme selection (Light / Dark)
// Shudhu prothombar: sesh hole localStorage-e
// cma_onboarded = "1" boshe; erpor ar kokhono dekhabe na.
// ?page=onboarding diye icche korle abar khola jay.
// js/push.js theke load hoy (window.CMAOnboarding).
// ============================================================
(function () {
  "use strict";

  var FLAG = "cma_onboarded";
  var LOGO = "header-logo.png";

  var CSS = [
    ".ob-overlay{position:fixed;inset:0;z-index:9999;overflow-y:auto;display:flex;font-family:inherit;background:linear-gradient(155deg,#0B1F4D 0%,#123A7A 38%,#1D4ED8 68%,#7A1230 118%);background-size:220% 220%;animation:obBg 16s ease-in-out infinite}",
".ob-overlay::before{content:\"\";position:fixed;width:340px;height:340px;left:-110px;top:-90px;border-radius:50%;background:radial-gradient(circle,rgba(201,42,68,.55),rgba(201,42,68,0) 70%);pointer-events:none;animation:obDrift1 11s ease-in-out infinite alternate}",
".ob-overlay::after{content:\"\";position:fixed;width:380px;height:380px;right:-130px;bottom:-110px;border-radius:50%;background:radial-gradient(circle,rgba(59,130,246,.5),rgba(59,130,246,0) 70%);pointer-events:none;animation:obDrift2 13s ease-in-out infinite alternate}",
"@keyframes obBg{0%,100%{background-position:0% 0%}50%{background-position:100% 100%}}",
"@keyframes obDrift1{from{transform:translate(0,0)}to{transform:translate(46px,34px)}}",
"@keyframes obDrift2{from{transform:translate(0,0)}to{transform:translate(-40px,-30px)}}",
    ".ob-inner{width:100%;max-width:520px;margin:auto;position:relative;z-index:1;padding:28px 18px 40px;animation:obCardIn .45s ease both}",
"@keyframes obCardIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}",
    ".ob-splash{min-height:70vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;animation:obFade .6s ease both}",
    ".ob-splash img{width:120px;height:120px;object-fit:contain;animation:obPop .7s ease both}",
    ".ob-splash h1{margin:18px 0 6px;color:#fff;font-size:26px;font-weight:800}",
    ".ob-splash p{margin:0;color:rgba(255,255,255,.82);font-size:15px}",
    ".ob-dots{margin-top:22px;display:flex;gap:8px}",
    ".ob-dots i{width:9px;height:9px;border-radius:50%;background:#C92A44;animation:obBlink 1.1s infinite}",
    ".ob-dots i:nth-child(2){animation-delay:.18s}",
    ".ob-dots i:nth-child(3){animation-delay:.36s}",
    "@keyframes obFade{from{opacity:0}to{opacity:1}}",
    "@keyframes obPop{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}}",
    "@keyframes obBlink{0%,100%{opacity:.25}50%{opacity:1}}",
    ".ob-steps{display:flex;gap:8px;align-items:center;justify-content:center;margin:6px 0 20px}",
    ".ob-step{flex:1;max-width:110px;text-align:center}",
    ".ob-step i{display:block;height:6px;border-radius:99px;background:rgba(255,255,255,.28)}",
    ".ob-step.on i{background:#C92A44}",
    ".ob-step.done i{background:#60A5FA}",
    ".ob-step span{display:block;margin-top:6px;font-size:12px;font-weight:700;color:#CBD5E1}",
    ".ob-step.on span{color:#fff}",
    ".ob-card{background:#fff;border:1px solid #E2E8F0;border-radius:20px;box-shadow:0 4px 24px rgba(15,27,51,.06);padding:26px 22px 22px;text-align:center}",
    ".ob-title{margin:0;color:#0B1F4D;font-size:23px;font-weight:800}",
    ".ob-sub{margin:9px 0 0;color:#64748B;font-size:14px;line-height:1.6}",
    ".ob-opts{margin-top:20px;display:grid;gap:12px}",
    ".ob-opt{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#F8FAFF;border:2px solid #E2E8F0;border-radius:16px;padding:15px 17px;cursor:pointer;font-family:inherit}",
    ".ob-opt.on{border-color:#1D4ED8;background:#E8EFFF}",
    ".ob-opt b{flex:1;color:#0B1F4D;font-size:17px}",
    ".ob-opt span{color:#64748B;font-size:13px;font-weight:700}",
    ".ob-opt i{font-style:normal;color:#1D4ED8;font-size:20px;font-weight:900;width:24px;text-align:center}",
    ".ob-btn{display:block;width:100%;margin-top:18px;background:#C92A44;color:#fff;border:0;border-radius:12px;padding:14px;font-size:16px;font-weight:800;cursor:pointer;font-family:inherit}",
    ".ob-btn:disabled{opacity:.55;cursor:default}",
    ".ob-ghost{display:block;width:100%;margin-top:12px;background:transparent;color:#1D4ED8;border:0;font-size:14.5px;font-weight:700;cursor:pointer;font-family:inherit}",
    ".ob-back{display:inline-block;margin-bottom:14px;color:#0F1B33;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:7px 15px;font-size:14px;font-weight:800;cursor:pointer;font-family:inherit}",
    ".ob-tabs{display:flex;gap:8px;margin:20px 0 4px}",
    ".ob-tab{flex:1;padding:11px;border-radius:12px;border:1.5px solid #E2E8F0;background:#F8FAFF;font-weight:800;font-size:15px;color:#475569;cursor:pointer;font-family:inherit}",
    ".ob-tab.on{border-color:#C92A44;background:#FFF1F2;color:#C92A44}",
    ".ob-form{text-align:left;margin-top:14px;display:grid;gap:10px}",
    ".ob-form label{font-size:14px;font-weight:700;color:#0B1F4D}",
    ".ob-form input{width:100%;box-sizing:border-box;height:46px;border:1px solid #CBD5E1;border-radius:10px;padding:0 13px;font-size:15px;font-family:inherit}",
    ".ob-form input:focus{outline:2px solid #BFDBFE;border-color:#1D4ED8}",
    ".ob-msg{min-height:20px;margin-top:10px;font-size:13.5px;font-weight:700;color:#B91C1C}",
    ".ob-msg.ok{color:#15803D}",
    ".ob-theme{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:20px}",
    ".ob-tcard{border:2px solid #E2E8F0;border-radius:16px;overflow:hidden;cursor:pointer;background:#fff;padding:0;font-family:inherit;text-align:left}",
    ".ob-tcard.on{border-color:#1D4ED8}",
    ".ob-tprev{height:86px;padding:12px;box-sizing:border-box}",
    ".ob-tprev.light{background:#fff}",
    ".ob-tprev.dark{background:#0B1F4D}",
    ".ob-tprev b{display:block;height:9px;width:70%;border-radius:99px;margin-bottom:8px}",
    ".ob-tprev.light b{background:#0B1F4D}",
    ".ob-tprev.dark b{background:#fff}",
    ".ob-tprev span{display:block;height:7px;width:48%;border-radius:99px}",
    ".ob-tprev.light span{background:#CBD5E1}",
    ".ob-tprev.dark span{background:#475569}",
    ".ob-tname{display:flex;align-items:center;gap:8px;padding:11px 13px;font-weight:800;font-size:15px;color:#0B1F4D}",
    ".ob-tname i{font-style:normal;color:#1D4ED8;font-size:18px;font-weight:900;width:20px;text-align:center}",
    ".ob-foot{margin-top:22px;text-align:center;animation:obFade .7s ease both}",
".ob-footline{width:120px;height:2px;margin:0 auto 12px;border-radius:99px;background:linear-gradient(90deg,#C92A44,#3B82F6)}",
".ob-foot b{display:block;color:#fff;font-size:14px;font-weight:800;letter-spacing:.4px}",
".ob-foot span{display:block;margin-top:4px;color:rgba(255,255,255,.75);font-size:12.5px;font-weight:700;letter-spacing:2px}",
"html[data-theme=\"dark\"] .ob-card{background:#101E38;border-color:#1E3A5F;box-shadow:0 4px 24px rgba(0,0,0,.4)}",
"html[data-theme=\"dark\"] .ob-title,html[data-theme=\"dark\"] .ob-opt b,html[data-theme=\"dark\"] .ob-form label,html[data-theme=\"dark\"] .ob-tname{color:#F1F5F9}",
"html[data-theme=\"dark\"] .ob-sub,html[data-theme=\"dark\"] .ob-opt span,html[data-theme=\"dark\"] .ob-step span{color:#94A3B8}",
"html[data-theme=\"dark\"] .ob-step.on span{color:#fff}",
"html[data-theme=\"dark\"] .ob-opt{background:#0B1F4D;border-color:#1E3A5F}",
"html[data-theme=\"dark\"] .ob-opt.on{background:#172E5E;border-color:#3B82F6}",
"html[data-theme=\"dark\"] .ob-tab{background:#0B1F4D;border-color:#1E3A5F;color:#CBD5E1}",
"html[data-theme=\"dark\"] .ob-tab.on{background:#3B1D24;border-color:#C92A44;color:#FDA4AF}",
"html[data-theme=\"dark\"] .ob-form input{background:#0B1F4D;border-color:#1E3A5F;color:#F1F5F9}",
"html[data-theme=\"dark\"] .ob-back{background:#101E38;border-color:#1E3A5F;color:#F1F5F9}",
"html[data-theme=\"dark\"] .ob-tcard{background:#101E38;border-color:#1E3A5F}",
"html[data-theme=\"dark\"] .ob-tcard.on{border-color:#3B82F6}",
"@media (max-width:640px){.ob-card{padding:22px 16px 18px}.ob-title{font-size:21px}}"
  ].join("\n");

  var styleDone = false;
  function ensureStyle() {
    if (styleDone) return;
    styleDone = true;
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function supa() { return window.cmaSupabase || null; }

  function isDone() {
    try { return window.localStorage.getItem(FLAG) === "1"; } catch (e) { return false; }
  }
  function markDone() {
    try { window.localStorage.setItem(FLAG, "1"); } catch (e) {}
  }

  var overlay = null;
  var step = 0; // 0 = splash, 1 = language, 2 = auth, 3 = theme
  var started = false;
  var authMode = "login";
  var chosenTheme = null;
  var splashTimer = null;

  function lang() {
    return (window.CMALanguage && window.CMALanguage.get) ? window.CMALanguage.get() : "bn";
  }
  function applyLang() {
    if (window.CMALanguage && window.CMALanguage.apply) window.CMALanguage.apply();
  }

  function stepsBar(current) {
    var labels = ["ভাষা", "অ্যাকাউন্ট", "থিম"];
    var bar = el("div", "ob-steps");
    labels.forEach(function (label, i) {
      var s = el("div", "ob-step" + (i + 1 === current ? " on" : (i + 1 < current ? " done" : "")));
      s.appendChild(el("i", ""));
      s.appendChild(el("span", "", label));
      bar.appendChild(s);
    });
    return bar;
  }

  function backBtn(toStep) {
    var b = el("button", "ob-back", "← পেছনে যাও");
    b.type = "button";
    b.addEventListener("click", function () { go(toStep); });
    return b;
  }

  function footEl() {
    var f = el("div", "ob-foot");
    f.appendChild(el("div", "ob-footline"));
    f.appendChild(el("b", "", "Change Maker Academy"));
    f.appendChild(el("span", "", "Learn \u2022 Practice \u2022 Grow"));
    return f;
  }

  function primaryBtn(text, onClick) {
    var b = el("button", "ob-btn", text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  // ---------- Step 0: splash (opening animation) ----------
  function renderSplash() {
    var inner = el("div", "ob-inner");
    var sp = el("div", "ob-splash");
    var img = document.createElement("img");
    img.src = LOGO;
    img.alt = "Change Maker Academy";
    sp.appendChild(img);
    sp.appendChild(el("h1", "", "Change Maker Academy"));
    sp.appendChild(el("p", "", "Learn • Practice • Grow"));
    var dots = el("div", "ob-dots");
    dots.appendChild(el("i", "")); dots.appendChild(el("i", "")); dots.appendChild(el("i", ""));
    sp.appendChild(dots);
    inner.appendChild(sp);
    overlay.innerHTML = "";
    overlay.appendChild(inner);
    if (splashTimer) clearTimeout(splashTimer);
    splashTimer = setTimeout(function () { go(1); }, 1300);
  }

  // ---------- Step 1: Language ----------
  function renderLanguage() {
    var inner = el("div", "ob-inner");
    inner.appendChild(stepsBar(1));
    var card = el("div", "ob-card");
    card.appendChild(el("h1", "ob-title", "ভাষা বেছে নাও"));
    card.appendChild(el("p", "ob-sub", "বাংলা প্রধান ভাষা। English বেছে নিলে পরীক্ষার প্রশ্নপত্র, মেসেজ কথোপকথন আর PDF ছাড়া বাকি সব English-এ দেখাবে।"));
    var opts = el("div", "ob-opts");
    var cur = lang();
    [
      { l: "bn", label: "বাংলা", tag: "প্রধান ভাষা" },
      { l: "en", label: "English", tag: "English" }
    ].forEach(function (o) {
      var b = el("button", "ob-opt" + (cur === o.l ? " on" : ""));
      b.type = "button";
      b.appendChild(el("i", "", cur === o.l ? "✓" : ""));
      b.appendChild(el("b", "", o.label));
      b.appendChild(el("span", "", o.tag));
      b.addEventListener("click", function () {
        if (window.CMALanguage && window.CMALanguage.set) window.CMALanguage.set(o.l);
        cur = o.l;
        opts.querySelectorAll(".ob-opt").forEach(function (x, idx) {
          x.classList.toggle("on", idx === (o.l === "bn" ? 0 : 1));
          x.querySelector("i").textContent = idx === (o.l === "bn" ? 0 : 1) ? "✓" : "";
        });
        setTimeout(function () { go(2); }, 380);
      });
      opts.appendChild(b);
    });
    card.appendChild(opts);
    inner.appendChild(card);
    inner.appendChild(footEl());
    overlay.innerHTML = "";
    overlay.appendChild(inner);
    applyLang();
  }

  // ---------- Step 2: Auth ----------
  function authCard(inner, mode) {
    authMode = mode;
    var card = el("div", "ob-card");
    card.appendChild(el("h1", "ob-title", mode === "signup" ? "অ্যাকাউন্ট তৈরি করো" : "লগইন করো"));
    card.appendChild(el("p", "ob-sub", "একবার অ্যাকাউন্ট করলেই পরীক্ষা, র‍্যাংকিং, পয়েন্ট আর কমিউনিটি — সব খুলে যাবে।"));

    var tabs = el("div", "ob-tabs");
    var tLogin = el("button", "ob-tab" + (mode === "login" ? " on" : ""), "লগইন");
    var tSignup = el("button", "ob-tab" + (mode === "signup" ? " on" : ""), "সাইন আপ");
    tLogin.type = "button"; tSignup.type = "button";
    tLogin.addEventListener("click", function () { renderAuth("login"); });
    tSignup.addEventListener("click", function () { renderAuth("signup"); });
    tabs.appendChild(tLogin); tabs.appendChild(tSignup);
    card.appendChild(tabs);

    var form = el("form", "ob-form");
    var msg = el("div", "ob-msg");
    function showMsg(text, ok) {
      msg.textContent = text;
      msg.className = "ob-msg" + (ok ? " ok" : "");
    }
    if (mode === "signup") {
      form.appendChild(el("label", "", "পুরো নাম"));
      var nameI = document.createElement("input");
      nameI.type = "text"; nameI.placeholder = "Enter your full name"; nameI.required = true; nameI.maxLength = 100;
      form.appendChild(nameI);
    }
    form.appendChild(el("label", "", "ইমেইল"));
    var emailI = document.createElement("input");
    emailI.type = "email"; emailI.placeholder = "Enter your email"; emailI.required = true;
    form.appendChild(emailI);
    form.appendChild(el("label", "", "পাসওয়ার্ড"));
    var passI = document.createElement("input");
    passI.type = "password"; passI.placeholder = mode === "signup" ? "Create a password" : "Enter your password"; passI.required = true;
    if (mode === "signup") passI.minLength = 6;
    form.appendChild(passI);

    var submit = el("button", "ob-btn", mode === "signup" ? "অ্যাকাউন্ট তৈরি করো" : "লগইন করো");
    submit.type = "submit";
    form.appendChild(submit);
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var client = supa();
      if (!client) { showMsg("লগইন সিস্টেম এখনো রেডি না — Skip করে এগিয়ে যাও।"); return; }
      var email = emailI.value.trim();
      var pass = passI.value;
      if (mode === "signup" && !nameI.value.trim()) { showMsg("পুরো নাম লেখো।"); return; }
      submit.disabled = true;
      submit.textContent = "Please wait...";
      var done = function () { submit.disabled = false; submit.textContent = mode === "signup" ? "অ্যাকাউন্ট তৈরি করো" : "লগইন করো"; };
      if (mode === "signup") {
        client.auth.signUp({ email: email, password: pass, options: { data: { full_name: nameI.value.trim() } } })
          .then(function (res) {
            if (res.error) throw res.error;
            if (res.data && res.data.session) {
              window.cmaStudentSession = res.data.session;
              go(3);
            } else {
              showMsg("অ্যাকাউন্ট তৈরি হয়েছে! ইমেইল verify করে লগইন করো।", true);
              setTimeout(function () { renderAuth("login"); }, 1600);
            }
            done();
          })
          .catch(function (err) { showMsg((err && err.message) || "অ্যাকাউন্ট তৈরি হয়নি।"); done(); });
      } else {
        client.auth.signInWithPassword({ email: email, password: pass })
          .then(function (res) {
            if (res.error) throw res.error;
            window.cmaStudentSession = res.data.session;
            document.body.classList.add("logged-in");
            go(3);
            done();
          })
          .catch(function (err) { showMsg((err && err.message) || "লগইন হয়নি।"); done(); });
      }
    });
    card.appendChild(form);
    card.appendChild(msg);
    var skip = el("button", "ob-ghost", "পরে করব — Skip করো");
    skip.type = "button";
    skip.addEventListener("click", function () { go(3); });
    card.appendChild(skip);
    return card;
  }

  function renderAuth(mode) {
    var inner = el("div", "ob-inner");
    inner.appendChild(backBtn(1));
    inner.appendChild(stepsBar(2));
    var client = supa();
    if (!client) {
      var card = el("div", "ob-card");
      card.appendChild(el("h1", "ob-title", "অ্যাকাউন্ট"));
      card.appendChild(el("p", "ob-sub", "লগইন সিস্টেম এখনো রেডি না — Skip করে এগিয়ে যাও।"));
      card.appendChild(primaryBtn("এগিয়ে যাও →", function () { go(3); }));
      inner.appendChild(card);
      inner.appendChild(footEl());
      overlay.innerHTML = "";
      overlay.appendChild(inner);
      applyLang();
      return;
    }
    client.auth.getSession().then(function (res) {
      var session = res && res.data && res.data.session;
      var innerNow = el("div", "ob-inner");
      innerNow.appendChild(backBtn(1));
      innerNow.appendChild(stepsBar(2));
      if (session && session.user) {
        var card = el("div", "ob-card");
        card.appendChild(el("h1", "ob-title", "তুমি লগইন করা আছো"));
        card.appendChild(el("p", "ob-sub", session.user.email || ""));
        card.appendChild(primaryBtn("চালিয়ে যাও →", function () { go(3); }));
        innerNow.appendChild(card);
      } else {
        innerNow.appendChild(authCard(innerNow, mode || authMode));
      }
      innerNow.appendChild(footEl());
      overlay.innerHTML = "";
      overlay.appendChild(innerNow);
      applyLang();
    }).catch(function () {
      inner.appendChild(authCard(inner, mode || authMode));
      inner.appendChild(footEl());
      overlay.innerHTML = "";
      overlay.appendChild(inner);
      applyLang();
    });
    // Session check cholar shomoy auth form-i dekhao (flash komate)
    inner.appendChild(authCard(inner, mode || authMode));
    inner.appendChild(footEl());
    overlay.innerHTML = "";
    overlay.appendChild(inner);
    applyLang();
  }

  // ---------- Step 3: Theme ----------
  function renderTheme() {
    var inner = el("div", "ob-inner");
    inner.appendChild(backBtn(2));
    inner.appendChild(stepsBar(3));
    var card = el("div", "ob-card");
    card.appendChild(el("h1", "ob-title", "থিম বেছে নাও"));
    card.appendChild(el("p", "ob-sub", "যেটা চোখে আরাম লাগে সেটা বেছে নাও — পরে যেকোনো সময় বদলাতে পারবে।"));
    var cur = (window.cmaTheme && window.cmaTheme.get) ? window.cmaTheme.get() : "light";
    chosenTheme = cur;
    var grid = el("div", "ob-theme");
    [
      { t: "light", label: "হালকা", prev: "light" },
      { t: "dark", label: "গাঢ়", prev: "dark" }
    ].forEach(function (o) {
      var b = el("button", "ob-tcard" + (cur === o.t ? " on" : ""));
      b.type = "button";
      var prev = el("div", "ob-tprev " + o.prev);
      prev.appendChild(el("b", ""));
      prev.appendChild(el("span", ""));
      b.appendChild(prev);
      var nm = el("div", "ob-tname");
      nm.appendChild(el("i", "", cur === o.t ? "✓" : ""));
      nm.appendChild(el("span", "", o.label));
      b.appendChild(nm);
      b.addEventListener("click", function () {
        if (window.cmaTheme && window.cmaTheme.set) window.cmaTheme.set(o.t);
        chosenTheme = o.t;
        grid.querySelectorAll(".ob-tcard").forEach(function (x, idx) {
          x.classList.toggle("on", (idx === 0 && o.t === "light") || (idx === 1 && o.t === "dark"));
          x.querySelector(".ob-tname i").textContent = ((idx === 0 && o.t === "light") || (idx === 1 && o.t === "dark")) ? "✓" : "";
        });
      });
      grid.appendChild(b);
    });
    card.appendChild(grid);
    card.appendChild(primaryBtn("শুরু করো →", function () { finish(); }));
    inner.appendChild(card);
    inner.appendChild(footEl());
    overlay.innerHTML = "";
    overlay.appendChild(inner);
    applyLang();
  }

  function go(n) {
    step = n;
    if (!overlay) return;
    if (n === 0) renderSplash();
    else if (n === 1) renderLanguage();
    else if (n === 2) renderAuth("login");
    else if (n === 3) renderTheme();
  }

  function show() {
    if (started) return;
    started = true;
    ensureStyle();
    overlay = el("div", "ob-overlay");
    overlay.id = "cmaOnboarding";
    document.body.appendChild(overlay);
    go(0);
  }

  function hide() {
    if (splashTimer) clearTimeout(splashTimer);
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = null;
    started = false;
  }

  function finish() {
    markDone();
    hide();
    try { history.pushState({}, "", "?"); } catch (e) {}
    if (typeof window.renderRoute === "function") { try { window.renderRoute(); } catch (e) {} }
    else { try { window.location.href = "?"; } catch (e) {} }
  }

  function maybeStart() {
    if (isDone()) return false;
    if (!document.body) return false;
    show();
    return true;
  }

  function init() {
    // Prothombar hole splash + 3 step dekhao; na hole kichu koro na.
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { maybeStart(); });
    } else {
      maybeStart();
    }
  }
  init();

  window.CMAOnboarding = {
    render: function (page, isCurrent) { show(); return true; },
    maybeStart: maybeStart,
    isFirstRun: function () { return !isDone(); },
    finish: finish
  };
})();
