// ==================================================
// CHANGE MAKER ACADEMY — FREE COURSES (student side)
// Home: 3 cards (SSC / HSC / Exam Preparation)
// SSC|HSC -> Subjects -> Chapters -> Chapter page (lessons) -> Watch page
// Watch page shows "Video is coming soon" until admin adds a video.
// Supabase tables: free_subjects, free_chapters, free_videos, free_comments
// ==================================================
(function () {
  "use strict";

  const sb = () => window.cmaSupabase;
  const $ = id => document.getElementById(id);
  const bn = n => Number(n).toLocaleString("bn-BD");

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function safeUrl(u) { u = String(u || "").trim(); return /^https?:\/\//i.test(u) ? u : ""; }
  const PLAY_SVG = '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 001.5.86l11-6.5a1 1 0 000-1.72l-11-6.5A1 1 0 008 5.5z"/></svg>';
  const CLOCK_SVG = '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const PERSON_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>';
  const CAP_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5L2 9z"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v5"/></svg>';
  const CHECK_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
  const GIFT_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>';

  // ---------- styles ----------
  const css = document.createElement("style");
  css.id = "cma-free-courses-css";
  css.textContent = `
  .fc-grid{display:grid;gap:26px;grid-template-columns:1fr}
  @media(min-width:800px){.fc-grid{grid-template-columns:repeat(2,1fr)}}
  @media(min-width:1200px){.fc-grid{grid-template-columns:repeat(3,1fr)}}
  .fc-card{position:relative;display:block;text-decoration:none;color:#141a2c;background:#fdfdff;border:0;border-radius:10px;overflow:hidden;box-shadow:0 14px 34px -14px rgba(64,56,140,.30),0 2px 6px rgba(64,56,140,.06);transition:transform .2s,box-shadow .2s}
  .fc-card:active{transform:scale(.985)}
  .fc-card:hover{transform:translateY(-3px);box-shadow:0 20px 40px -14px rgba(64,56,140,.4),0 2px 6px rgba(64,56,140,.06)}
  .fc-thumb{position:relative;aspect-ratio:16/9;margin:1px 1px 0;border-radius:9px 9px 0 0;overflow:hidden;display:grid;place-items:center;container-type:inline-size;background:#14186b}
  .fc-thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;z-index:2}
  .fc-thumb.c1{color:#8fb0ff;background:linear-gradient(150deg,#2b3fc4 0,#18207f 45%,#0b0f45 100%)}
  .fc-thumb.c2{color:#8dffd6;background:linear-gradient(150deg,#12a577 0,#086a50 45%,#032a21 100%)}
  .fc-thumb.c3{color:#ffb0bd;background:linear-gradient(150deg,#d03a58 0,#80193a 45%,#32081f 100%)}
  .fc-art{position:absolute;inset:0;z-index:0;pointer-events:none}
  .fc-art svg{display:block;width:100%;height:100%}
  .fc-ph{position:relative;z-index:1;width:100%;box-sizing:border-box;padding:0 8%;display:flex;flex-direction:column;align-items:center;gap:3cqw;text-align:center}
  .fc-ph-title{color:#fff;font-size:clamp(26px,11cqw,58px);font-weight:900;line-height:1.2;text-shadow:0 2px 0 rgba(0,0,0,.18),0 8px 22px rgba(0,0,0,.35)}
  .fc-ph-title.long{font-size:clamp(22px,8cqw,42px)}
  .c2 .fc-ph-title{color:#ffa21c}
  .c3 .fc-ph-title{color:#ffd166}
  .fc-ph-tag{display:inline-flex;align-items:center;gap:6px;padding:4px 13px 4px 8px;border-radius:99px;background:#fff;color:#161c30;font-size:clamp(11px,3.3cqw,15px);font-weight:800;letter-spacing:.2px;box-shadow:0 6px 14px -8px rgba(0,0,0,.5)}
  .fc-ph-tag svg{width:1.4em;height:1.4em;flex:none}
  .fc-play{position:absolute;inset:0;display:grid;place-items:center;z-index:3}
  .fc-play span{width:64px;height:44px;border-radius:12px;display:grid;place-items:center;color:#fff;background:#e5333f;box-shadow:0 6px 16px -6px rgba(0,0,0,.5)}
  .fc-body{position:relative;display:flex;align-items:center;justify-content:center;min-height:72px;padding:12px 44px 14px;text-align:center}
  .fc-body h3{margin:0;font-size:18px;font-weight:800;line-height:1.35}
  .fc-body p{margin:4px 0 0;color:#6b7482;font-size:14px}
  .fc-dot{position:absolute;right:20px;top:50%;margin-top:-3px;width:7px;height:7px;border-radius:50%;background:#efd3f3}
  .fc-intro{text-align:center;color:#6b7482;font-size:16px;line-height:1.7;margin:0 auto 20px;max-width:560px}
  .fc-msg{padding:34px 18px;margin:8px 0;text-align:center;color:#6b7482;font-weight:700;background:#fff;border:1px dashed #f1b0b6;border-radius:22px}
  .fc-hero{aspect-ratio:16/9;border-radius:24px;overflow:hidden;position:relative;display:grid;place-items:center;box-shadow:0 18px 40px -22px rgba(0,0,0,.5);background:linear-gradient(135deg,#7b1a30,#ec5560)}
  .fc-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .fc-page{display:grid;gap:18px}
  .fc-player{position:relative;aspect-ratio:16/9;border-radius:0;overflow:hidden;background:#000;box-shadow:0 18px 40px -22px rgba(0,0,0,.6)}
  .fc-player iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
  .fc-soon{display:grid;place-items:center;align-content:center;gap:10px;text-align:center;color:#fff;background:radial-gradient(70% 70% at 100% 0%,rgba(255,255,255,.2),transparent 60%),linear-gradient(135deg,#1a2238,#7b1a30)}
  .fc-soon b{font-size:22px}.fc-soon small{opacity:.8;font-size:14px}
  .fc-title-row{display:flex;align-items:flex-start;gap:12px}
  .fc-title-row .fc-title{flex:1;min-width:0}
  .fc-gift-host{flex:none;display:flex;align-items:center;padding-top:4px}
  .fc-gift-host:empty{display:none}
  .fc-gift-host .cma-video-gift-wrap{margin:0}
  .fc-gift-host .cma-video-gift{white-space:nowrap}
  .fc-gift-locked{display:inline-flex;align-items:center;gap:6px;background:linear-gradient(135deg,#F6C453,#E8A100);color:#5B3A00;border-radius:999px;padding:9px 14px;font-size:13px;font-weight:800;opacity:.55;box-shadow:0 10px 22px -10px rgba(232,161,0,.8)}
  .fc-gift-locked svg{width:18px;height:18px;flex:none}
  .fc-title{margin:4px 0 0;font-size:24px;font-weight:800;color:#1a2238}
  .fc-box{background:#fff;border:1px solid #f3dcdf;border-radius:22px;padding:16px 18px}
  .fc-teacher{display:flex;align-items:center;gap:14px;border-radius:16px;box-shadow:0 14px 30px -20px rgba(64,56,140,.35)}
  .fc-teacher img,.fc-ava{width:56px;height:56px;border-radius:50%;object-fit:cover;background:linear-gradient(135deg,#ec5560,#c92a44);color:#fff;display:grid;place-items:center;font-weight:800;font-size:22px;flex:0 0 auto;box-shadow:0 0 0 3px #e9e5ff}
  .fc-teacher b{display:flex;align-items:center;gap:8px;font-size:18px}
  .fc-teacher b svg{width:20px;height:20px;flex:none;color:#C92A44}
  .fc-teacher small{display:flex;align-items:center;gap:8px;color:#6b7482}
  .fc-teacher small svg{width:18px;height:18px;flex:none}
  .fc-h{margin:6px 0 0;font-size:20px;font-weight:800;color:#1a2238}
  .fc-h small{font-weight:600;color:#6b7482;font-size:14px;margin-left:6px}
  .fc-chapter-h{display:flex;align-items:center;gap:10px}
  .fc-chapter-dot{width:14px;height:14px;border-radius:50%;background:#C92A44;flex:none}
  .fc-sheet{display:inline-flex;align-items:center;gap:10px;padding:12px 18px;border-radius:16px;background:#fff0f1;color:#c92a44;font-weight:800;text-decoration:none;margin:6px 8px 0 0}
  .fc-list{display:grid;gap:12px}
  .fc-item{display:flex;gap:12px;align-items:center;padding:10px;border-radius:18px;background:#fff;border:1px solid #f3dcdf;text-decoration:none;color:#1a2238;box-shadow:0 10px 24px -18px rgba(40,30,50,.3)}
  .fc-item.on{background:#fff;border-color:#f6d9de;box-shadow:inset 4px 0 0 #C92A44,0 10px 24px -16px rgba(201,42,68,.35)}
  .fc-item .t{position:relative;flex:0 0 112px;aspect-ratio:16/9;border-radius:0;overflow:hidden;background:linear-gradient(135deg,#243b63,#6d8bb0);display:grid;place-items:center;color:#fff}
  .fc-item .t img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .fc-item .t i{position:relative;width:44px;height:44px;border-radius:50%;background:#C92A44;display:grid;place-items:center;font-style:normal;box-shadow:0 6px 14px -6px rgba(201,42,68,.7)}
  .fc-item .t .fc-num{position:absolute;left:6px;bottom:6px;z-index:2;padding:2px 7px;border-radius:7px;background:rgba(0,0,0,.65);color:#fff;font-size:11px;font-weight:800}
  .fc-item b{font-size:15px;line-height:1.35;display:block;color:#C92A44}
  .fc-item small{display:flex;align-items:center;gap:6px;color:#8a92a0}
  .fc-item small svg{width:14px;height:14px;flex:none}
  .fc-item .fc-check{width:30px;height:30px;border-radius:50%;background:#C92A44;display:grid;place-items:center;flex:none;margin-left:auto}
  .fc-cm textarea{width:100%;box-sizing:border-box;min-height:84px;padding:12px 14px;border:1px solid #ecd2d6;border-radius:16px;font:inherit;resize:vertical}
  .fc-cm button.post{margin-top:10px;padding:11px 24px;border:0;border-radius:14px;background:linear-gradient(135deg,#ec5560,#c92a44);color:#fff;font:inherit;font-weight:800}
  .fc-cm button.post[disabled]{opacity:.6}
  .fc-c{display:block;background:#fff;border:1px solid #f0e3e1;border-radius:14px;box-shadow:0 10px 24px -16px rgba(40,30,50,.3);padding:14px;margin:0 0 12px}
  .fc-c-head{display:flex;align-items:center;gap:10px}
  .fc-c .ava{width:34px;height:34px;border-radius:50%;object-fit:cover;background:linear-gradient(135deg,#ec5560,#c92a44);color:#fff;display:grid;place-items:center;font-weight:800;font-size:15px;flex:0 0 auto}
  .fc-c b{font-size:15px}.fc-c small{color:#8a92a0;font-size:12px;margin-left:auto;flex:0 0 auto}
  .fc-c p{margin:10px 0 0;white-space:pre-wrap;word-break:break-word;line-height:1.6}
  .fc-c-actions{display:flex;justify-content:flex-end;border-top:1px solid #f3e4e6;margin-top:12px;padding-top:10px}
  .fc-c .del{border:0;background:none;color:#c92a44;font-weight:700;padding:0;cursor:pointer}

  /* Section choices, information form and video cards */
  .fc-program-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;max-width:900px;margin:8px auto 22px}
  .fc-program{min-height:90px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;padding:14px 10px;border:1px solid #f0d9dc;border-radius:20px;background:#fff;color:#1a2238;text-decoration:none;box-shadow:0 12px 28px -22px rgba(40,30,50,.35);transition:transform .18s,box-shadow .18s}
  .fc-program:active{transform:scale(.97)}
  .fc-program strong{font-size:22px;line-height:1.2;color:#c92a44}
  .fc-program span{font-size:13px;font-weight:800;color:#697386;text-align:center}
  .fc-program.exam strong{font-size:16px}
  .fc-enroll-wrap{max-width:660px;margin:0 auto 28px}
  .fc-enroll-card{background:#fff;border:1px solid #e9e9ef;border-radius:28px;padding:clamp(20px,4vw,38px);box-shadow:0 20px 55px -35px rgba(28,34,54,.35)}
  .fc-enroll-card h2{font-size:clamp(24px,4vw,30px);line-height:1.2;margin:0 0 8px;color:#171e30}
  .fc-enroll-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
  .fc-enroll-head h2{margin:0}
  .fc-course-price{color:#16a34a;font-size:20px;font-weight:900;white-space:nowrap}
  html[data-theme="dark"] .fc-course-price{color:#fff}
  .fc-enroll-card>p{font-size:15px;color:#747d8a;line-height:1.6;margin:0}
  .fc-enroll-rule{height:1px;background:#eceef2;margin:22px 0}
  .fc-enroll-form{display:grid;gap:15px}
  .fc-field{display:grid;gap:7px}
  .fc-field label{font-size:15px;font-weight:700;color:#606b7b}
  .fc-field input{width:100%;box-sizing:border-box;min-height:54px;padding:12px 16px;border:1px solid #d9dce3;border-radius:15px;background:#fff;color:#20283a;font:inherit;font-size:15px;outline:none;transition:border-color .18s,box-shadow .18s}
  .fc-field input:focus{border-color:#d84355;box-shadow:0 0 0 3px rgba(216,67,85,.10)}
  .fc-enroll-privacy{margin:0;color:#7b8493;font-size:12px;line-height:1.6}
  .fc-consent{display:flex;align-items:flex-start;gap:11px;padding:14px;border:1px solid #e0e3e9;border-radius:16px;background:#f8f9fb;color:#414b5b;font-size:14px;line-height:1.7}
  .fc-consent input{width:19px;height:19px;flex:0 0 auto;margin:3px 0 0;accent-color:#cf344b}
  .fc-enroll-actions{display:flex;justify-content:flex-end;gap:12px;margin-top:6px}
  .fc-enroll-actions button,.fc-enroll-actions a{min-height:48px;display:inline-flex;align-items:center;justify-content:center;padding:0 22px;border-radius:14px;font:inherit;font-weight:800;text-decoration:none;cursor:pointer}
  .fc-enroll-cancel{border:1px solid #d9dce3;background:#fff;color:#475164}
  .fc-enroll-submit{border:0;background:linear-gradient(135deg,#e74755,#c92a44);color:#fff;box-shadow:0 12px 25px -16px rgba(201,42,68,.7)}
  .fc-enroll-submit:disabled{opacity:.6;cursor:wait}
  .fc-enroll-status{min-height:18px;color:#bd2d43;font-size:13px;font-weight:700}
  .fc-enroll-whatsapp{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;min-height:54px;padding:12px 18px;border-radius:16px;background:#25d366;color:#fff;text-decoration:none;font-size:16px;font-weight:800;box-shadow:0 12px 25px -16px rgba(37,211,102,.6)}
  .fc-enroll-whatsapp svg{width:22px;height:22px;flex:0 0 auto}
  .fc-enroll-whatsapp:active{transform:scale(.98)}
  .fc-video-cards{display:grid;gap:22px}
  .fc-video-card{overflow:hidden;border:1px solid #e7e7ee;border-radius:24px;background:#fff;box-shadow:0 16px 36px -26px rgba(29,37,55,.42)}
  .fc-video-poster-link{display:block;text-decoration:none}
  .fc-video-card .fc-thumb{border-radius:0;aspect-ratio:16/9}
  .fc-video-card .fc-body{display:block;padding:18px 20px 20px;text-align:left}
  .fc-video-card .fc-body h3{font-size:21px;margin:0 0 10px}
  .fc-video-meta{display:flex;align-items:center;gap:9px;color:#697386;font-size:14px;margin:8px 0 14px}
  .fc-video-meta .fc-ava{width:30px;height:30px;font-size:13px}
  .fc-video-resources{margin:8px 0 14px}
  .fc-video-resources a{display:inline-flex;padding:8px 12px;border-radius:11px;background:#eef4ff;color:#2853a6;text-decoration:none;font-weight:800;font-size:13px}
  .fc-watch-button{display:flex;align-items:center;justify-content:center;gap:10px;min-height:54px;padding:10px 18px;border-radius:16px;background:linear-gradient(110deg,#1763ed,#503bf0);color:#fff;text-decoration:none;font-size:17px;font-weight:900;box-shadow:0 12px 25px -17px rgba(37,82,230,.8)}
  .fc-coming-label{display:inline-flex;padding:6px 10px;border-radius:99px;background:#fff0f1;color:#bd2d43;font-size:12px;font-weight:900;margin:0 0 12px}
  .fc-empty-player{min-height:160px}
  @media(max-width:620px){
    .fc-program-grid{gap:8px;grid-template-columns:repeat(3,minmax(0,1fr))}
    .fc-program{min-height:78px;padding:10px 5px;border-radius:16px}
    .fc-program strong{font-size:18px}
    .fc-program span{font-size:11px;line-height:1.35}
    .fc-program.exam strong{font-size:13px}
    .fc-enroll-card{border-radius:22px;padding:21px 17px}
    .fc-enroll-actions{display:grid;grid-template-columns:1fr 1fr}
    .fc-enroll-actions button,.fc-enroll-actions a{padding:0 12px}
    .fc-video-card{border-radius:18px}
    .fc-video-card .fc-body{padding:15px}
    .fc-video-card .fc-body h3{font-size:18px}
    .fc-watch-button{font-size:15px}
  }
  `;
  document.head.appendChild(css);

  // ---------- SSC / HSC batch page: animated + cinematic look ----------
  const cineCss = document.createElement("style");
  cineCss.textContent = `
  @keyframes fvSlideL{from{opacity:0;transform:translateX(-22px)}to{opacity:1;transform:none}}
  @keyframes fvTitle{0%{opacity:0;transform:translateY(16px) scale(1.04);letter-spacing:5px;filter:blur(9px)}100%{opacity:1;transform:none;letter-spacing:-.2px;filter:blur(0)}}
  @keyframes fvLine{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  @keyframes fvShimmerBar{0%{background-position:0 0}100%{background-position:200% 0}}
  @keyframes fvFadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  @keyframes fvGlow{0%,100%{transform:translate(0,0) scale(1);opacity:.55}50%{transform:translate(-26px,14px) scale(1.18);opacity:.85}}
  @keyframes fvRise{from{opacity:0;transform:translateY(38px) scale(.93);filter:blur(5px)}to{opacity:1;transform:none;filter:blur(0)}}
  @keyframes fvKen{from{transform:scale(1)}to{transform:scale(1.13)}}
  @keyframes fvShine{0%{left:-60%}30%,100%{left:140%}}
  @keyframes fvRing{0%{transform:scale(1);opacity:.85}100%{transform:scale(1.9);opacity:0}}
  @keyframes fvBadge{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}

  /* header */
  #innerPage.fv-cine .back-home{animation:fvSlideL .6s cubic-bezier(.2,.8,.2,1) both}
  #innerPage.fv-cine .page-intro{position:relative}
  #innerPage.fv-cine .page-intro::before{content:"";position:absolute;right:-10px;top:-34px;width:190px;height:190px;border-radius:50%;pointer-events:none;
    background:radial-gradient(circle,rgba(239,74,82,.28) 0,rgba(255,196,107,.16) 45%,rgba(255,255,255,0) 70%);filter:blur(10px);animation:fvGlow 7s ease-in-out infinite}
  #innerPage.fv-cine .page-intro>*{position:relative;z-index:1}
  #innerPage.fv-cine #pageTitle{animation:fvTitle 1s cubic-bezier(.2,.7,.2,1) .12s both}
  #innerPage.fv-cine #pageTitle::after{width:74px;transform-origin:left center;background-size:200% 100%;
    animation:fvLine .9s cubic-bezier(.2,.8,.2,1) .55s both,fvShimmerBar 2.8s linear 1.5s infinite}
  #innerPage.fv-cine #pageDescription{animation:fvFadeUp .7s ease .45s both}

  /* cards */
  .cma-fv-grid .cma-fv-card.fv-pre{opacity:0;transform:translateY(38px) scale(.93)}
  .cma-fv-grid .cma-fv-card.fv-in{animation:fvRise .8s cubic-bezier(.2,.8,.2,1) var(--d,0s) backwards}
  .cma-fv-grid .cma-fv-card{will-change:transform;transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s}
  .cma-fv-grid .cma-fv-card:hover{transform:translateY(-5px);box-shadow:0 26px 40px -22px rgba(214,48,68,.7)}
  .cma-fv-grid .cma-fv-card:active{transform:scale(.97)}
  .cma-fv-grid .cma-fv-thumb::after{background:radial-gradient(ellipse at center,rgba(0,0,0,0) 52%,rgba(0,0,0,.42) 100%),linear-gradient(180deg,rgba(0,0,0,.22) 0,rgba(0,0,0,0) 35%,rgba(0,0,0,.34) 100%)}
  .cma-fv-grid .cma-fv-card:nth-child(odd) .cma-fv-thumb img{transform-origin:28% 40%}
  .cma-fv-grid .cma-fv-card:nth-child(even) .cma-fv-thumb img{transform-origin:72% 60%}
  .cma-fv-grid .cma-fv-card .cma-fv-thumb img{transition:transform .6s ease}
  .cma-fv-grid .cma-fv-card:hover .cma-fv-thumb img{transform:scale(1.16)}
  .cma-fv-grid .cma-fv-card.fv-in .cma-fv-badge{animation:fvBadge .6s cubic-bezier(.2,.8,.2,1) calc(var(--d,0s) + .35s) backwards}
  .cma-fv-grid .cma-fv-meta{transition:transform .3s ease}
  .cma-fv-grid .cma-fv-card:hover .cma-fv-meta{transform:translateX(5px)}
  .cma-fv-grid .cma-fv-play{transition:transform .3s ease,background .3s}
  .cma-fv-grid .cma-fv-card:hover .cma-fv-play{transform:scale(1.14);background:rgba(239,68,88,.55)}

  /* continuous effects: only for cards currently on screen (smooth on low-end phones) */
  .cma-fv-grid .cma-fv-card.fv-vis .cma-fv-thumb img{animation:fvKen 9s ease-in-out infinite alternate}
  .cma-fv-grid .cma-fv-card.fv-vis .cma-fv-thumb::before{content:"";position:absolute;top:0;bottom:0;left:-60%;width:38%;z-index:1;pointer-events:none;
    background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.38),rgba(255,255,255,0));transform:skewX(-20deg);
    animation:fvShine 5.5s ease-in-out infinite;animation-delay:calc(var(--d,0s) + 1.2s)}
  .cma-fv-grid .cma-fv-card.fv-vis .cma-fv-play::before{content:"";position:absolute;inset:-2px;border-radius:50%;border:1.5px solid rgba(255,255,255,.85);
    pointer-events:none;animation:fvRing 2.4s ease-out infinite}

  /* one card per row */
  .cma-fv-grid{grid-template-columns:minmax(0,1fr)!important;gap:16px!important}
  .cma-fv-grid .cma-fv-card{padding:6px!important}
  .cma-fv-grid .cma-fv-badge{left:8px!important;top:8px!important;padding:3px 10px!important;font-size:11px!important}
  .cma-fv-grid .cma-fv-play{width:48px!important;height:48px!important;margin:-24px 0 0 -24px!important}
  .cma-fv-grid .cma-fv-play svg{width:22px!important;height:22px!important}
  .cma-fv-grid .cma-fv-title{font-size:16px!important;padding:11px 6px 2px!important;min-height:0!important}
  .cma-fv-grid .cma-fv-meta{font-size:12.5px!important;padding:6px 6px 8px!important;margin-top:0!important}

  @media(prefers-reduced-motion:reduce){
    #innerPage.fv-cine *,.cma-fv-grid .cma-fv-card,.cma-fv-grid .cma-fv-card *{animation:none!important;transition:none!important}
    .cma-fv-grid .cma-fv-card.fv-pre{opacity:1;transform:none}
  }
  `;
  document.head.appendChild(cineCss);

  var cineObserver = null;
  function cineStart(grid) {
    const cards = Array.prototype.slice.call(grid.querySelectorAll(".cma-fv-card"));
    if (cineObserver) { try { cineObserver.disconnect(); } catch (e) {} cineObserver = null; }
    if (!("IntersectionObserver" in window)) {
      cards.forEach(function (c) { c.classList.add("fv-in", "fv-vis"); });
      return;
    }
    cards.forEach(function (c) { c.classList.add("fv-pre"); });
    cineObserver = new IntersectionObserver(function (entries) {
      let k = 0;
      entries.forEach(function (en) {
        const c = en.target;
        if (en.isIntersecting) {
          if (c.classList.contains("fv-pre")) {
            c.style.setProperty("--d", (Math.min(k, 8) * 0.09).toFixed(2) + "s");
            c.classList.remove("fv-pre"); c.classList.add("fv-in"); k++;
          }
          c.classList.add("fv-vis");
        } else {
          c.classList.remove("fv-vis");
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    cards.forEach(function (c) { cineObserver.observe(c); });
  }

  // ---------- shared UI ----------
  function head(label, title, desc, back) {
    if (cineObserver) { try { cineObserver.disconnect(); } catch (e) {} cineObserver = null; }
    const ipg0 = $("innerPage"); if (ipg0) ipg0.classList.remove("fv-cine");
    if ($("pageLabel")) { $("pageLabel").textContent = label || ""; $("pageLabel").style.display = label ? "" : "none"; }
    if ($("pageTitle")) $("pageTitle").textContent = title || "";
    if ($("pageDescription")) $("pageDescription").textContent = desc || "";
    const b = $("backLink");
    if (b) { b.setAttribute("href", back || "?"); b.textContent = (back && back !== "?") ? "← পেছনে যাও" : "← হোমে ফিরে যাও"; }
    const pb = $("pageBanner"); if (pb) pb.style.display = "none";
    document.title = (title ? title + " | " : "") + "Change Maker Academy";
  }
  function root() { const r = $("pageContent"); if (r) r.innerHTML = ""; return r; }
  function msg(r, text) { r.appendChild(el("div", "fc-msg", text)); }
  function intro(r, text) { r.appendChild(el("p", "fc-intro", text)); }

  const TARGET_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#d6304a" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="#d6304a"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/></svg>';
  const ART_SVG = '<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true"><defs><linearGradient id="fcb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="fct" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="160" height="14" fill="url(#fct)"/><path d="M-6 90L34 0h22L16 90z" fill="url(#fcb)" opacity=".28"/><path d="M96 90L136 0h8L104 90z" fill="#fff" opacity=".05"/><g stroke="currentColor" stroke-width=".7"><circle cx="132" cy="50" r="46" opacity=".13"/><circle cx="132" cy="50" r="34" opacity=".17"/><circle cx="132" cy="50" r="22" opacity=".22"/><circle cx="132" cy="50" r="10" opacity=".3"/><path d="M132 0v100M82 50h100" opacity=".1"/></g><circle cx="132" cy="50" r="2.2" fill="currentColor" opacity=".55"/></svg>';
  function poster(title) {
    const d = el("div", "fc-ph");
    d.appendChild(el("div", "fc-ph-title" + (String(title).length > 16 ? " long" : ""), title));
    const tag = el("div", "fc-ph-tag"); tag.innerHTML = TARGET_SVG + "<span>Hit on Target</span>";
    d.appendChild(tag);
    return d;
  }
  function thumbBox(url, title, idx, play) {
    const t = el("div", "fc-thumb c" + ((idx % 3) + 1));
    const u = safeUrl(url);
    const addPoster = function () {
      if (!title) return;
      const art = el("div", "fc-art"); art.innerHTML = ART_SVG; t.appendChild(art);
      t.appendChild(poster(title));
    };
    if (u) {
      const i = document.createElement("img"); i.src = u; i.alt = ""; i.loading = "lazy";
      i.onerror = function () { i.remove(); addPoster(); };
      t.appendChild(i);
    } else addPoster();
    if (play) { const p = el("div", "fc-play"); p.innerHTML = "<span>" + PLAY_SVG + "</span>"; t.appendChild(p); }
    return t;
  }
  function card(href, thumbUrl, title, idx) {
    const a = el("a", "fc-card"); a.href = href;
    a.appendChild(thumbBox(thumbUrl, title, idx, false));
    const b = el("div", "fc-body"); b.appendChild(el("h3", "", title)); b.appendChild(el("span", "fc-dot"));
    a.appendChild(b);
    return a;
  }
  async function query(fn) {
    if (!sb()) throw new Error("no-client");
    const { data, error } = await fn(sb());
    if (error) throw error;
    return data;
  }

  // ---------- 1) Section page: SSC / HSC / Exam Preparation ----------
  // The old "pick SSC / HSC / Exam Prep" page is removed: banners on the
  // home page go straight to the information form. Old links return home.
  function renderBatches() { window.location.replace("?"); }

  function enrollmentKey(batch) { return "cma-free-enrolled-" + batch; }
  function hasEnrollment(batch) {
    try { return sessionStorage.getItem(enrollmentKey(batch)) === "1"; }
    catch (e) { return false; }
  }

  async function getProfileDefaults() {
    try {
      const client = sb();
      if (!client || !client.auth || typeof client.auth.getUser !== "function") return {};
      const result = await client.auth.getUser();
      const user = result && result.data ? result.data.user : null;
      if (!user) return {};
      const meta = user.user_metadata || {};
      return {
        name: meta.full_name || meta.name || "",
        email: user.email || "",
        userId: user.id || null
      };
    } catch (e) {
      console.warn("Could not prefill student details", e);
      return {};
    }
  }

  // SSC/HSC must confirm their details before entering the subject list.
  async function renderEnrollmentForm(batch, ok) {
    batch = batch === "hsc" ? "hsc" : "ssc";
    const label = batch.toUpperCase();
    head("Student Information", "তথ্য নিশ্চিত করো", "কোর্সে প্রবেশের আগে তোমার তথ্যগুলো পূরণ করো।", "?");
    const r = root();
    const wrap = el("div", "fc-enroll-wrap");
    const panel = el("section", "fc-enroll-card");
    const headRow = el("div", "fc-enroll-head");
    headRow.appendChild(el("h2", "", "Information"));
    // Course-er Value (price) form-er upore Dan pashe (shobuj badge, shada lekha).
    const priceBadge = el("span", "fc-course-price", "");
    priceBadge.style.display = "none";
    headRow.appendChild(priceBadge);
    panel.appendChild(headRow);
    panel.appendChild(el("p", "", label + " Free Course-এ প্রবেশের জন্য অনুগ্রহ করে তোমার তথ্য নিশ্চিত করো।"));
    panel.appendChild(el("div", "fc-enroll-rule"));

    const form = el("form", "fc-enroll-form");
    form.noValidate = false;

    function field(labelText, name, placeholder, type, required) {
      const group = el("div", "fc-field");
      const id = "fc-enroll-" + name;
      const lab = el("label", "", labelText);
      lab.htmlFor = id;
      const input = el("input");
      input.id = id;
      input.name = name;
      input.type = type || "text";
      input.placeholder = placeholder || "";
      input.required = required !== false;
      input.autocomplete = name === "student_name" ? "name" : (name === "email" ? "email" : (name === "phone_number" ? "tel" : "organization"));
      group.append(lab, input);
      form.appendChild(group);
      return input;
    }

    const nameInput = field("Name", "student_name", "তোমার পুরো নাম", "text", true);
    const emailInput = field("Email", "email", "তোমার ইমেইল", "email", true);
    const phoneInput = field("Phone Number", "phone_number", "মোবাইল নম্বর", "tel", true);
    phoneInput.inputMode = "tel";
    phoneInput.pattern = "[0-9+() -]{8,20}";
    phoneInput.title = "৮ থেকে ২০ অক্ষরের একটি বৈধ ফোন নম্বর দাও।";
    const institutionInput = field("Institution", "institution", "তোমার স্কুল বা কলেজের নাম", "text", true);
    // Game Changer 2.0 course gulotei — Entry pin (REQUIRED).
    // Admin Course Management-e dewa 6-digit code likhte hobe.
    const pinInput = field("তোমার এন্ট্রি পিন", "entry_pin", "তোমার এন্ট্রি পিনটি লিখো", "text", true);
    pinInput.autocomplete = "off";
    pinInput.maxLength = 6;
    pinInput.inputMode = "numeric";
    pinInput.pattern = "[0-9]{6}";
    pinInput.title = "৬ অঙ্কের Entry pin লিখো।";
    nameInput.maxLength = 120;
    emailInput.maxLength = 254;
    institutionInput.maxLength = 160;

    form.appendChild(el("p", "fc-enroll-privacy", "তোমার দেওয়া তথ্য কোর্সে নিবন্ধনের জন্য সংরক্ষণ করা হবে এবং কেবল অনুমোদিত অ্যাডমিন দেখতে পারবে।"));

    const consent = el("label", "fc-consent");
    const check = el("input");
    check.type = "checkbox";
    check.name = "confirm_details";
    check.required = true;
    const consentText = el("span", "", "আমি নিশ্চিত করছি যে দেওয়া তথ্য সঠিক এবং ফ্রি কোর্সে অংশ নেওয়ার জন্য সম্মতি দিচ্ছি।");
    consent.append(check, consentText);
    form.appendChild(consent);

    const status = el("div", "fc-enroll-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    form.appendChild(status);

    const actions = el("div", "fc-enroll-actions");
    const cancel = el("a", "fc-enroll-cancel", "Cancel");
    cancel.href = "?";
    const submit = el("button", "fc-enroll-submit", "Enroll");
    submit.type = "submit";
    actions.append(cancel, submit);
    form.appendChild(actions);

    // WhatsApp — Enroll/Cancel-er niche, lomba button. Click korle
    // 01964923853-te course-er nam shoho Bangla msg ready hoy.
    const courseName = label + " Free Course";
    const waMsg = "আমি " + courseName + "-এ জয়েন হতে চাই, আমাকে বিস্তারিত বলুন।";
    const wa = el("a", "fc-enroll-whatsapp");
    wa.href = "https://wa.me/8801964923853?text=" + encodeURIComponent(waMsg);
    wa.target = "_blank";
    wa.rel = "noopener";
    wa.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg><span>WhatsApp-এ মেসেজ করো</span>';
    form.appendChild(wa);
    panel.appendChild(form);
    wrap.appendChild(panel);
    r.appendChild(wrap);

    // Course-er Value (price) form-er upore Dan pashe dekhau.
    // Value 0 / set na hole badge lukano thakbe.
    (async function () {
      try {
        const client = sb();
        if (!client) return;
        const { data, error } = await client.from("cma_course_settings").select("value").eq("course", batch).maybeSingle();
        if (error || !data) return;
        const v = Number(data.value);
        if (isNaN(v) || v <= 0) return;
        priceBadge.textContent = "৳" + v.toLocaleString("en-US");
        priceBadge.style.display = "";
      } catch (e) { /* price na ashle badge lukano thakbe */ }
    })();

    const defaults = await getProfileDefaults();
    if (!ok()) return;
    if (defaults.name) nameInput.value = defaults.name;
    if (defaults.email) emailInput.value = defaults.email;

    form.addEventListener("submit", async event => {
      event.preventDefault();
      status.textContent = "";
      if (!form.reportValidity()) return;

      const client = sb();
      if (!client) {
        status.textContent = "সার্ভারের সঙ্গে সংযোগ পাওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করো।";
        return;
      }

      // Entry code check — course-er jonno dewa 6-digit code thik kina.
      // RPC ekhono toiri hoy nai (SQL run hoy nai) — tokhon check
      // chara enroll hote dao (transition window).
      try {
        const { data: codeOk, error: codeErr } = await client.rpc("check_course_code", { p_course: batch, p_code: pinInput.value.trim() });
        if (codeErr) {
          if (/function.*does not exist|Could not find the function/i.test(codeErr.message || "")) {
            console.warn("check_course_code RPC not ready yet; skipping code check.");
          } else throw codeErr;
        } else if (!codeOk) {
          status.textContent = "Entry pin-টি সঠিক নয়। কোর্সের জন্য দেওয়া সঠিক কোডটি লিখো।";
          return;
        }
      } catch (codeError) {
        console.error("Entry code check failed:", codeError);
        status.textContent = "সার্ভারের সঙ্গে সংযোগ পাওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করো।";
        return;
      }

      submit.disabled = true;
      submit.textContent = "Saving...";
      try {
        const row = {
          batch,
          student_name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          phone_number: phoneInput.value.trim(),
          institution: institutionInput.value.trim(),
          entry_pin: pinInput.value.trim() || null,
          user_id: defaults.userId || null
        };
        let { error } = await client.from("free_enrollments").insert(row);
        // entry_pin column ekhono toiri hoy nai (SQL run hoy nai) —
        // pin chara abar cheshta koro, jate enroll na theme.
        if (error && /entry_pin|column does not exist|42703/i.test(error.message || "")) {
          const rowWithoutPin = { ...row };
          delete rowWithoutPin.entry_pin;
          ({ error } = await client.from("free_enrollments").insert(rowWithoutPin));
        }
        if (error) throw error;
        try { sessionStorage.setItem(enrollmentKey(batch), "1"); }
        catch (storageError) { console.warn("Could not store enrollment state", storageError); }
        if (!ok()) return;
        try { history.replaceState(null, "", "?page=free-subjects-" + batch); } catch (e2) {}
        renderSubjects(batch, ok);
      } catch (error) {
        console.error("Free course enrollment failed:", error);
        status.textContent = "তথ্য সংরক্ষণ করা যায়নি। ডেটাবেস সেটআপ ঠিক আছে কি না দেখে আবার চেষ্টা করো।";
        submit.disabled = false;
        submit.textContent = "Enroll";
      }
    });
  }

  // ---------- enrollment guard: no page can be opened without the form ----------
  async function ensureEnrolled(batch, ok) {
    batch = batch === "hsc" ? "hsc" : "ssc";
    if (hasEnrollment(batch)) return true;
    renderEnrollmentForm(batch, ok);
    return false;
  }
  async function ensureEnrolledByChapter(chapterId, ok) {
    const ch = await query(c => c.from("free_chapters").select("subject_id").eq("id", chapterId).maybeSingle());
    if (!ch) return true;
    const sj = await query(c => c.from("free_subjects").select("batch").eq("id", ch.subject_id).maybeSingle());
    return ensureEnrolled(sj ? sj.batch : "ssc", ok);
  }

  // ---------- 2) SSC/HSC -> all subjects ----------
  async function renderSubjects(batch, ok) {
    batch = batch === "hsc" ? "hsc" : "ssc";
    if (!(await ensureEnrolled(batch, ok))) return;
    if (!ok()) return;
    head("Select Subject", batch.toUpperCase() + " — সাবজেক্ট", "", "?");
    const r = root(); msg(r, "লোড হচ্ছে…");
    try {
      const rows = await query(c => c.from("free_subjects").select("*").eq("batch", batch).eq("is_active", true).order("sort_order", { ascending: true }).order("id", { ascending: true }));
      if (!ok()) return; r.innerHTML = "";
      if (!rows.length) return msg(r, "এই সেকশনে এখনো কোনো সাবজেক্ট যুক্ত হয়নি।");
      intro(r, bn(rows.length) + "টি সাবজেক্ট — তোমার সাবজেক্টটি বেছে নাও");
      const g = el("div", "fc-grid");
      rows.forEach((s, i) => g.appendChild(card("?page=free-subject-" + s.id, s.thumbnail_url, s.name, i)));
      r.appendChild(g);
    } catch (e) { if (ok()) { r.innerHTML = ""; msg(r, "ডেটা লোড করা যায়নি। পরে আবার চেষ্টা করো।"); } console.error(e); }
  }

  // ---------- 3) Subject -> all chapters ----------
  async function renderChapters(id, ok) {
    head("Select Chapter", "চ্যাপ্টার", "", "?");
    const r = root(); msg(r, "লোড হচ্ছে…");
    try {
      const subj = await query(c => c.from("free_subjects").select("*").eq("id", id).maybeSingle());
      if (!ok()) return;
      if (!subj) { r.innerHTML = ""; return msg(r, "সাবজেক্টটি পাওয়া যায়নি।"); }
      if (!(await ensureEnrolled(subj.batch, ok))) return;
      if (!ok()) return;
      head("Select Chapter", subj.name, "", "?page=free-subjects-" + subj.batch);
      const rows = await query(c => c.from("free_chapters").select("*").eq("subject_id", id).eq("is_active", true).order("sort_order", { ascending: true }).order("id", { ascending: true }));
      if (!ok()) return; r.innerHTML = "";
      if (!rows.length) return msg(r, "এই সাবজেক্টে এখনো কোনো চ্যাপ্টার যুক্ত হয়নি।");
      intro(r, bn(rows.length) + "টি চ্যাপ্টার — তোমার শেখার যাত্রা শুরু করো");
      const g = el("div", "fc-grid");
      rows.forEach((c2, i) => g.appendChild(card("?page=free-chapter-" + c2.id, c2.thumbnail_url, c2.name, i)));
      r.appendChild(g);
    } catch (e) { if (ok()) { r.innerHTML = ""; msg(r, "ডেটা লোড করা যায়নি।"); } console.error(e); }
  }

  // ---------- helpers for lesson list ----------
  function lessonRow(href, thumbUrl, title, sub, on, num) {
    const a = el("a", "fc-item" + (on ? " on" : "")); a.href = href;
    const t = el("div", "t"); const u = safeUrl(thumbUrl);
    if (u) { const i = document.createElement("img"); i.src = u; i.alt = ""; i.loading = "lazy"; i.onerror = () => i.remove(); t.appendChild(i); }
    const ic = el("i"); ic.innerHTML = PLAY_SVG.replace(/width="28" height="28"/, 'width="16" height="16"'); t.appendChild(ic);
    if (num) t.appendChild(el("span", "fc-num", "#" + num));
    a.appendChild(t);
    const d = el("div"); d.appendChild(el("b", "", title));
    if (sub) { const sm = el("small", "", sub); sm.insertAdjacentHTML("afterbegin", PERSON_SVG.replace(/width="20" height="20"/, 'width="14" height="14"')); d.appendChild(sm); }
    a.appendChild(d);
    if (on && num) { const ck = el("span", "fc-check"); ck.innerHTML = CHECK_SVG; a.appendChild(ck); }
    return a;
  }
  function teacherBox(name, photo) {
    const b = el("div", "fc-box fc-teacher");
    const p = safeUrl(photo);
    if (p) { const i = document.createElement("img"); i.src = p; i.alt = ""; b.appendChild(i); }
    else b.appendChild(el("div", "fc-ava", name.charAt(0).toUpperCase()));
    const d = el("div");
    const nm = el("b", "", name); nm.insertAdjacentHTML("afterbegin", PERSON_SVG); d.appendChild(nm);
    const rl = el("small", "", "Course Instructor"); rl.insertAdjacentHTML("afterbegin", CAP_SVG); d.appendChild(rl);
    b.appendChild(d);
    return b;
  }
  function sheetsBox(videos) {
    const withSheet = videos.filter(v => safeUrl(v.sheet_url));
    if (!withSheet.length) return null;
    const b = el("div", "fc-box");
    const h = el("div", "fc-h fc-chapter-h");
    h.appendChild(el("span", "fc-chapter-dot", ""));
    h.appendChild(document.createTextNode("Course Materials"));
    b.appendChild(h);
    withSheet.forEach(v => {
      const a = el("a", "fc-sheet", "📄 " + (v.sheet_title || "Lecture Sheet") + " — Open");
      a.href = safeUrl(v.sheet_url); a.target = "_blank"; a.rel = "noopener noreferrer"; b.appendChild(a);
    });
    return b;
  }

  // ---------- 4) Chapter page: video cards / coming-soon card ----------
  function chapterVideoCard(video, chapter, index) {
    const hasVideo = !!video;
    const title = hasVideo ? video.title : chapter.name;
    const href = hasVideo ? "?page=free-video-" + video.id : "?page=free-video-soon-" + chapter.id;
    const thumb = hasVideo
      ? (video.thumbnail_url || video.home_thumbnail_url || chapter.thumbnail_url)
      : chapter.thumbnail_url;

    const article = el("article", "fc-video-card");
    const posterLink = el("a", "fc-video-poster-link");
    posterLink.href = href;
    posterLink.appendChild(thumbBox(thumb, title, index, true));
    posterLink.setAttribute("aria-label", "Watch " + title);
    article.appendChild(posterLink);

    const body = el("div", "fc-body");
    body.appendChild(el("h3", "", title));
    if (hasVideo && video.teacher_name) {
      const meta = el("div", "fc-video-meta");
      const avatarUrl = safeUrl(video.teacher_photo_url);
      if (avatarUrl) {
        const avatar = document.createElement("img");
        avatar.className = "fc-ava";
        avatar.src = avatarUrl;
        avatar.alt = "";
        meta.appendChild(avatar);
      } else {
        meta.appendChild(el("span", "fc-ava", video.teacher_name.charAt(0).toUpperCase()));
      }
      meta.appendChild(el("span", "", video.teacher_name));
      body.appendChild(meta);
    }
    if (hasVideo && safeUrl(video.sheet_url)) {
      const resources = el("div", "fc-video-resources");
      const sheet = el("a", "", "▤  " + (video.sheet_title || "Lecture Sheet"));
      sheet.href = safeUrl(video.sheet_url);
      sheet.target = "_blank";
      sheet.rel = "noopener noreferrer";
      resources.appendChild(sheet);
      body.appendChild(resources);
    }
    if (!hasVideo) body.appendChild(el("span", "fc-coming-label", "Video is coming soon"));
    const watch = el("a", "fc-watch-button", "▶  Watch Now");
    watch.href = href;
    body.appendChild(watch);
    article.appendChild(body);
    return article;
  }

  async function renderChapterPage(id, ok) {
    head("Free Class", "", "", "?");
    const r = root(); msg(r, "লোড হচ্ছে…");
    try {
      const ch = await query(c => c.from("free_chapters").select("*").eq("id", id).maybeSingle());
      if (!ok()) return;
      if (!ch) { r.innerHTML = ""; return msg(r, "চ্যাপ্টারটি পাওয়া যায়নি।"); }
      if (!(await ensureEnrolledByChapter(id, ok))) return;
      if (!ok()) return;
      head("Free Class", ch.name, "এই চ্যাপ্টারের ক্লাসগুলো বেছে নাও", "?page=free-subject-" + ch.subject_id);
      const vids = await query(c => c.from("free_videos").select("*").eq("chapter_id", id).eq("is_active", true).order("sort_order", { ascending: true }).order("id", { ascending: true }));
      if (!ok()) return; r.innerHTML = "";

      const w = el("div", "fc-page");
      const h = el("div", "fc-h", "ভিডিও ক্লাস");
      h.appendChild(el("small", "", "(" + bn(Math.max(vids.length, 1)) + " video)"));
      w.appendChild(h);
      const grid = el("div", "fc-video-cards");
      if (vids.length) vids.forEach((video, i) => grid.appendChild(chapterVideoCard(video, ch, i)));
      else grid.appendChild(chapterVideoCard(null, ch, 0));
      w.appendChild(grid);
      r.appendChild(w);
    } catch (e) { if (ok()) { r.innerHTML = ""; msg(r, "ডেটা লোড করা যায়নি।"); } console.error(e); }
  }

  // ---------- 5a) Watch page: placeholder (no video yet) ----------
  async function renderSoon(chId, ok) {
    head("Free Class", "", "", "?page=free-chapter-" + chId);
    const r = root(); msg(r, "লোড হচ্ছে…");
    try {
      const ch = await query(c => c.from("free_chapters").select("*").eq("id", chId).maybeSingle());
      if (!ok()) return;
      if (!ch) { r.innerHTML = ""; return msg(r, "চ্যাপ্টারটি পাওয়া যায়নি।"); }
      if (!(await ensureEnrolledByChapter(chId, ok))) return;
      if (!ok()) return;
      // If an admin has added a video since the student opened the chapter,
      // the old placeholder link should now open the first active video.
      const availableVideos = await query(c => c.from("free_videos").select("id").eq("chapter_id", chId).eq("is_active", true).order("sort_order", { ascending: true }).order("id", { ascending: true }));
      if (!ok()) return;
      if (availableVideos && availableVideos.length) return renderWatch(availableVideos[0].id, ok);
      r.innerHTML = "";
      const w = el("div", "fc-page");
      const pl = el("div", "fc-player fc-soon");
      const ic = el("div"); ic.innerHTML = CLOCK_SVG; pl.appendChild(ic);
      pl.appendChild(el("b", "", "Video is coming soon"));
      pl.appendChild(el("small", "", "ভিডিও শীঘ্রই যুক্ত করা হবে"));
      w.appendChild(pl);
      w.appendChild(el("h2", "fc-title", ch.name));
      const h = el("div", "fc-h", ch.name); h.appendChild(el("small", "", "(১ video)")); w.appendChild(h);
      const l = el("div", "fc-list"); l.appendChild(lessonRow("?page=free-video-soon-" + ch.id, ch.thumbnail_url, ch.name, "Video is coming soon", true)); w.appendChild(l);
      const cm = el("div", "fc-box"); cm.appendChild(el("div", "fc-msg", "ভিডিও যুক্ত হলে এখানে কমেন্ট করতে পারবে।")); w.appendChild(cm);
      r.appendChild(w);
    } catch (e) { if (ok()) { r.innerHTML = ""; msg(r, "পেজ লোড করা যায়নি।"); } console.error(e); }
  }

  // ---------- 5b) Watch page: real video ----------
  async function renderWatch(id, ok) {
    head("Free Class", "", "", "?");
    const r = root(); msg(r, "লোড হচ্ছে…");
    try {
      const v = await query(c => c.from("free_videos").select("*").eq("id", id).eq("is_active", true).maybeSingle());
      if (!ok()) return; r.innerHTML = "";
      if (!v) return msg(r, "ভিডিওটি পাওয়া যায়নি।");
      if (v.chapter_id && !(await ensureEnrolledByChapter(v.chapter_id, ok))) return;
      if (!ok()) return; r.innerHTML = "";
      head("Free Class", "", "", v.chapter_id ? "?page=free-chapter-" + v.chapter_id : "?");
      const w = el("div", "fc-page fc-video-page");

      const pl = el("div", "fc-player");
      const video = window.CMAVideo.parse(v.youtube_url);
      if (video) {
        pl.appendChild(window.CMAVideo.player(video, v.title, false, { key: "free:" + v.id, points: 100 }));
      } else {
        pl.className += " fc-soon";
        const ic = el("div"); ic.innerHTML = CLOCK_SVG; pl.appendChild(ic);
        pl.appendChild(el("b", "", "Video is coming soon"));
        pl.appendChild(el("small", "", "ভিডিও শীঘ্রই যুক্ত করা হবে"));
      }
      w.appendChild(pl);
      const titleRow = el("div", "fc-title-row");
      titleRow.appendChild(el("h2", "fc-title", v.title));
      const giftHost = el("div", "fc-gift-host");
      giftHost.setAttribute("data-cma-gift-host", "");
      // Gift box shob shomoy oi jaygay dekhabe — khola obosthay
      // halka (locked); bundle puron hole ashol claim button eshe
      // eita shoriye dibe. Age theke claim kora thakle lukiye jabe.
      const locked = el("div", "fc-gift-locked");
      locked.innerHTML = GIFT_SVG + "<span>100 point</span>";
      giftHost.appendChild(locked);
      titleRow.appendChild(giftHost);
      w.appendChild(titleRow);
      if (window.CMAPointsReady) {
        window.CMAPointsReady.then(function (CP) {
          if (CP && CP.isClaimed) CP.isClaimed("video", "free:" + v.id).then(function (claimed) {
            if (claimed) { const l = giftHost.querySelector(".fc-gift-locked"); if (l) l.remove(); }
          }).catch(function () {});
          // Locked pill-er "100 point" label-tao Point Value theke ashe
          if (CP && CP.getSetting) CP.getSetting("video_points", 100).then(function (pts) {
            const sp = locked.querySelector("span"); if (sp) sp.textContent = pts + " point";
          }).catch(function () {});
        });
      }
      if (v.teacher_name) w.appendChild(teacherBox(v.teacher_name, v.teacher_photo_url));

      const listHost = el("div"); w.appendChild(listHost);
      const sh = sheetsBox([v]); if (sh) w.appendChild(sh);
      const cmHost = el("div"); w.appendChild(cmHost);
      r.appendChild(w);

      loadRelated(v, listHost, ok);
      loadComments(v.id, cmHost, ok);
    } catch (e) { if (ok()) { r.innerHTML = ""; msg(r, "ভিডিও লোড করা যায়নি।"); } console.error(e); }
  }

  async function loadRelated(v, host, ok) {
    try {
      let rows, chName = "";
      if (v.chapter_id) {
        rows = await query(c => c.from("free_videos").select("id,title,thumbnail_url,home_thumbnail_url,teacher_name").eq("chapter_id", v.chapter_id).eq("is_active", true).order("sort_order", { ascending: true }).order("id", { ascending: true }));
        try {
          const ch = await query(c => c.from("free_chapters").select("name").eq("id", v.chapter_id).maybeSingle());
          if (ch && ch.name) chName = ch.name;
        } catch (e) {}
      } else {
        // Chapter set kora nai — onno free video gulo dekhabe, list khali thakbe na
        rows = await query(c => c.from("free_videos").select("id,title,thumbnail_url,home_thumbnail_url,teacher_name").eq("is_active", true).neq("id", v.id).order("sort_order", { ascending: true }).order("id", { ascending: true }));
        chName = "আরও ফ্রি ভিডিও";
      }
      if (!ok() || !rows.length) return;
      const h = el("div", "fc-h fc-chapter-h");
      h.appendChild(el("span", "fc-chapter-dot", ""));
      h.appendChild(document.createTextNode(chName || "এই চ্যাপ্টারের ভিডিও"));
      h.appendChild(el("small", "", "(" + bn(rows.length) + " video)"));
      host.appendChild(h);
      const l = el("div", "fc-list"); l.style.marginTop = "10px";
      rows.forEach((x, i) => l.appendChild(lessonRow("?page=free-video-" + x.id, x.thumbnail_url || x.home_thumbnail_url, x.title, x.teacher_name || "", x.id === v.id, i + 1)));
      host.appendChild(l);
    } catch (e) { console.error(e); }
  }

  // ---------- comments ----------
  async function currentUser() {
    try { const { data } = await sb().auth.getUser(); return data && data.user ? data.user : null; } catch (e) { return null; }
  }
  function when(s) { try { return new Date(s).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return ""; } }

  async function loadComments(videoId, host, ok) {
    host.appendChild(el("div", "fc-h", "Comments"));
    const box = el("div", "fc-box fc-cm"); box.style.marginTop = "10px";
    const form = el("div"); const list = el("div"); list.style.marginTop = "14px";
    box.append(form, list); host.appendChild(box);

    const user = await currentUser(); if (!ok()) return;
    if (!user) {
      const p = el("div", "fc-msg"); p.style.padding = "8px 0";
      p.append("কমেন্ট করতে ");
      const a = el("a", "", "লগইন করো"); a.href = "?page=account"; a.style.color = "#c92a44"; p.appendChild(a);
      form.appendChild(p);
    } else {
      const meta = user.user_metadata || {};
      const name = meta.full_name || meta.name || (user.email || "User").split("@")[0];
      const ta = document.createElement("textarea"); ta.placeholder = "Write a comment…"; ta.maxLength = 1000;
      const bt = el("button", "post", "Post"); bt.type = "button";
      bt.addEventListener("click", async () => {
        const text = ta.value.trim(); if (!text) return;
        bt.disabled = true;
        const { data: ins, error } = await sb().from("free_comments").insert({
          video_id: videoId, user_id: user.id, user_name: name, avatar_url: meta.avatar_url || meta.picture || null, content: text
        }).select("id").single();
        bt.disabled = false;
        if (error) { alert("কমেন্ট করা যায়নি। আবার চেষ্টা করো।"); console.error(error); return; }
        ta.value = "";
        // Comment alada 20 point ar na — video bundle-er ongsho (watch+comment=100)
        if (window.CMAPoints) window.CMAPoints.markVideoCommented("free:" + videoId);
        refresh();
      });
      form.append(ta, bt);
    }

    async function refresh() {
      try {
        const rows = await query(c => c.from("free_comments").select("*").eq("video_id", videoId).order("created_at", { ascending: false }).limit(100));
        if (!ok()) return; list.innerHTML = "";
        if (user && rows && rows.some(c => c.user_id === user.id) && window.CMAPoints) window.CMAPoints.markVideoCommented("free:" + videoId);
        if (!rows.length) { list.appendChild(el("div", "fc-msg", "এখনো কোনো কমেন্ট নেই।")); return; }
        rows.forEach(c => {
          const row = el("div", "fc-c");
          const head = el("div", "fc-c-head");
          const au = safeUrl(c.avatar_url);
          if (au) { const i = document.createElement("img"); i.className = "ava"; i.src = au; i.alt = ""; head.appendChild(i); }
          else head.appendChild(el("div", "ava", (c.user_name || "U").charAt(0).toUpperCase()));
          head.appendChild(el("b", "", c.user_name || "User"));
          head.appendChild(el("small", "", when(c.created_at)));
          row.appendChild(head);
          row.appendChild(el("p", "", c.content));
          if (user && c.user_id === user.id) {
            const act = el("div", "fc-c-actions");
            const x = el("button", "del", "মুছে ফেলো"); x.type = "button";
            x.addEventListener("click", async () => { if (!confirm("কমেন্টটি মুছে ফেলবে?")) return; await sb().from("free_comments").delete().eq("id", c.id); refresh(); });
            act.appendChild(x);
            row.appendChild(act);
          }
          list.appendChild(row);
        });
      } catch (e) { console.error(e); }
    }
    refresh();
  }

  // ---------- Batch videos: SSC / HSC chip -> sudhu oi batch er video, 2 ta kore ek line e ----------
  function batchVideoThumb(row) {
    const explicit = String(row.thumbnail_url || row.home_thumbnail_url || "").trim();
    if (/^https?:\/\//i.test(explicit)) return explicit;
    try { const v = window.CMAVideo && window.CMAVideo.parse(row.youtube_url); return v ? v.thumb : ""; } catch (e) { return ""; }
  }
  async function renderBatchVideos(batch, ok) {
    batch = batch === "hsc" ? "hsc" : "ssc";
    const label = batch.toUpperCase();
    head("", label + " ফ্রি ক্লাস", label + "-এর সব ফ্রি ভিডিও ক্লাস", "?");
    const ipg = $("innerPage"); if (ipg) { ipg.classList.remove("fv-cine"); void ipg.offsetWidth; ipg.classList.add("fv-cine"); }
    const r = root(); msg(r, "লোড হচ্ছে...");
    try {
      const rows = await query(c => c.from("free_videos").select("*").eq("batch", batch).eq("is_active", true).order("sort_order", { ascending: true }).order("id", { ascending: true }));
      if (!ok()) return; r.innerHTML = "";
      if (!rows || !rows.length) return msg(r, "এই ব্যাচের ক্লাস শীঘ্রই আসছে");
      const g = el("div", "cma-fv-grid");
      rows.forEach(function (row) {
        const a = el("a", "cma-fv-card"); a.href = "?page=free-video-" + encodeURIComponent(row.id);
        const t = el("span", "cma-fv-thumb");
        const u = batchVideoThumb(row);
        if (u) {
          const i = document.createElement("img"); i.src = u; i.alt = ""; i.loading = "lazy";
          i.onerror = function () { i.remove(); };
          t.appendChild(i);
        }
        t.appendChild(el("em", "cma-fv-badge", label));
        const play = el("i", "cma-fv-play"); play.innerHTML = PLAY_SVG; t.appendChild(play);
        a.appendChild(t);
        a.appendChild(el("b", "cma-fv-title", row.title || "ফ্রি ক্লাস"));
        a.appendChild(el("small", "cma-fv-meta", "ফ্রি ক্লাস দেখো  →"));
        g.appendChild(a);
      });
      r.appendChild(g);
      cineStart(g);
    } catch (e) { if (ok()) { r.innerHTML = ""; msg(r, "কিছু ভুল হয়েছে, আবার চেষ্টা করো"); } console.error(e); }
  }

  // ---------- router entry ----------
  // ---------- Explore: SSC/HSC -> Group -> Subject -> all videos (with search) ----------
  const GROUPS = [["science", "বিজ্ঞান"], ["business", "ব্যবসায় শিক্ষা"], ["humanities", "মানবিক"]];

  async function renderExplore(batch, groupKey, ok) {
    batch = batch === "hsc" ? "hsc" : "ssc";
    const label = batch.toUpperCase();
    head("Free Class", label + " ফ্রি ক্লাস", "", groupKey ? "?page=free-explore-" + batch : "?");
    const r = root(); msg(r, "লোড হচ্ছে...");
    try {
      const rows = await query(c => c.from("free_subjects").select("*").eq("batch", batch).eq("is_active", true).order("sort_order", { ascending: true }).order("id", { ascending: true }));
      if (!ok()) return; r.innerHTML = "";
      if (!rows.length) return msg(r, "এই ব্যাচের ক্লাস শীঘ্রই আসছে");
      const present = GROUPS.filter(g => rows.some(s => s.group_key === g[0]));
      if (!groupKey && present.length) {
        intro(r, "তোমার গ্রুপ নির্বাচন করো");
        const g = el("div", "fc-grid");
        present.forEach((gr, i) => g.appendChild(card("?page=free-explore-" + batch + "-" + gr[0], "", gr[1], i)));
        r.appendChild(g);
        return;
      }
      const list = groupKey ? rows.filter(s => s.group_key === groupKey || !s.group_key) : rows;
      if (!list.length) return msg(r, "এই গ্রুপের ক্লাস শীঘ্রই আসছে");
      intro(r, "সাবজেক্ট নির্বাচন করো");
      const g = el("div", "fc-grid");
      list.forEach((s, i) => g.appendChild(card("?page=free-all-" + s.id, s.thumbnail_url, s.name, i)));
      r.appendChild(g);
    } catch (e) { if (ok()) { r.innerHTML = ""; msg(r, "কিছু ভুল হয়েছে, আবার চেষ্টা করো"); } console.error(e); }
  }

  async function renderAll(subjectId, ok) {
    head("Free Class", "", "", "?");
    const r = root(); msg(r, "লোড হচ্ছে...");
    try {
      const sub = await query(c => c.from("free_subjects").select("*").eq("id", subjectId).maybeSingle());
      if (!ok()) return;
      if (!sub) { r.innerHTML = ""; return msg(r, "সাবজেক্ট পাওয়া যায়নি"); }
      const back = "?page=free-explore-" + sub.batch + (sub.group_key ? "-" + sub.group_key : "");
      head("Free Class", sub.name, String(sub.batch || "").toUpperCase() + " ফ্রি ক্লাস", back);
      const chapters = await query(c => c.from("free_chapters").select("*").eq("subject_id", sub.id).order("sort_order", { ascending: true }).order("id", { ascending: true }));
      const ids = chapters.map(c => c.id);
      const vids = ids.length ? await query(c => c.from("free_videos").select("*").in("chapter_id", ids).eq("is_active", true).order("sort_order", { ascending: true }).order("id", { ascending: true })) : [];
      if (!ok()) return; r.innerHTML = "";
      const items = [];
      chapters.forEach(ch => vids.filter(v => String(v.chapter_id) === String(ch.id)).forEach(v => items.push({ video: v, chapter: ch })));

      const box = el("div", "fc-search-box");
      const input = document.createElement("input");
      input.type = "search"; input.placeholder = "ভিডিও খুঁজুন..."; input.className = "fc-search";
      box.appendChild(input); r.appendChild(box);
      const w = el("div", "fc-page"); const grid = el("div", "fc-video-cards"); w.appendChild(grid); r.appendChild(w);

      function draw() {
        const q = input.value.trim().toLowerCase();
        grid.innerHTML = "";
        const shown = items.filter(it => !q || [it.video.title, it.video.teacher_name, it.chapter.name].join(" ").toLowerCase().indexOf(q) !== -1);
        if (!shown.length) return grid.appendChild(el("div", "fc-msg", items.length ? "কোনো ভিডিও পাওয়া যায়নি" : "এই সাবজেক্টের ক্লাস শীঘ্রই আসছে"));
        shown.forEach((it, i) => grid.appendChild(chapterVideoCard(it.video, it.chapter, i)));
      }
      input.addEventListener("input", draw); draw();
    } catch (e) { if (ok()) { r.innerHTML = ""; msg(r, "কিছু ভুল হয়েছে, আবার চেষ্টা করো"); } console.error(e); }
  }

  (function () {
    const st = document.createElement("style");
    st.textContent = ".fc-search-box{position:sticky;top:0;z-index:5;padding:10px 0;background:linear-gradient(#fff8f8,rgba(255,248,248,.92))}.fc-search{width:100%;box-sizing:border-box;padding:14px 18px;border:2px solid #f0d9dc;border-radius:999px;font:inherit;font-size:16px;background:#fff;outline:none}.fc-search:focus{border-color:#d6304a}";
    document.head.appendChild(st);
  })();

  function render(page, isCurrent) {
    const ok = typeof isCurrent === "function" ? isCurrent : () => true;
    if (page === "free-courses") return renderBatches();
    if (page.startsWith("free-batch-")) {
      const batch = page.slice(11) === "hsc" ? "hsc" : "ssc";
      return renderEnrollmentForm(batch, ok); // banner click always asks for the form
    }
    if (page.startsWith("free-videos-")) return renderBatchVideos(page.slice(12), ok);
    if (page.startsWith("free-explore-")) { const p = page.slice(13).split("-"); return renderExplore(p[0], p[1] || "", ok); }
    if (page.startsWith("free-all-")) return renderAll(page.slice(9), ok);
    if (page.startsWith("free-subjects-")) return renderSubjects(page.slice(14) === "hsc" ? "hsc" : "ssc", ok);
    if (page.startsWith("free-subject-")) return renderChapters(page.slice(13), ok);
    if (page.startsWith("free-chapter-")) return renderChapterPage(page.slice(13), ok);
    if (page.startsWith("free-video-soon-")) return renderSoon(page.slice(16), ok);
    if (page.startsWith("free-video-")) return renderWatch(page.slice(11), ok);
    head("", "পেজটি পাওয়া যায়নি", "", "?"); const r = root(); msg(r, "দুঃখিত, পেজটি খুঁজে পাওয়া যায়নি।");
  }
  window.CMAFree = { render: render };
})();
