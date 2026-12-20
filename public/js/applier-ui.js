// Jobs tab: the board of real postings, the packet builder with its Confirm step, the
// tracker and inbox sync. app.js calls init() once, renders viewJobs(), and hands any
// data-action starting with "job-" to onAction().
import { store } from './store.js';
import { sound } from './sound.js';
import { rankJobs, evaluateJob, weeksToGoodJob, allJobs, FAMILY, JOBS_AS_OF } from './jobs-model.js';
import * as A from './applier.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (/^https:\/\//.test(u || '') ? u : null);
const pct = (x) => (x < 0.01 ? '<1%' : `${Math.round(x * 100)}%`);

let ctx = null; // { award, toast, render, skills, lens, stamp }
const ui = { pane: 'board', family: 'all', easy: false, q: '', packet: null, busy: false, syncing: false, limit: 40 };

export function init(c) { ctx = c; }
const queue = () => Object.values(A.apps()).filter((a) => a.stage === 'confirmed' && a.route === 'claude');
const jobById = (id) => allJobs().find((j) => j.id === id) || A.apps()[id]?.job;

function meter(v, max, cls) { const w = Math.max(0, Math.min(1, v / max)); return `<div class="meter"><span class="${cls}" style="width:${(w * 100).toFixed(1)}%"></span></div>`; }

// ---------- views ----------
export function viewJobs() {
  const c = A.counts();
  const strip = [...A.STAGES, A.CLOSED].map((s) => `<div class="pipe-cell ${c[s.key] ? 'has' : ''}"><b>${c[s.key] || 0}</b><span>${esc(s.label)}</span></div>`).join('');
  const panes = [['board', 'Job board'], ['tracker', `Tracker${Object.keys(A.apps()).length ? ` (${Object.keys(A.apps()).length})` : ''}`], ['inbox', 'Inbox & info']];
  return `
    <div class="section-head"><h1>Jobs</h1><span class="mono small muted">${allJobs().length} real postings · national list ${esc(JOBS_AS_OF)}</span></div>
    <div class="pipe">${strip}</div>
    <div class="filters"><div class="seg">${panes.map(([k, l]) => `<button aria-pressed="${ui.pane === k}" data-action="job-pane" data-k="${k}">${esc(l)}</button>`).join('')}</div></div>
    ${ui.pane === 'board' ? board() : ui.pane === 'tracker' ? tracker() : inboxPane()}`;
}

function board() {
  const s = ctx.skills(), L = ctx.lens();
  const rows = rankJobs(s, L, { family: ui.family, easyOnly: ui.easy, q: ui.q, limit: ui.limit });
  const fams = ['all', ...Object.keys(FAMILY)];
  const tracked = A.apps();
  return `
    <div class="filters">
      <label class="mono small">Kind <select id="job-family">${fams.map((f) => `<option value="${f}" ${f === ui.family ? 'selected' : ''}>${f === 'all' ? 'All kinds' : esc(FAMILY[f].label)}</option>`).join('')}</select></label>
      <input type="search" id="job-q" placeholder="Search company, role, city" value="${esc(ui.q)}" />
      <label class="mono small"><input type="checkbox" id="job-easy" ${ui.easy ? 'checked' : ''}/> No-account sites only</label>
    </div>
    <p class="small muted">Apply score = return for your path × chance of an offer ÷ your hours. Chance includes how big applicant pools are, so even great fits show single digits. Skill bars per kind of role and cold-apply odds are my estimates; the postings are real.</p>
    <div>${rows.map(({ j, e }) => {
      const w = weeksToGoodJob(s, j, L);
      const t = tracked[j.id];
      return `<div class="opp job">
        <div><div class="name">${esc(j.company)}</div><div class="small">${esc(j.title)}</div>
          <div class="meta"><span class="chip">${esc(e.family.label)}</span><span class="chip ${j.noLogin ? 'green' : ''}">${j.noLogin ? 'no account needed' : esc(j.ats)}</span>${j.tier === 'top' ? '<span class="chip brass">famous firm</span>' : ''}${e.wrongClass ? '<span class="chip red">for class of 2029</span>' : ''}${j.board ? '<span class="chip">board</span>' : ''}${t ? `<span class="chip brass">${esc(A.stageOf(t.stage).label)}</span>` : ''}
            <span class="mono small muted">${esc((j.locs || []).slice(0, 2).join(' · '))} · ${esc(e.status.label)}</span></div></div>
        <div><div class="stat-row" style="grid-template-columns:1fr 34px; margin:0">${meter(e.score, 60, e.band.key)}<span class="val band ${e.band.key}">${Math.round(e.score)}</span></div>
          <div class="nums">${pct(e.chance)} offer chance · ~${e.effort.toFixed(1)} h of you · return ${e.ret}/10</div></div>
        <div class="nums">${w.weeks === 0 ? `<b>${esc(e.band.label)}</b> now` : w.weeks == null ? 'Not a good bet within a year of prep' : `Good bet after ~${w.weeks} wks of prep`}</div>
        <div class="btn-row">${safeUrl(j.url) ? `<a class="btn small ghost" href="${esc(j.url)}" target="_blank" rel="noopener">Posting ↗</a>` : ''}<button class="btn small ${t ? '' : 'red'}" data-action="job-packet" data-id="${esc(j.id)}">${t ? 'Open packet' : 'Build packet'}</button></div>
      </div>`;
    }).join('') || '<p class="muted">Nothing matches. Try another kind or clear the search.</p>'}</div>
    ${rows.length >= ui.limit ? '<div class="btn-row"><button class="btn small ghost" data-action="job-more">Show more</button></div>' : ''}`;
}

function tracker() {
  const list = Object.values(A.apps());
  if (!list.length) return '<div class="card soft"><h3>No applications yet</h3><p class="small">Build a packet from the job board. Each one you confirm lands here and moves forward as you hear back.</p><button class="btn red" data-action="job-pane" data-k="board">Open the job board</button></div>';
  const cols = [...A.STAGES, A.CLOSED].filter((s) => list.some((a) => a.stage === s.key));
  return `<div class="tracker">${cols.map((s) => `
    <div class="t-col"><div class="kicker">${esc(s.label)} · ${list.filter((a) => a.stage === s.key).length}</div>
      ${list.filter((a) => a.stage === s.key).map((a) => {
        const next = A.STAGES[A.STAGES.findIndex((x) => x.key === a.stage) + 1];
        const last = a.history?.[a.history.length - 1];
        return `<div class="card t-card"><b>${esc(a.job.company)}</b><div class="small">${esc(a.job.title)}</div>
          <div class="mono small muted">${esc(last ? `${new Date(last.at).toLocaleDateString()} · ${last.src === 'email' ? 'from your inbox' : 'by you'}${last.note ? ` · ${last.note}` : ''}` : '')}</div>
          <div class="btn-row" style="margin-top:8px">
            <button class="btn small ghost" data-action="job-packet" data-id="${esc(a.job.id)}">Packet</button>
            ${a.stage === 'prepared' ? '' : next && a.stage !== 'closed' ? `<button class="btn small" data-action="job-advance" data-id="${esc(a.job.id)}" data-stage="${next.key}">${esc(next.label)} · +${next.pts}</button>` : ''}
            ${a.stage !== 'closed' && a.stage !== 'offer' ? `<button class="btn small ghost" data-action="job-advance" data-id="${esc(a.job.id)}" data-stage="closed">Closed</button>` : ''}
          </div></div>`;
      }).join('')}</div>`).join('')}</div>
    <p class="small muted">Closed still pays +${A.CLOSED.pts}: every application you ship counts. Nothing here ever takes points away.</p>`;
}

function inboxPane() {
  const m = A.me(), ib = A.inbox();
  const miss = A.missingMe();
  return `
    <div class="grid2">
      <div class="card"><div class="kicker">Your info, typed once</div>
        <p class="small">Used to fill every form. Saved to your Claude account, never to the public code.</p>
        ${A.ME_FIELDS.map(([k, l]) => `<label class="field"><span class="mono small">${esc(l)}</span><input type="text" data-me="${k}" value="${esc(m[k] || '')}" /></label>`).join('')}
        ${miss.length ? `<p class="small note-red">Still empty: ${esc(miss.join(', '))}</p>` : '<p class="small note-green">All set. Every packet will fill these in.</p>'}
      </div>
      <div class="card"><div class="kicker">Inbox sync (Gmail)</div>
        <p class="small">Reads recruiting mail from the last 45 days, matches it to companies you applied to, and moves each application forward on its own (assessment, interview, offer, or closed). Read-only: it never sends, deletes or labels mail.</p>
        <div class="btn-row"><button class="btn" data-action="job-sync" ${ui.syncing ? 'disabled' : ''}>${ui.syncing ? 'Checking…' : 'Check my inbox now'}</button></div>
        <p class="mono small muted">${ib.checkedAt ? `Last checked ${new Date(ib.checkedAt).toLocaleString()} · ${ib.scanned ?? 0} emails read` : 'Not checked yet. Needs the Gmail connector on your Claude account.'}</p>
        <ul class="agenda">${(ib.items || []).slice(0, 12).map((x) => `<li><span class="time">${esc(x.stage)}</span><span class="what">${esc(x.company)} <small>${esc(x.summary || '')}</small></span></li>`).join('')}</ul>
        <div class="kicker" style="margin-top:16px">Auto-submit</div>
        <p class="small">${m.autoSubmit ? 'On. Confirmed applications on no-account sites (Greenhouse, Lever, Ashby) go to Claude\'s send queue. Claude fills them in your Chrome, checks with you in the project, presses submit and marks them Submitted here.' : 'Off. You press the final submit on every site.'}</p>
        <div class="btn-row"><button class="btn small ${m.autoSubmit ? 'ghost' : 'red'}" data-action="job-auto">${m.autoSubmit ? 'Turn auto-submit off' : 'Turn auto-submit on'}</button></div>
        ${queue().length ? `<p class="mono small">In Claude's send queue: ${queue().map((a) => esc(a.job.company)).join(', ')}</p>` : ''}
      </div>
    </div>`;
}

// ---------- packet modal ----------
function packetModal(id) {
  const job = jobById(id);
  if (!job) return;
  const s = ctx.skills(), e = evaluateJob(s, job, ctx.lens());
  const saved = A.apps()[id];
  if (!ui.packet || ui.packet.id !== id) {
    const resume = A.tailorResume(job);
    ui.packet = { id, resume, dropped: saved?.packet?.dropped || [], letter: saved?.packet?.letter || '', by: saved?.packet?.by || '' };
  }
  const P = ui.packet;
  const r = withDrops(P.resume, P.dropped);
  const rt = route(job);
  const m = A.me(), miss = A.missingMe();
  const stage = saved?.stage;
  const sent = stage && stage !== 'prepared';
  const html = `<div class="modal-back" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true">
    <div class="modal-head"><div><div class="kicker">Application packet · ${esc(e.family.label)}</div><h2>${esc(job.company)}</h2><div class="small">${esc(job.title)}</div></div>
      <button class="icon-btn" data-action="close-modal" aria-label="Close">✕</button></div>
    <div class="mono small muted">${pct(e.chance)} offer chance · ~${e.effort.toFixed(1)} h of you · return ${e.ret}/10 · ${esc(e.status.label)}${safeUrl(job.url) ? ` · <a href="${esc(job.url)}" target="_blank" rel="noopener">posting ↗</a>` : ''}</div>

    <div class="step"><div class="step-n">1</div><div><b>Your info</b>
      ${miss.length ? `<p class="small note-red">Missing: ${esc(miss.join(', '))}. <a href="#" data-action="job-pane" data-k="inbox">Fill it in once</a> and every packet uses it.</p>` : `<p class="small">${esc(`${m.first} ${m.last} · ${m.email} · ${m.phone} · GPA ${m.gpa} · ${m.gradDate}`)}</p>`}</div></div>

    <div class="step"><div class="step-n">2</div><div style="flex:1"><b>Resume, tailored</b> <span class="small muted">${esc(r.note)}</span>
      <div class="resume compact">
        <div class="r-name">${esc(`${m.first} ${m.last}`)}</div>
        <div class="r-section">Education</div><div class="r-item"><span><span class="r-org">${esc(r.education.school)}</span> — <i>${esc(r.education.degree)}</i></span><span class="small muted">${esc(r.education.grad)}</span></div>
        ${r.education.lines.map((l) => bullet(l)).join('')}
        ${r.sections.map((sec) => `<div class="r-section">${esc(sec.name)}</div>${sec.entries.map((en) => `<div class="r-item"><span><span class="r-org">${esc(en.org)}</span> — <i>${esc(en.role)}</i></span><span class="small muted">${esc(en.dates)}</span></div>${en.chosen.map((l) => bullet(l)).join('')}`).join('')}`).join('')}
        ${r.skills.length ? `<div class="r-section">Skills & interests</div>${r.skills.map((l) => bullet(l)).join('')}` : ''}
      </div>
      <p class="small muted">Only lines from your real record. × drops a line from this packet. New lines unlock when you finish the plan tasks that make them true (Excel unlocks after the Excel task).</p>
      ${P.dropped.length ? '<button class="btn small ghost" data-action="job-undrop">Put dropped lines back</button>' : ''}</div></div>

    <div class="step"><div class="step-n">3</div><div style="flex:1"><b>Cover letter</b> ${P.by ? `<span class="small muted">${P.by === 'claude' ? 'written by Claude from your real facts' : 'template (Claude was not reachable here)'} · edit freely</span>` : ''}
      <textarea id="job-letter" rows="12" placeholder="Press Write it and Claude drafts one from your real facts only.">${esc(P.letter)}</textarea>
      <div class="btn-row"><button class="btn small" data-action="job-write" ${ui.busy ? 'disabled' : ''}>${ui.busy ? 'Writing…' : P.letter ? 'Rewrite' : 'Write it'}</button></div></div></div>

    <div class="step"><div class="step-n">4</div><div style="flex:1"><b>${esc(rt.label)}</b><p class="small">${esc(rt.how)}</p>
      ${sent ? sentBlock(job, saved, m, r) : `<div class="btn-row" style="justify-content:flex-end">
        <button class="btn ghost" data-action="job-save" data-id="${esc(id)}">Save for later${saved ? '' : ` · +${A.STAGES[0].pts}`}</button>
        <button class="btn red big confirm-btn" data-action="job-confirm" data-id="${esc(id)}" ${miss.length || !P.letter ? 'disabled' : ''}>Confirm this application · +${A.STAGES[1].pts}</button></div>
        ${miss.length || !P.letter ? `<p class="small muted" style="text-align:right">${miss.length ? 'Fill in your info first. ' : ''}${!P.letter ? 'Write the cover letter first.' : ''}</p>` : ''}`}
    </div></div>
  </div></div>`;
  $('#modal-root').innerHTML = html;
}

function route(job) { return A.route(job); }
function bullet(l) { return `<div class="r-bullet"><span class="txt">${esc(l.text)}</span><button class="x" data-action="job-drop" data-line="${esc(l.id)}" aria-label="Drop line">×</button></div>`; }
function withDrops(r, dropped) {
  const d = new Set(dropped);
  return { ...r, education: { ...r.education, lines: r.education.lines.filter((l) => !d.has(l.id)) },
    sections: r.sections.map((s) => ({ ...s, entries: s.entries.map((e) => ({ ...e, chosen: e.chosen.filter((l) => !d.has(l.id)) })).filter((e) => e.chosen.length) })).filter((s) => s.entries.length),
    skills: r.skills.filter((l) => !d.has(l.id)) };
}

function sentBlock(job, saved, m, r) {
  const fields = [['First name', m.first], ['Last name', m.last], ['Email', m.email], ['Phone', m.phone], ['LinkedIn', m.linkedin], ['City', m.city], ['School', 'Rutgers University–New Brunswick (Rutgers Business School)'], ['Degree', 'BS, Finance'], ['Graduation', m.gradDate], ['GPA', m.gpa], ['Work authorization', m.workAuth], ['Sponsorship', m.sponsor], ['Demographics', m.eeo]];
  const submitted = ['submitted', 'heard', 'interview', 'final', 'offer', 'closed'].includes(saved.stage);
  if (!submitted && saved.route === 'claude') return `<div class="stamp-inline">Confirmed</div><p class="small note-green">In Claude's send queue. Claude fills it in your Chrome, checks with you in the project, submits, and this moves to Submitted.</p>`;
  return `<div class="stamp-inline">Confirmed</div>
    ${submitted ? `<p class="small note-green">Submitted. It is on the tracker and inbox sync will move it when they write back.</p>` : `
    <div class="btn-row">${safeUrl(job.url) ? `<a class="btn red" href="${esc(job.url)}" target="_blank" rel="noopener" data-action="job-opened">Open the application ↗</a>` : ''}
      <button class="btn small" data-action="job-copy" data-what="resume">Copy resume</button><button class="btn small" data-action="job-copy" data-what="letter">Copy cover letter</button></div>
    <div class="copy-grid">${fields.map(([k, v]) => `<button class="copy-f" data-action="job-copy" data-what="field" data-v="${esc(v || '')}"><span class="mono small muted">${esc(k)}</span><span>${esc(v || '—')}</span></button>`).join('')}</div>
    <div class="btn-row" style="justify-content:flex-end; margin-top:10px"><button class="btn red big" data-action="job-advance" data-id="${esc(job.id)}" data-stage="submitted">I submitted it · +${A.STAGES[2].pts}</button></div>`}`;
}

// ---------- actions ----------
export async function onAction(act, el, ev) {
  switch (act) {
    case 'job-pane': ev?.preventDefault?.(); ui.pane = el.dataset.k; $('#modal-root').innerHTML = ''; sound.play('tap'); ctx.render(); break;
    case 'job-more': ui.limit += 40; ctx.render(); break;
    case 'job-packet': ui.packet = null; packetModal(el.dataset.id); sound.play('open'); break;
    case 'job-drop': ui.packet.dropped.push(el.dataset.line); persistPacket(); sound.play('tap'); packetModal(ui.packet.id); break;
    case 'job-undrop': ui.packet.dropped = []; persistPacket(); sound.play('tap'); packetModal(ui.packet.id); break;
    case 'job-write': {
      const job = jobById(ui.packet.id);
      ui.busy = true; packetModal(job.id);
      const ta = () => $('#job-letter');
      const res = await A.writeLetter(job, withDrops(ui.packet.resume, ui.packet.dropped), (t) => { if (ta()) ta().value = t; });
      ui.busy = false; ui.packet.letter = res.text; ui.packet.by = res.by; persistPacket();
      packetModal(job.id); sound.play('check');
      if (res.by === 'template') ctx.toast('Claude was not reachable here, so this is the template. Edit it or try again in Claude.');
      break;
    }
    case 'job-save': {
      const job = jobById(el.dataset.id);
      const pts = A.prepare(job, evaluateJob(ctx.skills(), job, ctx.lens()), packetData());
      ctx.award(pts, ev); sound.play('stamp'); ctx.render(); packetModal(job.id);
      break;
    }
    case 'job-confirm': {
      const job = jobById(el.dataset.id);
      let pts = A.prepare(job, evaluateJob(ctx.skills(), job, ctx.lens()), packetData());
      pts += A.advance(job.id, 'confirmed');
      sound.play('stamp'); setTimeout(() => sound.play('levelup'), 220);
      ctx.award(pts, ev);
      ctx.render(); packetModal(job.id);
      break;
    }
    case 'job-advance': {
      const pts = A.advance(el.dataset.id, el.dataset.stage);
      if (pts) { sound.play(el.dataset.stage === 'offer' ? 'unlock' : 'stamp'); ctx.award(pts, ev); }
      ctx.render(); if ($('#modal-root').innerHTML) packetModal(el.dataset.id);
      break;
    }
    case 'job-copy': {
      const P = ui.packet;
      const text = el.dataset.what === 'resume' ? A.resumeText(withDrops(P.resume, P.dropped)) : el.dataset.what === 'letter' ? ($('#job-letter')?.value || P.letter) : el.dataset.v;
      try { await navigator.clipboard.writeText(text || ''); ctx.toast('Copied.'); sound.play('tap'); } catch { ctx.toast('Copy was blocked here. Select the text and copy it.'); }
      break;
    }
    case 'job-opened': sound.play('page'); break;
    case 'job-auto': A.saveMe({ autoSubmit: !A.me().autoSubmit }); sound.play('check'); ctx.render(); break;
    case 'job-sync': {
      ui.syncing = true; ctx.render();
      let r;
      try { r = await A.syncInbox(); } catch (e) { r = { ok: false, why: e?.message || 'Inbox check failed.' }; }
      ui.syncing = false;
      ctx.toast(r.ok ? `Read ${r.scanned} emails · matched ${r.matched} applications · moved ${r.moved}` : r.why);
      if (r.ok && r.moved) ctx.award(0);
      ctx.render();
      break;
    }
    default: return false;
  }
  return true;
}

function packetData() { const P = ui.packet; return { dropped: P.dropped, letter: $('#job-letter')?.value ?? P.letter, by: P.by }; }
function persistPacket() { if (A.apps()[ui.packet.id]) A.savePacket(ui.packet.id, packetData()); }

export function onChange(t) {
  if (t.id === 'job-family') { ui.family = t.value; ui.limit = 40; sound.play('tap'); ctx.render(); return true; }
  if (t.id === 'job-easy') { ui.easy = t.checked; sound.play('tap'); ctx.render(); return true; }
  if (t.id === 'job-q') { ui.q = t.value; ctx.render(); setTimeout(() => { const q = $('#job-q'); q?.focus(); q?.setSelectionRange(q.value.length, q.value.length); }); return true; }
  if (t.dataset?.me) { A.saveMe({ [t.dataset.me]: t.value.trim() }); sound.play('tap'); ctx.render(); return true; }
  if (t.id === 'job-letter' && ui.packet) { ui.packet.letter = t.value; persistPacket(); return true; }
  return false;
}
