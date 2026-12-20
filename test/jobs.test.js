import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allJobs, evaluateJob, rankJobs, weeksToGoodJob } from '../public/js/jobs-model.js';
import { skillsOf } from '../public/js/model.js';
import { defaultProfile } from '../public/js/data/profile.js';
import { entries, skills, education } from '../public/js/data/facts.js';
import { tailorResume, resumeText, advance, prepare, apps, guessStage } from '../public/js/applier.js';

const s = skillsOf(defaultProfile());

test('every job has an https link and a known kind', () => {
  const jobs = allJobs();
  assert.ok(jobs.length > 300);
  for (const j of jobs) { assert.match(j.url, /^https:\/\//); assert.ok(j.family); }
  assert.equal(new Set(jobs.map((j) => j.id)).size, jobs.length);
});

test('scores stay in range and rank highest first', () => {
  for (const j of allJobs()) {
    const e = evaluateJob(s, j, 'ib');
    assert.ok(e.score >= 0 && e.score <= 100 && e.chance > 0 && e.chance <= 0.6 && e.effort > 0);
  }
  const r = rankJobs(s, 'corpfin', { limit: 20 });
  for (let i = 1; i < r.length; i++) assert.ok(r[i - 1].e.score >= r[i].e.score);
});

test('better skills never lower the chance', () => {
  const strong = { ...s, communication: 75, interview: 75, finance: 70, technical: 70, experience: 60, network: 60, academics: 70 };
  for (const j of allJobs().slice(0, 100)) assert.ok(evaluateJob(strong, j, 'ib').chance >= evaluateJob(s, j, 'ib').chance);
});

test('coding-heavy AI roles get the engineering bar, and IB is far off', () => {
  const eng = allJobs().filter((j) => j.family === 'aieng');
  assert.ok(eng.length > 10);
  for (const j of eng.slice(0, 20)) assert.ok(evaluateJob(s, j, 'ib').score < 25);
  const ib = allJobs().find((j) => j.id === 'fp-db-early-2027');
  assert.equal(weeksToGoodJob(s, ib, 'ib', 6, 20).weeks, null);
});

test('the fact bank holds no made-up claims', () => {
  const all = [...entries.flatMap((e) => [e.org, ...e.lines.map((l) => l.text)]), ...skills.filter((l) => !l.unlock).map((l) => l.text), ...education.lines.map((l) => l.text)].join(' ');
  assert.doesNotMatch(all, /Costco|PepsiCo|Celsius|Capital IQ|Bloomberg|DCF|Excel/i);
});

test('tailored resumes only use real lines, and Excel stays locked', () => {
  const real = new Set([...entries.flatMap((e) => e.lines.map((l) => l.text)), ...skills.map((l) => l.text), ...education.lines.map((l) => l.text)]);
  for (const fam of ['ib', 'ai', 'analytics', 'client', 'corpfin', 'product']) {
    const r = tailorResume({ family: fam, title: 'x', company: 'y' });
    const lines = [...r.education.lines, ...r.sections.flatMap((x) => x.entries.flatMap((e) => e.chosen)), ...r.skills].map((l) => l.text);
    assert.ok(lines.length >= 4);
    for (const t of lines) assert.ok(real.has(t), t);
    assert.doesNotMatch(resumeText(r, { first: 'A', last: 'S' }), /Excel/);
  }
  assert.equal(tailorResume({ family: 'ai' }).sections[0].name, 'Projects');
  assert.equal(tailorResume({ family: 'corpfin' }).sections[0].name, 'Experience');
});

test('tracker moves forward only, closed is allowed, and pays points', () => {
  const job = allJobs()[0];
  prepare(job, evaluateJob(s, job, 'ib'), { letter: 'x', dropped: [] });
  assert.ok(advance(job.id, 'confirmed') > 0);
  assert.ok(advance(job.id, 'interview') > 0);
  assert.equal(advance(job.id, 'submitted'), 0);
  assert.equal(apps()[job.id].stage, 'interview');
  assert.ok(advance(job.id, 'closed') > 0);
});

test('inbox keyword fallback reads common recruiting mail', () => {
  assert.equal(guessStage([{ subject: 'Your application', snippet: 'Unfortunately we are not moving forward' }]).stage, 'closed');
  assert.equal(guessStage([{ subject: 'HireVue invitation', snippet: 'complete the assessment' }]).stage, 'heard');
  assert.equal(guessStage([{ subject: 'Interview availability', snippet: '' }]).stage, 'interview');
});
