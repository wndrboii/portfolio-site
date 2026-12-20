// Renders feeds from content.js and runs scroll animations.
// Language: 'en' | 'pl', remembered between visits.
let LANG = localStorage.getItem('lang') || (navigator.language.startsWith('pl') ? 'pl' : 'en');
const t = (v) => (v && typeof v === 'object' ? (v[LANG] ?? v.en ?? '') : (v ?? ''));
const UI = {
  en: { enter: 'Enter →', code: 'Code on GitHub →', gfxSub: '3D, motion, game marketing and brand identity.', itSub: 'QA, algorithms and web — projects from university and beyond.' },
  pl: { enter: 'Wejdź →', code: 'Kod na GitHubie →', gfxSub: '3D, motion, grafika dla gier i identyfikacja marek.', itSub: 'QA, algorytmy i web — projekty ze studiów i nie tylko.' },
};
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function media(w) {
  const src = resolveSrc(w.src);
  if (w.type === 'video') {
    return `<video src="${src}" ${w.poster ? `poster="${resolveSrc(w.poster)}"` : ''} autoplay muted loop playsinline preload="metadata"></video>`;
  }
  return `<img loading="lazy" src="${src}" alt="${esc(t(w.title))}">`;
}
function work(w, cls = '') {
  return `<figure class="${cls} reveal">
    <div class="frame">${media(w)}</div>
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
      body = (s.feature ? work(s.feature, 'feature') : '') +
        `<div class="masonry">${s.items.map((w) => work(w, 'item')).join('')}</div>`;
    }
    return `<section id="${s.id}" class="${s.glass ? 'glass' : ''}">${head}<div class="wrap">${body}</div></section>`;
  }).join('');
}

function renderIT(root) {
  root.innerHTML = `<div class="projects">${IT.map((p) => `
    <article class="proj ${p.wide ? 'wide' : ''} reveal">
      <div class="tag">${esc(p.tag)}</div><h4>${esc(t(p.title))}</h4><p>${esc(t(p.text))}</p>
      ${p.link ? `<a class="link" href="${repoLink(p.link)}" target="_blank" rel="noopener">${UI[LANG].code}</a>` : ''}
    </article>`).join('')}</div>`;
}

const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.12 });
let frames = [];

function render(first) {
  document.documentElement.lang = LANG;
  const g = document.getElementById('graphics-feed'); if (g) renderGraphics(g);
  const it = document.getElementById('it-feed'); if (it) renderIT(it);
  document.querySelectorAll('[data-ui]').forEach((el) => { el.textContent = UI[LANG][el.dataset.ui]; });
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent.toLowerCase() === LANG)));
  // Reveal on scroll; on language switch show everything at once (no re-animation)
  document.querySelectorAll('.reveal').forEach((el) => (first ? io.observe(el) : el.classList.add('in')));
  frames = [...document.querySelectorAll('.frame > img, .frame > video')];
  tick();
}

// Gentle parallax inside frames
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
if (!reduce) addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });

document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => {
  LANG = b.textContent.toLowerCase(); localStorage.setItem('lang', LANG); render(false);
}));
render(true);
