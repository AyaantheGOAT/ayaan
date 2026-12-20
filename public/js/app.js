// Career Ledger UI. Vanilla ES modules, no build step.
import { store, POINTS } from './store.js';
import { sound } from './sound.js';
import { Skyline, PER_BUILDING } from './skyline.js';
import { paths } from './data/paths.js';
import { opportunities } from './data/opportunities.js';
import { DIMENSIONS, academicsFromGpa } from './data/profile.js';
import * as M from './model.js';
import { buildDay, butlerLines, ymd, weekOf } from './briefing.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (x) => `${Math.round(x * 100)}%`;
const safeUrl = (u) => (/^https:\/\//.test(u || '') ? u : null);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ui = { tab: location.hash.slice(1) || 'today', oppKind: 'all', oppLens: null, openOpp: null, typed: false };

// ---------- helpers ----------
function lens() { return ui.oppLens || store.get().adopted?.pathId || 'ib'; }
function skills() { return M.skillsOf(store.get().profile); }
function pathById(id) { return paths.find((p) => p.id === id); }
function oppById(id) { return opportunities.find((o) => o.id === id); }
function currentWeek() { const a = store.get().adopted; return a ? weekOf(a.adoptedAt, new Date()) : 0; }

function meter(value, max = 100, cls = '', target = null) {
  const w = Math.max(0, Math.min(1, value / max));
  return `<div class="meter"><span class="${cls}" style="width:${(w * 100).toFixed(1)}%"></span>${target != null ? `<i class="target" style="left:${Math.min(100, (target / max) * 100)}%"></i>` : ''}</div>`;
}

function sparkline(curve, threshold = M.TUNING.goodThreshold) {
  const W = 140, H = 38, pts = curve.length;
  if (pts < 2) return '';
  const max = Math.max(threshold * 1.6, ...curve.map((c) => c.ratio));
  const x = (i) => (i / (pts - 1)) * (W - 4) + 2;
  const y = (v) => H - 3 - (v / max) * (H - 6);
  const d = curve.map((c, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(c.ratio).toFixed(1)}`).join(' ');
  const last = curve[pts - 1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}"><line class="thr" x1="0" x2="${W}" y1="${y(threshold)}" y2="${y(threshold)}"/><path class="line" d="${d}"/><circle class="dot" cx="${x(pts - 1)}" cy="${y(last.ratio)}" r="2.6"/></svg>`;
}

const checkSvg = '<svg viewBox="0 0 28 28"><path d="M5 15 L11 21 L23 6"/></svg>';
const speakerOn = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
const speakerOff = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';

// ---------- fx ----------
function floatPoints(pts, x, y) {
  if (!pts) return;
  const fx = $('#fx');
  const el = document.createElement('div');
  el.className = 'float-pts'; el.textContent = `+${pts}`;
  el.style.left = `${x}px`; el.style.top = `${y - 10}px`;
  fx.appendChild(el); setTimeout(() => el.remove(), 1200);
  for (let i = 0; i < 10; i++) {
    const d = document.createElement('div');
    d.className = 'spark-dot';
    const a = (Math.PI * 2 * i) / 10 + Math.random() * 0.4, r = 30 + Math.random() * 30;
    d.style.left = `${x}px`; d.style.top = `${y}px`;
    d.style.setProperty('--dx', `${Math.cos(a) * r}px`); d.style.setProperty('--dy', `${Math.sin(a) * r - 10}px`);
    fx.appendChild(d); setTimeout(() => d.remove(), 800);
  }
}

let shownPoints = store.get().points;
function countUp() {
  const target = store.get().points;
  const el = $('#points');
  if (target === shownPoints) { el.textContent = target.toLocaleString(); return; }
  $('.points').classList.remove('bump'); void $('.points').offsetWidth; $('.points').classList.add('bump');
  const start = shownPoints, steps = Math.min(14, target - start);
  let i = 0;
  const tick = () => {
    i++;
    shownPoints = Math.round(start + ((target - start) * i) / steps);
    el.textContent = shownPoints.toLocaleString();
    sound.play('coin', { i });
    if (i < steps) setTimeout(tick, 42); else shownPoints = target;
  };
  tick();
}

function award(pts, ev) {
  if (!pts) return;
  const r = ev?.target?.getBoundingClientRect?.();
  floatPoints(pts, r ? r.left + r.width / 2 : innerWidth / 2, r ? r.top : innerHeight / 2);
  countUp();
  skyline.set(store.get().points);
  updateCaption();
}

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3300);
}

// ripple on every .btn
document.addEventListener('pointerdown', (e) => {
  sound.unlock();
  const b = e.target.closest('.btn');
  if (!b) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
  const rip = document.createElement('span');
  rip.className = 'ripple';
  rip.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  b.appendChild(rip); setTimeout(() => rip.remove(), 600);
}, true);

let lastHover = null;
document.addEventListener('pointerover', (e) => {
  const c = e.target.closest('.card.lift, .opp, .tab, .btn');
  if (c && c !== lastHover) { lastHover = c; sound.play('hover'); }
});

// ---------- skyline ----------
const skyline = new Skyline($('#skyline'));
skyline.set(store.get().points, { animate: false });
skyline.onBuilding((n) => { sound.play('levelup'); toast(`A new building went up. That is ${n} in your skyline.`); });
function updateCaption() {
  const p = store.get().points;
  const n = Math.floor(p / PER_BUILDING), next = PER_BUILDING - (p % PER_BUILDING);
  $('#skyline-caption').innerHTML = `Skyline · <b>${n}</b> building${n === 1 ? '' : 's'} · next in <b>${next}</b> pts`;
}

// ---------- views ----------
function viewToday() {
  const st = store.get();
  const tasks = store.tasks();
  const b = buildDay({ profile: st.profile, tasks, adoptedAt: st.adopted?.adoptedAt, done: st.done, sessions: st.sessions, oppsDone: st.oppsDone, pathId: lens(), opportunities });
  const lines = butlerLines(st.profile.name, b);
  const path = st.adopted ? pathById(st.adopted.pathId) : null;
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  const agenda = b.items.length ? `<ul class="agenda">${b.items.map((it) => {
    if (it.type === 'fixed') return `<li class="fixed"><span class="time">${esc(it.start)}</span><span class="what">${esc(it.title)}</span><span></span></li>`;
    const o = it.task.opp ? oppById(it.task.opp) : null;
    return `<li class="${it.checked ? 'done' : ''}"><span class="time">${it.start ? esc(it.start) : 'any time'}</span>
      <span class="what">${esc(it.title)}<small>${it.minutes} min · week ${it.weekOfTask} of ${it.task.weeks}${o?.safe === false ? ' · ask before signing up' : ''}</small></span>
      <button class="check ${it.checked ? 'on' : ''}" data-action="session" data-task="${esc(it.task.id)}" aria-label="Mark done">${checkSvg}</button></li>`;
  }).join('')}</ul>` : `<p class="muted">Nothing on the books today.</p>`;

  const sp = b.spotlight;
  const spotlight = sp ? `<div class="card lift">
      <div class="kicker">Best ratio you are not doing yet</div>
      <h3>${esc(sp.o.name)}</h3>
      <p class="small muted">${esc(sp.o.org || '')}</p>
      <div class="stat-row"><span class="label">Ratio</span>${meter(sp.e.ratio, 70, sp.e.band.key)}<span class="val band ${sp.e.band.key}">${Math.round(sp.e.ratio)}</span></div>
      <p class="small">${esc(sp.o.outcome || sp.o.notes || '')}</p>
      <div class="btn-row">${sp.o.safe ? '' : '<span class="chip brass">Ask first: not auto-scheduled</span>'}
        <button class="btn small ghost" data-action="opp-open" data-id="${esc(sp.o.id)}">Details</button>
        <button class="btn small" data-action="opp-done" data-id="${esc(sp.o.id)}">I did this · +${POINTS.oppDone}</button></div>
    </div>` : '';

  const holds = b.holdOff.map((h) => `<div class="card soft">
      <div class="kicker">Not yet</div><h3>${esc(h.o.name)}</h3>
      <p class="small">Chance it goes well today: <b>${pct(h.e.success)}</b>. ${h.prep.weeks == null ? 'Prep alone will not fix this soon.' : `About <b>${h.prep.weeks} weeks</b> of focused prep turns the ratio good.`}</p>
      ${h.o.hardGate ? `<p class="small"><span class="chip red">Gate</span> ${esc(h.o.hardGate)}</p>` : ''}
    </div>`).join('');

  const done = b.sessionsToday.filter((s) => s.checked).length;
  return `
    <div class="grid-2">
      <div>
        <div class="card butler">
          <div class="kicker">${esc(date)}${path ? ` · week ${b.week} of the ${esc(path.name)} plan` : ''}</div>
          <h1 id="butler-h">${esc(lines[0])}</h1>
          <div id="butler-body">${lines.slice(1).map((l) => `<p>${esc(l)}</p>`).join('')}</div>
        </div>
        <div class="section-head" style="margin-top:22px"><h2>Today</h2><span class="mono small muted">${done}/${b.sessionsToday.length} sessions</span></div>
        ${agenda}
        ${!st.adopted ? `<div class="card" style="margin-top:18px"><div class="kicker">No plan yet</div><h3>Pick a path and buy its resume</h3><p class="small">Your days fill in once you adopt a target resume. Nothing gets signed up for you.</p><button class="btn red" data-action="goto" data-tab="paths">See the paths</button></div>` : ''}
      </div>
      <div style="display:grid; gap:16px; align-content:start">
        ${spotlight}
        ${holds}
        <div class="card soft"><div class="kicker">How points work</div>
          <p class="small">Sessions +${POINTS.session}, finishing a task +${POINTS.taskDone}, doing an opportunity +${POINTS.oppDone}, adopting a resume +${POINTS.adopt}. Points never go down. Skipping a day costs nothing.</p></div>
      </div>
    </div>`;
}

function viewPaths() {
  const st = store.get(), s = skills();
  return `
    <div class="section-head"><h1>Career paths</h1><span class="mono small muted">Readiness vs. a competitive candidate</span></div>
    <p class="muted" style="max-width:680px">Each path has a sample resume you could truthfully have if you did its plan. Buy one and your schedule rebuilds around it. Edit it later and the plan follows.</p>
    <div class="grid-cards" style="margin-top:16px">
      ${paths.map((p) => {
        const r = M.readiness(s, p.target);
        const done = st.done;
        const wk = M.weeksToReady(s, p.tasks, p.target, done);
        const end = M.readiness(M.projectSkills(s, p.tasks, 999, done), p.target);
        const adopted = st.adopted?.pathId === p.id;
        return `<div class="card lift path-card">
          ${adopted ? '<span class="chip red adopted-flag" style="background:var(--paper)">Your plan</span>' : ''}
          <h2>${esc(p.name)}</h2><div class="dist">${M.distanceLabel(r)}</div>
          <p class="small" style="margin-top:8px">${esc(p.blurb)}</p>
          <div class="stat-row" style="grid-template-columns:80px 1fr 44px"><span class="label small">Now</span>${meter(r * 100, 100, r > 0.75 ? 'great' : r > 0.55 ? 'good' : r > 0.4 ? 'meh' : 'bad', 90)}<span class="val">${pct(r)}</span></div>
          <div class="stat-row" style="grid-template-columns:80px 1fr 44px"><span class="label small">After plan</span>${meter(end * 100, 100, 'great', 90)}<span class="val">${pct(end)}</span></div>
          <p class="mono small muted">${wk != null ? `Competitive around week ${wk}` : `Plan gets you to ${pct(end)}; more needed after`} · ${M.planLength(p.tasks)}-week plan</p>
          <div class="btn-row"><button class="btn ${adopted ? '' : 'red'}" data-action="resume" data-id="${p.id}">${adopted ? 'Open my resume' : 'See sample resume'}</button></div>
        </div>`;
      }).join('')}
    </div>
    ${st.adopted ? planSection() : ''}`;
}

function planSection() {
  const st = store.get();
  const tasks = store.tasks();
  const path = pathById(st.adopted.pathId);
  const len = Math.max(M.planLength(tasks), 1);
  const now = currentWeek();
  const ticks = [];
  for (let w = 0; w <= len; w += Math.max(1, Math.round(len / 8))) ticks.push(w);
  return `<hr class="rule" />
    <div class="section-head"><h2>Your plan: ${esc(path.name)}</h2><span class="mono small muted">week ${now} · ${M.weeklyHours(tasks, now)} h this week</span></div>
    <div class="gantt">
      <div class="g-axis"><span></span><div class="ticks">${ticks.map((w) => `<span style="left:${(w / len) * 100}%">wk ${w + 1}</span>`).join('')}</div></div>
      ${tasks.map((t, i) => {
        const left = ((t.start - 1) / len) * 100, width = (t.weeks / len) * 100;
        const isDone = !!st.done[t.id];
        return `<div class="g-row"><div class="g-label ${isDone ? 'done' : ''}" title="${esc(t.title)}">${esc(t.title)}</div>
          <div class="g-track">${i === 0 ? `<div class="g-now" style="left:${Math.min(100, ((now - 1) / len) * 100)}%"></div>` : ''}
          <div class="g-bar ${esc(t.kind)} ${isDone ? 'done' : ''}" style="left:${left}%;width:${width}%;animation-delay:${i * 40}ms" title="${t.hpw} h/week for ${t.weeks} weeks"></div></div></div>`;
      }).join('')}
    </div>
    <div class="section-head" style="margin-top:22px"><h3>Finish a task</h3><span class="mono small muted">+${POINTS.taskDone} and your skill scores go up</span></div>
    <div class="grid-cards">${tasks.filter((t) => !st.done[t.id]).slice(0, 12).map((t) => `
      <div class="card soft"><h3 style="font-size:16px">${esc(t.title)}</h3>
        <p class="mono small muted">weeks ${t.start}–${t.start + t.weeks - 1} · ${t.hpw} h/wk · ${Object.entries(t.gains || {}).map(([d, g]) => `+${g} ${DIMENSIONS[d]?.label.split(' ')[0].toLowerCase() || d}`).join(', ')}</p>
        <button class="btn small" data-action="task-done" data-task="${esc(t.id)}">Done</button></div>`).join('')}
    </div>`;
}

function resumeModal(pathId) {
  const st = store.get();
  const p = pathById(pathId);
  const adopted = st.adopted?.pathId === pathId;
  const bullets = adopted ? st.adopted.bullets : p.resume;
  const tasks = adopted ? store.tasks() : p.tasks;
  const taskById = Object.fromEntries([...p.tasks, ...(adopted ? st.adopted.customTasks : [])].map((t) => [t.id, t]));
  const sections = [...new Set(['Education', ...bullets.map((b) => b.section)])];
  const body = sections.map((sec) => {
    const items = bullets.filter((b) => b.section === sec);
    if (!items.length) return '';
    const groups = [];
    for (const b of items) {
      const key = b.org ? `${b.org}|${b.role || ''}` : `_${b.id}`;
      let g = groups.find((x) => x.key === key);
      if (!g) groups.push(g = { key, org: b.org, role: b.role, items: [] });
      g.items.push(b);
    }
    return `<div class="r-section">${esc(sec)}</div>${groups.map((g) => `
      ${g.org ? `<div class="r-item"><span><span class="r-org">${esc(g.org)}</span>${g.role ? ` — <i>${esc(g.role)}</i>` : ''}</span><span class="small muted"></span></div>` : ''}
      ${g.items.map((b) => {
        const ts = (b.tasks || []).map((id) => taskById[id]).filter(Boolean);
        const when = ts.length ? `by wk ${Math.max(...ts.map((t) => t.start + t.weeks - 1))}` : b.custom ? 'custom' : 'have it';
        return `<div class="r-bullet" data-bullet="${esc(b.id)}"><span class="txt" ${adopted ? 'contenteditable="true" spellcheck="true"' : ''} data-bullet="${esc(b.id)}">${esc(b.text)}</span>
          <span class="needs" title="${esc(ts.map((t) => t.title).join(' · '))}">${esc(when)}</span>
          ${adopted ? `<button class="x" data-action="rm-bullet" data-id="${esc(b.id)}" aria-label="Remove bullet">×</button>` : ''}</div>`;
      }).join('')}`).join('')}`;
  }).join('');

  const hours = Math.max(...Array.from({ length: M.planLength(tasks) }, (_, i) => M.weeklyHours(tasks, i + 1)), 0);
  const profile = st.profile;
  const html = `<div class="modal-back" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true">
    <div class="modal-head"><div><div class="kicker">${adopted ? 'Your resume' : 'Sample target resume'}</div><h2>${esc(p.name)}</h2></div>
      <button class="icon-btn" data-action="close-modal" aria-label="Close">✕</button></div>
    <div class="resume" id="resume">
      ${adopted ? '<div class="stamp">Adopted</div>' : ''}
      <div class="r-name">${esc(profile.name)}</div>
      <div class="r-contact">${esc(profile.school)} · Class of ${esc(profile.gradYear)} (placeholder) · email · linkedin</div>
      ${body}
      ${adopted ? `<div style="margin-top:16px; display:flex; gap:8px"><select id="new-sec">${['Experience', 'Leadership', 'Projects', 'Skills'].map((s) => `<option>${s}</option>`).join('')}</select>
        <input type="text" id="new-bullet" placeholder="Add a line you want to be true…" style="flex:1" /><button class="btn small" data-action="add-bullet">Add</button></div>` : ''}
    </div>
    <p class="small muted" style="margin-top:14px">Red notes show the week each line becomes true if you follow the plan. Peak load: <b>${hours} h/week</b> on top of classes.${adopted ? ' Click any line to edit it. Removing a line removes the tasks behind it.' : ''}</p>
    <div class="btn-row" style="margin-top:12px; justify-content:flex-end">
      ${adopted ? `<button class="btn ghost" data-action="unadopt">Drop this plan</button><button class="btn" data-action="close-modal">Done</button>`
        : `${st.adopted ? `<span class="small muted">Buying this replaces your ${esc(pathById(st.adopted.pathId).name)} plan. Points stay.</span>` : ''}
           <button class="btn red big" data-action="adopt" data-id="${p.id}">Buy this resume · +${POINTS.adopt}</button>`}
    </div></div></div>`;
  $('#modal-root').innerHTML = html;
  sound.play('open');
}

function closeModal() {
  if (!$('#modal-root').innerHTML) return;
  $('#modal-root').innerHTML = '';
  sound.play('close');
  render();
}

function viewOpps() {
  const st = store.get(), s = skills(), L = lens();
  const kinds = ['all', 'club', 'event', 'program', 'internship', 'posting', 'skill'];
  const hrs = st.profile.weeklyPrepHours || 8;
  const rows = opportunities
    .filter((o) => ui.oppKind === 'all' || o.kind === ui.oppKind)
    .map((o) => ({ o, e: M.evaluate(s, o, L), w: M.weeksToGood(s, o, L, hrs, 78) }))
    .sort((a, b) => b.e.ratio - a.e.ratio);
  return `
    <div class="section-head"><h1>Opportunities</h1><span class="mono small muted">${rows.length} items · Rutgers research checked 2026-12-20</span></div>
    <div class="filters">
      <div class="seg">${kinds.map((k) => `<button aria-pressed="${ui.oppKind === k}" data-action="kind" data-k="${k}">${k}</button>`).join('')}</div>
      <label class="mono small">Value for <select id="lens">${paths.map((p) => `<option value="${p.id}" ${p.id === L ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
    </div>
    <p class="small muted">Ratio = return × chance it goes well ÷ effort, scored for you today. "Good in" assumes you put all ${hrs} prep hours a week toward that one thing. The red dashed line on each curve is where the ratio turns good.</p>
    <div>${rows.map(({ o, e, w }) => {
      const done = st.oppsDone[o.id];
      const r = o.research?.estimates;
      const date = Object.entries(o.dates || {}).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join(' · ');
      return `<div class="opp ${ui.openOpp === o.id ? 'open' : ''}" data-action="opp-toggle" data-id="${esc(o.id)}">
        <div><div class="name">${esc(o.name)}</div>
          <div class="meta"><span class="chip">${esc(o.kind)}</span>${o.hardGate ? `<span class="chip red">${esc(o.hardGate)}</span>` : ''}${o.safe ? '<span class="chip green">low stakes</span>' : ''}${done ? '<span class="chip brass">done</span>' : ''}</div></div>
        <div><div class="stat-row" style="grid-template-columns:1fr 34px; margin:0">${meter(e.ratio, 70, e.band.key)}<span class="val band ${e.band.key}">${Math.round(e.ratio)}</span></div>
          <div class="nums">${pct(e.success)} chance · ~${Math.round(e.effort)} h · return ${e.ret}/10</div></div>
        <div>${sparkline(w.curve.slice(0, Math.max(8, (w.weeks ?? 40) + 4)))}<div class="nums">${w.weeks === 0 ? 'Good now' : w.weeks == null ? 'Not good within 78 wks' : `Good in ~${w.weeks} wks`}</div></div>
        <div class="btn-row">${done ? '' : `<button class="btn small ghost" data-action="opp-done" data-id="${esc(o.id)}">Did it</button>`}</div>
        <div class="notes">
          ${o.org ? `<p><b>${esc(o.org)}</b>${o.pay ? ` · ${esc(o.pay)}` : ''}${o.location ? ` · ${esc(o.location)}` : ''}${o.classYear ? ` · ${esc(o.classYear)}` : ''}</p>` : ''}
          ${o.research?.facts?.what ? `<p>${esc(o.research.facts.what)}</p>` : ''}
          ${o.outcome ? `<p><i>Useful outcome:</i> ${esc(o.outcome)}</p>` : ''}
          ${o.prep?.length ? `<p><i>Prep:</i> ${o.prep.map(esc).join(' · ')}</p>` : ''}
          ${date ? `<p class="mono small">${esc(date)}</p>` : ''}
          ${o.notes ? `<p class="small">${esc(o.notes)}</p>` : ''}
          ${r ? `<p class="mono small muted">Research estimate (not sourced): ${pct(r.success_prob_now)} chance now, ${r.weeks_to_ready} weeks to ready, effort ${r.effort}/10, return ${r.career_return}/10</p>` : ''}
          ${safeUrl(o.url) ? `<p><a href="${esc(safeUrl(o.url))}" target="_blank" rel="noopener">Source / page ↗</a></p>` : ''}
        </div>
      </div>`;
    }).join('')}</div>`;
}

function viewProfile() {
  const st = store.get(), p = st.profile, s = skills();
  return `
    <div class="grid-2">
      <div>
        <div class="section-head"><h1>${esc(p.name)}</h1><span class="mono small muted">${esc(p.school)}</span></div>
        <div class="placeholder-note">Most numbers here are placeholders until your transcript and the mock firm interview come in. Sliders are for correcting guesses, not for flattering yourself.</div>
        ${Object.entries(DIMENSIONS).map(([k, d]) => {
          const v = Math.round(s[k] ?? 0);
          const src = k === 'academics' ? p.sources.gpa : p.sources[k];
          return `<div class="stat-row" style="grid-template-columns:150px 1fr 40px" title="${esc(d.hint)}">
            <span class="label">${esc(d.label)}${src && /placeholder|guess/.test(src) ? ' <span class="chip placeholder">guess</span>' : ''}</span>
            ${k === 'academics' ? meter(v, 100, 'meh') : `<input class="slider" type="range" min="0" max="100" value="${v}" data-skill="${k}" />`}
            <span class="val">${v}</span></div>`;
        }).join('')}
        <div class="btn-row" style="margin-top:12px">
          <label class="mono small">GPA <input type="number" id="gpa" min="0" max="4" step="0.01" value="${esc(p.gpa)}" style="width:80px" /></label>
          <label class="mono small">Prep hours/week <input type="number" id="prep" min="1" max="40" value="${esc(p.weeklyPrepHours)}" style="width:70px" /></label>
          <label class="mono small">Name <input type="text" id="pname" value="${esc(p.name)}" style="width:150px" /></label>
        </div>
        <hr class="rule" />
        <div class="section-head"><h2>Fixed schedule</h2><span class="mono small muted">classes, work, anything not negotiable</span></div>
        <ul class="agenda">${(p.schedule || []).map((c, i) => `<li class="fixed"><span class="time">${DAYS[c.day]} ${esc(c.start)}</span><span class="what">${esc(c.label)} <small>until ${esc(c.end)}</small></span><button class="btn small ghost" data-action="rm-class" data-i="${i}">Remove</button></li>`).join('')}</ul>
        <div class="btn-row" style="margin-top:10px">
          <select id="c-day">${DAYS.map((d, i) => `<option value="${i}">${d}</option>`).join('')}</select>
          <input type="time" id="c-start" value="10:00" /><input type="time" id="c-end" value="11:20" />
          <input type="text" id="c-label" placeholder="Label" style="width:160px" />
          <button class="btn small" data-action="add-class">Add</button>
        </div>
      </div>
      <div style="display:grid; gap:16px; align-content:start">
        <div class="card"><div class="kicker">Plug in results</div><h3>Import assessment</h3>
          <p class="small">Paste the JSON from the mock interview or your transcript summary, for example <code class="mono small">{"skills":{"communication":31},"gpa":2.84,"source":"mock-interview"}</code></p>
          <textarea id="import-json" placeholder='{"skills": {...}, "gpa": 2.9, "source": "..."}'></textarea>
          <div class="btn-row" style="margin-top:8px"><button class="btn small" data-action="import">Import · +${POINTS.import}</button><button class="btn small ghost" data-action="export">Copy my data</button></div>
        </div>
        <div class="card soft"><div class="kicker">Ledger</div><h3>${st.points.toLocaleString()} points</h3>
          <ul class="log">${st.log.slice(0, 40).map((l) => `<li><span>${esc(l.what)}</span><b>+${l.pts}</b></li>`).join('') || '<li class="muted">Nothing yet. Check off a session on Today.</li>'}</ul></div>
        <div class="card soft"><div class="kicker">Not built yet, on purpose</div>
          <p class="small">Auto-apply, email, LinkedIn and Indeed connections send things in your name, so they wait for your go-ahead. See INTEGRATIONS.md in the repo.</p>
          <button class="btn small ghost" data-action="reset">Reset everything</button></div>
      </div>
    </div>`;
}

// ---------- render ----------
function render() {
  document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === ui.tab)));
  const v = $('#view');
  v.innerHTML = ({ today: viewToday, paths: viewPaths, opps: viewOpps, profile: viewProfile }[ui.tab] || viewToday)();
  v.style.animation = 'none'; void v.offsetWidth; v.style.animation = '';
  $('#mute').innerHTML = sound.isMuted() ? speakerOff : speakerOn;
  $('#dateline').textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  if (ui.tab === 'today' && !ui.typed) { ui.typed = true; typeButler(); }
}

function typeButler() {
  const body = $('#butler-body');
  if (!body || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const paras = [...body.querySelectorAll('p')];
  const texts = paras.map((p) => p.textContent);
  paras.forEach((p) => (p.textContent = ''));
  let pi = 0, ci = 0;
  const step = () => {
    if (pi >= paras.length) return;
    paras[pi].textContent = texts[pi].slice(0, ++ci);
    if (ci >= texts[pi].length) { pi++; ci = 0; setTimeout(step, 180); } else setTimeout(step, 12);
  };
  step();
}

function go(tab) {
  if (tab === ui.tab) return;
  ui.tab = tab; history.replaceState(null, '', `#${tab}`);
  sound.play('page'); render();
}

// ---------- events ----------
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-action]');
  if (!a) return;
  const act = a.dataset.action;
  const st = store.get();
  if (act === 'close-modal' && e.target !== a && a.classList.contains('modal-back')) return; // clicks inside modal
  switch (act) {
    case 'goto': go(a.dataset.tab); break;
    case 'session': {
      const day = ymd(new Date());
      const pts = store.toggleSession(a.dataset.task, day);
      if (pts) { sound.play('check'); award(pts, e); } else sound.play('tap');
      render(); break;
    }
    case 'task-done': {
      const t = store.tasks().find((x) => x.id === a.dataset.task);
      if (!t) break;
      sound.play('check'); setTimeout(() => sound.play('unlock'), 250);
      award(store.completeTask(t), e); render(); break;
    }
    case 'opp-done': {
      e.stopPropagation();
      const o = oppById(a.dataset.id);
      sound.play('check'); award(store.completeOpp(o), e); render(); break;
    }
    case 'opp-open': ui.openOpp = a.dataset.id; ui.oppKind = 'all'; go('opps'); setTimeout(() => document.querySelector('.opp.open')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); break;
    case 'opp-toggle': if (e.target.closest('a,button')) break; ui.openOpp = ui.openOpp === a.dataset.id ? null : a.dataset.id; sound.play('tap'); render(); break;
    case 'kind': ui.oppKind = a.dataset.k; sound.play('tap'); render(); break;
    case 'resume': resumeModal(a.dataset.id); break;
    case 'close-modal': closeModal(); break;
    case 'adopt': {
      const pts = store.adopt(a.dataset.id);
      resumeModal(a.dataset.id);
      const stamp = $('.stamp'); stamp?.classList.add('slam');
      sound.play('stamp');
      setTimeout(() => { $('#resume')?.classList.add('shake'); }, 200);
      award(pts, e);
      toast('Plan adopted. Your Today page now runs on it.');
      break;
    }
    case 'unadopt': store.unadopt(); closeModal(); toast('Plan dropped. Your points stay.'); break;
    case 'rm-bullet': store.removeBullet(a.dataset.id); sound.play('tap'); resumeModal(st.adopted.pathId); break;
    case 'add-bullet': {
      const txt = $('#new-bullet').value.trim();
      if (!txt) { sound.play('error'); break; }
      store.addBullet($('#new-sec').value, txt, currentWeek());
      sound.play('check'); resumeModal(st.adopted.pathId); break;
    }
    case 'add-class': {
      const c = { day: Number($('#c-day').value), start: $('#c-start').value, end: $('#c-end').value, label: $('#c-label').value.trim() || 'Class' };
      if (!c.start || !c.end || c.end <= c.start) { sound.play('error'); break; }
      store.updateProfile({ schedule: [...st.profile.schedule, c].sort((x, y) => x.day - y.day || x.start.localeCompare(y.start)) });
      sound.play('tap'); render(); break;
    }
    case 'rm-class': store.updateProfile({ schedule: st.profile.schedule.filter((_, i) => i !== Number(a.dataset.i)) }); sound.play('tap'); render(); break;
    case 'import': {
      try {
        const obj = JSON.parse($('#import-json').value);
        sound.play('stamp'); award(store.importAssessment(obj), e); render(); toast('Imported. Every score and ratio just updated.');
      } catch { sound.play('error'); toast('That is not valid JSON.'); }
      break;
    }
    case 'export': navigator.clipboard?.writeText(store.exportJSON()); sound.play('tap'); toast('Copied your data to the clipboard.'); break;
    case 'reset': if (confirmReset()) { store.reset(); shownPoints = 0; skyline.set(0, { animate: false }); updateCaption(); countUp(); render(); } break;
  }
});

// in-page confirm instead of a blocking dialog
let resetArmed = 0;
function confirmReset() {
  if (Date.now() - resetArmed < 4000) return true;
  resetArmed = Date.now(); toast('Click reset again to wipe everything, points included.'); sound.play('error');
  return false;
}

document.addEventListener('focusout', (e) => {
  const t = e.target.closest?.('.txt[contenteditable="true"]');
  if (t) { store.editBullet(t.dataset.bullet, t.textContent.trim()); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Enter' && e.target.matches?.('.txt[contenteditable="true"]')) { e.preventDefault(); e.target.blur(); sound.play('tap'); }
  if (e.key === 'Enter' && e.target.id === 'new-bullet') $('[data-action="add-bullet"]')?.click();
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.skill) { store.updateProfile({ skills: { [t.dataset.skill]: Number(t.value) }, sources: { ...store.get().profile.sources, [t.dataset.skill]: 'edited by you' } }); sound.play('tap'); render(); }
  if (t.id === 'gpa') { const g = Number(t.value); if (g >= 0 && g <= 4) { store.updateProfile({ gpa: g, sources: { ...store.get().profile.sources, gpa: 'entered by you' } }); sound.play('tap'); render(); } }
  if (t.id === 'prep') { store.updateProfile({ weeklyPrepHours: Math.max(1, Number(t.value) || 8) }); render(); }
  if (t.id === 'pname') { store.updateProfile({ name: t.value.trim() || 'Ayaan Shah' }); render(); }
  if (t.id === 'lens') { ui.oppLens = t.value; sound.play('tap'); render(); }
});
document.addEventListener('input', (e) => {
  if (e.target.dataset?.skill) e.target.closest('.stat-row').querySelector('.val').textContent = e.target.value;
});

document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => go(t.dataset.tab)));
$('#mute').addEventListener('click', () => { sound.setMuted(!sound.isMuted()); if (!sound.isMuted()) sound.play('tap'); render(); });

// first visit of the day: small reward for reading the briefing
const briefPts = store.markBriefingSeen(ymd(new Date()));
updateCaption();
render();
if (briefPts) setTimeout(() => { skyline.set(store.get().points); countUp(); }, 600);
$('#points').textContent = shownPoints.toLocaleString();

// expose for the interview / research threads to call from the console
window.careerLedger = { store, importAssessment: (o) => { const p = store.importAssessment(o); award(p); render(); return p; } };
