// Deterministic QA run: every page at four widths, inside same-origin iframes. One call, one compact JSON.
//   /__qa/run.html            all pages      /__qa/run.html?pages=it.html&widths=375   a part
//   in a tool: navigate there, then  await window.qa   -> { verdict, fail: [...], warn: [...], info: {...} }
// fail = breaks a rule of the Brief or WCAG 2.2 AA. warn = needs a human look. Rules are listed in tools/qa/README.md.
const q = new URLSearchParams(location.search);
const PAGES = (q.get('pages') || 'index.html,graphics.html,it.html').split(',');
const SIZES = { 320: 640, 375: 812, 768: 1024, 1440: 900 };
const WIDTHS = (q.get('widths') || '320,375,768,1440').split(',').map(Number);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = [], warn = [], info = {};
// The same finding at several widths, or on several elements of one kind (key), is one line
const add = (list, rule, page, w, what, key = what) => {
  const old = list.find((f) => f.rule === rule && f.page === page && f.key === key);
  if (old) { old.n++; if (!old.at.includes(w)) old.at.push(w); } else list.push({ rule, page, at: [w], what, key, n: 1 });
};
async function open(page, w, h = SIZES[w] || 900) {
  document.querySelectorAll('iframe').forEach((f) => f.remove());
  const f = document.createElement('iframe'); f.width = w; f.height = h; f.src = `/${page}${page.includes('?') ? '&' : '?'}__qa`;
  document.body.append(f); await new Promise((r) => { f.onload = r; }); await wait(700);
  return f.contentWindow;
}
const name = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''} "${(e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28)}"`;
const visible = (W, e) => { if (e.closest('[inert],[aria-hidden=true]')) return false; const r = e.getBoundingClientRect(), s = W.getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && !e.classList.contains('skip'); };
const go = async (W, y) => { W.scrollTo({ top: y, behavior: 'instant' }); await wait(30); };

const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const rgba = (s) => { const m = s.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m.slice(0, 3), 1] : m; };
const over = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3]));

async function checkPage(page, w) {
  const W = await open(page, w), d = W.document, Q = W.__Q, h = W.innerHeight;
  const F = (rule, what, key) => add(fail, rule, page, w, what, key), A = (rule, what, key) => add(warn, rule, page, w, what, key);
  // Scroll through once: lazy media, reveals, late errors
  for (let y = 0; y < d.documentElement.scrollHeight; y += h * 0.8) { await go(W, y); await wait(40); }
  await wait(500);
  Q.errors.forEach((e) => F('no-errors', e));
  const res = W.performance.getEntriesByType('resource');
  res.filter((r) => r.responseStatus >= 400).forEach((r) => F('no-404', r.name));
  res.filter((r) => new URL(r.name).host !== location.host).forEach((r) => F('own-files', r.name));
  const cls = Q.shifts.reduce((s, [v]) => s + v, 0);
  if (cls > 0.1) F('layout-shift', `CLS ${cls.toFixed(3)}: ${Q.shifts.sort((a, b) => b[0] - a[0])[0][1]}`); else if (cls > 0.02) A('layout-shift', `CLS ${cls.toFixed(3)}: ${Q.shifts.sort((a, b) => b[0] - a[0])[0][1]}`);
  if (d.documentElement.scrollWidth > d.documentElement.clientWidth) F('no-side-scroll', `${d.documentElement.scrollWidth} > ${d.documentElement.clientWidth}`);
  await go(W, 0);
  // html clips its overflow, so too-wide content does not scroll: it is silently cut. Decoration (aria-hidden) may be.
  for (const e of d.body.querySelectorAll('*')) {
    const r = e.getBoundingClientRect(); if (r.right <= w + 1 && r.left >= -1 || !visible(W, e)) continue;
    let p = e.parentElement; while (p !== d.body && W.getComputedStyle(p).overflowX === 'visible') p = p.parentElement;
    if (p === d.body) F('cut-off', `${name(e)} ${Math.round(r.left)}..${Math.round(r.right)} of ${w}`, `${e.tagName}${e.className}`);
  }

  // "Loaded" is not "visible": an AVIF of odd size made by sips decodes in Chrome to full transparency, without an error
  for (const e of d.querySelectorAll('img')) {
    if (!e.complete) continue; if (!e.naturalWidth) { F('blank-image', `${e.src.split('/').pop()} did not decode`); continue; }
    const c = d.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 32; x.drawImage(e, 0, 0, 32, 32);
    if (!x.getImageData(0, 0, 32, 32).data.some((v, i) => i % 4 === 3 && v)) F('blank-image', e.currentSrc.split('/').pop());
  }
  // One side clipped, the other open: Safari makes a layer millions of px large and everything inside shakes (docs/Safari tremor.md)
  d.querySelectorAll('body, body *').forEach((e) => { const s = W.getComputedStyle(e); if ((s.overflowX === 'clip') !== (s.overflowY === 'clip')) F('half-clip', `${name(e).slice(0, 40)} overflow ${s.overflowX} ${s.overflowY}`, e.className || e.tagName); });
  // Tilting works fit their frame, unclipped (docs/Safari tremor.md)
  d.querySelectorAll('.frame.tilt').forEach((e) => { const m = e.querySelector('img,video'); if (getComputedStyle(e).overflowX !== 'visible' || (m && m.offsetWidth > e.offsetWidth + 1)) F('tilt-clipped', (m && (m.currentSrc || m.src).split('/').pop()) || 'frame'); });
  d.querySelectorAll('.ed .frame > img, .deck-card .frame > img').forEach((e) => { const a = e.getBoundingClientRect().width, b = e.parentElement.getBoundingClientRect().width; if (a > b * 1.01) F('work-cropped', `${e.src.split('/').pop()} zoomed ${(a / b).toFixed(2)}`); });

  // Structure
  const ids = [...d.querySelectorAll('[id]')].map((e) => e.id); ids.filter((x, i) => ids.indexOf(x) !== i).forEach((x) => F('unique-ids', x));
  const hs = [...d.querySelectorAll('h1,h2,h3,h4,h5')].map((e) => +e.tagName[1]);
  if (hs.filter((x) => x === 1).length !== 1) F('headings', `${hs.filter((x) => x === 1).length} h1`);
  hs.forEach((x, i) => { if (i && x - hs[i - 1] > 1) F('headings', `h${hs[i - 1]} then h${x}`); });
  d.querySelectorAll('img:not([alt])').forEach((e) => F('img-alt', e.src));
  if (!d.querySelector('a[href="index.html"]')) F('way-home', 'no link to the home page');
  if (page !== 'index.html' && !d.querySelector('.nav [aria-current=page]')) F('where-am-i', 'current page not marked in nav');
  for (const a of d.querySelectorAll('a[href]')) {
    const u = new URL(a.href);
    if (u.host === location.host && u.hash && u.pathname === W.location.pathname && !d.getElementById(decodeURIComponent(u.hash.slice(1)))) F('dead-anchor', name(a));
    else if (u.host === location.host && !u.hash) { info.links ??= {}; info.links[u.pathname] ??= (await fetch(u.pathname)).status; if (info.links[u.pathname] >= 400) F('dead-link', `${name(a)} -> ${u.pathname}`); }
    if (a.target === '_blank' && !/noopener|noreferrer/.test(a.rel)) F('noopener', name(a));
  }

  const still = d.createElement('style'); still.textContent = '*,*::before,*::after{transition:none!important}'; d.head.append(still); // everything in its final place and colour: a section still rising lay under the next one
  d.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')); // a busy computer can scroll past one before it wakes up
  await wait(50);

  // Controls: a name, a big enough zone, nothing lying on top
  const ctl = [...d.querySelectorAll('a[href]:not(.side),button,[role=button],input')].filter((e) => visible(W, e)); // .side: the home halves overlap on purpose
  // before the size filter: a link without text has no size at all
  d.querySelectorAll('a[href],button').forEach((e) => { if (!e.closest('[inert],[aria-hidden=true]') && !(e.getAttribute('aria-label') || e.textContent || e.querySelector('img')?.alt || '').trim()) F('control-name', `${name(e)} ${e.getAttribute('href') || ''}`); });
  for (const e of ctl) {
    const r0 = e.getBoundingClientRect();
    if (r0.top < 0 || r0.bottom > h) await go(W, W.scrollY + r0.top - h / 2);
    const r = e.getBoundingClientRect(), z = W.getComputedStyle(e, '::after');
    const zone = Math.max(r.height, z.content !== 'none' && z.position === 'absolute' ? parseFloat(z.height) || 0 : 0);
    if (w <= 768 && zone < 24) F('tap-24', `${name(e)} ${Math.round(zone)}px`); else if (w <= 768 && zone < 43.5) A('tap-44', `${name(e)} ${Math.round(zone)}px`, `${e.tagName}${e.getAttribute('class')}${Math.round(zone)}`);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (cy > 60 || e.closest('.nav')) { const hit = d.elementFromPoint(cx, cy); if (hit && !e.contains(hit) && !hit.contains(e)) F('covered', `${name(e)} under ${name(hit)}`); }
  }
  await go(W, 0);

  // Text: contrast (only where the background is a plain colour), sizes in use, text cut by its box
  const sizes = {};
  const walk = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement; if (!walk.currentNode.data.trim() || !visible(W, e) || e.closest('script,style,.code-bg,.sr-only')) continue;
    const s = W.getComputedStyle(e), px = parseFloat(s.fontSize); sizes[px] = (sizes[px] || 0) + 1;
    if (px < 10) F('text-10px', name(e));
    if (e.closest('.nav.clear, .lens, .intro, .deck-cap:not(.on), .drum, .spreads, .rail') || s.mixBlendMode !== 'normal') continue; // blended or faded on purpose
    let bg = null, alpha = 1, plain = true;
    for (let p = e; p; p = p.parentElement) { const c = W.getComputedStyle(p); if (p.classList.contains('reveal')) { /* fades in */ } else alpha *= +c.opacity; if (!bg) { if (c.backgroundImage !== 'none') plain = false; const b = rgba(c.backgroundColor); if (b[3] > 0.9) bg = b; } }
    if (!plain) continue; bg ??= [255, 255, 255, 1];
    const fg = rgba(s.color), L1 = lum(over([...fg.slice(0, 3), fg[3] * alpha], bg)), L2 = lum(bg), c = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (c < (px >= 24 || (px >= 18.6 && +s.fontWeight >= 700) ? 3 : 4.5)) F('contrast', `${name(e)} ${c.toFixed(2)}:1`, `${e.tagName}${e.className}${c.toFixed(1)}`);
  }
  info[page] ??= { kb: 0 };
  info[page].kb = Math.max(info[page].kb, Math.round(res.reduce((s, r) => s + (r.encodedBodySize || 0), 0) / 1024));
  info[page].cls = Math.max(info[page].cls || 0, +cls.toFixed(3));
  if (w === 1440 || w === 375) info[page][`font${w}`] = Object.keys(sizes).map(Number).sort((a, b) => a - b).map((x) => +x.toFixed(1)).join(' ');
  const nav = d.querySelector('.nav').getBoundingClientRect(); (info.navHeight ??= {})[`${page}@${w}`] = nav.height;
  const ch = [...d.querySelectorAll('.nav a, .nav button')].filter((e) => visible(W, e)).map((e) => { const { left, right } = e.getBoundingClientRect(); return { left, right, lang: !!e.closest('.lang') }; }).sort((a, b) => a.left - b.left);
  ch.forEach((r, i) => { if (i && r.left - ch[i - 1].right < 6 && !(r.lang && ch[i - 1].lang)) F('nav-gap', `${Math.round(r.left - ch[i - 1].right)}px between items ${i} and ${i + 1}`); });
}

// Language: switch works, is remembered in <html lang>, and nothing stays in the other language
async function checkLanguage(page) {
  const keep = localStorage.getItem('lang'); const W = await open(page, 1440), d = W.document, [pl, en] = d.querySelectorAll('.lang button');
  const texts = () => { const s = new Set(), t = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT); while (t.nextNode()) { const x = t.currentNode.data.trim(); if ((x.match(/(^|\s)\p{Ll}{3,}/gu) || []).length > 2 && !t.currentNode.parentElement.closest('script,style,pre,.code-bg')) s.add(x); } return s; };
  en.click(); await wait(80); const a = texts(); if (d.documentElement.lang !== 'en') add(fail, 'language', page, 1440, 'lang not en');
  pl.click(); await wait(80); if (d.documentElement.lang !== 'pl' || pl.getAttribute('aria-pressed') !== 'true') add(fail, 'language', page, 1440, 'PL not applied');
  texts().forEach((x) => { if (a.has(x)) add(warn, 'untranslated', page, 1440, x.slice(0, 60)); });
  if (d.documentElement.scrollWidth > d.documentElement.clientWidth) add(fail, 'no-side-scroll', page, 1440, 'in PL');
  en.click(); if (keep) localStorage.setItem('lang', keep); else localStorage.removeItem('lang');
}

// Nav on every phone width, in both languages: one row, nothing touches, nothing sticks out
async function checkNavRow(page) {
  const keep = localStorage.getItem('lang'), W = await open(page, 320), d = W.document, f = document.querySelector('iframe'), nav = d.querySelector('.nav');
  for (const n of [0, 1]) {
    d.querySelectorAll('.lang button')[n].click(); const l = d.documentElement.lang.toUpperCase();
    for (let w = 320; w <= 480; w += 5) {
      f.width = w; await wait(20); const r = [...nav.querySelectorAll('a, button')].filter((e) => visible(W, e)).map((e) => [e, e.getBoundingClientRect()]).sort((a, b) => a[1].left - b[1].left), mid = nav.getBoundingClientRect().height / 2;
      r.forEach(([e, q], i) => {
        if (Math.abs(q.top + q.height / 2 - mid) > 4) add(fail, 'nav-row', page, w, `${l}: ${name(e)} is ${Math.round(q.top + q.height / 2 - mid)}px off the row`, l + e.textContent);
        if (q.left < 0 || q.right > w) add(fail, 'nav-row', page, w, `${l}: ${name(e)} sticks out of the screen`, l + e.textContent + 'out');
        if (i && q.left - r[i - 1][1].right < (e.closest('.lang') && r[i - 1][0].closest('.lang') ? -1 : 6)) add(fail, 'nav-row', page, w, `${l}: ${name(e)} touches ${name(r[i - 1][0])}`, l + e.textContent + 'gap');
      });
    }
  }
  if (keep) localStorage.setItem('lang', keep); else localStorage.removeItem('lang');
}

// Footer: both lists open below the fixed nav; at no phone width does one control take the press of another or a "·" hang; the counting choice leaves the address
async function checkFooter(page) {
  const keep = ['lang', 'stats'].map((k) => [k, localStorage.getItem(k)]);
  let W = await open(page, 320), d = W.document; const f = document.querySelector('iframe'), bad = (rule, w, x, key) => add(fail, rule, page, w, x, key);
  const btns = [...d.querySelectorAll('footer .col-toggle')]; if (!btns.length) return;
  for (const b of btns) {
    const shell = d.getElementById(b.getAttribute('aria-controls')); b.click();
    let y = NaN; for (let i = 0, still = 0; i < 40 && still < 4; i++) { await wait(100); const now = W.scrollY + shell.offsetHeight; still = now === y ? still + 1 : 0; y = now; } // until the height and the scroll have settled
    const top = shell.querySelector('dt').getBoundingClientRect().top, nav = d.querySelector('.nav').getBoundingClientRect().bottom;
    if (top < nav) bad('list-start', 320, `#${shell.id} starts at ${Math.round(top)}px, the nav ends at ${Math.round(nav)}px`);
    if (d.querySelectorAll('.col-shell.open').length !== 1) bad('list-start', 320, 'two lists open at once');
  }
  btns.at(-1).click(); await wait(700);
  for (const l of d.querySelectorAll('.lang button')) {
    l.click();
    for (let w = 320; w <= 560; w += 10) {
      f.width = w; await wait(20); await go(W, d.documentElement.scrollHeight);
      for (const e of d.querySelectorAll('footer > a, footer > .col-toggle')) {
        const r = e.getBoundingClientRect(); let hit;
        for (const y of [r.top + 3, r.bottom - 3]) for (let x = r.left + 2; x < r.right; x += 5) { const o = d.elementFromPoint(x, y)?.closest('a,button'); if (o && o !== e) hit = o; }
        if (hit) bad('footer-taps', w, `${l.textContent}: ${name(hit)} takes the press of ${name(e)}`);
      }
      d.querySelectorAll('footer > .col-sep').forEach((s) => { const a = s.getClientRects(), b = s.nextElementSibling.getClientRects()[0]; if (a.length && Math.abs(a[0].top - b.top) > 6) bad('footer-taps', w, `${l.textContent}: "·" hangs at the end of a line`); });
    }
  }
  W = await open(`${page}?stats=on`, 320); if (/stats=/.test(W.location.search)) bad('stats-address', 320, '?stats= stays in the address: "Back" undoes a later choice');
  keep.forEach(([k, v]) => (v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v)));
}

// Sound: starts with the press, one short sound at a time, silence once input stops, music only from its button
async function checkSound() {
  const page = 'index.html', bad = (x) => add(fail, 'sound', page, 1440, x), keep = localStorage.getItem('music');
  localStorage.removeItem('music');
  const W = await open(page, 1440), Q = W.__Q, press = (e) => e.dispatchEvent(new W.PointerEvent('pointerdown', { bubbles: true, button: 0 }));
  await wait(500); W.document.body.dispatchEvent(new W.PointerEvent('pointerdown', { bubbles: true, button: 0 })); await wait(300);
  if (Q.audio.length) bad('something played without a control being pressed');
  if (W.eval('Sound.state') !== 'running') { add(warn, 'sound', page, 1440, `audio is ${W.eval('Sound.state')} here (no real gesture): click once on this page, reload, run again`); return; }
  const btn = W.document.querySelectorAll('.lang button'); let t0 = W.performance.now(); press(btn[0]);
  if (!Q.audio.length || Q.audio[0].at - t0 > 20) bad('short sound does not start with the press');
  for (let i = 0; i < 14; i++) { press(btn[i % 2]); await wait(40); }
  const last = W.performance.now(); await wait(700);
  const ui = Q.audio.filter((v) => !v.loop);
  ui.forEach((v, i) => { if (i && ui[i - 1].end - v.at > 30) bad('two short sounds overlap'); });
  if (ui.some((v) => v.at > last)) bad('a sound started after the last press');
  W.document.querySelector('.music').click(); await wait(1500);
  if (Q.audio.filter((v) => v.loop).length !== 1) bad('music button does not start exactly one loop');
  W.document.querySelector('.music').click(); await wait(100);
  if (Q.audio.some((v) => v.loop && v.end === Infinity)) bad('music does not stop');
  localStorage.setItem('music', 'on'); W.document.querySelector('.music').click(); await wait(300); // remembered "on", but silent: the browser has not let it start
  if (!W.eval('Sound.musicWanted') || W.document.querySelector('.music').getAttribute('aria-pressed') !== 'true') bad('a press on the silent music button does not start the music');
  if (keep) localStorage.setItem('music', keep); else localStorage.removeItem('music');
}

// Pinned stages on Graphics: a stop on every work, and never a rest between two of them
async function checkStops() {
  const page = 'graphics.html', W = await open(page, 1440), d = W.document, bad = (x) => add(fail, 'stops', page, 1440, x);
  const el = d.querySelector('.spreads'), n = d.querySelectorAll('.spread').length, step = (el.offsetHeight - W.innerHeight) / (n - 1);
  const top = el.getBoundingClientRect().top + W.scrollY, open_ = () => [...d.querySelectorAll('.spread')].findIndex((s) => s.querySelector('.sp-fold').classList.contains('open'));
  const settle = async (ok) => { await wait(400); for (let i = 0; i < 26 && !ok(); i++) await wait(100); }; // a loaded computer animates slower: up to 3 s
  const pinned = !W.matchMedia('(prefers-reduced-motion: reduce)').matches; // reduced motion: a plain list, nothing stops, only the light is checked
  if (pinned) for (let i = 0; i < n; i++) { await go(W, top + i * step); await settle(() => open_() === i); const a = open_(); await go(W, top + (i + (i < n - 1 ? 0.2 : -0.2)) * step); await wait(60); if (a !== i) bad(`work ${i + 1}: ${a + 1} is open`); else if (open_() !== i) bad(`work ${i + 1} does not hold`); }
  await go(W, top + 1.5 * step); if (pinned) await settle(() => open_() >= 0); if (pinned && open_() < 0) bad('rests between two works');
  // Light: the colour of the open work and nothing else at a stop; never brighter than one lamp on the way, slow, fast or back
  const glow = () => [...d.querySelectorAll('.glow i')].map((l) => [+l.style.opacity, l.style.getPropertyValue('--c')]).filter(([o]) => o);
  const accent = (i) => d.querySelectorAll('.spread')[i].dataset.accent, lit = (i) => { const g = glow(); return accent(i) ? g.length === 1 && g[0][0] === 1 && g[0][1] === accent(i) : !g.length; };
  const sweep = async (a, b, ms) => {
    let prev = null, jump = 0, sum = 0, low = 1; const t0 = performance.now();
    for (let p = 0; p < 1;) { p = Math.min(1, (performance.now() - t0) / ms); W.scrollTo({ top: top + (a + (b - a) * p) * step, behavior: 'instant' }); await new Promise((r) => W.requestAnimationFrame(r)); const g = Object.fromEntries(glow().map(([o, c]) => [c, o])); const all = Object.values(g).reduce((x, y) => x + y, 0); sum = Math.max(sum, all); if (p > 0.1) low = Math.min(low, all); if (prev) for (const c in { ...prev, ...g }) jump = Math.max(jump, (g[c] || 0) - (prev[c] || 0)); prev = g; }
    await settle(() => lit(b)); if (!lit(b)) bad(`light is wrong after ${a + 1} to ${b + 1} in ${ms} ms: ${JSON.stringify(glow())}`);
    if (sum > 1.01) bad(`two lights add up to ${sum.toFixed(2)} (${a + 1} to ${b + 1}, ${ms} ms)`);
    if (pinned && ms / Math.abs(b - a) > 600 && low < 0.93) bad(`light flickers down to ${low.toFixed(2)} on an ordinary scroll (${a + 1} to ${b + 1}, ${ms} ms)`);
    return +jump.toFixed(2);
  };
  await go(W, top); await settle(() => lit(0));
  info.glowJump = { slow: await sweep(0, 2, 3000), usual: await sweep(2, 6, 2700), usualBack: await sweep(6, 2, 2700), fast: await sweep(2, n - 1, 500), back: await sweep(n - 1, 0, 700) }; // biggest rise of a lamp between two frames: a flash. A fall is fine: the work itself has left
  if (info.glowJump.slow > 0.35) bad(`light jumps by ${info.glowJump.slow} in one frame on a slow scroll`);
  if (Math.max(info.glowJump.fast, info.glowJump.back) > 0.45) bad(`light flashes on a fast scroll: ${JSON.stringify(info.glowJump)}`);
  await go(W, top + n * step + W.innerHeight); await wait(200); if (glow().length) bad('light stays on after the section');
  if (!pinned) return;
  const playing = [...d.querySelectorAll('video')].filter((v) => !v.paused).length; if (playing > 1) bad(`${playing} videos play at once`);
}

// A turned tablet or a resized window stays on the same work: pinned stage, plain list and back, in both sections
async function checkTurn() {
  const page = 'graphics.html', W = await open(page, 1440), d = W.document, f = document.querySelector('iframe'); if (W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
  for (const [box, one] of [['.deck', '.deck-card'], ['.spreads', '.spread']]) {
    const el = d.querySelector(box), all = [...el.querySelectorAll(one)], n = all.length, k = n - 3, pinned = () => el.matches('.pinned, .compact');
    const now = () => { const r = el.getBoundingClientRect(); return pinned() ? -r.top / (r.height - el.firstElementChild.offsetHeight) * (n - 1) : all.reduce((b, e, i) => (Math.abs(mid(e) - W.innerHeight / 2) < Math.abs(mid(all[b]) - W.innerHeight / 2) ? i : b), 0); };
    f.width = 1440; f.height = 900; await wait(250); await go(W, el.getBoundingClientRect().top + W.scrollY + k * (el.offsetHeight - 900) / (n - 1)); await wait(300);
    let from = '1440x900';
    for (const [w, h] of [[1024, 768], [768, 1024], [375, 812], [812, 375], [375, 812], [768, 1024], [375, 812], [1440, 900]]) {
      f.width = w; f.height = h; await wait(300); const at = now(); // longer than the pause after which the page notes the work
      if (Math.abs(at - k) > 0.3) { add(fail, 'same-work', page, w, `${box}: ${from} to ${w}x${h} shows work ${(at + 1).toFixed(1)} instead of ${k + 1}`); const r = el.getBoundingClientRect(); // stand on it again, so that one fault is not counted twice
        if (pinned()) await go(W, r.top + W.scrollY + k * (r.height - el.firstElementChild.offsetHeight) / (n - 1)); else await go(W, mid(all[k]) + W.scrollY - h / 2); await wait(300); }
      from = `${w}x${h}`;
    }
  }
  // Gone from a work to the top; the address bar comes out before the page has noted it; then a turn: stay at the top
  f.width = 375; f.height = 812; await wait(300); await go(W, mid(d.querySelectorAll('.spread')[4]) + W.scrollY - 406); await wait(300);
  await go(W, 0); f.height = 740; await wait(300); f.width = 812; f.height = 375; await wait(300);
  if (W.scrollY > 5) add(fail, 'same-work', page, 812, `a turn at the top of the page throws to ${Math.round(W.scrollY)}px, to a work already left`);
}

// The cloud must drift, not stop and start: step its animations through a minute and count the moments of rest
async function checkCloud() {
  const W = await open('graphics.html', 1440), e = W.document.querySelector('.deck-cloud'); if (!e || W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const an = e.getAnimations(), at = []; if (!an.length) return add(fail, 'cloud-drift', 'graphics.html', 1440, 'the cloud does not move');
  an.forEach((x) => x.pause());
  for (let ms = 0; ms < 60000; ms += 100) {
    an.forEach((x) => { x.currentTime = ms; }); const s = W.getComputedStyle(e), m = new DOMMatrix(s.transform), [x = 0, y = 0] = s.translate.split(' ').map((v) => parseFloat(v) || 0);
    at.push([x + m.e, y + m.f, ((parseFloat(s.rotate) || 0) * Math.PI / 180 + Math.atan2(m.b, m.a)) * 150]); // turn: what the edge of the cloud travels
  }
  const v = at.slice(1).map((p, i) => Math.hypot(...p.map((c, k) => c - at[i][k]))), mid = [...v].sort((a, b) => a - b)[v.length >> 1], rest = Math.round(v.filter((x) => x < mid * 0.15).length / v.length * 100);
  (info['graphics.html'] ??= {}).cloudRest = `${rest}%`;
  // It hangs over the cards, never over the words beside them, wherever it has drifted to
  const d = W.document, f = document.querySelector('iframe'), el = d.querySelector('.deck');
  for (const [w, h] of [[768, 1024], [834, 1112], [900, 700], [1024, 768], [1024, 1366], [1110, 830], [1280, 640], [1440, 900], [1440, 700], [1920, 1080], [1100, 620], [1920, 620]]) {
    f.width = w; f.height = h; await wait(200); await go(W, el.getBoundingClientRect().top + W.scrollY + 5); await wait(60);
    for (const l of d.querySelectorAll('.lang button')) {
      l.click(); const c = d.querySelector('.deck-cloud'), g = c.offsetWidth / 1256, o = c.getAnimations(); o.forEach((x) => x.cancel()); // l.click() builds a new cloud
      const r = c.getBoundingClientRect(), x0 = r.left + 228 * g - 12, y0 = r.top + 228 * g - 12, y1 = r.bottom - 228 * g + 12; // the letters without the glow, plus the drift
      const nav = d.querySelector('.nav').getBoundingClientRect().bottom; if (y0 < nav) add(fail, 'cloud-text', 'graphics.html', w, `${w}x${h}: the cloud goes ${Math.round(nav - y0)}px under the nav`);
      const R = d.createRange(); for (const t of d.querySelectorAll('.deck-side .lead, .deck-intro, .deck-cap.on *')) { R.selectNodeContents(t); const hit = [...R.getClientRects()].find((q) => q.right > x0 && q.bottom > y0 && q.top < y1); if (hit) { add(fail, 'cloud-text', 'graphics.html', w, `${l.textContent} ${w}x${h}: the cloud covers "${t.textContent.slice(0, 24)}" by ${Math.round(hit.right - x0)}px`, l.textContent + w + h); break; } }
    }
  }
  if (rest > 3) add(fail, 'cloud-drift', 'graphics.html', 1440, `the cloud stands still ${rest}% of the time: it stops and starts again`);
}

// Safari on a Mac stops CSS transitions and animations for as long as the page scrolls (Brief #79, #86). So on the way
// through the page nothing on screen may fade or move by CSS: only by the scroll itself or by a script.
async function checkScrollFade(page) {
  const W = await open(`${page}?safari`, 1440), d = W.document, end = d.documentElement.scrollHeight; if (!W.matchMedia('(hover:hover) and (pointer:fine)').matches || W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  await wait(400); const moves = /^(all|opacity|transform|translate|rotate|scale)$/;
  for (let y = 0; y < end; y += 150) {
    W.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => W.requestAnimationFrame(() => W.requestAnimationFrame(r)));
    for (const a of d.getAnimations()) {
      const e = a.effect && a.effect.target; if (!e || a.playState !== 'running') continue;
      const what = a.transitionProperty || a.effect.getKeyframes().flatMap((k) => Object.keys(k)).find((k) => moves.test(k)) || ''; if (!moves.test(what)) continue;
      const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < W.innerHeight) add(fail, 'scroll-fade', page, 1440, `${name(e).slice(0, 60)}: ${what} by CSS, Safari freezes it while the page scrolls`, String(e.className).split(' ')[0] + what);
    }
  }
}

// A cursor at the edge of a work: the tilt must not flutter, and nothing but opacity and transform may change (Safari repaints the picture otherwise)
async function checkTilt() {
  const W = await open('graphics.html', 1440), d = W.document; if (!W.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const f = d.querySelector('.ed .frame.tilt'), F = (what) => add(fail, 'tilt-steady', 'graphics.html', 1440, what); if (!f) return F('no tilting work');
  const frame = () => new Promise((r) => W.requestAnimationFrame(r)), ry = () => parseFloat(f.style.getPropertyValue('--ry')) || 0;
  const paint = () => W.getComputedStyle(f).boxShadow + W.getComputedStyle(f, '::after').borderTopColor;
  f.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(300);
  const r = f.getBoundingClientRect(), y = Math.max(80, r.top + r.height / 2), before = paint(); let was = [], turns = 0;
  // Events as a browser sends them: to whatever is under the cursor now, "leave" to whatever no longer is
  const mouse = (x) => {
    const hit = d.elementFromPoint(x, y), now = []; for (let e = hit; e; e = e.parentElement) now.push(e);
    was.filter((e) => !now.includes(e)).forEach((e) => e.dispatchEvent(new W.PointerEvent('pointerleave', { pointerType: 'mouse' })));
    if (hit) hit.dispatchEvent(new W.PointerEvent('pointermove', { clientX: x, clientY: y, bubbles: true, pointerType: 'mouse' })); was = now;
  };
  for (const inset of [2, 4, 6, 8]) {
    let last = ry(), dir = 0;
    for (let i = 0; i < 40; i++) { mouse(r.left + inset + (i % 2) * 0.5); await frame(); const v = ry(), s = Math.abs(v - last) < 0.02 ? 0 : Math.sign(v - last); if (s && dir && s !== dir) turns++; if (s) dir = s; last = v; }
    if (inset === 8 && Math.abs(last) < 1) F('the work does not tilt'); if (inset === 8 && paint() !== before) F('shadow or border of the frame changes with the tilt: the picture is painted again on every frame');
    if (inset < 8) { mouse(2); await wait(500); }
  }
  if (turns > 2) F(`the tilt changes direction ${turns} times with the cursor at the edge`);
  mouse(2); await wait(1500); if (ry() || f.querySelector('.glare')) F('the work does not come to rest');
}

// Lab on IT: the demos do what their text says, whatever is pressed
async function checkLab() {
  const page = 'it.html', W = await open(page, 1440), d = W.document, bad = (x) => add(fail, 'lab', page, 1440, x), $ = (s) => d.querySelector(s);
  const press = (e) => e.dispatchEvent(new W.MouseEvent('click', { bubbles: true })), see = async (id) => { $(id).scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(150); };
  const till = async (f, ms) => { for (let i = 0; i < ms / 50 && !f(); i++) await wait(50); return f(); };
  await see('#qa .lab-stage');
  if (!await till(() => d.querySelectorAll('.checks .ok, .checks .bad').length === d.querySelectorAll('.checks li').length, 8000)) bad('self-checks do not finish');
  d.querySelectorAll('.checks .bad').forEach((e) => bad(`self-check is red: ${e.textContent}`));
  press(d.querySelectorAll('.checks button')[1]); if (!$('#qa .code').textContent.includes('noErrors')) bad('pressing a check does not show its code');

  await see('#sorting .lab-stage'); press($('#sorting button')); await wait(300); press($('#sorting button')); // restarted halfway
  const bars = () => [...d.querySelectorAll('.bars i')].map((e) => [+e.style.transform.match(/-?[\d.]+/)[0], +e.style.getPropertyValue('--h')]).sort((a, b) => a[0] - b[0]).map((b) => b[1]);
  const sorted = () => { const b = bars(); return b.length > 5 && b.every((v, i) => !i || v > b[i - 1]) && !$('.bars i[class]:not([class=""])'); };
  if (!await till(sorted, 24000)) bad('bars are not sorted at the end');

  await see('#tree .lab-stage'); await wait(900);
  for (const g of [...d.querySelectorAll('.tree .node')].slice(0, 7)) {
    press(g); const top = d.querySelectorAll('.tree .node.root'); if (top.length !== 1 || top[0] !== g) bad(`"${g.textContent}" does not move to the root`);
  }
  await wait(900); const xs = [...d.querySelectorAll('.tree .node')].map((g) => [+g.getAttribute('transform').match(/[\d.]+/)[0], g.textContent]).sort((a, b) => a[0] - b[0]).map((n) => n[1]);
  if (xs.some((w, i) => i && w < xs[i - 1])) bad('tree is out of order after the rotations');

  await see('#paths .lab-stage'); await wait(300);
  const roads = [...d.querySelectorAll('.graph .w')].map((g) => [...g.dataset.w.split('-').map(Number), +g.textContent]), nodes = [...d.querySelectorAll('.graph .node')], n = nodes.length;
  for (let a = 0; a < n; a++) {
    const best = Array(n).fill(Infinity); best[a] = 0; for (let k = 0; k < n; k++) roads.forEach(([x, y, w]) => { best[y] = Math.min(best[y], best[x] + w); best[x] = Math.min(best[x], best[y] + w); }); // Bellman-Ford: another method than the one shown
    for (let b = 0; b < n; b++) if (a !== b) {
      press(nodes[a]); press(nodes[b]); const [way, sum] = $('#paths output').textContent.split(' = '), p = way.split(' → ').map(Number);
      const len = p.slice(1).reduce((s, v, i) => s + (roads.find(([x, y]) => (x === v && y === p[i]) || (y === v && x === p[i])) || [0, 0, NaN])[2], 0);
      if (p[0] !== a || p[p.length - 1] !== b || len !== best[b] || parseInt(sum, 10) !== len) bad(`path ${a} to ${b}: ${way} = ${parseInt(sum, 10)}, shortest is ${best[b]}`);
    }
  }
  const row = $('.row button'); press(row); const lang = d.querySelectorAll('.lang button'), other = d.documentElement.lang === 'pl' ? 1 : 0;
  press(lang[other]); if ($('.row button').getAttribute('aria-expanded') !== 'true' || $('.fold').inert) bad('an open row closes when the language changes');
  press(lang[1 - other]);
}

window.qa = (async () => {
  const music = localStorage.getItem('music'); localStorage.removeItem('music'); // a remembered "on" would add 1.3 MB to every home page
  const t0 = performance.now();
  if (q.get('part') !== 'behaviour') for (const p of PAGES) for (const w of WIDTHS) { document.getElementById('head').textContent = `Running… ${p} ${w}`; try { await checkPage(p, w); } catch (e) { add(fail, 'runner', p, w, e.message); } }
  if (WIDTHS.includes(320) && q.get('part') !== 'behaviour') for (const p of PAGES) { await checkFooter(p); await checkNavRow(p); }
  if (WIDTHS.includes(320) && q.get('part') !== 'behaviour' && PAGES.includes('graphics.html')) { await checkCloud(); await checkTurn(); }
  if (q.get('part') === 'behaviour' || !q.has('widths')) {
    for (const p of PAGES) await checkLanguage(p);
    if (PAGES.includes('index.html')) await checkSound();
    for (const p of PAGES) if (p !== 'index.html') await checkScrollFade(p);
    if (PAGES.includes('graphics.html')) { await checkStops(); await checkTilt(); }
    if (PAGES.includes('it.html')) await checkLab();
  }
  if (music) localStorage.setItem('music', music);
  const hN = new Set(Object.values(info.navHeight || {})); if (hN.size > 1) add(warn, 'nav-height', 'all', 0, JSON.stringify(info.navHeight)); else info.navHeight = [...hN][0];
  if (info.glowJump) (info['graphics.html'] ??= {}).glowJump = info.glowJump;
  delete info.links; document.querySelectorAll('iframe').forEach((f) => f.remove());
  const out = { verdict: fail.length ? `FAIL ${fail.length}` : 'PASS', seconds: Math.round((performance.now() - t0) / 1000), fail, warn, info };
  document.getElementById('head').textContent = `${out.verdict}, ${warn.length} to look at, ${out.seconds} s`;
  document.getElementById('rows').innerHTML = [...fail.map((f) => ['f', f]), ...warn.map((f) => ['w', f])].map(([c, f]) => `<tr class="${c}"><td>${f.rule}</td><td>${f.page}</td><td>${f.at.join(' ')}</td><td>${f.what.replace(/</g, '&lt;')}</td></tr>`).join('') || '<tr class="k"><td>No findings</td></tr>';
  document.getElementById('json').textContent = JSON.stringify(out, null, 1);
  if (q.has('post')) await fetch(`/__qa/result?${q.get('post')}`, { method: 'POST', body: JSON.stringify(out) });
  return out;
})();
