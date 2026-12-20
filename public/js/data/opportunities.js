// Opportunities come from the Rutgers research dataset (rutgers-opportunities.json,
// checked 2026-12-20). That file keeps sourced facts (facts, dates, sources) apart from
// judgment calls (estimates, always is_estimate: true). This module converts each item
// into the shape the ratio model uses:
//
//   id, name, kind, org, url, req {dim: 0-100}, gpaMin, hardGate, hours, weekly,
//   value, fit {pathId: 0-10}, stress, gains, notes, research (original item)
//
// The conversion (difficulty → skill requirements, effort → hours) is my own mapping,
// not part of the research. It lives here so it is easy to tune.
import research from './rutgers-opportunities.js';
import national from './national-opportunities.js';
import finesse from './finesse-opportunities.js';

const SOCIAL = new Set(['club', 'event', 'program', 'internship', 'early_insight', 'posting']);
const KIND = { gig: 'gig', tactic: 'tactic', tool: 'tool', skill_builder: 'skill', early_insight: 'event', program: 'program', internship: 'internship', club: 'club', event: 'event' };

function parseGpa(v) {
  if (v == null) return null;
  const m = String(v).match(/\d\.\d+/);
  return m ? Number(m[0]) : null;
}

function fitFor(track, r) {
  const c = (n) => Math.max(1, Math.min(10, Math.round(n)));
  switch (track) {
    case 'ib': return { ib: c(r), corpfin: c(r - 1), consulting: c(r - 3), swe: 1 };
    case 'consulting': return { ib: c(r - 3), corpfin: c(r - 3), consulting: c(r), swe: 2 };
    case 'corporate_finance': return { ib: c(r - 1), corpfin: c(r + 1), consulting: c(r - 3), swe: 1 };
    case 'ai_tech': return { ib: c(r - 4), corpfin: c(r - 3), consulting: c(r - 3), swe: c(r + 1) };
    case 'finance_general':
    case 'wealth': return { ib: c(r - 1), corpfin: c(r), consulting: c(r - 3), swe: 1 };
    default: return { ib: c(r), corpfin: c(r), consulting: c(r), swe: c(r - 1) };
  }
}

function gainsFor(kind, track, effort) {
  const g = {};
  const k = Math.max(2, effort);
  if (SOCIAL.has(kind)) { g.communication = Math.round(k * 0.8); g.network = Math.round(k); }
  if (kind === 'program' || kind === 'internship' || kind === 'early_insight') g.interview = Math.round(k * 0.8);
  if (['ib', 'finance_general', 'corporate_finance', 'wealth'].includes(track)) g.finance = Math.round(k * 0.9);
  if (kind === 'internship' || kind === 'program' || kind === 'club') g.experience = Math.round(k * 1.2);
  if (track === 'comm_skills') { g.communication = 10; g.network = 2; }
  if (track === 'ai_tech') { g.building = Math.round(k * 0.8); g.experience = Math.round(k); }
  return g;
}

function fromResearch(o, scope = 'Rutgers') {
  const e = o.estimates || {};
  const kind = KIND[o.kind] || o.kind;
  const D = e.difficulty_now ?? 5;
  const E = e.effort ?? 5;
  const L = Math.max(0, (D - 2) * 9); // difficulty 2 → no bar, 9 → 63
  const req = {};
  const social = SOCIAL.has(o.kind);
  const fin = ['ib', 'finance_general', 'corporate_finance', 'wealth'].includes(o.track);
  // selective = there is an application and usually an interview (clubs that are not open-door count)
  const selective = kind === 'program' || kind === 'internship' || o.kind === 'early_insight' || (kind === 'club' && !o.safe_to_suggest_without_asking && D >= 5);
  if (social && L) req.communication = selective ? Math.round(L * 0.75) : L;
  if (selective && L) req.interview = Math.round(kind === 'club' ? L * 0.6 : L); // applications with interviews; club ones are lighter
  if (fin && L && kind !== 'skill') req.finance = Math.round(L * 0.8);
  if (fin && selective && D >= 7) req.technical = Math.round(L * 0.6);
  if (o.track === 'ai_tech' && L) req.building = Math.round(30 + L * 0.6);
  if ((kind === 'program' || kind === 'internship') && L) req.experience = Math.round(L * 0.6);
  if ((kind === 'event' || kind === 'program') && D >= 7) req.network = Math.round(L * 0.5);
  const gpaMin = parseGpa(o.facts?.gpa_min) ?? parseGpa(o.hard_gate);
  const gateText = o.hard_gate || (typeof o.facts?.gpa_min === 'string' && !parseGpa(o.facts.gpa_min) ? o.facts.gpa_min : null);
  return {
    id: o.id, name: o.name, kind, org: o.org, url: o.url, track: o.track, scope,
    req, gpaMin, hardGate: gateText, hardGpa: /GPA/i.test(o.hard_gate || '') ? gpaMin : null,
    hours: Math.round(E * E * 1.4), weekly: 0,
    value: e.career_return ?? 5, fit: fitFor(o.track, e.career_return ?? 5),
    stress: social ? D : 0,
    gains: gainsFor(o.kind, o.track, E),
    dates: o.dates || {},
    safe: !!o.safe_to_suggest_without_asking,
    prep: e.prep_needed || [],
    outcome: e.useful_outcome,
    notes: o.notes,
    verified: true, // facts are sourced; estimates are not
    research: o,
  };
}

function fromPosting(p) {
  const est = p.est || {};
  const w = est.weeks_to_competitive ?? 20;
  const L = Math.min(75, 25 + w * 0.9);
  const title = `${p.title}`;
  const isIB = /investment banking/i.test(title);
  const isWM = /wealth|service|home office/i.test(title);
  const track = isIB ? 'ib' : isWM ? 'wealth' : 'finance_general';
  const gpaMin = p.gpa_min ?? null;
  return {
    id: p.id, name: `${p.company}: ${p.title}`, kind: 'posting', scope: 'Posting', org: p.company, url: p.url, track,
    req: { interview: Math.round(L), communication: Math.round(L * 0.8), finance: Math.round(L * 0.9), experience: Math.round(L * 0.75), technical: Math.round(L * 0.7) },
    gpaMin, hardGpa: gpaMin, hardGate: gpaMin ? `GPA ≥ ${gpaMin}` : null,
    hours: 30, weekly: 0, value: est.return_score ?? 6, fit: fitFor(track, est.return_score ?? 6), stress: 7,
    gains: { experience: 20, finance: 6 },
    dates: { status: p.status }, safe: false, prep: est.gaps || [], outcome: p.duties,
    pay: p.pay, location: p.location, classYear: p.class_year,
    notes: p.notes, verified: true, research: p,
  };
}

// Finesse mode plays: social load drives the social bar and stress; verdicts can sink an item.
function fromFinesse(o) {
  const base = fromResearch(o, 'Finesse');
  const e = o.estimates || {};
  const D = e.difficulty_now ?? 4, L = Math.max(0, (D - 2) * 9), soc = o.social_load ?? 2;
  const req = {};
  if (soc >= 3) req.communication = soc * 6;
  if (['ai_tech', 'finesse_cash', 'finesse_job'].includes(o.track) && D >= 4) req.building = Math.round(30 + L * 0.6);
  if (o.track === 'finance_general' && D >= 4) req.finance = Math.round(L * 0.8);
  if (o.track === 'ib' && D >= 5) req.interview = L;
  const mult = o.verdict === 'scam-ish' ? 0 : o.verdict === 'skip' ? 0.4 : 1;
  const r = Math.round((e.career_return ?? 4) * mult);
  return { ...base, req, stress: soc, value: r, fit: { ...fitFor(o.track === 'finesse_cash' || o.track === 'finesse_job' ? 'all' : o.track, r), finesse: Math.min(10, Math.round((r + 2 + (o.pay_per_hour && !/cost/i.test(o.pay_per_hour) ? 1 : 0) - soc / 3) * mult)) },
    pCap: (e.success_prob_after_prep || e.success_prob_now) > 0 ? Math.max(e.success_prob_after_prep || 0, e.success_prob_now || 0) : null,
    verdict: o.verdict, pay: o.pay_per_hour, socialLoad: soc, hours: Math.round((e.effort ?? 3) ** 2 * 1.2) };
}

// Finesse fit for everything else: return minus a social penalty.
function addFinesseFit(o) {
  if (o.fit.finesse == null) o.fit.finesse = Math.max(0, Math.round((o.value ?? 5) - (o.stress || 0) / 2));
  return o;
}

export const researchMeta = research.meta;
export const opportunities = [
  ...research.opportunities.map((o) => fromResearch(o, 'Rutgers')),
  ...national.opportunities.filter((o) => !research.opportunities.some((r) => r.id === o.id)).map((o) => fromResearch(o, 'National')),
  ...research.postings.map(fromPosting),
  ...finesse.opportunities.filter((o) => !research.opportunities.some((r) => r.id === o.id) && !national.opportunities.some((n) => n.id === o.id)).map(fromFinesse),
].map(addFinesseFit);

export const LENSES = [{ id: 'finesse', name: 'Finesse mode: money + leverage, low social' }];
