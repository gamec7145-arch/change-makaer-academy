/* ============================================================
   CMA — PWA INSTALL (Chrome theke Home Screen e add)
   - Homepage er "Install Now" button ekhon APK download kore NA.
     Chap dile Chrome er asol Install prompt khole, Accept korlei
     app ta Home Screen e icon hisebe add hoye jay — kono file
     download hoy na, Unknown Sources o lage na.
   - APK file ta alada rakha ache: button er niche chhoto link
     "APK file download korte chao?" — shudhu jara APK chai
     tara oi link e chap dibe, tokhon-i download hobe.
   - Chrome jodi prompt na dey (agei install kora, ba criteria
     ekhono meet kore nai) tahole menu diye korar rasta dekhay:
     Chrome menu (3 dot) > Add to Home screen / Install app.
   - APK er bhitore (Capacitor/CMAApp) ei file kichu kore na —
     install section ta ager motoi lukano thake.
   ============================================================ */
(function () {
  "use strict";

  var inApp = (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())
    || /CMAApp/i.test(navigator.userAgent);
  if (inApp) return;

  var deferredPrompt = null;
  var installed = false;
  try { installed = localStorage.getItem("cma_pwa_installed") === "1"; } catch (e) {}

  // Manifest link JS diye jog kora hoy — index.html 13MB howay
  // oita edit kore push kora jay na (413), tai ei loader-i link ta dey.
  // Script ta defer e chole, beforeinstallprompt er agei link boshe jay.
  if (!document.querySelector('link[rel="manifest"]')) {
    var ml = document.createElement("link");
    ml.rel = "manifest";
    ml.href = "/manifest.webmanifest";
    document.head.appendChild(ml);
  }

  // Neaara-r moto (2026-12-08): Chrome-er nijer Install button
  // (address bar-e, upore) dekhate preventDefault() kora hoy NA.
  // Age preventDefault() chilo bole Chrome-er install UI chapa
  // porto — tai CMA-te web khulle upore kono Install button
  // ashto na, khali homepage-er Install Now button chilo. Neaara-te
  // kono preventDefault() nai, tai Chrome-er install button upore
  // dekha jay. Event-ta tobuo dhore rakha hoy, jate homepage-er
  // Install Now button chapleo prompt khole.
  window.addEventListener("beforeinstallprompt", function (e) {
    deferredPrompt = e;
    updateBtn();
  });
  window.addEventListener("appinstalled", function () {
    installed = true;
    deferredPrompt = null;
    try { localStorage.setItem("cma_pwa_installed", "1"); } catch (e) {}
    updateBtn();
    showHint("App Home Screen e add hoye geche — home screen e CMA icon dekhbe.");
  });

  function isStandalone() {
    try {
      return window.matchMedia("(display-mode: standalone)").matches
        || window.navigator.standalone === true;
    } catch (e) { return false; }
  }

  function btn() { return document.getElementById("cma-apk-download"); }

  function labelSpan(b) {
    var s = b ? b.querySelector("span") : null;
    return s || b;
  }

  function updateBtn() {
    var b = btn();
    if (!b) return;
    if (isStandalone() || installed) {
      labelSpan(b).textContent = "App install hoye geche";
      b.style.opacity = "0.85";
    } else if (deferredPrompt) {
      labelSpan(b).textContent = "Install Now";
    }
  }

  function showHint(msg) {
    var old = document.getElementById("cma-install-hint");
    if (old) old.remove();
    var t = document.createElement("div");
    t.id = "cma-install-hint";
    t.textContent = msg;
    t.style.cssText = "position:fixed;left:12px;right:12px;bottom:86px;z-index:2147483000;background:#1c2236;color:#fff;border-radius:16px;padding:14px 16px;font:inherit;font-size:14px;line-height:1.5;box-shadow:0 16px 32px -12px rgba(0,0,0,.5)";
    var x = document.createElement("button");
    x.type = "button";
    x.textContent = "✕";
    x.style.cssText = "float:right;border:0;background:transparent;color:#cbd2e0;font:inherit;cursor:pointer;padding:0 0 0 12px";
    x.addEventListener("click", function () { t.remove(); });
    t.appendChild(x);
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 9000);
  }

  // APK download ke alada link hisebe button er niche rakho —
  // main button chaple ar Chrome e APK download hobe na.
  function ensureApkLink() {
    var b = btn();
    if (!b || document.getElementById("cma-apk-alt")) return;
    var a = document.createElement("a");
    a.id = "cma-apk-alt";
    a.href = "downloads/change-maker-academy.apk";
    a.setAttribute("download", "Change-Maker-Academy.apk");
    a.textContent = "APK file download korte chao? Ekhane chap dao";
    a.style.cssText = "display:block;margin-top:10px;font-size:12.5px;color:#8a94a8;text-decoration:underline;text-align:center";
    b.parentNode.appendChild(a);
  }

  function onInstallClick(e) {
    e.preventDefault();
    if (isStandalone() || installed) {
      showHint("App ta already Home Screen e ache — home screen er CMA icon theke kholo.");
      return;
    }
    if (deferredPrompt) {
      var p = deferredPrompt;
      deferredPrompt = null;
      labelSpan(btn()).textContent = "Install hocche...";
      p.prompt();
      p.userChoice.then(function (choice) {
        if (choice && choice.outcome === "accepted") {
          showHint("Home Screen e add hocche — home screen e CMA icon dekhbe.");
        } else {
          labelSpan(btn()).textContent = "Install Now";
          showHint("Install cancel holo. Abar Install Now chaple abar prompt asbe.");
        }
        updateBtn();
      }).catch(function () {
        labelSpan(btn()).textContent = "Install Now";
        updateBtn();
      });
      return;
    }
    // Chrome ekhono prompt dey nai (criteria / already dismissed):
    // menu diye korar rasta dekhay, APK download kore na.
    showHint("Chrome er menu (upore 3 dot ⋮) > Add to Home screen / Install app chap dao — taholei Home Screen e add hobe, download hobe na. Na parle niche APK link ta use koro.");
  }

  function bind() {
    var b = btn();
    if (!b) return;
    ensureApkLink();
    updateBtn();
    if (b.dataset.cmaPwaBound === "1") return;
    b.dataset.cmaPwaBound = "1";
    // href/download sorano hocche na (JS off thakle purono upay thakbe),
    // kintu click korle uporer handler chole — download hobe na.
    b.addEventListener("click", onInstallClick);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind);
  } else {
    bind();
  }
  // SPA / deri te render hole abar try koro
  setTimeout(bind, 1500);
})();
