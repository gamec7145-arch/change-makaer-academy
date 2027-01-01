// ============================================================
// CMA Developer page + hamburger menu reorder
// - Hamburger menu (#mobileMenu, index.html-e static) sajano:
//   Exam > Guide > Nexa AI > Teachers > Admin Panel > Founder
//   > Developer > Language (Community menu theke bad — bottom
//   nav-e ache; About Us-er jaigai ekhon Founder).
//   index.html 13MB howay oita edit kora jay na, tai JS diye
//   load-er shomoy reorder kora hoy.
// - Developer page (?page=developer): Nirif Khan-er photo +
//   info. Community ID-te chaple shorashori community profile.
//   js/push.js theke load hoy (window.CMADeveloper).
// ============================================================
(function () {
  "use strict";

  var DEV_USER_ID = "2aa21a22-e2ef-4d4e-9be1-fb84b1a97980";
  var DEV_PHOTO = "images/developer-nirif-2027b.svg";

  var CSS = [
    ".dv-back{display:inline-block;margin-bottom:16px;color:#0F1B33;text-decoration:none;font-weight:800;font-size:15.5px;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:8px 16px;box-shadow:0 2px 10px rgba(15,27,51,.06)}",
    ".dv-card{max-width:520px;margin:0 auto;background:#fff;border:1px solid #E2E8F0;border-radius:20px;box-shadow:0 4px 24px rgba(15,27,51,.06);padding:28px 24px 24px;text-align:center}",
    ".dv-photo-link{display:block;width:calc(100% + 48px);margin:-28px -24px 20px;border-radius:20px 20px 0 0;overflow:hidden}",
    ".dv-photo{display:block;width:100%;height:auto;background:#F1F4FB}",
    ".dv-name{margin:0;color:#0B1F4D;font-size:24px;font-weight:800}",
    ".dv-role{margin:6px 0 0;color:#64748B;font-size:14px}",
    ".dv-rows{margin-top:20px;text-align:left}",
    ".dv-row{display:flex;align-items:flex-start;gap:12px;padding:13px 4px;border-top:1px solid #F1F4FB}",
    ".dv-row label{flex:none;width:110px;color:#64748B;font-size:13px;font-weight:700;padding-top:2px}",
    ".dv-row span{flex:1;min-width:0;color:#0F1B33;font-size:15px;font-weight:700;overflow-wrap:anywhere}",
    ".dv-row a{color:#1D4ED8;text-decoration:underline;font-weight:800}",
    ".dv-note{margin:16px 0 0;color:#64748B;font-size:12.5px;line-height:1.5}",
    "@media (max-width:640px){.dv-card{padding:22px 16px 18px}.dv-photo-link{width:calc(100% + 32px);margin:-22px -16px 16px}.dv-name{font-size:21px}.dv-row label{width:96px;font-size:12.5px}.dv-row span{font-size:14px}}"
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

  // ---------- Hamburger menu reorder ----------
  // Chai: Exam > Guide > Nexa AI > Teachers > Admin Panel >
  // Founder > Developer > Language. Community ei menu-te
  // thakbe na (bottom nav-e Community tab ache). About Us
  // (#brandIntro) menu theke bad — or jaigai ekhon Founder
  // (?page=founder).
  var MENU_ORDER = [
    "?page=online-exam-choose",
    "?page=guide",
    "?page=demo-ai",
    "?page=teachers",
    "admin-panel.html",
    "?page=founder",
    "?page=developer",
    "?page=language"
  ];
  function reorderMenu() {
    var menu = document.getElementById("mobileMenu");
    if (!menu) return;
    var links = Array.prototype.slice.call(menu.querySelectorAll("a"));
    var byHref = {};
    links.forEach(function (a) {
      var h = a.getAttribute("href");
      if (h) byHref[h] = a;
    });
    if (!byHref["?page=founder"]) {
      var fd = document.createElement("a");
      fd.href = "?page=founder";
      fd.textContent = "Founder";
      byHref["?page=founder"] = fd;
    }
    if (!byHref["?page=developer"]) {
      var dev = document.createElement("a");
      dev.href = "?page=developer";
      dev.textContent = "Developer";
      byHref["?page=developer"] = dev;
    }
    if (!byHref["?page=language"]) {
      var lng = document.createElement("a");
      lng.href = "?page=language";
      lng.textContent = "Language";
      byHref["?page=language"] = lng;
    }
    // Ekhon ja ache tar order thik ache kina dekho — thik
    // thakle ar noto na (MutationObserver thakleo loop hobe na).
    var current = links.map(function (a) { return a.getAttribute("href"); });
    var wanted = MENU_ORDER.filter(function (h) { return byHref[h]; });
    var same = current.length === wanted.length &&
      current.every(function (h, i) { return h === wanted[i]; });
    if (same) return;
    menu.innerHTML = "";
    wanted.forEach(function (h) { menu.appendChild(byHref[h]); });
  }

  function initMenu() {
    reorderMenu();
    // Menu kholar shomoy-o ekbar chalao (home.js / inline
    // toggle jai koruk, order jeno kokhono na bodlay).
    var btn = document.getElementById("menuBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        setTimeout(reorderMenu, 0);
      });
    }
  }

  // ---------- Developer page ----------
  function profileUrl() {
    return "./?page=community-profile&userId=" + DEV_USER_ID;
  }

  function render(page, isCurrent) {
    ensureStyle();
    var root = document.getElementById("pageContent");
    if (!root) return false;
    root.innerHTML = "";

    var back = el("a", "dv-back", "← Back");
    back.href = "?";
    root.appendChild(back);

    var card = el("div", "dv-card");

    var photoLink = el("a", "dv-photo-link");
    photoLink.href = DEV_PHOTO;
    photoLink.target = "_blank";
    photoLink.title = "Pura photo dekho";
    var img = el("img", "dv-photo");
    img.src = DEV_PHOTO;
    img.alt = "Nirif Khan";
    img.onerror = function () { photoLink.style.display = "none"; };
    photoLink.appendChild(img);
    card.appendChild(photoLink);

    card.appendChild(el("h1", "dv-name", "Nirif Khan"));
    card.appendChild(el("p", "dv-role", "Developer • Change Maker Academy"));

    var rows = el("div", "dv-rows");

    var rPhone = el("div", "dv-row");
    rPhone.appendChild(el("label", "", "ফোন"));
    var phone = el("a", "", "01616567996");
    phone.href = "tel:01616567996";
    var phoneSpan = el("span", "");
    phoneSpan.appendChild(phone);
    rPhone.appendChild(phoneSpan);
    rows.appendChild(rPhone);

    var rMail = el("div", "dv-row");
    rMail.appendChild(el("label", "", "Gmail"));
    var mail = el("a", "", "gamec7145@gmail.com");
    mail.href = "mailto:gamec7145@gmail.com";
    var mailSpan = el("span", "");
    mailSpan.appendChild(mail);
    rMail.appendChild(mailSpan);
    rows.appendChild(rMail);

    var rId = el("div", "dv-row");
    rId.appendChild(el("label", "", "Community ID"));
    var idLink = el("a", "", "2AA21A22 →");
    idLink.href = profileUrl();
    idLink.title = "Community profile দেখো";
    var idSpan = el("span", "");
    idSpan.appendChild(idLink);
    rId.appendChild(idSpan);
    rows.appendChild(rId);

    var rAddr = el("div", "dv-row");
    rAddr.appendChild(el("label", "", "ঠিকানা"));
    rAddr.appendChild(el("span", "", "Mymensing, Trishal, Hindu polli"));
    rows.appendChild(rAddr);

    card.appendChild(rows);
    card.appendChild(el("p", "dv-note", "Community ID-te chaple shorashori Nirif Khan-er community profile khulbe।"));
    root.appendChild(card);
    return true;
  }

  // Menu sajano page load-ei hobe (page jai hok) — developer.js
  // push.js theke prottek page-e load hoy.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMenu);
  } else {
    initMenu();
  }

  window.CMADeveloper = { render: render, reorderMenu: reorderMenu };
})();
