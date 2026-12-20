// App state, saved in localStorage. Points only ever go up.
import { defaultProfile, MOVES, BENCHMARKS } from './data/profile.js';
import { skillsOf } from './model.js';
import { startingResume, applyOps, SUGGESTIONS, NEEDS_BACKING } from './resume.js';
import { SPRINTS, sprintById, sprintPoints, stepPoints } from './data/sprints.js';
import { paths } from './data/paths.js';
import { tasksForResume } from './model.js';

const KEY = 'cp.state.v2';
export const POINTS = { session: 10, taskDone: 60, adopt: 120, oppDone: 40, import: 25, briefing: 5, dayClear: 25, skillLine: 30, achievement: 20 };
export const LINES = [['rutgers', 'typical Rutgers student'], ['recruiter', 'typical recruiting candidate'], ['offer', 'offer-holder level']];

// Achievements: earned once, never lost. test(state) decides.
export const ACHIEVEMENTS = [
  { id: 'first-check', name: 'First mark', desc: 'Checked off your first session', test: (s) => Object.keys(s.awarded || {}).length >= 1 },
  { id: 'plan', name: 'Bought in', desc: 'Adopted a target resume', test: (s) => !!s.adopted },
  { id: 'truth', name: 'Every line backed', desc: 'Made every line on your resume something you can defend', test: (s) => !!s.moves['resume-truth'] },
  { id: 'first-real', name: 'Made it real', desc: 'Turned a possible line into a real one', test: (s) => Object.keys(s.materialized || {}).length >= 1 },
  { id: 'zerg', name: 'Zerg rush', desc: '3 possible lines made real', test: (s) => Object.keys(s.materialized || {}).length >= 3 },
  { id: 'claude-10', name: 'Swarm operator', desc: '10 Claude Code steps done', test: (s) => SPRINTS.flatMap((x) => x.steps).filter((x) => x.who === 'claude' && s.sprintSteps?.[x.id]).length >= 10 },
  { id: 'ten', name: 'Ten down', desc: '10 sessions done', test: (s) => Object.keys(s.awarded || {}).length >= 10 },
  { id: 'three-days', name: 'Three separate days', desc: 'Did something on 3 different days (any 3, no streak needed)', test: (s) => new Set(s.log.map((l) => l.at.slice(0, 10))).size >= 3 },
  { id: 'first-task', name: 'Finisher', desc: 'Finished a whole plan task', test: (s) => Object.keys(s.done).length >= 1 },
  { id: 'five-tasks', name: 'Five finished', desc: 'Finished 5 plan tasks', test: (s) => Object.keys(s.done).length >= 5 },
  { id: 'libor', name: 'In the room', desc: 'Went to a LIBOR meeting', test: (s) => !!s.oppsDone['libor-general'] },
  { id: 'day-clear', name: 'Clean sweep', desc: 'Cleared every session in a day', test: (s) => (s.daysCleared || []).length >= 1 },
  { id: 'social-50', name: 'Holds a room', desc: 'Social reached the typical recruiting candidate', test: (s) => skillsOf(s.profile).communication >= 50 },
  { id: 'interview-50', name: 'Interview ready-ish', desc: 'Interview reached the typical recruiting candidate', test: (s) => skillsOf(s.profile).interview >= 50 },
  { id: 'excel-30', name: 'Keyboard only', desc: 'Excel reached lookups, pivots and shortcuts', test: (s) => skillsOf(s.profile).technical >= 30 },
  { id: 'moves-3', name: 'Three moves', desc: 'Made 3 of the profile moves', test: (s) => Object.keys(s.moves).length >= 3 },
  { id: 'pts-500', name: 'Five hundred', desc: '500 points in the ledger', test: (s) => s.points >= 500 },
  { id: 'pts-2000', name: 'Two thousand', desc: '2,000 points in the ledger', test: (s) => s.points >= 2000 },
];

function fresh() {
  return {
    profile: defaultProfile(),
    adopted: null,    // { pathId, adoptedAt: ISO date, bullets: [...], customTasks: [...] }
    done: {},         // taskId -> ISO date completed
    sessions: {},     // `${taskId}|${YYYY-MM-DD}` -> true
    oppsDone: {},     // opportunity id -> ISO date
    points: 0,
    log: [],          // { at, pts, what }
    seenBriefing: null,
    moves: {},        // move id -> ISO date
    achievements: {}, // id -> ISO date
    daysCleared: [],  // YYYY-MM-DD
    combo: { day: null, n: 0 },
    savedAt: 0,
    resume: startingResume(),
    resumeDone: {},    // suggestion id -> date
    resumeSkipped: {},
    schoolOverrides: {}, // `${course}|${item}` -> verdict
    sprintSteps: {},   // step id -> date done
    sprintPaid: {},    // step id -> true (points paid once)
    materialized: {},  // sprint id -> date the line went on the resume
    verified: {},      // resume item/bullet id -> date it became backed
  };
}

// 2026-12-20: AI score was set far too high (70). He uses Claude Code like most students: rescale once.
function migrate(s) {
  if (!s.aiRescaled) { if (s.profile?.building >= 60) s.profile.building = 25; s.aiRescaled = true; }
  return s;
}

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return migrate({ ...fresh(), ...JSON.parse(raw) });
  } catch { /* corrupted or unavailable storage: start fresh */ }
  return fresh();
}

let remoteSave = null; // set by sync.js
function save() {
  state.savedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  remoteSave?.(state);
  listeners.forEach((fn) => fn(state));
}

// Events the UI turns into fanfare: { type: 'combo'|'line'|'achievement'|'gain', ... }
let events = [];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function applyGains(gains) {
  const before = skillsOf(state.profile);
  const skills = { ...state.profile.skills };
  for (const [d, g] of Object.entries(gains || {})) {
    if (d === 'academics') skills.academicsBonus = (skills.academicsBonus || 0) + g;
    else skills[d] = Math.min(100, (skills[d] ?? 0) + g);
  }
  state.profile = { ...state.profile, skills };
  const after = skillsOf(state.profile);
  let bonus = 0;
  for (const [d, g] of Object.entries(gains || {})) {
    if (!g) continue;
    events.push({ type: 'gain', dim: d, amount: g });
    const b = BENCHMARKS[d];
    if (!b) continue;
    for (const [key, label] of LINES) {
      if (before[d] < b[key] && after[d] >= b[key]) { events.push({ type: 'line', dim: d, label }); bonus += POINTS.skillLine; }
    }
  }
  return bonus;
}

export const store = {
  get: () => state,
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  // Every action on the same day builds a combo: 2nd +2, 3rd +4 ... up to +10. Never a penalty.
  award(pts, what, { combo = true } = {}) {
    let extra = 0;
    if (combo) {
      const d = today();
      if (state.combo.day !== d) state.combo = { day: d, n: 0 };
      state.combo.n += 1;
      extra = Math.min(10, (state.combo.n - 1) * 2);
      if (extra) events.push({ type: 'combo', n: state.combo.n, extra });
    }
    const total = pts + extra;
    state.points += total;
    state.log.unshift({ at: new Date().toISOString(), pts: total, what });
    state.log = state.log.slice(0, 200);
    for (const a of ACHIEVEMENTS) {
      if (!state.achievements[a.id] && a.test(state)) {
        state.achievements[a.id] = today();
        state.points += POINTS.achievement;
        state.log.unshift({ at: new Date().toISOString(), pts: POINTS.achievement, what: `Stamp: ${a.name}` });
        events.push({ type: 'achievement', a });
      }
    }
    save();
    return total;
  },
  takeEvents() { const e = events; events = []; return e; },
  // For feature modules (applier) that keep their own slice of state: fn(state) edits in place.
  mutate(fn) { fn(state); save(); },
  setRemoteSaver(fn) { remoteSave = fn; },
  replace(next) { state = migrate({ ...fresh(), ...next }); try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} listeners.forEach((fn) => fn(state)); },

  confirmSuggestion(id) {
    const sug = SUGGESTIONS.find((x) => x.id === id);
    if (!sug || state.resumeDone[id]) return 0;
    state.resume = applyOps(state.resume, sug.ops);
    state.resumeDone[id] = today();
    let pts = this.award(sug.pts, `Resume: ${sug.title}`);
    // finishing every suggestion tied to a profile move completes that move
    if (sug.move && !state.moves[sug.move] && SUGGESTIONS.filter((x) => x.move === sug.move).every((x) => state.resumeDone[x.id])) pts += this.doMove(sug.move);
    return pts;
  },
  setSchoolVerdict(key, v) { state.schoolOverrides = { ...(state.schoolOverrides || {}), [key]: v }; save(); },
  skipSuggestion(id) { state.resumeSkipped[id] = today(); save(); },
  unskipAll() { state.resumeSkipped = {}; save(); },
  setResume(r) { state.resume = r; save(); },

  toggleSprintStep(stepId) {
    state.sprintSteps = state.sprintSteps || {}; state.sprintPaid = state.sprintPaid || {};
    if (state.sprintSteps[stepId]) { delete state.sprintSteps[stepId]; save(); return 0; }
    state.sprintSteps[stepId] = today();
    if (state.sprintPaid[stepId]) { save(); return 0; }
    state.sprintPaid[stepId] = true;
    const step = SPRINTS.flatMap((x) => x.steps).find((x) => x.id === stepId);
    return this.award(step ? stepPoints(step) : 5, `Step: ${step?.t.slice(0, 50) || stepId}`);
  },

  // All steps done: put the line on the resume (or mark existing lines as backed).
  makeReal(id) {
    const sp = sprintById(id);
    state.materialized = state.materialized || {}; state.verified = state.verified || {};
    if (!sp || state.materialized[id] || !sp.steps.every((x) => state.sprintSteps?.[x.id])) return 0;
    const d = new Date(), month = d.toLocaleString('en-US', { month: 'short' }) + ' ' + d.getFullYear();
    const ops = [];
    if (sp.item) {
      const item = structuredClone(sp.item); item.dates = item.dates.replace('(month year)', month);
      const exists = state.resume.sections.some((s) => s.items.some((i) => i.id === item.id));
      if (exists) ops.push({ op: 'setItem', id: item.id, patch: { dates: item.dates } });
      else ops.push({ op: 'addItem', section: sp.section, at: sp.at, item });
    }
    if (sp.bulletAdd) ops.push({ op: 'addBullet', ...sp.bulletAdd });
    state.resume = applyOps(state.resume, ops);
    for (const v of sp.verifies || []) state.verified[v] = today();
    state.materialized[id] = today();
    let pts = this.award(sprintPoints(sp), `Made real: ${sp.title}`);
    const all = [...new Set(Object.values(NEEDS_BACKING))];
    if (!state.moves['resume-truth'] && all.every((x) => state.materialized[x])) pts += this.doMove('resume-truth');
    return pts;
  },

  doMove(id) {
    const m = MOVES.find((x) => x.id === id);
    if (!m || state.moves[id]) return 0;
    state.moves[id] = today();
    const bonus = applyGains(m.gains);
    return this.award(m.pts + bonus, `Move: ${m.title.slice(0, 50)}`);
  },

  clearDay(day) {
    if (state.daysCleared.includes(day)) return 0;
    state.daysCleared.push(day);
    return this.award(POINTS.dayClear, 'Cleared the whole day', { combo: false });
  },

  updateProfile(patch) {
    state.profile = { ...state.profile, ...patch, skills: { ...state.profile.skills, ...(patch.skills || {}) } };
    save();
  },

  // Plug-in point for the mock interview and the research threads.
  // { skills?: {...}, gpa?: number, experience?: [...], schedule?: [...], source: 'name' }
  importAssessment(obj) {
    const { skills, gpa, experience, schedule, source = 'import' } = obj;
    const sources = { ...state.profile.sources };
    if (skills) for (const k of Object.keys(skills)) sources[k] = source;
    if (gpa != null) sources.gpa = source;
    if (experience) sources.experience = source;
    state.profile = {
      ...state.profile,
      skills: { ...state.profile.skills, ...(skills || {}) },
      ...(gpa != null ? { gpa } : {}),
      ...(experience ? { experience } : {}),
      ...(schedule ? { schedule } : {}),
      sources,
    };
    save();
    return this.award(POINTS.import, `Imported ${source}`, { combo: false });
  },

  adopt(pathId, bullets) {
    const path = paths.find((p) => p.id === pathId);
    state.adopted = {
      pathId,
      adoptedAt: today(),
      bullets: structuredClone(bullets || path.resume),
      customTasks: [],
    };
    save();
    return this.award(POINTS.adopt, `Bought the ${path.name} resume`);
  },

  unadopt() { state.adopted = null; save(); },

  editBullet(id, text) {
    const b = state.adopted?.bullets.find((x) => x.id === id);
    if (b) { b.text = text; save(); }
  },

  removeBullet(id) {
    if (!state.adopted) return;
    state.adopted.bullets = state.adopted.bullets.filter((b) => b.id !== id);
    state.adopted.customTasks = state.adopted.customTasks.filter((t) => t.bulletId !== id);
    save();
  },

  addBullet(section, text, weekNow) {
    if (!state.adopted) return;
    const id = 'u' + Date.now().toString(36);
    const taskId = 'task-' + id;
    state.adopted.bullets.push({ id, section, text, tasks: [taskId], custom: true });
    state.adopted.customTasks.push({
      id: taskId, bulletId: id, title: `Make it true: ${text.slice(0, 60)}`,
      start: Math.max(1, weekNow), weeks: 6, hpw: 3, gains: { experience: 6 }, kind: 'project', custom: true,
    });
    save();
  },

  tasks() {
    if (!state.adopted) return [];
    const path = paths.find((p) => p.id === state.adopted.pathId);
    return tasksForResume(path, state.adopted.bullets, state.adopted.customTasks);
  },

  toggleSession(taskId, day) {
    const k = `${taskId}|${day}`;
    if (state.sessions[k]) { delete state.sessions[k]; save(); return 0; } // unchecking never removes points already earned
    state.sessions[k] = true;
    state.awarded = state.awarded || {};
    if (state.awarded[k]) { save(); return 0; } // re-checking the same session does not pay twice
    state.awarded[k] = true;
    return this.award(POINTS.session, 'Did a session');
  },

  completeTask(task) {
    if (state.done[task.id]) return 0;
    state.done[task.id] = today();
    const bonus = applyGains(task.gains);
    return this.award(POINTS.taskDone + bonus, `Finished: ${task.title}`);
  },

  completeOpp(opp) {
    if (state.oppsDone[opp.id]) return 0;
    state.oppsDone[opp.id] = today();
    const bonus = applyGains(opp.gains);
    return this.award(POINTS.oppDone + bonus, `Did: ${opp.name}`);
  },

  markBriefingSeen(day) {
    if (state.seenBriefing === day) return 0;
    state.seenBriefing = day;
    return this.award(POINTS.briefing, 'Opened the morning briefing', { combo: false });
  },

  reset() { state = fresh(); save(); },
  exportJSON: () => JSON.stringify(state, null, 2),
};
