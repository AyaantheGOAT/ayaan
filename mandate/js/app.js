// The president's phone: home screen, requests, pay-with-reps, apps.
import { state, save, reset, tick, resolve, addMandate, addSkim, mood, chirpFeed, headlines, streak, localDay, earnRoom, recordEarn, DAILY_CAP, buy, chargeShade,
  REQUESTS, PEOPLE, EXERCISE, RATE, repsFor } from './state.js';
import { EXERCISES } from '../counter.js';
import { runSession, runChain, modelReady } from './train.js';
import { LiveCity, FEEDS, drawFeed } from './cams.js';
import { sound, buzz } from './sound.js';
import { ITEMS, COLLECTIONS, COL, ITEM_CAM, todaysPick, SHADE_FULL } from './shop.js';

// flags plus what you own, for the drawn camera feeds
const world = () => ({ ...state.flags, own: state.owned });

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => (Math.round(n * 10) / 10).toLocaleString();

// ── wallpaper: live 3D camera of Adara ──
let live = null;
try { live = new LiveCity($('wall')); } catch (e) { console.error(e); }

// ── toast ──
let toastTimer;
function toast(text) {
  const t = $('toast'); t.textContent = text; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
}

// ── home ──
let shownBalance = state.mandate;
function renderBalance(animate) {
  const target = state.mandate;
  if (!animate) { shownBalance = target; $('balance').textContent = fmt(target); return; }
  const from = shownBalance, t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / 700), v = from + (target - from) * (1 - (1 - k) ** 3);
    $('balance').textContent = fmt(Math.round(v)); if (k < 1) requestAnimationFrame(step); else shownBalance = target;
  };
  requestAnimationFrame(step);
  const b = $('balanceBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}

function applyWorld() {
  const m = mood();
  const pill = $('moodPill');
  pill.textContent = m === 'tense' ? 'Unrest in Adara' : 'All quiet';
  pill.className = 'pill ' + m;
  live?.apply(state.flags, m, state.owned, state.theme);
}

let chirpI = 0;
function nextChirp() {
  const feed = chirpFeed(), el = $('chirpText');
  el.textContent = feed[chirpI % feed.length]; chirpI++;
  el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap');
}
$('chirp').addEventListener('click', () => { sound.init(); nextChirp(); });
setInterval(nextChirp, 7000);

let busy = false; // a card is animating its reply
function renderRequests() {
  if (busy) return;
  const box = $('requests');
  const inbox = state.inbox;
  if (!inbox.length) {
    box.innerHTML = '<div class="quiet"><b>All quiet in Arma.</b>Train to stock up Mandate for what comes next.</div>';
    return;
  }
  // events and the payload jump the queue
  const id = [...inbox].sort((a, b) => (REQUESTS[b].payload ? 2 : REQUESTS[b].event ? 1 : 0) - (REQUESTS[a].payload ? 2 : REQUESTS[a].event ? 1 : 0))[0];
  box.innerHTML = cardHTML(id) + (inbox.length > 1 ? `<div class="more">+${inbox.length - 1} more waiting</div>` : '');
  if (REQUESTS[id].payload) wirePayload(id);
}

// With ArmaGPT bought, every request comes with an opinion.
function advice(id) {
  if (!state.owned.armagpt) return '';
  const r = REQUESTS[id];
  const h = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const pick = r.options[h % r.options.length];
  const odds = 55 + (h % 40);
  const why = pick.cost ? 'the cost pays for itself in loyalty' : pick.gain ? 'money now, questions later' : pick.set ? 'it changes the board in your favour' : 'doing nothing is also a move';
  return `<p class="advice"><b>ArmaGPT</b> · ${esc(pick.label)} (${odds}% confident): ${why}.</p>`;
}

function cardHTML(id) {
  const r = REQUESTS[id], p = PEOPLE[r.from];
  if (r.payload) {
    return `<article class="req payload" data-id="${id}">
      <div class="req-head"><span class="avatar" style="background:${p.color}">${p.initials}</span><div><b>${esc(p.name)}</b> <span>${esc(p.role)}</span></div><span class="live" id="plTimer">3:00</span></div>
      <p>${esc(r.text)}</p>
      <div class="nuke-wrap">
        <button class="nuke" id="nuke" aria-label="Hold to launch">
          <svg class="nuke-ring" viewBox="0 0 120 120"><circle class="track" cx="60" cy="60" r="54"/><circle id="nukeArc" class="arc" cx="60" cy="60" r="54" pathLength="100"/></svg>
          <span class="nuke-cap"><b>HOLD</b><small>to launch</small></span>
        </button>
      </div>
      <div class="choices"><button class="choice" data-choice="1">Stand down</button></div>
    </article>`;
  }
  const opts = r.options.map((o, i) => {
    let tag = '';
    if (o.chain) tag = `<span class="cost chain-tag">${o.chain.map((s) => s.step).join(' · ')}</span>`;
    else if (o.cost) tag = `<span class="cost"><span class="coin" style="width:16px;height:16px;font-size:9px">M</span>${o.cost}</span>`;
    else if (o.gain) tag = `<span class="cost gain">+${o.gain}</span>`;
    return `<button class="choice ${i === 0 ? 'primary' : ''}" data-choice="${i}">${esc(o.label)}${tag}</button>`;
  }).join('');
  return `<article class="req ${r.event ? 'event' : ''}" data-id="${id}">
    <div class="req-head"><span class="avatar" style="background:${p.color}">${p.initials}</span><div><b>${esc(p.name)}</b> <span>${esc(p.role)}</span></div>${r.event ? '<span class="live">LIVE</span>' : ''}</div>
    <p>${esc(r.text)}</p>
    <div class="choices">${opts}</div>${advice(id)}
  </article>`;
}

$('requests').addEventListener('click', (e) => {
  const b = e.target.closest('[data-choice]');
  if (!b || busy) return;
  sound.init(); sound.tap();
  const id = b.closest('.req').dataset.id;
  choose(id, REQUESTS[id].options[+b.dataset.choice]);
});

function choose(id, o) {
  if (o.chain) return scramble(id, o);
  if (!o.cost) return apply(id, o);
  if (o.payOnly) return payWithReps(id, o);
  openSheet(id, o);
}

// Show the reply in the card, then move on.
function apply(id, o, paidNote) {
  busy = true;
  const card = document.querySelector(`.req[data-id="${id}"]`);
  const hadGain = !!o.gain;
  resolve(id, o);
  if (o.shadeMode) { state.flags.shadeAt = Date.now(); state.flags.shadeMode = o.shadeMode; state.shade = 0; save(); setTimeout(() => { open('cams'); openViewer('border'); }, 2400); }
  if (paidNote) { state.tx.unshift({ t: Date.now(), label: paidNote, amount: 0, reps: true }); save(); }
  applyWorld();
  if (card) {
    card.querySelector('.choices')?.remove();
    card.querySelector('.nuke-wrap')?.remove();
    const typing = document.createElement('div'); typing.className = 'typing'; typing.innerHTML = '<i></i><i></i><i></i>';
    card.append(typing);
    setTimeout(() => {
      typing.outerHTML = `<div class="bubble">${esc(o.reply)}</div>`;
      sound.message();
      if (o.toast) toast(o.toast);
      if (hadGain) { renderBalance(true); sound.coin(); }
    }, 700);
    setTimeout(() => { card.classList.add('out'); }, 2600);
  }
  setTimeout(() => { busy = false; renderRequests(); }, card ? 2950 : 0);
}

// ── payment sheet ──
let sheetCtx = null;
function openSheet(id, o) {
  const r = REQUESTS[id], ex = EXERCISE[o.ex], reps = repsFor(o.cost, o.ex);
  sheetCtx = { id, o };
  $('sheetFrom').textContent = `${PEOPLE[r.from].name} · ${ex.theme}`;
  $('sheetTitle').textContent = o.label;
  $('sheetCost').textContent = `Costs ${o.cost} Mandate, or pay in reps and keep your Mandate for the Shop.`;
  $('payReps').innerHTML = `Confirm with ${reps} ${ex.verb}`;
  $('payReps').className = 'cta gold';
  const enough = state.mandate >= o.cost;
  $('payBalance').innerHTML = enough ? `Pay ${o.cost} from balance <small>(${fmt(state.mandate)} available)</small>` : `Not enough Mandate <small>(${fmt(state.mandate)} of ${o.cost})</small>`;
  $('payBalance').disabled = !enough;
  $('sheetWrap').hidden = false;
}
function closeSheet() { $('sheetWrap').hidden = true; }
$('sheetCancel').addEventListener('click', closeSheet);
$('sheetWrap').addEventListener('click', (e) => { if (e.target === $('sheetWrap')) closeSheet(); });
$('payBalance').addEventListener('click', () => {
  const { id, o } = sheetCtx; closeSheet();
  addMandate(-o.cost, `${o.label}`); renderBalance(true);
  apply(id, o);
});
$('payReps').addEventListener('click', () => { const { id, o } = sheetCtx; closeSheet(); payWithReps(id, o); });

async function payWithReps(id, o) {
  const r = REQUESTS[id], ex = EXERCISE[o.ex], reps = repsFor(o.cost, o.ex);
  const res = await runSession({ kind: o.ex, target: reps, mode: 'pay', title: o.label, sub: `${PEOPLE[r.from].name} · ${ex.theme}` });
  if (!res.completed) { toast('Not authorized'); return; }
  markTrainedToday(); charge(reps);
  apply(id, { ...o, toast: `${o.toast ?? o.label} · paid in reps, Mandate kept` }, `${o.label} · paid with ${reps} ${ex.verb}`);
}

// ── lock → load → launch ──
async function scramble(id, o) {
  const r = REQUESTS[id];
  // Sunspear paints the lock for you, so holding it takes less time
  const steps = o.chain.map((s) => s.step === 'Lock' && state.owned.sunspear ? { ...s, n: 12, line: 'Sunspear is painting him. Hold steady.' } : s);
  const res = await runChain({ steps, title: o.label });
  if (!res.completed) { toast('Scramble called off'); return; }
  markTrainedToday(); charge(res.results.reduce((a, x) => a + x.progress, 0));
  // how clean your form was decides how well it goes
  const scores = res.results.map((x) => x.summary.kind === 'plank' ? Math.min(100, (x.summary.held / Math.max(1, x.summary.total)) * 100) : x.summary.avg);
  const form = scores.reduce((a, b) => a + b, 0) / scores.length;
  let out = o.outcomes[form >= (state.owned.jet2 ? 55 : 75) || state.owned.lance ? 'clean' : 'rough'];
  if (state.owned.lance) out = { ...out, reply: 'The Lance put a round across his nose before our jet was even up. He turned so fast he nearly stalled. ⚡' };
  state.flags.jetAt = Date.now();
  const total = steps.map((s) => `${s.n}${s.ex === 'plank' ? 's plank' : ' ' + EXERCISE[s.ex].verb}`).join(', ');
  apply(id, { ...o, ...out }, `${o.label} · ${total}`);
  sound.jet(); buzz([60, 40, 60, 40, 300]);
  setTimeout(() => { if (!document.body.classList.contains('in-session')) { open('cams'); openViewer('border'); } }, 3200);
}

// ── the big red button ──
let plTimer = null;
function wirePayload(id) {
  const r = REQUESTS[id], btn = $('nuke'), arc = $('nukeArc');
  clearInterval(plTimer);
  const paintTimer = () => {
    const left = Math.max(0, r.window * 1000 - (Date.now() - (state.arrived[id] ?? Date.now())));
    const el = $('plTimer'); if (!el) return clearInterval(plTimer);
    el.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
  };
  paintTimer(); plTimer = setInterval(paintTimer, 250);

  const HOLD = 2200;
  let start = 0, raf = 0, lastPulse = 0;
  const frame = (now) => {
    const p = Math.min(1, (now - start) / HOLD);
    arc.style.strokeDasharray = `${p * 100} 100`;
    btn.style.setProperty('--p', p);
    // haptic pulses get closer together as it charges
    const gap = 260 - p * 210;
    if (now - lastPulse > gap) { lastPulse = now; buzz(12 + Math.round(p * 30)); sound.charge(p); }
    if (p >= 1) return launch(id);
    raf = requestAnimationFrame(frame);
  };
  const down = (e) => { e.preventDefault(); sound.init(); start = performance.now(); lastPulse = 0; btn.classList.add('holding'); raf = requestAnimationFrame(frame); };
  const up = () => { if (!start) return; cancelAnimationFrame(raf); start = 0; btn.classList.remove('holding'); arc.style.strokeDasharray = '0 100'; btn.style.setProperty('--p', 0); buzz(0); };
  btn.addEventListener('pointerdown', down);
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, up);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());

  function launch() {
    cancelAnimationFrame(raf); start = 0; clearInterval(plTimer);
    btn.classList.remove('holding'); btn.classList.add('fired');
    const flash = document.createElement('div'); flash.className = 'flash'; document.body.append(flash);
    sound.boom(); buzz([400, 80, 250, 80, 600]);
    setTimeout(() => flash.remove(), 2600);
    setTimeout(() => apply(id, r.options[0]), 900);
  }
}

// ── panels ──
let openPanel = null;
function open(name) {
  sound.init(); sound.tap();
  openPanel = name;
  for (const p of document.querySelectorAll('.panel')) p.classList.toggle('on', p.id === name);
  if (name === 'bank') renderBank();
  if (name === 'news') renderNews();
  if (name === 'train') renderTrain();
  if (name === 'cams') renderCams();
  if (name === 'shop') { renderShop(); $('shop').scrollTop = 0; }
}
function close() { openPanel = null; for (const p of document.querySelectorAll('.panel')) p.classList.remove('on'); }
for (const b of document.querySelectorAll('[data-open]')) b.addEventListener('click', () => open(b.dataset.open));
for (const b of document.querySelectorAll('[data-close]')) b.addEventListener('click', close);
$('balanceBtn').addEventListener('click', () => open('bank'));

// Bank
function renderBank() {
  $('bankBalance').textContent = fmt(state.mandate);
  const week = Date.now() - 7 * 864e5;
  const earned = state.tx.filter((t) => t.t > week && t.amount > 0).reduce((a, t) => a + t.amount, 0);
  $('bankWeek').textContent = `+${fmt(earned)} this week · ${streak()} day streak`;
  $('offshoreCard').innerHTML = state.owned.offshore ? `<b>Offshore account · ${fmt(state.offshore)} M</b><span>Skim from sloppy reps lands here now. Can’t be spent at home. Just in case.</span>` : '<b>Offshore account</b><span>Not opened. Some presidents keep one, just in case.</span>';
  $('offshoreCard').classList.toggle('locked', !state.owned.offshore);
  $('skimCard').innerHTML = state.skimmed > 0
    ? `<b>${fmt(state.skimmed)} Mandate skimmed</b><span>Sloppy reps lose half to corrupt officials. Minister Daro’s villa got a new pool.</span>`
    : '<b>Nothing skimmed yet</b><span>Keep your form clean and every rep reaches the treasury.</span>';
  $('txList').innerHTML = state.tx.slice(0, 30).map((t) => {
    const cls = t.reps ? 'reps' : t.amount >= 0 ? 'pos' : 'neg';
    const amt = t.reps ? 'Paid in reps' : `${t.amount >= 0 ? '+' : ''}${fmt(t.amount)}`;
    return `<li><span>${esc(t.label)}<small>${new Date(t.t).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</small></span><b class="${cls}">${amt}</b></li>`;
  }).join('');
}
$('resetBtn').addEventListener('click', () => { reset(); renderBalance(false); applyWorld(); renderRequests(); renderBank(); toast('Progress reset'); });

// News
let channel = 'ant';
function renderNews() {
  const h = headlines()[channel];
  $('newsList').innerHTML = h.map((x, i) => `<div class="story ${channel}"><small>${channel === 'ant' ? 'ANT · ARMA NATIONAL TELEVISION' : 'GNN · WORLD'}${i === 0 ? ' · LATEST' : ''}</small><b>${esc(x)}</b></div>`).join('');
}
for (const b of document.querySelectorAll('[data-ch]')) b.addEventListener('click', () => {
  channel = b.dataset.ch;
  for (const x of document.querySelectorAll('[data-ch]')) x.setAttribute('aria-selected', x === b);
  renderNews();
});

// Train
function renderTrain() {
  $('picker').innerHTML = Object.entries(EXERCISE).map(([k, e]) =>
    `<button class="pick" role="radio" data-k="${k}" aria-checked="${k === state.kind}"><div><b>${e.name}</b><span>${e.theme}</span></div><span class="rate">${RATE[k]} M / ${k === 'plank' ? 'sec' : 'rep'}</span></button>`).join('');
  $('viewTip').textContent = EXERCISES[state.kind].view;
  const s = streak();
  const room = earnRoom();
  const shadeNote = state.owned.shade ? ` · Shade ${state.shade ?? 0}/${SHADE_FULL}` : '';
  $('streakNote').textContent = (room ? `${room} of ${DAILY_CAP} Mandate left to earn today` : 'Daily cap reached · training still keeps your streak') + (s ? ` · ${s} day streak` : '') + shadeNote;
}
$('picker').addEventListener('click', (e) => {
  const b = e.target.closest('.pick'); if (!b) return;
  state.kind = b.dataset.k; save(); renderTrain();
});
modelReady.then((ok) => { $('modelNote').textContent = ok ? 'Body tracking ready · runs on this phone, video never leaves it' : 'Body tracking could not load. Check your connection and reload.'; });

// reps from any session charge Shade
function charge(reps) { if (chargeShade(Math.round(reps))) setTimeout(() => { toast('Shade is fully charged'); sound.alert(); }, 1800); }
function markTrainedToday() { const d = localDay(); if (!state.days.includes(d)) { state.days.push(d); save(); } }

$('trainStart').addEventListener('click', async () => {
  const kind = state.kind, ex = EXERCISE[kind];
  const room = earnRoom();
  const res = await runSession({ kind, mode: 'train', cap: room, title: 'Training', sub: `${ex.name} · ${RATE[kind]} M per clean ${kind === 'plank' ? 'second' : 'rep'}` });
  const raw = Math.floor(res.earned), earned = Math.min(raw, room);
  if (raw > 0 && earned === 0) { markTrainedToday(); toast('Daily cap already reached · streak kept'); close(); return; }
  if (earned > 0) {
    recordEarn(earned); charge(res.summary.count);
    markTrainedToday();
    const s = res.summary;
    addMandate(earned, `Training · ${s.count} ${kind === 'plank' ? 'sec plank' : ex.verb}`);
    if (res.skimmed > 0) addSkim(res.skimmed);
    renderBalance(true); sound.coin();
    toast(raw > earned ? `+${earned} Mandate · daily cap reached` : `+${earned} Mandate deposited${res.skimmed > 0 ? ` · ${fmt(res.skimmed)} skimmed` : ''}`);
    close();
  } else toast('No clean reps, nothing deposited');
});

// Cams
const tiles = [];
function renderCams() {
  $('camGrid').innerHTML = FEEDS.filter((f) => !f.needs || state.owned[f.needs]).map((f) => `<button class="tile" data-feed="${f.id}"><canvas></canvas><em class="${f.secret ? 'secret' : ''}">${f.cam}${f.secret ? ' · HIDDEN' : ''}</em><i class="rec"></i><span>${esc(f.name)}</span></button>`).join('');
  tiles.length = 0;
  for (const el of document.querySelectorAll('.tile')) {
    const c = el.querySelector('canvas'); const r = el.getBoundingClientRect();
    c.width = Math.round(r.width * Math.min(2, devicePixelRatio)); c.height = Math.round(r.height * Math.min(2, devicePixelRatio));
    tiles.push({ id: el.dataset.feed, canvas: c, g: c.getContext('2d') });
  }
}
$('camGrid').addEventListener('click', (e) => { const t = e.target.closest('.tile'); if (t) openViewer(t.dataset.feed); });

const NOTES = {
  adara: () => adaraNote(),
  border: () => state.flags.jetAt && Date.now() - state.flags.jetAt < 90000 ? 'Your jet, low over the valley. The intruder is already heading home.' : state.flags.squad ? 'Your squad is dug in at the post. Abyssa’s lights across the valley.' : 'One guard and a barrier. Abyssa’s lights across the valley.',
  port: () => state.flags.pier ? 'A foreign warship at your north pier. Paid in full.' : 'Cargo and cranes. The north pier sits empty.',
  sat: () => state.flags.squad ? 'One camp left on their side. Your squad pushed the rest back.' : 'Three Abyssan camps within 20 km of the line.',
  site7: () => state.owned.centrifuges ? 'Crates marked “farm equipment” every night now.' : state.flags.test ? 'Seismic sensors are still settling.' : 'Trucks in, trucks out. Nobody outside this phone knows what is inside.',
};
// What the Adara cam is showing, newest thing you funded first.
const ADARA_NOTES = {
  f1: 'Race cars lapping the square. The grandstand is full.', festival: 'Red Sea Sound on the plaza. Lasers over the palace.',
  art: 'Nobody can explain the chrome thing. Everybody photographs it.', dispensary: 'Green crosses glowing on the north side.',
  market: 'Night market on South Avenue. Smells like grilled fish from here.', palaceGold: 'The palace, in gold. Visible from the end of the avenue.',
  lightshow: 'The palace changes colour every few seconds.', theme_neon: 'Neon Adara. The whole city lit like a game.',
  theme_golden: 'Golden Adara. Permanent golden hour.', cablecar: 'Cable cars gliding over the rooftops toward the palace.', supertrees: 'The Supertrees glowing purple over the plaza.',
  fountain: 'The fountain show around the statue. Kids soaked.', ski: 'Ski Adara on the skyline. Snow inside, 40 degrees outside.', trees: 'Trees along every road now.',
  medidrones: 'Medical drones crossing the sky, red lights blinking.', statueTurn: 'The statue turning slowly toward the sun.', police: 'Police supercars on the ring road. Mostly for photos.',
  transit: 'Green buses on every lane. Free.', carfree: new Date().getDay() === 0 ? 'Car-free Sunday. The ring road is full of people.' : 'Normal traffic. Sunday the road belongs to people.', superstar: 'Marante on every billboard.', statue: 'The statue shines gold over the plaza.', lambo: 'That gold car outside the palace is yours.',
  esports: 'Esports finals on the billboard. ArmaTel is streaming it.', fashion: 'Fashion week posters on every corner.', solar: 'Every window lit. Not one blackout this week.',
};
function adaraNote() {
  const latest = Object.entries(state.owned).filter(([id]) => ADARA_NOTES[id]).sort((a, b) => b[1] - a[1])[0];
  if (latest) return ADARA_NOTES[latest[0]];
  return state.flags.daroAudited ? 'The gold car outside the ministry is gone.' : 'That gold car outside the ministry belongs to Minister Daro.';
}
let viewing = null;
function openViewer(id) {
  sound.tap();
  viewing = id;
  const v = $('viewer');
  v.classList.add('on'); v.classList.toggle('live', id === 'adara');
  document.body.classList.toggle('viewing', id === 'adara');
  $('viewerNote').textContent = NOTES[id]();
  const c = $('viewCanvas'), dpr = Math.min(2, devicePixelRatio);
  c.width = Math.round(innerWidth * dpr); c.height = Math.round(innerHeight * dpr);
}
$('viewerClose').addEventListener('click', () => { viewing = null; $('viewer').classList.remove('on'); document.body.classList.remove('viewing'); });

// ── shop ──
const colStyle = (id) => { const c = COL[ITEMS[id].col]; return `--a:${c.a};--b:${c.b}`; };
const priceTag = (id) => {
  const it = ITEMS[id];
  if (state.owned[id]) return it.theme ? `<span class="tag built">${state.theme === it.theme ? 'Active' : 'Built · tap to apply'}</span>` : '<span class="tag built">Built</span>';
  return `<span class="tag">${it.price} M</span>`;
};
function projectCard(id) {
  const it = ITEMS[id];
  return `<button class="pcard ${state.owned[id] ? 'owned' : ''}" data-item="${id}">
    <span class="pthumb" style="${colStyle(id)}"><svg viewBox="0 0 64 64">${it.art}</svg></span>
    <b>${esc(it.name)}</b><span class="pfrom">${esc(it.seller)}</span>${priceTag(id)}
  </button>`;
}
function renderShop() {
  $('shopBal').textContent = fmt(state.mandate);
  const pick = todaysPick(localDay(), state.owned, state.flags);
  $('shopPick').innerHTML = pick ? `<button class="hero" data-item="${pick}" style="${colStyle(pick)}">
      <span class="kicker">Today’s pick</span>
      <svg viewBox="0 0 64 64">${ITEMS[pick].art}</svg>
      <b>${esc(ITEMS[pick].name)}</b>
      <span class="hero-insp">${esc(ITEMS[pick].insp)}</span>
      ${priceTag(pick)}
    </button>` : '';
  $('shopRows').innerHTML = COLLECTIONS.filter((c) => !c.hidden?.(state.flags)).map((c) => {
    const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].col === c.id);
    ids.sort((x, y) => (!!state.owned[x] - !!state.owned[y]));   // unbuilt first, built at the end
    const built = ids.filter((id) => state.owned[id]).length;
    return `<section class="prow">
      <header><div><h2>${esc(c.name)}</h2><span>${esc(c.blurb)}</span></div>${built ? `<em>${built} of ${ids.length} built</em>` : ''}</header>
      <div class="pscroll">${ids.map(projectCard).join('')}</div>
    </section>`;
  }).join('');
}
$('shop').addEventListener('click', (e) => { const b = e.target.closest('[data-item]'); if (b) openItem(b.dataset.item); });

// where to go look at what you bought
let itemId = null;
function openItem(id) {
  sound.tap();
  const it = ITEMS[id]; itemId = id;
  $('itemArt').setAttribute('style', colStyle(id)); $('itemArt').className = 'item-art';
  $('itemArt').innerHTML = `<svg viewBox="0 0 64 64">${it.art}</svg>`;
  $('itemSeller').textContent = `${it.seller} · ${COL[it.col].name}`;
  $('itemInsp').textContent = it.insp;
  $('itemName').textContent = it.name;
  $('itemLine').textContent = it.line;
  $('itemShows').textContent = it.shows;
  $('itemDm').hidden = true;
  const short = state.mandate < it.price, own = !!state.owned[id];
  $('buyLabel').innerHTML = own ? (it.theme ? (state.theme === it.theme ? 'Turn off' : 'Apply this look') : ITEM_CAM[id] ? 'See it on camera' : 'Built')
    : short ? `Need ${fmt(it.price - state.mandate)} more Mandate` : `Hold to buy · ${it.price} M`;
  $('buyBtn').disabled = !own && short; $('buyBtn').dataset.state = own ? 'done' : 'ready';
  $('buyBtn').dataset.mode = own && it.theme ? 'theme' : 'cam';
  if (id === 'shade' && own) $('itemShows').textContent = `Charge: ${state.shade ?? 0} of ${SHADE_FULL} reps`;
  $('buyFill').style.width = '0';
  $('itemCancel').textContent = 'Not now';
  $('itemWrap').hidden = false;
}
function closeItem() { $('itemWrap').hidden = true; itemId = null; }
$('itemCancel').addEventListener('click', closeItem);
$('itemWrap').addEventListener('click', (e) => { if (e.target === $('itemWrap')) closeItem(); });

// hold to buy: a short, satisfying press with ticks that speed up
{
  const btn = $('buyBtn'), HOLD = 900;
  let start = 0, raf = 0, lastPulse = 0;
  const frame = (now) => {
    const p = Math.min(1, (now - start) / HOLD);
    $('buyFill').style.width = (p * 100) + '%';
    if (now - lastPulse > 160 - p * 110) { lastPulse = now; buzz(10 + Math.round(p * 20)); sound.charge(p * 0.6); }
    if (p >= 1) { start = 0; return purchase(); }
    raf = requestAnimationFrame(frame);
  };
  btn.addEventListener('pointerdown', (e) => {
    if (btn.disabled) return;
    if (btn.dataset.state === 'done') return;
    e.preventDefault(); sound.init(); start = performance.now(); lastPulse = 0; raf = requestAnimationFrame(frame);
  });
  const up = () => { if (!start) return; cancelAnimationFrame(raf); start = 0; $('buyFill').style.width = '0'; };
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, up);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  btn.addEventListener('click', () => {
    // ignore the click that comes from letting go of the hold that just bought it
    if (btn.dataset.state !== 'done' || performance.now() - boughtAt < 700) return;
    const it = ITEMS[itemId];
    if ($('buyBtn').dataset.mode === 'theme') { state.theme = state.theme === it.theme ? 'classic' : it.theme; save(); applyWorld(); renderShop(); toast(state.theme === 'classic' ? 'Adara back to classic' : `${it.name} is on`); closeItem(); return; }
    const cam = ITEM_CAM[itemId]; closeItem();
    if (cam) { open('cams'); openViewer(cam); }
  });
}
let boughtAt = 0;
function purchase() {
  const id = itemId, it = ITEMS[id];
  if (!buy(id)) return;
  boughtAt = performance.now();
  sound.authorized(); sound.coin(); buzz([40, 60, 140]);
  renderBalance(true); applyWorld(); renderShop();
  $('itemArt').classList.add('bought');
  $('buyFill').style.width = '0';
  $('buyBtn').dataset.state = 'done'; $('buyBtn').dataset.mode = 'cam';
  $('buyLabel').textContent = ITEM_CAM[id] ? 'See it on camera' : 'Done';
  $('itemCancel').textContent = 'Back to the shop';
  setTimeout(() => { if (itemId !== id) return; $('itemDm').textContent = `${it.seller}: ${it.dm}`; $('itemDm').hidden = false; sound.message(); }, 600);
}

// ── clock ──
let last = performance.now(), tAcc = 0, feedT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; feedT += dt;
  tAcc += dt;
  if (tAcc > 1) {
    tAcc = 0;
    const arrived = tick();
    if (arrived.length) {
      for (const a of arrived) {
        if (a.startsWith('expired:')) { toast('Window closed'); continue; }
        const r = REQUESTS[a];
        if (r.payload || r.event) { sound.alert(); buzz([200, 100, 200]); } else { sound.message(); buzz(30); }
        toast(r.payload ? '⚠ Launch window open' : r.event ? `⚠ ${PEOPLE[r.from].name}: urgent` : `New from ${PEOPLE[r.from].name}`);
      }
      applyWorld(); renderRequests();
    }
  }
  const inSession = document.body.classList.contains('in-session');
  if (live && !inSession && (!openPanel || openPanel === 'cams' || viewing === 'adara')) live.render(dt);
  if (openPanel === 'cams' && !viewing) {
    for (const t of tiles) {
      if (t.id === 'adara') { t.g.drawImage(live.canvas, 0, 0, t.canvas.width, t.canvas.height); continue; }
      drawFeed(t.id, t.g, t.canvas.width, t.canvas.height, feedT, world(), FEEDS.find((f) => f.id === t.id), true);
    }
  }
  if (viewing && viewing !== 'adara') {
    const c = $('viewCanvas');
    drawFeed(viewing, c.getContext('2d'), c.width, c.height, feedT, world(), FEEDS.find((f) => f.id === viewing));
  }
  requestAnimationFrame(frame);
}

tick();
renderBalance(false);
applyWorld();
nextChirp();
renderRequests();
requestAnimationFrame(frame);
window.__arma = { state, tick, renderRequests, open, openViewer, openItem, live }; // for poking at it from the console
