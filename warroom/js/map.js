// The world map shown on the table's built-in screen.
// Draws countries to a 2D canvas (used as a texture), handles picking, zoom and view modes.
import { ARMA_ID, nameOf, development, suspicion, influence, PLACES } from './world.js';

const W = 2400, H = 1000;            // table screen is 2.4 : 1
const WORLD = { cx: 10, cy: 14, span: 360 };

export class TableMap {
  constructor(countries) {
    this.countries = countries.map((c) => ({ ...c, bbox: bbox(c.polys), centroid: centroid(c.polys) }));
    this.canvas = document.createElement('canvas');
    this.canvas.width = W; this.canvas.height = H;
    this.ctx = this.canvas.getContext('2d');
    this.base = document.createElement('canvas');
    this.base.width = W; this.base.height = H;
    this.bctx = this.base.getContext('2d');
    this.view = { ...WORLD };
    this.from = null; this.to = null; this.tween = 1;
    this.mode = 'political';
    this.hover = null; this.hoverPlace = null;
    this.focus = null;   // focused country id
    this.dirty = true;
    this.t = 0;
  }

  // ── projection ──
  spanY(v = this.view) { return v.span * (H / W); }
  project(lon, lat, v = this.view) {
    return [((lon - (v.cx - v.span / 2)) / v.span) * W, (((v.cy + this.spanY(v) / 2) - lat) / this.spanY(v)) * H];
  }
  unproject(x, y) {
    const v = this.view;
    return [v.cx - v.span / 2 + (x / W) * v.span, v.cy + this.spanY() / 2 - (y / H) * this.spanY()];
  }

  // ── picking from texture uv ──
  pick(u, v) {
    const x = u * W, y = (1 - v) * H;
    const [lon, lat] = this.unproject(x, y);
    let place = null;
    if (this.showPins()) {
      for (const p of PLACES) {
        const [px, py] = this.project(p.lon, p.lat);
        if (Math.hypot(px - x, py - y) < 34) { place = p; break; }
      }
    }
    let country = null;
    for (const c of this.countries) {
      const b = c.bbox;
      if (lon < b[0] || lon > b[2] || lat < b[1] || lat > b[3]) continue;
      if (c.polys.some((poly) => inPoly(lon, lat, poly))) { country = c; break; }
    }
    return { country, place, lon, lat };
  }

  setHover(country, place) {
    const id = country?.id ?? null;
    if (id !== this.hover || place !== this.hoverPlace) { this.hover = id; this.hoverPlace = place; this.dirty = true; }
  }

  setMode(m) { this.mode = m; this.dirty = true; }

  zoomTo(country) {
    this.focus = country?.id ?? null;
    let target = WORLD;
    if (country) {
      if (country.id === ARMA_ID) target = { cx: 39.6, cy: 15.0, span: 15 };
      else {
        const b = country.bbox;
        const span = Math.min(200, Math.max(18, (b[2] - b[0]) * 2.2, (b[3] - b[1]) * 2.2 * (W / H)));
        target = { cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, span };
      }
    }
    this.from = { ...this.view }; this.to = target; this.tween = 0;
  }

  zoomed() { return this.view.span < 300; }
  showPins() { return this.view.span < 45; }

  // ── drawing ──
  fillFor(c) {
    const id = c.id, isArma = id === ARMA_ID, hov = id === this.hover;
    if (this.mode === 'night') {
      if (isArma) return hov ? '#2a2414' : '#14110a';
      return hov ? '#1b2a33' : '#081016';
    }
    if (this.mode === 'suspicion') {
      if (isArma) return '#ffc247';
      const s = suspicion(id);
      return `rgba(${Math.round(60 + 195 * s)},${Math.round(40 + 30 * (1 - s))},${Math.round(50 * (1 - s))},${hov ? 1 : 0.85})`;
    }
    if (isArma) return hov ? '#ffd36e' : '#ffc247';
    const d = development(id);
    const l = 14 + d * 12 + (hov ? 10 : 0);
    return `hsl(${196 + (d - 0.5) * 20}, 45%, ${l}%)`;
  }

  drawBase() {
    const g = this.bctx, v = this.view;
    g.fillStyle = this.mode === 'night' ? '#020507' : '#04101a';
    g.fillRect(0, 0, W, H);

    // graticule
    g.strokeStyle = 'rgba(90,170,210,0.08)'; g.lineWidth = 1.5;
    const step = v.span > 120 ? 15 : v.span > 40 ? 5 : 1;
    for (let lon = Math.ceil((v.cx - v.span / 2) / step) * step; lon < v.cx + v.span / 2; lon += step) {
      const [x] = this.project(lon, 0); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
    }
    for (let lat = Math.ceil((v.cy - this.spanY() / 2) / step) * step; lat < v.cy + this.spanY() / 2; lat += step) {
      const [, y] = this.project(0, lat); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }

    // countries
    const lw = Math.max(1.2, 2.2 * (60 / v.span) ** 0.25);
    for (const c of this.countries) {
      const p = this.path(c);
      g.fillStyle = this.fillFor(c); g.fill(p);
      g.strokeStyle = c.id === ARMA_ID ? '#fff1c4' : this.mode === 'night' ? 'rgba(120,170,200,0.18)' : 'rgba(140,215,240,0.35)';
      g.lineWidth = c.id === ARMA_ID ? lw * 1.8 : lw;
      g.stroke(p);
    }

    if (this.mode === 'night') this.drawNight(g);
    if (this.mode === 'influence') this.drawInfluence(g);

    // labels
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const c of this.countries) {
      const n = nameOf(c.id);
      if (!n) continue;
      const isArma = c.id === ARMA_ID;
      if (!isArma && v.span > 150) continue;
      const [x, y] = this.project(...(isArma ? (this.showPins() ? [41.2, 17.6] : [38.6, 16.4]) : c.centroid));
      if (x < -100 || x > W + 100 || y < -50 || y > H + 50) continue;
      const size = isArma ? Math.min(64, 26 * (120 / v.span) ** 0.35 + 8) : Math.min(34, 13 * (80 / v.span) ** 0.4 + 6);
      g.font = `${isArma ? 800 : 600} ${size}px Archivo, Inter, sans-serif`;
      g.fillStyle = isArma ? (this.mode === 'night' ? '#ffc247' : '#fff7dc') : 'rgba(200,230,245,0.55)';
      if (isArma) { g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 12; }
      g.fillText(isArma ? n.toUpperCase() : n, x, y);
      g.shadowBlur = 0;
    }
    this.dirty = false;
  }

  path(c) {
    // Path2D in current view; rebuilt each draw (cheap at 110m resolution)
    const p = new Path2D();
    for (const poly of c.polys) for (const ring of poly) {
      ring.forEach(([lon, lat], i) => { const [x, y] = this.project(lon, lat); i ? p.lineTo(x, y) : p.moveTo(x, y); });
      p.closePath();
    }
    return p;
  }

  drawNight(g) {
    g.globalCompositeOperation = 'lighter';
    for (const c of this.countries) {
      const d = development(c.id);
      const b = c.bbox, area = Math.max(1, (b[2] - b[0]) * (b[3] - b[1]));
      const n = Math.min(40, Math.round(Math.sqrt(area) * d * 1.6));
      let seed = parseInt(c.id, 10) || 7;
      for (let i = 0; i < n; i++) {
        seed = (seed * 16807) % 2147483647; const rx = seed / 2147483647;
        seed = (seed * 16807) % 2147483647; const ry = seed / 2147483647;
        const lon = b[0] + rx * (b[2] - b[0]), lat = b[1] + ry * (b[3] - b[1]);
        if (!c.polys.some((poly) => inPoly(lon, lat, poly))) continue;
        this.glow(g, lon, lat, 6 + d * 16, `rgba(255,200,120,${0.25 + d * 0.4})`);
      }
    }
    // Arma: only the capital and the port have power
    this.glow(g, 38.93, 15.33, 14, 'rgba(255,190,90,0.7)');
    this.glow(g, 39.45, 15.61, 8, 'rgba(255,190,90,0.5)');
    g.globalCompositeOperation = 'source-over';
  }

  glow(g, lon, lat, r, color) {
    const [x, y] = this.project(lon, lat);
    const s = r * Math.max(1, (60 / this.view.span) ** 0.5);
    const grd = g.createRadialGradient(x, y, 0, x, y, s);
    grd.addColorStop(0, color); grd.addColorStop(1, 'rgba(255,180,80,0)');
    g.fillStyle = grd; g.fillRect(x - s, y - s, s * 2, s * 2);
  }

  drawInfluence(g) {
    const [x, y] = this.project(influence.lon, influence.lat);
    const [x2] = this.project(influence.lon + influence.radius, influence.lat);
    const r = Math.abs(x2 - x);
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, 'rgba(255,194,71,0.55)'); grd.addColorStop(0.7, 'rgba(255,194,71,0.18)'); grd.addColorStop(1, 'rgba(255,194,71,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,194,71,0.5)'; g.setLineDash([10, 10]); g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.setLineDash([]);
  }

  // Animated layer on top of the cached base: shipping, pulses, pins, scan line.
  update(dt, mood) {
    this.t += dt;
    if (this.tween < 1) {
      this.tween = Math.min(1, this.tween + dt / 0.9);
      const e = 1 - (1 - this.tween) ** 3;
      // zoom in log space so it feels even
      const ls = Math.log(this.from.span) + (Math.log(this.to.span) - Math.log(this.from.span)) * e;
      this.view = { cx: this.from.cx + (this.to.cx - this.from.cx) * e, cy: this.from.cy + (this.to.cy - this.from.cy) * e, span: Math.exp(ls) };
      this.dirty = true;
    }
    if (this.dirty) this.drawBase();
    const g = this.ctx;
    g.drawImage(this.base, 0, 0);

    // Red Sea shipping lane
    const lane = [[32.5, 30], [34.5, 26], [37.5, 21], [40.3, 16.2], [42.6, 13.4], [43.4, 12.6], [46, 12.2], [52, 13], [58, 14.5]];
    for (let i = 0; i < 9; i++) {
      const f = (this.t * 0.02 + i / 9) % 1;
      const [lon, lat] = along(lane, f);
      const [x, y] = this.project(lon, lat);
      g.fillStyle = 'rgba(160,230,255,0.85)';
      g.beginPath(); g.arc(x, y, Math.max(2.5, 5 * (40 / this.view.span) ** 0.3), 0, 7); g.fill();
    }

    // Arma pulse
    const [ax, ay] = this.project(38.93, 15.33);
    const pr = ((this.t * 0.6) % 1);
    g.strokeStyle = `rgba(255,194,71,${0.7 * (1 - pr)})`; g.lineWidth = 3;
    g.beginPath(); g.arc(ax, ay, 10 + pr * 70, 0, 7); g.stroke();

    if (mood === 'crisis') {
      g.fillStyle = `rgba(255,40,30,${0.08 + 0.06 * Math.sin(this.t * 6)})`;
      g.fillRect(0, 0, W, H);
    }

    if (this.showPins()) this.drawPins(g);

    // scan line
    const sy = ((this.t * 0.12) % 1) * H;
    const grd = g.createLinearGradient(0, sy - 40, 0, sy);
    grd.addColorStop(0, 'rgba(120,220,255,0)'); grd.addColorStop(1, 'rgba(120,220,255,0.10)');
    g.fillStyle = grd; g.fillRect(0, sy - 40, W, 40);
  }

  drawPins(g) {
    const ICON = { capital: '★', port: '⚓', corrupt: '$', military: '▲', secret: '☢' };
    const COLOR = { capital: '#fff1c4', port: '#9fe3ff', corrupt: '#ffc247', military: '#c9d4dc', secret: '#ff5a3c' };
    g.textAlign = 'left'; g.textBaseline = 'middle';
    for (const p of PLACES) {
      const [x, y] = this.project(p.lon, p.lat);
      const hov = this.hoverPlace === p;
      const r = hov ? 22 : 17;
      g.fillStyle = 'rgba(4,10,14,0.85)';
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.strokeStyle = COLOR[p.kind]; g.lineWidth = 3;
      if (p.kind === 'secret') g.setLineDash([6, 5]);
      g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.setLineDash([]);
      g.fillStyle = COLOR[p.kind]; g.font = `700 ${r}px Archivo, Inter, sans-serif`; g.textAlign = 'center';
      g.fillText(ICON[p.kind], x, y + 1);
      g.textAlign = 'left'; g.font = `700 ${hov ? 26 : 22}px Archivo, Inter, sans-serif`;
      g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 8;
      g.fillStyle = '#eef6fa'; g.fillText(p.name, x + r + 8, y);
      if (p.kind === 'secret') { g.font = '600 16px Inter, sans-serif'; g.fillStyle = '#ff8a70'; g.fillText('HIDDEN · ONLY VISIBLE HERE', x + r + 8, y + 22); }
      g.shadowBlur = 0;
    }
  }
}

// ── geometry helpers ──
function bbox(polys) {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const poly of polys) for (const [x, y] of poly[0]) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
  return b;
}
function centroid(polys) {
  // centroid of the largest outer ring
  let best = null, bestA = -1;
  for (const poly of polys) {
    const r = poly[0]; let a = 0, cx = 0, cy = 0;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const f = r[j][0] * r[i][1] - r[i][0] * r[j][1];
      a += f; cx += (r[j][0] + r[i][0]) * f; cy += (r[j][1] + r[i][1]) * f;
    }
    if (Math.abs(a) > bestA) { bestA = Math.abs(a); best = a ? [cx / (3 * a), cy / (3 * a)] : r[0]; }
  }
  return best;
}
function inPoly(x, y, poly) {
  let inside = false;
  for (const ring of poly) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}
function along(pts, f) {
  const segs = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); total += d; }
  let k = f * total;
  for (let i = 0; i < segs.length; i++) {
    if (k <= segs[i]) { const t = k / segs[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; }
    k -= segs[i];
  }
  return pts[pts.length - 1];
}
