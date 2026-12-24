// First script on a page under test (added by tools/serve.py for ?__qa): records what happens before anyone looks.
(() => {
  if (new URLSearchParams(location.search).has('safari')) window.GestureEvent ??= class {}; // the page takes this Chrome for Safari on a Mac (js: byScript)
  const Q = window.__Q = { errors: [], shifts: [], audio: [], alive: 0, maxAlive: 0, t: 0 };
  addEventListener('error', (e) => Q.errors.push(e.target !== window && e.target.src ? `failed to load ${e.target.src}` : e.message), true);
  addEventListener('unhandledrejection', (e) => Q.errors.push(`unhandled: ${e.reason}`));
  const ce = console.error; console.error = (...a) => { Q.errors.push(a.join(' ')); ce(...a); };
  try {
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) Q.shifts.push([+e.value.toFixed(4), (e.sources || []).slice(0, 2).map((s) => s.node && `${s.node.className || s.node.nodeName} y ${Math.round(s.previousRect.y)}→${Math.round(s.currentRect.y)}`).join(' | ') + ` at ${Math.round(e.startTime)} ms, scroll ${Math.round(scrollY)}, main ${document.querySelector('main')?.offsetHeight}`]); }))
      .observe({ type: 'layout-shift', buffered: true });
  } catch { /* not Chromium */ }
  // Audio timeline: every start and stop. Loops are the music, the rest are short sounds.
  const P = window.AudioBufferSourceNode && AudioBufferSourceNode.prototype; if (!P) return;
  const start = P.start, stop = P.stop;
  P.start = function (...a) {
    const v = { at: performance.now(), loop: this.loop, end: Infinity }; this.__v = v; Q.audio.push(v);
    if (!this.loop && this.buffer) v.end = v.at + (this.buffer.duration / this.playbackRate.value) * 1000;
    return start.apply(this, a);
  };
  P.stop = function (when = 0) { if (this.__v) this.__v.end = Math.min(this.__v.end, performance.now() + Math.max(0, when - this.context.currentTime) * 1000); return stop.call(this, when); };
})();
