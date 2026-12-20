// Ayaan's real resume (from "Ayaan Shah - Professional Resume.pages", 2026-12-19) and the
// suggested edits he can confirm one by one. Contact details (address, phone, email) are
// left blank on purpose: he fills them once in the editor and they stay in his own saved data.
//
// resume: { contact: {name, line1, line2, email, phone}, sections: [{id, title, items: [item]}] }
// item:   { id, org, role, where, dates, bullets: [{id, text}] }  (Skills uses label/text rows as bullets "Label: text")

export const startingResume = () => ({
  contact: { name: 'AYAAN SHAH', line1: '', line2: '', email: '', phone: '' },
  sections: [
    { id: 'edu', title: 'Education', items: [
      { id: 'rbs', org: 'Rutgers Business School', role: 'Bachelor of Science in Business; Finance Major', where: 'New Brunswick, NJ', dates: 'Expected Graduation May 2028', bullets: [
        { id: 'rbs1', text: "Dean's List" },
        { id: 'rbs2', text: 'Relevant Coursework: Financial Accounting (In Progress), Business Statistics, Microeconomics, Macroeconomics' },
      ] },
    ] },
    { id: 'exp', title: '', items: [
      { id: 'dd', org: 'Delivery Driver - DoorDash', role: 'Part Time', where: 'New Brunswick, NJ', dates: 'Nov 2025 – Current', bullets: [
        { id: 'dd1', text: 'Completed deliveries while maintaining customer satisfaction and on-time performance.' },
        { id: 'dd2', text: 'Balanced multiple orders and adapted to changing demand in a fast-paced environment.' },
        { id: 'dd3', text: 'Managed scheduling independently while balancing customer demand and delivery efficiency.' },
      ] },
    ] },
    { id: 'proj', title: 'Projects', items: [
      { id: 'costco', org: 'Costco Wholesale FP&A Dashboard', role: 'Financial Planning & Analysis Project', where: 'Remote', dates: 'July 2026 - Aug 2026', bullets: [
        { id: 'c1', text: 'Built a 3-statement financial model and Excel dashboard forecasting revenue, expenses, and operating income over five years.' },
        { id: 'c2', text: 'Forecasted revenue, operating expenses, and operating income under base, upside, and downside scenarios using driver-based assumptions.' },
        { id: 'c3', text: 'Analyzed revenue growth, gross margin, operating margin, and free cash flow trends to identify operational performance drivers.' },
        { id: 'c4', text: 'Summarized findings in a written report recommending cost-saving opportunities based on KPI analysis.' },
      ] },
      { id: 'pepsi', org: 'PepsiCo Acquisition Analysis – Celsius Holdings', role: 'Corporate Finance / Valuation Project', where: 'Remote', dates: 'June 2026 - July 2026', bullets: [
        { id: 'p1', text: 'Evaluated the strategic and financial rationale for a potential acquisition using public filings, investor presentations, and market data.' },
        { id: 'p2', text: 'Performed comparable company and precedent transaction valuation analyses to estimate an appropriate acquisition price.' },
        { id: 'p3', text: 'Prepared a 12-slide investment recommendation summarizing valuation, strategic rationale, and acquisition risks.' },
      ] },
    ] },
    { id: 'add', title: 'Additional Information', items: [
      { id: 'addl', org: '', role: '', where: '', dates: '', bullets: [
        { id: 'a1', text: 'Skills: Conversational in Urdu/Hindi' },
        { id: 'a2', text: 'Modeling: Financial statement analysis, DCF valuation, comparable company analysis, Excel financial modeling' },
        { id: 'a3', text: 'Computer: Excel, PowerPoint, Capital IQ, Bloomberg' },
        { id: 'a4', text: 'Interests: Hiking, Travel, Film' },
      ] },
    ] },
  ],
});

// ---------- operations ----------
const findSection = (r, id) => r.sections.find((s) => s.id === id);
const findItem = (r, id) => { for (const s of r.sections) { const it = s.items.find((i) => i.id === id); if (it) return { s, it }; } return {}; };
const findBullet = (r, id) => { for (const s of r.sections) for (const it of s.items) { const b = it.bullets.find((x) => x.id === id); if (b) return { s, it, b }; } return {}; };

export function applyOps(resume, ops) {
  const r = structuredClone(resume);
  for (const op of ops) {
    if (op.op === 'removeItem') { const { s } = findItem(r, op.id); if (s) s.items = s.items.filter((i) => i.id !== op.id); }
    if (op.op === 'removeBullet') { const { it } = findBullet(r, op.id); if (it) it.bullets = it.bullets.filter((b) => b.id !== op.id); }
    if (op.op === 'setBullet') { const { b } = findBullet(r, op.id); if (b) b.text = op.text; }
    if (op.op === 'addItem') { const s = findSection(r, op.section); if (s && !findItem(r, op.item.id).it) s.items.splice(op.at ?? s.items.length, 0, structuredClone(op.item)); }
    if (op.op === 'addBullet') { const { it } = findItem(r, op.item); if (it && !findBullet(r, op.bullet.id).b) it.bullets.push({ ...op.bullet }); }
    if (op.op === 'setSectionTitle') { const s = findSection(r, op.section); if (s) s.title = op.title; }
    if (op.op === 'setItem') { const { it } = findItem(r, op.id); if (it) Object.assign(it, op.patch); }
  }
  // drop empty project/experience sections' leftovers but keep the section
  return r;
}

// Is the suggestion still relevant to this resume? (all its targets exist / its additions are missing)
export function applicable(resume, sug) {
  return sug.ops.some((op) => {
    if (op.op === 'removeItem') return !!findItem(resume, op.id).it;
    if (op.op === 'removeBullet') return !!findBullet(resume, op.id).b;
    if (op.op === 'setBullet') { const { b } = findBullet(resume, op.id); return b && b.text !== op.text; }
    if (op.op === 'addItem') return !findItem(resume, op.item.id).it;
    if (op.op === 'addBullet') return !findBullet(resume, op.bullet.id).b && !!findItem(resume, op.item).it;
    if (op.op === 'setSectionTitle') { const s = findSection(resume, op.section); return s && s.title !== op.title; }
    if (op.op === 'setItem') { const { it } = findItem(resume, op.id); return it && Object.entries(op.patch).some(([k, v]) => it[k] !== v); }
    return false;
  });
}

// A readable preview of what an op changes: [{kind:'del'|'add', text}]
export function preview(resume, sug) {
  const out = [];
  for (const op of sug.ops) {
    if (op.op === 'removeItem') { const { it } = findItem(resume, op.id); if (it) out.push({ kind: 'del', text: `${it.org}${it.role ? ` — ${it.role}` : ''} (${it.bullets.length} bullets)` }); }
    if (op.op === 'removeBullet') { const { b } = findBullet(resume, op.id); if (b) out.push({ kind: 'del', text: b.text }); }
    if (op.op === 'setBullet') { const { b } = findBullet(resume, op.id); if (b) { out.push({ kind: 'del', text: b.text }); out.push({ kind: 'add', text: op.text }); } }
    if (op.op === 'addItem') { out.push({ kind: 'add', text: `${op.item.org}${op.item.role ? ` — ${op.item.role}` : ''}` }); op.item.bullets.forEach((b) => out.push({ kind: 'add', text: `• ${b.text}` })); }
    if (op.op === 'addBullet') out.push({ kind: 'add', text: `• ${op.bullet.text}` });
    if (op.op === 'setSectionTitle') out.push({ kind: 'add', text: `Section heading: ${op.title}` });
    if (op.op === 'setItem') { const { it } = findItem(resume, op.id); if (it) Object.entries(op.patch).forEach(([k, v]) => { if (it[k]) out.push({ kind: 'del', text: it[k] }); out.push({ kind: 'add', text: v }); }); }
  }
  return out;
}

// ---------- suggestions ----------
// needs: a profile move or plan task that must be done first (so the line is true). move: profile move it completes.
export const SUGGESTIONS = [
  { id: 'cut-costco', title: 'Remove the Costco FP&A project', why: 'You said it is not real. "Walk me through your model" ends the interview, and a fake line can get an offer pulled.', tag: 'Truth', pts: 40, move: 'resume-truth', ops: [{ op: 'removeItem', id: 'costco' }] },
  { id: 'cut-pepsi', title: 'Remove the PepsiCo / Celsius project', why: 'Same reason. Comps and precedents are the first thing a banker drills into.', tag: 'Truth', pts: 40, move: 'resume-truth', ops: [{ op: 'removeItem', id: 'pepsi' }] },
  { id: 'cut-modeling', title: 'Remove the Modeling line and Capital IQ / Bloomberg / Excel', why: 'Claims you cannot back up yet. They come back as suggestions once you learn them.', tag: 'Truth', pts: 30, move: 'resume-truth', ops: [
    { op: 'removeBullet', id: 'a2' },
    { op: 'setBullet', id: 'a3', text: 'Computer: PowerPoint, Claude Code, AI-assisted software development' },
  ] },
  { id: 'exp-heading', title: 'Give DoorDash an Experience heading', why: 'The section has no title right now, which reads like a formatting mistake.', tag: 'Polish', pts: 15, ops: [{ op: 'setSectionTitle', section: 'exp', title: 'Experience' }] },
  { id: 'add-tutor', title: 'Add your Personal Finance Tutor role', why: 'It is real, it is finance, and it shows you can explain things to people. It is on your LinkedIn but not your resume.', tag: 'Real', pts: 40, move: 'resume-real', ops: [{ op: 'addItem', section: 'exp', item: {
    id: 'tutor', org: 'Muslim Center of Greater Princeton', role: 'Volunteer Personal Finance Tutor', where: 'Princeton, NJ', dates: 'Sep 2022 – Jun 2023', bullets: [
      { id: 't1', text: 'Taught weekly lessons on budgeting, saving, investing, and credit management, tailored to each student\'s age and experience.' },
      { id: 't2', text: 'Created budgeting templates, slides, and real-world financial simulations to build financial literacy.' },
      { id: 't3', text: 'Gave one-on-one guidance on managing expenses and building sustainable money habits.' },
    ] } }] },
  { id: 'add-ruemployed', title: 'Add RU Employed (HackRU) as a real project', why: 'You built it. Even if you think it is easy, a working voice AI app built in a weekend is a real story. Check the details before you confirm.', tag: 'Real', pts: 40, move: 'resume-real', ops: [{ op: 'addItem', section: 'proj', at: 0, item: {
    id: 'ruemp', org: 'RU Employed – HackRU', role: 'Builder', where: 'New Brunswick, NJ', dates: '2025', bullets: [
      { id: 'r1', text: 'Built a voice AI mock interviewer in a hackathon weekend using Node/Express, ElevenLabs speech, and Claude.' },
      { id: 'r2', text: 'Designed interview flows that ask follow-up questions and score answers in real time.' },
    ] } }] },
  { id: 'doordash-tight', title: 'Tighten the DoorDash bullets', why: 'Same facts, stronger verbs. Add a real number if you know one (deliveries, rating).', tag: 'Polish', pts: 20, ops: [
    { op: 'setBullet', id: 'dd1', text: 'Delivered orders on time while maintaining high customer ratings.' },
    { op: 'setBullet', id: 'dd2', text: 'Managed multiple simultaneous orders and adjusted routes to changing demand.' },
    { op: 'setBullet', id: 'dd3', text: 'Set my own schedule to work around a full course load.' },
  ] },
  { id: 'deans-term', title: 'Say which term you made Dean\'s List', why: 'Specific beats vague, and Fall 2025 (3.88) is your best signal.', tag: 'Polish', pts: 15, ops: [{ op: 'setBullet', id: 'rbs1', text: "Dean's List (Fall 2025)" }] },
  { id: 'add-hackathons', title: 'Add your hackathons', why: 'Hackathons count as experience for the AI and ops roles you are closest to. Edit the list to the real ones before you confirm.', tag: 'Real', pts: 20, ops: [{ op: 'addBullet', item: 'addl', bullet: { id: 'a5', text: 'Hackathons: HackRU (add the others)' } }] },
  // unlocked by doing things
  { id: 'excel-back', title: 'Put Excel back on your resume', why: 'You finished the Excel move, so it is true now.', tag: 'Earned', pts: 30, needs: { move: 'excel-basics' }, ops: [{ op: 'setBullet', id: 'a3', text: 'Computer: Excel (lookups, pivot tables, keyboard shortcuts), PowerPoint, Claude Code, AI-assisted software development' }] },
  { id: 'model-proj', title: 'Add your real 3-statement model', why: 'You built one you can defend line by line. Fill in the company before you confirm.', tag: 'Earned', pts: 50, needs: { move: 'real-model' }, ops: [{ op: 'addItem', section: 'proj', item: {
    id: 'realmodel', org: 'Three-Statement Model and DCF – (company)', role: 'Independent Valuation Project', where: 'Remote', dates: '(month year)', bullets: [
      { id: 'm1', text: 'Built a linked three-statement model and DCF from the company\'s 10-K; wrote a 2-page memo with a buy/sell view.' },
    ] } }] },
  { id: 'ai-proj', title: 'Add your AI finance tool', why: 'You shipped it. Put real user numbers in before you confirm.', tag: 'Earned', pts: 60, needs: { move: 'ai-finance-project' }, ops: [{ op: 'addItem', section: 'proj', at: 0, item: {
    id: 'aitool', org: '(Tool name)', role: 'Creator', where: 'Remote', dates: '(month year)', bullets: [
      { id: 'ai1', text: 'Built an AI tool that (summarizes filings / pulls comps) for (who); used by (N) people weekly.' },
    ] } }] },
  { id: 'libor-line', title: 'Add LIBOR to your resume', why: 'You went to a LIBOR meeting. Add a Leadership line once you are a member.', tag: 'Earned', pts: 30, needs: { opp: 'libor-general' }, ops: [{ op: 'addItem', section: 'add', at: 0, item: {
    id: 'libor', org: 'Little Investment Bankers of Rutgers (LIBOR)', role: 'Member', where: 'New Brunswick, NJ', dates: '(start) – Present', bullets: [
      { id: 'l1', text: 'Attend weekly technical and recruiting workshops on valuation, M&A, and the banking recruiting process.' },
    ] } }] },
];

export function availableSuggestions(resume, state) {
  return SUGGESTIONS.filter((s) => {
    if ((state.resumeDone || {})[s.id] || (state.resumeSkipped || {})[s.id]) return false;
    if (s.needs?.move && !state.moves?.[s.needs.move]) return false;
    if (s.needs?.opp && !state.oppsDone?.[s.needs.opp]) return false;
    return applicable(resume, s);
  });
}

export function lockedSuggestions(state) {
  return SUGGESTIONS.filter((s) => s.needs && !(s.needs.move ? state.moves?.[s.needs.move] : state.oppsDone?.[s.needs.opp]));
}

// Plain text and a Word-openable document
export function toText(r) {
  const c = r.contact;
  const lines = [c.name, [c.line1, c.line2].filter(Boolean).join(', '), [c.email, c.phone].filter(Boolean).join(' · '), ''];
  for (const s of r.sections) {
    if (s.title) lines.push(s.title.toUpperCase());
    for (const it of s.items) {
      if (it.org) lines.push(`${it.org}${it.where ? ` — ${it.where}` : ''}`);
      if (it.role || it.dates) lines.push(`${it.role || ''}${it.dates ? `  ${it.dates}` : ''}`);
      it.bullets.forEach((b) => lines.push(`• ${b.text}`));
    }
    lines.push('');
  }
  return lines.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');
}

const e = (v) => String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
export function toDocHtml(r) {
  const c = r.contact;
  const sec = r.sections.map((s) => `${s.title ? `<h2>${e(s.title)}</h2>` : '<hr>'}${s.items.map((it) => `
    ${it.org ? `<table width="100%"><tr><td><b>${e(it.org)}</b></td><td align="right"><b>${e(it.where)}</b></td></tr>
    <tr><td><i>${e(it.role)}</i></td><td align="right"><i>${e(it.dates)}</i></td></tr></table>` : ''}
    <ul>${it.bullets.map((b) => `<li>${e(b.text)}</li>`).join('')}</ul>`).join('')}`).join('');
  return `<html><head><meta charset="utf-8"><style>body{font-family:'Times New Roman',serif;font-size:11pt}h1{font-size:20pt;margin:0}h2{font-size:11pt;text-transform:uppercase;text-decoration:underline;margin:12pt 0 4pt}ul{margin:2pt 0 6pt}table{border-collapse:collapse}</style></head><body>
  <table width="100%"><tr><td><h1>${e(c.name)}</h1></td><td align="right">${e(c.line1)}<br>${e(c.line2)}</td></tr><tr><td>${e(c.email)}</td><td align="right">${e(c.phone)}</td></tr></table><hr>${sec}</body></html>`;
}
