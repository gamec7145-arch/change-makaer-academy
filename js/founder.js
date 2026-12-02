// ============================================================
// CMA Founder page (?page=founder)
// - Developer page-er motoi: prottek founder-er ekta kore card —
//   pura photo (full-width, kono crop na), name, role, info rows.
// - Jihan: Founder of Change Maker Academy (phone, Gmail,
//   Community ID 7F9AD8C9). Dip Khandakar: Co-Founder — phone /
//   Gmail / Community ID ekhon khali, pore jog hobe.
// - Jihan-er Community ID-er full UUID ekhono jana nai (exam
//   result-eo nai), tai ID-ta ekhon shudhu lekha — link hobe na.
//   UUID pele JIHAN_USER_ID bosale link + note chalu hobe.
// - js/push.js theke load hoy (window.CMAFounder).
// ============================================================
(function () {
  "use strict";

  // Jihan-er full community UUID — pele ekhane bosao, tahole
  // Community ID-te chaple shorashori profile khulbe.
  var JIHAN_USER_ID = "";

  var PEOPLE = [
    {
      photo: "images/founder-jihan.jpg",
      name: "Mahmudul Hasan Jihan",
      role: "Founder of Change Maker Academy",
      phone: "01964923853",
      email: "mhjihan109@gmail.com",
      memberId: "7F9AD8C9",
      userId: JIHAN_USER_ID
    },
    {
      photo: "images/founder-dip.jpg",
      name: "Dip Khandakar",
      role: "Co-Founder",
      phone: "",
      email: "",
      memberId: "",
      userId: ""
    }
  ];

  var CSS = [
    ".fd-back{display:inline-block;margin-bottom:16px;color:#0F1B33;text-decoration:none;font-weight:800;font-size:15.5px;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:8px 16px;box-shadow:0 2px 10px rgba(15,27,51,.06)}",
    ".fd-card{max-width:520px;margin:0 auto 20px;background:#fff;border:1px solid #E2E8F0;border-radius:20px;box-shadow:0 4px 24px rgba(15,27,51,.06);padding:28px 24px 24px;text-align:center}",
    ".fd-photo-link{display:block;width:calc(100% + 48px);margin:-28px -24px 20px;border-radius:20px 20px 0 0;overflow:hidden}",
    ".fd-photo{display:block;width:100%;height:auto;background:#F1F4FB}",
    ".fd-name{margin:0;color:#0B1F4D;font-size:24px;font-weight:800}",
    ".fd-role{margin:6px 0 0;color:#64748B;font-size:14px}",
    ".fd-rows{margin-top:20px;text-align:left}",
    ".fd-row{display:flex;align-items:flex-start;gap:12px;padding:13px 4px;border-top:1px solid #F1F4FB}",
    ".fd-row label{flex:none;width:110px;color:#64748B;font-size:13px;font-weight:700;padding-top:2px}",
    ".fd-row span{flex:1;min-width:0;color:#0F1B33;font-size:15px;font-weight:700;overflow-wrap:anywhere}",
    ".fd-row a{color:#1D4ED8;text-decoration:underline;font-weight:800}",
    ".fd-note{margin:16px 0 0;color:#64748B;font-size:12.5px;line-height:1.5}",
    "@media (max-width:640px){.fd-card{padding:22px 16px 18px}.fd-photo-link{width:calc(100% + 32px);margin:-22px -16px 16px}.fd-name{font-size:21px}.fd-row label{width:96px;font-size:12.5px}.fd-row span{font-size:14px}}"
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

  function profileUrl(userId) {
    return "./?page=community-profile&userId=" + userId;
  }

  function personCard(p) {
    var card = el("div", "fd-card");

    var photoLink = el("a", "fd-photo-link");
    photoLink.href = p.photo;
    photoLink.target = "_blank";
    photoLink.title = "Pura photo dekho";
    var img = el("img", "fd-photo");
    img.src = p.photo;
    img.alt = p.name;
    img.onerror = function () { photoLink.style.display = "none"; };
    photoLink.appendChild(img);
    card.appendChild(photoLink);

    card.appendChild(el("h1", "fd-name", p.name));
    card.appendChild(el("p", "fd-role", p.role));

    var rows = el("div", "fd-rows");
    var hasRow = false;

    if (p.phone) {
      hasRow = true;
      var rPhone = el("div", "fd-row");
      rPhone.appendChild(el("label", "", "ফোন"));
      var phone = el("a", "", p.phone);
      phone.href = "tel:" + p.phone;
      var phoneSpan = el("span", "");
      phoneSpan.appendChild(phone);
      rPhone.appendChild(phoneSpan);
      rows.appendChild(rPhone);
    }

    if (p.email) {
      hasRow = true;
      var rMail = el("div", "fd-row");
      rMail.appendChild(el("label", "", "Gmail"));
      var mail = el("a", "", p.email);
      mail.href = "mailto:" + p.email;
      var mailSpan = el("span", "");
      mailSpan.appendChild(mail);
      rMail.appendChild(mailSpan);
      rows.appendChild(rMail);
    }

    if (p.memberId) {
      hasRow = true;
      var rId = el("div", "fd-row");
      rId.appendChild(el("label", "", "Community ID"));
      var idSpan = el("span", "");
      if (p.userId) {
        var idLink = el("a", "", p.memberId + " →");
        idLink.href = profileUrl(p.userId);
        idLink.title = "Community profile দেখো";
        idSpan.appendChild(idLink);
      } else {
        idSpan.textContent = p.memberId;
      }
      rId.appendChild(idSpan);
      rows.appendChild(rId);
    }

    if (hasRow) card.appendChild(rows);
    if (p.userId) {
      card.appendChild(el("p", "fd-note", "Community ID-te chaple shorashori " + p.name + "-er community profile khulbe।"));
    }
    return card;
  }

  function render(page, isCurrent) {
    ensureStyle();
    var root = document.getElementById("pageContent");
    if (!root) return false;
    root.innerHTML = "";

    var back = el("a", "fd-back", "← Back");
    back.href = "?";
    root.appendChild(back);

    PEOPLE.forEach(function (p) {
      root.appendChild(personCard(p));
    });
    return true;
  }

  window.CMAFounder = { render: render };
})();
