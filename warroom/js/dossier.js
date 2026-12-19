// How an intel file looks: a DOM card on the desktop, a floating glass panel in VR.
import { RELATIONS, fmtN } from './intel.js';
import { roundRect } from './vr.js';

export const ACTIONS = [
  { id: 'envoy', label: 'Send envoy' },
  { id: 'sanction', label: 'Sanction' },
  { id: 'spy', label: 'Plant spies' },
];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const stats = (f) => [['Troops', fmtN(f.troops)], ['Tanks', fmtN(f.tanks)], ['Jets', fmtN(f.jets)], ['Ships', fmtN(f.ships)]];

export function dossierHTML(d, reply) {
  const r = RELATIONS[d.rel];
  return `
    <div class="dhead"><span class="dkind">Intel file · tier ${d.tier}</span><span class="drel" style="--c:${r.color}">${r.label}</span></div>
    <h2>${esc(d.name)}</h2>
    <p class="dlead">${esc(d.leader)}<br><span>${esc(d.gov)}</span></p>
    <div class="dstats">${stats(d.firepower).map(([k, v]) => `<div><b>${d.redacted ? '██' : v}</b><span>${k}</span></div>`).join('')}</div>
    ${d.firepower.nuclear ? '<div class="dnuke">☢ Nuclear armed</div>' : ''}
    <div class="dtv"><span>On their TV</span>“${esc(d.tv)}”</div>
    <p class="dline"><b>Wants</b> ${esc(d.wants)}</p>
    <p class="dline"><b>Note</b> ${esc(d.fact)}</p>
    <div class="dacts">${ACTIONS.map((a) => `<button data-act="${a.id}">${a.label}</button>`).join('')}</div>
    ${reply ? `<p class="dreply">${esc(reply)}</p>` : ''}`;
}

const FONT = (w, px, fam = 'Inter') => `${w} ${px}px ${fam}, sans-serif`;
function wrap(g, text, x, y, maxW, lh, maxLines = 3) {
  const words = String(text).split(' '); let line = '', n = 0;
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; if (++n >= maxLines - 1) { /* last line */ } }
    else line = t;
  }
  if (line) g.fillText(line, x, y);
  return y + lh;
}
function glass(g, W, H, edge) {
  g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(8,13,18,.9)'; roundRect(g, 6, 6, W - 12, H - 12, 34); g.fill();
  g.strokeStyle = edge; g.lineWidth = 4; g.stroke();
  const grd = g.createLinearGradient(0, 0, 0, 140); grd.addColorStop(0, 'rgba(255,255,255,.07)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; roundRect(g, 6, 6, W - 12, 140, 34); g.fill();
}
function buttons(panel, g, W, H, list, hover) {
  panel.buttons = [];
  const gap = 18, bw = (W - 80 - gap * (list.length - 1)) / list.length, bh = 92, y = H - bh - 40;
  list.forEach((b, i) => {
    const x = 40 + i * (bw + gap), on = hover === b.id;
    g.fillStyle = b.id === 'close' ? (on ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)') : (on ? '#ffc247' : 'rgba(255,194,71,.16)');
    roundRect(g, x, y, bw, bh, 22); g.fill();
    g.fillStyle = b.id !== 'close' && on ? '#1a1206' : '#eef3f5';
    g.font = FONT(700, 34); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.label, x + bw / 2, y + bh / 2 + 2);
    panel.buttons.push({ id: b.id, x, y, w: bw, h: bh });
  });
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}

export function drawDossierPanel(panel, d, reply, hover) {
  const g = panel.canvas.getContext('2d'), W = panel.canvas.width, H = panel.canvas.height, r = RELATIONS[d.rel];
  glass(g, W, H, r.color);
  g.fillStyle = '#8f9ba3'; g.font = FONT(600, 26, 'JetBrains Mono'); g.fillText(`INTEL FILE · TIER ${d.tier}`, 48, 70);
  g.font = FONT(700, 28); const pw = g.measureText(r.label).width + 40;
  g.fillStyle = r.color + '33'; roundRect(g, W - 48 - pw, 38, pw, 48, 24); g.fill();
  g.fillStyle = r.color; g.fillText(r.label, W - 28 - pw, 72);
  g.fillStyle = '#ffffff'; g.font = FONT(900, 72, 'Archivo'); g.fillText(d.name, 46, 150, W - 92);
  g.fillStyle = '#d4dce0'; g.font = FONT(600, 30); g.fillText(d.leader, 48, 196, W - 96);
  g.fillStyle = '#8f9ba3'; g.font = FONT(500, 26); g.fillText(d.gov, 48, 232, W - 96);
  // firepower tiles
  const tiles = stats(d.firepower), tw = (W - 96 - 3 * 14) / 4;
  tiles.forEach(([k, v], i) => {
    const x = 48 + i * (tw + 14);
    g.fillStyle = 'rgba(255,255,255,.06)'; roundRect(g, x, 262, tw, 110, 18); g.fill();
    g.fillStyle = '#fff'; g.font = FONT(800, 46, 'Archivo'); g.fillText(d.redacted ? '██' : v, x + 20, 322);
    g.fillStyle = '#8f9ba3'; g.font = FONT(600, 22); g.fillText(k.toUpperCase(), x + 20, 356);
  });
  let y = 420;
  if (d.firepower.nuclear) { g.fillStyle = '#ff5a3c'; g.font = FONT(800, 28, 'JetBrains Mono'); g.fillText('☢ NUCLEAR ARMED', 48, y); y += 46; }
  g.fillStyle = '#ffc247'; g.font = FONT(600, 22, 'JetBrains Mono'); g.fillText('ON THEIR TV', 48, y); y += 38;
  g.fillStyle = '#eef3f5'; g.font = FONT(600, 32); y = wrap(g, `“${d.tv}”`, 48, y, W - 96, 40, 2) + 6;
  g.fillStyle = '#c3ccd1'; g.font = FONT(500, 28); y = wrap(g, `Wants: ${d.wants}`, 48, y, W - 96, 36, 2);
  if (reply) { g.fillStyle = '#ffc247'; g.font = FONT(600, 28); wrap(g, `→ ${reply}`, 48, y + 4, W - 96, 36, 2); }
  else { g.fillStyle = '#8f9ba3'; wrap(g, d.fact, 48, y, W - 96, 36, 2); }
  buttons(panel, g, W, H, [...ACTIONS.map((a) => ({ id: a.id, label: a.label })), { id: 'close', label: 'Close' }], hover);
  panel.tex.needsUpdate = true;
}

export function drawPlacePanel(panel, p, kind, hover) {
  const g = panel.canvas.getContext('2d'), W = panel.canvas.width, H = panel.canvas.height;
  glass(g, W, H, kind === 'Corruption' ? '#c99a2a' : '#ff5a3c');
  g.fillStyle = '#ff8a70'; g.font = FONT(700, 28, 'JetBrains Mono'); g.fillText(kind.toUpperCase(), 48, 80);
  g.fillStyle = '#fff'; g.font = FONT(900, 76, 'Archivo'); g.fillText(p.name, 46, 170, W - 92);
  g.fillStyle = '#d4dce0'; g.font = FONT(500, 36); wrap(g, p.note, 48, 240, W - 96, 48, 5);
  buttons(panel, g, W, H, [{ id: 'close', label: 'Close' }], hover);
  panel.tex.needsUpdate = true;
}
