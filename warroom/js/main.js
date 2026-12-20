import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildRoom } from './room.js';
import { buildStaff } from './staff.js';
import { TableMap } from './map.js';
import { CityCam } from './city.js';
import { Screens, cctvMaterial } from './screens.js';
import { ARMA_ID, nameOf } from './world.js';
import { dossier, respond, RELATIONS } from './intel.js';
import { dossierHTML, drawDossierPanel, drawPlacePanel } from './dossier.js';
import { VRMode, HoloPanel } from './vr.js';
import { buildProps, PROPS } from './props.js';
import { ROOM, TABLE } from './room.js';

const $ = (id) => document.getElementById(id);
const setStatus = (t) => { $('bootText').textContent = t; };

// ── boot ──
setStatus('Loading world map…');
const countries = await fetch('data/countries.json').then((r) => r.json());
setStatus('Powering the table…');

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
$('stage').append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050608);
scene.fog = new THREE.Fog(0x050608, 12, 26);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.05, 60);

const map = new TableMap(countries);
map.update(0, 'calm');
const room = buildRoom(scene, map.canvas);
room.mapTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();   // keeps the map sharp at a slant
const staff = buildStaff(scene, room);
const city = new CityCam(renderer);
const cctv = cctvMaterial(city.rt.texture);
room.monitors.cam.screen.material = cctv;
const screens = new Screens(room);
const props = buildProps(scene, room);

// ── post-processing: bloom on screens and beacons, film grain + vignette ──
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.4, 0.5, 0.85);
composer.addPass(bloom);
const grain = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, red: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform float red; varying vec2 vUv;
    float rand(vec2 c){ return fract(sin(dot(c, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      c += (rand(vUv * 1000.0 + fract(time)) - 0.5) * 0.035;
      float v = smoothstep(1.05, 0.25, distance(vUv, vec2(0.5)));
      c *= mix(0.35, 1.0, v);
      c = mix(c, c * vec3(1.15, 0.85, 0.85), red);
      gl_FragColor = vec4(c, 1.0); }`,
});
composer.addPass(grain);
composer.addPass(new OutputPass());

// ── camera rig ──
const SHOTS = {
  seat: { pos: new THREE.Vector3(0, 2.45, 5.0), look: new THREE.Vector3(0, 0.75, -0.7) },
  table: { pos: new THREE.Vector3(0, 4.3, 2.15), look: new THREE.Vector3(0, 0.9, -0.15) },
  cam: { pos: new THREE.Vector3(0, 2.55, -2.3), look: new THREE.Vector3(0, 2.55, -7) },
  state: { pos: new THREE.Vector3(-4.6, 2.75, -3.6), look: new THREE.Vector3(-4.6, 2.75, -7) },
  foreign: { pos: new THREE.Vector3(4.6, 2.75, -3.6), look: new THREE.Vector3(4.6, 2.75, -7) },
};
let shot = 'seat';
const rig = { pos: SHOTS.seat.pos.clone(), look: SHOTS.seat.look.clone() };
const mouse = new THREE.Vector2(), parallax = new THREE.Vector2();
function go(name) { shot = name; updateHud(); }

// ── mood ──
let mood = 'calm';
const PACE = { calm: 1, tense: 1.45, crisis: 2.5 };
function setMood(m) {
  mood = m; city.setMood(m); screens.setMood(m); audio.mood(m);
  for (const b of document.querySelectorAll('[data-mood]')) b.setAttribute('aria-pressed', b.dataset.mood === m);
  $('moodLabel').textContent = { calm: 'All quiet', tense: 'Unrest in the capital', crisis: 'COUP IN PROGRESS' }[m];
  document.body.dataset.mood = m;
}

// ── picking ──
const ray = new THREE.Raycaster();
const targets = [room.tableScreen, room.monitors.cam.screen, room.monitors.state.screen, room.monitors.foreign.screen, ...props.targets];
let hover = null;
// the floating intel panel used in VR
const holo = new HoloPanel(1.1, 0.72);
const HOLO_SEAT = { pos: new THREE.Vector3(0, 1.72, -0.35), look: new THREE.Vector3(0, 1.75, 2.0) };
const HOLO_MAP = { pos: new THREE.Vector3(1.55, 2.75, 0.85), look: new THREE.Vector3(0, 3.2, 1.85) };   // just right of you: turn your head to read
holo.mesh.position.copy(HOLO_SEAT.pos); holo.mesh.lookAt(HOLO_SEAT.look);
holo.mesh.scale.setScalar(1);
scene.add(holo.mesh);
function pickRay(r) {
  const list = holo.mesh.visible ? [holo.mesh, ...targets] : targets;
  const hit = r.intersectObjects(list, false)[0];
  if (!hit) return null;
  const base = { point: hit.point, face: hit.face, object: hit.object };
  if (hit.object === holo.mesh) return { type: 'holo', button: holo.buttonAt(hit.uv), ...base };
  if (hit.object === room.tableScreen) return { type: 'map', ...map.pick(hit.uv.x, hit.uv.y), ...base };
  if (hit.object.name.startsWith('prop:')) return { type: 'prop', key: hit.object.name.slice(5), ...base };
  return { type: 'monitor', key: hit.object.name.split(':')[1], ...base };
}
function pickAt(x, y) {
  mouse.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  return pickRay(ray);
}

const tip = $('tip');
addEventListener('pointermove', (e) => {
  if (vr?.active) return;
  parallax.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  const h = pickAt(e.clientX, e.clientY);
  hover = h;
  if (h?.type === 'map') {
    map.setHover(h.country, h.place);
    let html = '';
    if (h.place) html = `<b>${h.place.name}</b><span>${h.place.cam ? 'Click to open live camera' : 'Click for intel'}</span>`;
    else if (h.country) {
      const n = nameOf(h.country.id);
      html = h.country.id === ARMA_ID ? '<b>Arma</b><span>Your nation · click to zoom in</span>'
        : n ? `<b>${n}</b><span>Click to open their file</span>` : '<b>Unidentified nation</b><span>Low intel · invest in spies to see more</span>';
    }
    tip.innerHTML = html; tip.hidden = !html;
  } else if (h?.type === 'monitor') {
    map.setHover(null, null);
    tip.innerHTML = `<b>${{ cam: 'Live camera · Adara', state: 'State TV', foreign: 'Foreign news' }[h.key]}</b><span>Click to view</span>`;
    tip.hidden = false;
  } else { map.setHover(null, null); tip.hidden = true; }
  tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`;
  document.body.style.cursor = h && (h.type === 'monitor' || h.country || h.place) ? 'pointer' : 'default';
});

let downAt = null;
addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; audio.start(); });
addEventListener('pointerup', (e) => {
  if (vr?.active) return;
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  if (e.target.closest('.ui, #vrIntro')) return;
  const h = pickAt(e.clientX, e.clientY);
  closeSlip();
  if (!h) { back(); return; }
  audio.click();
  if (h.type === 'monitor') { go(h.key); return; }
  if (h.type === 'prop') { props.poke(h.key, audio); return; }
  if (h.place) {
    if (h.place.cam) go('cam'); else openSlip(h.place);
    return;
  }
  if (h.country) {
    if (h.country.id === ARMA_ID) { closeFile(); map.zoomTo(h.country); go('table'); }
    else { openFile(h.country); go('table'); }
    return;
  }
  // tapped open sea
  if (map.zoomed()) map.zoomTo(null); else go('seat');
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (vr?.active) exitVR(); else back(); } });
$('backBtn').addEventListener('click', back);

function back() {
  closeSlip();
  if (file) { closeFile(); audio.click(0.6); return; }
  if (['cam', 'state', 'foreign'].includes(shot)) go(map.zoomed() ? 'table' : 'seat');
  else if (map.zoomed()) map.zoomTo(null);
  else go('seat');
  audio.click(0.6);
}

function openSlip(p) {
  $('slipKind').textContent = { port: 'Port', corrupt: 'Corruption', military: 'Military', secret: 'Top secret', capital: 'Capital' }[p.kind];
  $('slipName').textContent = p.name;
  $('slipNote').textContent = p.note;
  $('slip').dataset.kind = p.kind;
  $('slip').hidden = false;
}
function closeSlip() { $('slip').hidden = true; }

// ── other nations: intel files ──
let file = null, fileReply = '', holoMode = null, holoHover = null, holoPlace = null;
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 20, 1, true),
  new THREE.MeshBasicMaterial({ color: 0xffc247, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
beam.visible = false; scene.add(beam);
function openFile(country) {
  file = { country, d: dossier(country) }; fileReply = '';
  $('file').style.setProperty('--c', RELATIONS[file.d.rel].color);
  renderFile(); $('file').hidden = vr?.active ?? false;
  if (vr?.active) showHolo('file');
  audio.beep(520, 0.12, 0.06); setTimeout(() => audio.beep(780, 0.1, 0.05), 90);
}
function closeFile() { file = null; $('file').hidden = true; beam.visible = false; if (holoMode === 'file') hideHolo(); }
function renderFile() { if (!file) return; $('file').innerHTML = dossierHTML(file.d, fileReply) + '<button class="dclose" aria-label="Close">✕</button>'; }
function act(id) {
  if (!file) return;
  fileReply = respond(file.d, id); audio.beep(id === 'sanction' ? 330 : 660, 0.15, 0.07);
  renderFile(); if (holoMode === 'file') drawHolo();
}
$('file').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.classList.contains('dclose')) closeFile(); else act(b.dataset.act);
});
function showHolo(mode, place) { holoMode = mode; holoPlace = place ?? null; holo.mesh.visible = true; drawHolo(); }
function hideHolo() { holoMode = null; holo.mesh.visible = false; }
function drawHolo() {
  if (holoMode === 'file' && file) drawDossierPanel(holo, file.d, fileReply, holoHover);
  else if (holoMode === 'place') drawPlacePanel(holo, holoPlace, { port: 'Port', corrupt: 'Corruption', military: 'Military', secret: 'Top secret', capital: 'Capital' }[holoPlace.kind] ?? 'Intel', holoHover);
}
// where a country sits on the physical table, for the light beam
function tablePoint(lonlat) {
  const [x, y] = map.project(...lonlat);
  const W = map.canvas.width, H = map.canvas.height;
  const pa = room.tableScreen.geometry.parameters;
  return room.tableScreen.localToWorld(new THREE.Vector3((x / W - 0.5) * pa.width, (0.5 - y / H) * pa.height, 0));
}

// ── VR: same room, your phone is the headset, your hand is the pointer ──
// you can roll anywhere except through walls, the table, the wall desks and the props
const SOLID = [
  [-TABLE.w / 2, -TABLE.d / 2, TABLE.w / 2, TABLE.d / 2],
  [-ROOM.w / 2, -4, -ROOM.w / 2 + 2.2, 4.3], [ROOM.w / 2 - 2.2, -4, ROOM.w / 2, 4.3],   // wall desks
  [-2.35, 5.25, -1.65, 5.95], [1.65, 5.25, 2.35, 5.95], [-5.7, 4.9, -4.7, 5.9], [3.4, 5.4, 4.0, 6.0], [-1.0, 6.3, 1.0, 7],
];
function blocked(x, z) {
  const r = 0.45;
  if (Math.abs(x) > ROOM.w / 2 - r || Math.abs(z) > ROOM.d / 2 - r) return true;
  return SOLID.some(([x0, z0, x1, z1]) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r);
}
const vr = new VRMode({
  renderer, scene, camera, pick: pickRay, blocked, start: { x: 0, z: 2.05, yaw: 0 },
  activate: (h) => vrActivate(h),
  hover: (h) => vrHover(h),
});
function vrActivate(h) {
  audio.start();
  if (!h) return;
  audio.click();
  if (h.type === 'holo') {
    if (h.button === 'close') { if (holoMode === 'file') closeFile(); else hideHolo(); }
    else if (h.button) act(h.button);
    return;
  }
  if (h.type === 'prop') { props.poke(h.key, audio); vr.say(PROPS[h.key].line); return; }
  if (h.type === 'monitor') { vr.say({ cam: 'Live camera · Adara', state: 'State TV', foreign: 'Foreign news' }[h.key]); return; }
  if (h.place) { if (holoMode === 'file') closeFile(); showHolo('place', h.place); return; }
  if (h.country) {
    if (h.country.id === ARMA_ID) { closeFile(); hideHolo(); map.zoomTo(map.zoomed() ? null : h.country); }
    else openFile(h.country);
    return;
  }
  if (map.zoomed()) map.zoomTo(null);
}
function vrHover(h) {
  const hb = h?.type === 'holo' ? h.button : null;
  if (hb !== holoHover) { holoHover = hb; if (holoMode) drawHolo(); }
  if (h?.type === 'map') {
    map.setHover(h.country, h.place);
    if (h.place) return h.place.name;
    if (h.country) return h.country.id === ARMA_ID ? 'Arma · you' : (nameOf(h.country.id) ?? 'Unidentified nation');
  } else map.setHover(null, null);
  if (h?.type === 'chair') return { stick: 'Joystick · pinch and move to steer', fwd: 'Forward · pinch or look to roll', back: 'Reverse · pinch or look', map: 'Map view · pinch or look', exitmap: 'Back to the chair' }[h.chair];
  if (h?.type === 'prop') return PROPS[h.key].name;
  if (h?.type === 'monitor') return { cam: 'Live camera', state: 'State TV', foreign: 'Foreign news' }[h.key];
  return null;
}
async function enterVR(stereo) {
  $('vrIntro').hidden = true; closeSlip(); tip.hidden = true;
  go('seat'); audio.start();
  await vr.enter({ stereo });
  if (file) { $('file').hidden = true; showHolo('file'); }
}
function exitVR() {
  vr.exit(); hideHolo();
  camera.fov = 50; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  if (file) { $('file').hidden = false; }
}
$('vrBtn').addEventListener('click', () => { $('vrIntro').hidden = false; });
$('vrCancel').addEventListener('click', () => { $('vrIntro').hidden = true; });
$('vrStereo').addEventListener('click', () => enterVR(true));
$('vrMono').addEventListener('click', () => enterVR(false));
$('vrExit').addEventListener('click', exitVR);

for (const b of document.querySelectorAll('[data-view]')) b.addEventListener('click', () => {
  map.setMode(b.dataset.view);
  for (const x of document.querySelectorAll('[data-view]')) x.setAttribute('aria-pressed', x === b);
  if (shot === 'seat') go('table');
  audio.click(0.8);
});
for (const b of document.querySelectorAll('[data-mood]')) b.addEventListener('click', () => setMood(b.dataset.mood));
$('muteBtn').addEventListener('click', () => { audio.toggle(); $('muteBtn').textContent = audio.muted ? 'Sound off' : 'Sound on'; });

function updateHud() {
  $('backBtn').hidden = shot === 'seat' && !map.zoomed();
  $('hint').textContent = shot === 'seat' ? 'Click the table map, a country, or a wall screen'
    : shot === 'table' ? (map.showPins() ? 'Click a pin · Esc to step back' : 'Click Arma to zoom in · Esc to step back')
    : 'Esc to step back';
}

// ── sound (synthesised, no files) ──
const audio = {
  ctx: null, master: null, muted: false, alarmOsc: null, alarmGain: null,
  start() {
    if (this.ctx) return;
    try {
      const c = this.ctx = new AudioContext();
      this.master = c.createGain(); this.master.gain.value = 0.6; this.master.connect(c.destination);
      // room tone: low detuned hum through a lowpass
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180; lp.connect(this.master);
      for (const f of [55, 55.7, 110.4]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const g = c.createGain(); g.gain.value = 0.05; o.connect(g).connect(lp); o.start(); }
      this.alarmGain = c.createGain(); this.alarmGain.gain.value = 0; this.alarmGain.connect(this.master);
      this.alarmOsc = c.createOscillator(); this.alarmOsc.type = 'square'; this.alarmOsc.frequency.value = 620;
      const af = c.createBiquadFilter(); af.type = 'lowpass'; af.frequency.value = 1400;
      this.alarmOsc.connect(af).connect(this.alarmGain); this.alarmOsc.start();
      this.mood(mood);
    } catch { this.ctx = null; }
  },
  mood(m) { this.cur = m; },
  tick(t) {
    if (!this.ctx) return;
    const on = this.cur === 'crisis';
    this.alarmGain.gain.value = on ? 0.05 : 0;
    this.alarmOsc.frequency.value = Math.sin(t * Math.PI * 1.2) > 0 ? 620 : 470; // two-tone siren
    if (Math.random() < (this.cur === 'calm' ? 0.004 : 0.012)) this.beep(1200 + Math.random() * 900, 0.05, 0.03); // console blips
  },
  beep(f, d = 0.08, v = 0.08) {
    if (!this.ctx) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + d + 0.02);
  },
  click(k = 1) { this.beep(880 * k, 0.06, 0.06); },
  toggle() { this.muted = !this.muted; if (this.master) this.master.gain.value = this.muted ? 0 : 0.6; },
};

// ── loop ──
const timer = new THREE.Timer(); timer.connect?.(document);
const tmpLook = new THREE.Vector3();
const MOODLIGHT = {
  calm: { strip: 0x9fd8ff, down: 32, hemi: 0.8, edge: 0x3aa8e8, red: 0 },
  tense: { strip: 0xffcf8a, down: 24, hemi: 0.6, edge: 0xffb347, red: 0.05 },
  crisis: { strip: 0x501010, down: 4, hemi: 0.25, edge: 0xff3020, red: 0.22 },
};
function frame() {
  timer.update();
  const dt = Math.min(0.05, timer.getDelta()), t = timer.getElapsed();

  // camera glide + subtle head movement from the mouse (in VR your head drives it)
  const s = SHOTS[shot], k = 1 - Math.exp(-dt * 3.2);
  rig.pos.lerp(s.pos, k); rig.look.lerp(s.look, k);
  if (vr.active) vr.update(dt);
  else {
    camera.position.copy(rig.pos);
    const amt = shot === 'seat' ? 0.55 : 0.18;
    tmpLook.copy(rig.look).add(new THREE.Vector3(parallax.x * amt, -parallax.y * amt * 0.6, 0));
    camera.lookAt(tmpLook);
  }
  // in map view the intel panel moves to the far side so it doesn't cover the map
  const holoAt = vr.active && vr.mapMode ? HOLO_MAP : HOLO_SEAT;
  if (!holo.mesh.position.equals(holoAt.pos)) { holo.mesh.position.lerp(holoAt.pos, k * 2); if (holo.mesh.position.distanceTo(holoAt.pos) < 0.005) holo.mesh.position.copy(holoAt.pos); holo.mesh.lookAt(holoAt.look); }
  // light beam on the country whose file is open
  if (file) {
    beam.visible = true;
    const p = tablePoint(file.country.centroid);
    beam.position.set(p.x, p.y + 0.35, p.z);
    beam.material.color.set(RELATIONS[file.d.rel].color);
    beam.material.opacity = 0.28 + Math.sin(t * 4) * 0.08;
  }

  // mood lighting
  const L = MOODLIGHT[mood];
  for (const st of room.strips) st.material.color.lerp(new THREE.Color(L.strip), k);
  room.edge.material.color.lerp(new THREE.Color(L.edge), k);
  room.underGlow.material.color.lerp(new THREE.Color(L.edge), k);
  for (const d of room.downs) d.intensity += (L.down - d.intensity) * k;
  room.hemi.intensity += (L.hemi - room.hemi.intensity) * k;
  const crisis = mood === 'crisis';
  for (const b of room.beacons) {
    b.spin.rotation.y = crisis ? t * 4.5 + b.phase : b.spin.rotation.y;
    b.light.intensity += ((crisis ? 90 : 0) - b.light.intensity) * k;
    b.beam.material.opacity += ((crisis ? 0.1 : 0) - b.beam.material.opacity) * k;
    b.domeMat.emissiveIntensity = crisis ? 2.5 + Math.sin(t * 9) * 0.6 : 0.15;
  }
  grain.uniforms.red.value += (L.red - grain.uniforms.red.value) * k;
  grain.uniforms.time.value = t;
  cctv.uniforms.time.value = t; cctv.uniforms.alarm.value = crisis ? 1 : 0;

  // flag ripple
  const pos = room.flag.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = room.flagBase[i * 3];
    pos.setZ(i, Math.sin(x * 4 + t * 2.4) * 0.06 * (x + 0.6));
  }
  pos.needsUpdate = true;

  staff.update(dt, PACE[mood]);
  props.update(dt, t);
  map.update(dt, mood); room.mapTexture.needsUpdate = true;
  screens.update(dt);
  city.render(dt);
  audio.tick(t);
  if (map.tween < 1 || map._wasZoomed !== map.zoomed()) { map._wasZoomed = map.zoomed(); updateHud(); }

  if (vr.active) vr.render(); else composer.render();
  requestAnimationFrame(frame);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  vr.resize();
});

setMood('calm');
updateHud();
$('boot').classList.add('done');
setTimeout(() => $('boot').remove(), 900);
frame();
window.__warroom = { setMood, map, go, vr, openFile, enterVR, exitVR, pickRay, countries: map.countries }; // handy for poking at it from the console
