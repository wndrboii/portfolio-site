// UI sounds (own sounds, made in FL Studio). Web Audio: decoded once, low latency, overlapping plays.
// Browsers only allow audio after a user gesture, so the context starts suspended and is resumed on the first one.
const Sound = (() => {
  const FILES = { switch: 'sounds/switch.wav', blob: 'sounds/blob.wav', click: 'sounds/click.wav' };
  const VOLUME = 0.6;
  let ctx, out;
  const buffers = {};

  // Context is created and files decoded right away (allowed while suspended); a gesture only resumes it.
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    ctx = new AC();
    out = ctx.createGain(); out.gain.value = VOLUME; out.connect(ctx.destination);
    for (const [name, url] of Object.entries(FILES)) {
      fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((buf) => { buffers[name] = buf; }).catch(() => {});
    }
  }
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
  return { play, get state() { return ctx ? ctx.state : 'none'; } };
})();
