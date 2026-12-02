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
    ".ob-overlay{position:fixed;inset:0;z-index:9999;overflow-y:auto;display:flex;font-family:inherit;background:#F6F8FC}",
".ob-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}",
".ob-blob{position:absolute;border-radius:50%;filter:blur(46px);opacity:.6;animation:obDrift 16s ease-in-out infinite alternate}",
".ob-blob.b1{width:240px;height:240px;left:-60px;top:8%;background:#93C5FD}",
".ob-blob.b2{width:200px;height:200px;right:-50px;top:30%;background:#FBCFE8;animation-duration:19s;animation-delay:-6s}",
".ob-blob.b3{width:260px;height:260px;left:32%;bottom:-90px;background:#A7F3D0;animation-duration:14s;animation-delay:-3s}",
"@keyframes obDrift{from{transform:translate(0,0) scale(1)}to{transform:translate(26px,-22px) scale(1.08)}}",
".ob-bg i{position:absolute;border-radius:50%;background:#fff;box-shadow:0 0 8px rgba(255,255,255,.9);opacity:0;animation:obFloatUp 9s linear infinite}",
".ob-bg i:nth-child(4){left:12%;bottom:18%;width:6px;height:6px;animation-duration:11s}",
".ob-bg i:nth-child(5){left:28%;bottom:8%;width:4px;height:4px;animation-duration:8s;animation-delay:-3s}",
".ob-bg i:nth-child(6){left:55%;bottom:22%;width:5px;height:5px;animation-duration:10s;animation-delay:-5s}",
".ob-bg i:nth-child(7){left:74%;bottom:12%;width:6px;height:6px;animation-duration:12s;animation-delay:-2s}",
".ob-bg i:nth-child(8){left:88%;bottom:28%;width:4px;height:4px;animation-duration:9s;animation-delay:-7s}",
".ob-bg i:nth-child(9){left:42%;bottom:5%;width:5px;height:5px;animation-duration:13s;animation-delay:-4s}",
"@keyframes obFloatUp{0%{transform:translateY(0);opacity:0}15%{opacity:.8}85%{opacity:.7}100%{transform:translateY(-46px);opacity:0}}",
    ".ob-inner{width:100%;max-width:520px;margin:auto;position:relative;z-index:1;padding:28px 18px 40px;animation:obCardIn .55s cubic-bezier(.2,.9,.3,1.12) both}",
"@keyframes obCardIn{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}",
    ".ob-splash{min-height:70vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;animation:obFade .6s ease both}",
    ".ob-splash img{width:120px;height:120px;object-fit:contain;animation:obPop .7s ease both}",
    ".ob-splash h1{margin:18px 0 6px;color:#0B1F4D;font-size:26px;font-weight:800}",
    ".ob-splash p{margin:0;color:#64748B;font-size:15px}",
    ".ob-dots{margin-top:22px;display:flex;gap:8px}",
    ".ob-dots i{width:9px;height:9px;border-radius:50%;background:#C92A44;animation:obBlink 1.1s infinite}",
    ".ob-dots i:nth-child(2){animation-delay:.18s}",
    ".ob-dots i:nth-child(3){animation-delay:.36s}",
    "@keyframes obFade{from{opacity:0}to{opacity:1}}",
    "@keyframes obPop{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}}",
    "@keyframes obBlink{0%,100%{opacity:.25}50%{opacity:1}}",
    ".ob-steps{display:flex;gap:8px;align-items:center;justify-content:center;margin:6px 0 20px}",
    ".ob-step{flex:1;max-width:110px;text-align:center}",
    ".ob-step i{display:block;height:6px;border-radius:99px;background:#E2E8F0}",
    ".ob-step.on i{background:#C92A44;animation:obStepPulse 1.6s ease-in-out infinite}",
"@keyframes obStepPulse{0%,100%{box-shadow:0 0 0 0 rgba(201,42,68,.35)}50%{box-shadow:0 0 0 5px rgba(201,42,68,0)}}",
    ".ob-step.done i{background:#1D4ED8}",
    ".ob-step span{display:block;margin-top:6px;font-size:12px;font-weight:700;color:#64748B}",
    ".ob-step.on span{color:#0B1F4D}",
    ".ob-card{background:#fff;border:1px solid #E2E8F0;border-radius:20px;box-shadow:0 4px 24px rgba(15,27,51,.06);padding:26px 22px 22px;text-align:center}",
".ob-card>*:not(.ob-av){animation:obRise .45s cubic-bezier(.2,.8,.3,1) both}",
"@keyframes obRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}",
".ob-card>*:nth-child(2){animation-delay:.05s}",
".ob-card>*:nth-child(3){animation-delay:.1s}",
".ob-card>*:nth-child(4){animation-delay:.15s}",
".ob-card>*:nth-child(5){animation-delay:.2s}",
".ob-card>*:nth-child(6){animation-delay:.25s}",
    ".ob-title{margin:0;color:#0B1F4D;font-size:23px;font-weight:800}",
    ".ob-sub{margin:9px 0 0;color:#64748B;font-size:14px;line-height:1.6}",
    ".ob-opts{margin-top:20px;display:grid;gap:12px}",
    ".ob-opt{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#F8FAFF;border:2px solid #E2E8F0;border-radius:16px;padding:15px 17px;cursor:pointer;font-family:inherit;transition:transform .18s ease,border-color .18s ease,background .18s ease,box-shadow .18s ease}",
".ob-opt:active{transform:scale(.98)}",
".ob-opt.on{animation:obOptPop .35s ease}",
"@keyframes obOptPop{0%{transform:scale(.96)}60%{transform:scale(1.02)}100%{transform:scale(1)}}",
    ".ob-opt.on{border-color:#1D4ED8;background:#E8EFFF}",
    ".ob-opt b{flex:1;color:#0B1F4D;font-size:17px}",
    ".ob-opt span{color:#64748B;font-size:13px;font-weight:700}",
    ".ob-opt i{font-style:normal;color:#1D4ED8;font-size:20px;font-weight:900;width:24px;text-align:center}",
    ".ob-btn{display:block;width:100%;margin-top:18px;background:#C92A44;color:#fff;border:0;border-radius:12px;padding:14px;font-size:16px;font-weight:800;cursor:pointer;font-family:inherit;transition:transform .15s ease,box-shadow .2s ease;box-shadow:0 6px 16px rgba(201,42,68,.22)}",
".ob-btn:active{transform:scale(.97)}",
    ".ob-btn:disabled{opacity:.55;cursor:default}",
    ".ob-ghost{display:block;width:100%;margin-top:12px;background:transparent;color:#1D4ED8;border:0;font-size:14.5px;font-weight:700;cursor:pointer;font-family:inherit;transition:transform .15s ease}",
".ob-ghost:active{transform:scale(.96)}",
    ".ob-back{display:inline-block;margin-bottom:14px;color:#0F1B33;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:7px 15px;font-size:14px;font-weight:800;cursor:pointer;font-family:inherit;transition:transform .15s ease}",
".ob-back:active{transform:scale(.95)}",
    ".ob-tabs{display:flex;gap:8px;margin:20px 0 4px}",
    ".ob-tab{flex:1;padding:11px;border-radius:12px;border:1.5px solid #E2E8F0;background:#F8FAFF;font-weight:800;font-size:15px;color:#475569;cursor:pointer;font-family:inherit;transition:transform .15s ease,border-color .15s ease,background .15s ease}",
".ob-tab:active{transform:scale(.97)}",
".ob-tab.on{animation:obOptPop .35s ease}",
    ".ob-tab.on{border-color:#C92A44;background:#FFF1F2;color:#C92A44}",
    ".ob-form{text-align:left;margin-top:14px;display:grid;gap:10px}",
    ".ob-form label{font-size:14px;font-weight:700;color:#0B1F4D}",
    ".ob-form input{width:100%;box-sizing:border-box;height:46px;border:1px solid #CBD5E1;border-radius:10px;padding:0 13px;font-size:15px;font-family:inherit;transition:border-color .2s ease,box-shadow .2s ease}",
    ".ob-form input:focus{outline:2px solid #BFDBFE;border-color:#1D4ED8;box-shadow:0 0 0 4px rgba(29,78,216,.12)}",
    ".ob-msg{min-height:20px;margin-top:10px;font-size:13.5px;font-weight:700;color:#B91C1C}",
    ".ob-msg.ok{color:#15803D}",
    ".ob-theme{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:20px}",
    ".ob-tcard{border:2px solid #E2E8F0;border-radius:16px;overflow:hidden;cursor:pointer;background:#fff;padding:0;font-family:inherit;text-align:left;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}",
".ob-tcard:active{transform:scale(.98)}",
".ob-tcard.on{animation:obOptPop .35s ease}",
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
".ob-footline{width:120px;height:2px;margin:0 auto 12px;border-radius:99px;background:linear-gradient(90deg,#C92A44,#3B82F6,#C92A44);background-size:200% 100%;animation:obShimmer 4s linear infinite}",
"@keyframes obShimmer{from{background-position:0% 0}to{background-position:200% 0}}",
".ob-foot b{display:block;color:#0B1F4D;font-size:14px;font-weight:800;letter-spacing:.4px}",
".ob-foot span{display:block;margin-top:4px;color:#64748B;font-size:12.5px;font-weight:700;letter-spacing:2px}",
".ob-av{position:relative;z-index:2;width:168px;margin:8px auto 2px;text-align:center;animation:obAvBob 3.2s ease-in-out infinite}",
".ob-av svg{display:block;width:168px;height:auto}",
".ob-av-img{display:block;width:168px;height:auto}",
".ob-av-idle{transition:opacity .35s ease}",
".ob-av-typing,.ob-av-write{position:absolute;top:0;left:0;opacity:0;transition:opacity .35s ease}",
".ob-av.typing .ob-av-typing{opacity:1}",
".ob-av.typing .ob-av-idle{opacity:0}",
".ob-av.writing .ob-av-write-a{opacity:1}",
".ob-av.writing .ob-av-write-b{opacity:0;animation:obWriteAlt 1.4s steps(1,end) infinite}",
".ob-av.writing{animation:obAvBob 3.2s ease-in-out infinite,obWriteSway 1.4s ease-in-out infinite}",
".ob-av.writing .ob-av-idle{opacity:0}",
"@keyframes obAvBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}",
"@keyframes obWriteAlt{0%,49%{opacity:0}50%,100%{opacity:1}}",
"@keyframes obWriteSway{0%,100%{transform:translate(0,0) rotate(0deg)}25%{transform:translate(1.5px,1px) rotate(.4deg)}75%{transform:translate(-1.5px,1px) rotate(-.4deg)}}",
".ob-av-note{margin-top:1px;font-size:12.5px;font-weight:800;color:#C92A44;letter-spacing:.5px;opacity:0;transition:opacity .3s}",
".ob-av.writing .ob-av-note{opacity:1}",
".ob-av-eyes{transform-box:fill-box;transform-origin:center;animation:obAvBlink 4.6s ease-in-out infinite}",
"@keyframes obAvBlink{0%,90%,100%{transform:scaleY(1)}93%,95%{transform:scaleY(.08)}}",
".ob-av.typing .ob-av-eyes{animation-duration:1.5s}",
".ob-av-head{transform-box:fill-box;transform-origin:50% 85%;transition:transform .3s ease}",
".ob-av.typing .ob-av-head{transform:translateY(16px) scaleY(.78)}",
".ob-av.writing .ob-av-head{transform:rotate(4deg) translateY(3px)}",
".ob-av-armR{transform-box:fill-box;transform-origin:50% 0%}",
".ob-av-pupils{transform-box:fill-box;transform-origin:center;transition:transform .3s ease}",
".ob-av.typing .ob-av-pupils{transform:translateY(3px)}",
".ob-av-brows{transform-box:fill-box;transform-origin:center;transition:transform .3s ease}",
".ob-av.typing .ob-av-brows{transform:translateY(2px)}",
".ob-av-mouth{transform-box:fill-box;transform-origin:center;transition:transform .3s ease}",
".ob-av.typing .ob-av-mouth{transform:scaleY(.55)}",
".ob-av.writing .ob-av-pupils{transform:translateY(2.5px)}",
".ob-av.writing .ob-av-armR{animation:obAvWrite .5s ease-in-out infinite}",
"@keyframes obAvWrite{0%,100%{transform:translate(0,0) rotate(0deg)}20%{transform:translate(5px,2px) rotate(-6deg)}40%{transform:translate(-3px,3px) rotate(4deg)}60%{transform:translate(4px,1px) rotate(-5deg)}80%{transform:translate(-2px,2px) rotate(3deg)}}",
".ob-av-line{stroke-dasharray:60;stroke-dashoffset:60}",
".ob-av.writing .ob-av-line{animation:obAvLine 4.2s linear forwards}",
"@keyframes obAvLine{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}",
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


  // ---------- Teacher avatar: black blazer, choshma, notebook + kolom ----------
  // Prottek step-e thake. Idle: chokh pita-piti + halka dol. Typing: chokh
  // niche (notebook-er dike) + druto blink + matha halka jhuke. Writing:
  // daan hat kolom diye notebook-e lekhe (line draw hoy) 4.5s, tarpor next.
  var AVATAR_SVG = [
    '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Teacher avatar">',
    '<defs>',
    '<radialGradient id="avSkin" cx="42%" cy="35%" r="75%"><stop offset="0%" stop-color="#F0C49E"/><stop offset="55%" stop-color="#D69C6B"/><stop offset="100%" stop-color="#AC7648"/></radialGradient>',
    '<linearGradient id="avBlazer" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#232733"/><stop offset="45%" stop-color="#14161F"/><stop offset="100%" stop-color="#07080C"/></linearGradient>',
    '<linearGradient id="avShirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2B2F3D"/><stop offset="100%" stop-color="#1B1E28"/></linearGradient>',
    '<linearGradient id="avHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3A3F4E"/><stop offset="45%" stop-color="#1E212B"/><stop offset="100%" stop-color="#0B0C10"/></linearGradient>',
    '<linearGradient id="avNote" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFF9E6"/><stop offset="100%" stop-color="#EED9A2"/></linearGradient>',
    '<linearGradient id="avPen" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#5B9BF7"/><stop offset="55%" stop-color="#1D4ED8"/><stop offset="100%" stop-color="#16357F"/></linearGradient>',
    '</defs>',
    '<g class="ob-av-head">',
    '<circle cx="69" cy="74" r="5.5" fill="url(#avSkin)"/><circle cx="131" cy="74" r="5.5" fill="url(#avSkin)"/>',
    '<ellipse cx="100" cy="70" rx="30" ry="35" fill="url(#avSkin)"/>',
    '<ellipse cx="82" cy="82" rx="6" ry="3.5" fill="#C98A5A" opacity="0.22"/><ellipse cx="118" cy="82" rx="6" ry="3.5" fill="#C98A5A" opacity="0.22"/>',
    '<ellipse cx="100" cy="104" rx="10" ry="3" fill="#000" opacity="0.06"/>',
    '<path d="M68 66 Q64 52 70 44 Q68 32 78 30 Q78 20 88 22 L100 6 L112 16 Q120 12 124 22 Q132 22 132 32 Q138 40 134 50 Q138 58 132 66 Q128 54 118 49 Q100 44 82 49 Q72 54 68 66 Z" fill="url(#avHair)"/>',
    '<path d="M82 30 Q86 34 82 38 M100 10 Q104 14 100 18 M114 28 Q118 32 114 36" fill="none" stroke="#5A6274" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>',
    '<g class="ob-av-brows"><path d="M77 59 Q84 56 91 58" fill="none" stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round"/><path d="M109 58 Q116 56 123 59" fill="none" stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round"/></g>',
    '<g class="ob-av-eyes"><ellipse cx="84" cy="72" rx="5.5" ry="4.5" fill="#fff"/><ellipse cx="116" cy="72" rx="5.5" ry="4.5" fill="#fff"/><path d="M78.5 68 Q84 65.5 89.5 68" fill="none" stroke="#B57E4E" stroke-width="1.2" opacity="0.7"/><path d="M110.5 68 Q116 65.5 121.5 68" fill="none" stroke="#B57E4E" stroke-width="1.2" opacity="0.7"/><g class="ob-av-pupils"><circle cx="84" cy="72" r="3.1" fill="#2E1A0E"/><circle cx="116" cy="72" r="3.1" fill="#2E1A0E"/><circle cx="84" cy="72" r="1.7" fill="#111"/><circle cx="116" cy="72" r="1.7" fill="#111"/><circle cx="85" cy="70.8" r="0.9" fill="#fff"/><circle cx="117" cy="70.8" r="0.9" fill="#fff"/></g></g>',
    '<path d="M100 75 L98.5 84 Q100 86 102 84" fill="none" stroke="#C08A5E" stroke-width="2" stroke-linecap="round"/>',
    '<path d="M89 85 Q100 82 111 85 Q105 89 100 89 Q95 89 89 85 Z" fill="#1E1B18"/>',
    '<g class="ob-av-mouth"><path d="M88 89 Q100 92 112 89 Q100 98 88 89 Z" fill="#B45A3C"/><path d="M88 89 Q100 92 112 89" fill="none" stroke="#7E3A24" stroke-width="1" stroke-linecap="round"/></g>',
    '<path d="M69 70 Q70 90 82 99 Q100 106 118 99 Q130 90 131 70 Q128 86 116 94 Q100 100 84 94 Q72 86 69 70 Z" fill="#1E1B18"/>',
    '</g>',
    '<rect x="95" y="102" width="10" height="14" fill="url(#avSkin)"/>',
    '<path d="M42 200 L42 142 Q42 116 66 112 L134 112 Q158 116 158 142 L158 200 Z" fill="url(#avBlazer)"/>',
    '<ellipse cx="70" cy="126" rx="14" ry="6" fill="#fff" opacity="0.07" transform="rotate(-16 70 126)"/>',
    '<ellipse cx="134" cy="160" rx="10" ry="18" fill="#000" opacity="0.08"/>',
    '<path d="M100 116 L86 116 L100 152 L114 116 Z" fill="url(#avShirt)"/>',
    '<path d="M88 116 L100 130 L94 134 L84 118 Z" fill="#2E3242"/><path d="M112 116 L100 130 L106 134 L116 118 Z" fill="#2E3242"/>',
    '<path d="M86 116 L100 152 L80 148 L76 116 Z" fill="#1E222E"/><path d="M114 116 L100 152 L120 148 L124 116 Z" fill="#1E222E"/>',
    '<circle cx="100" cy="140" r="1.8" fill="#3A3F52"/>',
    '<path d="M128 152 L142 152" stroke="#2E3347" stroke-width="2" stroke-linecap="round"/>',
    '<path d="M58 128 Q50 140 48 152" fill="none" stroke="url(#avBlazer)" stroke-width="12" stroke-linecap="round"/>',
    '<rect x="44" y="137" width="58" height="42" rx="4" fill="#000" opacity="0.12"/>',
    '<rect x="42" y="134" width="58" height="42" rx="4" fill="url(#avNote)" stroke="#D9C58A" stroke-width="1.5"/>',
    '<path d="M48 144 L94 144 M48 152 L94 152 M48 160 L94 160" stroke="#C9B37E" stroke-width="1.2"/>',
    '<path class="ob-av-line" d="M48 168 Q58 164 68 168 T88 168" fill="none" stroke="#1D4ED8" stroke-width="2" stroke-linecap="round"/>',
    '<circle cx="48" cy="155" r="7" fill="url(#avSkin)"/>',
    '<g class="ob-av-armR"><path d="M142 126 Q132 142 102 158" fill="none" stroke="url(#avBlazer)" stroke-width="12" stroke-linecap="round"/><circle cx="110" cy="151" r="4.5" fill="#0E0F13" stroke="#3A3F52" stroke-width="1.5"/><circle cx="110" cy="151" r="1.2" fill="#8A93A8"/><circle cx="100" cy="160" r="7" fill="url(#avSkin)"/><rect x="96" y="146" width="5" height="18" rx="2.5" fill="url(#avPen)" transform="rotate(18 98 155)"/><rect x="97.2" y="147" width="1.6" height="15" rx="0.8" fill="#fff" opacity="0.5" transform="rotate(18 98 155)"/></g>',
    '</svg>'
  ].join("");
  var currentAv = null;
  var avWriteTimer = null;
  function avatarEl() {
    var av = el("div", "ob-av");
    // Normal avatar (doctor-board): idle / typing (matha
    // jhuka, chokh niche) / writing — 2 frame cycle
    // (A: chokh upore, mridu hashi / B: matha jhuka,
    // board-e likhche) + halka sway. PNG cutout,
    // theme-r shathe mishe jay, alada card na.
    var idle = el("img", "ob-av-img ob-av-idle");
    idle.src = "/images/avatar-normal-idle.png";
    idle.alt = "Teacher avatar";
    var typing = el("img", "ob-av-img ob-av-typing");
    typing.src = "/images/avatar-normal-typing.png";
    typing.alt = "";
    var writeA = el("img", "ob-av-img ob-av-write ob-av-write-a");
    writeA.src = "/images/avatar-normal-writing-a.png";
    writeA.alt = "";
    var writeB = el("img", "ob-av-img ob-av-write ob-av-write-b");
    writeB.src = "/images/avatar-normal-writing-b.png";
    writeB.alt = "";
    av.appendChild(idle);
    av.appendChild(typing);
    av.appendChild(writeA);
    av.appendChild(writeB);
    av.appendChild(el("div", "ob-av-note", "লিখছি..."));
    currentAv = av;
    return av;
  }
  function setAv(state) {
    if (!currentAv) return;
    currentAv.classList.remove("typing");
    currentAv.classList.remove("writing");
    if (state) currentAv.classList.add(state);
    // Live diagnostic: avatar-er state DOM-e thake, jate browser
    // probe-e pora jay (typing hocche kina). Dekha jay na.
    try { currentAv.setAttribute("data-av-state", state || "idle"); } catch (e) {}
  }
  // Typing watch — overlay-te delegated (innerHTML bodle geleo beche
  // thake; per-input listener-er pasapashi). Input-e focus/type
  // korlei avatar 'typing' hoy, focus sore gele idle-e fire.
  function watchTyping() {
    if (!overlay || overlay._typingWatched) return;
    overlay._typingWatched = true;
    var isField = function (t) {
      return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA");
    };
    overlay.addEventListener("focusin", function (ev) {
      if (isField(ev.target)) setAv("typing");
    });
    overlay.addEventListener("input", function (ev) {
      if (isField(ev.target)) setAv("typing");
    });
    overlay.addEventListener("keydown", function (ev) {
      if (isField(ev.target)) setAv("typing");
    });
    overlay.addEventListener("focusout", function () {
      setTimeout(function () {
        var ae = document.activeElement;
        if (!ae || !isField(ae)) setAv("");
      }, 120);
    });
    // Poll path: focus state 250ms-e check koro. Kono event miss
    // holeo, ba purano form-er blur timeout wipe korleo, typing
    // pose abar fire asbe. Writing cholle hat deo na.
    var typingPoll = setInterval(function () {
      if (!overlay || !overlay.parentNode) { clearInterval(typingPoll); return; }
      if (avWriteTimer) return;
      var ae = (typeof document !== "undefined") ? document.activeElement : null;
      if (typeof ae === "undefined" || !ae) return;
      if (isField(ae)) {
        var n = ae, inside = false;
        while (n) { if (n === overlay) { inside = true; break; } n = n.parentNode; }
        if (inside && currentAv && !currentAv.classList.contains("typing")) setAv("typing");
      } else if (currentAv && currentAv.classList.contains("typing")) {
        setAv("");
      }
    }, 250);
    overlay._typingPoll = typingPoll;
  }

  function avWriteThen(fn) {
    if (avWriteTimer) clearTimeout(avWriteTimer);
    setAv("writing");
    avWriteTimer = setTimeout(function () {
      avWriteTimer = null;
      setAv("");
      if (overlay && typeof fn === "function") fn();
    }, 4500);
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
    inner.appendChild(avatarEl());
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
    [nameI, emailI, passI].forEach(function (inp) {
      if (!inp) return;
      inp.addEventListener("focus", function () { setAv("typing"); });
      inp.addEventListener("input", function () { setAv("typing"); });
      inp.addEventListener("blur", function () {
        setTimeout(function () {
          var ae = document.activeElement;
          if (!ae || (ae !== nameI && ae !== emailI && ae !== passI)) setAv("");
        }, 120);
      });
    });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var client = supa();
      if (!client) { showMsg("লগইন সিস্টেম এখনো রেডি না — Skip করে এগিয়ে যাও।"); return; }
      var email = emailI.value.trim();
      var pass = passI.value;
      if (mode === "signup" && !nameI.value.trim()) { showMsg("পুরো নাম লেখো।"); return; }
      submit.disabled = true;
      submit.textContent = "লিখছি...";
      // Submit-e click korlei avatar likhte shuru kore
      // (4.5s), tarpor asol submit (auth) hoy.
      avWriteThen(function () {
      var done = function () { submit.disabled = false; submit.textContent = mode === "signup" ? "অ্যাকাউন্ট তৈরি করো" : "লগইন করো"; };
      if (mode === "signup") {
        client.auth.signUp({ email: email, password: pass, options: { data: { full_name: nameI.value.trim() } } })
          .then(function (res) {
            if (res.error) throw res.error;
            if (res.data && res.data.session) {
              window.cmaStudentSession = res.data.session;
              go(3); done();
            } else {
              showMsg("অ্যাকাউন্ট তৈরি হয়েছে! ইমেইল verify করে লগইন করো।", true);
              setTimeout(function () { renderAuth("login"); }, 1600);
              done();
            }
          })
          .catch(function (err) { showMsg((err && err.message) || "অ্যাকাউন্ট তৈরি হয়নি।"); done(); });
      } else {
        client.auth.signInWithPassword({ email: email, password: pass })
          .then(function (res) {
            if (res.error) throw res.error;
            window.cmaStudentSession = res.data.session;
            document.body.classList.add("logged-in");
            go(3); done();
          })
          .catch(function (err) { showMsg((err && err.message) || "লগইন হয়নি।"); done(); });
      }
      });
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
    inner.appendChild(avatarEl());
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
      innerNow.appendChild(avatarEl());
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
      var innerNow = el("div", "ob-inner");
      innerNow.appendChild(backBtn(1));
      innerNow.appendChild(stepsBar(2));
      innerNow.appendChild(avatarEl());
      innerNow.appendChild(authCard(innerNow, mode || authMode));
      innerNow.appendChild(footEl());
      overlay.innerHTML = "";
      overlay.appendChild(innerNow);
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
    inner.appendChild(avatarEl());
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
    var fb = primaryBtn("শুরু করো →", function () {
      fb.disabled = true;
      avWriteThen(function () { finish(); });
    });
    card.appendChild(fb);
    inner.appendChild(card);
    inner.appendChild(footEl());
    overlay.innerHTML = "";
    overlay.appendChild(inner);
    applyLang();
  }

  function go(n) {
    step = n;
    if (!overlay) return;
    if (avWriteTimer) { clearTimeout(avWriteTimer); avWriteTimer = null; setAv(""); }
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
    var bg = el("div", "ob-bg");
    bg.appendChild(el("div", "ob-blob b1"));
    bg.appendChild(el("div", "ob-blob b2"));
    bg.appendChild(el("div", "ob-blob b3"));
    for (var di = 0; di < 6; di++) bg.appendChild(el("i", ""));
    overlay.appendChild(bg);
    document.body.appendChild(overlay);
    watchTyping();
    go(0);
  }

  function hide() {
    if (splashTimer) clearTimeout(splashTimer);
    if (avWriteTimer) { clearTimeout(avWriteTimer); avWriteTimer = null; }
    if (overlay && overlay._typingPoll) { clearInterval(overlay._typingPoll); overlay._typingPoll = null; }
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
