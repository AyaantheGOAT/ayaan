import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Tracker, angle, enrichment, repYield, stageOf } from '../mandate/counter.js';

// Build a 33-landmark array with only the joints we use (left side visible).
function pose(j) {
  const lm = Array.from({ length: 33 }, () => ({ x: 0, y: 0, visibility: 0 }));
  const set = (i, p) => (lm[i] = { ...p, visibility: 0.95 });
  set(11, j.shoulder); set(13, j.elbow); set(15, j.wrist);
  set(23, j.hip); set(25, j.knee); set(27, j.ankle);
  return lm;
}

const rad = (d) => (d * Math.PI) / 180;

// Side-view push-up: wrist fixed on the floor, elbow angle θ, hip offset `sag` (+ = lower).
function pushupPose(theta, sag = 0) {
  const l = 0.12;
  const wrist = { x: 0.3, y: 0.75 };
  const d = 2 * l * Math.sin(rad(theta) / 2);
  const shoulder = { x: 0.3, y: 0.75 - d };
  const elbow = { x: 0.3 + l * Math.cos(rad(theta) / 2), y: 0.75 - d / 2 };
  const ankle = { x: 0.9, y: 0.74 };
  const hip = { x: 0.6, y: (shoulder.y + ankle.y) / 2 + sag };
  const knee = { x: 0.75, y: (hip.y + ankle.y) / 2 };
  return pose({ shoulder, elbow, wrist, hip, knee, ankle });
}

// Side-view squat: knee angle θ, torso lean from vertical.
function squatPose(theta, lean = 20) {
  const l = 0.2;
  const ankle = { x: 0.5, y: 0.92 };
  const knee = { x: 0.5 + l * Math.sin(rad(15)), y: 0.92 - l * Math.cos(rad(15)) };
  // shank direction knee→ankle, rotate by θ to get knee→hip
  const sx = ankle.x - knee.x, sy = ankle.y - knee.y;
  const a = rad(theta);
  const hx = sx * Math.cos(a) - sy * Math.sin(a), hy = sx * Math.sin(a) + sy * Math.cos(a);
  const hip = { x: knee.x + hx, y: knee.y + hy };
  const shoulder = { x: hip.x + 0.3 * Math.sin(rad(lean)), y: hip.y - 0.3 * Math.cos(rad(lean)) };
  return pose({ shoulder, elbow: shoulder, wrist: shoulder, hip, knee, ankle });
}

let clock = 0;
function run(tr, frames, fps = 30) {
  let t = clock, last;
  const out = [];
  for (const lm of frames) { last = tr.update(lm, (t += 1000 / fps)); if (last.rep) out.push(last.rep); }
  clock = t;
  return out;
}

const sweep = (from, to, n) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1));

test('angle helper', () => {
  assert.equal(Math.round(angle({ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 })), 90);
});

test('pose generators produce the intended angles', () => {
  const lm = pushupPose(90);
  assert.ok(Math.abs(angle(lm[11], lm[13], lm[15]) - 90) < 1);
  const sq = squatPose(90);
  assert.ok(Math.abs(angle(sq[23], sq[25], sq[27]) - 90) < 1);
});

test('clean push-ups count and score perfect', () => {
  const tr = new Tracker('pushup');
  const one = [...sweep(170, 80, 20), ...sweep(80, 170, 20)].map((a) => pushupPose(a));
  const reps = run(tr, [...one, ...one, ...one]);
  assert.equal(reps.length, 3);
  assert.ok(reps.every((r) => r.grade === 'perfect'), JSON.stringify(reps));
});

test('half push-ups count but are flagged', () => {
  const tr = new Tracker('pushup');
  const reps = run(tr, [...sweep(170, 115, 15), ...sweep(115, 170, 15)].map((a) => pushupPose(a)));
  assert.equal(reps.length, 1);
  assert.ok(reps[0].issues.includes('Go lower'));
  assert.notEqual(reps[0].grade, 'perfect');
});

test('sagging hips are caught', () => {
  const tr = new Tracker('pushup');
  const reps = run(tr, [...sweep(170, 80, 20), ...sweep(80, 170, 20)].map((a) => pushupPose(a, 0.09)));
  assert.equal(reps.length, 1);
  assert.ok(reps[0].issues.includes('Hips sagging'), JSON.stringify(reps[0]));
});

test('shallow wiggles do not count', () => {
  const tr = new Tracker('pushup');
  const reps = run(tr, [...sweep(170, 135, 15), ...sweep(135, 170, 15)].map((a) => pushupPose(a)));
  assert.equal(reps.length, 0);
});

test('standing does not count push-ups', () => {
  const tr = new Tracker('pushup');
  const standing = squatPose(175);
  const r = tr.update(standing, 0);
  assert.equal(r.status, 'setup');
});

test('deep squats count, shallow ones flagged', () => {
  const tr = new Tracker('squat');
  const deep = [...sweep(175, 80, 25), ...sweep(80, 175, 25)].map((a) => squatPose(a));
  const shallow = [...sweep(175, 125, 20), ...sweep(125, 175, 20)].map((a) => squatPose(a));
  const reps = run(tr, [...deep, ...shallow]);
  assert.equal(reps.length, 2);
  assert.equal(reps[0].grade, 'perfect');
  assert.ok(reps[1].issues.includes('Go deeper'));
});

test('plank only counts clean seconds', () => {
  const tr = new Tracker('plank');
  run(tr, Array.from({ length: 300 }, () => pushupPose(170)));          // 10 s clean
  run(tr, Array.from({ length: 150 }, () => pushupPose(170, 0.12)));    // 5 s sagging
  assert.ok(tr.count >= 9 && tr.count <= 10, String(tr.count)); // sagging time not counted
  assert.equal(tr.reps.length, Math.floor(tr.plankGood / 5));
});

test('lost body is reported', () => {
  const tr = new Tracker('pushup');
  assert.equal(tr.update(null, 0).status, 'lost');
});

test('enrichment rewards clean reps', () => {
  assert.ok(repYield({ score: 95, grade: 'perfect' }).kept > repYield({ score: 70, grade: 'good' }).kept);
  assert.ok(repYield({ score: 40, grade: 'sloppy' }).skimmed > 0);
  assert.equal(enrichment(0), 0);
  assert.ok(enrichment(1e6) > 89.9 && enrichment(1e6) <= 90);
  assert.equal(stageOf(25).name, 'Highly enriched');
});

test('push-ups still count when the ankles are hidden', () => {
  const tr = new Tracker('pushup');
  const hide = (lm) => { lm[27] = { ...lm[27], visibility: 0.05 }; return lm; };
  const one = [...sweep(170, 80, 20), ...sweep(80, 170, 20)].map((a) => hide(pushupPose(a)));
  assert.equal(run(tr, [...one, ...one]).length, 2);
});

test('push-ups count when the camera angle makes arms look bent at the top', () => {
  const tr = new Tracker('pushup');
  const one = [...sweep(142, 85, 20), ...sweep(85, 142, 20)].map((a) => pushupPose(a));
  const reps = run(tr, [...one, ...one, ...one]);
  assert.equal(reps.length, 3);
});
