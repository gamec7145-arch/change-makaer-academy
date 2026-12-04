// ============================================================
// CMA Founder page (?page=founder)
// - Ekhon shudhu Founder dolil (letter) dekha jay — Jihan-er
//   card / Dip-er card ar nai (2026-12-04: Dip-er card sorano;
//   2026-12-05: Founder page theke shob shoray dolil bosano).
// - Kono Bangla/English button NAI — dolil website-er Language
//   section-er command mane: cma_lang "bn" hole Bangla dolil,
//   "en" hole English dolil (window.CMALanguage.get()).
// - Back button THAKBE (2026-12-05 01:36, Nirif-er nirdesh —
//   age sorano hoisilo, ekhon abar firano hoise).
// - Kono card-o nai — shudhu sobi, direct, boro size
//   (max-width 920px — photo-r asol size).
//   Sobi-te chaple PDF-ta notun tab-e full screen khulbe.
// - js/push.js theke load hoy (window.CMAFounder).
// ============================================================
(function () {
  "use strict";

  var IMG_EN = "images/founder-dolil-en.jpg";
  var IMG_BN = "images/founder-dolil-bn.jpg";
  var PDF_EN = "docs/founder-dolil-en.pdf";
  var PDF_BN = "docs/founder-dolil-bn.pdf";

  var CSS = [
    ".fd-back{display:inline-block;margin-bottom:16px;color:#0F1B33;text-decoration:none;font-weight:800;font-size:15.5px;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:8px 16px;box-shadow:0 2px 10px rgba(15,27,51,.06)}",
    ".fd-wrap{max-width:920px;margin:0 auto;text-align:center}",
    ".fd-img-link{display:block}",
    ".fd-img-link img{display:block;width:100%;height:auto;cursor:pointer}"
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

  // Website-er Language section-er choice (bn default).
  function currentLang() {
    if (window.CMALanguage && window.CMALanguage.get) {
      return window.CMALanguage.get();
    }
    try {
      return window.localStorage.getItem("cma_lang") === "en" ? "en" : "bn";
    } catch (e) {
      return "bn";
    }
  }

  function render(page, isCurrent) {
    ensureStyle();
    var root = document.getElementById("pageContent");
    if (!root) return false;
    root.innerHTML = "";

    var back = el("a", "fd-back", "← Back");
    back.href = "?";
    root.appendChild(back);

    var wrap = el("div", "fd-wrap");

    // Language section-er onujayi dolil dekhao.
    var lang = currentLang();
    var link = el("a", "fd-img-link");
    link.href = lang === "en" ? PDF_EN : PDF_BN;
    link.target = "_blank";
    link.title = "Full screen-e PDF dekho";
    var img = el("img");
    img.src = lang === "en" ? IMG_EN : IMG_BN;
    img.alt = lang === "en"
      ? "Change Maker Academy — Founder dolil (English)"
      : "Change Maker Academy — Founder dolil (Bangla)";
    link.appendChild(img);
    wrap.appendChild(link);

    root.appendChild(wrap);
    return true;
  }

  window.CMAFounder = { render: render };
})();
