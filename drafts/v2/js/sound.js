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
  const init = () => { if (ctx && ctx.state === 'suspended') ctx.resume(); };
  ['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, init, { capture: true, passive: true }));

  // Slight random pitch (±4%) so repeated sounds do not feel mechanical.
  function play(name) {
    if (!ctx || !buffers[name]) return;
    const src = ctx.createBufferSource();
    src.buffer = buffers[name];
    src.playbackRate.value = 0.96 + Math.random() * 0.08;
    src.connect(out); src.start();
  }
  return { play };
})();
