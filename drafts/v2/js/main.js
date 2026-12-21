// Renders feeds from content.js, runs scroll animations and the glass tilt.
// Language: 'en' | 'pl', remembered between visits.
let LANG = localStorage.getItem('lang') || (navigator.language.startsWith('pl') ? 'pl' : 'en');
const t = (v) => (v && typeof v === 'object' ? (v[LANG] ?? v.en ?? '') : (v ?? ''));
const UI = {
  en: { enter: 'Enter →', code: 'Code on GitHub →', soon: 'in progress · ships with the site', gfxSub: '3D, motion, game marketing and brand identity.', itSub: 'QA, algorithms and web — real code from university projects and beyond.' },
  pl: { enter: 'Wejdź →', code: 'Kod na GitHubie →', soon: 'w trakcie · razem ze stroną', gfxSub: '3D, motion, grafika dla gier i identyfikacja marek.', itSub: 'QA, algorytmy i web — prawdziwy kod z projektów na studiach i nie tylko.' },
};
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Graphics ---------- */
function media(w) {
  const src = resolveSrc(w.src);
  if (w.type === 'video') {
    return `<video src="${src}" ${w.poster ? `poster="${resolveSrc(w.poster)}"` : ''} autoplay muted loop playsinline preload="metadata"></video>`;
  }
  return `<img loading="lazy" src="${src}" alt="${esc(t(w.title))}">`;
}
function work(w, cls = '', tilt = false) {
  return `<figure class="${cls} reveal">
    <div class="frame${tilt ? ' tilt' : ''}">${media(w)}${tilt ? '<i class="glare"></i>' : ''}</div>
    <figcaption class="cap"><div class="row"><span class="title">${esc(t(w.title))}</span><span class="meta">${esc(t(w.meta))}</span></div>
    ${t(w.text) ? `<div class="text">${esc(t(w.text))}</div>` : ''}</figcaption></figure>`;
}
function renderGraphics(root) {
  root.innerHTML = GRAPHICS.map((s) => {
    const head = `<div class="section-head reveal"><div class="kicker">${esc(s.kicker)}</div><h3>${esc(s.title)}</h3></div>`;
    let body = '';
    if (s.layout === 'sticky') {
      body = `<div class="sticky-wrap"><div class="sticky reveal"><div class="lead">${esc(t(s.lead))}</div><p>${esc(t(s.intro))}</p></div>
        <div class="stack">${s.items.map((w) => work(w)).join('')}</div></div>`;
    } else {
      body = (s.feature ? work(s.feature, 'feature', true) : '') +
        `<div class="masonry">${s.items.map((w) => work(w, 'item', true)).join('')}</div>`;
    }
    return `<section id="${s.id}" class="${s.glass ? 'glass' : ''}">${head}<div class="wrap">${body}</div></section>`;
  }).join('');
}

// Masonry: same order every time (1→2→3→1…), so items never jump between columns while images load
const colCount = (w) => Math.max(1, Math.min(3, Math.floor((w + 24) / (320 + 24))));
function layoutMasonry(force) {
  document.querySelectorAll('.masonry').forEach((m) => {
    const n = colCount(m.clientWidth);
    if (!force && +m.dataset.cols === n) return;
    const items = [...m.querySelectorAll('.item')];
    const cols = Array.from({ length: n }, () => Object.assign(document.createElement('div'), { className: 'col' }));
    items.forEach((it, i) => cols[i % n].appendChild(it));
    m.replaceChildren(...cols); m.dataset.cols = n;
  });
}
addEventListener('resize', () => layoutMasonry(false));

/* ---------- IT: tiny syntax highlighter (comments, strings, numbers, keywords) ---------- */
const KW = new Set(('if else for while return def import from in not and or class struct public private void int char string auto const new try catch throw ' +
  'using namespace template typename async await function var let do then fi done echo exit cd true false NULL nullptr test expect').split(' '));
const TOKEN = {
  slash: /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g,
  hash: /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g,
};
function highlight(code, lang) {
  const re = lang === 'py' || lang === 'sh' ? TOKEN.hash : TOKEN.slash;
  return code.split('\n').map((line, i) => {
    let out = '', last = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(line))) {
      out += esc(line.slice(last, m.index));
      const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : KW.has(m[4]) ? 'k' : '';
      out += cls ? `<span class="${cls}">${esc(m[0])}</span>` : esc(m[0]);
      last = re.lastIndex;
    }
    return `<span class="l" style="--i:${i}">${out + esc(line.slice(last))}</span>`;
  }).join('');
}
const RAW = 'https://raw.githubusercontent.com/wndrboii/portfolio/HEAD/';
const fileCache = new Map();
const getFile = (path) => { if (!fileCache.has(path)) fileCache.set(path, fetch(RAW + path).then((r) => (r.ok ? r.text() : Promise.reject(r.status)))); return fileCache.get(path); };
function dedent(lines) {
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
  return lines.map((l) => l.slice(pad)).join('\n').replace(/\t/g, '    ');
}
// Replaces the inline fallback snippet with lines from..to of the real file (if it loads)
async function loadCode(i, pre) {
  const p = IT[i], r = p.src; if (!r) return;
  try {
    const lines = (await getFile(r.path)).replace(/\r/g, '').split('\n').slice(r.from - 1, r.to);
    pre.style.counterReset = `ln ${r.from - 1}`;
    pre.firstElementChild.innerHTML = highlight(dedent(lines), p.lang);
    pre.closest('.code').querySelector('.range').textContent = `L${r.from}–${r.to}`;
  } catch { /* keep the inline snippet */ }
}
function renderIT(root) {
  root.innerHTML = `<div class="projects">${IT.map((p) => `
    <article class="proj reveal">
      <div class="about">
        <div class="tag">${esc(p.tag)}</div><h4>${esc(t(p.title))}</h4><p>${esc(t(p.text))}</p>
        ${p.link ? `<a class="link" href="${repoLink(p.link)}" target="_blank" rel="noopener">${UI[LANG].code}</a>` : ''}
        ${p.soon ? `<span class="soon">${UI[LANG].soon}</span>` : ''}
      </div>
      <div class="code"><div class="head"><span>${esc(p.file)}</span><span><span class="range"></span> ${esc(p.lang)}</span></div><pre><code>${highlight(p.code, p.lang)}</code></pre></div>
    </article>`).join('')}</div>`;
  root.querySelectorAll('.code pre').forEach((pre, i) => loadCode(i, pre));
}

/* ---------- Glass tilt: smooth (frame-rate independent lerp), follows the cursor ---------- */
// el: element that receives the CSS vars; zone: element whose pointer events drive it.
function glassTilt(el, zone, { max = 7, lift = 0 } = {}) {
  const cur = { rx: 0, ry: 0, z: 0, gx: -60, go: 0, mx: 50, my: 50 }, tgt = { ...cur };
  let raf = 0, last = 0;
  const step = (now) => {
    const k = 1 - Math.pow(1 - 0.12, Math.min(64, now - (last || now - 16.7)) / 16.7); last = now;
    let moving = false;
    for (const key in cur) { cur[key] += (tgt[key] - cur[key]) * k; if (Math.abs(tgt[key] - cur[key]) > 0.01) moving = true; }
    el.style.setProperty('--rx', cur.rx.toFixed(2) + 'deg');
    el.style.setProperty('--ry', cur.ry.toFixed(2) + 'deg');
    el.style.setProperty('--z', cur.z.toFixed(1) + 'px');
    el.style.setProperty('--gx', cur.gx.toFixed(1) + '%');
    el.style.setProperty('--go', cur.go.toFixed(3));
    el.style.setProperty('--mx', cur.mx.toFixed(1) + '%');
    el.style.setProperty('--my', cur.my.toFixed(1) + '%');
    raf = moving ? requestAnimationFrame(step) : 0; if (!moving) last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  zone.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    // The plate turns toward the cursor; the streak slides the same way
    tgt.ry = nx * max; tgt.rx = -ny * max; tgt.gx = nx * 20; tgt.z = lift; tgt.go = 1;
    tgt.mx = (nx + 1) * 50; tgt.my = (ny + 1) * 50; kick();
  });
  zone.addEventListener('pointerleave', () => { Object.assign(tgt, { rx: 0, ry: 0, z: 0, gx: -60, go: 0 }); kick(); }); // rim fades where it was
}

/* ---------- Home: fill the glass with an aligned copy of what is behind it ---------- */
function buildThrough() {
  document.querySelectorAll('.side').forEach((side) => {
    const stage = side.querySelector('.stage'), plate = side.querySelector('.plate');
    let th = plate.querySelector('.through');
    if (!th) {
      th = document.createElement('div'); th.className = 'through';
      stage.querySelectorAll(':scope > .bg, :scope > .code-bg').forEach((n) => th.appendChild(n.cloneNode(true)));
      plate.prepend(th);
      // Keep the aura inside the glass in step with the one behind it
      const src = stage.getAnimations({ subtree: true }).filter((a) => !th.contains(a.effect.target));
      th.getAnimations({ subtree: true }).forEach((a, i) => { if (src[i]) a.currentTime = src[i].currentTime; });
    }
    // offsetLeft/Top ignore transforms, so this stays correct while the plate tilts
    const lens = plate.parentElement;
    Object.assign(th.style, { left: -lens.offsetLeft - 1 + 'px', top: -lens.offsetTop - 1 + 'px', width: stage.offsetWidth + 'px', height: stage.offsetHeight + 'px',
      transformOrigin: `${lens.offsetLeft + lens.offsetWidth / 2}px ${lens.offsetTop + lens.offsetHeight / 2}px` });
  });
}

/* ---------- Render + scroll animations ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.12 });
let frames = [];

function render(first) {
  document.documentElement.lang = LANG;
  const g = document.getElementById('graphics-feed'); if (g) { renderGraphics(g); layoutMasonry(true); }
  const it = document.getElementById('it-feed'); if (it) renderIT(it);
  if (first) document.querySelectorAll('.code-bg').forEach((bg) => { bg.textContent = IT.map((p) => p.code).join('\n\n'); });
  if (first && document.querySelector('.split')) { buildThrough(); addEventListener('resize', buildThrough); }
  document.querySelectorAll('[data-ui]').forEach((el) => { el.textContent = UI[LANG][el.dataset.ui]; });
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent.toLowerCase() === LANG)));
  // Reveal on scroll; on language switch show everything at once (no re-animation)
  document.querySelectorAll('.reveal').forEach((el) => (first ? io.observe(el) : el.classList.add('in')));
  frames = [...document.querySelectorAll('.frame > img, .frame > video')];
  if (canHover && !reduce) {
    document.querySelectorAll('.frame.tilt').forEach((f) => glassTilt(f, f, { max: f.closest('.feature') ? 3 : 8, lift: 18 }));
    if (first) document.querySelectorAll('.lens[data-tilt]').forEach((l) => glassTilt(l, l.closest('.side'), { max: 9, lift: 60 }));
  }
  tick();
}

// Gentle parallax inside frames
function tick() {
  if (reduce) return;
  const h = innerHeight;
  for (const m of frames) {
    const r = m.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > h) continue;
    const p = (r.top + r.height / 2 - h / 2) / h;
    m.style.transform = `scale(1.08) translateY(${(p * -3.5).toFixed(2)}%)`;
  }
}
let ticking = false;
if (!reduce) addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; tick(); }); } }, { passive: true });

// Sounds start on press (pointerdown), not on 'click', which fires only on release and felt late.
// Keyboard activation (and el.click()) has no pointerdown: its click has detail === 0, so it plays there.
// A press handled late (main thread was busy) is skipped: a late sound feels worse than none.
const STALE_MS = 120;
let leaving = false; // set once home starts navigating away: no second sound / second navigation
const fresh = (e) => performance.now() - e.timeStamp < STALE_MS;
function pressSound(el, name) {
  el.addEventListener('pointerdown', (e) => { if (e.button === 0 && !leaving && fresh(e)) Sound.play(name); });
  el.addEventListener('click', (e) => { if (e.detail === 0 && !leaving && fresh(e)) Sound.play(name); });
}

document.querySelectorAll('.lang button').forEach((b) => pressSound(b, 'switch'));
document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => {
  LANG = b.textContent.toLowerCase(); localStorage.setItem('lang', LANG); render(false);
}));

// Home: choosing Graphics / IT plays "click"; navigation waits until the click has finished sounding.
// Cmd/Ctrl/Shift/Alt clicks keep the browser's behaviour (new tab, window, download).
document.querySelectorAll('.split .side').forEach((a) => {
  // If this press is the visitor's first gesture, the background loop would start right now and be
  // cut a moment later (a short blip of it). Cancel it while it has not been heard yet.
  a.addEventListener('pointerdown', () => Sound.cancelPending());
  pressSound(a, 'click');
  a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab / window / download: browser default
    e.preventDefault();
    if (leaving) return;
    leaving = true;
    const wait = Math.min(400, Sound.remaining('click') * 1000 + 20);
    Sound.stop(Math.max(0.06, wait / 1000)); // background fades out together with the click
    setTimeout(() => { location.href = a.href; }, wait);
  });
});

// Home only: background loop until the visitor leaves. It starts with the first gesture
// (browser rule); a gesture anywhere except the two halves re-arms it if it was cancelled.
if (document.querySelector('.split')) {
  const arm = (e) => { if (!leaving && !(e.target.closest && e.target.closest('.split .side'))) Sound.loop('fon'); };
  Sound.loop('fon');
  addEventListener('pointerdown', arm, true);
  addEventListener('keydown', arm, true);
  addEventListener('pageshow', (e) => { if (e.persisted) { leaving = false; Sound.loop('fon'); } });
  addEventListener('pagehide', () => Sound.stop(0));
}
render(true);
