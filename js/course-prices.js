/* CMA: Game Changer 2.0 heading theke "ফ্রি" sorano
   - index.html 13MB howay oita edit kora jay na (413), tai
     heading-er "ফ্রি" lekha JS diye sorano hoy.
   - ("ক্লাস বেছে নিয়ে ফ্রি কোর্সগুলো দেখো" → "ক্লাস বেছে নিয়ে কোর্সগুলো দেখো").
   - NOTE: Course-er dam (price) ekhon card-e dekhano hoy NA —
     dam enrollment form page-er upore Dan pashe dekhabe
     (free-courses.js / admission.js-er .fc-course-price badge).
*/
(function () {
  "use strict";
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
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", removeFreeText);
  else removeFreeText();
})();
