/* js/index-inline.js — extracted from index.html inline scripts (Stage 1 speed, 2026-12-26).
   Loaded with defer at the old cma-banner-teacher-js position (after supabase-config/teachers).
   All blocks are DOMContentLoaded/readyState/observer driven; order preserved. */


/* ===== inline script: cma-banner-teacher-js ===== */
/* ================= BANNER CAROUSEL (multi-banner, admin-managed) =================
   Banners come from Supabase table "banners" (is_active=true, ordered by sort_order).
   Optional manual list: window.CMA_BANNERS = [{image_url, link_url, alt_text}, ...]
   If nothing is found, the two text banners below are shown as defaults. */
(function(){
 var FALLBACK=[{html:'<div class="cma-banner-art"><small>HSC \u2022 SSC \u2022 ADMISSION</small>'
  +'<h2>HSC ICT Complete Guide</h2><p>\u09ac\u09be\u0982\u09b2\u09be \u09ad\u09be\u09b7\u09be\u09af \u2022 Theory \u2022 MCQ \u2022 CQ</p></div>'}];
 var timer=null,idx=0,count=0,track,dots,box,INTERVAL=4000;

 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function safeUrl(u){u=String(u||'').trim();return /^(https?:\/\/|\/|\?|#)/i.test(u)?u:''}

 function render(list){
  track=document.getElementById('cmaBannerTrack');dots=document.getElementById('cmaBannerDots');box=document.getElementById('cmaBanner');
  if(!track||!list.length)return;
  count=list.length;idx=0;
  track.innerHTML=list.map(function(b,i){
   if(b.html)return '<div class="bn-slide">'+b.html+'</div>';
   var img='<img src="'+esc(safeUrl(b.image_url))+'" alt="'+esc(b.alt_text||'Banner')+'" draggable="false">';
   var l=safeUrl(b.link_url);
   return '<div class="bn-slide">'+(l?'<a href="'+esc(l)+'" style="display:block;width:100%;height:100%">'+img+'</a>':img)+'</div>';
  }).join('');
  dots.innerHTML=count>1?list.map(function(_,i){return '<button type="button" class="slider-dot'+(i?'':' active')+'" aria-label="Banner '+(i+1)+'"></button>'}).join(''):'';
  Array.prototype.forEach.call(dots.children,function(d,i){d.addEventListener('click',function(){go(i);restart()})});
  go(0,true);bindSwipe();restart();
 }
 /* Preload + gate: never slide to an image that is not yet decoded.
    Slides 2+ used to be loading="lazy", so on 4G the browser only started
    fetching the next image when it slid into view — the 1.1s transition then
    showed the empty #25151b track. All images now load eagerly at render,
    and go() waits (max WAIT_MS) for the incoming image to load+decode before
    moving the track; a failed image is swapped for the CSS art slide. */
 var waiting=false,WAIT_MS=4000;
 function slideImg(i){var s=track&&track.children[i];return s?s.querySelector('img'):null}
 function imgReady(im){return !!(im&&im.complete&&im.naturalWidth>0)}
 function swapArt(i){var s=track&&track.children[i];if(s)s.innerHTML=FALLBACK[0].html}
 function whenReady(i,cb){
  var im=slideImg(i);
  if(!im){cb('ok');return}
  if(imgReady(im)){cb('ok');return}
  if(im.complete){cb('fail');return} /* loaded but broken */
  var done=false,t=setTimeout(function(){fin('timeout')},WAIT_MS);
  function fin(r){if(done)return;done=true;clearTimeout(t);cb(r)}
  im.addEventListener('load',function(){var d=(im.decode?im.decode():Promise.resolve());d.then(function(){fin('ok')},function(){fin('ok')})},{once:true});
  im.addEventListener('error',function(){fin('fail')},{once:true});
 }
 function go(i,instant){
  var target=(i+count)%count;
  function apply(){
   idx=target;
   if(instant){track.classList.add('dragging')}
   track.style.transform='translate3d('+(-idx*100)+'%,0,0)';
   if(instant){track.offsetWidth;track.classList.remove('dragging')}
   if(dots)Array.prototype.forEach.call(dots.children,function(d,k){d.classList.toggle('active',k===idx)});
   Array.prototype.forEach.call(track.children,function(e,k){e.classList.toggle('on',k===idx)});
  }
  if(instant||!count){apply();return}
  if(waiting)return; /* a transition is already queued — the next 4s tick advances */
  if(imgReady(slideImg(target))){apply();return}
  waiting=true;
  whenReady(target,function(r){waiting=false;if(r==='fail')swapArt(target);apply()});
 }
 function restart(){clearInterval(timer);if(count>1)timer=setInterval(function(){go(idx+1)},INTERVAL)}

 function bindSwipe(){
  if(box._swipe)return;box._swipe=1;
  var sx=0,sy=0,dx=0,drag=false,lock=null;
  box.addEventListener('touchstart',function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY;dx=0;drag=true;lock=null;clearInterval(timer);track.classList.add('dragging')},{passive:true});
  box.addEventListener('touchmove',function(e){
   if(!drag)return;var t=e.touches[0];dx=t.clientX-sx;var dy=t.clientY-sy;
   if(lock===null&&(Math.abs(dx)>6||Math.abs(dy)>6))lock=Math.abs(dx)>Math.abs(dy);
   if(lock){var w=box.clientWidth||1;track.style.transform='translate3d('+(-idx*100+dx/w*100)+'%,0,0)'}
  },{passive:true});
  function end(){
   if(!drag)return;drag=false;track.classList.remove('dragging');
   if(lock&&Math.abs(dx)>(box.clientWidth||300)*0.15)go(idx+(dx<0?1:-1));else go(idx);
   restart();
  }
  box.addEventListener('touchend',end);box.addEventListener('touchcancel',end);
 }

 function getClient(){
  var c=window.cmaSupabase||window.supabaseClient||window.sb||window.supabaseDb||window._supabase||window.supabase_client;
  if(c&&c.from)return c;
  if(window.supabase&&window.supabase.from)return window.supabase;
  if(window.supabase&&window.supabase.createClient&&window.SUPABASE_URL&&window.SUPABASE_ANON_KEY)
   return window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY);
  return null;
 }
 function load(){
  if(Array.isArray(window.CMA_BANNERS)&&window.CMA_BANNERS.length)return Promise.resolve(window.CMA_BANNERS);
  var c=getClient();if(!c)return Promise.resolve([]);
  return Promise.resolve(c.from('banners').select('*').eq('is_active',true).order('sort_order',{ascending:true}))
   .then(function(r){return(r&&r.data||[]).filter(function(b){return safeUrl(b.image_url)})})
   .catch(function(){return[]});
 }
 function init(){
  var done=false,fallbackShown=false;
  function show(list){var seen={},u=(list||[]).filter(function(b){var k=b.image_url;if(seen[k])return false;seen[k]=1;return true});if(!u.length){if(done)return;done=true;fallbackShown=true;render(FALLBACK);return}if(done&&!fallbackShown)return;done=true;fallbackShown=false;render(u)}
  setTimeout(function(){show([])},4000); // never leave the banner empty
  load().then(show);
 }
 document.addEventListener('visibilitychange',function(){if(!track||!count)return;if(document.hidden){clearInterval(timer)}else{go(idx,true);restart()}});
 window.CMA_refreshBanners=init;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* ================= TEACHERS: continuous marquee-style carousel (right to left, endless) ================= */
(function(){
 var SPEED=45; // px per second
 function init(){
  var el=document.getElementById('cmaTeacherCarousel');if(!el)return;
  var old=el.querySelector('.tc-track');
  var cards=Array.prototype.slice.call((old||el).querySelectorAll('.cma-teacher-card:not([data-clone])'));
  if(!cards.length)return;
  var track=document.createElement('div');track.className='tc-track';
  cards.forEach(function(c){track.appendChild(c)});
  el.innerHTML='';el.appendChild(track);
  /* sob card ek screen-e dhore gele copy/animation lagbe na (na hole eki teacher 2 bar dekhay) */
  var fits=el.clientWidth&&track.scrollWidth<=el.clientWidth+14;
  track.style.animation=fits?'none':'';track.style.margin=fits?'0 auto':'';
  if(fits)return;
  cards.forEach(function(c){var k=c.cloneNode(true);k.setAttribute('data-clone','1');k.setAttribute('aria-hidden','true');k.tabIndex=-1;track.appendChild(k)});
  function setDur(){var half=track.scrollWidth/2;if(half>0)track.style.setProperty('--tc-dur',(half/SPEED).toFixed(1)+'s')}
  setDur();window.addEventListener('load',setDur);window.addEventListener('resize',setDur);
  if(!el._bound){el._bound=1;
   ['touchstart','mouseenter'].forEach(function(ev){el.addEventListener(ev,function(){var t=el.querySelector('.tc-track');if(t)t.classList.add('paused')},{passive:true})});
   ['touchend','touchcancel','mouseleave'].forEach(function(ev){el.addEventListener(ev,function(){var t=el.querySelector('.tc-track');if(t)setTimeout(function(){t.classList.remove('paused')},600)},{passive:true})});
  }
 }
 window.CMA_refreshTeachers=init; // call again after teachers are loaded dynamically
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* ===== inline script: cma-cinematic ===== */
(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* entry animation lives in #cma-intro script */
/* scroll-in reveals */
var HEADS='.cma-home h2,.cma-intro h1';
var ITEMS='.cma-cards>a,.cma-class-grid a,.cma-features a,.cma-teacher-card,.cma-review-card,.cma-free-classes .cma-videos>a,.faq,.step,.cma-cc,.cc-list>*';
function mark(){
 document.querySelectorAll(HEADS).forEach(function(e){e.classList.add('cin-head')});
 var groups=new Map();
 document.querySelectorAll(ITEMS).forEach(function(e){
  if(e.classList.contains('cin-item'))return;
  var p=e.parentElement;var n=groups.get(p)||0;groups.set(p,n+1);
  e.style.setProperty('--i',Math.min(n,6));e.classList.add('cin-item');
 });
 if(!('IntersectionObserver' in window)||RM){document.querySelectorAll('.cin-head,.cin-item').forEach(function(e){e.classList.add('cin-in')});return}
 var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('cin-in');io.unobserve(x.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 document.querySelectorAll('.cin-head:not(.cin-in),.cin-item:not(.cin-in)').forEach(function(e){io.observe(e)});
}
/* hero parallax + pointer/touch spotlight */
var tick=false;
function onScroll(){tick=false;var y=scrollY;if(y>900)return;document.documentElement.style.setProperty('--hp',Math.max(-6,-y*.02).toFixed(1)+'px')}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
function spot(e){
 var t=e.target.closest&&e.target.closest('.cma-ai,.cma-join');if(!t)return;
 var r=t.getBoundingClientRect(),p=e.touches?e.touches[0]:e;
 t.style.setProperty('--mx',(p.clientX-r.left)+'px');t.style.setProperty('--my',(p.clientY-r.top)+'px');
}
addEventListener('pointermove',spot,{passive:true});addEventListener('touchmove',spot,{passive:true});
/* page is a SPA: re-mark when content changes */
function init(){mark()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
setTimeout(init,800);setTimeout(init,2500);
new MutationObserver(function(){clearTimeout(init.t);init.t=setTimeout(mark,200)}).observe(document.body,{childList:true,subtree:true});
})();

/* ===== inline script: cma-study-cinema ===== */
(function(){
var P={book:'<path d="M24 11c-4-3-10-4-17-4v28c7 0 13 1 17 4 4-3 10-4 17-4V7c-7 0-13 1-17 4zM24 11v28"/>',
pencil:'<path d="M8 40l2-9L33 8l7 7-23 23zM29 12l7 7M10 31l7 7"/>',
cap:'<path d="M24 9L3 19l21 10 21-10zM12 24v9c0 3 6 6 12 6s12-3 12-6v-9M45 19v12"/>',
bulb:'<path d="M17 33c0-3-5-5-5-12a12 12 0 0124 0c0 7-5 9-5 12zM18 39h12M20 43h8"/>',
atom:'<circle cx="24" cy="24" r="3"/><ellipse cx="24" cy="24" rx="19" ry="8"/><ellipse cx="24" cy="24" rx="19" ry="8" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="19" ry="8" transform="rotate(120 24 24)"/>',
flask:'<path d="M19 6h10M21 6v14L9 40a3 3 0 003 5h24a3 3 0 003-5L27 20V6M14 33h20"/>',
globe:'<circle cx="24" cy="24" r="18"/><path d="M6 24h36M24 6c-8 9-8 27 0 36M24 6c8 9 8 27 0 36"/>',
calc:'<rect x="10" y="5" width="28" height="38" rx="4"/><rect x="15" y="10" width="18" height="8" rx="1.5"/><path d="M16 26h2M23 26h2M30 26h2M16 33h2M23 33h2M30 33h2"/>'};
var G=['∑','π','√x','x²','E=mc²','H₂O','∫','Δ','a²+b²=c²','sinθ','∞','DNA','F=ma','log','A+','৫০%'];
var L=[['#cma-classes',['book','pencil','calc','bulb'],'lined'],['#cma-courses',['atom','globe','cap','pencil'],'lined'],['.cma-free-classes',['flask','book','bulb'],'lined'],['#cma-nexa',['atom','bulb','calc','book'],'dark'],['#cma-teachers',['cap','pencil','book'],'lined'],['#cmaStories',['bulb','book','cap'],''],['.cma-app',['calc','flask','pencil'],''],['#cma-faq',['bulb','globe','book'],'lined']];
var SP=[[4,8],[82,12],[6,44],[86,50],[10,76],[80,84]];
var R=function(i){var x=Math.sin(i*97.3)*1e4;return x-Math.floor(x)},all=[];
function build(){L.forEach(function(r,si){
 var sec=document.querySelector(r[0]);if(!sec||sec.querySelector(':scope>.cma-deco'))return;
 var d=document.createElement('div'),hero=r[2]==='hero';d.className='cma-deco '+r[2];d.setAttribute('aria-hidden','true');
 r[1].forEach(function(k,i){var sp=SP[(i*2+si)%6],el=document.createElement('i'),z=hero?36+R(si+i)*22:46+R(si*5+i)*32;
  el.className=R(i+si*2)>.6?'far':'';
  el.style.cssText='left:'+sp[0]+'%;top:'+(hero?8+i*20:sp[1])+'%;width:'+z+'px;height:'+z+'px;--rot:'+Math.round(-25+R(si+i*3)*50)+'deg;--dur:'+(7+R(si*3+i)*6).toFixed(1)+'s;--dl:'+(-R(i+si)*6).toFixed(1)+'s';
  el.setAttribute('data-sp',(.04+R(si+i*5)*.08).toFixed(3));el.innerHTML='<svg viewBox="0 0 48 48">'+P[k]+'</svg>';d.appendChild(el);all.push({el:el,sec:sec})});
 if(false)for(var j=0;j<7;j++){var g=document.createElement('b');g.textContent=G[(si*3+j*5)%G.length];
  g.style.cssText='left:'+(6+j*13+R(j+si)*6)+'%;--fs:'+(16+R(j*2+si)*16).toFixed(0)+'px;--dur:'+(13+R(j+si*4)*10).toFixed(1)+'s;--dl:'+(-R(j*3+si)*16).toFixed(1)+'s';d.appendChild(g)}
 sec.classList.add('cma-decorated');sec.insertBefore(d,sec.firstChild)})}
var rb=document.createElement('div');
var k=false;function par(){k=false;var vh=innerHeight,h=document.documentElement.scrollHeight-vh;rb.style.setProperty('--rp',h>0?Math.min(1,scrollY/h).toFixed(3):0);
 all.forEach(function(o){var r=o.sec.getBoundingClientRect();if(r.bottom<-100||r.top>vh+100)return;o.el.style.setProperty('--py',(((r.top+r.height/2)-vh/2)*-parseFloat(o.el.getAttribute('data-sp'))).toFixed(1)+'px')})}
addEventListener('scroll',function(){if(!k){k=true;requestAnimationFrame(par)}},{passive:true});
function init(){build();par()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();setTimeout(init,1200);
})();

/* ===== inline script: cma-motion-pack ===== */
(function(){
/* search placeholder suggests real things to look for */
var T=['যেমন: SSC পদার্থবিজ্ঞান…','যেমন: ৯ম শ্রেণি গণিত…','যেমন: HSC ইংরেজি…','ক্লাস, কোর্স বা সাবজেক্ট খুঁজুন…'],i=0;
function ph(){var e=document.querySelector('.cma-search input');if(!e||document.activeElement===e||e.value)return;i=(i+1)%T.length;e.style.transition='opacity .25s';e.style.opacity=.4;setTimeout(function(){e.placeholder=T[i];e.style.opacity=1},220)}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(ph,2800);
/* Nexa chat replays each time it scrolls into view */
var ai=document.querySelector('#cma-nexa');
if(ai&&'IntersectionObserver' in window){var seen=false;new IntersectionObserver(function(es){es.forEach(function(x){
 var m=ai.querySelectorAll('.aic-q,.aic-a');
 if(x.isIntersecting&&!seen){seen=true;m.forEach(function(n){n.style.animation='none';n.offsetWidth;n.style.animation=''})}
 if(!x.isIntersecting)seen=false})},{threshold:.4}).observe(ai)}
})();

/* ===== inline script: cma-dark-blue-fix-js ===== */
(function(){
  if(window.__cmaDkBlue)return;window.__cmaDkBlue=1;
  var root=document.documentElement;
  var EXC='#cma-courses,.gc-head,.gc-row,.gc-card';
  var SKIP={SCRIPT:1,STYLE:1,NOSCRIPT:1,IMG:1,VIDEO:1,CANVAS:1,IFRAME:1,META:1,LINK:1,HEAD:1,TITLE:1,BR:1,SOURCE:1};
  var memo=new WeakMap();
  function parse(s){if(!s)return null;var m=/rgba?\(([^)]*)\)/.exec(s);if(!m)return null;var p=m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);if(p.length<3||p.some(isNaN))return null;return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
  function hsl(r,g,b){r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0,d=mx-mn;if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);if(mx===r)h=(g-b)/d+(g<b?6:0);else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60}return[h,s,l]}
  function h2(p,q,t){if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<.5)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p}
  function rgbOf(h,s,l){h/=360;var q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return[Math.round(h2(p,q,h+1/3)*255),Math.round(h2(p,q,h)*255),Math.round(h2(p,q,h-1/3)*255)]}
  function isRed(c){if(!c||c.a<.05)return false;var x=hsl(c.r,c.g,c.b);return (x[0]<=28||x[0]>=338)&&x[1]>=.4&&x[2]>=.18&&x[2]<=.88}
  function isTint(c){if(!c||c.a<.5)return false;var x=hsl(c.r,c.g,c.b),ch=(Math.max(c.r,c.g,c.b)-Math.min(c.r,c.g,c.b))/255;return (x[0]<=32||x[0]>=330)&&ch>=.035&&x[2]>.88}
  function shift(c){var x=hsl(c.r,c.g,c.b),s=Math.max(Math.min(x[1],.9),.55),v=rgbOf(217,s,x[2]);return 'rgba('+v[0]+','+v[1]+','+v[2]+','+c.a+')'}
  function lum(c){function f(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)}
  function shiftAll(str){var ch=false,out=str.replace(/rgba?\([^)]*\)/g,function(m){var c=parse(m);if(isRed(c)){ch=true;return shift(c)}return m});return ch?out:null}
  function effLum(el){
    if(memo.has(el))return memo.get(el);
    var cs=getComputedStyle(el),c=parse(cs.backgroundColor),v;
    if(c&&c.a>.5){v=lum(c)}
    else{
      var bi=cs.backgroundImage;
      if(bi&&bi!=='none'){var f=parse(bi);v=(f&&f.a>.3)?lum(f):.05}
      else if(el.parentElement){v=effLum(el.parentElement)}
      else v=.02;
    }
    memo.set(el,v);return v;
  }
  function pseudo(el,which,tk,vars,pre){
    var ps=getComputedStyle(el,which);
    if(!ps||ps.content==='none'||ps.content==='normal')return;
    var c=parse(ps.backgroundColor);
    if(isRed(c)){tk.push('bgc');vars[pre+'bgc']=shift(c)}
    var bi=ps.backgroundImage;
    if(bi&&bi!=='none'){var n=shiftAll(bi);if(n){tk.push('bgi');vars[pre+'bgi']=n}}
    var t=parse(ps.color);
    if(isRed(t))tk.push('tx');
  }
  function proc(el,pc){
    var cs=getComputedStyle(el),tk=[],vars={},bgl;
    // background
    var bg=parse(cs.backgroundColor);
    if(isRed(bg)){tk.push('bgc');vars['--dk-bgc']=shift(bg);bgl=lum(parse(vars['--dk-bgc']))}
    else if(isTint(bg)){tk.push('tint');bgl=.04}
    var bi=cs.backgroundImage;
    if(bi&&bi!=='none'){var n=shiftAll(bi);if(n){tk.push('bgi');vars['--dk-bgi']=n}}
    if(bgl!==undefined)memo.set(el,bgl);
    // border
    var sides=[['bt','Top'],['br','Right'],['bb','Bottom'],['bl','Left']];
    for(var i=0;i<4;i++){var k=sides[i][1];if(cs['border'+k+'Style']!=='none'&&parseFloat(cs['border'+k+'Width'])>0){var bc=parse(cs['border'+k+'Color']);if(isRed(bc)){tk.push(sides[i][0]);vars['--dk-'+sides[i][0]]=shift(bc)}}}
    // shadow
    var sh=cs.boxShadow;if(sh&&sh!=='none'){var ns=shiftAll(sh);if(ns){tk.push('sh');vars['--dk-sh']=ns}}
    // text colour
    var col=parse(cs.color),L=effLum(el);
    if(col&&col.a>.05&&cs.color!==pc){
      if(isRed(col)||(function(){var x=hsl(col.r,col.g,col.b);return (x[0]<=28||x[0]>=338)&&x[1]>=.4&&x[2]>.88})()){tk.push(L>.5?'txd':'tx')}
      else{var cl=lum(col);if(L<.4){if(cl<.12)tk.push('ink');else if(cl<.3)tk.push('ink2')}}
    }
    // svg
    if(el instanceof SVGElement){
      var f=parse(cs.fill);if(isRed(f))tk.push('fil');
      var s=parse(cs.stroke);if(isRed(s))tk.push('str');
    }
    // pseudo elements
    var tb=[],ta=[];
    try{pseudo(el,'::before',tb,vars,'--dk-b-');pseudo(el,'::after',ta,vars,'--dk-a-')}catch(e){}
    return{tk:tk,tb:tb,ta:ta,vars:vars};
  }
  function clear(el){
    if(el.hasAttribute&&(el.hasAttribute('data-dk')||el.hasAttribute('data-dkb')||el.hasAttribute('data-dka'))){
      el.removeAttribute('data-dk');el.removeAttribute('data-dkb');el.removeAttribute('data-dka');
      if(el.style){var rm=[];for(var i=0;i<el.style.length;i++){var p=el.style[i];if(p.indexOf('--dk-')===0)rm.push(p)}rm.forEach(function(p){el.style.removeProperty(p)})}
    }
  }
  function apply(el,r){
    clear(el);
    if(r.tk.length)el.setAttribute('data-dk',r.tk.join(' '));
    if(r.tb.length)el.setAttribute('data-dkb',r.tb.join(' '));
    if(r.ta.length)el.setAttribute('data-dka',r.ta.join(' '));
    for(var k in r.vars)el.style.setProperty(k,r.vars[k]);
  }
  function isDark(){return root.getAttribute('data-theme')==='dark'}
  function collect(node,out){
    if(node.nodeType!==1)return;
    out.push(node);
    var all=node.getElementsByTagName('*');
    for(var i=0;i<all.length;i++)out.push(all[i]);
  }
  var queue=[],running=false;
  function run(){
    running=true;
    var n=0,batch=[];
    while(queue.length&&n<200){var el=queue.shift();n++;
      if(!el.isConnected||SKIP[el.tagName]||(el.closest&&el.closest(EXC)))continue;
      memo.delete(el);batch.push(el);
    }
    var res=[];
    for(var i=0;i<batch.length;i++){
      var el=batch[i],p=el.parentElement,pc=p?getComputedStyle(p).color:'';
      var r=proc(el,pc);res.push(r);
    }
    for(var j=0;j<batch.length;j++)apply(batch[j],res[j]);
    if(queue.length)setTimeout(run,0);else running=false;
  }
  function enqueue(nodes){for(var i=0;i<nodes.length;i++)queue.push(nodes[i]);if(!running)setTimeout(run,0)}
  function fullScan(){if(!isDark())return;memo=new WeakMap();var out=[];collect(root,out);enqueue(out)}
  var pend=[],tmr=null;
  function flush(){tmr=null;if(!isDark()){pend=[];return}var out=[];pend.forEach(function(n){if(n.isConnected)collect(n,out)});pend=[];memo=new WeakMap();enqueue(out)}
  var mo=new MutationObserver(function(list){
    if(!isDark())return;
    for(var i=0;i<list.length;i++){
      var m=list[i];
      if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++){if(m.addedNodes[j].nodeType===1)pend.push(m.addedNodes[j])}}
      else if(m.type==='attributes'&&m.target!==root)pend.push(m.target);
    }
    if(pend.length&&!tmr)tmr=setTimeout(flush,150);
  });
  function start(){
    mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
    new MutationObserver(function(){if(isDark())setTimeout(fullScan,60)}).observe(root,{attributes:true,attributeFilter:['data-theme']});
    fullScan();
    window.addEventListener('load',function(){setTimeout(fullScan,400)});
  }
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
