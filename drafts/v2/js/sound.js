// UI sounds and background music (own sounds, made in FL Studio). Web Audio: decoded once, low latency.
//
//   short sounds -> uiBus ---------------> speakers     one voice at a time: a new sound cuts the old one
//   music -> its own fade -> duck -------> speakers     steps back while a short sound plays
//
// Rule for everything here: a sound is heard right after the action that caused it, or not at all.
const Sound = (() => {
  const FILES = { switch: 'sounds/ui-switch.wav', blob: 'sounds/ui-blob.wav', gfx: 'sounds/ui-gfx.wav', it: 'sounds/ui-it.wav' };
  const MUSIC = 'sounds/fon2.m4a'; // 1.3 MB: loaded only once the visitor turns music on
  const MUSIC_VOLUME = 0.35; // share of the original loudness
  const GAIN = { it: 0.5 };  // per-sound volume; sounds not listed play at 1
  const CUT = 0.012;         // s: fade used when a new sound cuts the previous one (no click artefact)
  const LATE_MS = 350;       // the audio device may need time to wake up; a sound later than this is dropped
  const DUCK = 0.4;          // music level while a short sound plays
  // The track is 90 beats at 130 BPM and ends in a long fade. Overlapping 2.5 bars (10 beats) of that fade with
  // the start gives a loop of exactly 20 bars, so the seam stays on the beat.
  const OVERLAP = 10 * 60 / 130;

  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx, uiBus, duck;
  if (AC) {
    ctx = new AC({ latencyHint: 'interactive' });
    uiBus = ctx.createGain(); uiBus.connect(ctx.destination);
    duck = ctx.createGain(); duck.connect(ctx.destination);
  }

  const decode = (url) => fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((b) => ctx.decodeAudioData(b));
  const buffers = {};
  // Decoding is allowed while the context is suspended, so files are ready before the first click.
  if (ctx) for (const name in FILES) decode(FILES[name]).then((b) => { buffers[name] = b; }).catch(() => {});

  // Resume from any non-running state: Safari uses 'interrupted' (Back/Forward cache, sleep, phone call), not only
  // 'suspended'. Several gesture events, since browsers differ in which of them unlocks audio.
  const wake = () => (ctx && ctx.state !== 'running' && !document.hidden ? ctx.resume().catch(() => {}) : Promise.resolve());
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach((ev) => addEventListener(ev, wake, { capture: true, passive: true }));

  function ramp(param, to, sec) {
    const t = ctx.currentTime;
    param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(to, t + sec);
  }

  /* ---------- Short sounds ---------- */
  let voice = null;   // the one short sound playing now
  let pending = null; // asked for while the audio device was asleep
  function play(name) {
    if (!ctx || !buffers[name]) return;
    if (ctx.state === 'running') { fire(name); return; }
    // Starting a source now would queue it, and it would be heard whenever the device wakes up (up to 1 s in Safari):
    // a sound at a random moment. So wait for the wake-up and play only if it was quick.
    pending = { name, until: performance.now() + LATE_MS };
    wake();
  }
  if (ctx) ctx.addEventListener('statechange', () => {
    if (ctx.state !== 'running' || !pending) return;
    const p = pending; pending = null;
    if (performance.now() < p.until) fire(p.name);
  });
  function fire(name) {
    const t = ctx.currentTime;
    if (voice) { ramp(voice.gain.gain, 0, CUT); voice.src.stop(t + CUT); }
    const gain = ctx.createGain(); gain.gain.value = GAIN[name] ?? 1; gain.connect(uiBus);
    const src = ctx.createBufferSource(); src.buffer = buffers[name];
    src.playbackRate.value = 0.96 + Math.random() * 0.08; // ±4% pitch, so repeats do not feel mechanical
    src.connect(gain); src.start(t);
    const v = voice = { name, src, gain, endsAt: t + src.buffer.duration / src.playbackRate.value };
    src.onended = () => { if (voice === v) voice = null; gain.disconnect(); };
    // Music steps back quickly and returns slowly once the sound is over
    const d = duck.gain;
    d.cancelScheduledValues(t); d.setValueAtTime(d.value, t); d.linearRampToValueAtTime(DUCK, t + 0.03);
    d.setValueAtTime(DUCK, v.endsAt); d.linearRampToValueAtTime(1, v.endsAt + 0.5);
  }
  // Seconds until a short sound stops being audible (0 if silent). Navigation waits for it.
  function remaining(name) {
    if (pending && pending.name === name && performance.now() < pending.until) return buffers[name].duration + 0.05;
    return voice && voice.name === name ? Math.max(0, voice.endsAt - ctx.currentTime) : 0;
  }

  // Drum tick: synthesised, a dry ~10 ms click (filtered noise burst), quiet. Never over another sound; throttled so
  // a fast scroll past several entries gives separate ticks, not a buzz.
  let noise = null, lastTick = 0;
  function tick() {
    if (!ctx || ctx.state !== 'running' || voice) return;
    const t = ctx.currentTime;
    if (t - lastTick < 0.09) return;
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
    src.connect(bp); bp.connect(g); g.connect(uiBus);
    src.start(t); src.stop(t + 0.02);
    src.onended = () => g.disconnect();
  }

  /* ---------- Music ---------- */
  // Bakes the overlap into the buffer once: its first seconds are "start fading in + end fading out". The browser can
  // then loop it sample-accurately, with no timers that drift or fire late in a background tab.
  function bakeLoop(buf) {
    const sr = buf.sampleRate, X = Math.round(OVERLAP * sr), len = buf.length - X, tail = Math.round(0.6 * sr);
    if (len < X) return buf;
    const out = ctx.createBuffer(buf.numberOfChannels, len, sr);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const from = buf.getChannelData(c), to = out.getChannelData(c);
      to.set(from.subarray(0, len));
      for (let i = 0; i < X; i++) to[i] = from[i] * Math.sin((Math.PI / 2) * (i / X)) + from[len + i] * Math.min(1, (X - i) / tail);
    }
    return out;
  }
  let music = null;                // decoded loop (promise)
  let want = false;                // music should be playing
  let bg = null;                   // { src, gain, t0, at } while it does
  const POS = 'music-pos';         // where the track was left, so Back continues it
  const position = () => (bg ? (bg.at + ctx.currentTime - bg.t0) % bg.src.buffer.duration : 0);
  async function musicOn(fadeIn = 2.5) {
    if (!ctx || want) return;
    want = true;
    const buf = await (music ??= decode(MUSIC).then(bakeLoop).catch(() => { music = null; return null; }));
    if (buf) begin(buf, fadeIn); else want = false;
  }
  function begin(buf, fadeIn) {
    if (!want || bg || document.hidden) return;
    if (ctx.state !== 'running') { ctx.addEventListener('statechange', () => begin(buf, fadeIn), { once: true }); return; }
    const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(duck);
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain);
    let at = 0; try { at = +sessionStorage.getItem(POS) || 0; } catch { /* storage blocked */ }
    at %= buf.duration;
    src.start(0, at);
    bg = { src, gain, t0: ctx.currentTime, at };
    ramp(gain.gain, MUSIC_VOLUME, fadeIn);
    changed();
  }
  function musicOff(fadeOut = 0.8) { want = false; end(fadeOut); }
  function end(fadeOut) {
    if (!bg) return;
    const { src, gain } = bg;
    try { sessionStorage.setItem(POS, position().toFixed(2)); } catch { /* storage blocked */ }
    bg = null;
    ramp(gain.gain, 0, fadeOut);
    src.stop(ctx.currentTime + fadeOut + 0.02);
    src.onended = () => gain.disconnect();
    changed();
  }
  const changed = () => dispatchEvent(new Event('musicchange'));

  // Another tab or a locked phone: fade out and let the audio device sleep; come back softly.
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) {
      pending = null;
      end(0.3);
      setTimeout(() => { if (document.hidden && ctx.state === 'running') ctx.suspend().catch(() => {}); }, 400);
    } else if (want && music) wake().then(() => music).then((buf) => buf && begin(buf, 1.5));
  });

  // Diagnostics: open any page with ?debug — a small panel shows the code version, audio state and
  // the real output lag (how long after start() a sound is actually heard). Measures the browser, not the code.
  const VERSION = 'sound-9';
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
        `last press handled after ${lastPress == null ? '-' : lastPress + ' ms'}   loop ${bg ? 'music' : '-'}   voice ${voice ? voice.name : '-'}`,
      ].join('\n');
    }, 100);
  });

  return {
    play, tick, remaining, musicOn, musicOff,
    get state() { return ctx ? ctx.state : 'none'; },
    get music() { return !!bg; },
    get musicWanted() { return want; }, // playing or about to: loading, fading in
    get voice() { return voice ? voice.name : null; },
  };
})();
