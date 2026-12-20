// sound.js — synthesized UI sounds for the ledger / broker's-desk theme.
// No audio files, no dependencies. Everything is built with the Web Audio API:
// oscillators + filtered noise + envelopes -> shared compressor -> master gain.
// Palette: paper, wood, brass, rubber stamp, soft music box. Never harsh.
// Every public entry point is wrapped in try/catch so sound can never break the app.

const MUTE_KEY = 'cp.muted';

let ctx = null;          // AudioContext (lazy, created on first gesture)
let master = null;       // master GainNode
let comp = null;         // gentle bus compressor
let noiseBuf = null;     // 1s of white noise, reused for all noise sources
let reverb = null;       // ConvolverNode (lazy, for levelup / unlock)
let failed = false;      // set if the AudioContext cannot be created
let volume = 0.6;
let muted = false;
let lastHover = 0;

try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (_) { /* storage blocked */ }

// ---------------------------------------------------------------- setup

function init() {
  if (ctx || failed) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { failed = true; return null; }
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 12;
    comp.ratio.value = 3;
    comp.attack.value = 0.004;
    comp.release.value = 0.2;
    master = ctx.createGain();
    master.gain.value = muted ? 0 : volume;
    comp.connect(master).connect(ctx.destination);

    // Shared white-noise buffer.
    const len = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  } catch (_) {
    failed = true; ctx = null;
  }
  return ctx;
}

// Short room-ish reverb from an exponentially decaying stereo noise impulse.
function getReverb() {
  if (reverb) return reverb;
  const secs = 1.6, rate = ctx.sampleRate, len = Math.floor(secs * rate);
  const ir = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
  }
  const conv = ctx.createConvolver();
  conv.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.32;
  // Darken the tail so it reads as wood, not tile.
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 3800;
  conv.connect(lp).connect(wet).connect(comp);
  reverb = conv;
  return reverb;
}

// ---------------------------------------------------------------- primitives

// Shaped gain envelope: quick attack, exponential decay to silence.
function env(t, attack, dur, peak) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  return g;
}

// A single pitched voice. opts: type, attack, glideTo, wet (send to reverb), detune
function tone(freq, t, dur, peak, o = {}) {
  const osc = ctx.createOscillator();
  osc.type = o.type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (o.glideTo) osc.frequency.exponentialRampToValueAtTime(o.glideTo, t + dur);
  if (o.detune) osc.detune.value = o.detune;
  const g = env(t, o.attack ?? 0.004, dur, peak);
  osc.connect(g).connect(comp);
  if (o.wet) g.connect(getReverb());
  osc.start(t);
  osc.stop(t + dur + 0.05);
  return g;
}

// Soft music-box / bell voice: sine fundamental + quiet inharmonic partials.
function bell(freq, t, dur, peak, wet = true) {
  tone(freq, t, dur, peak, { wet });
  tone(freq * 2.0, t, dur * 0.55, peak * 0.28, { wet });
  tone(freq * 3.01, t, dur * 0.3, peak * 0.10, { wet, detune: 4 });
}

// Filtered noise burst. opts: type, freq, q, sweepTo, attack
function noise(t, dur, peak, o = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = o.type || 'bandpass';
  f.frequency.setValueAtTime(o.freq || 2000, t);
  if (o.sweepTo) f.frequency.exponentialRampToValueAtTime(o.sweepTo, t + dur);
  f.Q.value = o.q ?? 1;
  const g = env(t, o.attack ?? 0.002, dur, peak);
  src.connect(f).connect(g).connect(comp);
  if (o.wet) g.connect(getReverb());
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.05);
}

// Woody knock: pitched sine with fast pitch drop + tiny noise click.
function knock(freq, t, peak) {
  tone(freq, t, 0.09, peak, { glideTo: freq * 0.7, attack: 0.002 });
  tone(freq * 2.7, t, 0.03, peak * 0.15, { type: 'triangle', attack: 0.001 });
  noise(t, 0.02, peak * 0.25, { freq: 1800, q: 1.5 });
}

// Pentatonic helper (major pentatonic semitone steps).
const PENTA = [0, 2, 4, 7, 9];
function penta(base, i) {
  const oct = Math.floor(i / 5), step = PENTA[((i % 5) + 5) % 5];
  return base * Math.pow(2, (oct * 12 + step) / 12);
}

// ---------------------------------------------------------------- sound bank

const BANK = {
  tap(t) {
    // Paper-over-wood tap.
    tone(220, t, 0.06, 0.35, { glideTo: 150, attack: 0.002 });
    noise(t, 0.035, 0.18, { freq: 2400, q: 0.9 });
  },

  hover(t) {
    // Barely-there tick (~-30dB relative to tap).
    noise(t, 0.025, 0.02, { type: 'highpass', freq: 3500, q: 0.7 });
    tone(1400, t, 0.02, 0.01, { attack: 0.001 });
  },

  page(t) {
    // Paper rustle: two overlapping bandpassed noise sweeps.
    noise(t, 0.25, 0.16, { freq: 900, sweepTo: 4200, q: 0.8, attack: 0.04 });
    noise(t + 0.05, 0.18, 0.07, { type: 'highpass', freq: 3000, sweepTo: 6000, q: 0.5, attack: 0.03 });
  },

  check(t) {
    // Pencil tick, then rising major third (C6 -> E6).
    noise(t, 0.03, 0.14, { freq: 3800, q: 2 });
    noise(t + 0.035, 0.04, 0.10, { freq: 5200, q: 2 });
    bell(1046.5, t + 0.07, 0.30, 0.16, false);
    bell(1318.5, t + 0.16, 0.34, 0.16, false);
  },

  stamp(t) {
    // Low thump of the handle...
    tone(110, t, 0.22, 0.55, { glideTo: 55, attack: 0.003 });
    // ...rubber slapping paper...
    noise(t, 0.08, 0.30, { type: 'lowpass', freq: 1400, q: 0.7 });
    // ...and the inky "chk" as it lifts.
    noise(t + 0.16, 0.06, 0.12, { freq: 3000, q: 3 });
    tone(320, t + 0.16, 0.05, 0.08, { glideTo: 240, type: 'triangle' });
  },

  coin(t, o) {
    // Brass tick climbing a pentatonic scale with opts.i.
    const i = Math.max(0, Math.min(24, (o && o.i) | 0));
    const f = penta(880, i);
    tone(f, t, 0.08, 0.10, { attack: 0.002 });
    tone(f * 2.76, t, 0.03, 0.025, { attack: 0.001 });
    noise(t, 0.012, 0.03, { type: 'highpass', freq: 5000 });
  },

  levelup(t) {
    // Warm music-box arpeggio G4 C5 E5 G5 C6 with a reverb tail.
    const notes = [392, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, k) => bell(f, t + k * 0.11, 1.0 - k * 0.05, 0.15));
    // Soft pad underneath for warmth.
    tone(261.63, t, 1.3, 0.05, { attack: 0.15, wet: true });
    tone(392, t + 0.05, 1.2, 0.03, { attack: 0.2, wet: true });
  },

  open(t) {
    tone(140, t, 0.22, 0.30, { glideTo: 95, attack: 0.02 });
    noise(t, 0.18, 0.08, { type: 'lowpass', freq: 600, sweepTo: 1400, attack: 0.03 });
    bell(1174.66, t + 0.08, 0.22, 0.08, false);
  },

  close(t) {
    noise(t, 0.12, 0.05, { type: 'lowpass', freq: 1400, sweepTo: 500, attack: 0.01 });
    tone(120, t + 0.02, 0.16, 0.18, { glideTo: 85, attack: 0.01 });
    bell(880, t, 0.14, 0.04, false);
  },

  error(t) {
    // Two gentle descending wood knocks.
    knock(330, t, 0.32);
    knock(247, t + 0.12, 0.28);
  },

  unlock(t) {
    // Sparkly ascending shimmer through the reverb.
    for (let k = 0; k < 8; k++) {
      const f = penta(1046.5, k);
      bell(f, t + k * 0.055, 0.35, 0.05 + k * 0.004);
    }
    noise(t, 0.6, 0.025, { type: 'highpass', freq: 6000, sweepTo: 9000, attack: 0.2, wet: true });
  },
};

// ---------------------------------------------------------------- public API

export const sound = {
  /** Create/resume the AudioContext. Call from a user gesture; safe to repeat. */
  unlock() {
    try {
      if (!init()) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    } catch (_) { /* ignore */ }
  },

  setMuted(b) {
    try {
      muted = !!b;
      try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (_) {}
      if (master) master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.02);
    } catch (_) { /* ignore */ }
  },

  isMuted() { return muted; },

  /** Master volume 0..1 (default 0.6). */
  setVolume(v) {
    try {
      volume = Math.max(0, Math.min(1, Number(v) || 0));
      if (master && !muted) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.02);
    } catch (_) { /* ignore */ }
  },

  /** Fire-and-forget. No-op if muted, unknown, or context not ready. */
  play(name, opts) {
    try {
      if (muted || !ctx || ctx.state === 'closed') return;
      // A just-created context may still be resuming; scheduled nodes play once it runs.
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const fn = BANK[name];
      if (!fn) return;
      if (name === 'hover') {
        const now = performance.now();
        if (now - lastHover < 60) return;
        lastHover = now;
      }
      fn(ctx.currentTime + 0.005, opts || {});
    } catch (_) { /* sound must never throw into the app */ }
  },
};

export default sound;
