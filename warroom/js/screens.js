// Wall TVs, CCTV look, and the analysts' console screens.
import * as THREE from 'three';
import { NEWS } from './world.js';

// CCTV shader: the city render target with scanlines, grain, vignette and a slightly washed grade.
export function cctvMaterial(texture, gain = 1) {
  return new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: { map: { value: texture }, time: { value: 0 }, alarm: { value: 0 }, gain: { value: gain } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform sampler2D map; uniform float time; uniform float alarm; uniform float gain; varying vec2 vUv;
      float rand(vec2 c){ return fract(sin(dot(c, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec2 uv = vUv;
        uv.x += (rand(vec2(floor(uv.y*180.0), floor(time*20.0))) - 0.5) * 0.0015;   // line jitter
        vec3 c = texture2D(map, uv).rgb * gain;
        float l = dot(c, vec3(0.299,0.587,0.114));
        c = mix(c, vec3(l), 0.35) * vec3(0.95,1.02,1.0);                               // washed security-camera grade
        c *= 0.88 + 0.12 * sin(uv.y * 900.0);                                         // scanlines
        c += (rand(uv * 900.0 + time) - 0.5) * 0.07;                                  // grain
        float v = smoothstep(0.95, 0.35, distance(vUv, vec2(0.5)));
        c *= mix(0.55, 1.0, v);
        c = mix(c, c * vec3(1.25,0.7,0.7), alarm * (0.5 + 0.5 * sin(time * 5.0)));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

function canvasTex(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return { c, g: c.getContext('2d'), t };
}

export class Screens {
  constructor(room) {
    this.room = room;
    this.t = 0; this.mood = 'calm'; this.idx = { state: 0, foreign: 0 }; this.timer = 0;
    this.state = canvasTex(960, 540);
    this.foreign = canvasTex(960, 540);
    this.camOverlay = canvasTex(1024, 576);
    room.monitors.state.screen.material = new THREE.MeshBasicMaterial({ map: this.state.t, toneMapped: false, color: 0xb8b8b8 });
    room.monitors.foreign.screen.material = new THREE.MeshBasicMaterial({ map: this.foreign.t, toneMapped: false, color: 0x8a8a8a });
    room.monitors.cam.overlay.material.map = this.camOverlay.t;
    room.monitors.cam.overlay.material.needsUpdate = true;
    this.lastSec = -1;
  }

  setMood(m) { this.mood = m; this.idx = { state: 0, foreign: 0 }; this.timer = 0; }

  update(dt) {
    this.t += dt; this.timer += dt;
    if (this.timer > 7) { this.timer = 0; this.idx.state++; this.idx.foreign++; }
    this.drawState(); this.drawForeign();
    const sec = Math.floor(Date.now() / 1000);
    if (sec !== this.lastSec || this.t % 0.5 < dt) { this.lastSec = sec; this.drawCamOverlay(); }
    for (const c of this.room.consoles) this.drawConsole(c);
  }

  drawState() {
    const { g, t } = this.state, W = 960, H = 540;
    const list = NEWS[this.mood].state, head = list[this.idx.state % list.length];
    const crisis = this.mood === 'crisis';
    // studio backdrop
    const grd = g.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, '#0f3d2c'); grd.addColorStop(1, '#0a2347');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,194,71,0.12)';
    for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(760, 200, 60 + i * 50 + (this.t * 20) % 50, 0, 7); g.lineWidth = 2; g.strokeStyle = 'rgba(255,194,71,0.08)'; g.stroke(); }
    if (crisis) {
      // during a coup state TV plays the flag and patriotic music
      g.fillStyle = '#1d6b4a'; g.fillRect(0, 0, W, H / 2); g.fillStyle = '#1b4f9c'; g.fillRect(0, H / 2, W, H / 2);
      g.fillStyle = '#c9252c'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.45, H / 2); g.lineTo(0, H); g.fill();
      g.fillStyle = '#ffc247'; g.beginPath(); g.arc(150, H / 2, 60, 0, 7); g.fill();
    } else {
      // anchor at the desk
      g.fillStyle = '#3f2a1d'; g.beginPath(); g.ellipse(300, 210, 52, 62, 0, 0, 7); g.fill();
      g.fillStyle = '#15171a'; g.beginPath(); g.moveTo(170, 420); g.quadraticCurveTo(300, 250, 430, 420); g.fill();
      g.fillStyle = '#ffc247'; g.fillRect(292, 300, 16, 90);
      g.fillStyle = '#0b1d33'; g.fillRect(120, 380, 400, 60);
      g.fillStyle = '#ffc247'; g.font = '800 26px Archivo, sans-serif'; g.fillText('ANT', 285, 420);
    }
    // logo bug
    g.fillStyle = '#ffc247'; g.fillRect(30, 28, 120, 44);
    g.fillStyle = '#14110a'; g.font = '900 30px Archivo, sans-serif'; g.fillText('ANT', 52, 61);
    g.fillStyle = '#fff'; g.font = '600 18px Inter, sans-serif'; g.fillText('ARMA NATIONAL TELEVISION', 164, 56);
    if (!crisis) { g.fillStyle = '#c9252c'; g.fillRect(W - 120, 30, 90, 32); g.fillStyle = '#fff'; g.font = '800 18px Archivo'; g.fillText('LIVE', W - 98, 53); }
    // headline lower third
    g.fillStyle = 'rgba(255,194,71,0.96)'; g.fillRect(0, H - 150, W, 82);
    g.fillStyle = '#14110a'; g.font = '800 36px Archivo, sans-serif'; wrapText(g, head, 30, H - 98, W - 60, 40);
    // ticker
    g.fillStyle = '#0b1d33'; g.fillRect(0, H - 68, W, 68);
    g.fillStyle = '#fff'; g.font = '600 24px Inter, sans-serif';
    const tick = '  ✦  ' + list.join('  ✦  ') + '  ✦  Long live the Republic';
    const tw = g.measureText(tick).width, x = W - ((this.t * 90) % (tw + W));
    g.fillText(tick, x, H - 25);
    t.needsUpdate = true;
  }

  drawForeign() {
    const { g, t } = this.foreign, W = 960, H = 540;
    const list = NEWS[this.mood].foreign, head = list[this.idx.foreign % list.length];
    g.fillStyle = '#e8e8ea'; g.fillRect(0, 0, W, H);
    // map graphic of the region
    g.fillStyle = '#c9ccd2'; g.fillRect(0, 0, W, H - 150);
    g.fillStyle = '#9aa1ab';
    g.beginPath(); g.moveTo(80, 60); g.lineTo(520, 40); g.lineTo(600, 210); g.lineTo(470, 330); g.lineTo(140, 360); g.closePath(); g.fill();
    g.fillStyle = '#ffc247'; g.beginPath(); g.moveTo(430, 120); g.lineTo(560, 150); g.lineTo(600, 210); g.lineTo(520, 220); g.lineTo(440, 170); g.closePath(); g.fill();
    g.fillStyle = '#1a1a1a'; g.font = '800 22px Archivo'; g.fillText('ARMA', 480, 175);
    if (this.mood !== 'calm') { g.strokeStyle = '#d0021b'; g.lineWidth = 6; g.beginPath(); g.arc(515, 175, 60 + Math.sin(this.t * 4) * 6, 0, 7); g.stroke(); }
    // logo
    g.fillStyle = '#d0021b'; g.fillRect(30, 28, 120, 46);
    g.fillStyle = '#fff'; g.font = '900 32px Archivo, sans-serif'; g.fillText('GNN', 52, 63);
    g.fillStyle = '#1a1a1a'; g.font = '700 18px Inter, sans-serif'; g.fillText('WORLD', 164, 58);
    // headline
    const breaking = this.mood === 'crisis';
    g.fillStyle = breaking ? '#d0021b' : '#1a1a1a'; g.fillRect(0, H - 150, W, 36);
    g.fillStyle = '#fff'; g.font = '800 20px Archivo'; g.fillText(breaking ? 'BREAKING NEWS' : this.mood === 'tense' ? 'DEVELOPING' : 'AFRICA · MIDDLE EAST', 30, H - 125);
    g.fillStyle = '#fff'; g.fillRect(0, H - 114, W, 114);
    g.fillStyle = '#1a1a1a'; g.font = '800 36px Archivo, sans-serif'; wrapText(g, head, 30, H - 70, W - 60, 40);
    t.needsUpdate = true;
  }

  drawCamOverlay() {
    const { g, t } = this.camOverlay, W = 1024, H = 576;
    g.clearRect(0, 0, W, H);
    g.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fillText('CAM 03 · ADARA · CENTRAL SQUARE', 28, 44);
    const d = new Date();
    g.fillText(d.toLocaleDateString() + '  ' + d.toLocaleTimeString(), 28, H - 28);
    if (Math.floor(this.t * 1.5) % 2 === 0) { g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(W - 110, 37, 9, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillText('REC', W - 92, 44);
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 2;
    for (const [x, y, sx, sy] of [[20, 70, 1, 1], [W - 20, 70, -1, 1], [20, H - 60, 1, -1], [W - 20, H - 60, -1, -1]]) {
      g.beginPath(); g.moveTo(x, y + sy * 30); g.lineTo(x, y); g.lineTo(x + sx * 30, y); g.stroke();
    }
    if (this.mood === 'crisis') { g.fillStyle = '#ff3b30'; g.font = '800 26px Archivo'; g.fillText('⚠ ARMOUR DETECTED', W - 300, H - 28); }
    t.needsUpdate = true;
  }

  drawConsole(c) {
    // Throttled: update each console a few times a second
    c.acc = (c.acc || 0) + 1;
    if (c.acc % 4) return;
    const { canvas } = c, g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    const alarm = this.mood === 'crisis', tense = this.mood === 'tense';
    const col = alarm ? '#ff5a3c' : tense ? '#ffc247' : '#4fd1ff';
    g.fillStyle = '#05090c'; g.fillRect(0, 0, W, H);
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2;
    const t = this.t + c.seed;
    if (c.kind === 0) { // waveform
      g.beginPath();
      for (let x = 0; x < W; x += 3) { const y = H / 2 + Math.sin(x * 0.05 + t * 3) * 25 * (alarm ? 1.8 : 1) + Math.sin(x * 0.17 + t * 7) * 8; x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    } else if (c.kind === 1) { // bars
      for (let i = 0; i < 12; i++) { const h = (0.3 + 0.7 * Math.abs(Math.sin(t * 0.8 + i))) * (H - 40); g.globalAlpha = 0.85; g.fillRect(12 + i * 20, H - 14 - h, 14, h); }
      g.globalAlpha = 1;
    } else { // radar sweep
      const cx = W / 2, cy = H / 2, r = 62;
      g.globalAlpha = 0.4; for (const k of [1, 0.66, 0.33]) { g.beginPath(); g.arc(cx, cy, r * k, 0, 7); g.stroke(); }
      g.globalAlpha = 1; const a = t * 2;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke();
      for (let i = 0; i < 4; i++) { const b = c.seed * (i + 1); g.beginPath(); g.arc(cx + Math.cos(b) * r * 0.6, cy + Math.sin(b * 1.3) * r * 0.5, 3, 0, 7); g.fill(); }
    }
    g.font = '600 12px ui-monospace, monospace'; g.fillText(alarm ? 'ALERT' : tense ? 'WATCH' : 'NOMINAL', 8, 16);
    c.tex.needsUpdate = true;
  }
}

function wrapText(g, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  const lines = [];
  for (const w of words) { const test = line ? line + ' ' + w : w; if (g.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; }
  lines.push(line);
  const start = yy - (lines.length - 1) * lh / 2;
  lines.forEach((l, i) => g.fillText(l, x, start + i * lh));
}
