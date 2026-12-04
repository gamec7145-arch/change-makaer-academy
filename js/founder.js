// ============================================================
// CMA Founder page (?page=founder)
// - Ekhon shudhu Founder dolil (letter) dekha jay — Jihan-er
//   card / Dip-er card ar nai (2026-12-04: Dip-er card sorano;
//   2026-12-05: Founder page theke shob shoray dolil bosano).
// - Dui-ta dolil: English (default) ar Bangla — PDF + photo.
//   Sobi kono card-er upore na, direct dekhano hoy.
//   Sobi-te chaple PDF-ta notun tab-e full screen khulbe.
// - Toggle button sobi-r NICHE: English dekhale "বাংলা",
//   Bangla dekhale "English" — click korle photo + PDF switch hoy.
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
    ".fd-wrap{max-width:680px;margin:0 auto;text-align:center}",
    ".fd-img-link{display:block}",
    ".fd-img-link img{display:block;width:100%;height:auto;cursor:pointer}",
    ".fd-lang{display:inline-flex;align-items:center;gap:6px;background:#fff;border:2px solid #E11D48;color:#E11D48;border-radius:999px;padding:6px 16px;font-size:13px;font-weight:800;cursor:pointer;margin-top:14px}",
    ".fd-lang .fd-arrow{font-size:13px}",
    ".fd-pdf{display:inline-block;margin-top:10px;color:#1D4ED8;font-size:13px;font-weight:700;text-decoration:underline}"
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

    // Sobi direct (kono card na) — chaple PDF full screen khulbe.
    var lang = "en";
    var link = el("a", "fd-img-link");
    link.href = PDF_EN;
    link.target = "_blank";
    link.title = "Full screen-e PDF dekho";
    var img = el("img");
    img.src = IMG_EN;
    img.alt = "Change Maker Academy — Founder dolil (English)";
    link.appendChild(img);
    wrap.appendChild(link);

    // Toggle button sobi-r NICHE.
    var btn = el("button", "fd-lang");
    btn.type = "button";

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
      link.href = lang === "en" ? PDF_EN : PDF_BN;
      pdfLink.href = lang === "en" ? PDF_EN : PDF_BN;
      setBtn();
    });

    setBtn();
    wrap.appendChild(btn);

    // PDF download link.
    var pdfLink = el("a", "fd-pdf", "PDF ডাউনলোড");
    pdfLink.href = PDF_EN;
    pdfLink.target = "_blank";
    pdfLink.download = "";
    wrap.appendChild(document.createElement("br"));
    wrap.appendChild(pdfLink);

    root.appendChild(wrap);
    return true;
  }

  window.CMAFounder = { render: render };
})();
