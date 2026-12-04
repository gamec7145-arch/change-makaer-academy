// ==================================================
// CHANGE MAKER ACADEMY — RANKING (homepage bottom nav)
// Page: ?page=ranking
// Shurote 2 ta bar: Select Class + Select Subject.
// Niche Top 3 podium (bam-e 2, majhkhane 1, dan-e 3) — profile
// pic + point; click korle detail card khulbe (modal) —
// nam, ID, rank, point, ar oi subject-e joto exam dise
// shobar topic + time + point; niche "Profile View" button,
// oitate chaple tobei community profile-e jabe.
// Tar niche baki ra position-wise list-e: profile pic,
// community user ID, point. Cinematic design: dark podium
// stage, gradient avatar, gold glow, modal animation.
//
// Point (redeem point NA — eta alada, background-e chola
// ranking point): exam percent / 100. 100% = 1.00, 60% = 0.60.
// Proti student-er proti subject-e SHERA result dhora hoy.
// Point shoman hole je KOM shomoy-e shesh korse she age.
// Data ashe ranking Edge Function theke (service role diye
// cma_exam_results + cma_community_profiles pore).
// ==================================================
(function () {
  "use strict";

  var SUPABASE_URL = "https://egldvxcwtdpqbjreojsq.supabase.co";
  var ANON_KEY = "sb_publishable_5PuGPLVHz9J6oy5aKdgnYg_hsJDg6T8";
  var FN_URL = SUPABASE_URL + "/functions/v1/ranking";

  // @username cache (user_id -> username) — Ranking-e "ID: XXXX"-er
  // bodle @username dekhano hoy; na thakle ager ID-i thakbe.
  var usernameById = {};

  function idLabel(entry) {
    var u = entry && usernameById[entry.user_id];
    return u ? "@" + u : "ID: " + (entry ? entry.memberId : "");
  }

  async function loadUsernames(ids) {
    try {
      var sb = window.cmaSupabase;
      if (!sb || !ids || !ids.length) return;
      var res = await sb
        .from("cma_community_profiles")
        .select("user_id,username")
        .in("user_id", ids);
      (res.data || []).forEach(function (p) {
        if (p.username) usernameById[p.user_id] = p.username;
      });
    } catch (e) {}
  }

  // Class-wise subject (Bengali nam) — admin-er CLASS_SUBJECTS
  // thekei neowa. "11" mane একাদশ–দ্বাদশ (Class 12-o eikhanei).
  var CLASS_SUBJECTS = {
    "6": [["bangla", "বাংলা"], ["english", "ইংরেজি"], ["math", "গণিত"], ["science", "বিজ্ঞান"], ["bgs", "বাংলাদেশ ও বিশ্বপরিচয়"], ["ict", "তথ্য ও যোগাযোগ প্রযুক্তি"], ["religion", "ধর্ম ও নৈতিক শিক্ষা"], ["physical-education", "শারীরিক শিক্ষা ও স্বাস্থ্য"], ["work-life", "কর্ম ও জীবনমুখী শিক্ষা"], ["agriculture", "কৃষিশিক্ষা"], ["home-science", "গার্হস্থ্যবিজ্ঞান"], ["arts-crafts", "চারু ও কারুকলা"]],
    "9": [["bangla", "বাংলা"], ["english", "ইংরেজি"], ["general-math", "সাধারণ গণিত"], ["religion", "ধর্ম ও নৈতিক শিক্ষা"], ["ict", "তথ্য ও যোগাযোগ প্রযুক্তি"], ["career-education", "ক্যারিয়ার শিক্ষা"], ["physical-education", "শারীরিক শিক্ষা, স্বাস্থ্যবিজ্ঞান ও খেলাধুলা"], ["physics", "পদার্থবিজ্ঞান"], ["chemistry", "রসায়ন"], ["biology", "জীববিজ্ঞান"], ["higher-math", "উচ্চতর গণিত"], ["bangladesh-global-studies", "বাংলাদেশ ও বিশ্বপরিচয়"], ["business-entrepreneurship", "ব্যবসায় উদ্যোগ"], ["accounting", "হিসাববিজ্ঞান"], ["finance-banking", "ফিন্যান্স ও ব্যাংকিং"], ["history", "বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা"], ["geography", "ভূগোল ও পরিবেশ"], ["economics", "অর্থনীতি"], ["civics", "পৌরনীতি ও নাগরিকতা"], ["general-science", "সাধারণ বিজ্ঞান"], ["agriculture", "কৃষিশিক্ষা"], ["home-science", "গার্হস্থ্যবিজ্ঞান"], ["arts-crafts", "চারু ও কারুকলা"], ["music", "সংগীত"]],
    "11": [["bangla", "বাংলা"], ["english", "ইংরেজি"], ["ict", "তথ্য ও যোগাযোগ প্রযুক্তি"], ["physics", "পদার্থবিজ্ঞান"], ["chemistry", "রসায়ন"], ["biology", "জীববিজ্ঞান"], ["higher-math", "উচ্চতর গণিত"], ["business-management", "ব্যবসায় সংগঠন ও ব্যবস্থাপনা"], ["accounting", "হিসাববিজ্ঞান"], ["finance-banking", "ফিন্যান্স, ব্যাংকিং ও বিমা"], ["production-marketing", "উৎপাদন ব্যবস্থাপনা ও বিপণন"], ["tourism-hospitality", "পর্যটন ও আতিথেয়তা"], ["human-resource", "মানবসম্পদ ব্যবস্থাপনা"], ["history", "ইতিহাস"], ["islamic-history", "ইসলামের ইতিহাস ও সংস্কৃতি"], ["civics", "পৌরনীতি ও সুশাসন"], ["economics", "অর্থনীতি"], ["logic", "যুক্তিবিদ্যা"], ["sociology", "সমাজবিজ্ঞান"], ["social-work", "সমাজকর্ম"], ["islamic-studies", "ইসলাম শিক্ষা"], ["anthropology", "নৃবিজ্ঞান"], ["geography", "ভূগোল"], ["psychology", "মনোবিজ্ঞান"], ["statistics", "পরিসংখ্যান"], ["agriculture", "কৃষিশিক্ষা"], ["home-science", "গার্হস্থ্য বিজ্ঞান"], ["soil-science", "মৃত্তিকা বিজ্ঞান"], ["engineering-drawing", "প্রকৌশল অঙ্কন"], ["fine-arts", "চারুকলা"], ["sports", "ক্রীড়া"]]
  };
  CLASS_SUBJECTS["7"] = CLASS_SUBJECTS["6"];
  CLASS_SUBJECTS["8"] = CLASS_SUBJECTS["6"];
  CLASS_SUBJECTS["10"] = CLASS_SUBJECTS["9"];
  CLASS_SUBJECTS["12"] = CLASS_SUBJECTS["11"];

  var CLASS_NAMES = {
    "6": "ষষ্ঠ শ্রেণি", "7": "সপ্তম শ্রেণি", "8": "অষ্টম শ্রেণি",
    "9": "নবম শ্রেণি", "10": "দশম শ্রেণি",
    "11": "একাদশ–দ্বাদশ শ্রেণি", "12": "দ্বাদশ শ্রেণি"
  };

  // ---------- styles ----------
  var css = document.createElement("style");
  css.textContent = [
    ".rk-back{display:inline-flex;align-items:center;color:#C92A44;font-weight:800;font-size:15.5px;text-decoration:none;margin-bottom:14px}",
    ".rk-filters{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 18px}",
    ".rk-filters label{display:grid;gap:6px;font-size:13px;font-weight:700;color:#1a2238}",
    ".rk-filters select{height:48px;border-radius:12px;border:1.5px solid #f3dcdf;background:#fff;font:inherit;font-size:15px;color:#1a2238;padding:0 12px;outline:0}",
    ".rk-filters select:focus{border-color:#C92A44}",
    ".rk-status{text-align:center;color:#6b7482;font-weight:700;padding:26px 10px;background:#fff;border:1px dashed #f1b0b6;border-radius:18px}",
    ".rk-podium{display:flex;gap:10px;align-items:flex-end;margin:0 0 20px}",
    "@keyframes rkUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}",
    "@keyframes rkFade{from{opacity:0}to{opacity:1}}",
    "@keyframes rkPop{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}",
    ".rk-podium-card{animation:rkUp .5s ease both}",
    ".rk-modal-overlay{position:fixed;inset:0;background:rgba(20,5,10,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;animation:rkFade .2s ease both}",
    ".rk-modal{position:relative;width:min(430px,100%);max-height:86vh;overflow:auto;background:#fff;border-radius:26px;padding:24px 18px 18px;box-shadow:0 34px 80px -22px rgba(0,0,0,.55);animation:rkPop .3s cubic-bezier(.2,.9,.3,1.15) both}",
    ".rk-modal::before{content:'';position:absolute;top:0;left:28px;right:28px;height:4px;border-radius:0 0 6px 6px;background:linear-gradient(90deg,#C92A44,#F5B301)}",
    ".rk-modal-x{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:0;background:#FFF0F1;color:#C92A44;font-size:22px;font-weight:800;line-height:1;cursor:pointer}",
    ".rk-modal-head{display:flex;gap:14px;align-items:center;margin-bottom:14px}",
    ".rk-modal-head .rk-name{font-size:18.5px}",
    ".rk-modal-head .rk-id{font-size:13px}",
    ".rk-modal-head .rk-ava,.rk-modal-head .rk-ava-fallback{width:74px;height:74px;margin:0;flex:none;font-size:30px}",
    ".rk-modal-stats{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:16px}",
    ".rk-modal-stat{background:#FFF5F6;border:1px solid #FBE3E6;border-radius:14px;padding:10px 6px;text-align:center}",
    ".rk-modal-stat small{display:block;font-size:11px;color:#6b7482;font-weight:700;margin-bottom:2px}",
    ".rk-modal-stat b{font-size:16.5px;color:#1a2238}",
    ".rk-modal-stat b.red{color:#C92A44}",
    ".rk-modal-sec{font-size:15.5px;font-weight:800;color:#1a2238;margin:0 0 4px}",
    ".rk-modal-sub{font-size:12.5px;color:#6b7482;margin:0 0 6px}",
    ".rk-attempt{display:flex;align-items:center;gap:10px;padding:11px 2px;border-bottom:1px solid #F6E3E6}",
    ".rk-attempt:last-child{border-bottom:0}",
    ".rk-attempt-title{flex:1;min-width:0;font-size:14px;font-weight:700;color:#1a2238;line-height:1.4}",
    ".rk-attempt-title small{display:block;font-size:11.5px;color:#6b7482;font-weight:500}",
    ".rk-attempt-point{text-align:right;flex:none}",
    ".rk-attempt-point b{display:block;font-size:16px;color:#C92A44}",
    ".rk-attempt-point span{font-size:11.5px;color:#6b7482}",
    ".rk-best{display:inline-block;font-size:10.5px;font-weight:800;color:#7A5A00;background:linear-gradient(90deg,#FFE9A8,#F5B301);border-radius:20px;padding:2px 8px;margin-left:6px;vertical-align:1px}",
    ".rk-profile-btn{display:block;text-align:center;background:linear-gradient(135deg,#D92B45,#A3122B);color:#fff;font-weight:800;font-size:15.5px;padding:14px;border-radius:15px;text-decoration:none;margin-top:16px;box-shadow:0 14px 26px -12px rgba(201,42,68,.65)}",
    ".rk-profile-btn:active{transform:scale(.98)}",
    ".rk-podium-card{flex:1;display:block;text-decoration:none;color:#1a2238;background:#fff;border:1px solid #F6E3E6;border-radius:20px;padding:16px 8px 14px;text-align:center;box-shadow:0 16px 34px -18px rgba(64,56,140,.35),0 2px 6px rgba(64,56,140,.06)}",
    ".rk-podium-card:active{transform:scale(.98)}",
    ".rk-first{border-top:4px solid #F5B301;padding-top:24px;padding-bottom:22px;box-shadow:0 20px 44px -18px rgba(245,179,1,.55),0 16px 34px -18px rgba(64,56,140,.35)}",
    ".rk-second{border-top:4px solid #CBD5E1}",
    ".rk-third{border-top:4px solid #D97706}",
    ".rk-rank{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#C92A44;color:#fff;font-size:14px;font-weight:800;margin-bottom:8px}",
    ".rk-first .rk-rank{background:#F5B301;color:#1a2238;width:30px;height:30px;font-size:16px;box-shadow:0 4px 12px -2px rgba(245,179,1,.7)}",
    ".rk-ava{display:block;width:64px;height:64px;border-radius:50%;object-fit:cover;margin:0 auto 8px;background:#f6e9eb;box-shadow:0 0 0 3px #fff,0 8px 18px -6px rgba(0,0,0,.28)}",
    ".rk-first .rk-ava{width:84px;height:84px}",
    ".rk-ava-fallback{display:flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;margin:0 auto 8px;background:linear-gradient(135deg,#E8405C,#A3122B);color:#fff;font-size:26px;font-weight:800;box-shadow:0 0 0 3px #fff,0 8px 18px -6px rgba(201,42,68,.5)}",
    ".rk-first .rk-ava-fallback{width:84px;height:84px;font-size:34px}",
    ".rk-name{font-size:14.5px;font-weight:800;line-height:1.35;margin-bottom:2px;word-break:break-word}",
    ".rk-first .rk-name{font-size:16px}",
    ".rk-id{font-size:12px;color:#6b7482;margin-bottom:6px}",
    ".rk-point{font-size:22px;font-weight:800;color:#C92A44;line-height:1}",
    ".rk-first .rk-point{font-size:26px}",
    ".rk-point small{display:block;font-size:11px;color:#6b7482;font-weight:700;margin-top:3px}",
    ".rk-time{font-size:12px;color:#6b7482;margin-top:5px}",
    ".rk-sec-title{font-size:17px;font-weight:800;color:#1a2238;margin:0 0 10px}",
    ".rk-list{display:grid;gap:10px}",
    ".rk-row{display:flex;align-items:center;gap:12px;text-decoration:none;color:#1a2238;background:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 8px 22px -16px rgba(64,56,140,.35)}",
    ".rk-row:active{transform:scale(.99)}",
    ".rk-pos{flex:none;width:30px;text-align:center;font-size:16px;font-weight:800;color:#6b7482}",
    ".rk-row .rk-ava,.rk-row .rk-ava-fallback{width:46px;height:46px;margin:0;flex:none;font-size:18px}",
    ".rk-row-body{flex:1;min-width:0}",
    ".rk-row-body .rk-name{font-size:15px;margin-bottom:1px}",
    ".rk-row-body .rk-id{margin-bottom:0}",
    ".rk-row-point{text-align:right;flex:none}",
    ".rk-row-point b{display:block;font-size:18px;color:#C92A44}",
    ".rk-row-point span{font-size:11.5px;color:#6b7482}",
    "@media (max-width:640px){.rk-podium{gap:8px;margin:0 0 16px}.rk-podium-card{padding:12px 6px 10px;border-radius:16px}.rk-first{padding-top:18px;padding-bottom:14px}.rk-rank{width:22px;height:22px;font-size:12px;margin-bottom:6px}.rk-first .rk-rank{width:26px;height:26px;font-size:14px}.rk-ava,.rk-ava-fallback{width:52px;height:52px;font-size:21px}.rk-first .rk-ava,.rk-first .rk-ava-fallback{width:64px;height:64px;font-size:27px}.rk-name{font-size:13px}.rk-first .rk-name{font-size:14.5px}.rk-id{font-size:11px;margin-bottom:4px}.rk-point{font-size:19px}.rk-first .rk-point{font-size:22px}.rk-point small{font-size:10px}.rk-time{font-size:11px;margin-top:3px}.rk-filters{gap:8px;margin:0 0 14px}.rk-filters label{font-size:12px}.rk-filters select{height:46px;font-size:14px;padding:0 10px}.rk-sec-title{font-size:17px}.rk-list{gap:8px}.rk-row{padding:10px 12px;gap:10px;border-radius:14px}.rk-pos{width:24px;font-size:15px}.rk-row .rk-ava,.rk-row .rk-ava-fallback{width:42px;height:42px;font-size:17px}.rk-row-body .rk-name{font-size:14px}.rk-row-point b{font-size:16px}.rk-row-point span{font-size:11px}.rk-back{font-size:14px;margin-bottom:12px}.rk-modal{padding:20px 14px 14px}.rk-modal-head .rk-ava,.rk-modal-head .rk-ava-fallback{width:62px;height:62px;font-size:25px}.rk-modal-head .rk-name{font-size:16.5px}}",
    "@media (min-width:1024px){.rk-podium-card{padding:22px 12px 18px}.rk-ava,.rk-ava-fallback{width:76px;height:76px;font-size:30px}.rk-first .rk-ava,.rk-first .rk-ava-fallback{width:96px;height:96px;font-size:38px}.rk-point{font-size:26px}.rk-first .rk-point{font-size:30px}.rk-name{font-size:16px}.rk-first .rk-name{font-size:18px}.rk-row{padding:14px 18px}.rk-row .rk-ava,.rk-row .rk-ava-fallback{width:54px;height:54px;font-size:21px}}"
  ].join("\n");
  document.head.appendChild(css);

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function fmtTime(s) {
    s = Math.max(0, Math.round(Number(s) || 0));
    if (s < 60) return s + "s";
    var m = Math.floor(s / 60), r = s % 60;
    return m + "m " + (r < 10 ? "0" + r : r) + "s";
  }
  function pointText(p) {
    return (Number(p) || 0).toFixed(2);
  }
  function profileUrl(userId) {
    return "./?page=community-profile&userId=" + encodeURIComponent(userId);
  }
  function avatarNode(entry, cls) {
    var initial = String(entry.name || "S").trim().charAt(0) || "S";
    if (entry.avatar) {
      var img = el("img", cls || "rk-ava");
      img.src = entry.avatar;
      img.alt = "";
      img.loading = "lazy";
      img.onerror = function () {
        var fb = el("div", cls || "rk-ava-fallback", initial.toUpperCase());
        if (img.parentNode) img.parentNode.replaceChild(fb, img);
      };
      return img;
    }
    return el("div", cls || "rk-ava-fallback", initial.toUpperCase());
  }

  // ---------- bottom-nav Ranking button chalu koro ----------
  // index.html 13MB howay edit kora jay na — tai JS diye
  // data-cma-unavailable soriye ?page=ranking bosano hoy.
  function enableNav() {
    var a = document.querySelector('a[data-nav="ranking"]');
    if (!a) return;
    a.removeAttribute("data-cma-unavailable");
    a.setAttribute("href", "?page=ranking");
  }
  enableNav();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enableNav);
  }

  var state = { classNo: "", subject: "" };

  function subjectName(key) {
    var list = CLASS_SUBJECTS[state.classNo] || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i][0] === key) return list[i][1];
    }
    return key;
  }

  async function fetchSubjects(classNo) {
    // Ranking function theke kon subject-e result ache (count beshi age)
    try {
      var res = await fetch(FN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: ANON_KEY,
          Authorization: "Bearer " + ANON_KEY
        },
        body: JSON.stringify(
          classNo ? { listSubjects: true, classNo: classNo } : { listSubjects: true }
        )
      });
      var data = await res.json().catch(function () { return {}; });
      return (data && data.subjects) || [];
    } catch (e) {
      return [];
    }
  }

  async function defaultPick() {
    // Prothom je class-e result ache, tar shobcheye beshi result-wala
    // subject — page khullei ranking dekhabe, khali page na.
    try {
      var groups = await fetchSubjects("");
      var order = ["6", "7", "8", "9", "10", "11", "12"];
      for (var i = 0; i < order.length; i++) {
        var c = order[i];
        var g = groups.filter(function (x) {
          return String(x.classNo) === c || (c === "12" && String(x.classNo) === "11");
        });
        if (g.length) return { classNo: c, subject: g[0].subject };
      }
    } catch (e) {}
    return { classNo: "8", subject: "" };
  }

  async function loadRanking(host, statusEl) {
    statusEl.textContent = "লোড হচ্ছে...";
    host.innerHTML = "";
    host.append(statusEl);
    try {
      var res = await fetch(FN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: ANON_KEY,
          Authorization: "Bearer " + ANON_KEY
        },
        body: JSON.stringify({ classNo: state.classNo, subject: state.subject })
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.error || ("HTTP " + res.status));
      if (!data || !data.ranking || !data.ranking.length) {
        statusEl.textContent = "এই বিষয়ে এখনো কেউ পরীক্ষা দেয়নি। পরীক্ষা দিলেই ranking-e নাম উঠবে।";
        return;
      }
      host.innerHTML = "";
      var list = data.ranking;
      var top = list.slice(0, 3);
      var rest = list.slice(3);

      await loadUsernames(list.map(function (e) { return e.user_id; }));

      if (top.length) {
        var podium = el("div", "rk-podium");
        // Bam-e 2, majhkhane 1, dan-e 3
        var slots = [
          { entry: top[1], cls: "rk-second" },
          { entry: top[0], cls: "rk-first" },
          { entry: top[2], cls: "rk-third" }
        ].filter(function (s) { return !!s.entry; });
        slots.forEach(function (slot, sIdx) {
          var entry = slot.entry;
          var card = el("a", "rk-podium-card " + slot.cls);
          card.href = profileUrl(entry.user_id);
          card.title = "বিস্তারিত দেখো";
          card.style.animationDelay = (sIdx * 0.08) + "s";
          card.addEventListener("click", function (e) {
            e.preventDefault();
            openUserCard(entry);
          });
          card.append(el("span", "rk-rank", String(entry.rank)));
          card.append(avatarNode(entry));
          card.append(el("div", "rk-name", entry.name));
          card.append(el("div", "rk-id", idLabel(entry)));
          var pt = el("div", "rk-point", pointText(entry.point));
          pt.append(el("small", "", "পয়েন্ট"));
          card.append(pt);
          card.append(el("div", "rk-time", "মোট সময়: " + fmtTime(entry.seconds)));
          podium.append(card);
        });
        host.append(podium);
      }

      if (rest.length) {
        host.append(el("h3", "rk-sec-title", "বাকিরা"));
        var listHost = el("div", "rk-list");
        rest.forEach(function (entry) {
          var row = el("a", "rk-row");
          row.href = profileUrl(entry.user_id);
          row.title = "বিস্তারিত দেখো";
          row.addEventListener("click", function (e) {
            e.preventDefault();
            openUserCard(entry);
          });
          row.append(el("div", "rk-pos", String(entry.rank)));
          row.append(avatarNode(entry));
          var body = el("div", "rk-row-body");
          body.append(el("div", "rk-name", entry.name));
          body.append(el("div", "rk-id", idLabel(entry)));
          row.append(body);
          var pt = el("div", "rk-row-point");
          pt.append(el("b", "", pointText(entry.point)));
          pt.append(el("span", "", fmtTime(entry.seconds)));
          row.append(pt);
          listHost.append(row);
        });
        host.append(listHost);
      }
    } catch (e) {
      statusEl.textContent = "Ranking লোড করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করো।";
    }
  }

  function back(href, label) {
    var a = el("a", "rk-back", "← " + label);
    a.href = href;
    return a;
  }

  // ---------- detail card (modal) ----------
  var modalEl = null;
  function closeUserCard() {
    if (modalEl) { modalEl.remove(); modalEl = null; }
    document.removeEventListener("keydown", onUserCardEsc);
  }
  function onUserCardEsc(e) {
    if (e.key === "Escape") closeUserCard();
  }
  function bestBadge() {
    return el("span", "rk-best", "সেরা");
  }
  async function openUserCard(entry) {
    closeUserCard();
    var overlay = el("div", "rk-modal-overlay");
    var card = el("div", "rk-modal");
    var x = el("button", "rk-modal-x", "×");
    x.type = "button";
    x.setAttribute("aria-label", "বন্ধ করো");
    x.addEventListener("click", closeUserCard);
    card.append(x);

    var head = el("div", "rk-modal-head");
    head.append(avatarNode(entry));
    var headBody = el("div", "");
    headBody.append(el("div", "rk-name", entry.name));
    headBody.append(el("div", "rk-id", idLabel(entry)));
    head.append(headBody);
    card.append(head);

    var stats = el("div", "rk-modal-stats");
    var sRank = el("div", "rk-modal-stat");
    sRank.append(el("small", "", "র‍্যাংক"));
    sRank.append(el("b", "", "#" + entry.rank));
    var sPoint = el("div", "rk-modal-stat");
    sPoint.append(el("small", "", "পয়েন্ট"));
    sPoint.append(el("b", "red", pointText(entry.point)));
    var sTime = el("div", "rk-modal-stat");
    sTime.append(el("small", "", "মোট সময়"));
    sTime.append(el("b", "", fmtTime(entry.seconds)));
    stats.append(sRank, sPoint, sTime);
    card.append(stats);

    card.append(el("h3", "rk-modal-sec", "এই বিষয়ে পরীক্ষা"));
    card.append(el("p", "rk-modal-sub", subjectName(state.subject) + " — যতবার পরীক্ষা দিয়েছে, সবগুলোর topic, point আর সময়।"));
    var attHost = el("div", "", "লোড হচ্ছে...");
    card.append(attHost);

    var pv = el("a", "rk-profile-btn", "Profile View");
    pv.href = profileUrl(entry.user_id);
    card.append(pv);

    // Weekly Top-3 Ranking Gift (js/ranking-gift.js): nijer card-e
    // Top 3-e thakle X-er pashe gift box + pin/timer/claim.
    try {
      if (window.CMARankingGift && window.CMARankingGift.attachToCard) {
        window.CMARankingGift.attachToCard(card, entry, {
          classNo: state.classNo, subject: state.subject, rank: entry.rank
        });
      }
    } catch (e) {}

    overlay.append(card);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeUserCard();
    });
    document.body.append(overlay);
    modalEl = overlay;
    document.addEventListener("keydown", onUserCardEsc);

    try {
      var res = await fetch(FN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: ANON_KEY,
          Authorization: "Bearer " + ANON_KEY
        },
        body: JSON.stringify({
          attempts: true,
          classNo: state.classNo,
          subject: state.subject,
          userId: entry.user_id
        })
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error((data && data.error) || ("HTTP " + res.status));
      var list = (data && data.attempts) || [];
      attHost.innerHTML = "";
      if (!list.length) {
        attHost.textContent = "এই বিষয়ে কোনো পরীক্ষার তথ্য পাওয়া যায়নি।";
        return;
      }
      list.forEach(function (a) {
        var row = el("div", "rk-attempt");
        var title = el("div", "rk-attempt-title", a.exam_title || "পরীক্ষা");
        var isBest = Number(a.point) === Number(entry.point) &&
          Number(a.seconds) === Number(entry.seconds);
        if (isBest) title.append(bestBadge());
        var date = "";
        if (a.created_at) {
          try {
            date = new Date(a.created_at).toLocaleDateString("bn-BD", {
              day: "numeric", month: "short", year: "numeric"
            });
          } catch (e) { date = ""; }
        }
        if (date) title.append(el("small", "", date));
        row.append(title);
        var pt = el("div", "rk-attempt-point");
        pt.append(el("b", "", pointText(a.point)));
        pt.append(el("span", "", fmtTime(a.seconds)));
        row.append(pt);
        attHost.append(row);
      });
    } catch (e) {
      attHost.textContent = "পরীক্ষার তথ্য লোড করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করো।";
    }
  }

  async function render(page, isCurrent) {
    var root = document.getElementById("pageContent");
    if (!root) return false;
    document.title = "Ranking | Change Maker Academy";
    root.innerHTML = "";

    // Nav-e Ranking tab active dekhao
    document.querySelectorAll(".cma-bottom-nav [data-nav]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-nav") === "ranking");
    });
    enableNav();

    root.append(back("?", "Back"));

    var filters = el("div", "rk-filters");
    var classLabel = el("label", "", "Select Class");
    var classSel = el("select");
    ["6", "7", "8", "9", "10", "11", "12"].forEach(function (c) {
      var o = el("option", "", CLASS_NAMES[c] || ("Class " + c));
      o.value = c;
      classSel.append(o);
    });
    classLabel.append(classSel);
    var subLabel = el("label", "", "Select Subject");
    var subSel = el("select");
    subLabel.append(subSel);
    filters.append(classLabel, subLabel);
    root.append(filters);

    var statusEl = el("div", "rk-status", "লোড হচ্ছে...");
    var host = el("div", "");
    root.append(host);

    function fillSubjects(preferred) {
      var list = CLASS_SUBJECTS[state.classNo] || [];
      subSel.innerHTML = "";
      list.forEach(function (pair) {
        var o = el("option", "", pair[1]);
        o.value = pair[0];
        subSel.append(o);
      });
      var hasPreferred = list.some(function (pair) { return pair[0] === preferred; });
      state.subject = hasPreferred ? preferred : (list.length ? list[0][0] : "");
      subSel.value = state.subject;
    }

    classSel.addEventListener("change", function () {
      state.classNo = classSel.value;
      fillSubjects("");
      // Oi class-e result-wala subject thakle oitai age dekhak
      fetchSubjects(state.classNo).then(function (subs) {
        if (!isCurrent()) return;
        if (subs.length) fillSubjects(subs[0].subject);
        if (state.subject) loadRanking(host, statusEl);
      });
    });
    subSel.addEventListener("change", function () {
      state.subject = subSel.value;
      loadRanking(host, statusEl);
    });

    var pick = await defaultPick();
    if (!isCurrent()) return true;
    state.classNo = pick.classNo;
    classSel.value = pick.classNo;
    fillSubjects(pick.subject);
    if (state.subject) loadRanking(host, statusEl);
    return true;
  }

  window.CMARanking = { render: render };
})();
