// Scores real job postings for you: chance of an offer, YOUR hours, return for your path,
// one apply score, and weeks of prep until the score is good. Pure functions, no DOM.
//
// What is real: the postings (company, title, link, location, date posted, which
// application system it uses). What is my judgment: everything in FAMILY and TUNE below
// (skill bars per kind of role, cold-apply odds, prep hours). Tune them as outcomes come in.
import { successRate, prepWeek } from './model.js';
import { academicsFromGpa } from './data/profile.js';
import scraped, { JOBS_AS_OF } from './data/jobs.js';
import programs, { FINANCE_PROGRAMS_AS_OF } from './data/finance-programs.js';

export { JOBS_AS_OF, FINANCE_PROGRAMS_AS_OF };

// req: skill bar (0-100, 50 = typical recruiting student) for a typical posting of this kind.
// gpa: the soft screen most of these employers use. funnel: chance a cold application that
// meets the bar turns into an offer (applicant pools are big). prep: interview-process hours.
// fit: return 0-10 for each career path.
export const FAMILY = {
  ib:        { label: 'Investment banking', req: { communication: 55, interview: 65, finance: 60, technical: 50, experience: 45, network: 45 }, gpa: 3.5, funnel: 0.06, prep: 35, fit: { ib: 10, corpfin: 8, consulting: 6, swe: 2 } },
  markets:   { label: 'Markets & trading', req: { communication: 50, interview: 60, finance: 50, technical: 40 }, gpa: 3.4, funnel: 0.07, prep: 25, fit: { ib: 7, corpfin: 6, consulting: 4, swe: 4 } },
  quant:     { label: 'Quant', req: { technical: 72, interview: 65, finance: 40 }, gpa: 3.7, funnel: 0.03, prep: 40, fit: { ib: 4, corpfin: 4, consulting: 3, swe: 6 } },
  am:        { label: 'Asset & wealth mgmt', req: { communication: 45, interview: 50, finance: 45, technical: 35 }, gpa: 3.3, funnel: 0.10, prep: 18, fit: { ib: 8, corpfin: 7, consulting: 5, swe: 3 } },
  risk:      { label: 'Risk, credit & audit', req: { interview: 45, finance: 40, technical: 40 }, gpa: 3.2, funnel: 0.14, prep: 12, fit: { ib: 5, corpfin: 7, consulting: 5, swe: 3 } },
  corpfin:   { label: 'Corporate finance', req: { communication: 40, interview: 45, finance: 40, technical: 40 }, gpa: 3.2, funnel: 0.12, prep: 12, fit: { ib: 6, corpfin: 10, consulting: 5, swe: 2 } },
  ai:        { label: 'AI in business', req: { building: 45, interview: 45, communication: 40, technical: 25 }, gpa: 3.0, funnel: 0.11, prep: 10, fit: { ib: 4, corpfin: 5, consulting: 6, swe: 7 } },
  aieng:     { label: 'AI engineering (coding)', req: { building: 70, technical: 55, interview: 55 }, gpa: 3.2, funnel: 0.06, prep: 25, fit: { ib: 2, corpfin: 3, consulting: 3, swe: 9 } },
  analytics: { label: 'Business analytics', req: { technical: 40, building: 30, interview: 40 }, gpa: 3.0, funnel: 0.14, prep: 10, fit: { ib: 4, corpfin: 7, consulting: 6, swe: 6 } },
  strategy:  { label: 'Strategy & operations', req: { communication: 45, interview: 45, experience: 30 }, gpa: 3.2, funnel: 0.10, prep: 12, fit: { ib: 5, corpfin: 6, consulting: 9, swe: 3 } },
  product:   { label: 'Product', req: { communication: 45, interview: 50, building: 40, experience: 30 }, gpa: 3.0, funnel: 0.08, prep: 14, fit: { ib: 3, corpfin: 4, consulting: 7, swe: 8 } },
  client:    { label: 'Sales, client & marketing', req: { communication: 50, interview: 40 }, gpa: 3.0, funnel: 0.15, prep: 8, fit: { ib: 4, corpfin: 4, consulting: 6, swe: 3 } },
};

export const TUNE = {
  topBarBump: 12,      // famous firms: every bar this much higher
  topFunnel: 0.45,     // ...and this share of the usual cold-apply odds
  applyHours: { easy: 0.25, account: 0.75, board: 1.5 }, // YOUR time with Claude filling the form
  wrongClass: 0.25,    // program is for a later graduating class
  bands: [
    { min: 40, key: 'great', label: 'Great bet' },
    { min: 25, key: 'good', label: 'Good bet' },
    { min: 12, key: 'meh', label: 'Long shot' },
    { min: 0, key: 'bad', label: 'Not yet' },
  ],
  good: 25,
  strongChance: 0.2,
  freshBoost: 1.25,
  staleCut: 0.7,
  near: /NYC|New York|, NJ|New Jersey|Remote|Philadelphia/i,
  gradYear: 2028,
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Roles that are really coding jobs get their own, much higher bar.
const CODING = /engineer|developer|development|\bRPA\b|robotic process|software|machine learning|\bML\b|data scien/i;
const ALL = [...programs, ...scraped.map((j) => (j.family === 'ai' && CODING.test(j.title) ? { ...j, family: 'aieng' } : j))];
export function allJobs() {
  return ALL;
}

// Turn a posting into the opportunity shape model.js scores.
export function asOpp(job) {
  const f = FAMILY[job.family] || FAMILY.analytics;
  const bump = job.tier === 'top' ? TUNE.topBarBump : 0;
  const req = {};
  for (const [d, v] of Object.entries(f.req)) req[d] = clamp(v + bump, 0, 95);
  return { id: job.id, req, gpaMin: f.gpa + (job.tier === 'top' ? 0.1 : 0), hours: 0, stress: 0, value: f.fit.ib, fit: f.fit };
}

export function status(job, now = new Date()) {
  const d = now.toISOString().slice(0, 10);
  if (job.deadline && job.deadline < d) return { key: 'closed', label: `Closed ${job.deadline}` };
  if (job.opens && job.opens > d) return { key: 'soon', label: `Opens ${job.opens}` };
  if (job.deadline) return { key: 'open', label: `Due ${job.deadline}` };
  return { key: 'open', label: `Posted ${job.posted || 'recently'}` };
}

export function band(score) { return TUNE.bands.find((b) => score >= b.min); }

export function evaluateJob(skills, job, pathId = 'ib', gradYear = TUNE.gradYear) {
  const f = FAMILY[job.family] || FAMILY.analytics;
  const opp = asOpp(job);
  const fitChance = successRate(skills, opp); // you clear the bar in screen + interviews
  let funnel = f.funnel * (job.tier === 'top' ? TUNE.topFunnel : 1);
  const wrongClass = job.classOf && job.classOf !== gradYear;
  if (wrongClass) funnel *= TUNE.wrongClass;
  const age = job.posted ? (Date.now() - Date.parse(job.posted)) / 864e5 : 30;
  const fresh = age <= 14 ? TUNE.freshBoost : age > 90 ? TUNE.staleCut : 1; // early applicants get read
  const chance = clamp(fitChance * funnel * fresh * (job.board ? 1.5 : 1), 0.001, 0.6);
  const pInterview = clamp(chance * 4, 0, 1);
  const apply = job.board ? TUNE.applyHours.board : job.noLogin ? TUNE.applyHours.easy : TUNE.applyHours.account;
  const effort = apply + f.prep * pInterview;
  let ret = f.fit[pathId] ?? f.fit.ib;
  if (/financ|invest|bank|capital|wealth|fund|treasury|fp&a/i.test(`${job.title} ${job.company}`) && ['ib', 'corpfin'].includes(pathId)) ret += 1;
  if ((job.locs || []).some((l) => TUNE.near.test(l))) ret += 0.5; // commutable from New Brunswick
  ret = clamp(ret, 0, 10);
  // score: return x chance (against a strong cold-apply chance of 20%) / your hours, 0-100
  const score = clamp(100 * (ret / 10) * Math.sqrt(Math.min(1, chance / TUNE.strongChance)) / Math.pow(1 + effort / 20, 0.5), 0, 100);
  return { chance, fitChance, pInterview, effort, apply, ret, score, band: band(score), wrongClass: !!wrongClass, family: f, status: status(job) };
}

// Weeks of focused prep (hoursPerWeek on this role's gaps) until the score is good.
export function weeksToGoodJob(skills, job, pathId, hoursPerWeek = 6, maxWeeks = 52) {
  let s = { ...skills };
  const opp = asOpp(job);
  opp.req.academics = academicsFromGpa(opp.gpaMin);
  const curve = [];
  for (let w = 0; w <= maxWeeks; w++) {
    const e = evaluateJob(s, job, pathId);
    curve.push({ week: w, ratio: e.score });
    if (e.score >= TUNE.good) return { weeks: w, curve };
    s = prepWeek(s, opp, hoursPerWeek);
  }
  return { weeks: null, curve };
}

export function rankJobs(skills, pathId, { family = 'all', easyOnly = false, q = '', limit = 80 } = {}) {
  const needle = q.trim().toLowerCase();
  return allJobs()
    .filter((j) => family === 'all' || j.family === family)
    .filter((j) => !easyOnly || j.noLogin)
    .filter((j) => !needle || `${j.company} ${j.title} ${(j.locs || []).join(' ')}`.toLowerCase().includes(needle))
    .map((j) => ({ j, e: evaluateJob(skills, j, pathId) }))
    .filter(({ e }) => e.status.key !== 'closed')
    .sort((a, b) => b.e.score - a.e.score)
    .slice(0, limit);
}
