// The ratio model. Pure functions, no DOM, so it runs in Node tests too.
//
// For any opportunity and any skill profile we estimate:
//   success  — chance it goes well (you get in / you hold your own / it pays off)
//   effort   — real hours it costs YOU, inflated when it is socially draining and
//              your communication score is low
//   ret      — how much it moves you toward a chosen career path (0-10)
//   ratio    — one 0-100 score combining the three
// Then we simulate weeks of prep to find when the ratio becomes "good".
//
// The constants below are judgment calls, not research. They are all in one
// place so they are easy to tune once real data and outcomes come in.

import { academicsFromGpa } from './data/profile.js';

export const DIMS = ['communication', 'interview', 'finance', 'technical', 'building', 'experience', 'network', 'academics'];

export const TUNING = {
  sigmoidScale: 11,      // skill points of gap that move success by ~one "step"
  successCap: 0.95,
  successFloor: 0.02,
  stressWeight: 1.6,     // how much social stress inflates effort when comm is low
  gapHoursPerPoint: 0.35,// extra prep hours per point of skill gap (cramming cost)
  effortScale: 80,       // effort (h) scale for diminishing the ratio; big efforts hurt, but sub-linearly
  effortPower: 0.8,
  // skill points gained per focused prep hour, before diminishing returns
  rates: { communication: 0.45, interview: 0.5, finance: 0.7, technical: 0.6, building: 0.4, experience: 0.35, network: 0.5, academics: 0.12 },
  bands: [
    { min: 35, key: 'great', label: 'Great ratio' },
    { min: 20, key: 'good', label: 'Good ratio' },
    { min: 10, key: 'meh', label: 'Meh for now' },
    { min: 0, key: 'bad', label: 'Not yet' },
  ],
  goodThreshold: 20,
};

const sigmoid = (x) => 1 / (1 + Math.exp(-x));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function skillsOf(profile) {
  const { academicsBonus = 0, ...rest } = profile.skills;
  // academics = GPA-based score plus progress from academic tasks (GPA repair)
  return { ...rest, academics: clamp(academicsFromGpa(profile.gpa) + academicsBonus, 0, 100) };
}

export function requirements(opp) {
  const req = { ...(opp.req || {}) };
  if (opp.gpaMin) req.academics = Math.max(req.academics || 0, academicsFromGpa(opp.gpaMin));
  return req;
}

export function successRate(skills, opp) {
  const req = requirements(opp);
  let p = TUNING.successCap;
  for (const [dim, need] of Object.entries(req)) {
    if (!need) continue;
    p *= sigmoid(((skills[dim] ?? 0) - need) / TUNING.sigmoidScale + 2); // meeting the bar exactly ≈ 88% for that dimension
  }
  // research says this play rarely pays off even when done well (e.g. founder replies): cap it
  if (opp.pCap) p = Math.min(p, opp.pCap);
  // hard GPA floors (published minimums) are a wall, not a slope
  if (opp.hardGpa && (skills.academics ?? 0) < academicsFromGpa(opp.hardGpa)) p *= 0.05;
  return clamp(p, TUNING.successFloor * 0.5, TUNING.successCap);
}

export function effortHours(skills, opp, pathId) {
  const base = (opp.hours || 0) + (opp.weekly || 0) * 4; // first month of commitment
  const comm = skills.communication ?? 0;
  const socialDrag = 1 + ((opp.stress || 0) / 10) * (Math.max(0, 60 - comm) / 60) * TUNING.stressWeight * (pathId === 'finesse' ? 2.5 : 1);
  let gap = 0;
  for (const [dim, need] of Object.entries(requirements(opp))) gap += Math.max(0, need - (skills[dim] ?? 0));
  return base * socialDrag + gap * TUNING.gapHoursPerPoint;
}

export function returnFor(opp, pathId) {
  return (pathId && opp.fit && opp.fit[pathId] != null) ? opp.fit[pathId] : opp.value;
}

export function band(ratio) {
  return TUNING.bands.find((b) => ratio >= b.min);
}

export function evaluate(skills, opp, pathId) {
  const success = successRate(skills, opp);
  const effort = effortHours(skills, opp, pathId);
  const ret = returnFor(opp, pathId);
  const effortFactor = 1 / Math.pow(1 + effort / TUNING.effortScale, TUNING.effortPower);
  const ratio = 100 * (ret / 10) * success * effortFactor;
  return { success, effort, ret, ratio: clamp(ratio, 0, 100), band: band(ratio) };
}

// One week of focused prep toward an opportunity's requirements.
// Hours go to the dimensions with gaps, in proportion to the gap.
export function prepWeek(skills, opp, hours) {
  const req = requirements(opp);
  const gaps = Object.entries(req).map(([d, need]) => [d, Math.max(0, need + 20 - (skills[d] ?? 0))]).filter(([, g]) => g > 0);
  const total = gaps.reduce((s, [, g]) => s + g, 0);
  const next = { ...skills };
  if (!total) return next;
  for (const [dim, g] of gaps) {
    const h = hours * (g / total);
    const s = next[dim] ?? 0;
    next[dim] = clamp(s + h * TUNING.rates[dim] * (1 - s / 110), 0, 100);
  }
  return next;
}

// Simulate weekly prep until the ratio is good. Returns { weeks, curve }.
// weeks = 0 means it is already good; null means not within maxWeeks.
export function weeksToGood(skills, opp, pathId, hoursPerWeek = 8, maxWeeks = 104) {
  let s = { ...skills };
  const curve = [];
  let weeks = null;
  for (let w = 0; w <= maxWeeks; w++) {
    const e = evaluate(s, opp, pathId);
    curve.push({ week: w, ratio: e.ratio, success: e.success, effort: e.effort });
    if (weeks === null && e.ratio >= TUNING.goodThreshold) { weeks = w; if (w > 0) break; }
    if (weeks === 0) break;
    s = prepWeek(s, opp, hoursPerWeek);
  }
  // if the ratio is capped by low return or high fixed effort it may never be "good"
  return { weeks, curve, finalSkills: s };
}

// ---------- Career paths ----------

export function readiness(skills, target) {
  const dims = Object.entries(target).filter(([, t]) => t > 0);
  if (!dims.length) return 1;
  const sum = dims.reduce((acc, [d, t]) => acc + Math.min(1, (skills[d] ?? 0) / t), 0);
  return sum / dims.length;
}

export function distanceLabel(r) {
  if (r >= 0.9) return 'Ready';
  if (r >= 0.75) return 'Close';
  if (r >= 0.55) return 'Reachable';
  if (r >= 0.4) return 'Far';
  return 'Way off';
}

// Skills you would have at week `w` if you followed these tasks (gains spread over each task's weeks).
// Tasks already marked done are assumed to be in `skills` already.
export function projectSkills(skills, tasks, w, done = {}) {
  const out = { ...skills };
  for (const t of tasks) {
    if (done[t.id]) continue;
    const frac = clamp((w - (t.start - 1)) / t.weeks, 0, 1);
    for (const [d, g] of Object.entries(t.gains || {})) out[d] = clamp((out[d] ?? 0) + g * frac, 0, 100);
  }
  return out;
}

export function planLength(tasks) {
  return tasks.reduce((m, t) => Math.max(m, t.start - 1 + t.weeks), 0);
}

// Week number at which the plan gets you to `goal` readiness, or null.
export function weeksToReady(skills, tasks, target, done = {}, goal = 0.9) {
  const len = planLength(tasks);
  for (let w = 0; w <= len; w++) {
    if (readiness(projectSkills(skills, tasks, w, done), target) >= goal) return w;
  }
  return null;
}

// Tasks implied by a (possibly edited) resume: tasks its bullets reference, supporting
// tasks no bullet owns (fairs, recruiting pushes), plus custom tasks the person added.
// Removing a bullet drops only the tasks that were there to make that bullet true.
export function tasksForResume(path, bullets, customTasks = []) {
  const ids = new Set(bullets.flatMap((b) => b.tasks || []));
  const owned = new Set(path.resume.flatMap((b) => b.tasks || []));
  return [...path.tasks.filter((t) => ids.has(t.id) || !owned.has(t.id)), ...customTasks];
}

export function weeklyHours(tasks, week) {
  return tasks.filter((t) => week >= t.start && week < t.start + t.weeks).reduce((s, t) => s + t.hpw, 0);
}
