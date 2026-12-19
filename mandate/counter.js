// Rep counting + form scoring from MediaPipe pose landmarks.
// Pure logic, no DOM: works in the browser and under `node --test`.
//
// Landmarks are MediaPipe's normalized {x, y, visibility} (y grows downward).
// `aspect` = videoWidth / videoHeight, so angles are measured in real proportions.

export const L = {
  shoulder: [11, 12], elbow: [13, 14], wrist: [15, 16],
  hip: [23, 24], knee: [25, 26], ankle: [27, 28],
};

const DEG = 180 / Math.PI;

export function angle(a, b, c, aspect = 1) {
  const abx = (a.x - b.x) * aspect, aby = a.y - b.y;
  const cbx = (c.x - b.x) * aspect, cby = c.y - b.y;
  const dot = abx * cbx + aby * cby;
  const m = Math.hypot(abx, aby) * Math.hypot(cbx, cby) || 1e-9;
  return Math.acos(Math.max(-1, Math.min(1, dot / m))) * DEG;
}

// Tilt of segment a→b from horizontal, 0..90 degrees.
export function tilt(a, b, aspect = 1) {
  return Math.atan2(Math.abs(a.y - b.y), Math.abs((a.x - b.x) * aspect)) * DEG;
}

// Positive when the hip sits below the shoulder–ankle line (sag), negative when above (pike).
function hipOffset(s, h, a, aspect) {
  const dx = (a.x - s.x) * aspect, dy = a.y - s.y;
  const len = Math.hypot(dx, dy) || 1e-9;
  const cross = (dx * (h.y - s.y) - dy * (h.x - s.x) * aspect) / len;
  return dx >= 0 ? cross : -cross;
}

// Pick the body side the camera sees best.
export function pickSide(lm, parts) {
  const vis = (i) => parts.reduce((t, p) => t + (lm[L[p][i]]?.visibility ?? 0), 0) / parts.length;
  const left = vis(0), right = vis(1);
  const side = left >= right ? 0 : 1;
  const pt = (p) => lm[L[p][side]];
  return { side, vis: Math.max(left, right), pt };
}

export const EXERCISES = {
  pushup: { name: 'Push-ups', unit: 'reps', parts: ['shoulder', 'elbow', 'wrist', 'hip'], view: 'Side view, phone on the floor about 2 m away' },
  squat: { name: 'Squats', unit: 'reps', parts: ['shoulder', 'hip', 'knee', 'ankle'], view: 'Side view, whole body in frame' },
  plank: { name: 'Plank', unit: 'sec', parts: ['shoulder', 'hip', 'elbow'], view: 'Side view, phone on the floor about 2 m away' },
};

export function grade(score) {
  return score >= 85 ? 'perfect' : score >= 60 ? 'good' : 'sloppy';
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
// 1 at `good` or better, 0 at `bad` or worse, linear between.
const ramp = (v, good, bad) => clamp01((v - bad) / (good - bad));

export class Tracker {
  constructor(kind) {
    if (!EXERCISES[kind]) throw new Error('unknown exercise ' + kind);
    this.kind = kind;
    this.reps = [];          // [{score, grade, issues, ms}]
    this.phase = 'up';       // up | down
    this.cur = null;         // stats of the rep in progress
    this.sm = {};            // smoothed angles
    this.plankGood = 0;      // seconds held with good form
    this.plankTotal = 0;
    this.plankBroken = 0;    // seconds in bad form since last good
    this.lastT = null;
    this.lostSince = null;
  }

  smooth(key, v, a = 0.5) {
    this.sm[key] = this.sm[key] == null ? v : this.sm[key] + a * (v - this.sm[key]);
    return this.sm[key];
  }

  // Returns {status, cue, live, rep?} where rep is set on the frame a rep completes.
  update(lm, t, aspect = 1) {
    const dt = this.lastT == null ? 0 : Math.max(0, Math.min(0.25, (t - this.lastT) / 1000));
    this.lastT = t;
    const ex = EXERCISES[this.kind];
    if (!lm) return this.lost(t, 'Step into the frame');
    const s = pickSide(lm, ex.parts);
    if (s.vis < 0.35) return this.lost(t, 'Show your whole body · ' + ex.view.split(',')[0]);
    this.lostSince = null;
    // Feet are often hidden or low-confidence on the floor: fall back to the knee.
    const pt = (part) => {
      if (part !== 'ankle') return s.pt(part);
      const a = s.pt('ankle');
      return (a?.visibility ?? 0) >= 0.3 ? a : s.pt('knee');
    };
    return this[this.kind](pt, t, dt, aspect);
  }

  lost(t, cue) {
    this.lostSince ??= t;
    return { status: 'lost', cue, live: null };
  }

  pushup(p, t, dt, aspect) {
    const elbow = this.smooth('elbow', angle(p('shoulder'), p('elbow'), p('wrist'), aspect));
    const line = this.smooth('line', angle(p('shoulder'), p('hip'), p('ankle'), aspect));
    const off = hipOffset(p('shoulder'), p('hip'), p('ankle'), aspect);
    const flat = tilt(p('shoulder'), p('hip'), aspect) < 50;
    const live = { elbow, line, flat, sag: line < 160 ? (off > 0 ? 'sag' : 'pike') : null };

    if (!flat && this.phase === 'up') {
      this.cur = null;
      return { status: 'setup', cue: 'Get into push-up position', live };
    }
    // The "top" of a rep adapts to how straight your arms look from this camera angle.
    this.top = this.top == null ? Math.max(140, elbow) : Math.min(178, Math.max(elbow, this.top - 0.15));
    let rep = null;
    if (this.phase === 'up' && elbow < Math.min(130, this.top - 25)) {
      this.phase = 'down';
      this.cur = { t0: t, minElbow: elbow, minLine: line, sag: live.sag };
    } else if (this.phase === 'down') {
      const c = this.cur;
      c.minElbow = Math.min(c.minElbow, elbow);
      if (line < c.minLine) { c.minLine = line; c.sag = live.sag; }
      if (elbow >= Math.min(150, this.top - 15) && elbow - c.minElbow > 30) {
        this.phase = 'up';
        rep = this.finishPushup(c, t);
      }
    }
    return { status: 'active', cue: rep ? rep.cue : this.pushupCue(live), live, rep };
  }

  pushupCue(live) {
    if (live.sag === 'sag') return 'Squeeze glutes, hips up';
    if (live.sag === 'pike') return 'Lower your hips';
    if (this.phase === 'down') return this.cur.minElbow > 100 ? 'Lower…' : 'Push!';
    return 'Down';
  }

  finishPushup(c, t) {
    const ms = t - c.t0;
    const depth = ramp(-c.minElbow, -90, -125);     // 90° or deeper = full credit
    const body = ramp(c.minLine, 165, 140);         // straight line from shoulder to ankle
    const tempo = ramp(ms, 900, 350);               // controlled, not bounced
    const issues = [];
    if (depth < 0.8) issues.push('Go lower');
    if (body < 0.8) issues.push(c.sag === 'pike' ? 'Hips too high' : 'Hips sagging');
    if (tempo < 0.6) issues.push('Slow down');
    return this.push(Math.round(55 * depth + 30 * body + 15 * tempo), issues, ms);
  }

  squat(p, t, dt, aspect) {
    const knee = this.smooth('knee', angle(p('hip'), p('knee'), p('ankle'), aspect));
    const torso = this.smooth('torso', 90 - tilt(p('shoulder'), p('hip'), aspect)); // lean from vertical
    const hipBelow = p('hip').y >= p('knee').y - 0.02;
    const upright = tilt(p('shoulder'), p('ankle'), aspect) > 55;
    const live = { knee, torso, upright };

    if (!upright && this.phase === 'up') {
      this.cur = null;
      return { status: 'setup', cue: 'Stand tall, side to the camera', live };
    }
    let rep = null;
    if (this.phase === 'up' && knee < 140) {
      this.phase = 'down';
      this.cur = { t0: t, minKnee: knee, maxTorso: torso, hipBelow };
    } else if (this.phase === 'down') {
      const c = this.cur;
      c.minKnee = Math.min(c.minKnee, knee);
      c.maxTorso = Math.max(c.maxTorso, torso);
      c.hipBelow ||= hipBelow;
      if (knee > 160) {
        this.phase = 'up';
        rep = this.finishSquat(c, t);
      }
    }
    let cue = 'Sit back and down';
    if (this.phase === 'down') cue = torso > 50 ? 'Chest up' : this.cur.minKnee > 100 && !this.cur.hipBelow ? 'Deeper…' : 'Drive up!';
    return { status: 'active', cue: rep ? rep.cue : cue, live, rep };
  }

  finishSquat(c, t) {
    const ms = t - c.t0;
    const depth = c.hipBelow ? 1 : ramp(-c.minKnee, -95, -135);
    const chest = ramp(-c.maxTorso, -45, -65);
    const tempo = ramp(ms, 1000, 400);
    const issues = [];
    if (depth < 0.8) issues.push('Go deeper');
    if (chest < 0.8) issues.push('Keep chest up');
    if (tempo < 0.6) issues.push('Slow down');
    return this.push(Math.round(55 * depth + 30 * chest + 15 * tempo), issues, ms);
  }

  plank(p, t, dt, aspect) {
    const line = this.smooth('line', angle(p('shoulder'), p('hip'), p('ankle'), aspect), 0.3);
    const off = hipOffset(p('shoulder'), p('hip'), p('ankle'), aspect);
    const flat = tilt(p('shoulder'), p('hip'), aspect) < 45;
    const good = flat && line >= 160;
    const sag = line < 160 ? (off > 0 ? 'sag' : 'pike') : null;
    const live = { line, flat, good, sag };
    if (!flat) return { status: 'setup', cue: 'Get into plank position', live };

    this.plankTotal += dt;
    let rep = null;
    if (good) {
      const before = Math.floor(this.plankGood);
      this.plankGood += dt;
      this.plankBroken = 0;
      // every 5 clean seconds counts as one rep for the reward system
      if (Math.floor(this.plankGood / 5) > Math.floor(before / 5)) rep = this.push(95, [], 5000);
    } else {
      this.plankBroken += dt;
    }
    const cue = sag === 'sag' ? 'Hips up, brace your core' : sag === 'pike' ? 'Lower your hips' : 'Hold it';
    return { status: good ? 'active' : 'broken', cue: rep ? 'Clean 5 seconds' : cue, live, rep };
  }

  push(score, issues, ms) {
    const rep = { score, grade: grade(score), issues, ms };
    rep.cue = issues[0] ?? (rep.grade === 'perfect' ? 'Perfect' : 'Good');
    this.reps.push(rep);
    return rep;
  }

  get count() {
    return this.kind === 'plank' ? Math.floor(this.plankGood) : this.reps.length;
  }

  summary() {
    const n = this.reps.length;
    const avg = n ? Math.round(this.reps.reduce((t, r) => t + r.score, 0) / n) : 0;
    const by = (g) => this.reps.filter((r) => r.grade === g).length;
    return {
      kind: this.kind, count: this.count, reps: n, avg,
      perfect: by('perfect'), good: by('good'), sloppy: by('sloppy'),
      held: this.kind === 'plank' ? Math.round(this.plankGood) : null,
      total: this.kind === 'plank' ? Math.round(this.plankTotal) : null,
    };
  }
}

// ── The game hook: the enrichment race ─────────────────────────────
// Every rep feeds your nation's centrifuges. Clean form enriches;
// sloppy reps get skimmed by corrupt officials before they arrive.
export function repYield(rep) {
  const base = rep.score / 100;
  if (rep.grade === 'perfect') return { kept: base * 1.25, skimmed: 0 };
  if (rep.grade === 'good') return { kept: base, skimmed: 0 };
  return { kept: base * 0.6, skimmed: base * 0.4 };
}

// Enrichment percentage from lifetime fuel: fast early, slower as you near weapons grade.
export function enrichment(fuel) {
  return 90 * (1 - Math.exp(-fuel / 350));
}

export const STAGES = [
  { at: 0, name: 'Natural uranium' },
  { at: 3, name: 'Reactor grade' },
  { at: 20, name: 'Highly enriched' },
  { at: 60, name: 'Near weapons grade' },
  { at: 89.5, name: 'Weapons grade' },
];

export function stageOf(pct) {
  let s = STAGES[0];
  for (const x of STAGES) if (pct >= x.at) s = x;
  return s;
}
