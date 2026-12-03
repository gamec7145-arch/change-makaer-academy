/* CMA: Game Changer 2.0 course card-e price + "ফ্রি" sorano
   - index.html 13MB howay oita edit kora jay na (413), tai
     homepage-er .gc-card gulote price JS diye bosano hoy.
   - Course-er Value (price, ৳) cma_course_settings theke ashe
     (public read policy — student-o porte pare).
   - Price card-er vitore, "বিস্তারিত দেখো" button-er upore dekhabe.
   - Game Changer 2.0 heading theke "ফ্রি" lekha sorano hoy
     ("ক্লাস বেছে নিয়ে ফ্রি কোর্সগুলো দেখো" → "ক্লাস বেছে নিয়ে কোর্সগুলো দেখো").
   - Value 0 / set na hole price dekhabe na (card ager motoi thakbe).
*/
(function () {
  "use strict";

  function fmtPrice(v) {
    var n = Number(v);
    if (isNaN(n) || n <= 0) return "";
    return "৳" + n.toLocaleString("en-US");
  }

  function injectStyle() {
    if (document.getElementById("cma-gc-price-style")) return;
    var st = document.createElement("style");
    st.id = "cma-gc-price-style";
    st.textContent = ".gc-price{display:block;margin-top:10px;font-size:22px;font-weight:900;color:#fff;letter-spacing:.02em;line-height:1.1}";
    document.head.appendChild(st);
  }

  function removeFreeText() {
    // Game Changer 2.0 heading: "ফ্রি" sorau (Bangla + English duitai).
    var heads = document.querySelectorAll("#cma-courses .gc-head p");
    heads.forEach(function (p) {
      if (!p || !p.textContent) return;
      var t = p.textContent;
      var nt = t.replace("ফ্রি ", "").replace("free ", "");
      if (nt !== t) p.textContent = nt;
    });
  }

  function courseFromCard(card) {
    var href = card.getAttribute("href") || "";
    if (href.indexOf("free-batch-ssc") !== -1) return "ssc";
    if (href.indexOf("free-batch-hsc") !== -1) return "hsc";
    if (href.indexOf("adm-start") !== -1) return "admission";
    return null;
  }

  async function applyPrices() {
    injectStyle();
    removeFreeText();
    var cards = document.querySelectorAll("#cma-courses .gc-card");
    if (!cards.length) return true;
    var db = window.cmaSupabase || null;
    if (!db || !db.from) return false; // client ready na — retry koro
    try {
      var res = await db.from("cma_course_settings").select("course,value");
      if (!res || res.error || !res.data) return true;
      var byCourse = {};
      res.data.forEach(function (r) { byCourse[r.course] = r.value; });
      cards.forEach(function (card) {
        var course = courseFromCard(card);
        if (!course) return;
        // Purono price thakle sorau (re-run-e duplicate hobe na).
        var old = card.querySelector(".gc-price");
        if (old) old.remove();
        var price = fmtPrice(byCourse[course]);
        if (!price) return;
        var btn = card.querySelector(".gc-btn");
        var el = document.createElement("span");
        el.className = "gc-price";
        el.textContent = price;
        // "বিস্তারিত দেখো"-er upore bosau.
        if (btn && btn.parentNode === card) card.insertBefore(el, btn);
        else card.appendChild(el);
      });
    } catch (e) { /* price na ashle card ager motoi thakbe */ }
    return true;
  }

  function run() {
    var tries = 0;
    function tick() {
      tries++;
      applyPrices().then(function (done) {
        if (!done && tries < 12) setTimeout(tick, 500);
      });
    }
    tick();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
