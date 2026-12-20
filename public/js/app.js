// Career Ledger UI. Vanilla ES modules, no build step.
import { store, POINTS, ACHIEVEMENTS } from './store.js';
import { startSync, desktopInstall } from './sync.js';
import { sound } from './sound.js';
import { Skyline, PER_BUILDING } from './skyline.js';
import { paths } from './data/paths.js';
import { opportunities, LENSES } from './data/opportunities.js';
import { DIMENSIONS, BENCHMARKS, MOVES } from './data/profile.js';
import * as M from './model.js';
import { buildDay, butlerLines, ymd, weekOf } from './briefing.js';
import school from './data/school-data.js';
import { VERDICTS } from './school.js';
import { availableSuggestions, lockedSuggestions, preview, toText, toDocHtml, unbacked } from './resume.js';
import { SPRINTS, sprintById, heatOf, heatColor, heatLabel, sprintPoints, stepPoints } from './data/sprints.js';
import { init as initJobs, viewJobs, onAction as jobAction, onChange as jobChange } from './applier-ui.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (x) => `${Math.round(x * 100)}%`;
const safeUrl = (u) => (/^https:\/\//.test(u || '') ? u : null);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ui = { openSprint: null, exportArmed: 0, tab: location.hash.slice(1) || 'today', oppKind: 'all', oppLens: null, openOpp: null, typed: false, saveMode: 'local' };
const DISTRICTS = ['Empty lot', 'Corner shop', 'Main Street', 'Old Town', 'Midtown', 'Financial District', 'Skyline', 'Metropolis'];
const district = (n) => DISTRICTS[Math.min(DISTRICTS.length - 1, Math.floor(Math.sqrt(n) * 1.3))];

// ---------- helpers ----------
function lens() { return ui.oppLens || (store.get().finesse ? 'finesse' : store.get().adopted?.pathId || 'ib'); }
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
  const r = ev?.target?.getBoundingClientRect?.();
  const x = r ? r.left + r.width / 2 : innerWidth / 2, y = r ? r.top : innerHeight / 2;
  if (pts) floatPoints(pts, x, y);
  fanfare(x, y);
  countUp();
  skyline.set(store.get().points);
  updateCaption();
}

// Turns store events into visible, audible moments.
function fanfare(x, y) {
  const evs = store.takeEvents();
  let k = 0;
  for (const e of evs) {
    if (e.type === 'gain') {
      const lab = DIMENSIONS[e.dim]?.label || e.dim;
      setTimeout(() => pill(`+${e.amount} ${lab}`, x, y - 34 - k * 0), 180 + k * 160); k++;
    }
    if (e.type === 'combo') pill(`Combo ×${e.n} · +${e.extra}`, x + 60, y + 10, 'combo');
    if (e.type === 'line') setTimeout(() => { sound.play('unlock'); toast(`${DIMENSIONS[e.dim]?.label} just passed the ${e.label} line. +${POINTS.skillLine}`); }, 500);
    if (e.type === 'achievement') setTimeout(() => stampMoment(e.a), 900);
  }
}

function pill(text, x, y, cls = '') {
  const el = document.createElement('div');
  el.className = `gain-pill ${cls}`; el.textContent = text;
  el.style.left = `${Math.max(70, Math.min(innerWidth - 70, x))}px`; el.style.top = `${y}px`;
  $('#fx').appendChild(el); setTimeout(() => el.remove(), 1700);
  if (!cls) sound.play('coin', { i: 12 });
}

function stampMoment(a) {
  const el = document.createElement('div');
  el.className = 'stamp-moment';
  el.innerHTML = `<div class="stamp-card"><div class="stamp-ring slam"><span>${esc(a.name)}</span></div><p>${esc(a.desc)}</p><p class="mono small">+${POINTS.achievement} · stamped in your ledger</p></div>`;
  document.body.appendChild(el);
  sound.play('stamp'); setTimeout(() => sound.play('levelup'), 250);
  const kill = () => el.remove();
  el.addEventListener('click', kill); setTimeout(kill, 2600);
}

function fireworks() {
  for (let b = 0; b < 5; b++) setTimeout(() => {
    const x = innerWidth * (0.2 + Math.random() * 0.6), y = innerHeight * (0.2 + Math.random() * 0.3);
    for (let i = 0; i < 18; i++) {
      const d = document.createElement('div');
      d.className = 'spark-dot big';
      const a = (Math.PI * 2 * i) / 18, r = 60 + Math.random() * 70;
      d.style.left = `${x}px`; d.style.top = `${y}px`;
      d.style.background = ['#d9ad52', '#9b2c2c', '#3f6b45', '#1f2a3a'][i % 4];
      d.style.setProperty('--dx', `${Math.cos(a) * r}px`); d.style.setProperty('--dy', `${Math.sin(a) * r + 30}px`);
      $('#fx').appendChild(d); setTimeout(() => d.remove(), 900);
    }
    sound.play('coin', { i: 6 + b * 3 });
  }, b * 220);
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
  $('#skyline-caption').innerHTML = `${district(n)} · <b>${n}</b> building${n === 1 ? '' : 's'} · next in <b>${next}</b> pts`;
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
          <div class="btn-row" style="margin-top:10px"><button class="btn small ${lens() === 'finesse' ? 'red' : 'ghost butler-ghost'}" data-action="finesse">${lens() === 'finesse' ? 'Finesse mode on' : 'Turn on Finesse mode'}</button></div>
        </div>
        <div class="section-head" style="margin-top:22px"><h2>Today</h2><span class="mono small muted">${done}/${b.sessionsToday.length} sessions</span></div>
        ${agenda}
        ${!st.adopted ? `<div class="card" style="margin-top:18px"><div class="kicker">No plan yet</div><h3>Pick a path and buy its resume</h3><p class="small">Your days fill in once you adopt a target resume. Nothing gets signed up for you.</p><button class="btn red" data-action="goto" data-tab="paths">See the paths</button></div>` : ''}
      </div>
      <div style="display:grid; gap:16px; align-content:start">
        ${schoolTodayCard()}
        ${movesCard(3)}
        ${spotlight}
        ${holds}
        <div class="card soft"><div class="kicker">How points work</div>
          <p class="small">Sessions +${POINTS.session}, finishing a task +${POINTS.taskDone}, doing an opportunity +${POINTS.oppDone}, adopting a resume +${POINTS.adopt}. Points never go down. Skipping a day costs nothing.</p></div>
      </div>
    </div>`;
}

function movesCard(limit) {
  const st = store.get();
  const left = MOVES.filter((m) => !st.moves[m.id]);
  if (!left.length) return '';
  const list = limit ? left.slice(0, limit) : left;
  return `<div class="card lift moves">
    <div class="kicker">Biggest moves for your profile · ${MOVES.length - left.length}/${MOVES.length} made</div>
    ${list.map((m) => `<div class="move"><div><b>${esc(m.title)}</b>
      <div class="mono small muted">${m.weeks ? `~${m.weeks} wk` : 'today'} · ${Object.entries(m.gains).map(([d, g]) => `+${g} ${esc(DIMENSIONS[d]?.label || d)}`).join(', ') || 'rescore'} · +${m.pts} pts</div>
      ${m.why ? `<div class="small muted">${esc(m.why)}</div>` : ''}</div>
      ${m.id.startsWith('resume-') ? `<button class="btn small red" data-action="goto" data-tab="resume">Fix it</button>` : `<button class="btn small" data-action="move" data-id="${m.id}">Done</button>`}</div>`).join('')}
    ${limit && left.length > limit ? `<button class="btn small ghost" data-action="goto" data-tab="profile">All ${left.length} moves</button>` : ''}
  </div>`;
}

function viewResume() {
  const st = store.get(), r = st.resume, steps = st.sprintSteps || {}, made = st.materialized || {};
  const sugs = availableSuggestions(r, st);
  const locked = lockedSuggestions(st);
  const top = sugs[0];
  const c = r.contact;
  const weak = Object.fromEntries(unbacked(r, st.verified || {}).map((u) => [u.id, u]));
  const badge = (u) => { const sp = sprintById(u.sprint), p = heatOf(sp, steps);
    return `<button class="backit" style="--heat:${heatColor(p)}" data-action="sp-open" data-id="${sp.id}" title="Do the sprint so you can defend this line">Back it up · ${Math.round(p * 100)}%</button>`; };
  const field = (k, ph) => `<span class="cfield" contenteditable="true" data-contact="${k}" data-ph="${esc(ph)}">${esc(c[k])}</span>`;
  const paper = `<div class="resume real" id="real-resume">
    <div class="r-head"><div class="r-name2">${field('name', 'Your name')}</div><div class="r-addr">${field('line1', 'Street address')}<br>${field('line2', 'City, State ZIP')}</div></div>
    <div class="r-head r-sub">${field('email', 'email')}<span>${field('phone', 'phone')}</span></div>
    ${r.sections.filter((sec) => sec.items.length).map((sec) => `${sec.title ? `<div class="r-section u">${esc(sec.title)}</div>` : '<div class="r-gap"></div>'}
      ${sec.items.map((it) => `<div class="r-block${weak[it.id] ? ' unbacked' : ''}${Object.values(made).length && SPRINTS.some((x) => made[x.id] && x.item?.id === it.id) ? ' madereal' : ''}" data-item="${esc(it.id)}">
        ${it.org ? `<div class="r-item"><b>${esc(it.org)}${weak[it.id] ? ' ' + badge(weak[it.id]) : ''}</b><b>${esc(it.where)}</b></div><div class="r-item"><i>${esc(it.role)}</i><i>${esc(it.dates)}</i></div>` : ''}
        ${it.bullets.map((b) => `<div class="r-bullet${weak[b.id] ? ' unbacked' : ''}" data-bid="${esc(b.id)}"><span class="txt" contenteditable="true" data-item="${esc(it.id)}" data-bullet="${esc(b.id)}" data-real="1">${esc(b.text)}</span>${weak[b.id] ? badge(weak[b.id]) : ''}
          <button class="x" data-action="rr-rm" data-item="${esc(it.id)}" data-id="${esc(b.id)}" aria-label="Remove line">×</button></div>`).join('')}
        <button class="addline" data-action="rr-add" data-item="${esc(it.id)}">+ line</button>
      </div>`).join('')}`).join('')}
  </div>`;

  // possible lines: translucent, heat colored, click to open
  const open = ui.openSprint;
  const live = SPRINTS.filter((sp) => !made[sp.id]);
  const ghost = (sp) => {
    const p = heatOf(sp, steps), col = heatColor(p), isOpen = open === sp.id;
    const cl = sp.steps.filter((x) => x.who === 'claude'), you = sp.steps.filter((x) => x.who === 'you');
    const pct = Math.round(p * 100);
    const preview = sp.item ? `<div class="g-org">${esc(sp.item.org)}</div><div class="g-role">${esc(sp.item.role)}</div>${sp.item.bullets.map((b) => `<div class="g-b">• ${esc(b.text)}</div>`).join('')}`
      : `<div class="g-b">• ${esc(sp.bulletAdd.bullet.text)}</div>`;
    const stepRow = (x) => {
      const done = !!steps[x.id], blocked = x.needs && !made[x.needs] && !sprintById(x.needs).steps.filter((y) => y.who === 'claude').every((y) => steps[y.id]);
      return `<div class="sp-step ${x.who}${done ? ' done' : ''}">
        <button class="sp-check" data-action="sp-step" data-id="${x.id}" aria-label="Mark done">${done ? '✓' : ''}</button>
        <div class="sp-body"><div><span class="who ${x.who}">${x.who === 'claude' ? 'Claude Code' : 'You'}</span> ${esc(x.t)} <span class="mono small muted">${x.h}h · +${stepPoints(x)}</span></div>
          ${x.why ? `<div class="small muted">${esc(x.why)}</div>` : ''}
          ${blocked ? `<div class="small muted">Easier after the ${esc(sprintById(x.needs).title)} build.</div>` : ''}
          <div class="btn-row tight">${x.prompt ? `<button class="btn small" data-action="sp-prompt" data-id="${x.id}">Copy prompt for Claude Code</button>` : ''}${x.link ? `<a class="btn small ghost" href="${esc(x.link)}" target="_blank" rel="noopener">Open site</a>` : ''}</div>
        </div></div>`;
    };
    return `<div class="ghost-line${isOpen ? ' open' : ''}" style="--heat:${col};--p:${p.toFixed(2)}" data-action="sp-open" data-id="${sp.id}">
      <div class="g-top"><span class="chip">${esc(sp.kind)}</span><b>${esc(sp.title)}</b><span class="heat-tag">${heatLabel(p)} · ${pct}%</span></div>
      <div class="heatbar"><i style="width:${pct}%"></i></div>
      <div class="g-preview">${preview}</div>
      ${isOpen ? `<div class="sp-detail" data-stop="1">
        <p class="small">${esc(sp.hook)}</p>
        <div class="attrs">
          <div><span class="kicker">Helps for</span>${sp.attrs.hits.map((h) => `<span class="chip">${esc(h)}</span>`).join(' ')}</div>
          <div><span class="kicker">Odds</span>${esc(sp.attrs.odds)}</div>
          <div><span class="kicker">Pay</span>${esc(sp.attrs.pay)}</div>
          <div><span class="kicker">In interviews</span>${esc(sp.attrs.interview)}</div>
          <div><span class="kicker">Your time</span>${you.reduce((a, x) => a + x.h, 0)}h you · ${cl.reduce((a, x) => a + x.h, 0)}h Claude Code</div>
          <div><span class="kicker">Pays</span>+${sprintPoints(sp)} when it goes on</div>
        </div>
        ${sp.steps.map(stepRow).join('')}
        ${p >= 1 ? `<button class="btn red big makereal" data-action="sp-real" data-id="${sp.id}">Make it real · +${sprintPoints(sp)}</button>` : `<div class="small muted">Finish every step and this line slides onto your resume${sp.verifies ? ' and the "Back it up" tag comes off' : ''}.</div>`}
      </div>` : ''}
    </div>`;
  };

  // queues: next human step and next Claude Code step for each sprint
  const nextOf = (sp, who) => sp.steps.find((x) => x.who === who && !steps[x.id]);
  const order = [...live].sort((a, b) => heatOf(b, steps) - heatOf(a, steps));
  const yourQ = order.map((sp) => ({ sp, x: nextOf(sp, 'you') })).filter((q) => q.x).slice(0, 5);
  const botQ = order.map((sp) => ({ sp, x: nextOf(sp, 'claude') })).filter((q) => q.x).slice(0, 4);
  const qRow = ({ sp, x }) => `<div class="q-row ${x.who}" style="--heat:${heatColor(heatOf(sp, steps))}">
    <button class="sp-check" data-action="sp-step" data-id="${x.id}" aria-label="Mark done"></button>
    <div class="sp-body"><div>${esc(x.t)} <span class="mono small muted">${x.h}h · +${stepPoints(x)}</span></div><div class="small muted"><a href="#" data-action="sp-open" data-id="${sp.id}">${esc(sp.title)}</a></div></div>
    ${x.prompt ? `<button class="btn small" data-action="sp-prompt" data-id="${x.id}">Copy prompt</button>` : x.link ? `<a class="btn small ghost" href="${esc(x.link)}" target="_blank" rel="noopener">Open</a>` : ''}
  </div>`;
  const queues = `<div class="queues">
    <div class="card q-card"><div class="kicker">Your moves · only a human can do these</div>${yourQ.map(qRow).join('') || '<p class="small">Nothing waiting on you.</p>'}</div>
    <div class="card q-card bot"><div class="kicker">Hand to Claude Code · copy, paste, let it run</div>${botQ.map(qRow).join('') || '<p class="small">Claude Code queue is empty.</p>'}</div>
  </div>`;

  const diff = top ? preview(r, top).map((d) => `<div class="diff ${d.kind}">${d.kind === 'del' ? '−' : '+'} ${esc(d.text)}</div>`).join('') : '';
  const madeN = Object.keys(made).length;
  return `
    <div class="section-head"><h1>Resume</h1><span class="mono small muted">${madeN} lines made real · ${live.length} possible · ${Object.keys(weak).length} to back up</span></div>
    ${queues}
    <div class="resume-layout">
      <div>${paper}
        <div class="btn-row" style="margin-top:14px"><button class="btn small" data-action="rr-copy">Copy as text</button><button class="btn small ghost" data-action="rr-doc">Download for Word</button>
          <span class="small muted">Click any line to edit it. Contact details stay in your own saved data.</span></div>
        <div class="kicker" style="margin-top:22px">Possible lines · cold is far, red is close, purple is nearly yours</div>
        <div class="ghosts">${live.map(ghost).join('')}</div>
      </div>
      <div class="sug-col">
        ${top ? `<div class="card sug" id="sug-card">
          <div class="kicker">Quick hit · ${esc(top.tag)}</div>
          <h2>${esc(top.title)}</h2>
          <p class="small">${esc(top.why)}</p>
          <div class="diffs">${diff}</div>
          <div class="btn-row" style="margin-top:12px"><button class="btn red big" data-action="sug-ok" data-id="${top.id}">Do it · +${top.pts}</button><button class="btn ghost small" data-action="sug-skip" data-id="${top.id}">Not now</button></div>
        </div>` : `<div class="card"><div class="kicker">Quick hits done</div><h3>Nothing quick left</h3><p class="small">The big gains are in the possible lines.</p>${Object.keys(st.resumeSkipped).length ? '<button class="btn small ghost" data-action="sug-unskip">Show skipped</button>' : ''}</div>`}
        ${sugs.slice(1).map((x) => `<div class="card soft sug-next"><span class="chip">${esc(x.tag)}</span> <b>${esc(x.title)}</b> <span class="mono small muted">+${x.pts}</span></div>`).join('')}
        ${locked.length ? `<div class="kicker" style="margin-top:14px">Unlock by doing</div>${locked.map((x) => `<div class="card soft sug-next locked"><span class="chip">Locked</span> <b>${esc(x.title)}</b><div class="small muted">${esc(x.needs.move ? `Finish: ${MOVES.find((m) => m.id === x.needs.move)?.title.slice(0, 60) || ''}` : `Do: ${oppById(x.needs.opp)?.name || ''}`)}</div></div>`).join('')}` : ''}
      </div>
    </div>`;
}

// ---------- school ----------
const TERM_START = new Date('2027-01-19T00:00:00'); // guess until Canvas opens
const termWeek = (d = new Date()) => Math.floor((d - TERM_START) / (7 * 86400000)) + 1;
const ACTION = { career: 'Learn: career', college: 'Learn: later classes', gpa: 'Just complete', ignore: 'Ignore' };
function verdictOf(c, it) { const o = store.get().schoolOverrides?.[`${c.code}|${it.id}`]; return o || it.verdict; }
function actionOf(v, it) { return v === 'gpa' && it.mode === 'cram' ? 'Cram for the test' : ACTION[v]; }

function schoolTodayCard() {
  const st = store.get(), day = ymd(new Date()), w = termWeek();
  if (w < 1) {
    const tasks = school.winterBreak?.tasks || [];
    if (!tasks.length) return '';
    return `<div class="card lift"><div class="kicker">School head start · before Spring (about Jan 19)</div>
      <p class="small">${esc(school.winterBreak.why)}</p>
      <ul class="agenda">${tasks.map((t) => {
        const doneN = Object.keys(st.awarded || {}).filter((k) => k.startsWith(`school-${t.id}|`)).length;
        const on = !!st.sessions[`school-${t.id}|${day}`];
        return `<li class="${on ? 'done' : ''}"><span class="time">${t.minutes} min</span><span class="what">${esc(t.title)}<small>${esc(ACTION[t.verdict] || '')} · ${doneN}/${t.sessions} sessions</small></span>
          <button class="check ${on ? 'on' : ''}" data-action="session" data-task="school-${esc(t.id)}" aria-label="Mark done">${checkSvg}</button></li>`;
      }).join('')}</ul></div>`;
  }
  const now = school.courses.flatMap((c) => c.items.filter((it) => it.weeks && w >= it.weeks[0] && w <= it.weeks[1]).map((it) => ({ c, it, v: verdictOf(c, it) }))).filter((x) => x.v !== 'ignore');
  if (!now.length) return '';
  return `<div class="card lift"><div class="kicker">This week in class · week ${w}</div>
    ${now.slice(0, 6).map(({ c, it, v }) => `<div class="move"><div><b>${esc(it.title)}</b><div class="mono small muted">${esc(c.name)}</div></div><span class="vchip ${v}">${esc(actionOf(v, it))}</span></div>`).join('')}</div>`;
}

function viewSchool() {
  const w = termWeek();
  const courses = [...school.courses].sort((a, b) => a.priority - b.priority);
  const total = courses.reduce((s, c) => s + (c.hoursPerWeek || 0), 0);
  return `
    <div class="section-head"><h1>School</h1><span class="mono small muted">${esc(school.term)} · ${courses.length} courses · ~${total} h/week · ${w < 1 ? `starts in ${Math.ceil((TERM_START - new Date()) / 86400000)} days` : `week ${w}`}</span></div>
    <div class="placeholder-note">${esc(school.status)}</div>
    <div class="legend">${Object.entries(VERDICTS).map(([k, v]) => `<span class="vchip ${k}">${esc(ACTION[k])}</span> <span class="small muted">${esc(v.blurb)}</span>`).join('<br>')}</div>
    <p class="small muted">Click a label to change it. Your choice sticks when the real syllabi come in.</p>
    ${courses.map((c) => {
      const items = c.items.map((it) => ({ it, v: verdictOf(c, it) }));
      const share = (k) => items.filter((x) => x.v === k).length / Math.max(1, items.length);
      return `<div class="card course">
        <div class="course-head"><div><div class="kicker">Priority ${c.priority} · ${esc(c.code)}</div><h2>${esc(c.name)}</h2></div>
          <div class="mono small muted" style="text-align:right">~${c.hoursPerWeek} h/week<br>${(c.grading || []).map(([n, p]) => `${esc(n)} ${p}%`).join(' · ')}</div></div>
        <div class="vbar">${['career', 'college', 'gpa', 'ignore'].map((k) => `<span class="${k}" style="width:${(share(k) * 100).toFixed(1)}%"></span>`).join('')}</div>
        <p class="small">${esc(c.summary)}</p>
        <div>${items.map(({ it, v }) => `<div class="sitem"><div><b>${esc(it.title)}</b>${it.weeks ? ` <span class="mono small muted">wk ${it.weeks[0]}–${it.weeks[1]}</span>` : ''}<div class="small muted">${esc(it.why || '')}</div></div>
          <button class="vchip ${v}" data-action="verdict" data-key="${esc(`${c.code}|${it.id}`)}" data-v="${v}" title="Click to change">${esc(actionOf(v, it))}</button></div>`).join('')}</div>
      </div>`;
    }).join('')}`;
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
  const kinds = ['all', 'gig', 'tactic', 'tool', 'club', 'event', 'program', 'internship', 'posting', 'skill'];
  const hrs = st.profile.weeklyPrepHours || 8;
  const rows = opportunities
    .filter((o) => ui.oppKind === 'all' || o.kind === ui.oppKind)
    .map((o) => ({ o, e: M.evaluate(s, o, L), w: M.weeksToGood(s, o, L, hrs, 78) }))
    .sort((a, b) => b.e.ratio - a.e.ratio);
  return `
    <div class="section-head"><h1>Opportunities</h1><span class="mono small muted">${rows.length} items · Rutgers + national research checked 2026-12-20</span></div>
    <div class="filters">
      <div class="seg">${kinds.map((k) => `<button aria-pressed="${ui.oppKind === k}" data-action="kind" data-k="${k}">${k}</button>`).join('')}</div>
      <label class="mono small">Value for <select id="lens">${[...LENSES, ...paths].map((p) => `<option value="${p.id}" ${p.id === L ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
      <button class="btn small ${L === 'finesse' ? 'red' : 'ghost'}" data-action="finesse">${L === 'finesse' ? 'Finesse mode on' : 'Finesse mode'}</button>
    </div>
    <p class="small muted">Ratio = return × chance it goes well ÷ effort, scored for you today. "Good in" assumes you put all ${hrs} prep hours a week toward that one thing. The red dashed line on each curve is where the ratio turns good.</p>
    <div>${rows.map(({ o, e, w }) => {
      const done = st.oppsDone[o.id];
      const r = o.research?.estimates;
      const date = Object.entries(o.dates || {}).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join(' · ');
      return `<div class="opp ${ui.openOpp === o.id ? 'open' : ''}" data-action="opp-toggle" data-id="${esc(o.id)}">
        <div><div class="name">${esc(o.name)}</div>
          <div class="meta"><span class="chip">${esc(o.kind)}</span>${o.scope === 'National' ? '<span class="chip brass">national</span>' : ''}${o.verdict === 'scam-ish' ? '<span class="chip red">scam-ish: avoid</span>' : o.verdict === 'skip' ? '<span class="chip red">skip</span>' : o.verdict ? `<span class="chip green">${esc(o.verdict)}</span>` : ''}${o.pay && /\$/.test(o.pay) && !/cost/i.test(o.pay) ? `<span class="chip brass">${esc(o.pay.replace(/\/hr.*/, ""))}/hr</span>` : ''}${o.socialLoad != null ? `<span class="chip">social ${o.socialLoad}/10</span>` : ''}${o.hardGate ? `<span class="chip red">${esc(o.hardGate)}</span>` : ''}${o.safe ? '<span class="chip green">low stakes</span>' : ''}${done ? '<span class="chip brass">done</span>' : ''}</div></div>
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
        <div class="placeholder-note">Scored from your transcript, LinkedIn and resume on 2026-12-19. Social and interview are your own estimate until the mock interview. Ticks on each bar: typical Rutgers student · average recruiting candidate (50) · offer holder.</div>
        ${Object.entries(DIMENSIONS).map(([k, d]) => {
          const v = Math.round(s[k] ?? 0);
          const src = k === 'academics' ? p.sources.gpa : p.sources[k];
          return `<div class="stat-row" style="grid-template-columns:150px 1fr 40px" title="${esc(d.hint)}">
            <span class="label">${esc(d.label)}${src && /placeholder|guess/.test(src) ? ' <span class="chip placeholder">guess</span>' : ''}</span>
            <div class="bench">${meter(v, 100, v >= BENCHMARKS[k].offer ? 'great' : v >= BENCHMARKS[k].recruiter ? 'good' : v >= BENCHMARKS[k].rutgers ? 'meh' : 'bad')}
              ${[['rutgers', 'Rutgers'], ['recruiter', 'Avg candidate'], ['offer', 'Offer']].map(([b, l]) => `<i class="tick" style="left:${BENCHMARKS[k][b]}%" title="${l}: ${BENCHMARKS[k][b]}"></i>`).join('')}</div>
            <span class="val">${v}</span></div>`;
        }).join('')}
        <details style="margin-top:10px"><summary class="mono small">Correct a score</summary>
          ${Object.keys(DIMENSIONS).filter((k) => k !== 'academics').map((k) => `<div class="stat-row" style="grid-template-columns:150px 1fr 40px"><span class="label small">${esc(DIMENSIONS[k].label)}</span><input class="slider" type="range" min="0" max="100" value="${Math.round(s[k] ?? 0)}" data-skill="${k}" /><span class="val">${Math.round(s[k] ?? 0)}</span></div>`).join('')}
        </details>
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
        <div class="card"><div class="kicker">Stamps · ${Object.keys(st.achievements).length}/${ACHIEVEMENTS.length}</div>
          <div class="stamps">${ACHIEVEMENTS.map((a) => `<div class="stamp-sm ${st.achievements[a.id] ? 'on' : ''}" title="${esc(a.desc)}"><span>${esc(a.name)}</span></div>`).join('')}</div></div>
        ${movesCard(0) || '<div class="card soft"><div class="kicker">Moves</div><p>All profile moves made. New ones come after the interview.</p></div>'}
        <div class="card"><div class="kicker">Plug in results</div><h3>Import assessment</h3>
          <p class="small">Paste the JSON from the mock interview or your transcript summary, for example <code class="mono small">{"skills":{"communication":31},"gpa":2.84,"source":"mock-interview"}</code></p>
          <textarea id="import-json" placeholder='{"skills": {...}, "gpa": 2.9, "source": "..."}'></textarea>
          <div class="btn-row" style="margin-top:8px"><button class="btn small" data-action="import">Import · +${POINTS.import}</button><button class="btn small ghost" data-action="export">Copy my data</button></div>
        </div>
        <div class="card soft"><div class="kicker">Ledger</div><h3>${st.points.toLocaleString()} points</h3>
          <ul class="log">${st.log.slice(0, 40).map((l) => `<li><span>${esc(l.what)}</span><b>+${l.pts}</b></li>`).join('') || '<li class="muted">Nothing yet. Check off a session on Today.</li>'}</ul></div>
        <div class="card soft"><div class="kicker">Not built yet, on purpose</div>
          <p class="small">Auto-apply, email, LinkedIn and Indeed connections act in your name, so they wait for your go-ahead.</p>
          <p class="mono small muted">${ui.saveMode === 'account' ? 'Saved to your Claude account' : 'Saved in this browser'}</p>
          <button class="btn small ghost" data-action="reset">Reset everything</button></div>
      </div>
    </div>`;
}

// ---------- render ----------
function render() {
  document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === ui.tab)));
  const v = $('#view');
  v.innerHTML = ({ today: viewToday, resume: viewResume, paths: viewPaths, opps: viewOpps, jobs: viewJobs, school: viewSchool, profile: viewProfile }[ui.tab] || viewToday)();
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
  if (act.startsWith('job-')) { jobAction(act, a, e); return; }
  switch (act) {
    case 'goto': go(a.dataset.tab); break;
    case 'session': {
      const day = ymd(new Date());
      const pts = store.toggleSession(a.dataset.task, day);
      if (pts) { sound.play('check'); award(pts, e); } else sound.play('tap');
      const s2 = store.get();
      const b = buildDay({ profile: s2.profile, tasks: store.tasks(), adoptedAt: s2.adopted?.adoptedAt, done: s2.done, sessions: s2.sessions, oppsDone: s2.oppsDone, pathId: lens(), opportunities });
      if (b.sessionsToday.length && b.sessionsToday.every((x) => x.checked)) {
        const bonus = store.clearDay(day);
        if (bonus) setTimeout(() => { fireworks(); sound.play('levelup'); toast(`Day cleared. +${bonus}`); award(0); }, 450);
      }
      render(); break;
    }
    case 'sug-ok': {
      const card = $('#sug-card');
      const r0 = e.target.getBoundingClientRect();
      const pts = store.confirmSuggestion(a.dataset.id);
      if (card) { const st2 = document.createElement('div'); st2.className = 'stamp slam'; st2.textContent = 'Done'; card.appendChild(st2); }
      sound.play('stamp');
      setTimeout(() => { award(pts, { target: { getBoundingClientRect: () => r0 } }); render(); $('#real-resume')?.classList.add('flash'); }, 420);
      break;
    }
    case 'finesse': {
      const on = lens() !== 'finesse';
      store.mutate((x) => { x.finesse = on; }); ui.oppLens = null;
      sound.play(on ? 'unlock' : 'tap'); if (on) toast('Finesse mode: ranked by money and leverage per hour, social stuff pushed down.');
      render(); break;
    }
    case 'verdict': {
      const order = ['career', 'college', 'gpa', 'ignore'];
      const next = order[(order.indexOf(a.dataset.v) + 1) % order.length];
      store.setSchoolVerdict(a.dataset.key, next); sound.play('tap'); render(); break;
    }
    case 'sug-skip': store.skipSuggestion(a.dataset.id); sound.play('page'); render(); break;
    case 'sug-unskip': store.unskipAll(); sound.play('tap'); render(); break;
    case 'rr-rm': {
      const r = structuredClone(st.resume);
      for (const sec of r.sections) for (const it of sec.items) if (it.id === a.dataset.item) it.bullets = it.bullets.filter((b) => b.id !== a.dataset.id);
      store.setResume(r); sound.play('tap'); render(); break;
    }
    case 'rr-add': {
      const r = structuredClone(st.resume);
      const nid = 'n' + Date.now().toString(36);
      for (const sec of r.sections) for (const it of sec.items) if (it.id === a.dataset.item) it.bullets.push({ id: nid, text: 'New line: say what you did and the result' });
      store.setResume(r); sound.play('tap'); render();
      setTimeout(() => { const el = document.querySelector(`[data-bullet="${nid}"]`); el?.focus(); document.getSelection()?.selectAllChildren(el); }, 30);
      break;
    }
    case 'rr-copy': if (!exportOk()) break; navigator.clipboard?.writeText(toText(st.resume)).then(() => toast('Resume copied as text.'), () => toast('Copy was blocked. Select the resume and copy it.')); sound.play('tap'); break;
    case 'rr-doc': if (!exportOk()) break; saveDoc(); break;
    case 'sp-open': {
      if (e.target.closest('[data-stop]') && !e.target.closest('.g-top')) break;
      e.preventDefault();
      const id = a.dataset.id; const wasTab = ui.tab;
      ui.openSprint = ui.openSprint === id && wasTab === 'resume' && a.classList.contains('ghost-line') ? null : id;
      sound.play(ui.openSprint ? 'open' : 'close');
      if (wasTab !== 'resume') go('resume'); else render();
      setTimeout(() => document.querySelector('.ghost-line.open')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 40);
      break;
    }
    case 'sp-step': {
      e.stopPropagation();
      const pts = store.toggleSprintStep(a.dataset.id);
      if (pts) { sound.play('check'); award(pts, e); } else sound.play('tap');
      render(); break;
    }
    case 'sp-prompt': {
      e.stopPropagation();
      const x = SPRINTS.flatMap((y) => y.steps).find((y) => y.id === a.dataset.id);
      navigator.clipboard?.writeText(x.prompt).then(() => toast('Prompt copied. Paste it into Claude Code, let it run, then check the step off.'), () => toast('Copy was blocked.'));
      sound.play('tap'); break;
    }
    case 'sp-real': {
      e.stopPropagation();
      const r0 = e.target.getBoundingClientRect();
      const pts = store.makeReal(a.dataset.id);
      if (!pts) break;
      sound.play('stamp'); setTimeout(() => sound.play('levelup'), 300);
      ui.openSprint = null;
      setTimeout(() => { award(pts, { target: { getBoundingClientRect: () => r0 } }); fireworks(); render(); $('#real-resume')?.classList.add('flash'); toast('It is real. The line is on your resume.'); }, 380);
      break;
    }
    case 'move': {
      sound.play('check'); setTimeout(() => sound.play('unlock'), 200);
      award(store.doMove(a.dataset.id), e); render(); break;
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

// Lines he can't back up yet: warn once, second click goes through.
function exportOk() {
  const st = store.get(), weak = unbacked(st.resume, st.verified || {});
  if (!weak.length || Date.now() - ui.exportArmed < 8000) return true;
  ui.exportArmed = Date.now(); sound.play('error');
  toast(`${weak.length} lines are tagged "Back it up" (${[...new Set(weak.map((w) => sprintById(w.sprint).title.split(',')[0]))].join('; ')}). Click again to export anyway.`);
  return false;
}

async function saveDoc() {
  const html = toDocHtml(store.get().resume);
  try {
    const d = await window.claude?.use?.('downloads');
    if (!d) throw new Error('none');
    await d.save({ filename: 'Ayaan Shah - Resume.doc', data: new Blob([html], { type: 'application/msword' }) });
    sound.play('stamp'); toast('Saved. It opens in Word or Pages.');
  } catch { sound.play('error'); toast('Download is not available here. Use Copy as text.'); }
}

// in-page confirm instead of a blocking dialog
let resetArmed = 0;
function confirmReset() {
  if (Date.now() - resetArmed < 4000) return true;
  resetArmed = Date.now(); toast('Click reset again to wipe everything, points included.'); sound.play('error');
  return false;
}

document.addEventListener('focusout', (e) => {
  const c = e.target.closest?.('[data-contact]');
  if (c) { const r = structuredClone(store.get().resume); r.contact[c.dataset.contact] = c.textContent.trim(); store.setResume(r); return; }
  const t = e.target.closest?.('.txt[contenteditable="true"]');
  if (t && t.dataset.real) {
    const r = structuredClone(store.get().resume);
    for (const sec of r.sections) for (const it of sec.items) if (it.id === t.dataset.item) { const b = it.bullets.find((x) => x.id === t.dataset.bullet); if (b && b.text !== t.textContent.trim()) b.text = t.textContent.trim(); }
    store.setResume(r); return;
  }
  if (t) { store.editBullet(t.dataset.bullet, t.textContent.trim()); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Enter' && e.target.matches?.('[data-contact]')) { e.preventDefault(); e.target.blur(); }
  if (e.key === 'Enter' && e.target.matches?.('.txt[contenteditable="true"]')) { e.preventDefault(); e.target.blur(); sound.play('tap'); }
  if (e.key === 'Enter' && e.target.id === 'new-bullet') $('[data-action="add-bullet"]')?.click();
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (jobChange(t)) return;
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

startSync(() => { shownPoints = store.get().points; skyline.set(shownPoints, { animate: false }); updateCaption(); countUp(); render(); })
  .then((mode) => { ui.saveMode = mode; if (ui.tab === 'profile') render(); });
desktopInstall().then((inst) => {
  if (!inst) return;
  const b = document.createElement('button');
  b.className = 'btn small ghost install'; b.textContent = inst.label;
  b.addEventListener('click', () => { sound.play('tap'); inst.go(); });
  $('.tally').prepend(b);
});

initJobs({ award, toast, render, skills, lens });

// first visit of the day: small reward for reading the briefing
const briefPts = store.markBriefingSeen(ymd(new Date()));
updateCaption();
render();
if (briefPts) setTimeout(() => { store.takeEvents(); skyline.set(store.get().points); countUp(); }, 600);
$('#points').textContent = shownPoints.toLocaleString();

// expose for the interview / research threads to call from the console
window.careerLedger = { store, importAssessment: (o) => { const p = store.importAssessment(o); award(p); render(); return p; } };
