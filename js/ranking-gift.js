// ==================================================
// CHANGE MAKER ACADEMY — WEEKLY TOP-3 RANKING GIFT
// window.CMARankingGift
//
// Ranking detail card (modal) er X-er pashe gol gift box.
// Top 3-e uthle (oi week-e) gift box dekhabe. Click korle
// 6-ta card ULTO (face-down) ashbe — ekta chaple flip hoye
// gift ber hobe. Flip-er por click korle gift show + pin
// hoye card-e atke thakbe sara week. Week: Friday rat 12:00
// AM theke porer Friday rat 12:00 AM (Friday rat 12 mane
// Saturday 00:00 Asia/Dhaka). Card-e countdown timer.
// Rule ektai: Keep your position — rank theke pore gele
// "Return to the rank" dekhabe, timer choltei thakbe;
// Friday rat 12-tar age rank-e fire ashle claim kora jabe.
// Friday rat 12-tay gift glow korbe → click korle claim:
//   50/100 point → auto account point-e add.
//   Creator 1 din → claim theke 24h Creator Panel-e post.
//   50% off → stored discount grant (paid course ashle apply).
//   Share your story → video link form + submit → admin-e msg.
//   Profile banner → claim-e admin Gift Management-e msg.
// Data: cma_ranking_gifts + cma_gift_claims, RPC
// pick_ranking_gift / claim_ranking_gift (supabase/
// ranking-gift-setup.sql). SQL na chalano thakle gift UI
// chupchap lukiye thakbe — ranking cholbe.
// Hook: js/ranking.js openUserCard() theke
// CMARankingGift.attachToCard(card, entry, {classNo, subject})
// call hoy. Load hoy js/push.js diye.
// ==================================================
(function () {
  "use strict";

  var GIFTS = [
    { key: "points50", label: "50 Points", sub: "অ্যাকাউন্টে ৫০ পয়েন্ট যোগ হবে", color: "#16996B" },
    { key: "creator", label: "Creator for 1 Day", sub: "২৪ ঘণ্টা Creator Panel-এ পোস্ট", color: "#7C3AED" },
    { key: "points100", label: "100 Points", sub: "অ্যাকাউন্টে ১০০ পয়েন্ট যোগ হবে", color: "#C92A44" },
    { key: "discount50", label: "50% Off Any Course", sub: "যেকোনো কোর্সে অর্ধেক দাম", color: "#B45309" },
    { key: "story", label: "Share Your Story", sub: "তোমার ভিডিও হোমপেজে আসবে", color: "#0369A1" },
    { key: "banner", label: "Profile on Banner", sub: "তোমার প্রোফাইল ব্যানারে", color: "#BE185D" }
  ];

  var GIFT_SVG = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/><path d="M12 8v13"/><path d="M12 8c-4.5.5-5.5-1.5-4.6-3.2C8.3 3.2 10.5 3.6 12 8zm0 0c4.5.5 5.5-1.5 4.6-3.2C15.7 3.2 13.5 3.6 12 8z"/></svg>';

  // ---------- styles ----------
  var css = document.createElement("style");
  css.textContent = [
    ".rg-gift-btn{position:absolute;top:12px;right:56px;width:36px;height:36px;border-radius:50%;border:0;background:linear-gradient(135deg,#FFE9A8,#F5B301);color:#7A5A00;font-size:19px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px -4px rgba(245,179,1,.8);z-index:2}",
    ".rg-gift-btn svg{width:20px;height:20px}",
    ".rg-gift-btn:active{transform:scale(.92)}",
    "@keyframes rgBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}",
    ".rg-gift-btn.rg-attn{animation:rgBounce 1.1s ease-in-out infinite}",
    "@keyframes rgGlow{0%,100%{box-shadow:0 0 0 0 rgba(245,179,1,.75),0 6px 16px -4px rgba(245,179,1,.8)}50%{box-shadow:0 0 0 9px rgba(245,179,1,0),0 6px 16px -4px rgba(245,179,1,.8)}}",
    ".rg-gift-btn.rg-glow{animation:rgGlow 1.4s ease-in-out infinite}",
    ".rg-pinned{margin:0 0 14px;background:#FFF8E6;border:1.5px solid #F5D67B;border-radius:16px;padding:13px 14px}",
    ".rg-pinned.rg-glow{border-color:#F5B301;animation:rgGlow 1.4s ease-in-out infinite}",
    ".rg-pinned-head{display:flex;align-items:center;gap:10px}",
    ".rg-pinned-ic{flex:none;width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#fff}",
    ".rg-pinned-ic svg{width:24px;height:24px}",
    ".rg-pinned-body{flex:1;min-width:0}",
    ".rg-pinned-label{font-size:15.5px;font-weight:800;color:#1a2238;line-height:1.3}",
    ".rg-pinned-sub{font-size:12.5px;color:#6b7482;margin-top:2px;line-height:1.45}",
    ".rg-timer{font-size:13.5px;font-weight:800;color:#C92A44;margin-top:8px}",
    ".rg-timer small{display:block;font-size:11px;color:#6b7482;font-weight:700}",
    ".rg-claim-btn{display:block;width:100%;margin-top:10px;border:0;border-radius:13px;padding:13px;font-size:15.5px;font-weight:800;color:#fff;background:linear-gradient(135deg,#F5B301,#D97706);cursor:pointer;box-shadow:0 12px 22px -10px rgba(217,119,6,.7)}",
    ".rg-claim-btn:active{transform:scale(.98)}",
    ".rg-claim-btn:disabled{opacity:.6;cursor:default;transform:none}",
    ".rg-pin-btn{display:block;width:100%;margin-top:10px;border:0;border-radius:13px;padding:13px;font-size:15.5px;font-weight:800;color:#fff;background:linear-gradient(135deg,#D92B45,#A3122B);cursor:pointer;box-shadow:0 12px 22px -10px rgba(201,42,68,.6)}",
    ".rg-pin-btn:active{transform:scale(.98)}",
    ".rg-pin-btn:disabled{opacity:.6;cursor:default;transform:none}",
    ".rg-note{font-size:12.5px;color:#6b7482;line-height:1.55;margin-top:8px}",
    ".rg-return{color:#B45309;font-weight:800}",
    ".rg-story-input{width:100%;height:46px;border-radius:12px;border:1.5px solid #f3dcdf;background:#fff;font:inherit;font-size:14px;color:#1a2238;padding:0 12px;outline:0;margin-top:10px;box-sizing:border-box}",
    ".rg-story-input:focus{border-color:#C92A44}",
    ".rg-story-rules{font-size:13px;color:#1a2238;line-height:1.75;background:#fff;border:1px dashed #f1b0b6;border-radius:12px;padding:11px 13px;margin-top:10px}",
    ".rg-story-rules b{color:#C92A44}",
    ".rg-picker-overlay{position:fixed;inset:0;background:rgba(20,5,10,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;z-index:10000}",
    ".rg-picker{width:min(430px,100%);max-height:88vh;overflow:auto;background:#fff;border-radius:26px;padding:22px 16px 16px;box-shadow:0 34px 80px -22px rgba(0,0,0,.55)}",
    ".rg-picker h3{margin:0 0 4px;font-size:18px;font-weight:800;color:#1a2238;text-align:center}",
    ".rg-picker p{margin:0 0 16px;font-size:13px;color:#6b7482;text-align:center;line-height:1.5}",
    ".rg-picker-x{float:right;width:32px;height:32px;border-radius:50%;border:0;background:#FFF0F1;color:#C92A44;font-size:19px;font-weight:800;line-height:1;cursor:pointer}",
    ".rg-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}",
    ".rg-card{aspect-ratio:3/4.2;perspective:800px;cursor:pointer}",
    ".rg-card-inner{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.2,.7,.3,1.15)}",
    ".rg-card.flipped .rg-card-inner{transform:rotateY(180deg)}",
    ".rg-card-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:8px;text-align:center}",
    ".rg-card-back{background:linear-gradient(160deg,#D92B45,#7A0E22);color:#fff;box-shadow:0 12px 22px -10px rgba(201,42,68,.65)}",
    ".rg-card-back svg{width:30px;height:30px;opacity:.95}",
    ".rg-card-back span{font-size:22px;font-weight:800;line-height:1}",
    ".rg-card-back small{font-size:10.5px;font-weight:700;opacity:.85}",
    ".rg-card-front{transform:rotateY(180deg);background:#FFF8E6;border:2px solid #F5B301;color:#1a2238}",
    ".rg-card-front svg{width:28px;height:28px}",
    ".rg-card-front b{font-size:12.5px;font-weight:800;line-height:1.3}",
    ".rg-card-front small{font-size:10.5px;color:#6b7482;line-height:1.35}",
    ".rg-card.dim{opacity:.45;pointer-events:none}",
    ".rg-picker-foot{margin-top:14px}",
    "@media (max-width:640px){.rg-grid{gap:8px}.rg-card-front b{font-size:11.5px}.rg-card-front small{font-size:10px}}"
  ].join("\n");
  document.head.appendChild(css);

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function db() { return window.cmaSupabase || null; }
  function giftByKey(key) {
    for (var i = 0; i < GIFTS.length; i++) if (GIFTS[i].key === key) return GIFTS[i];
    return null;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ---------- Dhaka week ----------
  // Friday rat 12 mane Friday shesh howar midnight = Saturday 00:00 Dhaka.
  // Week: Saturday 00:00 Dhaka theke porer Saturday 00:00 Dhaka.
  var DHAKA_MIN = 6 * 60;
  function dhakaParts(ms) {
    var d = new Date(ms + (DHAKA_MIN + new Date(ms).getTimezoneOffset()) * 60000);
    return {
      y: d.getUTCFullYear(), m: d.getUTCMonth(), date: d.getUTCDate(),
      dow: d.getUTCDay(), h: d.getUTCHours(), min: d.getUTCMinutes()
    };
  }
  function weekStartMs(nowMs) {
    var p = dhakaParts(nowMs);
    var daysSinceSat = (p.dow + 1) % 7; // Saturday dow=6 → 0
    var satUtc = Date.UTC(p.y, p.m, p.date - daysSinceSat, 0, 0, 0);
    return satUtc - DHAKA_MIN * 60000; // Dhaka midnight → UTC ms
  }
  function weekEndMs(nowMs) { return weekStartMs(nowMs) + 7 * 24 * 3600 * 1000; }
  function fmtCountdown(ms) {
    ms = Math.max(0, ms);
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400); s -= d * 86400;
    var h = Math.floor(s / 3600); s -= h * 3600;
    var m = Math.floor(s / 60); s -= m * 60;
    if (d > 0) return d + "d " + h + "h " + m + "m";
    if (h > 0) return h + "h " + m + "m " + s + "s";
    return m + "m " + s + "s";
  }

  // ---------- user / data ----------
  async function getUser() {
    var c = db();
    if (!c) return null;
    try {
      var r = await c.auth.getUser();
      var u = r && r.data && r.data.user;
      if (!u) return null;
      var meta = u.user_metadata || {};
      return { id: u.id, email: u.email || "", name: meta.full_name || meta.name || (u.email || "").split("@")[0] };
    } catch (e) { return null; }
  }

  // Current + ager week-er picked gift (claim window 2 week).
  async function loadGifts(userId, classNo, subject) {
    var c = db();
    if (!c) return [];
    var now = Date.now();
    var cutoff = new Date(weekStartMs(now) - 7 * 24 * 3600 * 1000).toISOString();
    try {
      var r = await c.from("cma_ranking_gifts").select("*")
        .eq("user_id", userId).eq("class_no", classNo).eq("subject", subject)
        .gte("week_start", cutoff)
        .order("week_start", { ascending: false });
      if (r.error || !r.data) return [];
      return r.data;
    } catch (e) { return []; }
  }

  async function pickGift(classNo, subject, rank, giftKey) {
    var c = db();
    if (!c) return { ok: false, error: "no-supabase" };
    try {
      var r = await c.rpc("pick_ranking_gift", {
        p_class_no: classNo, p_subject: subject, p_rank: rank, p_gift_type: giftKey
      });
      if (r.error) return { ok: false, error: r.error.message || "pick-failed" };
      return r.data || { ok: false, error: "pick-failed" };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }

  async function claimGift(giftId, details) {
    var c = db();
    if (!c) return { ok: false, error: "no-supabase" };
    try {
      var r = await c.rpc("claim_ranking_gift", {
        p_gift_id: giftId, p_details: details || {}
      });
      if (r.error) return { ok: false, error: r.error.message || "claim-failed" };
      return r.data || { ok: false, error: "claim-failed" };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }

  function giftState(gift, nowMs) {
    // 'waiting' (week cholche) / 'claimable' (week shesh, glow) /
    // 'expired' (claim window shesh) / 'claimed'
    if (!gift) return null;
    if (gift.status === "claimed") return "claimed";
    if (gift.status === "expired") return "expired";
    var end = new Date(gift.week_start).getTime() + 7 * 24 * 3600 * 1000;
    if (nowMs >= end + 7 * 24 * 3600 * 1000) return "expired";
    if (nowMs >= end) return "claimable";
    return "waiting";
  }

  // ---------- timers ----------
  var timers = [];
  function startTimer(hostEl, targetMs, label) {
    function tick() {
      if (!document.contains(hostEl)) { clearInterval(iv); return; }
      var left = targetMs - Date.now();
      var t = hostEl.querySelector(".rg-timer-val");
      if (t) t.textContent = left > 0 ? fmtCountdown(left) : "0m 0s";
      if (left <= 0) { clearInterval(iv); }
    }
    var iv = setInterval(tick, 1000);
    timers.push(iv);
    tick();
  }

  // ---------- picker (flip cards) ----------
  function openPicker(ctx, onPicked) {
    var overlay = el("div", "rg-picker-overlay");
    var box = el("div", "rg-picker");
    var x = el("button", "rg-picker-x", "×");
    x.type = "button";
    x.setAttribute("aria-label", "বন্ধ করো");
    x.addEventListener("click", function () { overlay.remove(); });
    box.append(x);
    box.append(el("h3", "", "Gift beche nao"));
    box.append(el("p", "", "৬টা কার্ড উল্টো আছে — একটায় চাপ দাও, flip হয়ে তোমার gift বের হবে।"));

    var order = shuffle(GIFTS);
    var grid = el("div", "rg-grid");
    var picked = null;
    var foot = el("div", "rg-picker-foot");
    var pinBtn = el("button", "rg-pin-btn", "Pin koro");
    pinBtn.type = "button";
    pinBtn.disabled = true;
    pinBtn.style.display = "none";
    foot.append(pinBtn);
    var note = el("div", "rg-note", "যেই gift উঠবে, সেটাই তোমার এই সপ্তাহের gift — সারা সপ্তাহ card-এ pin হয়ে থাকবে। শুক্রবার রাত ১২টায় glow করবে, তখন claim করতে পারবে।");
    note.style.textAlign = "center";
    foot.append(note);

    order.forEach(function (g) {
      var card = el("div", "rg-card");
      var inner = el("div", "rg-card-inner");
      var back = el("div", "rg-card-face rg-card-back");
      back.innerHTML = GIFT_SVG + "<span>?</span><small>CMA Gift</small>";
      var front = el("div", "rg-card-face rg-card-front");
      front.style.color = g.color;
      front.innerHTML = GIFT_SVG + "<b>" + g.label + "</b><small>" + g.sub + "</small>";
      inner.append(back, front);
      card.append(inner);
      card.addEventListener("click", function () {
        if (picked) return;
        picked = g;
        card.classList.add("flipped");
        grid.querySelectorAll(".rg-card").forEach(function (c) {
          if (c !== card) c.classList.add("dim");
        });
        pinBtn.style.display = "";
        pinBtn.disabled = false;
        pinBtn.textContent = "Pin koro — " + g.label;
      });
      grid.append(card);
    });

    pinBtn.addEventListener("click", async function () {
      if (!picked) return;
      pinBtn.disabled = true;
      pinBtn.textContent = "Pin hocche...";
      var res = await pickGift(ctx.classNo, ctx.subject, ctx.rank, picked.key);
      overlay.remove();
      if (res && res.ok) {
        onPicked(picked);
      } else if (res && res.already) {
        onPicked(giftByKey(res.gift_type) || picked);
      } else {
        alert("Gift pin kora jayni — internet check kore abar cheshta koro.");
        onPicked(null);
      }
    });

    box.append(grid, foot);
    overlay.append(box);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) overlay.remove();
    });
    document.body.append(overlay);
  }

  // ---------- pinned gift area ----------
  function buildPinnedArea(ctx, gift, entry, onRefresh) {
    var now = Date.now();
    var st = giftState(gift, now);
    var area = el("div", "rg-pinned");
    var g = gift ? giftByKey(gift.gift_type) : null;
    var inTop3 = Number(entry.rank) <= 3;

    // Gift box button-er glow state pore set hobe
    if (!gift) {
      var head = el("div", "rg-pinned-head");
      var ic = el("div", "rg-pinned-ic");
      ic.style.background = "linear-gradient(135deg,#F5B301,#D97706)";
      ic.innerHTML = GIFT_SVG;
      head.append(ic);
      var bd = el("div", "rg-pinned-body");
      bd.append(el("div", "rg-pinned-label", "Top 3! Gift nao"));
      bd.append(el("div", "rg-pinned-sub", "Gift box-এ চাপ দিয়ে ৬টা উল্টো কার্ড থেকে একটা gift বেছে নাও — সারা সপ্তাহ card-এ pin হয়ে থাকবে।"));
      head.append(bd);
      area.append(head);
      var openBtn = el("button", "rg-pin-btn", "Gift beche nao");
      openBtn.type = "button";
      openBtn.addEventListener("click", function () {
        openPicker(ctx, function (picked) { if (picked) onRefresh(); });
      });
      area.append(openBtn);
      var tm = el("div", "rg-timer");
      tm.append(el("small", "", "শুক্রবার রাত ১২:০০ পর্যন্ত"));
      tm.append(el("span", "rg-timer-val", ""));
      area.append(tm);
      startTimer(area, weekEndMs(now), "");
      return { area: area, state: "pick", gift: null };
    }

    var head2 = el("div", "rg-pinned-head");
    var ic2 = el("div", "rg-pinned-ic");
    ic2.style.background = g ? g.color : "#C92A44";
    ic2.innerHTML = GIFT_SVG;
    head2.append(ic2);
    var bd2 = el("div", "rg-pinned-body");
    bd2.append(el("div", "rg-pinned-label", g ? g.label : "Gift"));
    bd2.append(el("div", "rg-pinned-sub", g ? g.sub : ""));
    head2.append(bd2);
    area.append(head2);

    var end = new Date(gift.week_start).getTime() + 7 * 24 * 3600 * 1000;

    if (st === "claimed") {
      var done = el("div", "rg-note", "");
      if (gift.gift_type === "points50" || gift.gift_type === "points100") {
        done.textContent = "Claim hoyeche — point account-এ যোগ হয়ে গেছে।";
      } else if (gift.gift_type === "creator") {
        done.textContent = "Claim hoyeche — ২৪ ঘণ্টা Creator Panel-এ পোস্ট করতে পারবে।";
      } else if (gift.gift_type === "discount50") {
        done.textContent = "Claim hoyeche — ৫০% ছাড়ের grant save আছে। Paid course আসলে apply হবে।";
      } else {
        done.textContent = "Claim hoyeche — Admin-এ msg গেছে, review করে জানাবে।";
      }
      area.append(done);
      return { area: area, state: "claimed", gift: gift };
    }

    if (st === "expired") {
      area.append(el("div", "rg-note", "এই gift-এর সময় শেষ — পরের সপ্তাহে Top 3-এ উঠলে আবার gift পাবে।"));
      return { area: area, state: "expired", gift: gift };
    }

    if (!inTop3) {
      area.append(el("div", "rg-note rg-return", "Return to the rank — Top 3 থেকে পড়ে গেছো। শুক্রবার রাত ১২টার আগে rank-এ ফিরে আসলে claim করতে পারবে।"));
      var tmR = el("div", "rg-timer");
      tmR.append(el("small", "", "শুক্রবার রাত ১২:০০ পর্যন্ত — timer চলছে"));
      tmR.append(el("span", "rg-timer-val", ""));
      area.append(tmR);
      startTimer(area, end, "");
      return { area: area, state: "return", gift: gift };
    }

    if (st === "claimable") {
      area.classList.add("rg-glow");
      var cb = el("button", "rg-claim-btn", "Claim koro");
      cb.type = "button";
      cb.addEventListener("click", function () { showClaimForm(area, ctx, gift, onRefresh); });
      area.append(cb);
      area.append(el("div", "rg-note", "শুক্রবার রাত ১২টা বেজে গেছে — gift glow করছে! এখন claim করো।"));
      return { area: area, state: "claimable", gift: gift, claimBtn: cb };
    }

    // waiting
    var tmW = el("div", "rg-timer");
    tmW.append(el("small", "", "শুক্রবার রাত ১২:০০ পর্যন্ত"));
    tmW.append(el("span", "rg-timer-val", ""));
    area.append(tmW);
    startTimer(area, end, "");
    area.append(el("div", "rg-note", "Gift pin হয়ে আছে। Position ধরে রাখো (Keep your position) — শুক্রবার রাত ১২টায় glow করবে, তখন claim করতে পারবে।"));
    return { area: area, state: "waiting", gift: gift };
  }

  // ---------- claim form / confirm ----------
  function showClaimForm(area, ctx, gift, onRefresh) {
    var g = giftByKey(gift.gift_type);
    area.innerHTML = "";
    var head = el("div", "rg-pinned-head");
    var ic = el("div", "rg-pinned-ic");
    ic.style.background = g ? g.color : "#C92A44";
    ic.innerHTML = GIFT_SVG;
    head.append(ic);
    var bd = el("div", "rg-pinned-body");
    bd.append(el("div", "rg-pinned-label", g ? g.label : "Gift"));
    bd.append(el("div", "rg-pinned-sub", "Claim করছো"));
    head.append(bd);
    area.append(head);

    if (gift.gift_type === "points50" || gift.gift_type === "points100") {
      var pts = gift.gift_type === "points100" ? 100 : 50;
      var b = el("button", "rg-claim-btn", pts + " point claim koro");
      b.type = "button";
      b.addEventListener("click", async function () {
        b.disabled = true; b.textContent = "Claim hocche...";
        var res = await claimGift(gift.id, {});
        if (res && res.ok) {
          onRefresh();
          alert(pts + " point account-এ যোগ হয়েছে! Balance: " + (res.balance != null ? res.balance : "") + " point");
        } else if (res && res.already_claimed) {
          onRefresh();
          alert("এই gift আগেই claim করা হয়েছে।");
        } else {
          b.disabled = false; b.textContent = pts + " point claim koro";
          alert("Claim kora jayni — " + (res && res.error ? res.error : "abar cheshta koro"));
        }
      });
      area.append(b);
      return;
    }

    if (gift.gift_type === "story") {
      var rules = el("div", "rg-story-rules");
      rules.innerHTML = "<b>যা করতে হবে:</b><br>১. YouTube খোলো<br>২. তোমার অভিজ্ঞতার ভিডিওটি তোমার চ্যানেলে <b>unlisted</b> করে upload করো<br>৩. এখানে ভিডিওটির link share করো<br>৪. Submit বাটনে ক্লিক করো — Admin প্যানেলে msg যাবে, তারা তোমার ভিডিও review করে Homepage-এর <b>শিক্ষার্থীরা যা বলছে</b> সেকশনে add করে দেবে।";
      area.append(rules);
      var input = el("input", "rg-story-input");
      input.type = "url";
      input.placeholder = "Share your video link — https://youtube.com/watch?v=...";
      area.append(input);
      var sb = el("button", "rg-claim-btn", "Submit");
      sb.type = "button";
      sb.addEventListener("click", async function () {
        var url = (input.value || "").trim();
        if (!url || (url.indexOf("youtube.com") < 0 && url.indexOf("youtu.be") < 0)) {
          alert("YouTube video-r link dao (youtube.com / youtu.be).");
          input.focus();
          return;
        }
        sb.disabled = true; sb.textContent = "Submit hocche...";
        var res = await claimGift(gift.id, { video_url: url });
        if (res && res.ok) {
          onRefresh();
          alert("Submit হয়েছে! Admin তোমার ভিডিও review করে Homepage-এ add করে দেবে।");
        } else {
          sb.disabled = false; sb.textContent = "Submit";
          alert("Submit kora jayni — " + (res && res.error ? res.error : "abar cheshta koro"));
        }
      });
      area.append(sb);
      return;
    }

    // creator / discount50 / banner — confirm + submit
    var msg = el("div", "rg-note", "");
    if (gift.gift_type === "creator") msg.textContent = "Claim করলেই এখন থেকে ২৪ ঘণ্টা Creator Panel-এ পোস্ট করতে পারবে। Admin-এও msg যাবে।";
    else if (gift.gift_type === "discount50") msg.textContent = "Claim করলে ৫০% ছাড়ের grant তোমার account-এ save থাকবে — paid course আসলে course কিনতে গেলে অর্ধেক দাম দেখাবে। Admin-এও msg যাবে।";
    else msg.textContent = "Claim করলেই তোমার profile info + rank Admin-এ যাবে — তারা তোমার প্রোফাইল homepage banner-এ দেখাবে।";
    area.append(msg);
    var cb2 = el("button", "rg-claim-btn", "Submit");
    cb2.type = "button";
    cb2.addEventListener("click", async function () {
      cb2.disabled = true; cb2.textContent = "Submit hocche...";
      var res = await claimGift(gift.id, {});
      if (res && res.ok) {
        onRefresh();
        if (gift.gift_type === "creator") alert("Claim হয়েছে! এখন থেকে ২৪ ঘণ্টা Creator Panel-এ পোস্ট করতে পারবে।");
        else if (gift.gift_type === "discount50") alert("Claim হয়েছে! ৫০% ছাড়ের grant save আছে — paid course আসলে apply হবে।");
        else alert("Claim হয়েছে! Admin-এ msg গেছে — তারা তোমার প্রোফাইল banner-এ দেখাবে।");
      } else {
        cb2.disabled = false; cb2.textContent = "Submit";
        alert("Submit kora jayni — " + (res && res.error ? res.error : "abar cheshta koro"));
      }
    });
    area.append(cb2);
  }

  // ---------- attach to ranking detail card ----------
  async function attachToCard(card, entry, ctx) {
    try {
      var user = await getUser();
      if (!user) return;
      if (String(entry.user_id) !== String(user.id)) return; // shudhu nijer card-e
      var c = db();
      if (!c) return;

      var gifts = await loadGifts(user.id, ctx.classNo, ctx.subject);
      var now = Date.now();
      var curWeek = weekStartMs(now);

      // Relevant gift: age claimable (ager week, week shesh), tarpor current week-er picked.
      var claimable = null, current = null;
      gifts.forEach(function (gf) {
        if (gf.status !== "picked") return;
        var ws = new Date(gf.week_start).getTime();
        var end = ws + 7 * 24 * 3600 * 1000;
        if (now >= end && now < end + 7 * 24 * 3600 * 1000) {
          if (!claimable || ws > new Date(claimable.week_start).getTime()) claimable = gf;
        } else if (ws === curWeek) {
          current = gf;
        }
      });
      var gift = claimable || current;
      var inTop3 = Number(entry.rank) <= 3;

      // Gift box dekhabe jodi: ekhon Top 3-e ache, ba ei week-e
      // Top 3-e uthe gift pick koreche (pore gele Return to the rank).
      var showBox = inTop3 || !!gift;
      if (!showBox) return;

      var state = { gift: gift, inTop3: inTop3 };

      // Gift box button (X-er pashe)
      var btn = el("button", "rg-gift-btn", "");
      btn.type = "button";
      btn.setAttribute("aria-label", "Gift");
      btn.innerHTML = GIFT_SVG;
      if (!gift && inTop3) btn.classList.add("rg-attn");
      card.append(btn);

      var pinnedHost = null;
      function renderPinned() {
        loadGifts(user.id, ctx.classNo, ctx.subject).then(function (gs) {
          var now2 = Date.now();
          var cur2 = weekStartMs(now2);
          var cl = null, cu = null;
          gs.forEach(function (gf) {
            if (gf.status !== "picked") return;
            var ws = new Date(gf.week_start).getTime();
            var end = ws + 7 * 24 * 3600 * 1000;
            if (now2 >= end && now2 < end + 7 * 24 * 3600 * 1000) {
              if (!cl || ws > new Date(cl.week_start).getTime()) cl = gf;
            } else if (ws === cur2) cu = gf;
          });
          var gf2 = cl || cu;
          // Claimed gift-o dekhate hobe (status check)
          if (!gf2) {
            var done = gs.filter(function (x) { return x.status === "claimed"; })
              .sort(function (a, b) { return new Date(b.claimed_at) - new Date(a.claimed_at); })[0];
            if (done) gf2 = done;
          }
          var stats = card.querySelector(".rk-modal-stats");
          var built = buildPinnedArea(ctx, gf2, entry, renderPinned);
          if (pinnedHost) pinnedHost.remove();
          pinnedHost = built.area;
          if (stats && stats.parentNode) stats.parentNode.insertBefore(pinnedHost, stats.nextSibling);
          else card.append(pinnedHost);
          // Glow state gift button-e
          if (built.state === "claimable") btn.classList.add("rg-glow");
          else btn.classList.remove("rg-glow");
          state.gift = gf2;
        }).catch(function () {});
      }

      btn.addEventListener("click", function () {
        if (pinnedHost) {
          pinnedHost.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return;
        }
        if (!state.gift && inTop3) {
          openPicker(ctx, function () { renderPinned(); });
        }
      });

      renderPinned();
    } catch (e) {
      // Gift table/RPC na thakle (SQL ekhono run hoy nai) chupchap
      // kichu korbo na — ranking modal cholbe.
      return;
    }
  }

  // Future paid course purchase-er jonno: active discount grant.
  async function getActiveDiscount() {
    var user = await getUser();
    if (!user) return null;
    var c = db();
    if (!c) return null;
    try {
      var r = await c.from("cma_ranking_gifts").select("*")
        .eq("user_id", user.id).eq("gift_type", "discount50")
        .eq("status", "claimed")
        .order("claimed_at", { ascending: false }).limit(1).maybeSingle();
      if (r.error || !r.data) return null;
      return r.data;
    } catch (e) { return null; }
  }

  window.CMARankingGift = {
    attachToCard: attachToCard,
    getActiveDiscount: getActiveDiscount,
    weekStartMs: weekStartMs,
    weekEndMs: weekEndMs
  };
})();
