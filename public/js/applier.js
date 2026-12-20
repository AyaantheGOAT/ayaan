// The auto-applier: builds an application packet for a real posting (your info, a resume
// tailored from TRUE lines only, a cover letter), waits for your Confirm, then sends it or
// hands it to you, and tracks where every application stands. Inbox sync reads your Gmail
// (only after you connect it and say yes) to move applications forward on their own.
//
// Nothing here ever submits without a Confirm press on that one application.
import { store } from './store.js';
import { education, entries, skills as skillLines, story } from './data/facts.js';

export const STAGES = [
  { key: 'prepared', label: 'Packet ready', pts: 15 },
  { key: 'confirmed', label: 'Confirmed', pts: 25 },
  { key: 'submitted', label: 'Submitted', pts: 50 },
  { key: 'heard', label: 'Heard back', pts: 80 },
  { key: 'interview', label: 'Interview', pts: 150 },
  { key: 'final', label: 'Final round', pts: 200 },
  { key: 'offer', label: 'Offer', pts: 500 },
];
export const CLOSED = { key: 'closed', label: 'Closed', pts: 10 }; // still counts: you shipped one
const ORDER = Object.fromEntries(STAGES.map((s, i) => [s.key, i]));
export const stageOf = (k) => STAGES.find((s) => s.key === k) || CLOSED;

export const ME_FIELDS = [
  ['first', 'First name'], ['last', 'Last name'], ['email', 'Email'], ['phone', 'Phone'],
  ['city', 'City, State'], ['linkedin', 'LinkedIn URL'], ['gpa', 'GPA (as on transcript)'],
  ['gradDate', 'Graduation date'], ['workAuth', 'Authorized to work in the US?'], ['sponsor', 'Will you need visa sponsorship?'],
  ['eeo', 'Demographic questions (gender, race, veteran, disability)'],
];
export const DEFAULT_ME = { first: 'Ayaan', last: 'Shah', gpa: '3.01', gradDate: 'May 2028', eeo: 'Decline to self-identify', city: 'New Brunswick, NJ' };

const slice = () => {
  const s = store.get();
  return { apps: s.apps || {}, me: { ...DEFAULT_ME, ...(s.me || {}) }, inbox: s.inbox || { checkedAt: null, items: [] } };
};
export const apps = () => slice().apps;
export const me = () => slice().me;
export const inbox = () => slice().inbox;
export function saveMe(patch) { store.mutate((s) => { s.me = { ...DEFAULT_ME, ...(s.me || {}), ...patch }; }); }
export function missingMe() { const m = me(); return ME_FIELDS.filter(([k]) => !String(m[k] || '').trim()).map(([, l]) => l); }

// ---------- resume tailoring: choose and order TRUE lines, never write new ones ----------
const FAMILY_TAGS = {
  ib: ['ib', 'finance', 'corpfin', 'am'], markets: ['ib', 'finance', 'am'], quant: ['analytics', 'ai'], am: ['am', 'finance', 'corpfin'],
  risk: ['risk', 'finance', 'analytics', 'corpfin'], corpfin: ['corpfin', 'finance', 'analytics'], ai: ['ai', 'product', 'analytics'],
  analytics: ['analytics', 'ai', 'corpfin'], strategy: ['strategy', 'analytics', 'client'], product: ['product', 'ai', 'strategy'], client: ['client', 'strategy'],
};
const BUILDER_FIRST = new Set(['ai', 'product', 'analytics', 'quant']);

export function tailorResume(job) {
  const want = FAMILY_TAGS[job.family] || ['all'];
  const done = store.get().done || {};
  const fit = (tags) => tags.reduce((s, t) => s + (want.includes(t) ? 3 - want.indexOf(t) : 0), 0) + (tags.includes('all') ? 0.5 : 0);
  const pick = (lines, n) => lines.map((l) => ({ ...l, f: fit(l.tags) })).filter((l) => l.f > 0).sort((a, b) => b.f - a.f).slice(0, n);
  const ranked = entries.map((e) => ({ ...e, f: fit(e.tags), chosen: pick(e.lines, 3) })).filter((e) => e.chosen.length);
  const bySection = (sec) => ranked.filter((e) => e.section === sec).sort((a, b) => b.f - a.f);
  const order = BUILDER_FIRST.has(job.family) ? ['Projects', 'Experience'] : ['Experience', 'Projects'];
  const sk = skillLines.filter((l) => !l.unlock || l.unlock.some((t) => done[t])).filter((l) => fit(l.tags) > 0);
  return {
    education: { ...education, lines: education.lines.filter((l) => fit(l.tags) > 0) },
    sections: order.map((sec) => ({ name: sec, entries: bySection(sec) })).filter((s) => s.entries.length),
    skills: sk,
    note: `Ordered for a ${job.family} role: ${order[0].toLowerCase()} first, lines picked by fit. Every line is from your real record.`,
  };
}

export function resumeText(r, m = me()) {
  const L = [];
  L.push(`${m.first} ${m.last}`.toUpperCase());
  L.push([m.city, m.email, m.phone, m.linkedin].filter(Boolean).join(' · '));
  L.push('', 'EDUCATION', `${r.education.school} — ${r.education.degree}, ${r.education.grad}`);
  r.education.lines.forEach((l) => L.push(`• ${l.text}`));
  for (const s of r.sections) {
    L.push('', s.name.toUpperCase());
    for (const e of s.entries) { L.push(`${e.org} — ${e.role}${e.where ? `, ${e.where}` : ''} (${e.dates})`); e.chosen.forEach((l) => L.push(`• ${l.text}`)); }
  }
  if (r.skills.length) { L.push('', 'SKILLS & INTERESTS'); r.skills.forEach((l) => L.push(`• ${l.text}`)); }
  return L.join('\n');
}

// ---------- cover letter ----------
function factSheet(r) {
  return {
    name: `${me().first} ${me().last}`, school: education.school, degree: education.degree, grad: education.grad,
    education: r.education.lines.map((l) => l.text),
    experience: r.sections.flatMap((s) => s.entries.map((e) => ({ org: e.org, role: e.role, dates: e.dates, did: e.chosen.map((l) => l.text) }))),
    skills: r.skills.map((l) => l.text), story,
  };
}

export function templateLetter(job, r) {
  const top = r.sections[0]?.entries[0];
  return `Dear ${job.company} Recruiting Team,

I am a finance student at Rutgers Business School (${education.grad.replace('Expected ', 'graduating ')}) applying for the ${job.title} role. ${story.why}

${top ? `Most relevant: at ${top.org} I ${top.chosen[0].text.charAt(0).toLowerCase()}${top.chosen[0].text.slice(1)}.` : ''} ${story.edge}

I would bring that same habit of building and learning fast to ${job.company}. Thank you for considering my application.

Sincerely,
${me().first} ${me().last}`;
}

// Claude writes the letter from the fact sheet only. Falls back to the template if Claude
// is not available here.
export async function writeLetter(job, r, onText) {
  let sample = null;
  try { sample = await window.claude?.use?.('sample'); } catch { /* not in Claude */ }
  if (!sample) return { text: templateLetter(job, r), by: 'template' };
  const prompt = `Write a cover letter for this internship application.

STRICT RULES
- Use ONLY facts from FACTS. Do not invent experience, numbers, skills, tools, awards or feelings about the company that are not in FACTS. If a fact is missing, leave it out.
- Do not claim Excel, financial modeling, Capital IQ, Bloomberg or DCF skills unless they appear in FACTS.skills.
- 170 to 230 words, 3 short paragraphs, plain and direct, no clichés ("I am thrilled", "passionate"), no em dashes.
- Connect 1 or 2 real facts to what this kind of role needs. Address it to the ${job.company} recruiting team. Sign with the name in FACTS.
- Output only the letter text.

ROLE: ${job.title} at ${job.company} (${(job.locs || []).join(', ')}). Role type: ${job.family}.
FACTS: ${JSON.stringify(factSheet(r))}`;
  try {
    const res = await sample(prompt, { modelTier: 'default', onText: onText ? ({ text }) => onText(text) : undefined });
    return { text: res.text.trim(), by: 'claude' };
  } catch (e) {
    return { text: templateLetter(job, r), by: 'template', error: e?.code || 'failed' };
  }
}

// ---------- tracker ----------
function snapshot(job, e) {
  return { id: job.id, company: job.company, title: job.title, url: job.url, ats: job.ats, noLogin: !!job.noLogin, family: job.family, locs: job.locs || [], score: Math.round(e?.score || 0), chance: e?.chance || 0 };
}

export function prepare(job, e, packet) {
  let pts = 0;
  store.mutate((s) => {
    s.apps = s.apps || {};
    const had = s.apps[job.id];
    s.apps[job.id] = { ...(had || {}), job: snapshot(job, e), packet, stage: had?.stage || 'prepared', history: had?.history || [{ stage: 'prepared', at: new Date().toISOString(), src: 'you' }] };
    if (!had) pts = STAGES[0].pts;
  });
  return pts ? store.award(pts, `Packet ready: ${job.company}`) : 0;
}

export function savePacket(id, patch) { store.mutate((s) => { if (s.apps?.[id]) s.apps[id].packet = { ...s.apps[id].packet, ...patch }; }); }

// Moves only forward (or to Closed). Returns points awarded.
export function advance(id, stage, { src = 'you', note = '' } = {}) {
  const a = apps()[id];
  if (!a) return 0;
  const from = a.stage;
  if (from === stage) return 0;
  if (stage !== 'closed' && from !== 'closed' && ORDER[stage] <= ORDER[from]) return 0;
  const st = stageOf(stage);
  store.mutate((s) => {
    const x = s.apps[id];
    x.stage = stage;
    x.history = [...(x.history || []), { stage, at: new Date().toISOString(), src, note }];
  });
  if (stage === 'confirmed') store.mutate((s) => { s.apps[id].route = route(a.job).key; });
  return store.award(st.pts, `${st.label}: ${a.job.company}`);
}

export function remove(id) { store.mutate((s) => { if (s.apps) delete s.apps[id]; }); }

// How this one gets sent. Claude-submits routes stay OFF until Ayaan switches them on.
export function route(job) {
  const autoOn = !!store.get().me?.autoSubmit;
  if (job.noLogin && autoOn) return { key: 'claude', label: 'Claude submits it for you', how: 'No account needed on this site. After you confirm, Claude fills it in your Chrome, checks with you in the project, presses submit and shows you the confirmation. If the site asks for a file upload or shows a bot check, Claude hands that one step to you.' };
  if (job.noLogin) return { key: 'assist', label: 'One-click site (auto-submit is off)', how: 'This site needs no account, so Claude can submit it for you once you switch auto-submit on. For now: open it, paste from the packet, submit.' };
  return { key: 'assist', label: `You sign in, Claude fills it`, how: `${job.ats === 'company site' ? 'The company site' : job.ats[0].toUpperCase() + job.ats.slice(1)} needs your own account, so you press the final submit. Open it, paste from the packet, submit, then tap "I submitted it".` };
}

export function counts() {
  const c = Object.fromEntries([...STAGES, CLOSED].map((s) => [s.key, 0]));
  for (const a of Object.values(apps())) c[a.stage] = (c[a.stage] || 0) + 1;
  return c;
}

// ---------- inbox sync (Gmail via your claude.ai connector) ----------
// Reads only. Finds recruiting mail about companies you applied to and moves the tracker.
const QUERY = 'newer_than:45d (application OR applying OR interview OR assessment OR "next steps" OR offer OR unfortunately OR "not moving forward" OR greenhouse OR lever OR workday OR ashby)';

function textBlocks(result) {
  const out = [];
  if (result?.structuredContent) out.push(result.structuredContent);
  for (const b of result?.content || []) if (b.type === 'text') { try { out.push(JSON.parse(b.text)); } catch { out.push(b.text); } }
  return out;
}

function flattenMail(v, acc = []) {
  if (!v) return acc;
  if (typeof v === 'string') { acc.push({ subject: '', from: '', snippet: v.slice(0, 2000) }); return acc; }
  if (Array.isArray(v)) { v.forEach((x) => flattenMail(x, acc)); return acc; }
  if (typeof v === 'object') {
    const subject = v.subject || v.Subject || v.headers?.subject || '';
    const from = v.from || v.From || v.sender || v.headers?.from || '';
    const snippet = v.snippet || v.preview || v.body || v.text || '';
    if (subject || snippet) acc.push({ id: v.id || v.threadId || v.messageId || '', subject: String(subject), from: String(from), snippet: String(snippet).slice(0, 600), date: v.date || v.internalDate || '' });
    for (const k of ['messages', 'threads', 'results', 'items', 'emails']) if (Array.isArray(v[k])) flattenMail(v[k], acc);
  }
  return acc;
}

export async function inboxAvailable() {
  try {
    const mcp = await window.claude?.use?.('mcp');
    if (!mcp) return { ok: false, why: 'This page cannot reach connectors here.' };
    const { servers } = await mcp.listTools('Gmail');
    const g = servers?.[0];
    if (!g) return { ok: false, why: 'Gmail is not connected to your Claude account yet.' };
    const search = g.tools.find((t) => /search|list_(messages|threads)/i.test(t.name));
    return search ? { ok: true, mcp, tool: search.name } : { ok: false, why: 'Gmail is connected but has no search tool this page may use.' };
  } catch (e) {
    return { ok: false, why: e?.code === 'needs_reauth' ? 'Gmail needs you to sign in again.' : 'Gmail is not available to this page yet.' };
  }
}

export async function syncInbox() {
  const av = await inboxAvailable();
  if (!av.ok) return { ok: false, why: av.why };
  const tracked = Object.values(apps()).filter((a) => a.stage !== 'closed' && a.stage !== 'offer' && ORDER[a.stage] >= ORDER.confirmed);
  let input = { query: QUERY };
  try {
    const d = await av.mcp.describeTool('Gmail', av.tool);
    const props = Object.keys(d?.inputSchema?.properties || {});
    const qk = props.find((p) => /^(q|query|search|searchQuery)$/i.test(p)) || 'query';
    input = { [qk]: QUERY };
    const lim = props.find((p) => /max|limit|page_?size/i.test(p));
    if (lim) input[lim] = 40;
  } catch { /* schema unknown: try the common shape */ }
  const res = await av.mcp.callTool('Gmail', av.tool, input, { cache: false });
  const mails = flattenMail(textBlocks(res));
  const items = [];
  let moved = 0;
  let sample = null;
  try { sample = await window.claude?.use?.('sample'); } catch { /* optional */ }
  for (const a of tracked) {
    const name = a.job.company.toLowerCase().split(/[ ,.]/)[0];
    const hits = mails.filter((m) => `${m.from} ${m.subject} ${m.snippet}`.toLowerCase().includes(name));
    if (!hits.length) continue;
    let verdict = guessStage(hits);
    if (sample) {
      try {
        verdict = await sample.json(`Classify where this job application stands from these emails. Company: ${a.job.company}. Role: ${a.job.title}. Answer JSON {"stage": one of "none","received","heard","interview","final","offer","closed", "summary": one short sentence}. "heard" = online assessment, HireVue or recruiter screen invite. "closed" = rejection or position filled. EMAILS: ${JSON.stringify(hits.slice(0, 6))}`, { modelTier: 'quick' });
      } catch { /* keep keyword guess */ }
    }
    items.push({ appId: a.job.id, company: a.job.company, stage: verdict.stage, summary: verdict.summary || hits[0].subject, at: new Date().toISOString() });
    if (verdict.stage === 'received') verdict.stage = 'submitted';
    if (['submitted', 'heard', 'interview', 'final', 'offer', 'closed'].includes(verdict.stage)) moved += advance(a.job.id, verdict.stage, { src: 'email', note: verdict.summary || hits[0].subject }) ? 1 : 0;
  }
  store.mutate((s) => { s.inbox = { checkedAt: new Date().toISOString(), scanned: mails.length, items: [...items, ...((s.inbox?.items) || [])].slice(0, 60) }; });
  return { ok: true, scanned: mails.length, matched: items.length, moved };
}

export function guessStage(hits) {
  const t = hits.map((m) => `${m.subject} ${m.snippet}`).join(' ').toLowerCase();
  if (/unfortunately|not moving forward|other candidates|position has been filled|regret/.test(t)) return { stage: 'closed', summary: 'Looks like a no.' };
  if (/offer letter|pleased to offer|extend an offer/.test(t)) return { stage: 'offer', summary: 'Offer!' };
  if (/superday|final round/.test(t)) return { stage: 'final', summary: 'Final round invite.' };
  if (/interview/.test(t)) return { stage: 'interview', summary: 'Interview invite.' };
  if (/assessment|hirevue|codesignal|online test|phone screen|schedule a call/.test(t)) return { stage: 'heard', summary: 'Assessment or screen.' };
  if (/received your application|thank you for applying|application received/.test(t)) return { stage: 'received', summary: 'Application received.' };
  return { stage: 'none', summary: '' };
}
