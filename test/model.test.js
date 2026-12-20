import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../public/js/model.js';
import { defaultProfile } from '../public/js/data/profile.js';
import { opportunities } from '../public/js/data/opportunities.js';
import { paths } from '../public/js/data/paths.js';
import { buildDay, sessionPattern } from '../public/js/briefing.js';

const skills = M.skillsOf(defaultProfile());
const opp = (id) => opportunities.find((o) => o.id === id);

test('research data loads with real LIBOR stages and postings', () => {
  assert.ok(opportunities.length >= 40);
  for (const id of ['libor-general', 'libor-active', 'libor-summit', 'toastmasters', 'jnj-fin-2027']) assert.ok(opp(id), id);
});

test('every path task points at an opportunity that exists', () => {
  for (const p of paths) for (const t of p.tasks) if (t.opp) assert.ok(opp(t.opp), `${p.id}:${t.opp}`);
  for (const p of paths) for (const b of p.resume) for (const id of b.tasks) assert.ok(p.tasks.find((t) => t.id === id), `${p.id}:${id}`);
});

test('LIBOR listen-only is a good ratio now, active membership is not yet', () => {
  assert.ok(M.evaluate(skills, opp('libor-general'), 'ib').ratio >= M.TUNING.goodThreshold);
  const active = M.evaluate(skills, opp('libor-active'), 'ib');
  assert.ok(active.ratio < M.TUNING.goodThreshold);
  const w = M.weeksToGood(skills, opp('libor-active'), 'ib', 8);
  assert.ok(w.weeks > 0 && w.weeks < 30, `weeks ${w.weeks}`);
});

test('higher communication raises success and lowers effort for social events', () => {
  const o = opp('libor-summit');
  const a = M.evaluate(skills, o, 'ib');
  const b = M.evaluate({ ...skills, communication: 75 }, o, 'ib');
  assert.ok(b.success > a.success);
  assert.ok(b.effort < a.effort);
});

test('a published GPA floor is a wall until academics clear it', () => {
  const o = opp('jnj-fin-2027');
  const strong = { communication: 90, interview: 90, finance: 90, technical: 90, experience: 90, network: 90 };
  const low = M.evaluate({ ...strong, academics: M.skillsOf({ skills: {}, gpa: 2.7 }).academics }, o, 'corpfin');
  const ok = M.evaluate({ ...strong, academics: M.skillsOf({ skills: {}, gpa: 3.2 }).academics }, o, 'corpfin');
  assert.ok(low.success < 0.1 && ok.success > 0.8, `${low.success} ${ok.success}`);
});

test('removing resume bullets removes their tasks from the plan', () => {
  const ib = paths.find((p) => p.id === 'ib');
  const all = M.tasksForResume(ib, ib.resume);
  const fewer = M.tasksForResume(ib, ib.resume.filter((b) => b.id !== 'b3'));
  assert.ok(fewer.length < all.length);
  assert.ok(!fewer.find((t) => t.id === 'ib-summit'));
});

test('IB plan projects meaningfully higher readiness than today', () => {
  const ib = paths.find((p) => p.id === 'ib');
  const now = M.readiness(skills, ib.target);
  const after = M.readiness(M.projectSkills(skills, ib.tasks, 999), ib.target);
  assert.ok(after - now > 0.3);
});

test('briefing places sessions into free time without overlapping classes', () => {
  const ib = paths.find((p) => p.id === 'ib');
  const profile = defaultProfile();
  const monday = new Date('2027-01-25T08:00:00'); // week 6 if adopted 2026-12-21
  const b = buildDay({ profile, tasks: ib.tasks, adoptedAt: '2026-12-21', opportunities, pathId: 'ib' }, monday);
  assert.equal(b.week, 6);
  const blocks = b.items.filter((i) => i.start).map((i) => [i.start, i.end]).sort();
  for (let i = 1; i < blocks.length; i++) assert.ok(blocks[i][0] >= blocks[i - 1][1], JSON.stringify(blocks));
  for (const t of ib.tasks) assert.ok(sessionPattern(t).days.length >= 1);
});
