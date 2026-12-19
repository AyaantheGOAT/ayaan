// Camera feeds: Adara square in live 3D (shared with the war room) + drawn feeds that react to your choices.
import * as THREE from 'three';
import { CityCam } from '../../warroom/js/city.js';
import { cctvMaterial } from '../../warroom/js/screens.js';

export const FEEDS = [
  { id: 'adara', cam: 'CAM 03', name: 'Adara · Central square' },
  { id: 'border', cam: 'CAM 11', name: 'Northern border post' },
  { id: 'port', cam: 'CAM 21', name: 'Port Massa · North pier' },
  { id: 'site7', cam: 'CAM 77', name: 'Site 7 · Entrance', secret: true },
  { id: 'sat', cam: 'ARMASAT-1', name: 'Satellite · Abyssa border', needs: 'satellite' },
];

// ── live 3D city on a canvas ──
export class LiveCity {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.city = new CityCam(this.renderer, { portrait: true });
    this.mat = cctvMaterial(this.city.rt.texture, 1.9);
    this.quad = new THREE.Scene();
    this.quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat));
    this.ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.t = 0;
    this.resize();
    addEventListener('resize', () => this.resize());
  }
  resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.renderer.setSize(w, h, false);
    // keep the 9:16 feed covering the canvas without stretching
    const feed = 9 / 16, view = w / h;
    const m = this.quad.children[0];
    m.scale.set(view > feed ? 1 : feed / view, view > feed ? view / feed : 1, 1);
  }
  apply(flags, mood, owned = {}, theme = 'classic') {
    this.city.setMood(mood);
    this.city.setPrograms(owned, theme);
    this.city.setPower(owned.solar ? 0.85 : flags.power ? 0.62 : 0.35);
    this.city.setLambo(!flags.daroAudited || !!owned.lambo);
    this.city.setStatueGold(!!owned.statue);
  }
  render(dt) {
    this.t += dt;
    this.city.render(dt);
    this.mat.uniforms.time.value = this.t;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.quad, this.ortho);
  }
}

// ── drawn feeds ──
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

function hills(g, W, H, base, amp, color, seed, n = 7) {
  const r = rng(seed);
  g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
  for (let i = 0; i <= n; i++) g.lineTo((i / n) * W, base - r() * amp);
  g.lineTo(W, H); g.fill();
}

function truck(g, x, y, s, color = '#4a4f36') {
  g.fillStyle = color; g.fillRect(x, y - 9 * s, 22 * s, 9 * s);
  g.fillRect(x + 22 * s, y - 7 * s, 8 * s, 7 * s);
  g.fillStyle = '#1a1a14'; g.beginPath(); g.arc(x + 5 * s, y, 2.4 * s, 0, 7); g.arc(x + 25 * s, y, 2.4 * s, 0, 7); g.fill();
  g.fillStyle = '#ffe9b0'; g.fillRect(x + 29 * s, y - 5 * s, 1.5 * s, 1.5 * s);
}

function person(g, x, y, s, c = '#2c3020') { g.fillStyle = c; g.fillRect(x - 1.2 * s, y - 6 * s, 2.4 * s, 6 * s); g.beginPath(); g.arc(x, y - 7.4 * s, 1.4 * s, 0, 7); g.fill(); }

export function drawBorder(g, W, H, t, f) {
  const s = Math.min(W, H) / 220;
  const sky = g.createLinearGradient(0, 0, 0, H * 0.55);
  sky.addColorStop(0, '#20314d'); sky.addColorStop(0.7, '#c9744a'); sky.addColorStop(1, '#e8a76a');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  hills(g, W, H, H * 0.5, H * 0.08, '#4a3a3a', 3, 9);                 // Abyssa side
  for (let i = 0; i < 5; i++) { if (Math.sin(t * 2 + i) > -0.3) { g.fillStyle = '#ff5a3c'; g.fillRect(W * (0.15 + i * 0.17), H * 0.47, 2 * s, 2 * s); } }
  hills(g, W, H, H * 0.6, H * 0.06, '#6b5040', 9, 6);
  g.fillStyle = '#a87e55'; g.fillRect(0, H * 0.62, W, H);
  // road to the horizon
  g.fillStyle = '#3a3330'; g.beginPath(); g.moveTo(W * 0.47, H * 0.62); g.lineTo(W * 0.53, H * 0.62); g.lineTo(W * 0.78, H); g.lineTo(W * 0.22, H); g.fill();
  g.strokeStyle = '#d8c48a'; g.setLineDash([8 * s, 10 * s]); g.lineWidth = 1.5 * s;
  g.beginPath(); g.moveTo(W / 2, H * 0.62); g.lineTo(W / 2, H); g.stroke(); g.setLineDash([]);
  // border post with barrier and flag
  const px = W * 0.62, py = H * 0.7;
  g.fillStyle = '#d6cbb2'; g.fillRect(px, py - 20 * s, 26 * s, 20 * s);
  g.fillStyle = '#5a4a3a'; g.fillRect(px - 2 * s, py - 23 * s, 30 * s, 4 * s);
  g.fillStyle = '#ffe9b0'; g.fillRect(px + 6 * s, py - 14 * s, 6 * s, 5 * s);
  g.strokeStyle = '#d63a2a'; g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(W * 0.45, py - 6 * s); g.lineTo(px, py - 6 * s); g.stroke();
  g.fillStyle = '#888'; g.fillRect(px + 30 * s, py - 46 * s, 1.5 * s, 46 * s);
  const wave = Math.sin(t * 3) * 2 * s;
  g.fillStyle = '#1d6b4a'; g.fillRect(px + 31.5 * s, py - 46 * s, 16 * s, 5 * s + wave * 0.2);
  g.fillStyle = '#1b4f9c'; g.fillRect(px + 31.5 * s, py - 41 * s + wave * 0.2, 16 * s, 5 * s);
  g.fillStyle = '#c9252c'; g.beginPath(); g.moveTo(px + 31.5 * s, py - 46 * s); g.lineTo(px + 39 * s, py - 41 * s); g.lineTo(px + 31.5 * s, py - 36 * s); g.fill();
  if (f.squad) {
    truck(g, W * 0.12, H * 0.8, s * 1.4); truck(g, W * 0.3, H * 0.86, s * 1.6); truck(g, W * 0.68, H * 0.9, s * 1.8);
    for (let i = 0; i < 6; i++) person(g, W * (0.4 + 0.05 * i) + Math.sin(t * 0.7 + i * 2) * 8 * s, H * 0.76 + (i % 2) * 6 * s, s * 1.3);
  } else person(g, px - 6 * s, py, s * 1.2);
  if (f.own?.tank) tank(g, W * 0.36, H * 0.74, s * 1.5);
  if (f.own?.drones) for (let i = 0; i < 3; i++) { const a = t * 0.5 + i * 2.1; drone(g, W * (0.5 + Math.cos(a) * 0.32), H * (0.2 + Math.sin(a * 1.3) * 0.05 + i * 0.04), s); }
  if (f.own?.aqrab) for (let i = 0; i < 3; i++) exosuit(g, W * (0.3 + i * 0.09) + Math.sin(t * 0.6 + i) * 6 * s, H * 0.83 + (i % 2) * 5 * s, s * 1.5, t + i);
  if (f.own?.sunspear) sunspear(g, W * 0.9, H * 0.66, s * 1.7, t, W, H);
  if (f.own?.lance) lance(g, W * 0.02, H * 0.76, s * 1.5, t, W, H);
  if (f.own?.mirage) { const mx = W * 0.5 + Math.sin(t * 0.21) * W * 0.3, my = H * 0.16; g.strokeStyle = `rgba(255,255,255,${0.12 + Math.sin(t * 3) * 0.05})`; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(mx - 14 * s, my); g.quadraticCurveTo(mx, my - 4 * s, mx + 14 * s, my); g.quadraticCurveTo(mx, my + 3 * s, mx - 14 * s, my); g.stroke(); }
  if (f.jetAt) drawIntercept(g, W, H, (Date.now() - f.jetAt) / 1000, s);
  // drifting dust
  g.fillStyle = 'rgba(230,200,160,0.25)';
  for (let i = 0; i < 30; i++) { const x = ((i * 97 + t * 12) % W), y = H * 0.62 + ((i * 53) % (H * 0.38)); g.fillRect(x, y, 1.5 * s, 1.5 * s); }
}

export function drawPort(g, W, H, t, f) {
  const s = Math.min(W, H) / 220;
  const sky = g.createLinearGradient(0, 0, 0, H * 0.45);
  sky.addColorStop(0, '#5c8fb5'); sky.addColorStop(1, '#cfe0e6');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const sea = g.createLinearGradient(0, H * 0.45, 0, H);
  sea.addColorStop(0, '#2f6f8a'); sea.addColorStop(1, '#173f52');
  g.fillStyle = sea; g.fillRect(0, H * 0.45, W, H);
  g.strokeStyle = 'rgba(255,255,255,0.15)'; g.lineWidth = 1;
  for (let i = 0; i < 14; i++) { const y = H * 0.5 + i * H * 0.03; const off = (t * 10 + i * 30) % 40; g.beginPath(); for (let x = -40 + off; x < W; x += 40) { g.moveTo(x, y); g.lineTo(x + 14 * s, y); } g.stroke(); }
  // cargo ship crossing the horizon
  const cx = ((t * 6) % (W + 200)) - 100;
  g.fillStyle = '#7a2a20'; g.fillRect(cx, H * 0.44, 70 * s, 6 * s);
  for (let i = 0; i < 6; i++) { g.fillStyle = ['#c9a03a', '#3a6a9a', '#a03a2a'][i % 3]; g.fillRect(cx + 8 * s + i * 9 * s, H * 0.44 - 6 * s, 8 * s, 6 * s); }
  // quay
  g.fillStyle = '#6d6a64'; g.fillRect(0, H * 0.78, W, H * 0.22);
  g.fillStyle = '#4d4a44'; g.fillRect(0, H * 0.78, W, 3 * s);
  // containers
  const r = rng(5);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 1 + (i % 3); j++) { g.fillStyle = ['#c9a03a', '#3a6a9a', '#a03a2a', '#2a7a5a'][Math.floor(r() * 4)]; g.fillRect(W * 0.04 + i * 16 * s, H * 0.86 - j * 8 * s, 15 * s, 7.5 * s); }
  // cranes
  for (const [x, k] of [[W * 0.58, 0], [W * 0.78, 1.7]]) {
    g.strokeStyle = '#d0a020'; g.lineWidth = 2.5 * s;
    g.beginPath(); g.moveTo(x, H * 0.8); g.lineTo(x, H * 0.38); g.lineTo(x - 40 * s, H * 0.38); g.moveTo(x, H * 0.38); g.lineTo(x + 18 * s, H * 0.38); g.stroke();
    const hx = x - (20 + Math.sin(t * 0.4 + k) * 15) * s, hy = H * (0.55 + Math.sin(t * 0.6 + k) * 0.08);
    g.lineWidth = 1; g.beginPath(); g.moveTo(hx, H * 0.38); g.lineTo(hx, hy); g.stroke();
    g.fillStyle = '#3a6a9a'; g.fillRect(hx - 6 * s, hy, 12 * s, 6 * s);
  }
  if (f.pier) {
    // grey foreign warship at the pier
    const wx = W * 0.2, wy = H * 0.77;
    g.fillStyle = '#7d8790'; g.beginPath(); g.moveTo(wx, wy - 10 * s); g.lineTo(wx + 120 * s, wy - 10 * s); g.lineTo(wx + 132 * s, wy - 18 * s); g.lineTo(wx + 110 * s, wy); g.lineTo(wx + 6 * s, wy); g.fill();
    g.fillStyle = '#9aa4ad'; g.fillRect(wx + 40 * s, wy - 26 * s, 34 * s, 16 * s); g.fillRect(wx + 52 * s, wy - 36 * s, 12 * s, 10 * s);
    g.strokeStyle = '#ccd'; g.lineWidth = 1.5 * s; const a = t * 2;
    g.beginPath(); g.moveTo(wx + 58 * s - Math.cos(a) * 7 * s, wy - 40 * s); g.lineTo(wx + 58 * s + Math.cos(a) * 7 * s, wy - 40 * s); g.stroke();
    g.fillStyle = '#fff'; g.font = `700 ${6 * s}px Inter, sans-serif`; g.fillText('F-114', wx + 15 * s, wy - 3 * s);
  }
}

export function drawSite7(g, W, H, t, f) {
  const s = Math.min(W, H) / 220;
  g.fillStyle = '#031006'; g.fillRect(0, 0, W, H);
  // stars
  g.fillStyle = 'rgba(160,255,170,0.35)';
  const r = rng(77); for (let i = 0; i < 40; i++) g.fillRect(r() * W, r() * H * 0.4, 1.2, 1.2);
  // mountain
  g.fillStyle = '#0d3a16'; g.beginPath(); g.moveTo(-10, H * 0.75); g.lineTo(W * 0.25, H * 0.35); g.lineTo(W * 0.45, H * 0.28); g.lineTo(W * 0.7, H * 0.4); g.lineTo(W + 10, H * 0.6); g.lineTo(W + 10, H); g.lineTo(-10, H); g.fill();
  g.fillStyle = '#123f1c'; g.fillRect(0, H * 0.75, W, H);
  // tunnel entrance
  const ex = W * 0.46, ey = H * 0.72;
  g.fillStyle = '#0a2a10'; g.beginPath(); g.arc(ex, ey, 22 * s, Math.PI, 0); g.fill();
  const glow = g.createRadialGradient(ex, ey - 6 * s, 2, ex, ey - 6 * s, 30 * s);
  glow.addColorStop(0, 'rgba(200,255,200,0.9)'); glow.addColorStop(1, 'rgba(120,255,140,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(ex, ey, 18 * s, Math.PI, 0); g.fill();
  // fence
  g.strokeStyle = 'rgba(140,255,150,0.5)'; g.lineWidth = 1;
  for (let x = 0; x < W; x += 8 * s) { g.beginPath(); g.moveTo(x, H * 0.82); g.lineTo(x, H * 0.86); g.stroke(); }
  g.beginPath(); g.moveTo(0, H * 0.82); g.lineTo(W, H * 0.82); g.stroke();
  // guard tower with sweeping searchlight
  const tx = W * 0.82, ty = H * 0.78;
  g.fillStyle = '#1c5a28'; g.fillRect(tx - 2 * s, ty - 40 * s, 4 * s, 40 * s); g.fillRect(tx - 9 * s, ty - 48 * s, 18 * s, 9 * s);
  const a = Math.PI * 0.75 + Math.sin(t * 0.6) * 0.5;
  g.fillStyle = 'rgba(190,255,190,0.12)'; g.beginPath(); g.moveTo(tx, ty - 44 * s);
  g.lineTo(tx + Math.cos(a - 0.12) * W, ty - 44 * s + Math.sin(a - 0.12) * W); g.lineTo(tx + Math.cos(a + 0.12) * W, ty - 44 * s + Math.sin(a + 0.12) * W); g.fill();
  // a truck arrives every ~14 s
  const k = (t % 14) / 14;
  if (k < 0.6) { const x = -40 * s + (ex - 10 * s + 40 * s) * (k / 0.6); truck(g, x, ey + 4 * s, s * 1.2, '#1f6a2c'); }
  if (f.own?.centrifuges) {
    // more night deliveries in crates marked "farm equipment"
    const k2 = ((t + 7) % 9) / 9;
    if (k2 < 0.6) truck(g, -40 * s + (ex + 30 * s) * (k2 / 0.6), ey + 10 * s, s, '#1f6a2c');
    g.fillStyle = '#c8ffcc'; g.font = `600 ${6 * s}px ui-monospace, monospace`; g.fillText('CASCADE B · 1,064 RPS · ONLINE', W * 0.05, H * 0.86);
  }
  if (f.own?.bunker) {
    // a second, newer entrance cut into the rock
    g.fillStyle = '#06140a'; g.beginPath(); g.arc(W * 0.82, ey, 14 * s, Math.PI, 0); g.fill();
    g.fillStyle = '#9fe0a8'; g.fillRect(W * 0.82 - 1 * s, ey - 18 * s, 2 * s, 2 * s);
  }
  if (f.test) {
    // after the test: dust plume over the mountain and a seismic readout
    for (let i = 0; i < 18; i++) {
      const y = H * 0.3 - ((t * 6 + i * 9) % 90) * s, x = W * 0.45 + Math.sin(i * 1.7 + t * 0.3) * 14 * s;
      g.fillStyle = `rgba(170,255,180,${0.14 * (1 - i / 18)})`; g.beginPath(); g.arc(x, y, (10 + i * 1.6) * s, 0, 7); g.fill();
    }
    g.fillStyle = '#c8ffcc'; g.font = `600 ${7 * s}px ui-monospace, monospace`; g.fillText('SEISMIC 4.1 · 03:14:07', W * 0.05, H * 0.93);
  }
  if (f.leak) {
    // unknown aircraft circling — someone is looking
    const dx = W / 2 + Math.cos(t * 0.5) * W * 0.3, dy = H * 0.15 + Math.sin(t * 0.5) * H * 0.05;
    if (Math.floor(t * 2) % 2) { g.fillStyle = '#ff5a3c'; g.beginPath(); g.arc(dx, dy, 2.5 * s, 0, 7); g.fill(); }
    g.fillStyle = '#ff8a70'; g.font = `600 ${7 * s}px ui-monospace, monospace`; g.fillText('UNKNOWN AIRCRAFT', dx + 6 * s, dy + 3);
  }
}

// A fighter in side view: nose points along +x before flipping.
function fighter(g, x, y, s, dir, color) {
  g.save(); g.translate(x, y); g.scale(dir * s, s);
  g.fillStyle = color;
  g.beginPath(); g.moveTo(14, 0); g.lineTo(4, -1.6); g.lineTo(-2, -1.6); g.lineTo(-7, -6); g.lineTo(-10, -6); g.lineTo(-8, -1.4); g.lineTo(-12, -1); g.lineTo(-12, 1.4); g.lineTo(4, 1.8); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(2, 0.5); g.lineTo(-6, 5); g.lineTo(-9, 5); g.lineTo(-5, 0.5); g.fill();
  g.fillStyle = 'rgba(255,180,90,0.9)'; g.fillRect(-14.5, -0.8, 2.5, 1.6);   // afterburner
  g.restore();
}

// The scramble you paid for: your jet climbs out, the intruder turns for home, contrails linger.
function drawIntercept(g, W, H, age, s) {
  if (age > 600) return;
  const fade = Math.max(0, 1 - age / 600);
  const loop = age < 90 ? (age % 12) / 12 : 1;          // replays for the first 90 s, then just the trails
  const sky = H * 0.22;
  // intruder: comes in from the right, banks and runs back east
  const ix = loop < 0.45 ? W * (1.05 - loop * 1.1) : W * (0.555 + (loop - 0.45) * 1.4);
  const iy = sky - Math.sin(Math.min(1, loop / 0.6) * Math.PI) * H * 0.05;
  // yours: climbs from the left a beat later and chases
  const ox = W * (-0.1 + Math.max(0, loop - 0.15) * 1.35), oy = sky + H * 0.12 - Math.min(1, loop * 1.6) * H * 0.1;
  g.lineCap = 'round';
  g.strokeStyle = `rgba(255,255,255,${0.35 * fade})`; g.lineWidth = 2.2 * s;
  g.beginPath(); g.moveTo(-W * 0.1, sky + H * 0.14); g.quadraticCurveTo(W * 0.3, sky + H * 0.03, Math.min(ox, W * 1.1), oy); g.stroke();
  g.strokeStyle = `rgba(255,220,200,${0.22 * fade})`; g.lineWidth = 1.6 * s;
  g.beginPath(); g.moveTo(W * 1.1, sky); g.quadraticCurveTo(W * 0.62, sky - H * 0.06, W * 0.56, sky - H * 0.03); g.quadraticCurveTo(W * 0.6, sky + H * 0.01, Math.max(ix, W * 0.56), iy); g.stroke();
  if (loop < 1) {
    fighter(g, ix, iy, s * 0.9, loop < 0.45 ? -1 : 1, '#3a2a2a');
    if (ox > -W * 0.05) fighter(g, ox, oy, s * 1.1, 1, '#2b3540');
  }
}

// Exosuit: a bulky two-metre figure with a lit visor.
function exosuit(g, x, y, s, t) {
  g.fillStyle = '#2a2f24';
  g.fillRect(x - 3 * s, y - 13 * s, 6 * s, 8 * s);                      // torso
  g.fillRect(x - 5 * s, y - 13 * s, 2 * s, 7 * s); g.fillRect(x + 3 * s, y - 13 * s, 2 * s, 7 * s); // arms
  const step = Math.sin(t * 3) * 1.2 * s;
  g.fillRect(x - 2.6 * s, y - 5 * s, 2 * s, 5 * s + step); g.fillRect(x + 0.6 * s, y - 5 * s, 2 * s, 5 * s - step);
  g.fillRect(x - 2 * s, y - 17 * s, 4 * s, 4 * s);                        // helmet
  g.fillStyle = '#ff8a2a'; g.fillRect(x - 1.5 * s, y - 15.6 * s, 3 * s, 0.9 * s); // visor
}
// Sunspear: a laser tower that now and then burns a drone out of the sky.
function sunspear(g, x, y, s, t, W, H) {
  g.fillStyle = '#c8c2b0'; g.fillRect(x - 2 * s, y - 30 * s, 4 * s, 30 * s);
  g.fillStyle = '#e6e0cc'; g.fillRect(x - 5 * s, y - 36 * s, 10 * s, 7 * s);
  g.fillStyle = '#ffe9a0'; g.shadowColor = '#ffd23a'; g.shadowBlur = 10 * s; g.beginPath(); g.arc(x - 3 * s, y - 32.5 * s, 2 * s, 0, 7); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#8a8270'; for (let i = 0; i < 4; i++) g.fillRect(x - 3 * s, y - (6 + i * 6) * s, 6 * s, 1 * s);
  const k = (t % 4.5) / 4.5, tx = W * (0.95 - k * 0.6), ty = H * 0.12 + Math.sin(k * 9) * 4 * s;
  if (k < 0.55) { g.fillStyle = '#20252a'; g.fillRect(tx - 3 * s, ty - 1 * s, 6 * s, 2 * s); }
  if (k > 0.5 && k < 0.56) {
    g.strokeStyle = 'rgba(255,240,180,.95)'; g.lineWidth = 1.6 * s; g.shadowColor = '#ffd23a'; g.shadowBlur = 12 * s;
    g.beginPath(); g.moveTo(x - 3 * s, y - 32.5 * s); g.lineTo(tx, ty); g.stroke(); g.shadowBlur = 0;
  }
  if (k >= 0.55 && k < 0.65) { g.fillStyle = `rgba(255,170,60,${1 - (k - 0.55) * 10})`; g.beginPath(); g.arc(tx, ty, (k - 0.55) * 120 * s, 0, 7); g.fill(); }
}
// Tesen Lance: a rail on a truck that charges blue and fires a streak toward the hills.
function lance(g, x, y, s, t, W, H) {
  g.fillStyle = '#353b2c'; g.fillRect(x, y - 8 * s, 40 * s, 8 * s);
  g.save(); g.translate(x + 14 * s, y - 9 * s); g.rotate(-0.22);
  g.fillStyle = '#4a5240'; g.fillRect(0, -2 * s, 46 * s, 4 * s);
  const k = (t % 6) / 6;
  if (k > 0.6 && k < 0.9) { g.fillStyle = `rgba(80,170,255,${(k - 0.6) * 3})`; g.shadowColor = '#3d9bff'; g.shadowBlur = 14 * s; g.fillRect(0, -1 * s, 46 * s, 2 * s); g.shadowBlur = 0; }
  g.restore();
  if (k > 0.9) {
    g.strokeStyle = `rgba(190,230,255,${(1 - k) * 10})`; g.lineWidth = 2.4 * s; g.shadowColor = '#3d9bff'; g.shadowBlur = 18 * s;
    g.beginPath(); g.moveTo(x + 58 * s, y - 19 * s); g.lineTo(W * 0.62, H * 0.42); g.stroke(); g.shadowBlur = 0;
  }
}

function tank(g, x, y, s) {
  g.fillStyle = '#3e4530'; g.fillRect(x, y - 8 * s, 34 * s, 8 * s);
  g.fillStyle = '#4b5339'; g.beginPath(); g.moveTo(x + 8 * s, y - 8 * s); g.lineTo(x + 11 * s, y - 14 * s); g.lineTo(x + 24 * s, y - 14 * s); g.lineTo(x + 26 * s, y - 8 * s); g.fill();
  g.fillRect(x + 24 * s, y - 12.5 * s, 22 * s, 2 * s);
  g.fillStyle = '#1e2118'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + 4 * s + i * 6.5 * s, y, 2.6 * s, 0, 7); g.fill(); }
}
function drone(g, x, y, s) {
  g.fillStyle = '#1c2228'; g.fillRect(x - 4 * s, y - 1 * s, 8 * s, 2 * s); g.fillRect(x - 1 * s, y - 3 * s, 2 * s, 6 * s);
  g.fillStyle = 'rgba(255,90,60,.9)'; if (Math.sin(Date.now() / 200 + x) > 0) g.fillRect(x - 0.6 * s, y - 0.6 * s, 1.2 * s, 1.2 * s);
}

// Satellite: straight down on Abyssa's side of the border. Troop camps, a road, a scanning reticle.
export function drawSat(g, W, H, t, f) {
  const s = Math.min(W, H) / 220, r = rng(21);
  g.fillStyle = '#6e6a52'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '40,38,28' : '150,140,110'},${0.08 + r() * 0.12})`; g.beginPath(); g.arc(r() * W, r() * H, (4 + r() * 22) * s, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,90,60,.8)'; g.setLineDash([6 * s, 5 * s]); g.lineWidth = 1.5 * s;
  g.beginPath(); g.moveTo(0, H * 0.62); g.bezierCurveTo(W * 0.3, H * 0.55, W * 0.6, H * 0.7, W, H * 0.6); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#3d3a30'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(W * 0.2, 0); g.bezierCurveTo(W * 0.35, H * 0.4, W * 0.55, H * 0.6, W * 0.6, H); g.stroke();
  // camps: fewer if your squad scared them back
  const camps = f.squad ? [[0.7, 0.18]] : [[0.62, 0.28], [0.3, 0.4], [0.8, 0.12]];
  for (const [cx, cy] of camps) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = '#4a4f36'; g.fillRect(W * cx + i * 7 * s, H * cy + j * 6 * s, 5 * s, 3.5 * s); }
    g.strokeStyle = 'rgba(255,194,71,.9)'; g.lineWidth = 1 * s; g.strokeRect(W * cx - 4 * s, H * cy - 4 * s, 36 * s, 24 * s);
    g.fillStyle = 'rgba(255,194,71,.95)'; g.font = `600 ${4.5 * s}px JetBrains Mono, monospace`; g.fillText('ABY · MECH INF', W * cx - 4 * s, H * cy - 6 * s);
  }
  const k = (t * 0.03) % 1;
  for (let i = 0; i < 3; i++) { const u = (k + i * 0.03) % 1; g.fillStyle = '#20231a'; g.fillRect(W * (0.2 + u * 0.4) - 2 * s, H * u - 1.5 * s, 4 * s, 3 * s); }
  const rx = W * 0.5 + Math.sin(t * 0.3) * W * 0.2, ry = H * 0.4 + Math.cos(t * 0.23) * H * 0.15;
  g.strokeStyle = 'rgba(120,255,170,.8)'; g.lineWidth = 1 * s;
  g.beginPath(); g.arc(rx, ry, 14 * s, 0, 7); g.moveTo(rx - 22 * s, ry); g.lineTo(rx - 8 * s, ry); g.moveTo(rx + 8 * s, ry); g.lineTo(rx + 22 * s, ry); g.moveTo(rx, ry - 22 * s); g.lineTo(rx, ry - 8 * s); g.moveTo(rx, ry + 8 * s); g.lineTo(rx, ry + 22 * s); g.stroke();
  g.fillStyle = 'rgba(120,255,170,.9)'; g.font = `600 ${5 * s}px JetBrains Mono, monospace`;
  g.fillText(`${(15.8 + ry / H * 0.2).toFixed(4)}N ${(38.9 + rx / W * 0.3).toFixed(4)}E · ALT 512 KM`, 8 * s, H - 10 * s);
}

const DRAW = { border: drawBorder, port: drawPort, site7: drawSite7, sat: drawSat };

// Draw a feed plus its camera overlay (grain, scanlines, label, REC, timestamp).
export function drawFeed(id, g, W, H, t, flags, feed, small = false) {
  DRAW[id](g, W, H, t, flags);
  cctvOverlay(g, W, H, t, feed, small, id === 'site7');
}

export function cctvOverlay(g, W, H, t, feed, small, nightVision = false) {
  g.fillStyle = 'rgba(0,0,0,0.12)';
  for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
  for (let i = 0; i < (small ? 120 : 500); i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`; g.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5); }
  if (!nightVision) { g.fillStyle = 'rgba(30,40,40,0.12)'; g.fillRect(0, 0, W, H); }
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (small) return;
  const fs = Math.max(11, Math.min(W, H) / 32);
  g.font = `600 ${fs}px "JetBrains Mono", ui-monospace, monospace`;
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.fillText(`${feed.cam} · ${feed.name.toUpperCase()}`, fs, fs * 2.2);
  const d = new Date(); g.fillText(d.toLocaleTimeString(), fs, H - fs * 1.4);
  if (Math.floor(t * 1.5) % 2 === 0) { g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(W - fs * 3.6, fs * 1.85, fs * 0.4, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillText('REC', W - fs * 3, fs * 2.2);
}
