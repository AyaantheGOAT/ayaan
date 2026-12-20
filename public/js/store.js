// App state, saved in localStorage. Points only ever go up.
import { defaultProfile } from './data/profile.js';
import { paths } from './data/paths.js';
import { tasksForResume } from './model.js';

const KEY = 'cp.state.v1';
export const POINTS = { session: 10, taskDone: 60, adopt: 120, oppDone: 40, import: 25, briefing: 5 };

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
  };
}

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
  } catch { /* corrupted or unavailable storage: start fresh */ }
  return fresh();
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  listeners.forEach((fn) => fn(state));
}

export const store = {
  get: () => state,
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  award(pts, what) {
    state.points += pts;
    state.log.unshift({ at: new Date().toISOString(), pts, what });
    state.log = state.log.slice(0, 200);
    save();
    return pts;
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
    return this.award(POINTS.import, `Imported ${source}`);
  },

  adopt(pathId, bullets) {
    const path = paths.find((p) => p.id === pathId);
    state.adopted = {
      pathId,
      adoptedAt: new Date().toISOString().slice(0, 10),
      bullets: structuredClone(bullets || path.resume),
      customTasks: [],
    };
    save();
    return this.award(POINTS.adopt, `Adopted the ${path.name} resume`);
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
    state.done[task.id] = new Date().toISOString().slice(0, 10);
    const skills = { ...state.profile.skills };
    for (const [d, g] of Object.entries(task.gains || {})) {
      if (d === 'academics') { skills.academicsBonus = (skills.academicsBonus || 0) + g; continue; }
      skills[d] = Math.min(100, (skills[d] ?? 0) + g);
    }
    state.profile = { ...state.profile, skills };
    save();
    return this.award(POINTS.taskDone, `Finished: ${task.title}`);
  },

  completeOpp(opp) {
    if (state.oppsDone[opp.id]) return 0;
    state.oppsDone[opp.id] = new Date().toISOString().slice(0, 10);
    const skills = { ...state.profile.skills };
    for (const [d, g] of Object.entries(opp.gains || {})) if (d !== 'academics') skills[d] = Math.min(100, (skills[d] ?? 0) + g);
    state.profile = { ...state.profile, skills };
    save();
    return this.award(POINTS.oppDone, `Did: ${opp.name}`);
  },

  markBriefingSeen(day) {
    if (state.seenBriefing === day) return 0;
    state.seenBriefing = day;
    return this.award(POINTS.briefing, 'Read the morning briefing');
  },

  reset() { state = fresh(); save(); },
  exportJSON: () => JSON.stringify(state, null, 2),
};
