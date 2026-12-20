// The build-up visual: an ink-drawn skyline that grows as points come in.
// Every 100 points raises a new building; points toward the next one light its windows.
// Nothing ever gets removed.

export const PER_BUILDING = 100;

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function buildingSpec(i) {
  const r = rng(i * 7919 + 17);
  const tier = Math.min(1, i / 40);                 // later buildings get taller
  return {
    w: 26 + Math.floor(r() * 22),
    h: 40 + Math.floor(r() * 50) + Math.floor(tier * 70 * r()),
    roof: ['flat', 'step', 'spire', 'dome', 'flat'][Math.floor(r() * 5)],
    cols: 2 + Math.floor(r() * 3),
    tone: r(),
  };
}

export class Skyline {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.points = 0;
    this.shown = 0;     // animated point value
    this.rise = 1;      // 0..1 newest building rise animation
    this.lastCount = -1;
    this.raf = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.c.getBoundingClientRect();
    this.W = rect.width; this.H = rect.height;
    this.c.width = Math.round(rect.width * dpr); this.c.height = Math.round(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  set(points, { animate = true } = {}) {
    this.points = points;
    if (!animate) { this.shown = points; this.lastCount = Math.floor(points / PER_BUILDING); this.draw(); return; }
    if (!this.raf) this.loop();
  }

  // returns true when a new building appears (for the level-up sound)
  onBuilding(fn) { this.buildingCb = fn; }

  loop() {
    const step = () => {
      const diff = this.points - this.shown;
      this.shown += Math.sign(diff) * Math.max(0.5, Math.abs(diff) * 0.08);
      if (Math.abs(this.points - this.shown) < 0.5) this.shown = this.points;
      const count = Math.floor(this.shown / PER_BUILDING);
      if (this.lastCount >= 0 && count > this.lastCount) { this.rise = 0; this.buildingCb?.(count); }
      this.lastCount = count;
      if (this.rise < 1) this.rise = Math.min(1, this.rise + 0.025);
      this.draw();
      if (this.shown !== this.points || this.rise < 1) this.raf = requestAnimationFrame(step);
      else this.raf = null;
    };
    this.raf = requestAnimationFrame(step);
  }

  draw() {
    const { ctx, W, H } = this;
    if (!W) return;
    ctx.clearRect(0, 0, W, H);
    const ground = H - 14;
    const count = Math.floor(this.shown / PER_BUILDING);
    const partial = (this.shown % PER_BUILDING) / PER_BUILDING;
    const ink = '#1f2a3a', paper = '#f3e8cf', red = '#9b2c2c', brass = '#b8892f';

    // sun / moon that drifts with progress
    ctx.fillStyle = 'rgba(184,137,47,0.18)';
    ctx.beginPath(); ctx.arc(W * 0.82, H * 0.3, 18 + Math.min(10, count), 0, Math.PI * 2); ctx.fill();

    // lay out buildings right-to-left so the newest is on the right edge, wrapping into back rows
    const specs = [];
    for (let i = 0; i <= count; i++) specs.push({ ...buildingSpec(i), i });
    let x = 10, row = 0;
    const placed = [];
    for (const s of specs) {
      if (x + s.w > W - 10) { row++; x = 10 + row * 13; }
      placed.push({ ...s, x, row });
      x += s.w + 4;
    }
    placed.sort((a, b) => b.row - a.row); // back rows first

    for (const b of placed) {
      const isNext = b.i === count;               // under construction
      const isNewest = b.i === count - 1;
      const scale = isNewest ? easeOutBack(this.rise) : 1;
      const backShrink = 1 - b.row * 0.12;
      const h = b.h * backShrink * scale * (isNext ? 1 : 1);
      const y = ground - b.row * 6 - h;
      const alpha = 1 - b.row * 0.22;
      ctx.globalAlpha = Math.max(0.25, alpha);

      if (isNext) {
        // scaffold outline of the building being built, filling up with partial progress
        ctx.setLineDash([3, 3]); ctx.strokeStyle = ink; ctx.lineWidth = 1;
        ctx.strokeRect(b.x + 0.5, ground - b.h + 0.5, b.w, b.h);
        ctx.setLineDash([]);
        const fh = b.h * partial;
        ctx.fillStyle = 'rgba(31,42,58,0.18)';
        ctx.fillRect(b.x, ground - fh, b.w, fh);
        // crane
        ctx.strokeStyle = brass; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(b.x + b.w + 6, ground); ctx.lineTo(b.x + b.w + 6, ground - b.h - 16);
        ctx.lineTo(b.x - 6, ground - b.h - 16); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(b.x + b.w / 2, ground - b.h - 16); ctx.lineTo(b.x + b.w / 2, ground - fh - 4); ctx.stroke();
        continue;
      }

      ctx.fillStyle = b.tone > 0.7 ? '#2c3a4f' : ink;
      ctx.fillRect(b.x, y, b.w, h);
      roof(ctx, b, y, ink, red);
      // windows (lit)
      const ww = 4, wh = 5, gapX = (b.w - b.cols * ww) / (b.cols + 1);
      for (let wy = y + 8; wy < ground - 8; wy += 10) {
        for (let c = 0; c < b.cols; c++) {
          const lit = ((b.i * 31 + c * 7 + Math.floor(wy)) % 5) !== 0;
          ctx.fillStyle = lit ? 'rgba(232,196,110,0.9)' : 'rgba(243,232,207,0.15)';
          ctx.fillRect(b.x + gapX + c * (ww + gapX), wy, ww, wh);
        }
      }
    }
    ctx.globalAlpha = 1;
    // ground line
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, ground + 0.5); ctx.lineTo(W, ground + 0.5); ctx.stroke();
    ctx.fillStyle = paper;
  }
}

function roof(ctx, b, y, ink, red) {
  ctx.fillStyle = ink;
  if (b.roof === 'step') ctx.fillRect(b.x + b.w * 0.2, y - 6, b.w * 0.6, 6);
  if (b.roof === 'spire') {
    ctx.beginPath(); ctx.moveTo(b.x + b.w / 2 - 3, y); ctx.lineTo(b.x + b.w / 2, y - 16); ctx.lineTo(b.x + b.w / 2 + 3, y); ctx.fill();
    ctx.fillStyle = red; ctx.fillRect(b.x + b.w / 2 - 1, y - 18, 2, 2);
  }
  if (b.roof === 'dome') { ctx.beginPath(); ctx.arc(b.x + b.w / 2, y, b.w * 0.3, Math.PI, 0); ctx.fill(); }
}

function easeOutBack(t) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
