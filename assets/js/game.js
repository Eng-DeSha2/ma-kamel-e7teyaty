/* «الحق البطة!» — Catch the Duck. 30-second reaction game, mouse + touch. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const M = window.MKA || { toast() {}, share: async () => {}, quack() {}, reduce: false, muted: false };
const ROUND_MS = 30000;

const game = $('#game'), arena = $('#arena'), duck = $('#duck'), fx = $('#fx');
const elScore = $('#gScore'), elTime = $('#gTime'), elBar = $('#gBar'), elBest = $('#gBest'), timeWrap = $('.hud-time');
const elCount = $('#gCount'), elFinal = $('#gFinal'), elMsg = $('#gMsg'), elBestMsg = $('#gBestMsg');
const btnStart = $('#gStart'), btnAgain = $('#gAgain'), btnShare = $('#gShare'), btnMute = $('#gMute');

// duck DOM: button (position) > span.wob (idle wobble) > img (pop / hit)
const img = duck.querySelector('img');
const wob = document.createElement('span');
wob.style.cssText = 'display:block;width:100%;height:100%';
duck.prepend(wob); wob.appendChild(img);
if (!M.reduce) wob.animate([{ transform: 'rotate(-7deg) translateY(0)' }, { transform: 'rotate(7deg) translateY(-6px)' }],
  { duration: 420, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });

let best = 0;
try { best = +localStorage.getItem('mka-best') || 0; } catch (_) {}
elBest.textContent = best;

const S = { state: 'intro', score: 0, endAt: 0, remaining: ROUND_MS, catchable: false, raf: 0, hideT: 0, nextT: 0, countT: [], lastSec: -1, prev: null, size: 120, move: null };

const setState = s => { S.state = s; game.dataset.state = s; };
const rand = (a, b) => a + Math.random() * (b - a);
const life = () => Math.max(460, 1250 - S.score * 38);        // visible window shrinks as score grows
const gap = () => Math.max(90, 280 - S.score * 9);            // pause before the next appearance
const drift = () => Math.min(140, Math.max(0, (S.score - 4) * 9)); // the duck starts moving after 5 catches

function measure() {
  const r = arena.getBoundingClientRect();
  S.size = Math.round(Math.min(140, Math.max(84, r.width * .095)));
  duck.style.setProperty('--ds', S.size + 'px');
  const hud = game.querySelector('.game__hud').getBoundingClientRect();
  return { W: r.width, H: r.height, w: S.size, h: S.size * 876 / 652, top: hud.bottom - r.top + 10, pad: 14 };
}

function pickSpot(b) {
  const minX = b.pad, maxX = b.W - b.w - b.pad, minY = b.top, maxY = b.H - b.h - b.pad;
  const far = Math.min(b.W, b.H) * .32;
  let p;
  for (let i = 0; i < 14; i++) {
    p = { x: rand(minX, Math.max(minX, maxX)), y: rand(minY, Math.max(minY, maxY)) };
    if (!S.prev || Math.hypot(p.x - S.prev.x, p.y - S.prev.y) > far) break;
  }
  return p;
}
const clampSpot = (p, b) => ({ x: Math.min(Math.max(p.x, b.pad), b.W - b.w - b.pad), y: Math.min(Math.max(p.y, b.top), b.H - b.h - b.pad) });
const tf = p => `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0)`;

function spawn() {
  if (S.state !== 'play') return;
  const b = measure();
  const p = pickSpot(b);
  S.prev = p;
  if (S.move) { S.move.cancel(); S.move = null; }
  duck.style.transform = tf(p);
  duck.style.opacity = '1';
  duck.classList.add('live');
  img.getAnimations().forEach(a => a.cancel());
  img.animate(M.reduce ? [{ opacity: 0 }, { opacity: 1 }] :
    [{ transform: 'scale(0) translateY(40%)', opacity: 0 }, { transform: 'scale(1.18) translateY(-6%)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }],
    { duration: 220, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
  const L = life(), d = drift();
  if (d && !M.reduce) {
    const a = rand(0, Math.PI * 2), q = clampSpot({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }, b);
    S.move = duck.animate([{ transform: tf(p) }, { transform: tf(q) }], { duration: L, easing: 'ease-in-out', fill: 'forwards' });
    S.prev = q;
  }
  S.catchable = true;
  clearTimeout(S.hideT);
  S.hideT = setTimeout(escape, L);
}

function escape() {
  if (!S.catchable) return;
  S.catchable = false;
  const a = img.animate(M.reduce ? [{ opacity: 1 }, { opacity: 0 }] :
    [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.2) translateY(-60%) rotate(25deg)', opacity: 0 }],
    { duration: 160, easing: 'ease-in', fill: 'forwards' });
  a.onfinish = () => { duck.classList.remove('live'); };
  clearTimeout(S.nextT);
  S.nextT = setTimeout(spawn, gap());
}

function caught(e) {
  e.preventDefault(); e.stopPropagation();
  if (S.state !== 'play' || !S.catchable) return;    // one catch per appearance
  S.catchable = false;
  clearTimeout(S.hideT);
  S.score++;
  elScore.textContent = S.score;
  elScore.classList.remove('bump'); void elScore.offsetWidth; elScore.classList.add('bump');
  const ar = arena.getBoundingClientRect(), dr = duck.getBoundingClientRect();
  const cx = dr.left - ar.left + dr.width / 2, cy = dr.top - ar.top + dr.height * .35;
  burst(cx, cy);
  M.quack(1 + Math.min(.6, S.score * .02));
  if (navigator.vibrate) try { navigator.vibrate(18); } catch (_) {}
  if (S.move) { S.move.pause(); }
  const a = img.animate(M.reduce ? [{ opacity: 1 }, { opacity: 0 }] :
    [{ transform: 'scale(1)' }, { transform: 'scale(1.25,.75)', offset: .25 }, { transform: 'scale(.0) rotate(-200deg) translateY(-40%)', opacity: 0 }],
    { duration: 260, easing: 'ease-out', fill: 'forwards' });
  a.onfinish = () => duck.classList.remove('live');
  clearTimeout(S.nextT);
  S.nextT = setTimeout(spawn, Math.max(120, gap() * .8));
}

function burst(x, y) {
  const plus = document.createElement('span');
  plus.className = 'plus'; plus.textContent = '+1';
  plus.style.left = x + 'px'; plus.style.top = y + 'px';
  fx.appendChild(plus); plus.addEventListener('animationend', () => plus.remove());
  if (M.reduce) return;
  for (let i = 0; i < 8; i++) {
    const f = document.createElement('i');
    f.className = 'feather';
    const ang = (i / 8) * Math.PI * 2 + rand(-.3, .3), dist = rand(40, 90);
    f.style.cssText = `left:${x}px;top:${y + 20}px;--x:${(Math.cos(ang) * dist).toFixed(0)}px;--y:${(Math.sin(ang) * dist + 20).toFixed(0)}px;--r:${rand(-200, 200).toFixed(0)}deg;background:${i % 2 ? '#e5ab1c' : '#f6ead0'}`;
    fx.appendChild(f); f.addEventListener('animationend', () => f.remove());
  }
}

function missAt(e) {
  if (S.state !== 'play' || e.target.closest('.duck-t')) return;
  const r = arena.getBoundingClientRect();
  const m = document.createElement('span');
  m.className = 'miss'; m.textContent = ['فاتتك!', 'هوا!', 'مش هنا!'][Math.floor(Math.random() * 3)];
  m.style.left = (e.clientX - r.left) + 'px'; m.style.top = (e.clientY - r.top) + 'px';
  fx.appendChild(m); m.addEventListener('animationend', () => m.remove());
}

function tick(now) {
  if (S.state !== 'play') return;
  const rem = Math.max(0, S.endAt - now);
  S.remaining = rem;
  elBar.style.transform = `scaleX(${(rem / ROUND_MS).toFixed(4)})`;
  const sec = Math.ceil(rem / 1000);
  if (sec !== S.lastSec) { S.lastSec = sec; elTime.textContent = sec; timeWrap.classList.toggle('low', sec <= 5); }
  if (rem <= 0) { finish(); return; }
  S.raf = requestAnimationFrame(tick);
}

function clearAll() {
  cancelAnimationFrame(S.raf); clearTimeout(S.hideT); clearTimeout(S.nextT);
  S.countT.forEach(clearTimeout); S.countT = [];
  if (S.move) { S.move.cancel(); S.move = null; }
  S.catchable = false;
  img.getAnimations().forEach(a => a.cancel());
  duck.classList.remove('live'); duck.style.opacity = '0';
  fx.textContent = '';
}

function start() {
  clearAll();
  S.score = 0; S.prev = null; S.lastSec = -1; S.remaining = ROUND_MS;
  elScore.textContent = '0'; elTime.textContent = '30'; elBar.style.transform = 'scaleX(1)'; timeWrap.classList.remove('low');
  setState('count');
  const seq = ['3', '2', '1', 'يلا!'], step = M.reduce ? 450 : 650;
  seq.forEach((n, i) => S.countT.push(setTimeout(() => {
    elCount.textContent = n;
    elCount.classList.remove('tick'); void elCount.offsetWidth; elCount.classList.add('tick');
    M.quack(i === 3 ? 1.4 : .8);
  }, i * step)));
  S.countT.push(setTimeout(begin, seq.length * step));
}

function begin() {
  setState('play');
  S.endAt = performance.now() + S.remaining;
  S.raf = requestAnimationFrame(tick);
  spawn();
}

const MESSAGES = [
  [25, 'يا سلام عليك! أنت أسرع من البطة!'],
  [15, 'مش وحش.. بس البطة أسرع منك!'],
  [7, 'البطة محتاجة تديك فرصة تانية!'],
  [0, 'واضح إنك محتاج احتياطي زيادة!']
];

function finish() {
  clearAll();
  setState('result');
  const score = S.score;
  elMsg.textContent = MESSAGES.find(([min]) => score >= min)[1];
  const record = score > best && score > 0;
  if (record) { best = score; try { localStorage.setItem('mka-best', best); } catch (_) {} elBest.textContent = best; }
  elBestMsg.textContent = record ? 'رقم قياسي جديد!' : `أحسن نتيجة ليك: ${best}`;
  // count-up
  const t0 = performance.now(), dur = M.reduce ? 1 : 700;
  const up = now => { const k = Math.min(1, (now - t0) / dur); elFinal.textContent = Math.round(score * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(up); };
  requestAnimationFrame(up);
  setTimeout(() => btnAgain.focus({ preventScroll: true }), 350);
}

/* ---------- events ---------- */
duck.addEventListener('pointerdown', caught);
duck.addEventListener('click', e => e.preventDefault());
arena.addEventListener('pointerdown', missAt);
btnStart.addEventListener('click', start);
btnAgain.addEventListener('click', start);
btnShare.addEventListener('click', () => {
  const url = location.href.split('#')[0] + '#play';
  M.share({ title: 'الحق البطة!', text: `مسكت البطة ${S.score} مرة في 30 ثانية في «الحق البطة!» على موقع مع كامل احتياطي.. تقدر تغلبني؟`, url });
});
$('.screen__duck').addEventListener('click', () => M.quack(1.2));

const syncMute = () => { btnMute.setAttribute('aria-pressed', M.muted); btnMute.setAttribute('aria-label', M.muted ? 'تشغيل الصوت' : 'كتم الصوت'); };
btnMute.addEventListener('click', () => { M.muted = !M.muted; syncMute(); });
syncMute();

// pause while the tab is hidden so the 30 seconds stay fair
document.addEventListener('visibilitychange', () => {
  if (document.hidden && S.state === 'play') {
    S.remaining = Math.max(0, S.endAt - performance.now());
    cancelAnimationFrame(S.raf); clearTimeout(S.hideT); clearTimeout(S.nextT);
    if (S.move) S.move.cancel();
    S.catchable = false; duck.classList.remove('live');
    setState('paused');
  } else if (!document.hidden && S.state === 'paused') {
    setState('play'); S.endAt = performance.now() + S.remaining; S.raf = requestAnimationFrame(tick); spawn();
  }
});
addEventListener('resize', () => { if (S.state === 'play') measure(); });
measure();
})();
