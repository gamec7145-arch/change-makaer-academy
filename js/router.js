// ==================================================
// CHANGE MAKER ACADEMY
// COMMUNITY MODULE LOADER + MAIN ROUTER
// ==================================================

const CMA_COMMUNITY_ROUTES = {
  "community": "home",
  "community-home": "home",
  "community-profile": "profile",
  "community-friends": "friends",
  "community-creator": "creator",
  "community-notifications": "notifications",
  "community-search": "search",
  "community-messaging": "messaging",
  "community-menu": "menu",
  "community-sound": "sound"
};

const CMA_COMMUNITY_URLS = {
  home: "community",
  profile: "community-profile",
  friends: "community-friends",
  creator: "community-creator",
  notifications: "community-notifications",
  search: "community-search",
  messaging: "community-messaging",
  menu: "community-menu",
  sound: "community-sound"
};

const CMA_COMMUNITY_FILES = [
  "js/cma-community/cma-community-core.js",
  "js/cma-community/cma-community-feed.js",
  "js/cma-community/cma-community-profile.js",
  "js/cma-community/cma-community-friends.js",
  "js/cma-community/cma-community-search.js",
  "js/cma-community/cma-community-notifications.js",
  "js/cma-community/cma-community-creator.js",
  "js/cma-community/cma-community-sounds.js",
  "js/cma-community/cma-community-video.js",
  "js/cma-community/cma-community-main.js",
  "js/cma-community/cma-community-menu.js"
];

let cmaCommunityLoadPromise = null;
const cmaCommunityScriptPromises = {};

// প্রতিটি navigation-এর আলাদা revision
let cmaNavigationRevision = 0;

// Page transition direction: "fwd" (dan theke slide-in) / "back" (bam theke)
let cmaNavDirection = "fwd";
let cmaNavIndex = 0;
let cmaHasNavigated = false;
try { cmaNavIndex = (history.state && history.state.cmaIdx) || 0; } catch (e) {}

function getCommunityModuleName(src) {
  const names = {
    "cma-community-core.js": "CMACommunityCore",
    "cma-community-feed.js": "CMACommunityFeed",
    "cma-community-profile.js": "CMACommunityProfile",
    "cma-community-friends.js": "CMACommunityFriends",
    "cma-community-search.js": "CMACommunitySearch",
    "cma-community-notifications.js": "CMACommunityNotifications",
    "cma-community-creator.js": "CMACommunityCreator",
    "cma-community-sounds.js": "CMACommunitySounds",
    "cma-community-video.js": "CMACommunityVideo",
    "cma-community-messaging.js": "CMACommunityMessaging",
    "cma-community-menu.js": "CMACommunityMenu",
    "cma-community-main.js": "CMACommunityMain"
  };

  return names[src.split("/").pop()] || null;
}

function validateCommunityModule(src) {
  const moduleName = getCommunityModuleName(src);

  if (!moduleName) {
    throw new Error("Unknown Community module: " + src);
  }

  if (!window[moduleName] || typeof window[moduleName] !== "object") {
    throw new Error(
      "Community module did not initialize correctly: " + moduleName
    );
  }

  return true;
}

function loadCommunityModules() {
  if (cmaCommunityLoadPromise) {
    return cmaCommunityLoadPromise;
  }

  // Shob file eksathe download hoy (parallel), kintu async=false
  // bole execute hobe list-er order-ei — load onek fast.
  cmaCommunityLoadPromise = Promise.all(
    CMA_COMMUNITY_FILES.map(src => loadCommunityFile(src))
  ).catch(error => {
    cmaCommunityLoadPromise = null;
    throw error;
  });

  return cmaCommunityLoadPromise;
}

function loadCommunityFile(src) {
  const moduleName = getCommunityModuleName(src);

  if (!moduleName) {
    return Promise.reject(
      new Error("Unknown Community module: " + src)
    );
  }

  // আগে থেকেই module তৈরি থাকলে সেটি যাচাই করে ব্যবহার
  if (window[moduleName] && typeof window[moduleName] === "object") {
    return Promise.resolve(true);
  }

  if (cmaCommunityScriptPromises[src]) {
    return cmaCommunityScriptPromises[src];
  }

  const existing = Array.from(document.scripts).find(script => {
    if (!script.src) return false;

    try {
      return new URL(
        script.src,
        window.location.href
      ).pathname.endsWith(src);
    } catch (error) {
      return script.src.endsWith(src);
    }
  });

  // Module তৈরি না হলে পুরোনো script সরিয়ে নতুন করে load
  let script = existing;

  if (script) {
    script.remove();
    script = null;
  }

  const promise = new Promise((resolve, reject) => {
    if (!script) {
      script = document.createElement("script");
      script.src = src + "?v=20261226-accountmenu1";
      script.async = false;
      script.dataset.cmaCommunityModule = "true";
    }

    let finished = false;

    const cleanup = () => {
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
    };

    const onLoad = () => {
      if (finished) return;
      finished = true;

      cleanup();

      try {
        validateCommunityModule(src);
        script.dataset.cmaLoaded = "true";
        resolve(true);
      } catch (error) {
        delete cmaCommunityScriptPromises[src];
        reject(error);
      }
    };

    const onError = () => {
      if (finished) return;
      finished = true;

      cleanup();
      delete cmaCommunityScriptPromises[src];

      reject(
        new Error("Failed to load Community module: " + src)
      );
    };

    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);

    if (!script.isConnected) {
      document.head.appendChild(script);
    }
  });

  cmaCommunityScriptPromises[src] = promise;
  return promise;
}


// Nexa AI core (js/cma-ai-core.js) — headless chat logic used by
// the pinned Nexa AI conversation in Messages. Loaded lazily with
// the messaging module; Messages still works without it.
let cmaAiCorePromise = null;
function loadCmaAiCore() {
  if (window.CMANexaAI) return Promise.resolve(true);
  if (cmaAiCorePromise) return cmaAiCorePromise;
  cmaAiCorePromise = new Promise(function (resolve, reject) {
    const script = document.createElement("script");
    script.src = "js/cma-ai-core.js?v=20261226-nexareply1";
    script.async = false;
    script.addEventListener("load", function () {
      if (window.CMANexaAI) resolve(true);
      else { cmaAiCorePromise = null; reject(new Error("Nexa AI core did not initialize.")); }
    });
    script.addEventListener("error", function () {
      cmaAiCorePromise = null;
      reject(new Error("Failed to load Nexa AI core."));
    });
    document.head.appendChild(script);
  });
  return cmaAiCorePromise;
}


// ==================================================
// FACEBOOK-STYLE PAGE TRANSITION + SKELETON
// ==================================================
// Facebook-e page bodle gele notun page dan dik theke slide
// kore dhuke, ar load howar shomoy grey skeleton (placeholder)
// dekhay — blank sada page kokhono ashe na. CMA-te age
// clearContent() korlei pageContent khali hoye jeto, ar async
// render (Supabase fetch / module load) shesh na howa porjonto
// sada blank thakto. Ekhon:
//  1. Prottek navigation-e notun page slide-in animation pay
//     (samne gele dan theke, back-e gele bam theke).
//  2. pageContent-e ashol content na asha porjonto skeleton
//     overlay dekhay — render-er innerHTML="" skeleton-ke
//     muchte pare na, karon skeleton pageContent-er BAIRE
//     (#innerPage-er vitore, absolute overlay).
//  3. pageContent-e prothom ashol child elei (MutationObserver)
//     skeleton fade-out hoye jay.

let cmaSkeletonEl = null;
let cmaSkeletonTimer = null;
let cmaSkeletonHideTimer = null;

function cmaEnsureSkeleton() {
  if (cmaSkeletonEl) return cmaSkeletonEl;
  const inner = document.getElementById("innerPage");
  if (!inner) return null;
  const sk = document.createElement("div");
  sk.id = "cmaPageSkeleton";
  sk.setAttribute("aria-hidden", "true");
  sk.innerHTML =
    '<div class="cma-sk-wrap">' +
      '<div class="cma-sk cma-sk-banner"></div>' +
      '<div class="cma-sk cma-sk-line" style="width:56%"></div>' +
      '<div class="cma-sk cma-sk-line" style="width:82%"></div>' +
      '<div class="cma-sk-card"><div class="cma-sk cma-sk-img"></div>' +
        '<div class="cma-sk cma-sk-line" style="width:72%"></div>' +
        '<div class="cma-sk cma-sk-line" style="width:48%"></div></div>' +
      '<div class="cma-sk-card"><div class="cma-sk cma-sk-img"></div>' +
        '<div class="cma-sk cma-sk-line" style="width:64%"></div>' +
        '<div class="cma-sk cma-sk-line" style="width:40%"></div></div>' +
    '</div>';
  inner.appendChild(sk);
  cmaSkeletonEl = sk;
  return sk;
}

function cmaShowSkeleton() {
  const sk = cmaEnsureSkeleton();
  if (!sk) return;
  if (cmaSkeletonHideTimer) { clearTimeout(cmaSkeletonHideTimer); cmaSkeletonHideTimer = null; }
  sk.classList.remove("cma-sk-hide");
  sk.style.display = "block";
  if (cmaSkeletonTimer) clearTimeout(cmaSkeletonTimer);
  // Safety: kono renderer content na dileo 6s-er beshi skeleton thakbe na
  cmaSkeletonTimer = setTimeout(cmaHideSkeleton, 6000);
}

function cmaHideSkeleton() {
  if (cmaSkeletonTimer) { clearTimeout(cmaSkeletonTimer); cmaSkeletonTimer = null; }
  const sk = cmaSkeletonEl;
  if (!sk || sk.style.display === "none") return;
  sk.classList.add("cma-sk-hide");
  if (cmaSkeletonHideTimer) clearTimeout(cmaSkeletonHideTimer);
  cmaSkeletonHideTimer = setTimeout(function () {
    sk.style.display = "none";
    sk.classList.remove("cma-sk-hide");
  }, 180);
}

// Ashol content elei skeleton sorbe — prottek renderer-e
// alada kore code na boshiye ekbar observer diyei hobe.
(function cmaWatchPageContent() {
  const pc = document.getElementById("pageContent");
  if (!pc || typeof MutationObserver === "undefined") return;
  new MutationObserver(function () {
    if (pc.childElementCount > 0) cmaHideSkeleton();
  }).observe(pc, { childList: true });
})();

// Slide-in animation: class khule abar lagale prottek bar cholbe.
function cmaAnimatePage(el, dir) {
  if (!el) return;
  el.classList.remove("cma-anim-fwd", "cma-anim-back");
  void el.offsetWidth;
  el.classList.add(dir === "back" ? "cma-anim-back" : "cma-anim-fwd");
  const done = function () {
    el.classList.remove("cma-anim-fwd", "cma-anim-back");
    el.removeEventListener("animationend", done);
  };
  el.addEventListener("animationend", done);
  setTimeout(done, 450);
}

// openPage theke daka hoy: skeleton + slide ekshathe.
function cmaStartPageTransition() {
  const dir = cmaNavDirection;
  cmaNavDirection = "fwd";
  const inner = document.getElementById("innerPage");
  cmaAnimatePage(inner, dir);
  cmaShowSkeleton();
}


// ==================================================
// COMMUNITY PAGE RENDERING
// ==================================================

function showCommunityError(root, message) {
  if (!root) return;

  root.innerHTML = `
    <div class="cma-community">
      <div style="
        padding:30px 16px;
        text-align:center;
        color:#A8C0CE;
      ">
        <h3 style="color:#FFFFFF;">Community could not load</h3>
        <p>${String(message == null ? "" : message).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; })}</p>
      </div>
    </div>
  `;
}

// ==================================================
// TOP BAR (header + navigation) for Friends,
// Creator Panel and Notifications pages
// ==================================================

const CMA_TOPBAR_ICONS = {
  home: `<svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7"/></svg>`,
  profile: `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`,
  friends: `<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  creator: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></svg>`,
  notifications: `<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>`,
  reels: `<svg viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><path d="M10 8.75v6.5l5.5-3.25z" fill="currentColor" stroke="none"/></svg>`,
  messaging: `<svg viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 0 1-12.2 7.7L3 21l1.8-5.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 11h8M8 15h5"/></svg>`,
  menu: `<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  search: `<svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>`
};

function cmaInsertTopBar(root, activePage) {
  if (!root) return;

  const old = root.querySelector("[data-cma-topbar]");
  if (old) old.remove();

  const items = [
    ["home", "Home"],
    ["friends", "Friends"],
    ["reels", "Reels"],
    ["notifications", "Notification"],
    ["messaging", "Message"]
  ];

  const navHtml = items.map(function (item) {
    const key = item[0];
    const label = item[1];
    const active = key === activePage ? " active" : "";

    return `
      <button class="cma-nav-item${active}"
        type="button" data-cma-topbar-page="${key}">
        <span class="cma-nav-icon">${CMA_TOPBAR_ICONS[key]}</span>
        <span>${label}</span>
      </button>
    `;
  }).join("");

  root.insertAdjacentHTML("afterbegin", `
    <div class="cma-community" data-cma-topbar
      style="min-height:0;padding-bottom:0;">

      <header class="cma-header">
        <a href="?" class="cma-back-arrow" aria-label="Back to main page"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>
        <a href="?" class="cma-header-title"
            style="color:inherit;text-decoration:none;"
            aria-label="Back to main page">
          <span>CMA</span>
          <span class="cma-green">Community</span>
        </a>

        <div style="display:flex;align-items:center;gap:10px;">
          <button class="cma-icon-button" type="button"
            data-cma-topbar-search aria-label="Search">
            ${CMA_TOPBAR_ICONS.search}
          </button>
          <button class="cma-icon-button" type="button"
            data-cma-topbar-menu aria-label="Menu">
            ${CMA_TOPBAR_ICONS.menu}
          </button>
        </div>
      </header>

      <nav class="cma-navigation">${navHtml}</nav>

    </div>
  `);

  if (root.dataset.cmaTopbarBound === "true") return;
  root.dataset.cmaTopbarBound = "true";

  root.addEventListener("click", function (event) {
    const pageButton = event.target.closest("[data-cma-topbar-page]");

    if (pageButton) {
      window.dispatchEvent(new CustomEvent("cma:navigate", {
        detail: { page: pageButton.dataset.cmaTopbarPage }
      }));
      return;
    }

    if (event.target.closest("[data-cma-topbar-search]")) {
      window.dispatchEvent(new CustomEvent("cma:open-search"));
    }

    if (event.target.closest("[data-cma-topbar-menu]")) {
      window.dispatchEvent(new CustomEvent("cma:navigate", {
        detail: { page: "menu" }
      }));
    }
  });
}

async function renderCommunitySection(
  page,
  targetUserId = null,
  navigationRevision = cmaNavigationRevision
) {
  const root = document.getElementById("pageContent");
  if (!root) return;

  try {
    await loadCommunityModules();

    // অপেক্ষার সময় অন্য page খোলা হলে পুরোনো render বন্ধ
    if (navigationRevision !== cmaNavigationRevision) return;
    
if (page === "messaging") {
  await loadCommunityFile(
    "js/cma-community/cma-community-messaging.js"
  );

  if (navigationRevision !== cmaNavigationRevision) return;

  try { await loadCmaAiCore(); } catch (e) {
    console.warn("Nexa AI unavailable:", e);
  }

  if (navigationRevision !== cmaNavigationRevision) return;
}
    
    if (page === "home") {
      if (typeof window.renderCommunityPage !== "function") {
        throw new Error("Community homepage renderer not found.");
      }

      await window.renderCommunityPage();

      if (navigationRevision !== cmaNavigationRevision) return;
      return;
    }

    const moduleMap = {
      profile: window.CMACommunityProfile,
      friends: window.CMACommunityFriends,
      creator: window.CMACommunityCreator,
      notifications: window.CMACommunityNotifications,
      search: window.CMACommunitySearch,
      messaging: window.CMACommunityMessaging,
      menu: window.CMACommunityMenu,
      sound: window.CMACommunitySounds
    };

    const selectedModule = moduleMap[page];

    if (!selectedModule) {
      throw new Error("Community module is missing: " + page);
    }

    // যেসব module এখনো তৈরি হয়নি, তাদের জন্য placeholder
    if (typeof selectedModule.render !== "function") {
      const titles = {
        profile: "Profile",
        friends: "Friends",
        creator: "Creator Panel",
        notifications: "Notifications",
        search: "Search",
        messaging: "Messages",
        menu: "Menu",
        sound: "Sound"
      };

      if (navigationRevision !== cmaNavigationRevision) return;

      root.innerHTML = `
        <div class="cma-community">
          <div style="
            padding:30px 16px;
            text-align:center;
            color:#A8C0CE;
          ">
            <h3 style="color:#FFFFFF;">
              ${titles[page] || "Community"}
            </h3>
            <p>This section is not available yet.</p>
          </div>
        </div>
      `;
      return;
    }

    if (page === "profile") {
      await selectedModule.render(root, targetUserId);
    } else if (page === "menu") {
      const view = new URLSearchParams(window.location.search).get("view");
      await selectedModule.render(root, view);
    } else {
      await selectedModule.render(root);
    }

    // Render চলার সময় অন্য page-এ গেলে stale result উপেক্ষা
    if (navigationRevision !== cmaNavigationRevision) return;

    // Friends, Creator Panel and Notifications: show header + navigation
    if (["friends", "creator", "notifications"].includes(page)) {
      cmaInsertTopBar(root, page);
    }

  } catch (error) {
    console.error("Community section error:", error);

    if (navigationRevision !== cmaNavigationRevision) return;

    showCommunityError(
      root,
      "Please refresh the page and try again."
    );
  }
}


// ==================================================
// COMMUNITY NAVIGATION
// ==================================================

function navigateCommunity(
  page,
  updateHistory = true,
  targetUserId = null,
  view = null
) {
  const allowedPages = [
    "home",
    "profile",
    "friends",
    "creator",
    "notifications",
    "search",
    "messaging",
    "menu",
    "sound"
  ];

  if (!allowedPages.includes(page)) return;

  const urlPage = CMA_COMMUNITY_URLS[page];
  if (!urlPage) return;

  if (updateHistory) {
    const params = new URLSearchParams(
      window.location.search
    );

    params.set("page", urlPage);

    if (page === "profile" && targetUserId) {
      params.set("userId", targetUserId);
    } else {
      params.delete("userId");
    }

    if (page === "sound" && targetUserId) {
      params.set("soundId", targetUserId);
    } else {
      params.delete("soundId");
    }

    if (page === "menu" && view) {
      params.set("view", view);
    } else {
      params.delete("view");
    }

    const newUrl = "?" + params.toString();

    if (window.location.search !== newUrl) {
      history.pushState({}, "", newUrl);
    }
  }

  openPage(urlPage);
}


// ==================================================
// COMMUNITY EVENT LISTENERS — FIXED
// ==================================================

const cmaHandledCommunityEvents = new WeakSet();

function handleCMACommunityNavigate(event) {
  if (!event || cmaHandledCommunityEvents.has(event)) {
    return;
  }

  cmaHandledCommunityEvents.add(event);

  const detail = event.detail || {};

  const page = typeof detail === "string"
    ? detail
    : detail.page;

  const targetUserId = typeof detail === "object"
    ? (detail.userId || detail.targetUserId || null)
    : null;

  const targetView = typeof detail === "object"
    && typeof detail.view === "string" && detail.view
    ? detail.view : null;

  if (!page) return;

  const normalizedPage = CMA_COMMUNITY_ROUTES[page] || page;

  navigateCommunity(
    normalizedPage,
    true,
    targetUserId,
    targetView
  );
}

function handleCMACommunitySearch(event) {
  if (!event || cmaHandledCommunityEvents.has(event)) {
    return;
  }

  cmaHandledCommunityEvents.add(event);

  navigateCommunity("search");
}

// Document এবং Window — দুই জায়গার event গ্রহণ
if (!window.cmaRouterEventsBound) {
  window.cmaRouterEventsBound = true;

  document.addEventListener(
    "cma:navigate",
    handleCMACommunityNavigate
  );

  window.addEventListener(
    "cma:navigate",
    handleCMACommunityNavigate
  );

  document.addEventListener(
    "cma:open-search",
    handleCMACommunitySearch
  );

  window.addEventListener(
    "cma:open-search",
    handleCMACommunitySearch
  );
}

window.CMANavigateCommunity = navigateCommunity;


// ==================================================
// AUTOMATIC HEADER AND PAGE ELEMENT CONTROL
// ==================================================

function updatePageHeaders(page) {
  const topHeader = document.querySelector(".header");
  const secondHeader = document.querySelector(".cma-bottom-nav");
  const pageBanner = document.getElementById("pageBanner");
  const pageIntro = document.querySelector("#innerPage .page-intro");
  const backLink = document.getElementById("backLink");

  const isDemoAI = (
    page === "demo-ai" ||
    page === "nexa" ||
    (page && page.startsWith("demo-ai-"))
  );

  const isCommunity = (
    page === "community" ||
    (page && page.startsWith("community-"))
  );

  const isAccount = page === "account";
  // Account section-e Community Menu page (login thakle): menu-r
  // nijer header/tab bar thakbe, main top header lukano, kintu
  // main bottom nav (Account active) dekhabe.
  const isAccountMenu = page === "account-menu";
  const isGuide = page === "guide" || (page && page.startsWith("guide-"));
  const isRanking = page === "ranking";
  const isDeveloper = page === "developer";
  const isFounder = page === "founder";
  const isLanguage = page === "language";

  const isTeachers = (
    page === "teachers" ||
    (page && page.startsWith("teachers-"))
  );

  const showBoth = (
    !page ||
    page === "teachers" ||
    page === "account" ||
    (page && page.startsWith("teachers-"))
  );

  document.body.classList.toggle(
    "community-active",
    !!(isCommunity || isAccountMenu)
  );
  document.body.classList.toggle(
    "account-menu-active",
    !!isAccountMenu
  );
  document.body.classList.toggle(
  "community-messaging",
  page === "community-messaging"
);

  if (topHeader) {
    // Ranking page-e main header (logo/theme/menu/search) lukano;
    // onno page-e gele (back shoho) updatePageHeaders abar dekhay.
    topHeader.style.display =
      (isDemoAI || isCommunity || isAccountMenu || isRanking) ? "none" : "";
  }

  // Footer (About Us / QUICK LINKS / CONTACT): shudhu main homepage-e
  // thakbe, onno kono page-e na.
  const siteFooter = document.querySelector("footer.cma-end");
  if (siteFooter) {
    siteFooter.style.display = (!page) ? "" : "none";
  }

  // Bottom navigation: only Home, Teachers and Account show it.
  // A body class is used because the stylesheet forces the nav with
  // !important, which an inline display:none could not override.
  const showBottomNav = isAccountMenu || (!isDemoAI && !isCommunity && showBoth);

  document.body.classList.toggle("cma-nav-hidden", !showBottomNav);

  if (secondHeader) {
    secondHeader.style.display = showBottomNav ? "" : "none";
  }

  if (pageBanner) {
    pageBanner.style.display =
      (isAccount || isAccountMenu || isCommunity || isTeachers || isGuide || isDemoAI || isRanking || isDeveloper || isFounder || isLanguage) ? "none" : "";
  }

  if (pageIntro) {
    pageIntro.style.display =
      (isCommunity || isAccountMenu || isTeachers || isGuide || isDemoAI || isRanking || isDeveloper || isFounder || isLanguage) ? "none" : "";
  }

  document.body.classList.toggle("teachers-active", !!isTeachers);
  document.body.classList.toggle("nexa-active", !!isDemoAI);

  if (backLink) {
    backLink.style.display = (isCommunity || isAccountMenu || isTeachers || isGuide || isDemoAI || isRanking || isDeveloper || isFounder || isLanguage) ? "none" : "";
  }
}


// ==================================================
// CLASSROOM LEARNING
// ADMISSION PROGRAM SELECTION
// ==================================================

function renderAdmissionPrograms() {
  setPage(
    "Choose Your Program",
    "Classroom Learning",
    "Select your academic program to explore admission opportunities.",
    demoImages.classroom,
    "?"
  );

  const grid = document.createElement("div");
  grid.className = "offline-grid";

  const programs = [
    {
      name: "SSC",
      description: "Class 9 & 10",
      icon: "▤",
      page: "admission-ssc"
    },
    {
      name: "HSC",
      description: "College",
      icon: "▣",
      page: "admission-hsc"
    }
  ];

  programs.forEach(program => {
    const card = document.createElement("a");
    card.href = "?page=" + program.page;
    card.className = "offline-card";

    const icon = document.createElement("div");
    icon.className = "offline-icon";
    icon.textContent = program.icon;

    const content = document.createElement("div");

    const heading = document.createElement("h3");
    heading.textContent = program.name;

    const description = document.createElement("p");
    description.textContent = program.description;

    const arrow = document.createElement("span");
    arrow.textContent = "›";

    content.append(heading, description);
    card.append(icon, content, arrow);
    grid.appendChild(card);
  });

  pageContent.appendChild(grid);
}
// ==================================================
// PAGE ROUTER
// ==================================================

// Student login check (session cached ba Supabase theke)
function cmaCheckStudentLogin() {
  if (window.cmaStudentSession) return Promise.resolve(true);

  const sb = window.cmaSupabase;
  if (!sb || !sb.auth) return Promise.resolve(false);

  return sb.auth.getSession().then(function (res) {
    const session = res && res.data && res.data.session;
    if (session) window.cmaStudentSession = session;
    return !!session;
  }).catch(function () {
    return false;
  });
}

function openPage(page) {
  if (!page || typeof page !== "string") {
    if (typeof showNotFound === "function") {
      showNotFound();
    }
    return;
  }

  // নতুন navigation শুরু
  const navigationRevision = ++cmaNavigationRevision;

  // history.state-er cmaIdx sync rakho, jate popstate-e back/forward bojha jay.
  try { cmaNavIndex = (history.state && history.state.cmaIdx) || 0; } catch (e) {}
  cmaHasNavigated = true;

  const homePageElement = document.getElementById("homePage");
  const innerPageElement = document.getElementById("innerPage");

  if (!homePageElement || !innerPageElement) {
    console.error("Router: Required page elements are missing.");
    return;
  }

  if (page !== "account" && !CMA_COMMUNITY_ROUTES[page]) window.cmaLoginNotice = null;

  // COMMUNITY LOGIN GATE: login chhara community-te dhukte dibe na
  if (CMA_COMMUNITY_ROUTES[page] && !window.cmaCommunityGateOk) {
    if (!window.cmaStudentSession) {
      const gateRevision = cmaNavigationRevision;

      cmaCheckStudentLogin().then(function (loggedIn) {
        if (gateRevision !== cmaNavigationRevision) return;

        if (loggedIn) {
          window.cmaCommunityGateOk = true;
          try { openPage(page); } finally { window.cmaCommunityGateOk = false; }
        } else {
          window.cmaLoginNotice = {
            text: "\u0995\u09ae\u09bf\u0989\u09a8\u09bf\u099f\u09bf\u09a4\u09c7 \u09aa\u09cd\u09b0\u09ac\u09c7\u09b6 \u0995\u09b0\u09a4\u09c7 \u0986\u0997\u09c7 \u09b2\u0997\u0987\u09a8 \u0995\u09b0\u09cb\u0964",
            sub: "Login first to enter the Community.",
            next: page
          };
          try { history.replaceState({}, "", "?page=account"); } catch (e) {}
          openPage("account");
        }
      });

      // Check cholar shomoy kono community content dekhano hobe na
      const hp = document.getElementById("homePage");
      const ip = document.getElementById("innerPage");
      if (hp) hp.style.display = "none";
      if (ip) ip.classList.add("active");
      if (typeof clearContent === "function") clearContent();
      return;
    }
  }

  updatePageHeaders(page);

  homePageElement.style.display = "none";
  innerPageElement.classList.add("active");

  if (typeof clearContent === "function") {
    clearContent();
  }

  // Facebook-style: notun page slide-in + load howa porjonto
  // grey skeleton (blank sada page ar na).
  cmaStartPageTransition();

  // COMMUNITY ROUTES
  if (CMA_COMMUNITY_ROUTES[page]) {
    const params = new URLSearchParams(
      window.location.search
    );

    const targetUserId = params.get("userId");

    renderCommunitySection(
      CMA_COMMUNITY_ROUTES[page],
      targetUserId,
      navigationRevision
    );

    return;
  }

  // STUDENT ACCOUNT
  // Login thakle Account section-e Community Menu page-tai
  // dekhabe (ek-i component, ?page=community-menu-r motoi).
  // Guest hole ager login page. ?view=redeem hole redeem page
  // (Menu-r Points tile ekhan-ei pathay).
  if (page === "account") {
    const accountView = new URLSearchParams(window.location.search).get("view");
    const showGuestAccount = function () {
      if (navigationRevision !== cmaNavigationRevision) return;
      updatePageHeaders("account");
      if (typeof window.renderAccountPage === "function") {
        window.renderAccountPage();
      } else {
        console.error(
          "Account system not found. Check account.js loading."
        );
        showNotFound();
      }
    };
    cmaCheckStudentLogin().then(function (loggedIn) {
      if (navigationRevision !== cmaNavigationRevision) return;
      if (!loggedIn) {
        showGuestAccount();
        return;
      }
      if (accountView === "redeem" && typeof window.renderRedeemPage === "function") {
        updatePageHeaders("account");
        window.renderRedeemPage();
        return;
      }
      updatePageHeaders("account-menu");
      renderCommunitySection("menu", null, navigationRevision);
    }).catch(showGuestAccount);
  }

  // NEXA AI CHAT (js/nexa-ai.js)
  else if (
    page === "demo-ai" ||
    page === "nexa"
  ) {
    if (typeof window.renderNexaPage === "function") {
      window.renderNexaPage();
    } else {
      console.error(
        "Nexa AI not found. Check nexa-ai.js loading."
      );
      showNotFound();
    }
  }

  // TEACHERS: ALL TEACHERS LIST + TEACHER PROFILE (js/teachers.js)
  else if (
    page === "teachers" ||
    page.startsWith("teachers-")
  ) {
    if (typeof window.renderTeachersPage === "function") {
      window.renderTeachersPage(page);
    } else {
      console.error(
        "Teachers system not found. Check teachers.js loading."
      );
      showNotFound();
    }
  }

  // ONLINE EXAMINATION: START EXAM
  else if (page.startsWith("online-exam-start-")) {
    const prefix = "online-exam-start-";
    const postId = page.slice(prefix.length);
    // Admission MCQ post gulo Supabase theke ashe, tai direct link/refresh e age load kore nei
    if (postId.indexOf("adm-") === 0 && window.CMAAdmission && typeof window.CMAAdmission.ensurePosts === "function") {
      window.CMAAdmission.ensurePosts().then(function () {
        if (navigationRevision === cmaNavigationRevision) renderOnlineExamStart(postId);
      });
    } else if (postId.indexOf("cma-class-") === 0) {
      // Class exam deep link / refresh: class-prep post gulo shudhu
      // class page ghure ashle memory-te (window.onlineExamPosts)
      // thake. Direct link-e na thakle Supabase theke ekbar ene
      // render koro — na hole shob direct link 404 dito.
      ensureClassPost(postId).then(function () {
        if (navigationRevision === cmaNavigationRevision) renderOnlineExamStart(postId);
      });
    } else {
      renderOnlineExamStart(postId);
    }
  }

  // CLASSROOM LEARNING: ADMISSION PROGRAMS
  else if (page === "admission-programs") {
    renderAdmissionPrograms();
  }

  // SUBJECT PAPER SELECTION
  else if (page.startsWith("subject-parts-")) {
    let mode;
    let program;
    let group;
    let subjectKey;

    if (page.startsWith("subject-parts-online-exam-")) {
      const prefix = "subject-parts-online-exam-";
      const route = page.slice(prefix.length);
      const parts = route.split("-");

      mode = "online-exam";
      program = parts[0];
      group = parts[1];
      subjectKey = parts.slice(2).join("-");
    } else {
      const parts = page.split("-");

      mode = parts[2];
      program = parts[3];
      group = parts[4];
      subjectKey = parts.slice(5).join("-");
    }

    renderSubjectParts(
      program,
      group,
      subjectKey,
      mode
    );
  }

  // OFFLINE: SSC / HSC -> GROUP
  else if (
    page === "offline-ssc" ||
    page === "offline-hsc"
  ) {
    renderGroups(
      page.replace("offline-", ""),
      "offline"
    );
  }

  // OFFLINE: GROUP -> SUBJECT
  else if (page.startsWith("offline-group-")) {
    const parts = page.split("-");

    renderSubjectChoices(
      parts[2],
      parts[3],
      "offline"
    );
  }

  // OFFLINE: SUBJECT -> POSTS
  else if (page.startsWith("offline-subject-")) {
    const selected = page.match(/-part-(\d+)$/);
    const partIndex = selected
      ? Number(selected[1])
      : null;

    const cleanPage = page.replace(/-part-\d+$/, "");
    const parts = cleanPage.split("-");

    const program = parts[2];
    const group = parts[3];
    const subjectKey = parts.slice(4).join("-");

    renderOfflinePosts(
      program,
      group,
      subjectKey,
      partIndex
    );
  }

  // ONLINE EXAMINATION: LEARN MORE -> SSC / HSC
  else if (page === "online-exam-choose") {
    renderOnlineExamLevels();
  }

  // ONLINE EXAMINATION: SSC / HSC -> GROUP
  else if (
    page === "online-exam-ssc" ||
    page === "online-exam-hsc"
  ) {
    renderGroups(
      page.replace("online-exam-", ""),
      "online-exam"
    );
  }

  // ONLINE EXAMINATION: GROUP -> SUBJECT
  else if (page.startsWith("online-exam-group-")) {
    const prefix = "online-exam-group-";
    const route = page.slice(prefix.length);
    const parts = route.split("-");

    renderSubjectChoices(
      parts[0],
      parts[1],
      "online-exam"
    );
  }

  // ONLINE EXAMINATION: SUBJECT -> EXAM POSTS
  else if (page.startsWith("online-exam-posts-")) {
    const prefix = "online-exam-posts-";
    const route = page.slice(prefix.length);

    const selected = route.match(/-part-(\d+)$/);
    const partIndex = selected
      ? Number(selected[1])
      : null;

    const cleanRoute = route.replace(/-part-\d+$/, "");
    const parts = cleanRoute.split("-");

    const program = parts[0];
    const group = parts[1];
    const subjectKey = parts.slice(2).join("-");

    renderOnlineExamPosts(
      program,
      group,
      subjectKey,
      partIndex
    );
  }

  // ONLINE: PROGRAM -> GROUP
  else if (
    page === "online-ssc" ||
    page === "online-hsc" ||
    page === "online-admission"
  ) {
    renderGroups(
      page.replace("online-", ""),
      "online"
    );
  }

  // ONLINE: GROUP -> SUBJECT
  else if (page.startsWith("online-group-")) {
    const parts = page.split("-");

    renderSubjectChoices(
      parts[2],
      parts[3],
      "online"
    );
  }

  // ONLINE: SUBJECT -> VIDEO POSTS
  else if (page.startsWith("online-lessons-")) {
    const selected = page.match(/-part-(\d+)$/);
    const partIndex = selected
      ? Number(selected[1])
      : null;

    const cleanPage = page.replace(/-part-\d+$/, "");
    const parts = cleanPage.split("-");

    const program = parts[2];
    const group = parts[3];
    const subjectKey = parts.slice(4).join("-");

    renderOnlineLessons(
      program,
      group,
      subjectKey,
      partIndex
    );
  }

  // EXAM: LEARN MORE -> SSC / HSC
  else if (page === "exam-choose") {
    renderExamLevels();
  }

  // EXAM: SSC / HSC -> GROUP
  else if (
    page === "exam-ssc" ||
    page === "exam-hsc"
  ) {
    renderGroups(
      page.replace("exam-", ""),
      "exam"
    );
  }

  // EXAM: GROUP -> SUBJECT
  else if (page.startsWith("exam-group-")) {
    const parts = page.split("-");

    renderSubjectChoices(
      parts[2],
      parts[3],
      "exam"
    );
  }

  // EXAM: SUBJECT -> COURSE POSTS
  else if (page.startsWith("exam-courses-")) {
    const selected = page.match(/-part-(\d+)$/);
    const partIndex = selected
      ? Number(selected[1])
      : null;

    const cleanPage = page.replace(/-part-\d+$/, "");
    const parts = cleanPage.split("-");

    const program = parts[2];
    const group = parts[3];
    const subjectKey = parts.slice(4).join("-");

    renderExamCourses(
      program,
      group,
      subjectKey,
      partIndex
    );
  }

  // EXAM: COURSE DETAILS
  else if (page.startsWith("exam-detail-")) {
    const selected = page.match(/-part-(\d+)$/);
    const partIndex = selected
      ? Number(selected[1])
      : null;

    const cleanPage = page.replace(/-part-\d+$/, "");
    const parts = cleanPage.split("-");

    const program = parts[2];
    const group = parts[3];

    const subjectKey = parts.slice(4, -2).join("-");
    const courseId = parts.slice(-2).join("-");

    renderExamDetails(
      program,
      group,
      subjectKey,
      courseId,
      partIndex
    );
  }

  // STUDY MATERIALS: PDF / PRACTICE
  else if (
    page === "materials-pdf" ||
    page === "materials-practice"
  ) {
    renderMaterialLevels(
      page.replace("materials-", "")
    );
  }

  // MATERIALS: LEVEL
  else if (page.startsWith("materials-level-")) {
    const parts = page.split("-");

    renderMaterialGroups(
      parts[2],
      parts[3]
    );
  }

  // MATERIALS: GROUP
  else if (page.startsWith("materials-group-")) {
    const parts = page.split("-");

    renderMaterialSubjects(
      parts[2],
      parts[3],
      parts[4]
    );
  }

  // MATERIALS: PAPER SELECTION
  else if (page.startsWith("materials-parts-")) {
    const parts = page.split("-");

    renderMaterialParts(
      parts[2],
      parts[3],
      parts[4],
      parts.slice(5).join("-")
    );
  }

  // MATERIALS: SUBJECT -> CHAPTERS
  else if (page.startsWith("materials-subject-")) {
    const selected = page.match(/-part-(\d+)$/);
    const partIndex = selected
      ? Number(selected[1])
      : null;

    const cleanPage = page.replace(/-part-\d+$/, "");
    const parts = cleanPage.split("-");

    renderMaterialChapters(
      parts[2],
      parts[3],
      parts[4],
      parts.slice(5).join("-"),
      partIndex
    );
  }

  // MATERIALS: CHAPTER CONTENT
  else if (page.startsWith("materials-content-")) {
    const selected = page.match(/-part-(\d+)$/);
    const partIndex = selected
      ? Number(selected[1])
      : null;

    const cleanPage = page.replace(/-part-\d+$/, "");
    const parts = cleanPage.split("-");

    renderMaterialContent(
      parts[2],
      parts[3],
      parts[4],
      parts.slice(5, -2).join("-"),
      parts.slice(-2).join("-"),
      partIndex
    );
  }

  // PRACTICE: CQ / MCQ CONTENT
  else if (page.startsWith("materials-practice-content-")) {
    const selected = page.match(/-part-(\d+)$/);
    const partIndex = selected
      ? Number(selected[1])
      : null;

    const cleanPage = page.replace(/-part-\d+$/, "");
    const parts = cleanPage.split("-");

    renderPracticeContent(
      parts[3],
      parts[4],
      parts.slice(5, -3).join("-"),
      parts.slice(-3, -1).join("-"),
      parts[parts.length - 1],
      partIndex
    );
  }

  // FREE COURSES (SSC/HSC > Subject > Chapter > Video)
  else if (page === "free-courses" || page.startsWith("free-")) {
    if (window.CMAFree && typeof window.CMAFree.render === "function") {
      window.CMAFree.render(
        page,
        function () {
          return navigationRevision === cmaNavigationRevision;
        }
      );
    } else {
      console.error("Free courses module not found. Check js/free-courses.js loading.");
      showNotFound();
    }
  }

  // ACADEMIC PREPARATION: CLASS 6-10 (Info form > Subject > Chapter > MCQ posts)
  else if (page.startsWith("class-")) {
    if (window.CMAClassPrep && typeof window.CMAClassPrep.render === "function") {
      window.CMAClassPrep.render(
        page,
        function () {
          return navigationRevision === cmaNavigationRevision;
        }
      );
    } else {
      console.error("Class prep module not found. Check js/class-prep.js loading.");
      showNotFound();
    }
  }

  // ADMISSION (Info form > Group > Class / Practice Sheet / MCQ Practice)
  else if (page.startsWith("adm-")) {
    if (window.CMAAdmission && typeof window.CMAAdmission.render === "function") {
      window.CMAAdmission.render(
        page,
        function () {
          return navigationRevision === cmaNavigationRevision;
        }
      );
    } else {
      console.error("Admission module not found. Check js/admission.js loading.");
      showNotFound();
    }
  }

  // GUIDE (book button): posts > sub-posts > PDF
  else if (page === "guide" || page.startsWith("guide-")) {
    const ok = window.CMAGuide &&
      window.CMAGuide.render(page, function () {
        return navigationRevision === cmaNavigationRevision;
      });
    if (!ok) showNotFound();
  }

  // RANKING (js/ranking.js): homepage bottom nav Ranking button.
  // ranking.js push.js theke dynamic load hoy (index.html 13MB howay
  // static script bosano jay na), tai router cholar shomoy
  // CMARanking nao thakte pare — ele render koro, na ele 404 na
  // dekhiye ektu opekkha koro (thanda load-e race hoto: direct
  // ?page=ranking khulle 404 ashto, kintu home theke chaple cholto).
  else if (page === "ranking") {
    let rankTries = 0;
    const rankTimer = setInterval(function () {
      if (navigationRevision !== cmaNavigationRevision) { clearInterval(rankTimer); return; }
      rankTries++;
      if (window.CMARanking) {
        clearInterval(rankTimer);
        const ok = window.CMARanking.render(page, function () {
          return navigationRevision === cmaNavigationRevision;
        });
        if (!ok) showNotFound();
      } else if (rankTries >= 40) {
        clearInterval(rankTimer);
        showNotFound();
      }
    }, 150);
  }

  // Developer page: ranking-er motoi — developer.js dynamic
  // load hoy bole cholar shomoy nao thakte pare; ele render
  // koro, na ele 404 na dekhiye ektu opekkha koro.
  else if (page === "developer") {
    let devTries = 0;
    const devTimer = setInterval(function () {
      if (navigationRevision !== cmaNavigationRevision) { clearInterval(devTimer); return; }
      devTries++;
      if (window.CMADeveloper) {
        clearInterval(devTimer);
        const ok = window.CMADeveloper.render(page, function () {
          return navigationRevision === cmaNavigationRevision;
        });
        if (!ok) showNotFound();
      } else if (devTries >= 40) {
        clearInterval(devTimer);
        showNotFound();
      }
    }, 150);
  }

  // Founder page: developer-er motoi — founder.js dynamic
  // load hoy bole cholar shomoy nao thakte pare; ele render
  // koro, na ele 404 na dekhiye ektu opekkha koro.
  else if (page === "founder") {
    let fdTries = 0;
    const fdTimer = setInterval(function () {
      if (navigationRevision !== cmaNavigationRevision) { clearInterval(fdTimer); return; }
      fdTries++;
      if (window.CMAFounder) {
        clearInterval(fdTimer);
        const ok = window.CMAFounder.render(page, function () {
          return navigationRevision === cmaNavigationRevision;
        });
        if (!ok) showNotFound();
      } else if (fdTries >= 40) {
        clearInterval(fdTimer);
        showNotFound();
      }
    }, 150);
  }

  // Language page: founder-er motoi — language.js dynamic
  // load hoy bole cholar shomoy nao thakte pare; ele render
  // koro, na ele 404 na dekhiye ektu opekkha koro.
  else if (page === "language") {
    let lgTries = 0;
    const lgTimer = setInterval(function () {
      if (navigationRevision !== cmaNavigationRevision) { clearInterval(lgTimer); return; }
      lgTries++;
      if (window.CMALanguage) {
        clearInterval(lgTimer);
        const ok = window.CMALanguage.render(page, function () {
          return navigationRevision === cmaNavigationRevision;
        });
        if (!ok) showNotFound();
      } else if (lgTries >= 40) {
        clearInterval(lgTimer);
        showNotFound();
      }
    }, 150);
  }


  // PAGE NOT FOUND
  else {
    showNotFound();
  }

  window.scrollTo(0, 0);
}


// ==================================================
// URL ROUTING
// ==================================================

  // Class exam post memory-te na thakle Supabase theke ekbar
  // ene window.onlineExamPosts-e boshay (class-prep.js-er
  // loadAdminClassPosts-er motoi mapping). Deep link / refresh-e
  // exam kholar jonno; na pele kichu kore na (404-i thakbe).
  function ensureClassPost(postId) {
    try {
      if (Array.isArray(window.onlineExamPosts) && window.onlineExamPosts.some(function (p) { return String(p.id) === String(postId); })) return Promise.resolve();
    } catch (e) { return Promise.resolve(); }
    var num = String(postId).replace("cma-class-", "");
    var client = window.cmaSupabase;
    if (!client || !/^\d+$/.test(num)) return Promise.resolve();
    return client.from("class_prep_mcq_posts").select("*").eq("id", Number(num)).eq("is_active", true).limit(1)
      .then(function (res) {
        var row = res && res.data && res.data[0];
        if (!row) return;
        var program = row.program || ("class-" + (row.class_no || "6"));
        var post = {
          id: postId, program: program, group: row.group_key || null, subject: row.subject,
          part: null, chapter: String(row.chapter == null ? "" : row.chapter),
          chapterName: row.chapter_name || "", title: row.title || "Online Examination",
          caption: row.caption || "", duration: Number(row.duration || 20),
          mcqCount: Array.isArray(row.questions) ? row.questions.length : 0,
          questions: Array.isArray(row.questions) ? row.questions : [],
          image: row.image_url || undefined
        };
        post.backPage = "class-chapter-" + String(program).replace("class-", "") + "-" + post.subject + "-" + encodeURIComponent(post.chapter);
        if (!Array.isArray(window.onlineExamPosts)) window.onlineExamPosts = [];
        window.onlineExamPosts.push(post);
      })
      .catch(function () {});
  }

function renderRoute() {
  const params = new URLSearchParams(
    window.location.search
  );

  const page = params.get("page");

  if (page) {
    openPage(page);
  } else {
    // চলমান পুরোনো async navigation বাতিল
    cmaNavigationRevision++;

    updatePageHeaders(null);

    const homePageElement = document.getElementById("homePage");
    const innerPageElement = document.getElementById("innerPage");

    if (typeof clearContent === "function") {
      clearContent();
    }

    if (innerPageElement) {
      innerPageElement.classList.remove("active");
    }

    if (homePageElement) {
      homePageElement.style.display = "block";
    }

    // Home-e fira: back hole bam theke slide-in; prothom load-e na.
    try { cmaNavIndex = (history.state && history.state.cmaIdx) || 0; } catch (e) {}
    cmaHideSkeleton();
    if (cmaHasNavigated) {
      const homeDir = cmaNavDirection;
      cmaNavDirection = "fwd";
      cmaAnimatePage(homePageElement, homeDir);
    }
    cmaHasNavigated = true;

    document.title =
      "Change Maker Academy | Learn. Grow. Lead.";
  }
}


// ==================================================
// HISTORY GUARD: duplicate entry bondho + ek click-e back
// ==================================================
// - Same URL e abar push hole notun entry banabe na (replace korbe),
//   tai back e ek-i page-e bar bar atke thakbe na.
// - Proti entry te cmaIdx rakhe, jate bujhi app-er bhitore back jaoa jay ki na.
(function () {
  if (window.__cmaHistoryGuard) return;
  window.__cmaHistoryGuard = true;

  var origPush = history.pushState;
  var origReplace = history.replaceState;

  function curIdx() {
    return (history.state && history.state.cmaIdx) || 0;
  }

  function sameUrl(url) {
    if (url === undefined || url === null) return true;
    try {
      var a = new URL(url, location.href);
      return a.href === location.href;
    } catch (e) { return false; }
  }

  history.pushState = function (state, title, url) {
    if (sameUrl(url)) {
      return origReplace.call(history, Object.assign({}, state || {}, { cmaIdx: curIdx() }), title, url);
    }
    return origPush.call(history, Object.assign({}, state || {}, { cmaIdx: curIdx() + 1 }), title, url);
  };

  history.replaceState = function (state, title, url) {
    return origReplace.call(history, Object.assign({}, state || {}, { cmaIdx: curIdx() }), title, url);
  };

  try { origReplace.call(history, Object.assign({}, history.state || {}, { cmaIdx: curIdx() }), ""); } catch (e) {}

  // App-er bhitore ager page ache ki?
  window.cmaCanGoBackInApp = function () { return curIdx() > 0; };

  // Ek click-e back: ager page thakle history.back(), na hole fallback URL e jao
  window.cmaGoBack = function (fallback) {
    cmaNavDirection = "back";
    if (window.cmaCanGoBackInApp()) {
      history.back();
      return;
    }
    var target = fallback || "?";
    history.replaceState({}, "", target.split("#")[0] || "?");
    renderRoute();
    var h = target.indexOf("#") > -1 ? target.slice(target.indexOf("#")) : "";
    if (h.length > 1) {
      setTimeout(function () {
        var el = document.getElementById(h.slice(1));
        if (el) el.scrollIntoView();
      }, 60);
    }
  };
})();


// ==================================================
// BROWSER BACK / FORWARD
// ==================================================

window.addEventListener("popstate", function() {
  // Back gele cmaIdx kome, forward gele bare — shei hishebe slide direction.
  let idx = 0;
  try { idx = (history.state && history.state.cmaIdx) || 0; } catch (e) {}
  cmaNavDirection = idx < cmaNavIndex ? "back" : "fwd";
  cmaNavIndex = idx;
  renderRoute();
});


// ==================================================
// INTERNAL NAVIGATION
// ==================================================

document.addEventListener("click", event => {
  const clickedElement = event.target;

  if (!clickedElement || typeof clickedElement.closest !== "function") {
    return;
  }

  const link = clickedElement.closest("a");

  if (!link) return;

  const href = link.getAttribute("href");

  if (!href) return;

  // Back links (← Back / পেছনে যাও / tv-back): ek click-e ager page e
  const isBackLink =
    link.id === "backLink" ||
    link.classList.contains("tv-back") ||
    link.classList.contains("back-home") ||
    link.classList.contains("cma-btn-ghost") && href.charAt(0) === "?";

  if (isBackLink && href !== "?" && href.charAt(0) === "?" && !link.target) {
    event.preventDefault();
    event.stopImmediatePropagation();
    window.cmaGoBack(href);
    return;
  }

  // Home links: "?" ba "?#section" — full reload na kore router diye
  if (href === "?" || href.startsWith("?#")) {
    event.preventDefault();
    cmaNavDirection = "back";
    history.pushState({}, "", href.split("#")[0] || "?");
    renderRoute();

    const hash = href.indexOf("#") > -1 ? href.slice(href.indexOf("#") + 1) : "";
    if (hash) {
      setTimeout(function () {
        const t = document.getElementById(hash);
        if (t) t.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      window.scrollTo(0, 0);
    }
    return;
  }

  // Internal page navigation
  if (href.startsWith("?page=")) {
    event.preventDefault();

    if (window.location.search !== href) {
      history.pushState({}, "", href);
    }

    renderRoute();
    return;
  }

  // Homepage section links from inner pages
  if (
    href.startsWith("#") &&
    document.getElementById("innerPage")?.classList.contains("active")
  ) {
    const targetId = href.slice(1);

    event.preventDefault();
    cmaNavDirection = "back";

    // চলমান Community navigation বাতিল
    cmaNavigationRevision++;

    if (typeof clearContent === "function") {
      clearContent();
    }

    updatePageHeaders(null);

    const innerPageElement = document.getElementById("innerPage");
    const homePageElement = document.getElementById("homePage");

    if (innerPageElement) {
      innerPageElement.classList.remove("active");
    }

    if (homePageElement) {
      homePageElement.style.display = "block";
    }

    // Home-e fira: bam theke slide-in, skeleton off.
    cmaHideSkeleton();
    if (cmaHasNavigated) cmaAnimatePage(homePageElement, "back");
    cmaHasNavigated = true;

    history.pushState({}, "", href);

    const target = document.getElementById(targetId);

    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }

    return;
  }

  // Homepage section links
  if (
    href.length > 1 &&
    href.startsWith("#") &&
    !document.getElementById("innerPage")?.classList.contains("active")
  ) {
    const target = document.querySelector(href);

    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    }
  }
});


// ==================================================
// START
// ==================================================

renderRoute();
