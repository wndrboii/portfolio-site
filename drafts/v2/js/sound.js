// UI sounds (own sounds, made in FL Studio). Web Audio: decoded once, low latency.
// Browsers only allow audio after a user gesture, so the context starts suspended and is resumed on the first one.
const Sound = (() => {
  const FILES = { switch: 'sounds/switch.wav', blob: 'sounds/blop2.wav', gfx: 'sounds/click3.wav', it: 'sounds/click2.wav', fon: 'sounds/fon2.m4a' };
  const PRELOAD = ['switch', 'blob', 'gfx', 'it']; // short UI sounds on every page; loops are loaded only where used
  const VOLUME = 1;      // UI sounds: original loudness, as exported from FL Studio
  const LOOP_VOLUME = 0.35; // background loop, share of the original loudness
  const GAIN = { it: 0.5 }; // per-sound volume; sounds not listed play at 1
  const CUT = 0.006;     // s: fade used when a new sound cuts the previous one (no click artefact)
  let ctx, out;
  const buffers = {};
  const audibleEnd = {}; // s: where the sound becomes inaudible (files have silent tails)
  const loading = {};
  const voices = {};     // name -> playing voice; one voice per sound: a new play cuts the old one

  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    ctx = new AC({ latencyHint: 'interactive' });
    out = ctx.createGain(); out.gain.value = VOLUME; out.connect(ctx.destination);
  }

  function tailOf(buf) {
    const d = buf.getChannelData(0);
    let i = d.length - 1;
    while (i > 0 && Math.abs(d[i]) < 0.003) i--; // ~ -50 dBFS
    return i / buf.sampleRate;
  }

  // Decoding is allowed while the context is suspended, so files are ready before the first click.
  function load(name) {
    if (!ctx) return Promise.resolve(null);
    return (loading[name] ??= fetch(FILES[name]).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b))
      .then((buf) => { audibleEnd[name] = tailOf(buf); return (buffers[name] = buf); }).catch(() => null));
  }
  PRELOAD.forEach(load);

  // Resume from any non-running state: Safari uses 'interrupted' (e.g. after Back/Forward cache,
  // tab switch, sleep), not only 'suspended'. Several gesture events, since browsers differ in which count.
  const wake = () => { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach((ev) => addEventListener(ev, wake, { capture: true, passive: true }));
  addEventListener('pageshow', wake);

  function cut(v, t) {
    v.gain.gain.cancelScheduledValues(t);
    v.gain.gain.setValueAtTime(v.gain.gain.value, t);
    v.gain.gain.linearRampToValueAtTime(0, t + CUT);
    try { v.src.stop(t + CUT); } catch { /* already stopped */ }
  }

  // Plays a UI sound, cutting the same sound if it is still ringing.
  // Slight random pitch (±4%) so repeated sounds do not feel mechanical.
  function play(name) {
    if (!ctx || !buffers[name]) return;
    wake();
    const t = ctx.currentTime;
    if (voices[name]) cut(voices[name], t);
    const g = ctx.createGain(); g.gain.value = GAIN[name] ?? 1; g.connect(out);
    const src = ctx.createBufferSource();
    src.buffer = buffers[name];
    const rate = 0.96 + Math.random() * 0.08;
    src.playbackRate.value = rate;
    src.connect(g); src.start(t);
    const v = { src, gain: g, endsAt: t + audibleEnd[name] / rate };
    voices[name] = v;
    src.onended = () => { if (voices[name] === v) delete voices[name]; g.disconnect(); };
  }

  // Drum tick: synthesised, a dry ~10 ms click (filtered noise burst), quiet. No file to load.
  // Only after the first gesture (scrolling alone does not unlock audio in browsers); throttled so a fast
  // scroll past several entries gives separate ticks, not a buzz.
  let noise = null, lastTick = 0;
  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    if (t - lastTick < 0.045) return;
    lastTick = t;
    if (!noise) {
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.02), ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource(); src.buffer = noise;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4;
    bp.frequency.value = 3200 * (0.94 + Math.random() * 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
    src.connect(bp); bp.connect(g); g.connect(out);
    src.start(t); src.stop(t + 0.02);
    src.onended = () => g.disconnect();
  }

  // Seconds until the current voice of a sound stops being audible (0 if silent).
  function remaining(name) {
    const v = voices[name];
    return v && ctx ? Math.max(0, v.endsAt - ctx.currentTime) : 0;
  }

  // Background loop: sample-accurate looping of a decoded buffer (no gap, unlike <audio loop>).
  // Waits for the context to run (first gesture), fades in, fades out on stop().
  const bg = { name: null, src: null, gain: null, started: false, onRun: null };
  async function loop(name, fadeIn = 1.5) {
    if (!ctx || bg.name === name) return; // already playing or waiting
    bg.name = name;
    const buf = await load(name);
    if (!buf || bg.name !== name || bg.src) return;
    const g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination);
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(g);
    Object.assign(bg, { src, gain: g, started: false });
    const begin = () => {
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(LOOP_VOLUME, t + fadeIn);
      src.start(t); bg.started = true;
    };
    if (ctx.state === 'running') begin();
    else {
      bg.onRun = () => { if (ctx.state === 'running' && bg.src === src) { ctx.removeEventListener('statechange', bg.onRun); bg.onRun = null; begin(); } };
      ctx.addEventListener('statechange', bg.onRun);
    }
  }
  function stop(fadeOut = 0.18) {
    const { src, gain, started, onRun } = bg;
    if (onRun) ctx.removeEventListener('statechange', onRun);
    Object.assign(bg, { name: null, src: null, gain: null, started: false, onRun: null });
    if (!src || !started) return; // never audible: nothing to fade
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + fadeOut);
    try { src.stop(t + fadeOut + 0.02); } catch { /* already stopped */ }
  }
  // Cancels a loop that is still waiting for the first gesture (used when that gesture leaves the page).
  function cancelPending() { if (bg.name && !bg.started) stop(0); }

  // Diagnostics: open any page with ?debug — a small panel shows the code version, audio state and
  // the real output lag (how long after start() a sound is actually heard). Measures the browser, not the code.
  const VERSION = 'sound-8';
  if (/[?&]debug\b/.test(location.search) && ctx) addEventListener('DOMContentLoaded', () => {
    const box = document.createElement('pre');
    box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9999;margin:0;padding:8px 10px;font:11px/1.4 ui-monospace,monospace;background:rgba(0,0,0,.8);color:#7f7;border-radius:6px;pointer-events:none;white-space:pre';
    document.body.appendChild(box);
    let lastPress = null, worst = 0;
    addEventListener('pointerdown', (e) => { lastPress = Math.round(performance.now() - e.timeStamp); }, true);
    const lag = () => {
      if (!ctx.getOutputTimestamp) return null;
      const o = ctx.getOutputTimestamp();
      if (!o.performanceTime) return null;
      // sound started now at ctx.currentTime is heard when the output clock reaches it
      return Math.round((ctx.currentTime - o.contextTime) * 1000 + (performance.now() - o.performanceTime));
    };
    setInterval(() => {
      const l = lag(); if (l != null) worst = Math.max(worst, l);
      box.textContent = [
        `code ${VERSION}   state ${ctx.state}   ${ctx.sampleRate} Hz`,
        `baseLatency ${Math.round((ctx.baseLatency || 0) * 1000)} ms   outputLatency ${ctx.outputLatency == null ? 'n/a' : Math.round(ctx.outputLatency * 1000) + ' ms'}`,
        `output lag now ${l == null ? 'n/a' : l + ' ms'}   worst ${worst} ms`,
        `last press handled after ${lastPress == null ? '-' : lastPress + ' ms'}   loop ${bg.started ? bg.name : '-'}   voices ${Object.keys(voices).length}`,
      ].join('\n');
    }, 100);
  });

  return {
    play, tick, remaining, loop, stop, cancelPending,
    get state() { return ctx ? ctx.state : 'none'; },
    get looping() { return bg.started ? bg.name : null; },
  };
})();
