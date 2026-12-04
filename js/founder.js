// ============================================================
// CMA Founder page (?page=founder)
// - Ekhon shudhu Founder dolil (letter) dekha jay — Jihan-er
//   card / Dip-er card ar nai (2026-12-04: Dip-er card sorano;
//   2026-12-05: Nirif-er nirdesh — Founder page theke shob
//   shoray dolil-er photo bosano hoise).
// - Dui-ta dolil photo: English (default) ar Bangla.
//   Upor-e choto pill button (lal border, lal lekha, arrow) —
//   click korle photo switch hoy, jeno translate hoise.
//   English dekhale button-e "বাংলা", Bangla dekhale "English".
// - js/push.js theke load hoy (window.CMAFounder).
// ============================================================
(function () {
  "use strict";

  var IMG_EN = "images/founder-dolil-en.jpg";
  var IMG_BN = "images/founder-dolil-bn.jpg";

  var CSS = [
    ".fd-back{display:inline-block;margin-bottom:16px;color:#0F1B33;text-decoration:none;font-weight:800;font-size:15.5px;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:8px 16px;box-shadow:0 2px 10px rgba(15,27,51,.06)}",
    ".fd-wrap{max-width:680px;margin:0 auto;text-align:center}",
    ".fd-lang{display:inline-flex;align-items:center;gap:6px;background:#fff;border:2px solid #E11D48;color:#E11D48;border-radius:999px;padding:6px 16px;font-size:13px;font-weight:800;cursor:pointer;margin-bottom:14px}",
    ".fd-lang .fd-arrow{font-size:13px}",
    ".fd-doc{background:#fff;border:1px solid #E2E8F0;border-radius:16px;box-shadow:0 4px 24px rgba(15,27,51,.06);padding:10px}",
    ".fd-doc img{display:block;width:100%;height:auto;border-radius:8px}",
    "@media (max-width:640px){.fd-doc{padding:6px}}"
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

  function render(page, isCurrent) {
    ensureStyle();
    var root = document.getElementById("pageContent");
    if (!root) return false;
    root.innerHTML = "";

    var back = el("a", "fd-back", "← Back");
    back.href = "?";
    root.appendChild(back);

    var wrap = el("div", "fd-wrap");

    // Language toggle button (choto pill, lal border/lekha)
    var lang = "en";
    var btn = el("button", "fd-lang");
    btn.type = "button";
    var img = el("img");
    img.src = IMG_EN;
    img.alt = "Change Maker Academy — Founder dolil (English)";

    function setBtn() {
      // English dekhale button "বাংলা", Bangla dekhale "English"
      btn.innerHTML = "";
      var label = el("span", "", lang === "en" ? "বাংলা" : "English");
      var arrow = el("span", "fd-arrow", "→");
      btn.appendChild(label);
      btn.appendChild(arrow);
    }

    btn.addEventListener("click", function () {
      lang = lang === "en" ? "bn" : "en";
      img.src = lang === "en" ? IMG_EN : IMG_BN;
      img.alt = lang === "en"
        ? "Change Maker Academy — Founder dolil (English)"
        : "Change Maker Academy — Founder dolil (Bangla)";
      setBtn();
    });

    setBtn();
    wrap.appendChild(btn);

    var doc = el("div", "fd-doc");
    doc.appendChild(img);
    wrap.appendChild(doc);

    root.appendChild(wrap);
    return true;
  }

  window.CMAFounder = { render: render };
})();
