// IT page, "Lab": the code from content.js runs beside its own text. Uses t, esc, highlight, reduce, pad2, UI and LANG
// from main.js, which calls renderLab on load and on every language switch.
(() => {
const L = (en, pl) => (LANG === 'pl' ? pl : en);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const small = matchMedia('(max-width: 760px)'); // same query as the CSS: fewer and bigger targets
let alive = 0; // grows on every render: running demos of the old DOM stop
const opened = new Set(); // rows the visitor opened stay open when the language changes

/* ---------- Live checks of this very page. Each returns [passed, what was measured]. The code panel shows the source
   of the function itself, so what you read is what runs. ---------- */
const CHECKS = [
  [['Main pages answer', 'Główne strony odpowiadają'], async function pagesAnswer() {
    const pages = ['index.html', 'graphics.html', 'it.html'];
    const all = await Promise.all(pages.map((p) => fetch(p)));
    return [all.every((r) => r.ok), all.map((r) => r.status).join(' ')];
  }],
  [['No script errors', 'Brak błędów w skryptach'], async function noErrors() {
    const errors = window.PAGE_ERRORS;
    return [errors.length === 0, `${errors.length} errors`];
  }],
  [['Nothing sticks out sideways', 'Nic nie wystaje na boki'], async function noSideScroll() {
    // The page hides its overflow, so scrollWidth would always pass: measure the elements
    const width = document.documentElement.clientWidth;
    const all = [...document.querySelectorAll('main section, main h2, main p, main button')];
    const out = all.filter((el) => el.getBoundingClientRect().right > width + 1);
    return [out.length === 0, `${out.length} of ${all.length}`];
  }],
  [['Every control has a name', 'Każdy przycisk ma nazwę'], async function controlsNamed() {
    const all = [...document.querySelectorAll('a, button')];
    const mute = all.filter((el) =>
      !el.textContent.trim() && !el.getAttribute('aria-label'));
    return [mute.length === 0, `${all.length - mute.length}/${all.length}`];
  }],
  [['Page language matches PL / EN', 'Język strony zgodny z PL / EN'], async function languageSet() {
    const on = document.querySelector('.lang [aria-pressed=true]');
    const lang = document.documentElement.lang;
    return [on.textContent.toLowerCase() === lang, `lang="${lang}"`];
  }],
  [['Headings in order', 'Nagłówki po kolei'], async function headingOrder() {
    const levels = [...document.querySelectorAll('h1, h2, h3, h4')]
      .map((h) => Number(h.tagName[1]));
    const jump = levels.some((n, i) => n - (levels[i - 1] ?? 0) > 1);
    return [!jump && levels[0] === 1, `${levels.length} headings`];
  }],
  [['Text is readable (contrast 4.5:1)', 'Tekst jest czytelny (kontrast 4,5:1)'], async function contrast() {
    const light = (rgb) => {
      const [r, g, b] = rgb.match(/[\d.]+/g).map((v) => v / 255)
        .map((v) => (v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const page = light(getComputedStyle(document.body).backgroundColor);
    const worst = Math.min(...[...document.querySelectorAll('main p')]
      .map((p) => (page + 0.05) / (light(getComputedStyle(p).color) + 0.05)));
    return [worst >= 4.5, `min ${worst.toFixed(1)}:1`];
  }],
  [['Only this site is asked for files', 'Pliki tylko z tej strony'], async function noThirdParties() {
    const files = performance.getEntriesByType('resource');
    const other = files.filter((f) => new URL(f.name).host !== location.host);
    return [other.length === 0, `${files.length} files, ${other.length} foreign`];
  }],
  [['Page is light (under 1 MB)', 'Strona jest lekka (poniżej 1 MB)'], async function pageWeight() {
    const files = performance.getEntriesByType('resource');
    const kb = files.reduce((sum, f) => sum + f.decodedBodySize, 0) / 1024;
    return [kb < 1024, `${Math.round(kb)} KB`];
  }],
];
const source = (fn) => { const lines = fn.toString().split('\n'); const pad = Math.min(...lines.slice(1).filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length)); return lines.map((l, i) => (i ? l.slice(pad) : l)).join('\n'); };

/* ---------- Shared pieces ---------- */
const codeBox = (file, lang, code) => `<div class="code"><div class="head"><span>${esc(file)}</span><span>${esc(lang)}</span></div><pre tabindex="0" aria-label="${esc(file)}"><code>${highlight(code, lang)}</code></pre></div>`;
const linkTo = (p) => (p.href || p.link ? `<a class="link" href="${p.href || repoLink(p.link)}" target="_blank" rel="noopener">${esc(t(p.linkText) || UI[LANG].code)}</a>` : '');
const mark = (box, lines) => box.querySelectorAll('.code .l').forEach((l, i) => l.classList.toggle('now', lines.includes(i)));
// Runs fn once, when the demo is well inside the screen
let views = [];
const onView = (el, fn) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold: 0.45 }); o.observe(el); views.push(o); };

/* ---------- Checks: the page tests itself ---------- */
function checksDemo(box) {
  const viz = box.querySelector('.viz'), out = box.querySelector('output'), code = box.querySelector('.code code');
  viz.innerHTML = `<ol class="checks">${CHECKS.map(([n]) => `<li><button type="button"><span class="mark" aria-hidden="true"></span><span class="what">${esc(L(...n))}</span><span class="got"></span><span class="ms"></span></button></li>`).join('')}</ol>`;
  const rows = [...viz.querySelectorAll('li')]; let busy = false, picked = false;
  const show = (i) => { code.innerHTML = highlight(source(CHECKS[i][1]), 'js'); rows.forEach((r, j) => { if (j === i) r.firstElementChild.setAttribute('aria-current', 'true'); else r.firstElementChild.removeAttribute('aria-current'); }); };
  async function go() {
    if (busy) return; busy = true; picked = false;
    const me = alive; let passed = 0, total = 0;
    rows.forEach((r) => { r.className = ''; r.querySelector('.got').textContent = r.querySelector('.ms').textContent = ''; });
    for (let i = 0; i < CHECKS.length; i++) {
      rows[i].className = 'run'; if (!picked) show(i); out.textContent = `${i + 1} / ${CHECKS.length}`;
      if (!reduce) await wait(260); // reading pace; not counted in the time shown
      if (me !== alive) return;
      const t0 = performance.now(); let ok = false, got = '';
      try { [ok, got] = await CHECKS[i][1](); } catch (e) { got = e.message; }
      const ms = performance.now() - t0; total += ms; passed += ok;
      rows[i].className = ok ? 'ok' : 'bad';
      rows[i].querySelector('.got').textContent = got;
      rows[i].querySelector('.ms').textContent = `${ms < 10 ? ms.toFixed(1) : Math.round(ms)} ms`;
    }
    busy = false;
    out.textContent = L(`${passed} of ${CHECKS.length} passed · ${Math.round(total)} ms`, `zaliczone: ${passed} z ${CHECKS.length} · ${Math.round(total)} ms`);
  }
  rows.forEach((r, i) => r.firstElementChild.addEventListener('click', () => { picked = true; show(i); }));
  show(0); box.querySelector('.lab-bar button').addEventListener('click', go); onView(box.querySelector('.lab-stage'), go);
}

/* ---------- Quicksort ---------- */
function sortDemo(box) {
  const viz = box.querySelector('.viz'), out = box.querySelector('output'), btn = box.querySelector('.lab-bar button');
  const n = small.matches ? 22 : 36; let run = 0;
  viz.innerHTML = `<div class="bars" role="img" aria-label="${L('Bars being sorted by height', 'Słupki sortowane według wysokości')}">${'<i></i>'.repeat(n)}</div>`;
  const els = [...viz.querySelectorAll('i')]; els.forEach((e) => { e.style.width = `${100 / n}%`; });
  const place = (a, s = {}) => a.forEach((v, i) => { const e = els[v]; e.style.transform = `translateX(${i * 100}%)`; e.style.setProperty('--h', (v + 1) / n);
    e.className = i === s.pivot ? 'pivot' : i === s.j ? 'scan' : s.l != null && (i < s.l || i > s.r) ? 'off' : i <= s.i && i >= s.l ? 'small' : ''; });
  const shuffled = () => { const a = [...Array(n).keys()]; for (let i = n - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  async function go() {
    const me = ++run, life = alive, a = shuffled(); let cmp = 0, sw = 0;
    const say = () => { out.textContent = L(`${cmp} comparisons · ${sw} swaps`, `porównania: ${cmp} · zamiany: ${sw}`); };
    const stop = () => me !== run || life !== alive;
    const swap = (i, j) => { if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; sw++; } };
    place(a); say(); if (!reduce) await wait(500);
    async function part(l, r) {
      let i = l - 1;
      for (let j = l; j < r; j++) {
        cmp++; const less = a[j] <= a[r];
        if (less) { i++; swap(i, j); }
        if (!reduce) { place(a, { l, r, i, j, pivot: r }); mark(box, less ? [8, 9] : [6]); say(); await wait(34); if (stop()) return -1; }
      }
      swap(i + 1, r); if (!reduce) { place(a, { l, r, i, pivot: i + 1 }); mark(box, [12]); say(); await wait(130); }
      return stop() ? -1 : i + 1;
    }
    async function qs(l, r) { if (l >= r) return true; const p = await part(l, r); if (p < 0) return false; return (await qs(l, p - 1)) && qs(p + 1, r); }
    if (await qs(0, n - 1)) { place(a); mark(box, []); say(); }
  }
  btn.addEventListener('click', go); place(shuffled()); onView(box.querySelector('.lab-stage'), go);
}

/* ---------- Splay tree ---------- */
function splayDemo(box) {
  const WORDS = ['mur', 'dom', 'rok', 'ale', 'kot', 'noc', 'tak', 'bez', 'las', 'pan', 'wir'].slice(0, small.matches ? 7 : 11), VW = small.matches ? 360 : 640; // phone: fewer, bigger targets
  const viz = box.querySelector('.viz'), out = box.querySelector('output'), NS = 'http://www.w3.org/2000/svg';
  const N = Object.fromEntries(WORDS.map((k) => [k, { k, l: null, r: null, x: 0, y: 0 }]));
  let top = null, raf = 0, rot = 0;
  for (const k of WORDS) { let p = top; if (!p) { top = N[k]; continue; } for (;;) { const s = k < p.k ? 'l' : 'r'; if (!p[s]) { p[s] = N[k]; break; } p = p[s]; } }
  const depth = (k) => { let p = top, d = 1; while (p.k !== k) { p = k < p.k ? p.l : p.r; d++; } return d; };
  // Same top-down splay as in Splay.cpp
  function splay(k, r) {
    const h = { l: null, r: null }; let lm = h, rm = h; rot = 0;
    for (;;) {
      if (k < r.k) { if (!r.l) break; if (k < r.l.k) { const q = r.l; r.l = q.r; q.r = r; r = q; rot++; if (!r.l) break; } rm.l = r; rm = r; r = r.l; rm.l = null; }
      else if (k > r.k) { if (!r.r) break; if (k > r.r.k) { const q = r.r; r.r = q.l; q.l = r; r = q; rot++; if (!r.r) break; } lm.r = r; lm = r; r = r.r; lm.r = null; }
      else break;
    }
    lm.r = r.l; rm.l = r.r; r.l = h.r; r.r = h.l; return r;
  }
  viz.innerHTML = `<svg class="tree" viewBox="0 0 ${VW} 420" role="group" aria-label="${L('Search tree, press a word to look it up', 'Drzewo wyszukiwania, naciśnij słowo, aby je znaleźć')}"></svg>`;
  const svg = viz.firstElementChild, mk = (n, a, p = svg) => { const e = document.createElementNS(NS, n); for (const q in a) e.setAttribute(q, a[q]); p.append(e); return e; };
  WORDS.forEach((k) => { N[k].line = mk('line', { class: 'edge' }); });
  WORDS.forEach((k) => {
    const g = N[k].g = mk('g', { class: 'node', tabindex: 0, role: 'button', 'aria-label': k });
    mk('rect', { class: 'zone', x: -31, y: -31, width: 62, height: 62 }, g); mk('rect', { x: -26, y: -15, width: 52, height: 30 }, g); mk('text', { 'text-anchor': 'middle', y: 5 }, g).textContent = k;
    g.addEventListener('click', () => find(k)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); find(k); } });
  });
  function layout() {
    let i = 0, deep = 0; const up = {};
    (function walk(p, d) { if (!p) return; walk(p.l, d + 1); p.tx = 28 + i++ * ((VW - 56) / (WORDS.length - 1)); p.ty = d; deep = Math.max(deep, d); if (p.l) up[p.l.k] = p; if (p.r) up[p.r.k] = p; walk(p.r, d + 1); })(top, 0);
    const h = Math.min(70, 360 / Math.max(1, deep)); WORDS.forEach((k) => { N[k].ty = 30 + N[k].ty * h; N[k].up = up[k] || null; N[k].g.classList.toggle('root', N[k] === top); });
  }
  const paint = () => WORDS.forEach((k) => { const p = N[k]; p.g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); const u = p.up || p; for (const [a, v] of [['x1', p.x], ['y1', p.y], ['x2', u.x], ['y2', u.y]]) p.line.setAttribute(a, v.toFixed(1)); });
  function move() { // critically damped feel, starts from where the nodes are now: can be interrupted by the next press
    cancelAnimationFrame(raf); let last = performance.now();
    const f = (now) => { const q = 1 - Math.pow(0.88, Math.min(64, now - last) / 16.7); last = now; let far = 0;
      WORDS.forEach((k) => { const p = N[k]; p.x += (p.tx - p.x) * q; p.y += (p.ty - p.y) * q; far = Math.max(far, Math.abs(p.tx - p.x), Math.abs(p.ty - p.y)); });
      paint(); if (far > 0.3) raf = requestAnimationFrame(f); };
    if (reduce) { WORDS.forEach((k) => { N[k].x = N[k].tx; N[k].y = N[k].ty; }); paint(); } else raf = requestAnimationFrame(f);
  }
  function find(k) {
    const d = depth(k); top = splay(k, top); layout(); move();
    mark(box, rot ? [2, 3, 4, 5, 11] : [15, 16, 17, 18]);
    WORDS.forEach((w) => N[w].g.classList.toggle('hit', w === k));
    out.textContent = d === 1 ? L(`“${k}” is at the root: found in 1 step`, `„${k}” jest w korzeniu: znalezione w 1 kroku`) : L(`“${k}”: ${d} steps this time, 1 next time`, `„${k}”: teraz ${d} ${d < 5 ? 'kroki' : 'kroków'}, następnym razem 1`);
  }
  layout(); WORDS.forEach((k) => { N[k].x = N[k].tx; N[k].y = N[k].ty; }); paint();
  out.textContent = L('Press a word', 'Naciśnij słowo');
  const deepest = [...WORDS].sort((a, b) => depth(b) - depth(a))[0];
  onView(box.querySelector('.lab-stage'), () => setTimeout(() => find(deepest), reduce ? 0 : 700));
}

/* ---------- Shortest path ---------- */
function pathDemo(box) {
  // Edges of the matrix V in floyd_warshall_paths.py
  const E = [[0, 1, 2], [0, 3, 3], [0, 4, 1], [0, 7, 10], [1, 2, 4], [2, 7, 3], [3, 7, 8], [4, 5, 2], [5, 6, 3], [6, 7, 1]];
  const XY = [[70, 210], [190, 70], [420, 60], [320, 160], [140, 350], [320, 375], [480, 330], [570, 200]].map(([x, y]) => (small.matches ? [x * 0.56, y] : [x, y])), n = 8;
  const D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity))), next = D.map((r) => r.map((_, j) => j));
  E.forEach(([a, b, w]) => { D[a][b] = D[b][a] = w; });
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) { D[i][j] = D[i][k] + D[k][j]; next[i][j] = next[i][k]; }
  const viz = box.querySelector('.viz'), out = box.querySelector('output'); let from = 0, to = 7, picking = false;
  viz.innerHTML = `<svg class="graph" viewBox="0 0 ${small.matches ? 360 : 640} 420" role="group" aria-label="${L('Road map: press the start, then the end', 'Mapa dróg: naciśnij początek, potem koniec')}">
    ${E.map(([a, b]) => `<line class="edge" x1="${XY[a][0]}" y1="${XY[a][1]}" x2="${XY[b][0]}" y2="${XY[b][1]}"/>`).join('')}
    <polyline class="route" pathLength="1" points=""/>
    ${E.map(([a, b, w]) => { const [x1, y1] = XY[a], [x2, y2] = XY[b]; return `<g class="w" data-w="${a}-${b}" transform="translate(${(x1 + x2) / 2} ${(y1 + y2) / 2})"><rect x="-13" y="-11" width="26" height="22"/><text text-anchor="middle" y="5">${w}</text></g>`; }).join('')}
    ${XY.map(([x, y], i) => `<g class="node" tabindex="0" role="button" aria-label="${i}" transform="translate(${x} ${y})"><rect class="zone" x="-31" y="-31" width="62" height="62"/><rect x="-20" y="-20" width="40" height="40"/><text text-anchor="middle" y="6">${i}</text></g>`).join('')}</svg>`;
  const nodes = [...viz.querySelectorAll('.node')], route = viz.querySelector('.route');
  function draw() {
    const p = [from]; while (p[p.length - 1] !== to) p.push(next[p[p.length - 1]][to]);
    nodes.forEach((g, i) => g.setAttribute('class', `node${p.includes(i) ? ' hit' : ''}${i === from || i === to ? ' root' : ''}`));
    viz.querySelectorAll('.w').forEach((g) => { const [a, b] = g.dataset.w.split('-').map(Number); g.classList.toggle('hit', p.some((v, i) => i && ((p[i - 1] === a && v === b) || (p[i - 1] === b && v === a)))); });
    route.setAttribute('points', p.map((v) => XY[v].join()).join(' '));
    if (!reduce) route.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' });
    mark(box, [4, 5]);
    const direct = E.find(([a, b]) => (a === from && b === to) || (b === from && a === to));
    out.textContent = `${p.join(' → ')} = ${D[from][to]}${direct && direct[2] > D[from][to] ? L(` · direct road: ${direct[2]}`, ` · droga wprost: ${direct[2]}`) : ''}`;
  }
  function pick(i) {
    if (!picking) { from = i; picking = true; route.setAttribute('points', ''); nodes.forEach((g, j) => g.setAttribute('class', `node${i === j ? ' root hit' : ''}`)); viz.querySelectorAll('.w').forEach((g) => g.classList.remove('hit')); mark(box, []); out.textContent = L(`From ${i} to… press the end point`, `Od ${i} do… naciśnij punkt końcowy`); }
    else if (i !== from) { to = i; picking = false; draw(); }
  }
  nodes.forEach((g, i) => { g.addEventListener('click', () => pick(i)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } }); });
  out.textContent = ' '; onView(box.querySelector('.lab-stage'), draw);
}

/* ---------- More code: rows that open ---------- */
const rowsHtml = (list, start = 1) => `<div class="rows">${list.map((p, i) => `<article class="row">
  <h2><button type="button" aria-expanded="false" aria-controls="row-${start + i}"><span class="n">${pad2(start + i)}</span><span class="nm">${esc(t(p.title))}</span><span class="tg">${esc(p.tag)}</span><span class="pl" aria-hidden="true"></span></button></h2>
  <div class="fold" id="row-${start + i}"><div><div class="in-row"><div class="about"><p>${esc(t(p.text))}</p>${linkTo(p)}</div>${codeBox(p.file, p.lang, p.code)}</div></div></div></article>`).join('')}</div>`;
function bindRows(box) {
  box.querySelectorAll('.row').forEach((row) => {
    const b = row.querySelector('button'), f = row.querySelector('.fold'), id = f.id;
    const set = (open) => { b.setAttribute('aria-expanded', String(open)); row.classList.toggle('open', open); f.inert = !open; if (open) opened.add(id); else opened.delete(id); };
    set(opened.has(id)); b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
  });
}

/* ---------- Page ---------- */
const DEMOS = { checks: checksDemo, sort: sortDemo, tree: splayDemo, paths: pathDemo };
const labHtml = (p, i) => `<section class="lab reveal" id="${p.id}">
  <header class="lab-head"><div class="num">${pad2(i + 1)}</div><h2>${esc(t(p.title))}</h2><div><p>${esc(t(p.text))}</p>${linkTo(p)}</div></header>
  <div class="lab-body"><div class="lab-stage"><div class="viz"></div><div class="lab-bar">${p.button ? `<button type="button">${esc(t(p.button))}</button>` : ''}<output${p.demo === 'sort' ? ' aria-live="off"' : ''}></output></div></div>${codeBox(p.demo === 'checks' ? 'js/lab.js' : p.file, p.lang, p.code)}</div></section>`;
window.renderLab = (root) => {
  alive++; views.forEach((o) => o.disconnect()); views = [];
  const labs = IT.filter((p) => p.demo), rest = IT.filter((p) => !p.demo);
  root.innerHTML = `${labs.map(labHtml).join('')}<section class="more reveal" id="more" aria-label="${UI[LANG].moreCode}">${rowsHtml(rest, labs.length + 1)}</section>`;
  labs.forEach((p) => DEMOS[p.demo](document.getElementById(p.id)));
  bindRows(root);
};
small.addEventListener('change', () => { const root = document.getElementById('it-feed'); if (root) { renderLab(root); root.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')); } });
})();
