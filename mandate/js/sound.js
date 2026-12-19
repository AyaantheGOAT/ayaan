// Synthesised UI sounds + voice cues. No audio files.
export const sound = {
  ctx: null, voice: true,
  init() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
  },
  tone(freq, dur = 0.12, type = 'sine', vol = 0.2, slide = 0, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  tap() { this.tone(900, 0.05, 'sine', 0.08); },
  rep(grade) {
    this.tone(70, 0.18, 'sine', 0.5, 0.5);
    if (grade === 'perfect') { this.tone(880, 0.25, 'triangle', 0.15, 1.5); this.tone(1320, 0.3, 'triangle', 0.1, 1, 0.07); }
    else if (grade === 'good') this.tone(660, 0.18, 'triangle', 0.12, 1.2);
    else this.tone(140, 0.25, 'square', 0.08, 0.7);
  },
  coin() { this.tone(1046, 0.09, 'triangle', 0.14); this.tone(1568, 0.16, 'triangle', 0.12, 1, 0.08); },
  authorized() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.14, 1, i * 0.07)); },
  alert() { this.tone(620, 0.18, 'square', 0.07); this.tone(470, 0.18, 'square', 0.07, 1, 0.2); },
  tick() { this.tone(520, 0.08, 'square', 0.08); },
  go() { this.tone(780, 0.3, 'triangle', 0.18, 1.4); },
  charge(p) { this.tone(120 + p * 500, 0.09, 'sawtooth', 0.05 + p * 0.06); },
  boom() {
    if (!this.ctx) return;
    const c = this.ctx, len = c.sampleRate * 2.5, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const src = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, c.currentTime); lp.frequency.exponentialRampToValueAtTime(60, c.currentTime + 2.4);
    g.gain.value = 0.9; src.connect(lp).connect(g).connect(c.destination); src.start();
    this.tone(45, 2, 'sine', 0.6, 0.5);
  },
  jet() {
    if (!this.ctx) return;
    const c = this.ctx, len = c.sampleRate * 3, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    src.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(2400, t + 1.3); bp.frequency.exponentialRampToValueAtTime(200, t + 3);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.8, t + 1.3); g.gain.exponentialRampToValueAtTime(0.001, t + 3);
    src.connect(bp).connect(g).connect(c.destination); src.start();
    this.tone(90, 2.6, 'sawtooth', 0.08, 0.6);
  },
  message() { this.tone(1200, 0.06, 'sine', 0.1); this.tone(1600, 0.08, 'sine', 0.08, 1, 0.07); },
};

let last = '', lastAt = 0;
export function say(text, force = false) {
  if (!sound.voice || !('speechSynthesis' in window)) return;
  const now = performance.now();
  if (!force && ((text === last && now - lastAt < 6000) || now - lastAt < 2200)) return;
  last = text; lastAt = now;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.rate = 1.1; u.pitch = 0.9;
  speechSynthesis.speak(u);
}
export const hush = () => window.speechSynthesis?.cancel();
export const buzz = (p) => navigator.vibrate?.(p);
