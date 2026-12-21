// Renders feeds from content.js, runs scroll animations and the glass tilt.
// Language: 'en' | 'pl', remembered between visits.
let LANG = localStorage.getItem('lang') || (navigator.language.startsWith('pl') ? 'pl' : 'en');
const t = (v) => (v && typeof v === 'object' ? (v[LANG] ?? v.en ?? '') : (v ?? ''));
const UI = {
  en: { enter: 'Enter →', code: 'Code on GitHub →', soon: 'in progress · ships with the site', gfxSub: '3D, motion, game marketing and brand identity.', itSub: 'QA, algorithms and web — real code from university projects and beyond.',
    about: 'About', tools: 'Tools', exp: 'Experience', contact: 'Contact', copy: 'Click to copy', write: 'Click to write', copied: 'Copied to clipboard', email: 'Email', github: 'GitHub' },
  pl: { enter: 'Wejdź →', code: 'Kod na GitHubie →', soon: 'w trakcie · razem ze stroną', gfxSub: '3D, motion, grafika dla gier i identyfikacja marek.', itSub: 'QA, algorytmy i web — prawdziwy kod z projektów na studiach i nie tylko.',
    about: 'O mnie', tools: 'Narzędzia', exp: 'Doświadczenie', contact: 'Kontakt', copy: 'Kliknij, aby skopiować', write: 'Kliknij, aby napisać', copied: 'Skopiowano do schowka', email: 'E-mail', github: 'GitHub' },
};
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const narrow = matchMedia('(max-width: 760px)'); // phone layout, same breakpoint as the CSS

/* ---------- Graphics ---------- */
function media(w) {
  const src = resolveSrc(w.src);
  if (w.type === 'video') {
    return `<video aria-label="${esc(t(w.title))}" src="${src}" ${w.poster ? `poster="${resolveSrc(w.poster)}"` : ''} muted loop playsinline preload="metadata"></video>`;
  }
  return `<img loading="lazy" src="${src}" alt="${esc(t(w.title))}">`;
}
function work(w, cls = '', tilt = false) {
  return `<figure class="${cls} reveal">
    <div class="frame${tilt ? ' tilt' : ''}">${media(w)}${tilt ? '<i class="glare"></i>' : ''}</div>
    <figcaption class="cap"><div class="row"><span class="title">${esc(t(w.title))}</span><span class="meta">${esc(t(w.meta))}</span></div>
    ${t(w.text) ? `<div class="text">${esc(t(w.text))}</div>` : ''}</figcaption></figure>`;
}
const pad2 = (n) => String(n).padStart(2, '0');
// 3D: text beside the work (sides alternate); desktop folds them into a compact strip (see spreadsScroll). data-accent tints the whole page while it is in view.
function spread(w, i, n) {
  return `<article class="spread${i % 2 ? ' flip' : ''}" data-accent="${esc(w.accent || '')}">
    <div class="sp-media reveal"><div class="sp-fold"><div class="sp-unfold"><div class="frame tilt">${media(w)}<i class="glare"></i></div></div></div></div>
    <div class="sp-text reveal"><div class="num">${pad2(i + 1)} / ${pad2(n)}</div><h4 class="serif">${esc(t(w.title))}</h4>
      <div class="meta">${esc(t(w.meta))}</div>${t(w.text) ? `<p>${esc(t(w.text))}</p>` : ''}</div></article>`;
}
// Branding: magazine spreads — big work on one side, huge serif name on the other.
function editorial(w, i) {
  return `<article class="ed${i % 2 ? ' flip' : ''}">
    <div class="ed-media reveal"><div class="frame tilt">${media(w)}<i class="glare"></i></div></div>
    <div class="ed-text reveal"><div class="num">${pad2(i + 1)}</div><h4 class="serif">${esc(t(w.title))}</h4>
      <div class="meta">${esc(t(w.meta))}</div>${t(w.text) ? `<p>${esc(t(w.text))}</p>` : ''}</div></article>`;
}
// Games: a deck of cards. The section is pinned; scrolling throws the top banner up and away, revealing the next.
// The caption on the left follows the card on top. Phones / reduced motion: a plain list (CSS), nothing here runs.
function deck(s) {
  const n = s.items.length;
  return `<div class="deck"><div class="deck-sticky">
    <div class="deck-side">
      <div class="lead serif">${esc(t(s.lead))}</div><p class="deck-intro">${esc(t(s.intro))}</p>
      <div class="deck-caps">${s.items.map((w, i) => `<div class="deck-cap${i ? '' : ' on'}"><div class="num">${pad2(i + 1)} / ${pad2(n)}</div>
        <div class="title">${esc(t(w.title))}</div><div class="meta">${esc(t(w.meta))}</div><p>${esc(t(w.text))}</p></div>`).join('')}</div>
    </div>
    <div class="deck-stack"><div class="deck-pile">
      ${s.cloud ? `<img class="deck-cloud" src="${resolveSrc(s.cloud)}" alt="" aria-hidden="true">` : ''}
      ${s.items.map((w, i) => `<figure class="deck-card" style="z-index:${n - i}">
      <div class="frame">${media(w).replace('loading="lazy"', i < 3 ? 'loading="eager"' : 'loading="lazy"')}</div>
      <figcaption class="cap"><div class="row"><span class="title">${esc(t(w.title))}</span><span class="meta">${esc(t(w.meta))}</span></div>
        <div class="text">${esc(t(w.text))}</div></figcaption></figure>`).join('')}</div></div>
  </div></div>`;
}
function renderGraphics(root) {
  root.innerHTML = GRAPHICS.map((s) => {
    const task = s.task ? `<div class="task"><div class="meta">${esc(t(s.task.meta))}</div><p>${esc(t(s.task.text))}</p></div>` : '';
    const head = `<div class="section-head reveal"><div class="kicker">${esc(s.kicker)}</div><h3>${esc(s.title)}</h3>${task}</div>`;
    let body = '';
    if (s.layout === 'deck') body = deck(s);
    else if (s.layout === 'editorial') body = `<div class="eds">${s.items.map(editorial).join('')}</div>`;
    else {
      const all = s.feature ? [s.feature, ...s.items] : s.items;
      body = `<div class="spreads">${all.map((w, i) => spread(w, i, all.length)).join('')}</div>`;
    }
    return `<section id="${s.id}" class="sec-${s.layout}">${head}${body}</section>`;
  }).join('');
  initDeck(root.querySelector('.deck'));
  initSpreads();
}

// Deck: each card gets STEP of scroll. Card i: below 0 it waits in the pile, 0..1 it flies off, past 1 it is gone.
let dk = null;
const motionOK = () => !reduce && innerWidth > 760 && innerHeight >= 620; // landscape phones / short windows get the plain list
const DECK_STEP = 0.7; // screens of scroll per card
function initDeck(el) {
  dk = el ? { el, cards: [...el.querySelectorAll('.deck-card')], caps: [...el.querySelectorAll('.deck-cap')], cloud: el.querySelector('.deck-cloud'), active: 0, on: false, vh: 0 } : null;
  deckMeasure();
}
function deckMeasure() {
  if (!dk) return;
  dk.on = motionOK();
  dk.el.classList.toggle('pinned', dk.on);
  if (!dk.on) { dk.el.style.height = ''; dk.cards.forEach((c) => { c.style.transform = ''; c.style.opacity = ''; c.style.visibility = ''; }); if (dk.cloud) dk.cloud.style.opacity = ''; return; }
  // Stage is 100svh: measure it (stable) rather than innerHeight, which jumps as mobile toolbars collapse
  dk.vh = dk.el.querySelector('.deck-sticky').offsetHeight || innerHeight;
  dk.el.style.height = ((dk.cards.length - 1) * DECK_STEP + 1) * dk.vh + 'px';
  deckScroll();
}
function deckScroll() {
  if (!dk || !dk.on) return;
  const r = dk.el.getBoundingClientRect();
  // No early exit off-screen: a fast jump past the section must still park the cards (else a flown card stays mid-air)
  const P = Math.max(0, Math.min(dk.cards.length - 1, -r.top / (DECK_STEP * dk.vh)));
  dk.cards.forEach((c, i) => {
    const l = Math.min(1, P - i); // gone cards stop at the end of their flight
    let tf, op = 1;
    if (l <= 0) { const d = Math.min(-l, 3); tf = `translate3d(0,${(-d * 22).toFixed(1)}px,0) scale(${(1 - d * 0.05).toFixed(4)})`; op = d > 2.5 ? 3 - d : 1; }
    else { const e = l * l; tf = `translate3d(${(e * 6).toFixed(2)}vw,${(-e * 115).toFixed(2)}svh,0) rotate(${(-l * 9).toFixed(2)}deg)`; op = Math.max(0, 1 - Math.max(0, l - 0.7) / 0.3); }
    const o = op.toFixed(3);
    if (c.style.opacity !== o || c.style.transform !== tf) { c.style.transform = tf; c.style.opacity = o; c.style.visibility = op ? '' : 'hidden'; }
  });
  // Cloud appears and leaves softly with the section
  if (dk.cloud) { const f = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.4), r.bottom / (innerHeight * 0.4))); dk.cloud.style.opacity = (f * 0.92).toFixed(3); }
  const a = Math.min(dk.cards.length - 1, Math.round(P));
  if (a !== dk.active) { dk.caps[dk.active].classList.remove('on'); dk.caps[a].classList.add('on'); dk.active = a; }
}
addEventListener('resize', () => { deckMeasure(); spreadsMeasure(); });

// 3D: compact strip. Every work gets a short slot so the neighbours peek in above and below; the one nearest the
// middle of the screen opens up. Folding is transform-only (outer box squashed with overflow hidden, inner box
// stretched back), so it stays on the compositor — clip-path repainted the images every frame and stuttered.
// e: 0 folded … 1 open. Text reads it as --e.
let sps = [];
const FOLD = 0.68; // share of the height hidden when folded
function initSpreads() {
  sps = [...document.querySelectorAll('.spreads .spread')].map((el) => ({ el, media: el.querySelector('.sp-media'),
    fold: el.querySelector('.sp-fold'), unfold: el.querySelector('.sp-unfold'), text: el.querySelector('.sp-text'), e: -1 }));
  spreadsMeasure();
}
function spreadsMeasure() {
  const on = motionOK();
  document.querySelectorAll('.spreads').forEach((el) => el.classList.toggle('compact', on));
  if (!on) sps.forEach((p) => { p.e = -1; p.fold.style.transform = p.unfold.style.transform = p.fold.style.opacity = p.media.style.zIndex = ''; p.fold.classList.remove('open'); p.text.style.removeProperty('--e'); });
  else spreadsScroll();
}
function spreadsScroll() {
  if (!sps.length || !motionOK()) return;
  const mid = innerHeight / 2;
  const rs = sps.map((p) => p.el.getBoundingClientRect()); // read all first, then write (no forced reflow per spread)
  sps.forEach((p, i) => {
    const r = rs[i];
    if (r.bottom < -innerHeight * 0.5 || r.top > innerHeight * 1.5) return;
    const d = Math.abs(r.top + r.height / 2 - mid) / r.height;
    const x = Math.max(0, Math.min(1, 1 - d));
    const e = Math.round(x * x * (3 - 2 * x) * 200) / 200; // smoothstep, quantised: no writes for sub-pixel changes
    if (e === p.e) return;
    p.e = e;
    const open = e > 0.99;
    // Fully open: no transforms at all, so the work renders and tilts exactly like the Branding ones
    // (a leftover scale kept a low-res raster and flattened the glass tilt)
    p.fold.classList.toggle('open', open);
    if (open) { p.fold.style.transform = p.unfold.style.transform = ''; p.fold.style.opacity = ''; }
    else {
      const sx = 0.84 + e * 0.16, fy = 1 - FOLD * (1 - e);
      p.fold.style.transform = `scale(${sx.toFixed(4)},${(sx * fy).toFixed(4)})`;
      p.unfold.style.transform = `scaleY(${(1 / fy).toFixed(4)})`;
      p.fold.style.opacity = (0.4 + e * 0.6).toFixed(3);
    }
    p.media.style.zIndex = e > 0.5 ? 3 : 1;
    p.text.style.setProperty('--e', e);
  });
}

// Videos play only while on screen: several 1080p loops decoding at once made the whole page stutter.
const vio = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
}), { rootMargin: '200px 0px' });

// Page colour follows the 3D work in the middle of the screen (deep tone of its accent); black elsewhere.
const PAGE_BG = '#050505';
// The colour lives on a fixed full-screen layer and on the nav only. Animating it on <body> (inherited) restyled
// the whole page every frame of the 1.2 s fade.
let tintLayer = null;
const tintEls = () => {
  if (!tintLayer) { tintLayer = document.createElement('div'); tintLayer.className = 'page-tint'; tintLayer.setAttribute('aria-hidden', 'true'); document.body.prepend(tintLayer); }
  return [tintLayer, document.querySelector('.nav')].filter(Boolean);
};
let pageBg = PAGE_BG;
function tintPage() {
  const spreads = document.querySelectorAll('.spread[data-accent]'); if (!spreads.length) return;
  const mid = innerHeight / 2;
  let c = PAGE_BG;
  for (const a of spreads) { const r = a.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) { c = a.dataset.accent || PAGE_BG; break; } }
  if (c !== pageBg) { pageBg = c; tintEls().forEach((el) => el.style.setProperty('--pagebg', c)); }
}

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
function glassTilt(el, zone, { max = 7, lift = 0, skip = () => false } = {}) {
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
    if (skip()) return;
    const r = el.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    // The plate turns toward the cursor; the streak slides the same way
    tgt.ry = nx * max; tgt.rx = -ny * max; tgt.gx = nx * 20; tgt.z = lift; tgt.go = 1;
    tgt.mx = (nx + 1) * 50; tgt.my = (ny + 1) * 50; kick();
  });
  zone.addEventListener('pointerleave', () => { Object.assign(tgt, { rx: 0, ry: 0, z: 0, gx: -60, go: 0 }); kick(); }); // rim fades where it was
}

/* ---------- Home on a phone: no hover, so the glass slowly "breathes" (Brief #62) ----------
   One clock drives both lenses with the same angles. Their transform-origin is the shared seam,
   so the two pieces tilt as one plate. The light (--mx) is placed in band space: the gfx piece
   is the left half of the band, the it piece the right half, so it slides across the seam. */
function glassBreathe(lenses) {
  let raf = 0, t0 = 0;
  const loop = (now) => {
    if (!narrow.matches) { raf = 0; lenses.forEach((l) => ['--rx', '--ry', '--z', '--go'].forEach((v) => l.style.removeProperty(v))); return; }
    t0 = t0 || now;
    const t = now / 1000, fade = Math.min(1, (now - t0) / 1500); // ease in from flat
    const rx = Math.sin(t * 0.8) * 4 * fade, ry = Math.sin(t * 0.55 + 1) * 6 * fade;
    const bx = 0.5 - 0.35 * Math.sin(t * 0.55 + 1), my = 50 + 25 * Math.sin(t * 0.8); // light faces the raised edge
    const go = (0.55 + 0.2 * Math.sin(t * 0.4)) * fade;
    lenses.forEach((l) => {
      const part = l.closest('.it') ? 1 : 0;
      l.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      l.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      l.style.setProperty('--z', '0px');
      l.style.setProperty('--go', go.toFixed(3));
      l.style.setProperty('--mx', ((bx * 2 - part) * 100).toFixed(1) + '%');
      l.style.setProperty('--my', my.toFixed(1) + '%');
    });
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (narrow.matches && !raf) { t0 = 0; raf = requestAnimationFrame(loop); } };
  narrow.addEventListener('change', start); start();
}

/* ---------- Home: fill the glass with an aligned copy of what is behind it ----------
   Desktop: each glass shows a copy of its own half. Phone (Brief #62): both pieces show a copy of
   the whole screen (eye | divider | code), so the frost blurs the divider too and the two pieces
   read as one plate of frosted glass. */
function buildThrough() {
  const one = narrow.matches, split = document.querySelector('.split');
  const stages = [...split.querySelectorAll('.side > .stage')];
  const pos = (el) => { let x = 0, y = 0; for (let n = el; n && n !== split; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x, y]; };
  document.querySelectorAll('.side').forEach((side) => {
    const stage = side.querySelector('.stage'), plate = side.querySelector('.plate'), lens = plate.parentElement;
    const srcs = one ? stages : [stage];
    let th = plate.querySelector('.through');
    if (th && th.dataset.one !== String(one)) { th.remove(); th = null; } // layout switched
    if (!th) {
      th = document.createElement('div'); th.className = 'through'; th.dataset.one = String(one);
      srcs.forEach((st) => {
        const host = one ? document.createElement('div') : th;
        if (one) { host.className = 'th-layer' + (st.closest('.it') ? ' th-it' : ''); th.appendChild(host); }
        st.querySelectorAll(':scope > .bg, :scope > .code-bg').forEach((n) => host.appendChild(n.cloneNode(true)));
      });
      plate.prepend(th);
      // Keep the aura inside the glass in step with the one behind it
      const anims = srcs.flatMap((st) => st.getAnimations({ subtree: true })).filter((a) => !th.contains(a.effect.target));
      th.getAnimations({ subtree: true }).forEach((a, i) => { if (anims[i]) a.currentTime = anims[i].currentTime; });
    }
    // offsetLeft/Top ignore transforms, so this stays correct while the plate tilts
    const w = lens.offsetWidth, h = lens.offsetHeight;
    if (one) {
      const [lx, ly] = pos(lens);
      th.querySelectorAll('.th-layer').forEach((layer, i) => {
        const [sx, sy] = pos(stages[i]);
        Object.assign(layer.style, { left: sx + 'px', top: sy + 'px', width: stages[i].offsetWidth + 'px', height: stages[i].offsetHeight + 'px' });
      });
      // Both pieces magnify around the middle of the seam, so their copies line up there
      const ox = side.classList.contains('gfx') ? w : 0;
      Object.assign(th.style, { left: -lx - 1 + 'px', top: -ly - 1 + 'px', width: split.offsetWidth + 'px', height: split.offsetHeight + 'px',
        transformOrigin: `${lx + ox}px ${ly + h / 2}px` });
    } else {
      Object.assign(th.style, { left: -lens.offsetLeft - 1 + 'px', top: -lens.offsetTop - 1 + 'px', width: stage.offsetWidth + 'px', height: stage.offsetHeight + 'px',
        transformOrigin: `${lens.offsetLeft + w / 2}px ${lens.offsetTop + h / 2}px` });
    }
  });
}

/* ---------- Graphics: about, tools, experience drum, "selected work" divider, contact ---------- */
const icon = (name) => (window.TOOL_ICONS && TOOL_ICONS[name] ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TOOL_ICONS[name]}"/></svg>` : '');
// Last word in italic serif: "Selected <em>work</em>"
const emLast = (str) => esc(str).replace(/(\S+)$/, '<em>$1</em>');
function marquee(itemsHtml, { rev = false, dur = 48, label = '' } = {}) {
  return `<div class="marquee${rev ? ' rev' : ''}" style="--dur:${dur}s"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}><div class="track"${label ? ' aria-hidden="true"' : ''}>${itemsHtml}${itemsHtml}</div></div>`;
}
function renderProfile(root) {
  const P = window.PROFILE; if (!P) return;
  const [first, ...rest] = P.name.split(' ');
  const toolHtml = (list) => list.map((n) => `<span class="tool">${icon(n)}${esc(n)}</span>`).join('');
  const tools = [...P.tools, ...P.tools]; // twice per half: wide screens never see the end of the row
  const shifted = [...P.tools.slice(3), ...P.tools.slice(0, 3)];
  root.innerHTML = `
  <section class="blk about-me" aria-label="${UI[LANG].about}">
    <div class="about-grid">
      <div class="about-main reveal"><div class="kicker-sm">${UI[LANG].about}</div>
        <h2 class="serif">${esc(first)} <em>${esc(rest.join(' '))}</em></h2>
        <div class="role">${esc(t(P.role))}</div><p>${esc(t(P.about))}</p></div>
      <dl class="facts reveal">
        ${P.facts.map((f) => `<div><dt>${esc(t(f.label))}</dt><dd>${esc(t(f.value))}</dd></div>`).join('')}
        <div><dt>${UI[LANG].contact}</dt><dd><a href="mailto:${esc(P.email)}">${esc(P.email)}</a> · <a href="${esc(P.github)}" target="_blank" rel="noopener">${UI[LANG].github}</a></dd></div>
      </dl>
    </div>
  </section>
  <section class="tools" aria-label="${UI[LANG].tools}">
    <div class="kicker-sm reveal">${UI[LANG].tools}</div>
    ${marquee(toolHtml(tools), { label: P.tools.join(', ') })}
    ${marquee(toolHtml([...shifted, ...shifted]), { rev: true, dur: 56 })}
  </section>
  <section class="blk exp" aria-label="${UI[LANG].exp}">
    <div class="exp-grid">
      <div class="reveal"><div class="kicker-sm">${UI[LANG].exp}</div><h2 class="serif">${emLast(UI[LANG].exp)}</h2></div>
      <div class="drum${reduce ? ' static' : ''}"><ol>${P.timeline.map((e) => `
        <li><span class="yr">${esc(t(e.year))}</span><div><h4>${esc(e.title)}</h4><div class="role">${esc(t(e.role))}</div><div class="txt">${esc(t(e.text))}</div></div></li>`).join('')}
      </ol></div>
    </div>
  </section>
  <div class="divider" aria-hidden="true">${marquee(`<span>${emLast(t(P.marquee))}</span>`.repeat(4), { dur: 36 })}</div>`;
  initMarquees(root);
  initDrum(root.querySelector('.drum'));
}
const canCopy = () => !!(navigator.clipboard && window.isSecureContext);
function renderContact(root) {
  const P = window.PROFILE; if (!P) return;
  root.innerHTML = `<section class="contact" aria-label="${UI[LANG].contact}">
    <div class="kicker-sm reveal">${UI[LANG].contact}</div>
    <button class="email serif reveal" type="button" aria-describedby="copy-hint" aria-label="${esc(P.email)}">${esc(P.email).replace(/\d+/g, '<span class="num">$&</span>')}</button>
    <div class="hint" id="copy-hint" aria-live="polite">${canCopy() ? UI[LANG].copy : UI[LANG].write}</div>
    <a class="gh" href="${esc(P.github)}" target="_blank" rel="noopener">${UI[LANG].github} →</a></section>`;
  const btn = root.querySelector('.email'), hint = root.querySelector('.hint');
  pressSound(btn, 'blob');
  let timer = 0;
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(P.email); }
    catch { location.href = `mailto:${P.email}`; return; } // no clipboard (old browser / no permission): open mail app instead
    hint.textContent = UI[LANG].copied; clearTimeout(timer);
    timer = setTimeout(() => { hint.textContent = UI[LANG].copy; }, 2200);
  });
}

// Marquee speed eases down on hover and back up on leave (playbackRate, so no jump in position)
function initMarquees(root) {
  if (reduce) return;
  root.querySelectorAll('.marquee').forEach((m) => {
    const anim = m.querySelector('.track').getAnimations()[0]; if (!anim) return;
    let rate = 1, target = 1, raf = 0;
    const step = () => {
      rate += (target - rate) * 0.08;
      if (Math.abs(target - rate) < 0.005) rate = target;
      anim.updatePlaybackRate ? anim.updatePlaybackRate(rate) : (anim.playbackRate = rate);
      raf = rate === target ? 0 : requestAnimationFrame(step);
    };
    const go = (v) => { target = v; if (!raf) raf = requestAnimationFrame(step); };
    m.addEventListener('pointerenter', () => go(0.2));
    m.addEventListener('pointerleave', () => go(1));
  });
}

// Experience drum: entries sit on a cylinder; page scroll turns it (no pinning).
// pos 0..n-1 follows the drum's position in the viewport, smoothed with a lerp.
// A short tick sounds when a new entry reaches the centre.
let drum = null;
function initDrum(el) {
  drum = null;
  if (!el || reduce) return;
  const items = [...el.querySelectorAll('li')];
  drum = { el, items, pos: 0, target: 0, active: -1, raf: 0, last: 0 };
  drumTarget(); drum.pos = drum.target; drumPaint(true);
}
function drumTarget() {
  const r = drum.el.getBoundingClientRect(), h = innerHeight;
  const c = r.top + r.height / 2;
  const p = Math.max(0, Math.min(1, (h * 0.85 - c) / (h * 0.5)));
  drum.target = p * (drum.items.length - 1);
}
function drumPaint(silent) {
  const d = drum, small = innerWidth <= 760;
  const R = small ? 190 : 220, STEP = small ? 38 : 35;
  d.items.forEach((li, i) => {
    const a = (i - d.pos) * STEP;
    const vis = Math.abs(a) < 95;
    if (!vis) { li.style.opacity = '0'; return; } // opacity only: entry stays readable for screen readers / find
    const cos = Math.cos((a * Math.PI) / 180);
    li.style.transform = `translateZ(${-R}px) rotateX(${(-a).toFixed(2)}deg) translateZ(${R}px)`;
    li.style.opacity = (Math.max(0, cos) ** 6 * 0.8 + Math.max(0, 1 - Math.abs(a) / STEP) * 0.2).toFixed(3);
  });
  const act = Math.round(d.pos);
  if (act !== d.active) {
    if (d.active !== -1 && !silent) Sound.tick();
    d.active = act;
    d.items.forEach((li, i) => li.classList.toggle('on', i === act));
  }
}
function drumStep(now) {
  const d = drum; if (!d) return;
  const k = 1 - Math.pow(1 - 0.14, Math.min(64, now - (d.last || now - 16.7)) / 16.7); d.last = now;
  d.pos += (d.target - d.pos) * k;
  if (Math.abs(d.target - d.pos) < 0.002) d.pos = d.target;
  drumPaint(false);
  d.raf = d.pos === d.target ? 0 : requestAnimationFrame(drumStep);
  if (!d.raf) d.last = 0;
}
function drumScroll() {
  if (!drum) return;
  drumTarget();
  if (drum.target !== drum.pos && !drum.raf) drum.raf = requestAnimationFrame(drumStep);
}

/* ---------- Render + scroll animations ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.12 });
let frames = [];

function render(first) {
  document.documentElement.lang = LANG;
  const gp = document.getElementById('gfx-profile'); if (gp) renderProfile(gp);
  const g = document.getElementById('graphics-feed'); if (g) renderGraphics(g);
  const gc = document.getElementById('gfx-contact'); if (gc) renderContact(gc);
  const it = document.getElementById('it-feed'); if (it) renderIT(it);
  if (first) document.querySelectorAll('.code-bg').forEach((bg) => { bg.textContent = IT.map((p) => p.code).join('\n\n'); });
  if (first && document.querySelector('.split')) { buildThrough(); addEventListener('resize', buildThrough); }
  document.querySelectorAll('[data-ui]').forEach((el) => { el.textContent = UI[LANG][el.dataset.ui]; });
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent.toLowerCase() === LANG)));
  // Reveal on scroll; on language switch show everything at once (no re-animation)
  document.querySelectorAll('.reveal').forEach((el) => (first ? io.observe(el) : el.classList.add('in')));
  // Same parallax for every work (3D and Branding alike); deck cards fly on their own
  frames = [...document.querySelectorAll('.frame > img, .frame > video')].filter((m) => !m.closest('.deck-card'));
  vio.disconnect(); // language switch rebuilt the DOM: drop the old videos
  document.querySelectorAll('.frame > video').forEach((v) => vio.observe(v));
  if (canHover && !reduce) {
    document.querySelectorAll('.frame.tilt').forEach((f) => glassTilt(f, f, { max: f.closest('.feature') ? 3 : 8, lift: 18 }));
    // On the narrow layout the halves form one plate, so they breathe together instead
    if (first) document.querySelectorAll('.lens[data-tilt]').forEach((l) => glassTilt(l, l.closest('.side'), { max: 9, lift: 60, skip: () => narrow.matches }));
  }
  if (first && !reduce) { const lenses = [...document.querySelectorAll('.lens[data-tilt]')]; if (lenses.length) glassBreathe(lenses); }
  tick();
}

// Gentle parallax inside frames; ghost eye fades out; drum follows the scroll
const ghost = document.querySelector('.ghost-eye');
let lastGhost = '';
function tick() {
  tintPage(); // colour follows the work even with reduced motion (the change is then instant)
  if (reduce) return;
  const h = innerHeight;
  if (ghost) { const g = Math.max(0, 1 - scrollY / (h * 0.8)).toFixed(3); if (g !== lastGhost) { lastGhost = g; ghost.style.setProperty('--ghost', g); } }
  drumScroll();
  deckScroll();
  spreadsScroll();
  const fr = frames.map((m) => m.parentElement.getBoundingClientRect());
  frames.forEach((m, i) => {
    const r = fr[i];
    if (r.bottom < 0 || r.top > h) return;
    const p = (r.top + r.height / 2 - h / 2) / h;
    m.style.transform = `scale(1.08) translateY(${(p * -3.5).toFixed(2)}%)`;
  });
}
let ticking = false;
if (!reduce) addEventListener('resize', () => { if (drum) { drumPaint(true); drumScroll(); } }); // repaint for the new radius, keep easing (mobile URL bar fires resize)
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; tick(); }); } }, { passive: true });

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
