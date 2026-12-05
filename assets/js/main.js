/* مع كامل احتياطي — site behaviour (no framework). */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
document.documentElement.classList.add('js');

/* ---------- 1. Config: replace these with the show's real profile URLs ---------- */
const Q = encodeURIComponent('مع كامل احتياطي');
const SOCIAL = {
  youtube:   `https://www.youtube.com/results?search_query=${Q}`,
  tiktok:    `https://www.tiktok.com/search?q=${Q}`,
  facebook:  `https://www.facebook.com/search/top?q=${Q}`,
  instagram: `https://www.instagram.com/explore/search/keyword/?q=${Q}`,
  x:         `https://x.com/search?q=${Q}`,
  snapchat:  `https://www.snapchat.com/search?q=${Q}`
};
$$('[data-social]').forEach(a => { a.href = SOCIAL[a.dataset.social] || SOCIAL.youtube; });

/* ---------- 2. Shared utilities (also used by game.js) ---------- */
const toastEl = $('#toast'); let toastT;
function toast(msg) {
  toastEl.textContent = msg; toastEl.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2600);
}
async function share({ title, text, url }) {
  const data = { title, text, url };
  if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
    try { await navigator.share(data); return 'shared'; }
    catch (e) { if (e && e.name === 'AbortError') return 'aborted'; /* fall through to copy */ }
  }
  const payload = `${text}\n${url}`;
  try { await navigator.clipboard.writeText(payload); toast('اتنسخ الرابط! ابعته لصحابك'); return 'copied'; }
  catch (_) {
    const ta = document.createElement('textarea');
    ta.value = payload; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove();
    toast(ok ? 'اتنسخ الرابط! ابعته لصحابك' : 'مقدرناش ننسخ تلقائيًا — انسخ الرابط من شريط العنوان');
    return ok ? 'copied' : 'failed';
  }
}
let actx = null, muted = false;
try { muted = localStorage.getItem('mka-muted') === '1'; } catch (_) {}
function quack(pitch = 1) {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime, o = actx.createOscillator(), o2 = actx.createOscillator(), f = actx.createBiquadFilter(), g = actx.createGain();
    o.type = 'sawtooth'; o2.type = 'square';
    o.frequency.setValueAtTime(620 * pitch, t); o.frequency.exponentialRampToValueAtTime(330 * pitch, t + .16);
    o2.frequency.setValueAtTime(311 * pitch, t); o2.frequency.exponentialRampToValueAtTime(170 * pitch, t + .16);
    f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = 3.5;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .2);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(actx.destination);
    o.start(t); o2.start(t); o.stop(t + .22); o2.stop(t + .22);
  } catch (_) {}
}
window.MKA = { toast, share, quack, reduce, fine,
  get muted() { return muted; },
  set muted(v) { muted = v; try { localStorage.setItem('mka-muted', v ? '1' : '0'); } catch (_) {} } };

/* ---------- 3. Header: stuck / hide on scroll / active link / mobile menu ---------- */
const hdr = $('#hdr'); let lastY = scrollY;
const onScroll = () => {
  const y = scrollY;
  hdr.classList.toggle('is-stuck', y > 40);
  hdr.classList.toggle('is-hidden', y > 500 && y > lastY + 4 && !document.body.classList.contains('menu-open'));
  if (y < lastY - 4) hdr.classList.remove('is-hidden');
  lastY = y;
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const burger = $('#burger'), nav = $('#nav');
const setMenu = open => {
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'قفل القائمة' : 'فتح القائمة');
  burger.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu');
  document.body.style.overflow = open ? 'hidden' : '';
};
burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });

const links = $$('[data-nav]');
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['about', 'journey', 'episodes', 'family', 'play'].forEach(id => spy.observe(document.getElementById(id)));

const lang = $('.lang');
$('#langBtn').addEventListener('click', () => { lang.classList.add('show'); setTimeout(() => lang.classList.remove('show'), 2200); });

/* ---------- 4. Marquee ---------- */
const phrases = ['حكايات و مفاجآت', 'مواقف غير متوقعة', 'الضحك على مسؤوليتك', 'خليك في الاحتياطي!', 'مفيش ضمانات', 'مع كامل احتياطي', 'استنى اللي جاي!', 'مع كامل احتياطي'];
const run = phrases.map(p => `<span>${p}<img src="assets/img/duck.webp" alt="" width="38" height="51" loading="lazy"></span>`).join('');
$('#marquee').innerHTML = run + run + run + run;

/* ---------- 5. Journey timeline ---------- */
const MS = [
  ['2019', 'tl-1', 'بداية المشوار', 'بدأ محمد عبد العاطي رحلته المهنية في مجال التسويق الرقمي، واشتغل على الحملات الإعلانية للأفلام والمسلسلات، واكتسب خبرة في عالم المحتوى والإنتاج.'],
  ['قبل 2022', 'tl-2', 'أول خطوة', 'بدأ يجرب صناعة المحتوى من خلال تسجيلات صوتية قصيرة، من غير ظهور أمام الكاميرا، وكانت دي واحدة من أولى خطواته في عالم صناعة المحتوى.'],
  ['11 ديسمبر 2022', 'tl-3', 'انطلاق مع كامل احترامي', 'قرر يحوّل الفكرة لمشروع حقيقي، وأطلق قناته على يوتيوب باسم «مع كامل احترامي»، ليبدأ رحلة تقديم محتوى كوميدي واجتماعي بطريقته الخاصة.'],
  ['2023–2024', 'tl-4', 'المحتوى بيتطور', 'بدأت التجربة تكبر وتتطور، من مقاطع قصيرة وسيناريوهات كوميدية إلى حلقات أطول، مع دخول الضيوف وتنوع الموضوعات.'],
  ['أبريل 2025', 'tl-5', 'تجربة درامية جديدة', 'شارك محمد عبد العاطي مع مصطفى غريب في مسلسل «برستيج»، ووسّع حضوره إلى جانب نشاطه في صناعة المحتوى.'],
  ['بعد أبريل 2025', 'tl-6', 'تجارب على المسرح', 'دخل عالم الستاند أب كوميدي، وشارك في عدد من الحفلات، ليجرب تقديم الكوميديا أمام الجمهور بشكل مباشر.'],
  ['نهاية أكتوبر 2025', 'tl-7', 'حلقات أكتر وجمهور أكبر', 'استمر في تطوير البرنامج وتقديم حلقات متنوعة، ووصل عدد الحلقات المنشورة إلى نحو 140 حلقة وفق ما ورد في أكتوبر 2025.'],
  ['2026', 'tl-8', 'مع كامل احتياطي', 'بدأت مرحلة جديدة بهوية «مع كامل احتياطي»، مع حلقات وضيوف ومحتوى يواصل من خلاله تقديم الكوميديا ومناقشة تفاصيل الحياة اليومية']
];
$('#tlTrack').innerHTML = MS.map(([d, img, t, p], i) => `
  <li class="ms${i === 0 ? ' on' : ''}">
    <div class="ms__img"><img src="assets/img/${img}.webp" alt="" width="485" height="648" loading="lazy"></div>
    <div class="ms__rail"><img class="ms__duck" src="assets/img/duck.webp" alt="" width="31" height="41" loading="lazy"><span class="ms__date">${d}</span></div>
    <div class="ms__txt"><h3>${t}</h3><p>${p}</p></div>
  </li>`).join('');
const tl = $('#tl'), msEls = $$('.ms', tl);
// leave a gap in the line around each date (date sits on the boundary between two milestones)
const sizeGaps = () => msEls.forEach((el, i) => {
  const half = e => e ? e.querySelector('.ms__date').offsetWidth / 2 + 12 : 0;
  el.style.setProperty('--gs', half(el) + 'px');
  el.style.setProperty('--ge', half(msEls[i + 1]) + 'px');
});
sizeGaps(); addEventListener('resize', sizeGaps);
if (document.fonts) document.fonts.ready.then(sizeGaps);
const markTimeline = () => {
  const vw = tl.getBoundingClientRect();
  const edge = vw.left + vw.width * .45;           // RTL: progress grows leftward
  msEls.forEach(el => { const r = el.getBoundingClientRect(); el.classList.toggle('on', r.right > edge); });
};
tl.addEventListener('scroll', () => requestAnimationFrame(markTimeline), { passive: true });
addEventListener('resize', markTimeline);
const step = (scroller, dir, item) => {
  const w = (item ? item.getBoundingClientRect().width : scroller.clientWidth * .8) + 20;
  scroller.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
};
tl.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(tl, -1, msEls[0]); }
  if (e.key === 'ArrowRight') { e.preventDefault(); step(tl, 1, msEls[0]); }
});
markTimeline();

/* ---------- 6. Episodes (sample data from the design — replace with the real feed) ---------- */
const EP = [
  { t: 'والله إياد سالك | أحمد سعد × إياد الموجي', d: 'حلقة جديدة من مع كامل احتياطي، مع مواقف وحكايات كوميدية عن الحياة اليومية وكأس العالم.', img: 'ep-1', likes: 10895, dur: '1:32:39', date: '2026-11-13', type: 'full', isNew: true },
  { t: 'بـوشكــاش | هشــام مــاجد', d: 'حلقة جديدة من مع كامل احتياطي، مع مواقف وحكايات كوميدية عن الحياة اليومية وكأس العالم.', img: 'ep-2', likes: 10895, dur: '1:32:39', date: '2026-11-13', type: 'full' },
  { t: 'السبت الممتاز | إياد الموجي', d: 'حلقة جديدة من مع كامل احتياطي، مع مواقف وحكايات كوميدية عن الحياة اليومية وكأس العالم.', img: 'ep-4', likes: 10895, dur: '1:32:39', date: '2026-11-13', type: 'full' },
  { t: 'زمــلاء | فتحي عبــد الوهــاب', d: 'حلقة جديدة من “مع كامل احتياطي” يستضيف محمد عبد العاطي النجم فتحي عبد الوهاب للحديث عن مواقف كوميدية..', img: 'ep-3', likes: 10895, dur: '1:32:39', date: '2026-11-13', type: 'full' },
  { t: 'والله إياد سالك | أحمد سعد × إياد الموجي', d: 'حلقة جديدة من مع كامل احتياطي، مع مواقف وحكايات كوميدية عن الحياة اليومية وكأس العالم.', img: 'ep-1', likes: 10895, dur: '1:32:39', date: '2026-11-13', type: 'short' },
  { t: 'بـوشكــاش | هشــام مــاجد', d: 'حلقة جديدة من مع كامل احتياطي، مع مواقف وحكايات كوميدية عن الحياة اليومية وكأس العالم.', img: 'ep-2', likes: 10895, dur: '1:32:39', date: '2026-11-13', type: 'short' },
  { t: 'السبت الممتاز | إياد الموجي', d: 'حلقة جديدة من مع كامل احتياطي، مع مواقف وحكايات كوميدية عن الحياة اليومية وكأس العالم.', img: 'ep-4', likes: 10895, dur: '1:32:39', date: '2026-11-13', type: 'short' },
  { t: 'زمــلاء | فتحي عبــد الوهــاب', d: 'حلقة جديدة من “مع كامل احتياطي” يستضيف محمد عبد العاطي النجم فتحي عبد الوهاب للحديث عن مواقف كوميدية..', img: 'ep-3', likes: 10895, dur: '1:32:39', date: '2026-11-13', type: 'short' }
];
const fmtDate = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const epUrl = e => `https://www.youtube.com/results?search_query=${encodeURIComponent('مع كامل احتياطي ' + e.t.replace(/\s+/g, ' '))}`;
const grid = $('#epGrid');
grid.innerHTML = EP.map((e, i) => `
  <article class="ep" data-i="${i}" data-type="${e.type}" data-tilt>
    <a class="ep__thumb" href="${epUrl(e)}" target="_blank" rel="noopener" aria-label="شاهد ${esc(e.t)}">
      <img src="assets/img/${e.img}.webp" alt="" width="680" height="411" loading="lazy"><span class="ep__play"><svg><use href="#i-play"/></svg></span>
    </a>
    <div class="ep__body">
      <div><h3 class="ep__t">${esc(e.t)}</h3><p class="ep__d">${esc(e.d)}</p></div>
      <div class="ep__meta">
        <span>${e.likes} إعجاب <svg><use href="#i-like"/></svg></span><i></i>
        <span>${e.dur} <svg><use href="#i-clock"/></svg></span><i></i>
        <span>${fmtDate(e.date)} <svg><use href="#i-cal"/></svg></span>
      </div>
    </div>
    <div class="ep__foot">
      <div class="ep__acts">
        <a class="btn ep__watch" href="${epUrl(e)}" target="_blank" rel="noopener"><span>شاهــد الحلقة</span><svg class="ic"><use href="#i-play"/></svg></a>
        <button class="ep__share" type="button" data-share="${i}" aria-label="شارك حلقة ${esc(e.t)}"><svg><use href="#i-fwd"/></svg></button>
      </div>
      ${e.isNew ? '<span class="ep__new">جديدة</span>' : ''}
    </div>
  </article>`).join('');
grid.addEventListener('click', e => {
  const b = e.target.closest('[data-share]'); if (!b) return;
  const ep = EP[+b.dataset.share];
  share({ title: ep.t, text: `شوف حلقة «${ep.t}» من مع كامل احتياطي`, url: epUrl(ep) });
});
const cards = $$('.ep', grid);
// on phones only the first 4 visible episodes are shown (CSS hides .is-extra under 600px)
const MOBILE_EPISODES = 4;
const markExtra = order => {
  let n = 0;
  order.forEach(i => { const c = cards[i], vis = !c.classList.contains('is-out'); c.classList.toggle('is-extra', vis && ++n > MOBILE_EPISODES); });
};
markExtra(EP.map((e, i) => i));
const applyFilter = f => {
  let order = EP.map((e, i) => i);
  if (f === 'new') order.sort((a, b) => EP[b].date.localeCompare(EP[a].date) || a - b);
  if (f === 'top') order.sort((a, b) => EP[b].likes - EP[a].likes || a - b);
  const show = i => f === 'full' || f === 'short' ? EP[i].type === f : true;
  order.forEach((i, pos) => { const c = cards[i]; c.style.order = pos; c.classList.toggle('is-out', !show(i)); });
  markExtra(order);
  const vis = cards.filter(c => !c.classList.contains('is-out'));
  if (!reduce && window.gsap) {
    vis.forEach(c => c.style.transition = 'none');
    gsap.fromTo(vis, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05, ease: 'power3.out', clearProps: 'transform,opacity',
      onComplete: () => vis.forEach(c => c.style.transition = '') });
  }
};
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('[role=tab]'); if (!b) return;
  $$('[role=tab]', $('#tabs')).forEach(t => t.setAttribute('aria-selected', t === b));
  applyFilter(b.dataset.f);
});
$('#tabs').addEventListener('keydown', e => {
  const tabs = $$('[role=tab]', e.currentTarget), i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (!d) return;
  const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click();
});

/* ---------- 7. Cast carousel: drag + keyboard + duck ---------- */
const cast = $('#cast'), castItems = $$('.cc', cast);
cast.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(cast, -1, castItems[2]); }
  if (e.key === 'ArrowRight') { e.preventDefault(); step(cast, 1, castItems[2]); }
});
const dragScroll = el => {
  let down = false, sx = 0, sl = 0, moved = 0;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = el.scrollLeft; });
  addEventListener('pointermove', e => {
    if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
    if (moved > 5) { el.classList.add('dragging'); el.scrollLeft = sl - dx; }
  });
  addEventListener('pointerup', () => { if (!down) return; down = false; requestAnimationFrame(() => el.classList.remove('dragging')); });
  el.addEventListener('click', e => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); } }, true);
};
dragScroll(cast); dragScroll(tl);
$$('[data-quack]').forEach(el => el.addEventListener('click', () => {
  quack(1.1); el.classList.remove('quack'); void el.offsetWidth; el.classList.add('quack');
}));
const fd = $('#ftrDuck');
fd.addEventListener('click', () => { quack(.9); fd.classList.remove('hop'); void fd.offsetWidth; fd.classList.add('hop'); toast('كواك! فاكر نفسك سريع؟ جرّب «الحق البطة!»'); });

/* ---------- 8. Manifesto: split words for scroll reveal ---------- */
const man = $('#manifesto');
const splitWords = node => {
  [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(w));
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s); }
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') splitWords(n);
  });
};
splitWords(man);
const words = $$('.w', man);

/* ---------- 9. Pointer micro-interactions ---------- */
if (fine && !reduce) {
  $$('[data-tilt]').forEach(el => {
    let raf = 0;
    el.addEventListener('pointermove', e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateZ(0)`;
      });
    });
    el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.style.transform = ''; });
  });
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
  const heroBg = $('.hero__bg'), heroCopy = $('.hero__copy'), hero = $('.hero');
  hero.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    heroBg.style.translate = `${(-x * 18).toFixed(1)}px ${(-y * 12).toFixed(1)}px`;
    heroCopy.style.translate = `${(x * 10).toFixed(1)}px ${(y * 8).toFixed(1)}px`;
  });
}

/* ---------- 10. Scroll choreography (GSAP when available; graceful without) ---------- */
const startAnimations = () => {
  const g = window.gsap, ST = window.ScrollTrigger;
  if (!g || !ST || reduce) { words.forEach(w => w.classList.add('on')); return; }
  g.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  // CSS transitions on transform would fight GSAP: pause them while an entrance runs
  const from = (t, v) => {
    const els = g.utils.toArray(t);
    return g.from(els, Object.assign({}, v, {
      onStart() { els.forEach(e => e.style.transition = 'none'); },
      onComplete() { els.forEach(e => { e.style.transition = ''; }); g.set(els, { clearProps: 'transform,opacity,scale,rotate,x,y' }); }
    }));
  };

  // Hero entrance
  from('[data-hero]', { y: 40, opacity: 0, duration: 1.1, stagger: .12, ease: 'power4.out', delay: .35 });
  g.fromTo('.hero__line', { '--s': 0 }, { '--s': 1, duration: 1, ease: 'power3.inOut', delay: 1.1 });
  from('.rail li', { x: -30, opacity: 0, duration: .7, stagger: .07, ease: 'back.out(2)', delay: .9 });
  from('.hdr__in > *', { y: -30, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', delay: .2 });
  g.to('.hero__bg', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  g.to('.hero__copy', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });

  // Section signs: duck pops up with its sign
  // Section signs: the duck waddles in from the right with the scroll, stops in the middle, then the title appears
  $$('[data-sign]').forEach(s => {
    const title = s.querySelector('.sign__t'), band = s.closest('.sign-band');
    const startX = () => innerWidth / 2 + s.offsetWidth;
    g.timeline({ scrollTrigger: { trigger: band, start: 'top 92%', end: 'top 30%', scrub: .5, invalidateOnRefresh: true } })
      .fromTo(s, { x: startX }, { x: 0, ease: 'power2.out', duration: 1 }, 0)
      .fromTo(s, { rotation: 0, y: 0 }, { keyframes: { rotation: [-7, 6, -7, 6, -6, 5, -3, 0], y: [0, -10, 0, -10, 0, -8, 0, 0] }, ease: 'none', duration: 1 }, 0)
      .fromTo(title, { opacity: 0, '--ts': .3 }, { opacity: 1, '--ts': 1, ease: 'back.out(2.5)', duration: .3 }, 1);
  });

  // Generic reveals
  $$('[data-reveal]').forEach(el => from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  from('[data-sticker]', { scale: 0, rotate: -120, duration: 1.2, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.about__tag', start: 'top 85%' } });

  // Manifesto: words light up with scroll
  ST.create({ trigger: man, start: 'top 80%', end: 'bottom 45%', scrub: true,
    onUpdate: self => { const n = Math.round(self.progress * words.length); words.forEach((w, i) => w.classList.toggle('on', i < n)); } });

  // Studio: rises with depth
  from('.studio__img', { y: 120, scale: .85, rotateX: 18, opacity: 0, duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: '.studio', start: 'top 85%' } });

  // Journey: pinned horizontal travel on large screens, native scroller otherwise
  const mm = g.matchMedia();
  mm.add('all', () => {
    const track = $('#tlTrack');
    tl.style.overflow = 'visible';
    const dist = () => Math.max(0, track.scrollWidth - innerWidth + 40);
    g.to(track, { x: () => dist(), ease: 'none',
      scrollTrigger: { trigger: '.journey', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: () => { const edge = innerWidth * .55; msEls.forEach(el => { const r = el.getBoundingClientRect(); el.classList.toggle('on', r.right > edge); if (r.right > innerWidth * .06) el.classList.add('seen'); }); } } });
    tl.classList.add('pinned'); msEls.forEach(el => { if (el.getBoundingClientRect().right > innerWidth * .06) el.classList.add('seen'); });
    return () => { tl.classList.remove('pinned'); tl.style.overflow = ''; g.set(track, { clearProps: 'x' }); };
  });


  // Only one guest card is open (wide) at a time; it follows the horizontal scroll
  let openIdx = 0;
  const openCard = i => { if (i === openIdx) return; openIdx = i; castItems.forEach((c, k) => c.classList.toggle('is-open', k === i)); };
  // Family / cast: pinned horizontal travel on large screens (same idea as the journey)
  mm.add('all', () => {
    const pinEl = $('.family__pin');
    pinEl.classList.add('pinned'); cast.classList.add('pinned');
    const dist = () => Math.max(0, cast.scrollWidth - innerWidth);
    g.to(cast, { x: () => dist(), ease: 'none',
      scrollTrigger: { trigger: pinEl, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: self => openCard(Math.round(self.progress * (castItems.length - 1))) } });
    return () => { openCard(0); pinEl.classList.remove('pinned'); cast.classList.remove('pinned'); g.set(cast, { clearProps: 'x' }); };
  });

  // Episodes & cast stagger
  from('.tabs button', { y: 20, opacity: 0, duration: .5, stagger: .05, ease: 'power2.out', scrollTrigger: { trigger: '.tabs', start: 'top 90%' } });
  ST.batch('.ep', { start: 'top 90%', once: true, onEnter: b => from(b, { y: 60, opacity: 0, rotateX: 10, duration: .9, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity' }) });
  from(castItems, { x: -80, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: cast, start: 'top 85%' } });

  // Game card
  from('#game', { y: 80, scale: .94, opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '#game', start: 'top 88%' } });

  // Host feature: layered parallax
  g.fromTo('.host__img', { yPercent: 12 }, { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '#hostCard', start: 'top bottom', end: 'bottom top', scrub: true } });
  g.fromTo('.host__name', { yPercent: 40, opacity: .2 }, { yPercent: -20, opacity: 1, ease: 'none', scrollTrigger: { trigger: '#hostCard', start: 'top 90%', end: 'center center', scrub: true } });
  g.fromTo('.host__pattern', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '#hostCard', start: 'top bottom', end: 'bottom top', scrub: true } });
  from(['.host__contact', '.host__sub'], { scale: 0, rotate: -30, duration: .9, stagger: .15, ease: 'back.out(2)', scrollTrigger: { trigger: '#hostCard', start: 'top 60%' } });

  // Footer
  from('.ftr__word', { y: 80, opacity: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: '.ftr__mark', start: 'top 90%' } });
  from('.ftr__duck', { y: 140, duration: 1.2, ease: 'back.out(1.8)', delay: .2, scrollTrigger: { trigger: '.ftr__mark', start: 'top 90%' } });

  // triggers were created out of page order (pins sit in between): sort, then measure again
  ST.sort(); ST.refresh();
  addEventListener('load', () => { ST.sort(); ST.refresh(); });
};
if (document.readyState === 'complete' || window.gsap) startAnimations();
else addEventListener('DOMContentLoaded', startAnimations);
})();
