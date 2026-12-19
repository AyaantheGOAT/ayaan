import { Tracker, EXERCISES, L, angle, tilt, pickSide, repYield, enrichment, stageOf } from './counter.js';

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
const KEY = 'mandate.v1';
const $ = (id) => document.getElementById(id);

// ── Saved progress ────────────────────────────────────────────────
const save = load();
function load() {
  try { return { fuel: 0, skimmed: 0, sessions: [], kind: 'pushup', voice: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { return { fuel: 0, skimmed: 0, sessions: [], kind: 'pushup', voice: true }; }
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} }

const localDay = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function streak() {
  const days = new Set(save.sessions.map((s) => s.day));
  let n = 0;
  const d = new Date();
  if (!days.has(localDay(d))) d.setDate(d.getDate() - 1); // today not done yet keeps yesterday's streak alive
  while (days.has(localDay(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ── Screens ───────────────────────────────────────────────────────
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id);
}

const ICONS = {
  pushup: '<svg viewBox="0 0 48 32"><circle cx="9" cy="12" r="3.5"/><path d="M12 15l26 5M14 16l-2 10M38 20l6 6M3 27h42"/></svg>',
  squat: '<svg viewBox="0 0 48 32"><circle cx="20" cy="4.5" r="3.5"/><path d="M20 8l-3 10 12 0 -4 10M17 18l-6 0M14 12l10 0M5 29h38"/></svg>',
  plank: '<svg viewBox="0 0 48 32"><circle cx="8" cy="15" r="3.5"/><path d="M11 18l30 5M13 19l0 7 6 0M41 23l3 3M3 27h42"/></svg>',
};

function renderPicker() {
  $('picker').innerHTML = Object.entries(EXERCISES).map(([k, e]) =>
    `<button class="pick" role="radio" data-k="${k}" aria-checked="${k === save.kind}">${ICONS[k]}<span>${e.name}</span></button>`).join('');
  $('viewTip').textContent = EXERCISES[save.kind].view;
}
$('picker').addEventListener('click', (e) => {
  const b = e.target.closest('.pick');
  if (!b) return;
  save.kind = b.dataset.k; persist(); renderPicker();
});

function blades(id) {
  const g = $(id);
  g.innerHTML = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const x1 = 100 + Math.cos(a) * 70, y1 = 100 + Math.sin(a) * 70;
    const x2 = 100 + Math.cos(a + 0.35) * 80, y2 = 100 + Math.sin(a + 0.35) * 80;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }).join('');
}

function renderHome() {
  const pct = enrichment(save.fuel);
  $('homePct').textContent = pct.toFixed(1) + '%';
  $('homeStage').textContent = stageOf(pct).name;
  $('homeArc').style.strokeDasharray = `${(pct / 90) * 100} 100`;
  const s = streak();
  $('streak').innerHTML = s ? `<b>${s}</b> day streak` : '';
  renderPicker();
}

// ── Centrifuge spin (shared by home + workout rings) ──────────────
let spin = 0, spinSpeed = 20, spinTarget = 20;
function spinLoop() {
  spinSpeed += (spinTarget - spinSpeed) * 0.04;
  spinTarget += (20 - spinTarget) * 0.01; // bursts decay back to idle
  spin = (spin + spinSpeed / 60) % 360;
  $('homeBlades').style.transform = `rotate(${spin}deg)`;
  $('workBlades').style.transform = `rotate(${spin}deg)`;
  audio.whir(spinSpeed);
  requestAnimationFrame(spinLoop);
}

// ── Sound ─────────────────────────────────────────────────────────
const audio = {
  ctx: null, hum: null, humGain: null,
  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.hum = this.ctx.createOscillator(); this.hum.type = 'sawtooth';
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
      this.humGain = this.ctx.createGain(); this.humGain.gain.value = 0;
      this.hum.connect(f).connect(this.humGain).connect(this.ctx.destination); this.hum.start();
    } catch { this.ctx = null; }
  },
  whir(speed) {
    if (!this.ctx || !working) { if (this.humGain) this.humGain.gain.value = 0; return; }
    this.hum.frequency.value = 40 + speed * 0.9;
    this.humGain.gain.value = Math.min(0.05, Math.max(0, (speed - 20) / 2500));
  },
  tone(freq, dur = 0.12, type = 'sine', vol = 0.2, slide = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  rep(gradeName) {
    this.tone(70, 0.18, 'sine', 0.5, 0.5); // body thunk
    if (gradeName === 'perfect') { this.tone(880, 0.25, 'triangle', 0.15, 1.5); setTimeout(() => this.tone(1320, 0.3, 'triangle', 0.1), 70); }
    else if (gradeName === 'good') this.tone(660, 0.18, 'triangle', 0.12, 1.2);
    else this.tone(140, 0.25, 'square', 0.08, 0.7);
  },
  tick() { this.tone(520, 0.08, 'square', 0.08); },
  go() { this.tone(780, 0.3, 'triangle', 0.18, 1.4); },
};

let lastSpoken = '', lastSpokenAt = 0;
function say(text, force = false) {
  if (!save.voice || !('speechSynthesis' in window)) return;
  const now = performance.now();
  if (!force && (text === lastSpoken && now - lastSpokenAt < 6000 || now - lastSpokenAt < 2200)) return;
  lastSpoken = text; lastSpokenAt = now;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.rate = 1.1; u.pitch = 0.9;
  speechSynthesis.speak(u);
}

// ── Pose model ────────────────────────────────────────────────────
let landmarker = null;
const modelReady = (async () => {
  try {
    const { PoseLandmarker, FilesetResolver } = await import(`${MP}/vision_bundle.mjs`);
    const files = await FilesetResolver.forVisionTasks(`${MP}/wasm`);
    const make = (delegate) => PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL, delegate },
      runningMode: 'VIDEO', numPoses: 1,
      minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5,
    });
    try { landmarker = await make('GPU'); } catch { landmarker = await make('CPU'); }
    $('modelNote').textContent = 'Body tracking ready · runs on this device, video never leaves it';
    return true;
  } catch (err) {
    console.error(err);
    $('modelNote').textContent = 'Could not load body tracking. Check your connection and reload.';
    return false;
  }
})();

// ── Camera ────────────────────────────────────────────────────────
const video = $('video'), canvas = $('overlay'), ctx = canvas.getContext('2d');
let stream = null, facing = 'user';

async function openCamera() {
  stopCamera();
  $('camError').hidden = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false, video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
    });
    video.srcObject = stream;
    await video.play();
    const mirror = facing === 'user';
    video.classList.toggle('mirror', mirror); mirrored = mirror;
    return true;
  } catch (err) {
    $('camErrorText').textContent = !window.isSecureContext
      ? 'The camera needs a secure (https) link.'
      : err.name === 'NotAllowedError' ? 'Camera permission was blocked. Allow it in your browser settings, then try again.'
      : 'Could not open the camera: ' + err.message;
    $('camError').hidden = false;
    return false;
  }
}
function stopCamera() { stream?.getTracks().forEach((t) => t.stop()); stream = null; }

let wakeLock = null;
async function keepAwake() { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (working && document.visibilityState === 'visible') keepAwake(); });

// ── Workout ───────────────────────────────────────────────────────
let tracker = null, working = false, armed = false, setFuel = 0, setSkim = 0, startFuel = 0, lastVideoTime = -1, formLive = 0;

async function startSet() {
  audio.init(); audio.ctx?.resume();
  const ex = EXERCISES[save.kind];
  tracker = new Tracker(save.kind);
  setFuel = 0; setSkim = 0; startFuel = save.fuel; formLive = 0;
  $('hudName').textContent = ex.name;
  $('unit').textContent = ex.unit === 'sec' ? 'clean sec' : 'reps';
  $('count').textContent = '0';
  $('lastRep').textContent = '—'; $('lastRep').className = 'chip';
  $('setArc').style.strokeDasharray = '0 100';
  setCue(ex.view, '');
  updateEnrich();
  show('work');
  working = true; armed = false;
  keepAwake();
  if (!(await openCamera())) return;
  if (!landmarker && !(await modelReady)) { setCue('Body tracking failed to load', 'warn'); return; }
  requestAnimationFrame(loop);
  await countdown();
  armed = true;
}

async function countdown() {
  const el = $('countdown');
  el.classList.add('on');
  say('Get in position', true);
  for (const n of [3, 2, 1]) {
    el.innerHTML = `<div>${n}<small>${EXERCISES[save.kind].view}</small></div>`;
    audio.tick();
    await new Promise((r) => setTimeout(r, 1000));
    if (!working) return;
  }
  el.classList.remove('on');
  audio.go();
  say('Go', true);
}

function loop() {
  if (!working) return;
  if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    const now = performance.now();
    const res = landmarker.detectForVideo(video, now);
    const lm = res.landmarks?.[0] ?? null;
    const aspect = video.videoWidth / video.videoHeight;
    const r = armed ? tracker.update(lm, now, aspect) : null;
    draw(lm, r);
    if (r) onFrame(r);
  }
  requestAnimationFrame(loop);
}

function setCue(text, cls) {
  const c = $('cue');
  if (c.textContent !== text) c.textContent = text;
  c.className = 'cue ' + (cls || '');
}

function onFrame(r) {
  // live form meter: how clean the body looks right now
  let live = 0;
  if (r.live) {
    if (tracker.kind === 'squat') live = r.live.upright ? Math.max(0, Math.min(1, (65 - r.live.torso) / 25)) : 0;
    else live = r.live.flat ? Math.max(0, Math.min(1, (r.live.line - 140) / 25)) : 0;
  }
  formLive += (live - formLive) * 0.2;
  const fill = $('formFill');
  fill.style.width = (formLive * 100).toFixed(0) + '%';
  fill.style.background = formLive > 0.75 ? 'var(--glow)' : formLive > 0.45 ? 'var(--good)' : 'var(--bad)';

  const warn = r.status === 'lost' || r.status === 'broken' || /hips|lower your|chest|deeper|slow/i.test(r.cue);
  setCue(r.cue, r.rep?.grade === 'perfect' ? 'hot' : warn ? 'warn' : '');
  if (warn && r.status !== 'lost') say(r.cue);
  if (r.status === 'lost' && tracker.lostSince && performance.now() - tracker.lostSince > 4000) say('Show your whole body');

  if (tracker.kind === 'plank') $('count').textContent = tracker.count;
  if (r.rep) onRep(r.rep);
}

function onRep(rep) {
  const { kept, skimmed } = repYield(rep);
  setFuel += kept; setSkim += skimmed;
  save.fuel += kept; save.skimmed += skimmed;
  const before = enrichment(save.fuel - kept), after = enrichment(save.fuel);

  const n = $('count');
  if (tracker.kind !== 'plank') n.textContent = tracker.count;
  n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop');
  $('setArc').style.strokeDasharray = `${((tracker.reps.length % 10) || 10) * 10} 100`;

  const chip = $('lastRep');
  chip.textContent = `${rep.grade === 'perfect' ? 'Perfect' : rep.grade === 'good' ? 'Good' : 'Sloppy'} · ${rep.score}`;
  chip.className = 'chip ' + rep.grade;

  floatText(`+${(after - before).toFixed(2)}% enriched`, rep.grade);
  if (skimmed > 0) setTimeout(() => floatText(`${Math.round((skimmed / (kept + skimmed)) * 100)}% skimmed by corruption`, 'sloppy'), 350);

  spinTarget = Math.min(900, spinTarget + (rep.grade === 'perfect' ? 140 : rep.grade === 'good' ? 90 : 35));
  audio.rep(rep.grade);
  navigator.vibrate?.(rep.grade === 'perfect' ? [30, 40, 30] : 25);
  if (rep.issues.length) say(rep.issues[0], true);
  else if (tracker.kind !== 'plank' && tracker.reps.length % 5 === 0) say(String(tracker.reps.length), true);
  updateEnrich();
  persist();
}

function floatText(text, cls) {
  const el = document.createElement('div');
  el.className = 'float ' + cls; el.textContent = text;
  $('floaters').append(el);
  setTimeout(() => el.remove(), 1500);
}

function updateEnrich() { $('workPct').textContent = enrichment(save.fuel).toFixed(2) + '%'; }

// ── Form overlay: you on camera, with your skeleton and form guides ──
const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32]];
const GOOD = '#3d9bff', BAD = '#ff5a3c', OK = '#eef3f5';
let mirrored = true;

// Map normalized landmarks onto the canvas the way object-fit: cover shows the video.
function mapper() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const cw = Math.round(canvas.clientWidth * dpr), ch = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const vw = video.videoWidth || 1, vh = video.videoHeight || 1;
  const sc = Math.max(cw / vw, ch / vh), ox = (cw - vw * sc) / 2, oy = (ch - vh * sc) / 2;
  return {
    dpr,
    P: (p) => { const x = ox + p.x * vw * sc; return { x: mirrored ? cw - x : x, y: oy + p.y * vh * sc }; },
  };
}

function line(a, b, color, w, dash) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.restore();
}

// Arc at joint b between rays b→a and b→c, plus an angle label.
function angleMark(a, b, c, deg, color, d) {
  const a1 = Math.atan2(a.y - b.y, a.x - b.x), a2 = Math.atan2(c.y - b.y, c.x - b.x);
  let diff = a2 - a1;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = 3 * d; ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.arc(b.x, b.y, 26 * d, a1, a1 + diff, diff < 0); ctx.stroke();
  ctx.restore();
  // label sits on the opposite side of the angle's opening
  const mid = a1 + diff / 2;
  label(Math.round(deg) + '°', { x: b.x - Math.cos(mid) * 46 * d, y: b.y - Math.sin(mid) * 46 * d }, color, d);
}

function label(text, at, color, d) {
  ctx.save();
  ctx.font = `700 ${15 * d}px Archivo, Inter, sans-serif`;
  const w = ctx.measureText(text).width + 14 * d, h = 24 * d;
  const x = Math.max(4 * d, Math.min(canvas.width - w - 4 * d, at.x - w / 2)), y = at.y - h / 2;
  ctx.fillStyle = 'rgba(7,9,11,.78)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 7 * d, y + h / 2 + 1);
  ctx.restore();
}

function draw(lm, r) {
  const { P, dpr: d } = mapper();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!lm) return;
  const vis = (i) => (lm[i]?.visibility ?? 1) >= 0.4;
  const aspect = (video.videoWidth || 1) / (video.videoHeight || 1);
  const kind = tracker?.kind ?? save.kind;
  const side = pickSide(lm, EXERCISES[kind].parts);
  const J = (part) => P(side.pt(part));
  const raw = side.pt;

  // form state drives colours
  let bodyAngle = null, bodyOk = true;
  if (kind !== 'squat') { bodyAngle = angle(raw('shoulder'), raw('hip'), raw('ankle'), aspect); bodyOk = bodyAngle >= 160; }
  const hipBelow = raw('hip').y >= raw('knee').y - 0.02;
  const lean = 90 - tilt(raw('shoulder'), raw('hip'), aspect);
  const chestOk = lean <= 50;
  const torsoColor = kind === 'squat' ? (chestOk ? GOOD : BAD) : (bodyOk ? GOOD : BAD);

  // skeleton: dark outline under a bright line so it reads on any background
  const torsoBones = new Set(['11-23', '12-24', '23-25', '24-26', '25-27', '26-28']);
  for (const [a, b] of BONES) {
    if (!vis(a) || !vis(b)) continue;
    const pa = P(lm[a]), pb = P(lm[b]);
    line(pa, pb, 'rgba(0,0,0,.55)', 9 * d);
    line(pa, pb, torsoBones.has(`${a}-${b}`) ? torsoColor : OK, 4.5 * d);
  }
  for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
    if (!vis(i)) continue;
    const p = P(lm[i]);
    ctx.fillStyle = '#07090b'; ctx.beginPath(); ctx.arc(p.x, p.y, 7 * d, 0, 7); ctx.fill();
    ctx.fillStyle = OK; ctx.beginPath(); ctx.arc(p.x, p.y, 4.5 * d, 0, 7); ctx.fill();
  }
  if (side.vis < 0.5) return;

  const sh = J('shoulder'), hip = J('hip'), knee = J('knee'), ank = J('ankle');
  if (kind === 'pushup' || kind === 'plank') {
    // the ideal straight line from shoulder to ankle
    line(sh, ank, bodyOk ? 'rgba(61,155,255,.9)' : 'rgba(255,90,60,.95)', 3 * d, [10 * d, 8 * d]);
    if (!bodyOk) {
      // show how far the hips are off that line
      const dx = ank.x - sh.x, dy = ank.y - sh.y, t = ((hip.x - sh.x) * dx + (hip.y - sh.y) * dy) / (dx * dx + dy * dy || 1);
      const foot = { x: sh.x + dx * t, y: sh.y + dy * t };
      line(hip, foot, BAD, 4 * d);
      label(hip.y > foot.y ? 'Hips sagging' : 'Hips too high', { x: hip.x, y: Math.max(hip.y, foot.y) + 30 * d }, BAD, d);
    }
    label(`Body ${Math.round(bodyAngle)}°`, { x: (sh.x + ank.x) / 2, y: Math.min(sh.y, ank.y) - 34 * d }, bodyOk ? GOOD : BAD, d);
    if (kind === 'pushup' && vis(L.elbow[side.side]) && vis(L.wrist[side.side])) {
      const el = J('elbow'), wr = J('wrist');
      const e = angle(raw('shoulder'), raw('elbow'), raw('wrist'), aspect);
      angleMark(sh, el, wr, e, e <= 95 ? GOOD : OK, d);
    }
  } else {
    // depth target: hip crease should drop below this knee-height line
    const span = Math.abs(hip.x - ank.x) + 120 * d;
    line({ x: knee.x - span, y: knee.y }, { x: knee.x + span, y: knee.y }, hipBelow ? 'rgba(61,155,255,.95)' : 'rgba(238,243,245,.7)', 3 * d, [10 * d, 8 * d]);
    label(hipBelow ? 'Depth ✓' : 'Depth line', { x: knee.x + span - 40 * d, y: knee.y - 20 * d }, hipBelow ? GOOD : OK, d);
    const k = angle(raw('hip'), raw('knee'), raw('ankle'), aspect);
    angleMark(hip, knee, ank, k, k <= 95 || hipBelow ? GOOD : OK, d);
    // chest: vertical reference from the hip vs. the actual torso
    const up = { x: hip.x, y: hip.y - Math.hypot(sh.x - hip.x, sh.y - hip.y) };
    line(hip, up, 'rgba(238,243,245,.45)', 2.5 * d, [6 * d, 8 * d]);
    label(`Lean ${Math.round(lean)}°`, { x: sh.x, y: sh.y - 34 * d }, chestOk ? GOOD : BAD, d);
  }
}

function endSet() {
  if (!working) return;
  working = false; armed = false;
  stopCamera(); wakeLock?.release?.().catch(() => {}); wakeLock = null;
  window.speechSynthesis?.cancel();
  $('countdown').classList.remove('on');
  const s = tracker.summary();
  if (s.count > 0) save.sessions.push({ day: localDay(), kind: s.kind, count: s.count, avg: s.avg, fuel: +setFuel.toFixed(3) });
  persist();
  renderSummary(s);
  show('sum');
}

function renderSummary(s) {
  const ex = EXERCISES[s.kind];
  $('sumCount').textContent = s.count;
  $('sumUnit').textContent = s.kind === 'plank' ? `clean seconds of ${s.total}` : `${ex.name.toLowerCase()}`;
  $('sumAvg').textContent = s.reps ? s.avg : '—';
  $('sumFuel').textContent = setFuel.toFixed(1);
  $('sumSkim').textContent = setSkim.toFixed(1);
  const rows = s.kind === 'plank' ? [] : [['Perfect', s.perfect, 'var(--glow)'], ['Good', s.good, 'var(--good)'], ['Sloppy', s.sloppy, 'var(--bad)']];
  const max = Math.max(1, s.reps);
  $('sumBars').innerHTML = rows.map(([l, v, c]) =>
    `<div class="bar"><span>${l}</span><i><b style="width:${(v / max) * 100}%;background:${c}"></b></i><em>${v}</em></div>`).join('');
  const from = enrichment(startFuel), to = enrichment(save.fuel);
  $('sumFrom').textContent = from.toFixed(1) + '%';
  $('sumTo').textContent = to.toFixed(1) + '%';
  $('sumStage').textContent = stageOf(to).name;
  $('sumNews').textContent = headline(s, from, to);
}

function headline(s, from, to) {
  if (s.count === 0) return 'The plant sat idle. Rivals noticed.';
  if (stageOf(to).name !== stageOf(from).name) return `Breaking: your program crossed into ${stageOf(to).name.toLowerCase()}. Foreign ministries are calling.`;
  if (setSkim > setFuel * 0.3) return 'Leaked memo: a third of today’s output vanished between the gym and the plant. Clean up your form.';
  if (s.perfect >= Math.max(3, s.reps * 0.8)) return 'Inspectors report flawless output. Your scientists are celebrating.';
  return 'Steady progress. Intelligence agencies are revising their estimates.';
}

// ── Wiring ────────────────────────────────────────────────────────
$('startBtn').addEventListener('click', startSet);
$('againBtn').addEventListener('click', startSet);
$('doneBtn').addEventListener('click', endSet);
$('closeBtn').addEventListener('click', endSet);
$('homeBtn').addEventListener('click', () => { renderHome(); show('home'); });
$('camRetry').addEventListener('click', openCamera);
$('flipBtn').addEventListener('click', () => { facing = facing === 'user' ? 'environment' : 'user'; openCamera(); });
const soundBtn = $('soundBtn');
const paintSound = () => { soundBtn.classList.toggle('off', !save.voice); soundBtn.setAttribute('aria-label', save.voice ? 'Voice coaching on' : 'Voice coaching off'); };
soundBtn.addEventListener('click', () => { save.voice = !save.voice; persist(); paintSound(); if (!save.voice) window.speechSynthesis?.cancel(); });

blades('homeBlades'); blades('workBlades');
paintSound();
renderHome();
requestAnimationFrame(spinLoop);
