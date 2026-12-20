// UI sounds (own sounds, made in FL Studio). Web Audio: decoded once, low latency, overlapping plays.
// Browsers only allow audio after a user gesture, so the context starts suspended and is resumed on the first one.
const Sound = (() => {
  const FILES = { switch: 'sounds/switch.wav', blob: 'sounds/blob.wav', click: 'sounds/click.wav', fon: 'sounds/fon.m4a' };
  const PRELOAD = ['switch', 'blob', 'click']; // short UI sounds on every page; loops are loaded only where used
  const VOLUME = 0.6;      // UI sounds
  const LOOP_VOLUME = 0.35; // background loop sits under the UI sounds
  let ctx, out;
  const buffers = {};
  const loading = {};

  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    ctx = new AC();
    out = ctx.createGain(); out.gain.value = VOLUME; out.connect(ctx.destination);
  }

  // Decoding is allowed while the context is suspended, so files are ready before the first click.
  function load(name) {
    if (!ctx) return Promise.resolve(null);
    return (loading[name] ??= fetch(FILES[name]).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b))
      .then((buf) => (buffers[name] = buf)).catch(() => null));
  }
  PRELOAD.forEach(load);

  // Resume from any non-running state: Safari uses 'interrupted' (e.g. after Back/Forward cache,
  // tab switch, sleep), not only 'suspended'. Several gesture events, since browsers differ in which count.
  const wake = () => { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach((ev) => addEventListener(ev, wake, { capture: true, passive: true }));
  addEventListener('pageshow', wake);

  // Slight random pitch (±4%) so repeated sounds do not feel mechanical.
  function play(name) {
    if (!ctx || !buffers[name]) return;
    wake();
    const src = ctx.createBufferSource();
    src.buffer = buffers[name];
    src.playbackRate.value = 0.96 + Math.random() * 0.08;
    src.connect(out); src.start();
  }

  // Background loop: sample-accurate looping of a decoded buffer (no gap, unlike <audio loop>).
  // Fades in when audio is allowed to start, fades out on stop().
  const bg = { name: null, src: null, gain: null };
  async function loop(name, fadeIn = 1.5) {
    if (!ctx) return;
    bg.name = name;
    const buf = await load(name);
    if (!buf || bg.name !== name || bg.src) return;
    const g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination);
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(g);
    Object.assign(bg, { src, gain: g });
    const begin = () => {
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(LOOP_VOLUME, t + fadeIn);
      src.start();
    };
    if (ctx.state === 'running') begin();
    else { // starts with the first gesture the browser accepts
      const onRun = () => { if (ctx.state === 'running' && bg.src === src) { ctx.removeEventListener('statechange', onRun); begin(); } };
      ctx.addEventListener('statechange', onRun);
    }
  }
  function stop(fadeOut = 0.18) {
    const { src, gain } = bg;
    Object.assign(bg, { name: null, src: null, gain: null });
    if (!src) return;
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + fadeOut);
    try { src.stop(t + fadeOut + 0.02); } catch { /* never started */ }
  }

  return { play, loop, stop, get state() { return ctx ? ctx.state : 'none'; }, get looping() { return bg.src ? bg.name : null; } };
})();
