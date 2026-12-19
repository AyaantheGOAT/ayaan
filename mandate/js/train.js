// Camera workout session: used for free training (earn Mandate) and for "authorize with reps".
import { Tracker, EXERCISES } from '../counter.js';
import { createOverlay } from './overlay.js';
import { RATE, EXERCISE } from './state.js';
import { sound, say, hush, buzz } from './sound.js';

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
const $ = (id) => document.getElementById(id);

// ── pose model (loads in the background at startup) ──
let landmarker = null;
export const modelReady = (async () => {
  try {
    const { PoseLandmarker, FilesetResolver } = await import(`${MP}/vision_bundle.mjs`);
    const files = await FilesetResolver.forVisionTasks(`${MP}/wasm`);
    const make = (delegate) => PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numPoses: 1,
      minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5,
    });
    try { landmarker = await make('GPU'); } catch { landmarker = await make('CPU'); }
    return true;
  } catch (e) { console.error(e); return false; }
})();

// ── camera ──
const video = $('video'), canvas = $('overlay');
const overlay = createOverlay(canvas, video);
let stream = null, facing = 'user', wakeLock = null;

async function openCamera() {
  stream?.getTracks().forEach((t) => t.stop());
  $('camError').hidden = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } } });
    video.srcObject = stream; await video.play();
    video.classList.toggle('mirror', facing === 'user'); overlay.setMirrored(facing === 'user');
    return true;
  } catch (err) {
    $('camErrorText').textContent = !window.isSecureContext ? 'The camera needs a secure (https) link.'
      : err.name === 'NotAllowedError' ? 'Camera permission was blocked. Allow it in your browser settings, then try again.'
      : 'Could not open the camera: ' + err.message;
    $('camError').hidden = false;
    return false;
  }
}
function stopCamera() { stream?.getTracks().forEach((t) => t.stop()); stream = null; wakeLock?.release?.().catch(() => {}); wakeLock = null; }
$('flipBtn').addEventListener('click', () => { facing = facing === 'user' ? 'environment' : 'user'; openCamera(); });
$('camRetry').addEventListener('click', openCamera);

// ── visuals that show what each rep is doing ──
function buildVisual(kind, target, mode) {
  const v = $('visual');
  v.className = 'visual ' + (mode === 'train' ? 'train' : kind);
  if (mode === 'train') { v.innerHTML = '<span class="earn-label">Earned</span><b id="earnNum">0</b><span class="coin">M</span>'; return; }
  if (kind === 'plank') {
    v.innerHTML = '<div class="shield" id="shield"><svg viewBox="0 0 40 46"><path d="M20 2 L37 8 V22 C37 33 29 41 20 44 C11 41 3 33 3 22 V8 Z"/></svg></div><div class="fw"><span id="fwLabel">Firewall holding</span><i><b id="fwFill"></b></i></div>';
    return;
  }
  const n = Math.min(target, 24);
  const icon = kind === 'pushup'
    ? '<svg viewBox="0 0 12 20"><circle cx="6" cy="3.2" r="2.6"/><path d="M2 8.5h8l-.8 6H2.8z"/><path d="M3.4 15h2v4.6h-2zM6.6 15h2v4.6h-2z"/></svg>'
    : '<i></i>';
  v.innerHTML = `<div class="units">${Array.from({ length: n }, () => `<span class="unit">${icon}</span>`).join('')}</div>`;
}
let plankWord = 'Firewall';
function paintVisual(kind, progress, target, mode, status) {
  if (mode === 'train') return;
  if (kind === 'plank') {
    $('fwFill').style.width = Math.min(100, (progress / target) * 100) + '%';
    const broken = status === 'broken' || status === 'setup' || status === 'lost';
    $('shield').classList.toggle('broken', broken);
    $('fwLabel').textContent = broken ? `${plankWord} slipping, fix your form!` : `${plankWord} holding · ${Math.floor(progress)} / ${target} s`;
    return;
  }
  const units = document.querySelectorAll('#visual .unit');
  const lit = Math.floor((progress / target) * units.length + 1e-6);
  units.forEach((u, i) => u.classList.toggle('on', i < lit));
}

// ── session ──
let session = null;

// Several sessions back to back on one camera: the lock → load → launch chain.
export async function runChain({ steps, title }) {
  const results = [];
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    const res = await runSession({ kind: st.ex, target: st.n, mode: 'pay', title, sub: st.line, label: st.label, step: { i, steps } });
    if (!res.completed) { stopCamera(); return { completed: false, results }; }
    results.push(res);
  }
  return { completed: true, results };
}

export async function runSession({ kind, target = 0, mode = 'train', title, sub, label, step, cap = Infinity }) {
  sound.init();
  const ex = EXERCISE[kind];
  const tracker = new Tracker(kind);
  const S = session = { kind, target, mode, step, cap, tracker, progress: 0, earned: 0, skimmed: 0, done: false, armed: false, lastVideoTime: -1, formLive: 0 };
  plankWord = label || 'Firewall';

  $('sesTitle').textContent = title;
  $('sesSub').textContent = sub;
  $('sesCount').textContent = mode === 'train' ? '0' : `0`;
  $('sesOf').textContent = mode === 'train' ? ex.unit : `of ${target} ${kind === 'plank' ? 'sec' : ex.verb}`;
  $('sesRing').style.strokeDasharray = '0 100';
  $('lastRep').textContent = '—'; $('lastRep').className = 'chip';
  $('finishBtn').hidden = mode !== 'train';
  $('authorized').classList.remove('on');
  $('authorized').querySelector('b').textContent = step ? step.steps[step.i].done : 'Authorized';
  const bar = $('chainBar');
  bar.hidden = !step;
  if (step) bar.innerHTML = step.steps.map((s, i) => `<span class="${i < step.i ? 'done' : i === step.i ? 'now' : ''}">${s.step}</span>`).join('<i></i>');
  buildVisual(kind, target, mode);
  setCue(EXERCISES[kind].view, '');
  document.body.classList.add('in-session');
  $('session').classList.add('on');

  if (!wakeLock) try { wakeLock = await navigator.wakeLock?.request('screen'); } catch {}
  const result = new Promise((res) => { S.resolve = res; });
  if (!stream?.active && !(await openCamera())) return result;
  if (!landmarker && !(await modelReady)) { setCue('Body tracking failed to load', 'warn'); return result; }
  requestAnimationFrame(loop);
  await countdown(S);
  if (session === S) S.armed = true;
  return result;
}

async function countdown(S) {
  const el = $('countdown');
  el.classList.add('on');
  // between chain steps you need a moment to change position
  const st = S.step?.steps[S.step.i];
  say(st ? `${st.step}. ${S.target} ${EXERCISE[S.kind].verb}` : 'Get in position', true);
  for (const n of st && S.step.i > 0 ? [5, 4, 3, 2, 1] : [3, 2, 1]) {
    const head = st ? `<em>${st.step} · ${S.target} ${EXERCISE[S.kind].verb}</em>` : '';
    el.innerHTML = `<div>${n}<small>${head}${EXERCISES[S.kind].view}</small></div>`;
    sound.tick();
    await new Promise((r) => setTimeout(r, 1000));
    if (session !== S) return;
  }
  el.classList.remove('on');
  sound.go(); say('Go', true);
}

function loop() {
  const S = session;
  if (!S || S.done) return;
  if (video.readyState >= 2 && video.currentTime !== S.lastVideoTime) {
    S.lastVideoTime = video.currentTime;
    const now = performance.now();
    const lm = landmarker.detectForVideo(video, now).landmarks?.[0] ?? null;
    const r = S.armed ? S.tracker.update(lm, now, video.videoWidth / video.videoHeight) : null;
    overlay.draw(lm, r, S.kind);
    if (r) onFrame(S, r);
  }
  requestAnimationFrame(loop);
}

function setCue(text, cls) {
  const c = $('cue');
  if (c.textContent !== text) c.textContent = text;
  c.className = 'cue ' + (cls || '');
}

function onFrame(S, r) {
  let live = 0;
  if (r.live) {
    if (S.kind === 'squat') live = r.live.upright ? Math.max(0, Math.min(1, (65 - r.live.torso) / 25)) : 0;
    else live = r.live.flat ? Math.max(0, Math.min(1, (r.live.line - 140) / 25)) : 0;
  }
  S.formLive += (live - S.formLive) * 0.2;
  const fill = $('formFill');
  fill.style.width = (S.formLive * 100).toFixed(0) + '%';
  fill.style.background = S.formLive > 0.75 ? 'var(--blue)' : S.formLive > 0.45 ? 'var(--ink)' : 'var(--red)';

  // If you're in position but nothing has counted for a while, say what we're waiting for.
  S.lastRepAt ??= performance.now();
  if (r.rep) S.lastRepAt = performance.now();
  if (S.kind !== 'plank' && r.status === 'active' && !r.rep && performance.now() - S.lastRepAt > 8000) {
    r.cue = S.kind === 'pushup' ? 'Lower your chest more, then push all the way up' : 'Sit lower, then stand all the way up';
  }
  const warn = r.status === 'lost' || r.status === 'broken' || /hips|lower your|chest|deeper|slow/i.test(r.cue);
  setCue(r.cue, r.rep?.grade === 'perfect' ? 'hot' : warn ? 'warn' : '');
  if (warn && r.status !== 'lost') say(r.cue);

  if (S.kind === 'plank') {
    // plank progress is clean seconds, continuously
    const secs = S.tracker.plankGood;
    S.earned = secs * RATE.plank;
    S.progress = secs;
    $('sesCount').textContent = Math.floor(secs);
  }
  if (r.rep && S.kind !== 'plank') onRep(S, r.rep);
  else if (r.rep) { sound.rep('perfect'); buzz(25); }
  paintVisual(S.kind, S.progress, S.target, S.mode, r.status);
  if (S.mode === 'train') {
    const e = $('earnNum'); if (e) e.textContent = Math.min(S.cap, Math.floor(S.earned));
    if (S.earned >= S.cap && !S.capped) { S.capped = true; say('Daily cap reached', true); }
    if (S.capped && !warn) setCue('Daily cap reached · extra reps count for your streak', 'hot');
  }
  ring(S);
  if (S.mode === 'pay' && S.progress >= S.target) complete(S);
}

function onRep(S, rep) {
  const value = rep.grade === 'sloppy' ? 0.5 : 1;   // sloppy reps: half gets skimmed
  S.progress += value;
  S.earned += value * RATE[S.kind];
  S.skimmed += (1 - value) * RATE[S.kind];
  const n = $('sesCount');
  n.textContent = Number.isInteger(S.progress) ? S.progress : S.progress.toFixed(1);
  n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop');
  const chip = $('lastRep');
  chip.textContent = `${rep.grade === 'perfect' ? 'Perfect' : rep.grade === 'good' ? 'Good' : 'Sloppy · half skimmed'} · ${rep.score}`;
  chip.className = 'chip ' + rep.grade;
  sound.rep(rep.grade);
  buzz(rep.grade === 'perfect' ? [30, 40, 30] : 25);
  if (rep.issues.length) say(rep.issues[0], true);
  else if (S.mode === 'pay' && S.target - S.progress <= 3 && S.target - S.progress > 0) say(String(Math.ceil(S.target - S.progress)) + ' more', true);
}

function ring(S) {
  const pct = S.mode === 'pay' ? Math.min(1, S.progress / S.target) : ((S.progress % 10) / 10);
  $('sesRing').style.strokeDasharray = `${pct * 100} 100`;
}

function complete(S) {
  if (S.done) return;
  S.done = true; S.armed = false;
  $('authorized').classList.add('on');
  sound.authorized(); buzz([40, 60, 120]);
  const more = S.step && S.step.i < S.step.steps.length - 1;
  if (more) say(S.step.steps[S.step.i].done, true);
  else say('Authorized', true);
  setTimeout(() => finish(true, more), 1500);
}

function finish(completed, keepCamera = false) {
  const S = session;
  if (!S) return;
  S.done = true; session = null;
  if (!keepCamera) { stopCamera(); hush(); }
  overlay.clear();
  $('countdown').classList.remove('on');
  if (!keepCamera) { $('session').classList.remove('on'); document.body.classList.remove('in-session'); }
  S.resolve({ completed, earned: S.earned, skimmed: S.skimmed, summary: S.tracker.summary(), progress: S.progress });
}

$('finishBtn').addEventListener('click', () => finish(true));
$('sesClose').addEventListener('click', () => finish(session?.mode === 'train'));
