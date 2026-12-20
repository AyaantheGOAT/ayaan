// Builds "today": fixed schedule + plan sessions placed into free time + opportunity notes.
// Pure logic, testable in Node.
import { evaluate, weeksToGood, skillsOf } from './model.js';

const DAY_MS = 86400000;
export const ymd = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export function weekOf(adoptedAt, date) {
  const start = new Date(adoptedAt + 'T00:00:00');
  return Math.floor((date - start) / (7 * DAY_MS)) + 1;
}

function hash(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toTime = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

// Which weekdays (0-6) a task runs on, and how long each session is (minutes).
export function sessionPattern(task) {
  const h = hash(task.id);
  let n;
  if (task.kind === 'club' || task.kind === 'event') n = 1;
  else if (task.kind === 'job' || task.kind === 'internship') n = Math.min(5, Math.ceil(task.hpw / 3));
  else n = Math.min(4, Math.max(1, Math.ceil(task.hpw / 1.5)));
  const weekdays = [1, 2, 3, 4, 5, 6, 0];
  const offset = h % 5;
  const days = [];
  const stride = n >= 4 ? 1 : 2;
  for (let i = 0; days.length < n && i < 14; i++) {
    const d = weekdays[(offset + i * stride) % 7];
    if (!days.includes(d)) days.push(d);
  }
  const minutes = Math.max(30, Math.round((task.hpw * 60) / n / 15) * 15);
  return { days, minutes };
}

function placeBlock(busy, minutes, earliest = 9 * 60, latest = 22 * 60) {
  busy.sort((a, b) => a[0] - b[0]);
  let t = earliest;
  for (const [s, e] of busy) {
    if (s - t >= minutes + 10) break;
    t = Math.max(t, e + 15);
  }
  if (t + minutes > latest) return null;
  busy.push([t, t + minutes]);
  return [t, t + minutes];
}

export function buildDay({ profile, tasks = [], adoptedAt, done = {}, sessions = {}, oppsDone = {}, pathId, opportunities = [] }, date = new Date()) {
  const dow = date.getDay();
  const day = ymd(date);
  const week = adoptedAt ? weekOf(adoptedAt, date) : 0;
  const items = [];
  const busy = [];

  for (const c of profile.schedule || []) {
    if (c.day !== dow) continue;
    busy.push([toMin(c.start), toMin(c.end)]);
    items.push({ type: 'fixed', start: c.start, end: c.end, title: c.label });
  }

  const active = tasks.filter((t) => !done[t.id] && week >= t.start && week < t.start + t.weeks);
  for (const t of active) {
    const p = sessionPattern(t);
    if (!p.days.includes(dow)) continue;
    const slot = placeBlock(busy, p.minutes, t.kind === 'club' || t.kind === 'event' ? 17 * 60 : 9 * 60);
    items.push({
      type: 'session', task: t, minutes: p.minutes,
      start: slot ? toTime(slot[0]) : null, end: slot ? toTime(slot[1]) : null,
      title: t.title, checked: !!sessions[`${t.id}|${day}`],
      weekOfTask: week - t.start + 1,
    });
  }
  items.sort((a, b) => (a.start || '99').localeCompare(b.start || '99'));

  // Opportunity notes
  const skills = skillsOf(profile);
  const planOpps = new Set(tasks.map((t) => t.opp).filter(Boolean));
  const evals = opportunities.filter((o) => !oppsDone[o.id]).map((o) => ({ o, e: evaluate(skills, o, pathId) }));
  const spotlight = evals.filter((x) => !planOpps.has(x.o.id)).sort((a, b) => b.e.ratio - a.e.ratio)[0] || null;
  // "Not yet" notes: high-return things that would go badly today. Things in your plan
  // come first (e.g. LIBOR active membership), then the highest-return items prep can unlock.
  const holdOff = evals
    .filter((x) => x.e.band.key === 'bad' && x.e.ret >= 6)
    .map((x) => ({ ...x, inPlan: planOpps.has(x.o.id), prep: weeksToGood(skills, x.o, pathId, profile.weeklyPrepHours || 8, 78) }))
    .filter((x) => x.inPlan || (x.prep.weeks != null && x.prep.weeks <= 40))
    .sort((a, b) => (b.inPlan - a.inPlan) || ((a.prep.weeks ?? 99) - (b.prep.weeks ?? 99)) || (b.e.ret - a.e.ret))
    .slice(0, 2);

  const sessionsToday = items.filter((i) => i.type === 'session');
  const workMinutes = sessionsToday.reduce((s, i) => s + i.minutes, 0);

  return { day, dow, week, items, sessionsToday, workMinutes, spotlight, holdOff };
}

export function butlerLines(name, briefing, hour = new Date().getHours()) {
  const first = (name || 'there').split(' ')[0];
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const lines = [`${greet}, ${first}.`];
  const fixed = briefing.items.filter((i) => i.type === 'fixed').length;
  const n = briefing.sessionsToday.length;
  const hrs = Math.round((briefing.workMinutes / 60) * 4) / 4;
  if (!n && !fixed) lines.push('Nothing is scheduled today. Rest counts. If you feel like it, the spotlight below is the best-value thing you could do.');
  else if (!n) lines.push(`You have ${fixed} fixed block${fixed > 1 ? 's' : ''} and no prep today. Enjoy it.`);
  else lines.push(`You have ${fixed ? `${fixed} fixed block${fixed > 1 ? 's' : ''} and ` : ''}${n} prep session${n > 1 ? 's' : ''}, about ${hrs} hour${hrs === 1 ? '' : 's'} of real work. I have placed ${n > 1 ? 'them' : 'it'} in your free time.`);
  if (briefing.holdOff?.length) {
    const h = briefing.holdOff[0];
    const w = h.prep.weeks;
    lines.push(w == null
      ? `Hold off on ${h.o.name} for now. At your current level the ratio is poor and prep alone will not fix it soon.`
      : `Hold off on ${h.o.name} for now. With about ${w} week${w === 1 ? '' : 's'} of prep the ratio turns good.`);
  }
  return lines;
}
