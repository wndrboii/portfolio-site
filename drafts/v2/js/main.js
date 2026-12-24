// Renders feeds from content.js, runs scroll animations and the glass tilt.
// Language: 'en' | 'pl', remembered between visits.
let LANG = localStorage.getItem('lang') || (navigator.language.startsWith('pl') ? 'pl' : 'en');
const t = (v) => (v && typeof v === 'object' ? (v[LANG] ?? v.en ?? '') : (v ?? ''));
const UI = {
  en: { enterBack: '← Enter', enter: 'Enter →', code: 'Code on GitHub ↗', gfxSub: 'Game marketing, 3D, motion and brand identity.', itSub: 'My code, running. Press things.', moreCode: 'More code',
    about: 'About', tools: 'Tools', exp: 'Experience', contact: 'Contact', copy: 'Click to copy', write: 'Click to write', copied: 'Copied to clipboard', music: 'Music', skip: 'Skip to content', sections: 'Sections', email: 'Email', github: 'GitHub', madeHow: 'How this site is made', privacy: 'Privacy' },
  pl: { enterBack: '← Wejdź', enter: 'Wejdź →', code: 'Kod na GitHubie ↗', gfxSub: 'Grafika dla gier, 3D, motion i identyfikacja marek.', itSub: 'Mój kod w działaniu. Można klikać.', moreCode: 'Więcej kodu',
    about: 'O mnie', tools: 'Narzędzia', exp: 'Doświadczenie', contact: 'Kontakt', copy: 'Kliknij, aby skopiować', write: 'Kliknij, aby napisać', copied: 'Skopiowano do schowka', music: 'Muzyka', skip: 'Przejdź do treści', sections: 'Sekcje', email: 'E-mail', github: 'GitHub', madeHow: 'Jak powstała ta strona', privacy: 'Prywatność' },
};
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const narrow = matchMedia('(max-width: 760px) and (orientation: portrait)'); // phone home layout, same query as the CSS

/* ---------- Graphics ---------- */
// size: [width, height] of the file, so the browser reserves the place before it loads (no layout shift).
// Local .jpg/.png files have an .avif twin, 2-4 times lighter; the original stays as a fallback for old browsers.
function media(w) {
  const size = w.size ? ` width="${w.size[0]}" height="${w.size[1]}"` : '';
  if (w.type === 'video') { // preload none: the poster shows, the file loads when the work comes near (see vio)
    return `<video aria-label="${esc(t(w.title))}" src="${w.src}"${w.poster ? ` poster="${w.poster}"` : ''}${size} muted loop playsinline preload="none"></video>`;
  }
  const avif = w.src.replace(/^(assets\/.*)\.(jpg|png)$/, '$1.avif');
  return `<img loading="lazy" decoding="async" src="${avif}"${avif !== w.src ? ` onerror="this.onerror=null;this.src='${w.src}'"` : ''}${size} alt="${esc(t(w.title))}">`;
}
const ratio = (w) => `--r:${(w.size[0] / w.size[1]).toFixed(4)}`; // proportions of the file: CSS sizes the frame from it before the file loads
const pad2 = (n) => String(n).padStart(2, '0');
// 3D: text beside the work (sides alternate); desktop folds them into a compact strip (see initSpreads). data-accent: colour of its light (glowPage).
function spread(w, i, n) {
  return `<article class="spread${i % 2 ? ' flip' : ''}" data-accent="${esc(w.accent || '')}" style="${ratio(w)}">
    <div class="sp-media reveal"><div class="sp-fold"><div class="sp-unfold"><div class="frame tilt">${media(w)}</div></div></div></div>
    <div class="sp-text reveal"><div class="num">${pad2(i + 1)} / ${pad2(n)}</div><h3 class="serif">${esc(t(w.title))}</h3>
      <div class="meta">${esc(t(w.meta))}</div>${t(w.text) ? `<p>${esc(t(w.text))}</p>` : ''}</div></article>`;
}
// Branding: magazine spreads — big work on one side, huge serif name on the other.
// A portrait work (tall) gets the same width as the wide ones: it is higher than the screen and scrolls past its name.
function editorial(w, i) {
  return `<article class="ed${i % 2 ? ' flip' : ''}${w.size[0] / w.size[1] < 0.85 ? ' tall' : ''}" style="${ratio(w)}">
    <div class="ed-media reveal"><div class="frame tilt">${media(w)}</div></div>
    <div class="ed-text reveal"><div class="num">${pad2(i + 1)}</div><h3 class="serif">${esc(t(w.title))}</h3>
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
      ${s.cloud ? media({ src: s.cloud, size: [1256, 922] }).replace('<img ', '<img class="deck-cloud" aria-hidden="true" ') : ''}
      ${s.items.map((w, i) => `<figure class="deck-card" style="z-index:${n - i}">
      <div class="frame${canHover ? '' : ' tilt'}">${media(w).replace('loading="lazy"', i < 3 ? 'loading="eager"' : 'loading="lazy"')}</div>
      <figcaption class="cap"><div class="row"><span class="title">${esc(t(w.title))}</span><span class="meta">${esc(t(w.meta))}</span></div>
        <div class="text">${esc(t(w.text))}</div></figcaption></figure>`).join('')}</div></div>
  </div></div>`;
}
function renderGraphics(root) {
  root.innerHTML = GRAPHICS.map((s) => {
    const task = s.task ? `<div class="task"><div class="meta">${esc(t(s.task.meta))}</div><p>${esc(t(s.task.text))}</p></div>` : '';
    const head = `<div class="section-head reveal"><div class="kicker">${esc(s.kicker)}</div><h2>${esc(s.title)}</h2>${task}</div>`;
    let body = '';
    if (s.layout === 'deck') body = deck(s);
    else if (s.layout === 'editorial') body = `<div class="eds">${s.items.map(editorial).join('')}</div>`;
    else {
      const all = s.feature ? [s.feature, ...s.items] : s.items;
      body = `<div class="spreads"><div class="sp-stage"><div class="sp-strip">${all.map((w, i) => spread(w, i, all.length)).join('')}</div></div></div>`;
    }
    return `<section id="${s.id}" class="sec-${s.layout}">${head}${body}</section>`;
  }).join('');
  steppers.length = 0; forget(); // language switch: the old DOM is gone
  works3d = [...root.querySelectorAll('.spread')];
  initDeck(root.querySelector('.deck'));
  initSpreads(root.querySelector('.spreads'));
  steppers.sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1).forEach((s) => s.measure()); // from the top of the page: a stage sets its height, which moves all below it
}

/* ---------- Pinned stages: page scroll steps through works, and every work gets a stop ----------
   A stage stays on screen while the page scrolls past it. Scroll is turned into a position 0 … n-1 in which each
   whole number (= one work, fully open) lasts for HOLD of its step, so a work stands still while you look at it.
   If scrolling ends half-way between two works, the position glides to the nearest one: never stuck in between. */
const motionOK = () => !reduce && innerWidth > 760 && innerHeight >= 620; // landscape phones / short windows get the plain list
const HOLD = 0.5;       // share of each step where the work does not move
const SETTLE_MS = 140;  // no scroll for this long = the visitor stopped
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x) => x * x * (3 - 2 * x);
const dwell = (p) => { const i = Math.floor(p), f = p - i; return i + smooth(clamp((f - HOLD / 2) / (1 - HOLD), 0, 1)); };
const steppers = [];
// Places of blocks on the page, read once and kept until the page changes its size: reading them on every frame of the
// scroll, between writes of styles, made the browser lay the page out again each time. Y: the scroll, read once a frame.
let Y = scrollY;
const places = new Map();
const forget = () => { places.clear(); Y = scrollY; };
function box(el) { // like getBoundingClientRect, but without transforms
  let p = places.get(el);
  if (!p) { let top = 0; for (let e = el; e; e = e.offsetParent) top += e.offsetTop; places.set(el, p = { top, height: el.offsetHeight }); }
  return { top: p.top - Y, height: p.height, bottom: p.top - Y + p.height };
}
new ResizeObserver(forget).observe(document.body);
// el: tall section; stage: its sticky child; step: screens of scroll per work; paint(pos, visible); toggle(on)
function stepper({ el, stage, n, step, paint, toggle, onScroll }) {
  const s = { el, on: false, pos: 0, target: 0, at: -1 }; // at: the work being looked at, -1 = none in this section
  let vh = 0, raf = 0, last = 0, idle = 0;
  const raw = (r) => clamp(-r.top / (step * vh), 0, n - 1);
  const frame = (now) => {
    Y = scrollY; // may run before tick() in the same frame: an old scroll here made the light take the next step for a leap
    const k = 1 - Math.pow(1 - 0.15, Math.min(64, now - (last || now - 16.7)) / 16.7); last = now;
    s.pos += (s.target - s.pos) * k;
    if (Math.abs(s.target - s.pos) < 0.0015) s.pos = s.target;
    paint(s.pos, true);
    raf = s.pos === s.target ? 0 : requestAnimationFrame(frame);
    if (!raf) last = 0;
  };
  const kick = () => { if (!raf && s.pos !== s.target) raf = requestAnimationFrame(frame); };
  // Plain list: the work in the middle of the screen, noted once the scroll rests
  const works = el.querySelectorAll('.spread, .deck-card');
  const note = () => {
    const c = innerHeight / 2, r = el.getBoundingClientRect(); s.at = -1; if (r.top > c || r.bottom < c) return;
    let near = Infinity; works.forEach((w, i) => { const q = w.getBoundingClientRect(), far = Math.abs(q.top + q.height / 2 - c); if (far < near) { near = far; s.at = i; } });
  };
  s.scroll = () => {
    if (!s.on) { clearTimeout(idle); idle = setTimeout(note, SETTLE_MS); return; }
    const r = box(el), visible = r.top < vh && r.bottom > 0;
    if (onScroll) onScroll(r);
    clearTimeout(idle);
    s.at = r.top <= 2 && r.bottom >= vh - 2 ? Math.round(raw(r)) : -1; // the work on the pinned stage
    if (!visible) { // passed in one jump (End key, menu): park at the nearer end at once
      if (raf) { cancelAnimationFrame(raf); raf = last = 0; }
      s.pos = s.target = Math.round(raw(r)); paint(s.pos, false); return;
    }
    s.target = dwell(raw(r)); kick();
    if (s.pos === s.target) paint(s.pos, true); // standing on a work: keeps videos and light in step
    idle = setTimeout(() => { s.target = Math.round(raw(box(el))); kick(); }, SETTLE_MS);
  };
  s.measure = () => {
    const at = s.at; // a turned tablet or a resized window stays on the same work
    s.on = motionOK();
    toggle(s.on);
    if (!s.on) {
      clearTimeout(idle); cancelAnimationFrame(raf); raf = 0; el.style.height = '';
      const size = `${innerWidth} list`; // width only: the height changes whenever a phone hides its address bar
      if (at >= 0 && s.size !== size) works[at].scrollIntoView({ block: 'center', behavior: 'instant' });
      s.size = size; idle = setTimeout(note, SETTLE_MS); return; // the note waiting above was dropped: take it anew
    }
    vh = stage.offsetHeight || innerHeight; // 100svh: stable, unlike innerHeight, which jumps as mobile toolbars collapse
    el.style.height = ((n - 1) * step + 1) * vh + 'px';
    if (at >= 0 && s.size !== `${innerWidth} ${vh}`) scrollTo({ top: el.getBoundingClientRect().top + scrollY + at * step * vh, behavior: 'instant' });
    s.size = `${innerWidth} ${vh}`; forget(); // the height above has just changed
    s.vh = vh; s.pos = s.target = Math.round(raw(box(el)));
    paint(s.pos, true); s.scroll();
  };
  s.go = (i) => scrollTo({ top: el.getBoundingClientRect().top + scrollY + i * step * vh, behavior: 'smooth' });
  steppers.push(s);
  return s;
}
addEventListener('resize', () => { forget(); steppers.forEach((s) => s.measure()); });

// Games: card i waits in the pile below 0, flies off between 0 and 1, is gone past 1.
function initDeck(el) {
  if (!el) return;
  const cards = [...el.querySelectorAll('.deck-card')], caps = [...el.querySelectorAll('.deck-cap')], cloud = el.querySelector('.deck-cloud');
  const same = (e, tf, o) => e.style.opacity === o && e.style.transform === tf;
  let active = 0;
  stepper({ el, stage: el.querySelector('.deck-sticky'), n: cards.length, step: 0.8,
    toggle(on) {
      el.classList.toggle('pinned', on);
      if (!on) { [...cards, ...caps].forEach((c) => { c.style.transform = c.style.opacity = c.style.visibility = ''; }); if (cloud) cloud.style.opacity = ''; }
    },
    paint(pos) {
      cards.forEach((c, i) => {
        const l = Math.min(1, pos - i); // gone cards stop at the end of their flight
        let tf, op = 1;
        if (l <= 0) { const d = Math.min(-l, 3); tf = `translate3d(0,${(-d * 22).toFixed(1)}px,0) scale(${(1 - d * 0.05).toFixed(4)})`; op = d > 2.5 ? (3 - d) * 2 : 1; }
        else { const e = l * l; tf = `translate3d(${(e * 6).toFixed(2)}vw,${(-e * 115).toFixed(2)}svh,0) rotate(${(-l * 9).toFixed(2)}deg)`; op = Math.max(0, 1 - Math.max(0, l - 0.7) / 0.3); }
        const o = op.toFixed(3);
        if (!same(c, tf, o)) { c.style.transform = tf; c.style.opacity = o; c.style.visibility = op ? '' : 'hidden'; }
      });
      // The words follow the cards: gone by the middle of the way, then the next come. No CSS transition: Safari on a Mac
      // stops those while the page scrolls, and the captions stuck half-faded (Brief #86)
      caps.forEach((c, i) => {
        const d = i - pos, op = clamp(1 - Math.abs(d) * 2.1, 0, 1), o = op.toFixed(3), tf = `translate3d(0,${(clamp(d, -0.5, 0.5) * 28).toFixed(1)}px,0)`;
        if (!same(c, tf, o)) { c.style.transform = tf; c.style.opacity = o; c.style.visibility = op ? '' : 'hidden'; }
      });
      const a = Math.round(pos);
      if (a !== active) { caps[active].classList.remove('on'); caps[a].classList.add('on'); active = a; }
    },
    // The cloud appears and leaves softly with the section
    onScroll(r) { if (cloud) cloud.style.opacity = (clamp(Math.min((innerHeight - r.top) / (innerHeight * 0.4), r.bottom / (innerHeight * 0.4)), 0, 1) * 0.92).toFixed(3); },
  });
}

// 3D: a strip of works moves through the stage; the one in the middle is open, its neighbours peek in folded.
// Folding is transform-only (outer box squashed with overflow hidden, inner box stretched back), so it stays on the
// compositor. e: 0 folded … 1 open. Text reads it as --e.
const FOLD = 0.68; // share of the height hidden when folded
const SLOT = 0.48; // distance between works, in screens (CSS: .spreads.compact .spread height)
function initSpreads(el) {
  if (!el) return;
  const strip = el.querySelector('.sp-strip');
  const sps = [...el.querySelectorAll('.spread')].map((a) => ({ el: a, media: a.querySelector('.sp-media'), fold: a.querySelector('.sp-fold'),
    unfold: a.querySelector('.sp-unfold'), text: a.querySelector('.sp-text'), pic: a.querySelector('.frame > img, .frame > video'), e: -1, playing: false }));
  const s = stepper({ el, stage: el.querySelector('.sp-stage'), n: sps.length, step: 0.85,
    toggle(on) {
      el.classList.toggle('compact', on);
      sps.forEach((p) => {
        p.e = -1; p.playing = false;
        const video = p.pic.tagName === 'VIDEO';
        if (on) { if (video) { vio.unobserve(p.pic); p.pic.pause(); } return; }
        if (video) vio.observe(p.pic);
        p.fold.style.transform = p.unfold.style.transform = p.fold.style.opacity = p.media.style.zIndex = '';
        p.fold.classList.remove('open'); p.text.style.removeProperty('--e');
      });
      if (!on) strip.style.transform = '';
    },
    paint(pos, visible) {
      strip.style.transform = `translate3d(0,${(-pos * SLOT * s.vh).toFixed(1)}px,0)`;
      sps.forEach((p, i) => {
        const d = i - pos, e = Math.round(smooth(clamp(1 - Math.abs(d), 0, 1)) * 500) / 500;
        // The next one is ready in time. A big picture unpacks for some 50 ms: on its first frame Safari did that in the middle of the scroll
        if (visible && !p.ready && Math.abs(d) < 1.6) { p.ready = true; if (p.pic.tagName === 'VIDEO') p.pic.preload = 'auto'; else { p.pic.loading = 'eager'; p.pic.decode().catch(() => {}); } }
        // Only the open work plays: several big loops decoding at once made the whole page stutter
        if (p.pic.tagName === 'VIDEO') {
          const play = visible && e > 0.3;
          if (play !== p.playing) { p.playing = play; if (play) { const q = p.pic.play(); if (q) q.catch(() => {}); } else p.pic.pause(); }
        }
        if (e === p.e) return;
        p.e = e;
        const open = e > 0.99;
        // Fully open: no transforms at all, so the work renders and tilts exactly like the Branding ones
        // (a leftover scale kept a low-res raster and flattened the glass tilt)
        p.fold.classList.toggle('open', open);
        if (open) p.fold.style.transform = p.unfold.style.transform = p.fold.style.opacity = '';
        else {
          const sx = 0.84 + e * 0.16, fy = 1 - FOLD * (1 - e);
          p.fold.style.transform = `scale(${sx.toFixed(4)},${(sx * fy).toFixed(4)})`;
          p.unfold.style.transform = `scaleY(${(1 / fy).toFixed(4)})`;
          p.fold.style.opacity = (0.4 + e * 0.6).toFixed(3);
        }
        p.media.style.zIndex = e > 0.5 ? 3 : 1;
        p.text.style.setProperty('--e', e);
      });
      glowPage();
    } });
  // A folded neighbour is an obvious thing to click: bring it to the middle
  sps.forEach((p, i) => p.media.addEventListener('click', () => { if (s.on && p.e < 0.5) s.go(i); }));
}

// Videos outside the 3D strip (phones, reduced motion): play only while on screen.
const vio = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
}), { rootMargin: '200px 0px' });

// Light of the 3D works: a soft glow from below, in the colour of the work (accent), as if behind frosted glass.
// It is tied to the scroll, not to a timer: the next colour rises exactly as the next work opens, at any speed and in
// both directions. Two lamps are enough: even works light one, odd works the other, and only two neighbours ever meet.
// A fast pass would flash all the colours in turn like a strobe: the light dims with speed and rises where you stop.
let works3d = [], lamps = null, calm = 1, glowAt = 0, glowTime = 0, glowRaf = 0;
function glowPage() {
  const sps = works3d; if (!sps.length) return;
  if (!lamps) {
    const layer = document.createElement('div'); layer.className = 'glow'; layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<i></i><i></i>'; document.body.prepend(layer);
    lamps = [...layer.children].map((el) => ({ el, c: '', o: 0 }));
  }
  const strip = steppers.find((s) => s.on && s.el.classList.contains('spreads')), h = innerHeight;
  let level; // of every work: 0 dark … 1 full light
  if (strip) {
    const r = box(strip.el), inside = smooth(clamp(Math.min((h - r.top) / h, r.bottom / h), 0, 1)); // comes and goes with the section
    level = sps.map((_, k) => inside * smooth(clamp(1 - Math.abs(k - strip.pos), 0, 1)));
  } else level = sps.map((a) => { const r = box(a); return smooth(clamp(1 - Math.abs(r.top + r.height / 2 - h / 2) / r.height, 0, 1)); });
  // Speed: by the scroll itself, once a frame (glowPage runs several times in one; strip.pos leaps between the stops)
  const now = performance.now();
  if (now - glowTime >= 5) { // a 120 Hz frame is 8 ms
    const dt = clamp(now - glowTime, 8, 1000), at = Y / (strip ? (box(strip.el).height - h) / (sps.length - 1) : box(sps[0]).height);
    const speed = Math.abs(at - glowAt) / dt * 1000; // works per second; up to 3 is ordinary scrolling
    const want = 1 - 0.85 * smooth(clamp((speed - 3) / 4, 0, 1));
    calm += (want - calm) * (1 - Math.pow(want < calm ? 0.75 : 0.93, dt / 16.7)); if (calm > 0.995) calm = 1;
    glowAt = at; glowTime = now;
  }
  if (calm < 1 && !glowRaf) glowRaf = requestAnimationFrame(() => { glowRaf = 0; Y = scrollY; glowPage(); });
  lamps.forEach((l, side) => {
    let best = side; for (let k = side; k < level.length; k += 2) if (level[k] > level[best]) best = k;
    const c = sps[best].dataset.accent, o = c ? Math.round(level[best] * calm * 500) / 500 : 0;
    if (o && c !== l.c) { l.c = c; l.el.style.setProperty('--c', c); }
    if (o !== l.o) { l.o = o; l.el.style.opacity = o; }
  });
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
const LIGHT = '<i></i>'; // the painted spot inside .glare / .rim, moved by CSS
/* ---------- Glass tilt: smooth (frame-rate independent lerp), follows the cursor or the finger ---------- */
// el: element that receives the CSS vars. Returns aim(x, y, r): turn toward this point of the box r; rest(): lie flat.
// A work gets its light on the first move and gives it back at rest: dozens of idle layers would eat GPU memory.
const EDGE = (v) => clamp(v * 2 - 1, -1, 1);
function glassTilt(el, { max = 8, lift = 18, asleep = () => {} } = {}) {
  const work = el.classList.contains('tilt');
  let lights = [...el.querySelectorAll('.glare, .rim')]; lights.forEach((l) => { l.innerHTML = LIGHT; });
  const cur = { rx: 0, ry: 0, z: 0, go: 0, mx: 50, my: 50 }, tgt = { ...cur };
  let raf = 0, last = 0;
  const near = { rx: 0.02, ry: 0.02, z: 0.05, go: 0.004, mx: 0.1, my: 0.1 }; // too small to see: arrive and stop
  const step = (now) => {
    const k = 1 - Math.pow(1 - 0.12, Math.min(64, now - (last || now - 16.7)) / 16.7); last = now;
    let moving = false;
    for (const key in cur) { cur[key] += (tgt[key] - cur[key]) * k; if (Math.abs(tgt[key] - cur[key]) > near[key]) moving = true; else cur[key] = tgt[key]; }
    el.style.setProperty('--rx', cur.rx.toFixed(3) + 'deg');
    el.style.setProperty('--ry', cur.ry.toFixed(3) + 'deg');
    el.style.setProperty('--z', cur.z.toFixed(2) + 'px');
    el.style.setProperty('--go', cur.go.toFixed(3));
    el.style.setProperty('--mx', cur.mx.toFixed(1) + '%');
    el.style.setProperty('--my', cur.my.toFixed(1) + '%');
    raf = moving ? requestAnimationFrame(step) : 0; if (!moving) last = 0;
    if (work && !moving && !tgt.go) { lights.forEach((l) => l.remove()); lights = []; asleep(); }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  return {
    get awake() { return tgt.go > 0; },
    aim(x, y, r) {
      if (work && !lights.length) lights = ['shade', 'glare', 'rim'].map((c) => { const l = document.createElement('i'); l.className = c; if (c !== 'shade') l.innerHTML = LIGHT; el.append(l); return l; });
      const nx = EDGE((x - r.left) / r.width), ny = EDGE((y - r.top) / r.height);
      // The plate turns toward the point
      tgt.ry = nx * max; tgt.rx = -ny * max; tgt.z = lift; tgt.go = 1;
      tgt.mx = (nx + 1) * 50; tgt.my = (ny + 1) * 50; kick();
    },
    rest() { Object.assign(tgt, { rx: 0, ry: 0, z: 0, go: 0 }); kick(); }, // rim fades where it was
  };
}
// Mouse. zone: element whose pointer events drive the tilt. The zone must stand still: when a work listened to the mouse
// itself, its edge turned away from under the cursor, it went back, met the cursor again, and so on up to 50 times a
// second: the tremor.
function mouseTilt(el, zone, opts = {}) {
  const work = el.classList.contains('tilt'), g = glassTilt(el, opts), skip = opts.skip || (() => false);
  if (work) el.classList.add('live');
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || skip()) return;
    const r = (work ? zone : el).getBoundingClientRect();
    // A lifted work is a little larger than its place: over that margin the cursor has already left
    if (work && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) { if (g.awake) g.rest(); return; }
    g.aim(e.clientX, e.clientY, r);
  });
  zone.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') g.rest(); });
}
// Finger (Brief #88). Up or down = the browser scrolls (CSS touch-action: pan-y) and sends pointercancel: the work stays
// still, also after a short rest of the finger. Held for half a second, or moved sideways = the work follows the finger, in every direction, until it is lifted (holdTouch). A tap = a nod.
// One set of listeners for all works, and a work gets its layer (.live) only while it is touched.
const HOLD_MS = 110, OWN_MS = 500, SIDE_PX = 12, NOD_MS = 170;
let holdTouch = null; // set on the first render; every new work is passed to it
function touchTilt(root) {
  const tilts = new WeakMap();
  let t = null; // the touch being followed: { id, x, y, x0, y0, r, g, on, timer, since }. own: the page may no longer scroll under it
  const own = () => t && t.on && (t.side || performance.now() - t.since > OWN_MS);
  const follow = () => {
    clearTimeout(t.timer); t.on = true; t.el.classList.add('live');
    if (!tilts.has(t.el)) { const el = t.el; tilts.set(el, glassTilt(el, { asleep: () => { if (!t || t.el !== el) el.classList.remove('live'); } })); }
    t.g = tilts.get(t.el); t.g.aim(t.x, t.y, t.r);
  };
  root.addEventListener('pointerdown', (e) => {
    const el = e.pointerType === 'touch' && e.isPrimary && e.target.closest('.frame.tilt');
    if (!el || el.closest('.compact .sp-fold:not(.open)')) return; // a folded neighbour: the tap opens it
    const flying = performance.now() - scrolledAt < 120; // this finger only stops the page
    t = { el, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, since: performance.now(), side: false, r: el.getBoundingClientRect(), on: false, flying };
    if (!flying) t.timer = setTimeout(follow, HOLD_MS);
  });
  root.addEventListener('pointermove', (e) => {
    if (!t || e.pointerId !== t.id) return;
    t.x = e.clientX; t.y = e.clientY;
    const dx = Math.abs(t.x - t.x0); if (dx > SIDE_PX && dx > Math.abs(t.y - t.y0) * 1.5) t.side = true; // a thumb scrolls in an arc: that is not sideways
    if (t.on) t.g.aim(t.x, t.y, t.r); else if (t.side) follow();
  });
  const end = (e) => {
    if (!t || e.pointerId !== t.id) return;
    clearTimeout(t.timer);
    if (e.type === 'pointerup' && !t.on && !t.flying) { follow(); const { g } = t; setTimeout(() => { if (!t || t.g !== g) g.rest(); }, NOD_MS); }
    else if (t.on) t.g.rest();
    t = null;
  };
  root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
  root.addEventListener('contextmenu', (e) => { if (t) e.preventDefault(); }); // Android: a held picture opens its menu
  // An iPhone starts to scroll as soon as the finger turns up or down, even in the middle of a turn: a work that already
  // follows the finger keeps it. On the works only: anywhere else the scroll does not wait for this answer.
  return (el) => el.addEventListener('touchmove', (e) => { if (own() && e.cancelable) e.preventDefault(); }, { passive: false });
}

/* ---------- Home on a phone: no hover, so the glass slowly "breathes" (Brief #62) ----------
   One clock drives the shared glass and both labels with the same angles; the glass turns around
   its centre and the labels around the same point (the middle of the seam), so they move as one. */
function glassBreathe(els) {
  document.querySelectorAll('.glass .glare, .glass .rim').forEach((l) => { l.innerHTML = LIGHT; });
  let raf = 0, t0 = 0;
  const loop = (now) => {
    if (!narrow.matches) { raf = 0; els.forEach((l) => ['--rx', '--ry', '--z', '--go'].forEach((v) => l.style.removeProperty(v))); return; }
    t0 = t0 || now;
    const t = now / 1000, fade = Math.min(1, (now - t0) / 1500); // ease in from flat
    const rx = Math.sin(t * 0.8) * 4 * fade, ry = Math.sin(t * 0.55 + 1) * 6 * fade;
    const mx = 50 - 35 * Math.sin(t * 0.55 + 1), my = 50 + 25 * Math.sin(t * 0.8); // light faces the raised edge
    const go = (0.55 + 0.2 * Math.sin(t * 0.4)) * fade;
    els.forEach((l) => {
      l.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      l.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      l.style.setProperty('--z', '0px');
      l.style.setProperty('--go', go.toFixed(3));
      l.style.setProperty('--mx', mx.toFixed(1) + '%');
      l.style.setProperty('--my', my.toFixed(1) + '%');
    });
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (narrow.matches && !raf) { t0 = 0; raf = requestAnimationFrame(loop); } };
  narrow.addEventListener('change', start); start();
}

/* ---------- Graphics: about, tools, experience drum, "selected work" divider, contact ---------- */
const icon = (name) => (window.TOOL_ICONS && TOOL_ICONS[name] ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TOOL_ICONS[name]}"/></svg>` : '');
// Last word in italic serif: "Selected <em>work</em>"
const emLast = (str) => esc(str).replace(/(\S+)$/, '<em>$1</em>');
function marquee(itemsHtml, { rev = false, dur = 48, label = '' } = {}) {
  return `<div class="marquee${rev ? ' rev' : ''}" style="--dur:${dur}s"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}><div class="track"${label ? ' aria-hidden="true"' : ''}>${itemsHtml}${itemsHtml}</div></div>`;
}
// Safari on a Mac stops CSS animations for as long as the page is being scrolled: the line stood still, then leapt ahead.
// Transforms written by a script go on, so there (and only there) a script moves the lines and the cloud, while they are on screen.
const byScript = 'GestureEvent' in window && canHover && !reduce;
document.documentElement.classList.toggle('by-script', byScript);
const lines = new Set(); let linesRaf = 0;
const moveLines = (now) => {
  lines.forEach((l) => l.move(now));
  linesRaf = lines.size ? requestAnimationFrame(moveLines) : 0;
};
const addLine = (l) => { lines.add(l); if (!linesRaf) linesRaf = requestAnimationFrame(moveLines); };
// What comes into view rises and fades in: CSS (.reveal), and in Safari on a Mac the same by script, for the same reason
const RISE_MS = 1000;
function rise(el) {
  if (!byScript || el.closest('.compact')) { el.classList.add('in'); return; } // compact: the 3D stage shows its works itself
  let t0 = 0; el.classList.add('rise', 'in'); el.style.opacity = 0;
  addLine({ move(now) {
    t0 = t0 || now; const p = Math.min(1, (now - t0) / RISE_MS), e = 1 - Math.pow(1 - p, 4); // close to --ease
    if (p < 1) { el.style.opacity = e.toFixed(3); el.style.transform = `translate3d(0,${((1 - e) * 40).toFixed(1)}px,0)`; return; }
    el.style.opacity = el.style.transform = ''; lines.delete(this); requestAnimationFrame(() => el.classList.remove('rise'));
  } });
}
const lio = new IntersectionObserver((es) => {
  es.forEach((e) => { const l = e.target.line; if (e.isIntersecting) addLine(l); else lines.delete(l); });
}, { rootMargin: '100px 0px' });
if (byScript) { // the sorting demo on IT plays by itself: while the page scrolls its bars step instead of gliding
  let bars = null, idle = 0;
  addEventListener('scroll', () => {
    bars = document.querySelector('.bars'); if (!bars) return;
    bars.classList.add('still'); clearTimeout(idle); idle = setTimeout(() => bars.classList.remove('still'), 150);
  }, { passive: true });
}
function runMarquees() {
  if (!byScript) return;
  lio.disconnect(); lines.clear(); // language switch rebuilds the lines
  document.querySelectorAll('.marquee').forEach((m) => {
    const track = m.querySelector('.track'), rev = m.classList.contains('rev'), dur = parseFloat(m.style.getPropertyValue('--dur')) * 1000;
    m.line = { move(now) { const p = (now / dur) % 1; track.style.transform = `translate3d(${(-50 * (rev ? 1 - p : p)).toFixed(4)}%,0,0)`; } };
    lio.observe(m);
  });
  const cloud = document.querySelector('.deck-cloud'); if (!cloud) return;
  const wave = (now, size, sec) => (size * Math.sin(now / 1000 / sec * 2 * Math.PI)).toFixed(3); // CSS: .deck-cloud
  cloud.line = { move(now) { cloud.style.transform = `translate3d(${wave(now, 10, 11.3)}px,${wave(now, 8, 8.7)}px,0) rotate(${wave(now, 2.2, 13.1)}deg)`; } };
  lio.observe(cloud);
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
    <h2 class="kicker-sm reveal">${UI[LANG].exp}</h2>
    <div class="drum${reduce ? ' static' : ''}"><ol>${P.timeline.map((e) => `
        <li><span class="yr">${esc(t(e.year))}</span><div><h3>${esc(e.title)}</h3><div class="role">${esc(t(e.role))}</div><div class="txt">${esc(t(e.text))}</div></div></li>`).join('')}
    </ol></div>
  </section>
  <div class="divider" aria-hidden="true">${marquee(`<span>${emLast(t(P.marquee))}</span>`.repeat(4), { dur: 36 })}</div>`;
  initDrum(root.querySelector('.drum'));
}
const hasClipboard = () => !!(navigator.clipboard && window.isSecureContext);
const canCopy = () => hasClipboard() || !!(document.queryCommandSupported && document.queryCommandSupported('copy'));
// Clipboard API needs https; over plain http (phone preview on the local network) and in old browsers
// the older execCommand still copies a selected field. Rejects if neither works.
async function copyText(text) {
  if (hasClipboard()) return navigator.clipboard.writeText(text);
  const back = document.activeElement, f = document.createElement('textarea');
  f.value = text; f.readOnly = true; // readOnly: no on-screen keyboard
  f.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px'; // 16px: iOS does not zoom in
  document.body.append(f);
  f.focus({ preventScroll: true }); f.setSelectionRange(0, text.length);
  const ok = document.execCommand('copy');
  f.remove();
  if (back && back.focus) back.focus({ preventScroll: true });
  if (!ok) throw new Error('copy failed');
}
// serif: Graphics sets the address in Instrument Serif; IT keeps its own sans (colours: .theme-light in CSS)
function renderContact(root, serif = true) {
  const P = window.PROFILE; if (!P) return;
  root.innerHTML = `<section class="contact" aria-label="${UI[LANG].contact}">
    <div class="kicker-sm reveal">${UI[LANG].contact}</div>
    <button class="email${serif ? ' serif' : ''} reveal" type="button" aria-describedby="copy-hint" aria-label="${esc(P.email)}">${serif ? esc(P.email).replace(/\d+/g, '<span class="num">$&</span>') : esc(P.email)}</button>
    <div class="hint" id="copy-hint" aria-live="polite">${canCopy() ? UI[LANG].copy : UI[LANG].write}</div>
    <a class="gh" href="${esc(P.github)}" target="_blank" rel="noopener">${UI[LANG].github} ↗</a></section>`;
  const btn = root.querySelector('.email'), hint = root.querySelector('.hint');
  const envelope = initEnvelope(btn, hint);
  // Mouse: sound and envelope start on press. Touch: on release, otherwise the finger hides the envelope
  // (and a scroll that starts on the address would set it off). Keyboard: its click has detail === 0.
  let touch = false;
  const start = (e, x) => { if (fresh(e)) Sound.play('blob'); envelope.drop(x, touch); };
  btn.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse'; if (e.button === 0 && !touch) start(e, e.clientX); });
  btn.addEventListener('click', (e) => {
    if (e.detail === 0) { touch = false; const r = btn.getBoundingClientRect(); start(e, r.left + r.width / 2); }
    else if (touch) start(e, e.clientX);
  });
  let timer = 0, sayTimer = 0;
  btn.addEventListener('click', async () => {
    try { await copyText(P.email); }
    catch { location.href = `mailto:${P.email}`; return; } // copying failed (no permission): open mail app instead
    clearTimeout(timer); clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { // the caption changes when the envelope lands in it
      hint.textContent = UI[LANG].copied;
      if (!reduce) hint.animate([{ transform: 'none' }, { transform: 'scale(1.06,.86)', offset: 0.25 }, { transform: 'scale(.98,1.05)', offset: 0.6 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
      timer = setTimeout(() => { hint.textContent = UI[LANG].copy; }, 2200);
    }, envelope.landsIn());
  });
}

// E-mail copy: an envelope pops out of the address under the finger and falls into the caption.
// Timed to blop2.wav: it pops on the "blop" (~0.12 s) and lands on the first echo (~0.45 s).
// drop(x, touch) starts it; on touch it is bigger and pops above the address, clear of the finger.
// landsIn(): ms left until the landing.
function initEnvelope(btn, hint) {
  if (reduce || !canCopy()) return { drop() {}, landsIn: () => 0 };
  const FALL_MS = 450, SQUASH_MS = 160, land = FALL_MS / (FALL_MS + SQUASH_MS), OUT = 'cubic-bezier(.23,1,.32,1)', GRAVITY = 'cubic-bezier(.5,0,.9,.6)';
  const box = btn.parentElement;
  box.insertAdjacentHTML('beforeend', '<svg class="envelope" viewBox="0 0 34 24" aria-hidden="true"><path class="paper" d="M0 0H34V24H0Z"/><path d="M0 24 13 11M34 24 21 11M0 0 17 14 34 0"/></svg>');
  const env = box.lastElementChild;
  let running = [], landsAt = 0;
  const drop = (x, touch) => {
    running.forEach((a) => a.cancel()); // pressed again mid-flight: start over
    const B = box.getBoundingClientRect(), T = btn.getBoundingClientRect(), H = hint.getBoundingClientRect();
    const x0 = Math.min(Math.max(x, T.left + 30), T.right - 30), y0 = touch ? T.top - 22 : T.bottom - T.height * 0.1;
    env.classList.toggle('touch', touch);
    const dx = B.left + B.width / 2 - x0, dy = H.top + H.height / 2 - y0;
    env.style.left = `${x0 - B.left}px`; env.style.top = `${y0 - B.top}px`;
    const at = (tx, ty, r, sx, sy = sx) => `translate(${tx}px,${ty}px) rotate(${r}deg) scale(${sx},${sy})`;
    running = [
      btn.animate([{ transform: 'none' }, { transform: 'scale(.97)', offset: 0.3 }, { transform: 'none' }], { duration: 260, easing: OUT }),
      // One animation for the whole flight: with a second, delayed one for the landing,
      // iOS Safari did not paint the first (seen on an iPhone recording, 22.12.2026).
      env.animate([
        { opacity: 0, transform: at(0, -8, 0, 0.5), easing: OUT },
        { opacity: 1, transform: at(0, 2, -8, 1.1), offset: 0.3 * land },
        { opacity: 1, transform: at(0, 4, -6, 1), offset: 0.48 * land, easing: GRAVITY },
        { opacity: 1, transform: at(dx, dy, 5, 0.8), offset: land },
        { opacity: 1, transform: at(dx, dy, 0, 0.95, 0.55), offset: land + 0.03, easing: OUT },
        { opacity: 0, transform: at(dx, dy, 0, 1.3, 0.3) },
      ], { duration: FALL_MS + SQUASH_MS }),
    ];
    landsAt = performance.now() + FALL_MS;
  };
  return { drop, landsIn: () => Math.max(0, landsAt - performance.now()) };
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
  const r = box(drum.el), h = innerHeight;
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
    if (d.active !== -1 && !silent && performance.now() - lastScroll < 400) Sound.tick(); // not on resize or reload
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

/* ---------- Graphics: jump links in the header and a quiet rail at the edge (wide screens) ---------- */
let railIO = null;
function renderJumps(list) { // list: [id, name] of every section
  document.querySelector('.jumps').innerHTML = list.map(([id, name]) => `<a href="#${id}">${esc(name)}</a>`).join('');
  const rail = document.querySelector('.rail');
  rail.innerHTML = list.map(([id, name]) => `<a href="#${id}"><span>${esc(name)}</span></a>`).join('');
  document.querySelectorAll('.jumps, .rail').forEach((n) => n.setAttribute('aria-label', UI[LANG].sections));
  if (railIO) railIO.disconnect();
  railIO = new IntersectionObserver((es) => es.forEach((e) => { // the section that crosses the middle of the screen
    const a = rail.querySelector(`a[href="#${e.target.id}"]`);
    if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    rail.classList.toggle('on', !!rail.querySelector('[aria-current]'));
  }), { rootMargin: '-50% 0px -50% 0px' });
  list.forEach(([id]) => railIO.observe(document.getElementById(id)));
}

/* ---------- Render + scroll animations ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { rise(e.target); io.unobserve(e.target); }
}), { threshold: 0.12 });
// Pictures: all loaded once the page itself is ready, 1.2 MB, ahead of the videos: on a phone the videos (3-4 MB each) took
// the whole line and Branding came seconds late. Unpacked a screen and a half before they are seen. (In the pinned 3D stage initSpreads does this: its works are not laid out along the page.)
const ready = (img) => { near.unobserve(img); img.loading = 'eager'; img.decode().catch(() => {}); };
const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) ready(e.target); }), { rootMargin: '150% 0px' });
const lazy = () => document.querySelectorAll('.frame > img[loading="lazy"]');
if (!navigator.connection?.saveData) addEventListener('load', () => lazy().forEach((img) => { img.loading = 'eager'; }));

/* ---------- Colophon in the footer: the site itself is part of the portfolio (Brief #65) ---------- */
const SOURCE = 'https://github.com/wndrboii/portfolio-site';
const COLOPHON = [
  [{ en: 'Design & code', pl: 'Projekt i kod' }, { en: 'Bahdan Sakalouski, from scratch. No framework, no template.', pl: 'Bahdan Sakalouski, od zera. Bez frameworka i szablonu.' }],
  [{ en: 'Stack', pl: 'Technologie' }, 'HTML, CSS, JavaScript'],
  [{ en: 'Type', pl: 'Kroje' }, 'Instrument Serif, SF Pro'],
  [{ en: 'Sound', pl: 'Dźwięk' }, { en: 'My own, made in FL Studio', pl: 'Własne, zrobione w FL Studio' }],
  [{ en: 'Testing', pl: 'Testy' }, { en: 'Manual QA and a UX audit before every release', pl: 'Ręczne testy QA i audyt UX przed każdym wydaniem' }],
  ['Hosting', 'Vercel'],
  [{ en: 'Source', pl: 'Kod' }, null],
];
function renderColophon(dl) {
  dl.innerHTML = COLOPHON.map(([k, v], i) => `<dt style="--i:${i * 2}">${esc(t(k))}</dt><dd style="--i:${i * 2 + 1}">${
    v === null ? `<a href="${SOURCE}" target="_blank" rel="noopener">github.com/wndrboii/portfolio-site ↗</a>` : esc(t(v))}</dd>`).join('');
}
/* Privacy note, same list as the colophon (Brief #81). Change the counter, the host or add a form: update these texts. */
// The address wins: js/stats.js runs after this file and saves ?stats= only then
const uncounted = () => { const q = new URLSearchParams(location.search).get('stats'); if (q === 'off' || q === 'on') return q === 'off'; try { return localStorage.getItem('stats') === 'off'; } catch { return false; } };
const PRIVACY = [
  [{ en: 'Who', pl: 'Kto' }, { en: 'Bahdan Sakalouski, Poznań, is responsible for your data on this site. Write to {mail}.', pl: 'Administratorem danych na tej stronie jest Bahdan Sakalouski, Poznań. Kontakt: {mail}.' }],
  [{ en: 'Visits', pl: 'Wizyty' }, { en: 'I count visits with Vercel Web Analytics to see which pages people open. It uses no third-party cookies. It records the page, the referring site, approximate location (country, region, city), device and browser. A visit is recognised by a code made from the request, discarded after 24 hours. I see only totals, never who you are. {stats}', pl: 'Liczę wizyty przez Vercel Web Analytics, żeby wiedzieć, które strony są otwierane. Bez cookies podmiotów trzecich. Zapisywane są: strona, źródło wejścia, przybliżona lokalizacja (kraj, region, miasto), urządzenie i przeglądarka. Wizytę rozpoznaje kod utworzony z zapytania, usuwany po 24 godzinach. Widzę tylko sumy, nie wiem, kim jesteś. {stats}' }],
  [{ en: 'Hosting', pl: 'Hosting' }, { en: 'The site runs on Vercel Inc. (USA), which receives your IP address and technical data to deliver and protect it. Data may leave the EEA under the EU-U.S. Data Privacy Framework: {vercel}.', pl: 'Strona działa na serwerach Vercel Inc. (USA). Vercel otrzymuje adres IP i dane techniczne, aby ją wyświetlić i chronić. Dane mogą trafić poza EOG na zasadach EU-U.S. Data Privacy Framework: {vercel}.' }],
  [{ en: 'Email', pl: 'E-mail' }, { en: 'If you write to me, I use your address and message only to reply, and delete them when they are no longer needed. My mailbox is Gmail (Google).', pl: 'Jeśli do mnie napiszesz, użyję adresu i treści wiadomości tylko do odpowiedzi i usunę je, gdy nie będą już potrzebne. Moja skrzynka to Gmail (Google).' }],
  [{ en: 'Your browser', pl: 'Przeglądarka' }, { en: 'It remembers the language, the music switch, the place in the track and your choice about counting. The site does not send these anywhere.', pl: 'Zapamiętuje język, włączenie muzyki, miejsce w utworze i wybór dotyczący liczenia wizyt. Strona nigdzie tego nie wysyła.' }],
  [{ en: 'Legal basis', pl: 'Podstawa' }, { en: 'Legitimate interest, Art. 6(1)(f) GDPR: running the site, counting visits, answering messages.', pl: 'Prawnie uzasadniony interes, art. 6 ust. 1 lit. f RODO: działanie strony, liczenie wizyt, odpowiadanie na wiadomości.' }],
  [{ en: 'Your rights', pl: 'Twoje prawa' }, { en: 'You can ask to see, correct, delete or restrict your data, and object to its use. You can also complain to the Polish data protection authority, {uodo}.', pl: 'Możesz zażądać dostępu do danych, ich poprawienia, usunięcia lub ograniczenia przetwarzania oraz wnieść sprzeciw. Możesz też złożyć skargę do Prezesa UODO: {uodo}.' }],
];
function renderPrivacy(dl) {
  const out = (url, label) => `<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`;
  const off = uncounted(), pl = LANG === 'pl';
  const links = {
    mail: `<a href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a>`,
    vercel: out('https://vercel.com/legal/privacy-policy', pl ? 'polityka prywatności Vercel' : 'Vercel privacy policy'),
    uodo: out('https://uodo.gov.pl', 'uodo.gov.pl'),
    stats: off // js/stats.js reads ?stats=, #privacy reopens this note after the reload
      ? `${pl ? 'W tej przeglądarce wizyty nie są liczone.' : 'Visits from this browser are not counted.'} <a href="?stats=on#privacy">${pl ? 'Licz ponownie' : 'Count them again'}</a>`
      : `<a href="?stats=off#privacy">${pl ? 'Nie licz moich wizyt' : 'Do not count my visits'}</a>`,
  };
  dl.innerHTML = PRIVACY.map(([k, v], i) => `<dt style="--i:${i * 2}">${esc(t(k))}</dt><dd style="--i:${i * 2 + 1}">${esc(t(v)).replace(/\{(\w+)\}/g, (_, n) => links[n])}</dd>`).join('');
}
function showColophon(shell) {
  const foot = shell.closest('footer');
  const r = foot.getBoundingClientRect();
  if (r.bottom <= innerHeight) return; // already fully visible
  const target = r.height > innerHeight ? shell : foot; // taller than the screen: show the list from its top
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: r.height > innerHeight ? 'start' : 'end' });
}
document.querySelectorAll('.col-toggle').forEach((btn) => {
  const shell = document.getElementById(btn.getAttribute('aria-controls'));
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    if (open) document.querySelectorAll('.col-toggle[aria-expanded="true"]').forEach((b) => b.click()); // one list at a time
    btn.setAttribute('aria-expanded', String(open));
    shell.classList.toggle('open', open);
    shell.inert = !open; // closed list: links not reachable by Tab
    if (open && reduce) showColophon(shell); // no transition, so no transitionend
  });
  // Scroll only once the list has its full height (scrolling mid-animation stops short, list stays below the fold)
  shell.addEventListener('transitionend', (e) => {
    if (e.target === shell && e.propertyName === 'grid-template-rows' && shell.classList.contains('open')) showColophon(shell);
  });
  shell.inert = true;
});

function render(first) {
  document.documentElement.lang = LANG;
  const gp = document.getElementById('gfx-profile'); if (gp) renderProfile(gp);
  vio.disconnect(); // language switch rebuilds the DOM: drop the old videos
  const g = document.getElementById('graphics-feed'); if (g) { renderGraphics(g); renderJumps([...GRAPHICS.map((s) => [s.id, s.short || s.title]), ['gfx-contact', UI[LANG].contact]]); runMarquees(); }
  const gc = document.getElementById('gfx-contact'); if (gc) renderContact(gc);
  const it = document.getElementById('it-feed'); if (it) { renderLab(it); renderJumps([...IT.filter((p) => p.demo).map((p) => [p.id, t(p.short)]), ['more', UI[LANG].moreCode], ['it-contact', UI[LANG].contact]]); }
  const ic = document.getElementById('it-contact'); if (ic) renderContact(ic, false);
  const cl = document.getElementById('colophon-list'); if (cl) renderColophon(cl);
  const pr = document.getElementById('privacy-list'); if (pr) renderPrivacy(pr);
  if (first) document.querySelectorAll('.code-bg').forEach((bg) => { bg.textContent = IT.map((p) => p.code).join('\n\n'); });
  document.querySelectorAll('[data-ui]').forEach((el) => { el.textContent = UI[LANG][el.dataset.ui]; });
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent.toLowerCase() === LANG)));
  // Reveal on scroll; on language switch show everything at once (no re-animation)
  document.querySelectorAll('.reveal').forEach((el) => (first ? io.observe(el) : el.classList.add('in')));
  document.querySelectorAll('.frame > img').forEach((img) => near.observe(img));
  if (g && !reduce) { holdTouch ||= touchTilt(g); g.querySelectorAll('.frame.tilt').forEach(holdTouch); }
  if (canHover && !reduce) {
    document.querySelectorAll('.frame.tilt').forEach((f) => mouseTilt(f, f.parentElement));
    // On the narrow layout the halves form one plate, so they breathe together instead
    if (first) document.querySelectorAll('.lens[data-tilt]').forEach((l) => mouseTilt(l, l.closest('.side'), { max: 9, lift: 60, skip: () => narrow.matches }));
  }
  if (first && !reduce && document.querySelector('.glass')) glassBreathe([...document.querySelectorAll('.lens[data-tilt], .glass')]);
  tick();
}

// Ghost eye fades out; drum, pinned stages and light follow the scroll
const ghost = document.querySelector('.ghost-eye');
let lastGhost = '';
function tick() {
  Y = scrollY;
  glowPage(); // also with reduced motion: light only, nothing moves
  if (reduce) return;
  const h = innerHeight;
  if (ghost) { const g = Math.max(0, 1 - Y / (h * 0.8)).toFixed(3); if (g !== lastGhost) { lastGhost = g; ghost.style.opacity = g * 0.12; } }
  drumScroll();
  steppers.forEach((s) => s.scroll());
}
let ticking = false, lastScroll = -1e4, scrolledAt = -1e4;
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((ev) => addEventListener(ev, () => { lastScroll = performance.now(); }, { passive: true }));
if (!reduce) addEventListener('resize', () => { if (drum) { drumPaint(true); drumScroll(); } }); // repaint for the new radius, keep easing (mobile URL bar fires resize)
addEventListener('scroll', () => { scrolledAt = performance.now(); if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; tick(); }); } }, { passive: true });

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

// Links that leave the page: the sound plays first, navigation waits until it has finished sounding.
// Cmd/Ctrl/Shift/Alt clicks keep the browser's behaviour (new tab, window, download).
function soundLink(a, name) {
  pressSound(a, name);
  a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab / window / download: browser default
    e.preventDefault();
    if (leaving) return;
    leaving = true;
    const wait = Math.min(400, Sound.remaining(name) * 1000 + 20);
    Sound.musicOff(Math.max(0.12, wait / 1000)); // home: music fades out together with the click
    setTimeout(() => { location.href = a.href; }, wait);
  });
}
addEventListener('pageshow', (e) => { if (e.persisted) leaving = false; }); // back from the next page: links work again

// Graphics and IT each have their own click, on the home halves and in the top bar alike.
const linkSound = (a) => (a.getAttribute('href') === 'it.html' ? 'it' : 'gfx');

document.querySelectorAll('.split .side').forEach((a) => soundLink(a, linkSound(a)));

document.querySelectorAll('.nav .links a').forEach((a) => soundLink(a, linkSound(a)));

// Music, home only: the visitor turns it on with the button, and the choice is remembered. Browsers allow sound only
// after a gesture, so a remembered "on" starts with the first press — except a press that leaves the page (a blip).
const musicBtn = document.querySelector('.music');
if (musicBtn) {
  const wanted = () => localStorage.getItem('music') === 'on';
  const inHalf = (e) => !!(e.target.closest && e.target.closest('.split .side'));
  // The button tells what is heard, not what is remembered: a remembered "on" is silent until the browser lets sound start
  const show = () => musicBtn.setAttribute('aria-pressed', String(Sound.musicWanted));
  const resume = () => { if (wanted() && !leaving) { Sound.musicOn(); show(); } };
  musicBtn.addEventListener('click', () => {
    const on = !Sound.musicWanted;
    localStorage.setItem('music', on ? 'on' : 'off');
    on ? Sound.musicOn(1.2) : Sound.musicOff(); show();
  });
  addEventListener('musicchange', () => musicBtn.classList.toggle('playing', Sound.music));
  if (Sound.state === 'running') resume();
  ['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, (e) => { if (!inHalf(e) && !e.target.closest?.('.music')) resume(); }));
  addEventListener('pageshow', (e) => { if (e.persisted) resume(); });
  addEventListener('pagehide', () => Sound.musicOff(0.05));
  show();
}
render(true);
if (location.hash === '#privacy') document.querySelector('.col-toggle[aria-controls="privacy"]')?.click(); // link straight to the note
