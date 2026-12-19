// Camera form overlay: skeleton coloured by form, plus guide lines and joint angles.
import { EXERCISES, L, angle, tilt, pickSide } from '../counter.js';

export function createOverlay(canvas, video) {
  const ctx = canvas.getContext('2d');
  let mirrored = true;
  const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32]];
  const GOOD = '#3d9bff', BAD = '#ff5a3c', OK = '#eef3f5';

  // Map normalized landmarks onto the canvas the way object-fit: cover shows the video.
  function mapper() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const cw = Math.round(canvas.clientWidth * dpr), ch = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const vw = video.videoWidth || 1, vh = video.videoHeight || 1;
    const sc = Math.max(cw / vw, ch / vh), ox = (cw - vw * sc) / 2, oy = (ch - vh * sc) / 2;
    return {
      dpr,
      P: (p) => { const x = ox + p.x * vw * sc; return { x: mirrored ? cw - x : x, y: oy + p.y * vh * sc }; },
    };
  }

  function line(a, b, color, w, dash) {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.restore();
  }

  // Arc at joint b between rays b→a and b→c, plus an angle label.
  function angleMark(a, b, c, deg, color, d) {
    const a1 = Math.atan2(a.y - b.y, a.x - b.x), a2 = Math.atan2(c.y - b.y, c.x - b.x);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = 3 * d; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(b.x, b.y, 26 * d, a1, a1 + diff, diff < 0); ctx.stroke();
    ctx.restore();
    // label sits on the opposite side of the angle's opening
    const mid = a1 + diff / 2;
    label(Math.round(deg) + '°', { x: b.x - Math.cos(mid) * 46 * d, y: b.y - Math.sin(mid) * 46 * d }, color, d);
  }

  function label(text, at, color, d) {
    ctx.save();
    ctx.font = `700 ${15 * d}px Archivo, Inter, sans-serif`;
    const w = ctx.measureText(text).width + 14 * d, h = 24 * d;
    const x = Math.max(4 * d, Math.min(canvas.width - w - 4 * d, at.x - w / 2)), y = at.y - h / 2;
    ctx.fillStyle = 'rgba(7,9,11,.78)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = color; ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 7 * d, y + h / 2 + 1);
    ctx.restore();
  }

  function draw(lm, r, kind) {
    const { P, dpr: d } = mapper();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!lm) return;
    const vis = (i) => (lm[i]?.visibility ?? 1) >= 0.4;
    const aspect = (video.videoWidth || 1) / (video.videoHeight || 1);
    const side = pickSide(lm, EXERCISES[kind].parts);
    const J = (part) => P(side.pt(part));
    const raw = side.pt;

    // form state drives colours
    let bodyAngle = null, bodyOk = true;
    if (kind !== 'squat') { bodyAngle = angle(raw('shoulder'), raw('hip'), raw('ankle'), aspect); bodyOk = bodyAngle >= 160; }
    const hipBelow = raw('hip').y >= raw('knee').y - 0.02;
    const lean = 90 - tilt(raw('shoulder'), raw('hip'), aspect);
    const chestOk = lean <= 50;
    const torsoColor = kind === 'squat' ? (chestOk ? GOOD : BAD) : (bodyOk ? GOOD : BAD);

    // skeleton: dark outline under a bright line so it reads on any background
    const torsoBones = new Set(['11-23', '12-24', '23-25', '24-26', '25-27', '26-28']);
    for (const [a, b] of BONES) {
      if (!vis(a) || !vis(b)) continue;
      const pa = P(lm[a]), pb = P(lm[b]);
      line(pa, pb, 'rgba(0,0,0,.55)', 9 * d);
      line(pa, pb, torsoBones.has(`${a}-${b}`) ? torsoColor : OK, 4.5 * d);
    }
    for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
      if (!vis(i)) continue;
      const p = P(lm[i]);
      ctx.fillStyle = '#07090b'; ctx.beginPath(); ctx.arc(p.x, p.y, 7 * d, 0, 7); ctx.fill();
      ctx.fillStyle = OK; ctx.beginPath(); ctx.arc(p.x, p.y, 4.5 * d, 0, 7); ctx.fill();
    }
    if (side.vis < 0.5) return;

    const sh = J('shoulder'), hip = J('hip'), knee = J('knee'), ank = J('ankle');
    if (kind === 'pushup' || kind === 'plank') {
      // the ideal straight line from shoulder to ankle
      line(sh, ank, bodyOk ? 'rgba(61,155,255,.9)' : 'rgba(255,90,60,.95)', 3 * d, [10 * d, 8 * d]);
      if (!bodyOk) {
        // show how far the hips are off that line
        const dx = ank.x - sh.x, dy = ank.y - sh.y, t = ((hip.x - sh.x) * dx + (hip.y - sh.y) * dy) / (dx * dx + dy * dy || 1);
        const foot = { x: sh.x + dx * t, y: sh.y + dy * t };
        line(hip, foot, BAD, 4 * d);
        label(hip.y > foot.y ? 'Hips sagging' : 'Hips too high', { x: hip.x, y: Math.max(hip.y, foot.y) + 30 * d }, BAD, d);
      }
      label(`Body ${Math.round(bodyAngle)}°`, { x: (sh.x + ank.x) / 2, y: Math.min(sh.y, ank.y) - 34 * d }, bodyOk ? GOOD : BAD, d);
      if (kind === 'pushup' && vis(L.elbow[side.side]) && vis(L.wrist[side.side])) {
        const el = J('elbow'), wr = J('wrist');
        const e = angle(raw('shoulder'), raw('elbow'), raw('wrist'), aspect);
        angleMark(sh, el, wr, e, e <= 95 ? GOOD : OK, d);
      }
    } else {
      // depth target: hip crease should drop below this knee-height line
      const span = Math.abs(hip.x - ank.x) + 120 * d;
      line({ x: knee.x - span, y: knee.y }, { x: knee.x + span, y: knee.y }, hipBelow ? 'rgba(61,155,255,.95)' : 'rgba(238,243,245,.7)', 3 * d, [10 * d, 8 * d]);
      label(hipBelow ? 'Depth ✓' : 'Depth line', { x: knee.x + span - 40 * d, y: knee.y - 20 * d }, hipBelow ? GOOD : OK, d);
      const k = angle(raw('hip'), raw('knee'), raw('ankle'), aspect);
      angleMark(hip, knee, ank, k, k <= 95 || hipBelow ? GOOD : OK, d);
      // chest: vertical reference from the hip vs. the actual torso
      const up = { x: hip.x, y: hip.y - Math.hypot(sh.x - hip.x, sh.y - hip.y) };
      line(hip, up, 'rgba(238,243,245,.45)', 2.5 * d, [6 * d, 8 * d]);
      label(`Lean ${Math.round(lean)}°`, { x: sh.x, y: sh.y - 34 * d }, chestOk ? GOOD : BAD, d);
    }
  }

  return { draw, setMirrored: (m) => { mirrored = m; }, clear: () => ctx.clearRect(0, 0, canvas.width, canvas.height) };
}
