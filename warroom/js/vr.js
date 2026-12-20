// Phone VR for the command room.
// Head: phone gyroscope (no positional tracking; you are seated at the table).
// View: side-by-side stereo for a phone headset, or a single "magic window" view.
// Hands: the rear camera sees your hands in front of the headset; MediaPipe finds 21 joints.
// Point with your index finger, pinch thumb and index to select. No hands? Look at something
// and hold your gaze, or tap the screen.
import * as THREE from 'three';

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';
const HAND_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
const CAM_HFOV = THREE.MathUtils.degToRad(66);   // typical phone rear camera, landscape
const DWELL = 1.6;                                // seconds of gaze to select

export class VRMode {
  // pick(ray) → hit or null; activate(hit) is called on select; hover(hit) every frame.
  constructor({ renderer, scene, camera, pick, activate, hover, start, blocked }) {
    Object.assign(this, { renderer, scene, camera, pick, activate, onHover: hover, blocked });
    // you are seated in a powered command chair: left buttons roll forward/back, right stick steers
    this.chair = { ...start }; this.start = { ...start };
    this.input = { fwd: 0, back: 0, sx: 0, sy: 0, keys: new Set() };
    this.vel = 0; this.turnVel = 0;
    this.chairModel = buildChair(); this.chairModel.visible = false; scene.add(this.chairModel);
    this.active = false; this.stereo = true;
    this.stereoCam = new THREE.StereoCamera(); this.stereoCam.eyeSep = 0.064;
    this.ray = new THREE.Raycaster();
    this.yaw = 0; this.pitch = -0.55;            // fallback look (desktop: drag to look)
    this.yawOffset = null; this.devQ = null;
    this.mapMode = false;
    this.dwellT = 0; this.dwellHit = null;
    this.status = ''; this.resize();

    // everything that follows the head hangs off the camera
    scene.add(camera);
    this.rig = new THREE.Group(); camera.add(this.rig);
    const glow = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, toneMapped: false, depthTest: false });
    // two hands, each with its own skeleton, laser and pinch
    this.handsList = [new Hand(this.rig, scene, 0x7fd8ff), new Hand(this.rig, scene, 0xa8c8ff)];
    this.reticle = new THREE.Mesh(new THREE.RingGeometry(0.006, 0.009, 24), glow(0xffffff, 0.9)); this.reticle.position.z = -0.6; this.reticle.renderOrder = 11; this.rig.add(this.reticle);
    this.dwellRing = new THREE.Mesh(new THREE.RingGeometry(0.011, 0.014, 32, 1, 0, 0.01), glow(0xffc247)); this.dwellRing.position.z = -0.6; this.dwellRing.renderOrder = 11; this.rig.add(this.dwellRing);

    // world-space cursor for gaze; the "back to chair" button shown in map view
    this.exitMapBtn = new HoloText(0.5, 0.11); this.exitMapBtn.draw('↩  Back to the chair'); this.exitMapBtn.mesh.name = 'chair:exitmap';
    this.exitMapBtn.mesh.position.set(0, 1.55, 1.25); this.exitMapBtn.mesh.lookAt(MAP_EYE); this.exitMapBtn.mesh.visible = false; scene.add(this.exitMapBtn.mesh);
    this.cursor = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.032, 24), new THREE.MeshBasicMaterial({ color: 0xffc247, toneMapped: false, depthTest: false, transparent: true, side: THREE.DoubleSide }));
    this.cursor.renderOrder = 12; this.cursor.visible = false; scene.add(this.cursor);

    // head-up status line, low in the view
    this.hud = new HoloText(0.5, 0.06); this.hud.mesh.position.set(0, -0.2, -0.75); this.rig.add(this.hud.mesh);
    this.label = new HoloText(0.42, 0.07); this.label.mesh.visible = false; scene.add(this.label.mesh);

    this.video = document.createElement('video'); this.video.playsInline = true; this.video.muted = true;
    this.rot = 0;   // 90 / -90 when the page is stuck in portrait but the phone is held sideways
    this.onOrient = (e) => {
      if (e.alpha == null) return;
      if (this.active && innerHeight > innerWidth) {
        // which way is the phone turned? pick the side that keeps the view upright
        const upY = (deg) => new THREE.Vector3(0, 1, 0).applyQuaternion(deviceQuat(e.alpha, e.beta, e.gamma, THREE.MathUtils.degToRad(deg))).y;
        let want = this.rot;
        if (!want) want = upY(90) >= upY(-90) ? 90 : -90;
        else if (upY(want) < -0.3) want = -want;
        if (want !== this.rot) { this.rot = want; this.yawOffset = null; this.applyRot(); }
      } else if (this.rot) { this.rot = 0; this.applyRot(); }
      this.devQ = deviceQuat(e.alpha, e.beta, e.gamma, this.rot ? THREE.MathUtils.degToRad(this.rot) : screenAngle());
    };
    this.taps = [];
    this.onTap = (e) => {
      if (e.target.closest?.('#vrExit, #drive')) return;
      const now = performance.now();
      this.taps = this.taps.filter((t) => now - t < 350); this.taps.push(now);
      if (this.taps.length >= 2) { this.recenter(); this.taps = []; return; }
      setTimeout(() => { if (this.taps.length === 1 && performance.now() - this.taps[0] >= 340) { this.taps = []; this.select(this.gazeHit ?? this.pointHit); } }, 360);
    };
    this.bindDrive();
    this.onKey = (e) => { const k = e.key.toLowerCase(); if (e.type === 'keydown') this.input.keys.add(k); else this.input.keys.delete(k); };
    this.onDrag = (e) => { if (e.target.closest?.('#drive')) return; if (!this.devQ && e.buttons) { this.yaw -= e.movementX * 0.004; this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * 0.004, -1.4, 1.2); } };
  }

  async enter({ stereo }) {
    this.stereo = stereo; this.active = true;
    document.body.classList.add('vr'); document.body.classList.toggle('stereo', stereo);
    try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch {}
    try { await screen.orientation?.lock?.('landscape'); } catch {}
    // iOS asks for motion permission; must be inside the tap that started VR
    try { if (typeof DeviceOrientationEvent?.requestPermission === 'function') await DeviceOrientationEvent.requestPermission(); } catch {}
    addEventListener('deviceorientation', this.onOrient);
    addEventListener('pointerup', this.onTap); addEventListener('pointermove', this.onDrag);
    addEventListener('keydown', this.onKey); addEventListener('keyup', this.onKey);
    this.chairModel.visible = true;
    try { this.wake = await navigator.wakeLock?.request('screen'); } catch {}
    this.renderer.shadowMap.autoUpdate = false;
    // render at (nearly) the phone's full resolution: the lenses magnify every pixel
    this.savedRatio = this.renderer.getPixelRatio(); this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2.5));
    this.resize();
    this.say('Look around. Hold your hand up in front of the camera.');
    this.startHands();
  }

  exit() {
    this.active = false;
    document.body.classList.remove('vr', 'stereo'); this.releaseChair();
    removeEventListener('deviceorientation', this.onOrient);
    removeEventListener('pointerup', this.onTap); removeEventListener('pointermove', this.onDrag);
    removeEventListener('keydown', this.onKey); removeEventListener('keyup', this.onKey);
    this.chairModel.visible = false; this.input.keys.clear();
    if (this.rot) { this.rot = 0; this.applyRot(); }
    this.stream?.getTracks().forEach((t) => t.stop()); this.stream = null; this.wake?.release?.();
    this.renderer.setScissorTest(false); this.renderer.shadowMap.autoUpdate = true;
    this.renderer.setPixelRatio(this.savedRatio ?? 1.5);
    this.cursor.visible = this.label.mesh.visible = false; for (const h of this.handsList) h.show(false);
    if (this.mapMode) this.toggleMap();
    try { document.exitFullscreen?.(); } catch {}
    try { screen.orientation?.unlock?.(); } catch {}
  }

  resize() {
    if (this.active && this.rot) this.renderer.setSize(innerHeight, innerWidth);
    this.size = this.renderer.getSize(new THREE.Vector2());
  }

  // turn the whole page sideways ourselves when the OS won't
  applyRot() {
    const b = document.body;
    b.classList.toggle('rot90', this.rot === 90); b.classList.toggle('rotm90', this.rot === -90);
    if (this.rot) { b.style.width = innerHeight + 'px'; b.style.height = innerWidth + 'px'; this.renderer.setSize(innerHeight, innerWidth); }
    else { b.style.width = b.style.height = ''; this.renderer.setSize(innerWidth, innerHeight); }
    this.size = this.renderer.getSize(new THREE.Vector2());
  }

  recenter() { this.yawOffset = null; this.say('Recentered'); navigator.vibrate?.(20); }

  async startHands() {
    try {
      const size = { width: { ideal: 640 }, height: { ideal: 480 } };
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, ...size } });
      this.camHfov = CAM_HFOV; this.ultra = false;
      // prefer the 0.5× ultra-wide lens: it sits lower on the phone, so headsets usually leave it uncovered, and it sees more of your hands
      try {
        const devs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
        const uw = devs.find((d) => /ultra ?wide|0\.5|超広角|ultra/i.test(d.label) && !/front|user/i.test(d.label));
        const cur = this.stream.getVideoTracks()[0];
        if (uw && cur.getSettings().deviceId !== uw.deviceId) {
          cur.stop();
          this.stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { deviceId: { exact: uw.deviceId }, ...size } });
          this.ultra = true;
        } else if (uw) this.ultra = true;
        else {
          // Android: some phones expose the ultra-wide as zoom below 1×
          const cap = cur.getCapabilities?.();
          if (cap?.zoom && cap.zoom.min < 1) { await cur.applyConstraints({ advanced: [{ zoom: cap.zoom.min }] }); this.ultra = true; }
        }
      } catch (e) { console.warn('ultra-wide camera not available', e); }
      if (this.ultra) this.camHfov = THREE.MathUtils.degToRad(104);
      this.video.srcObject = this.stream; await this.video.play();
    } catch { this.say('No camera: look at things to select them, or tap'); return; }
    this.say('Loading hand tracking…');
    try {
      const { HandLandmarker, FilesetResolver } = await import(`${MP}/vision_bundle.mjs`);
      const files = await FilesetResolver.forVisionTasks(`${MP}/wasm`);
      const make = (delegate) => HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: HAND_MODEL, delegate }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
      try { this.hands = await make('GPU'); } catch { this.hands = await make('CPU'); }
      this.say(`Hands ready${this.ultra ? ' (0.5× camera)' : ''} · point, then pinch`);
    } catch (e) { console.error(e); this.say('Hand tracking could not load: look and hold to select'); }
  }

  say(text) { this.status = text; this.hud.draw(text); this.hud.mesh.visible = true; this.hudUntil = performance.now() + 5000; }

  // map view: float above the table, looking down at it; the chair waits where you left it
  toggleMap() {
    this.mapMode = !this.mapMode; this.releaseChair();
    this.exitMapBtn.mesh.visible = this.mapMode && this.active;
    navigator.vibrate?.(25);
    this.say(this.mapMode ? 'Map view · look down and point at a country' : 'Back in the chair');
  }

  select(hit) {
    if (!hit) return;
    if (hit.chair) { if (hit.chair === 'map' || hit.chair === 'exitmap') this.toggleMap(); return; }
    navigator.vibrate?.(18);
    this.activate(hit);
  }

  // ── per frame ──
  update(dt) {
    const cam = this.camera;
    let chairQ;
    if (this.mapMode) { chairQ = new THREE.Quaternion(); cam.position.copy(MAP_EYE); this.vel = 0; }
    else {
      this.driveChair(dt);
      const c = this.chair; chairQ = new THREE.Quaternion().setFromAxisAngle(UP, c.yaw);
      cam.position.set(c.x, 0, c.z).add(new THREE.Vector3(0, EYE, 0.05).applyQuaternion(chairQ));
    }
    // your head turns inside the chair; the chair turns you in the room
    let head;
    if (this.devQ) {
      // keep real-world pitch and roll (look down to see the table); only yaw is re-centred
      if (this.yawOffset == null) this.yawOffset = -yawOf(this.devQ);
      head = new THREE.Quaternion().setFromAxisAngle(UP, this.yawOffset).multiply(this.devQ);
    } else head = new THREE.Quaternion().setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
    cam.quaternion.copy(chairQ).multiply(head);
    this.headYaw = yawOf(head);
    cam.updateMatrixWorld(true);

    this.trackHand(dt);

    // what are we pointing at: your hands if we see them, otherwise the centre of view
    const now = performance.now();
    const eye = cam.getWorldPosition(new THREE.Vector3());
    const live = this.handsList.filter((h) => h.lm && now - h.seen < 400);
    for (const h of this.handsList) h.show(live.includes(h));
    let hit = null;
    const I = this.input;
    if (live.length) {
      let primary = null;
      for (const h of live) {
        const tip = h.joints[8].getWorldPosition(new THREE.Vector3());
        // aim freezes while your fingers close, so pinching doesn't knock the laser off the button
        const raw = tip.clone().sub(eye).normalize();
        if (!h.aim) h.aim = raw.clone();
        else if (h.pinchAmount > 0.6 && !h.pinching) h.aim.lerp(raw, 0.5).normalize();
        else if (h.grab) h.aim.copy(raw);
        const dir = h.aim;
        this.ray.set(eye, dir);
        const hh = this.pickChair(this.ray) ?? this.pick(this.ray);
        h.hit = hh;
        h.laser.geometry.setFromPoints([tip, hh ? hh.point : tip.clone().addScaledVector(dir, 3)]);
        h.cursor.visible = !!hh;
        if (hh) {
          h.cursor.position.copy(hh.point);
          if (hh.face) h.cursor.lookAt(hh.point.clone().add(hh.face.normal.clone().transformDirection(hh.object.matrixWorld)));
        }
        // pinch with hysteresis; each hand can hold its own control
        // or just hold the laser on a panel button for a moment
        const btnKey = hh?.type === 'holo' && hh.button ? hh.button : hh?.chair === 'map' || hh?.chair === 'exitmap' ? hh.chair : null;
        h.dwell = btnKey && btnKey === h.dwellKey ? h.dwell + dt : 0; h.dwellKey = btnKey;
        h.cursor.scale.setScalar(1 + Math.min(1, h.dwell / 1.2) * 1.5);
        if (h.dwell >= 1.2 && !h.pinching) { h.dwell = -1; this.select(hh); }
        if (!h.pinching && h.pinchAmount < 0.4) {
          h.pinching = true;
          if (hh?.chair && hh.chair !== 'map' && hh.chair !== 'exitmap') { h.grab = hh.chair; h.grab0 = h.pinchPt.clone(); navigator.vibrate?.(12); }
          else this.select(hh);
        } else if (h.pinching && h.pinchAmount > 0.55) { h.pinching = false; h.grab = null; }
        h.joints[8].material.color.setHex(h.pinching ? 0xffffff : 0xffc247);
        if (!primary || h.pinching || (!primary.hit && hh)) primary = h;
      }
      for (const h of this.handsList) if (!live.includes(h)) { h.pinching = false; h.grab = null; }
      // controls held by hands
      const stick = live.find((h) => h.grab === 'stick');
      if (stick) {
        const d = stick.pinchPt.clone().sub(stick.grab0);
        I.hsx = THREE.MathUtils.clamp(d.x / 0.08, -1, 1);
        I.hsy = THREE.MathUtils.clamp(-d.y / 0.06, -1, 1);
      } else I.hsx = I.hsy = 0;
      I.hfwd = live.some((h) => h.grab === 'fwd') ? 1 : 0;
      I.hback = live.some((h) => h.grab === 'back') ? 1 : 0;
      this.grab = stick ? 'stick' : null;
      hit = primary.hit;
      this.pointHit = hit; this.gazeHit = null; I.gfwd = I.gback = 0;
      this.reticle.visible = false; this.dwellRing.visible = false; this.cursor.visible = false;
    } else {
      for (const h of this.handsList) { h.pinching = false; h.grab = null; }
      if (I.hsx || I.hsy || I.hfwd || I.hback) this.releaseChair();
      this.ray.setFromCamera(new THREE.Vector2(0, 0), cam);
      hit = this.pickChair(this.ray) ?? this.pick(this.ray);
      this.gazeHit = hit; this.pointHit = null;
      // hands-free: look at the ▲ or ▼ pad to drive, then steer by looking where you want to go
      this.input.gfwd = hit?.chair === 'fwd' && this.dwellT > 0.4 ? 1 : 0;
      this.input.gback = hit?.chair === 'back' && this.dwellT > 0.4 ? 1 : 0;
      this.reticle.visible = true;
      // dwell to select
      const same = hit && this.dwellHit && sameTarget(hit, this.dwellHit);
      this.dwellT = same ? this.dwellT + dt : 0; this.dwellHit = hit;
      this.dwellRing.visible = this.dwellT > 0.2;
      this.dwellRing.geometry.dispose();
      this.dwellRing.geometry = new THREE.RingGeometry(0.011, 0.014, 32, 1, Math.PI / 2, -Math.min(1, this.dwellT / DWELL) * Math.PI * 2);
      const toggle = hit?.chair === 'map' || hit?.chair === 'exitmap';
      if (this.dwellT >= (toggle ? 1.0 : DWELL) && (!hit?.chair || toggle)) { this.dwellT = -0.8; this.select(hit); }
      if (hit?.chair && !toggle) this.dwellRing.visible = false;
      this.cursor.visible = !!hit;
      if (hit) {
        this.cursor.position.copy(hit.point);
        if (hit.face) this.cursor.lookAt(hit.point.clone().add(hit.face.normal.clone().transformDirection(hit.object.matrixWorld)));
      }
    }
    const label = this.onHover(hit);
    this.label.mesh.visible = !!label;
    if (label && hit) {
      if (label !== this.lastLabel) { this.label.draw(label); this.lastLabel = label; }
      const sc = THREE.MathUtils.clamp(hit.point.distanceTo(cam.position) * 0.45, 0.25, 1.2); this.label.mesh.scale.setScalar(sc);
      this.label.mesh.position.copy(hit.point).add(new THREE.Vector3(0, 0.12 * sc, 0));
      this.label.mesh.quaternion.copy(cam.quaternion);
    }
    if (this.hud.mesh.visible && now > this.hudUntil) this.hud.mesh.visible = false;
  }

  // ── the chair's own controls, reachable by hand or gaze ──
  pickChair(ray) {
    if (!this.chairModel.visible) return null;
    const h = ray.intersectObjects(this.mapMode ? [this.exitMapBtn.mesh] : this.chairModel.userData.hits, false)[0];
    return h ? { type: 'chair', chair: h.object.name.slice(6), key: h.object.name, point: h.point, face: h.face, object: h.object } : null;
  }
  grabChair(which) {
    navigator.vibrate?.(12);
    this.grab = which;
    if (which === 'stick') this.grab0 = this.pinchPt?.clone() ?? new THREE.Vector3();
    if (which === 'fwd') this.input.hfwd = 1;
    if (which === 'back') this.input.hback = 1;
  }
  releaseChair() { this.grab = null; Object.assign(this.input, { hsx: 0, hsy: 0, hfwd: 0, hback: 0, gfwd: 0, gback: 0 }); for (const h of this.handsList ?? []) { h.grab = null; } }

  // ── driving ──
  bindDrive() {
    const hold = (id, key) => {
      const el = document.getElementById(id); if (!el) return;
      const on = (v) => (e) => { e.preventDefault(); this.input[key] = v; el.classList.toggle('on', !!v); if (v) navigator.vibrate?.(8); };
      el.addEventListener('pointerdown', on(1)); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, on(0));
    };
    hold('dFwd', 'fwd'); hold('dBack', 'back');
    const stick = document.getElementById('dStick'), knob = document.getElementById('dKnob');
    if (!stick) return;
    let id = null;
    const move = (e) => {
      const r = stick.getBoundingClientRect(), R = r.width / 2;
      let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
      if (this.rot === 90) [x, y] = [y, -x]; else if (this.rot === -90) [x, y] = [-y, x];
      const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
      this.input.sx = x; this.input.sy = y; knob.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`;
    };
    stick.addEventListener('pointerdown', (e) => { e.preventDefault(); id = e.pointerId; stick.setPointerCapture(id); move(e); });
    stick.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; this.input.sx = this.input.sy = 0; knob.style.transform = ''; };
    stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
  }

  driveChair(dt) {
    const I = this.input, K = I.keys;
    const kf = (K.has('w') || K.has('arrowup') ? 1 : 0) - (K.has('s') || K.has('arrowdown') ? 1 : 0);
    const kt = (K.has('d') || K.has('arrowright') ? 1 : 0) - (K.has('a') || K.has('arrowleft') ? 1 : 0);
    const dz = (v) => Math.abs(v) < 0.12 ? 0 : v;
    const fwd = THREE.MathUtils.clamp(I.fwd - I.back + (I.hfwd || 0) - (I.hback || 0) + (I.gfwd || 0) - (I.gback || 0) - dz(I.sy) - dz(I.hsy || 0) + kf, -1, 1);
    let turn = THREE.MathUtils.clamp(dz(I.sx) + dz(I.hsx || 0) + kt, -1, 1);
    // no steering input while rolling: the chair gently turns toward where you are looking
    if (!turn && Math.abs(this.vel) > 0.2 && this.headYaw != null && Math.abs(this.headYaw) > 0.35) turn = THREE.MathUtils.clamp(-this.headYaw / 0.9, -0.7, 0.7);
    // smooth motor: ramps up and coasts down, slower in reverse
    const target = fwd * (fwd > 0 ? 1.5 : 0.8);
    this.vel += (target - this.vel) * Math.min(1, dt * (target ? 3 : 5));
    this.turnVel += (-turn * 1.7 - this.turnVel) * Math.min(1, dt * 6);
    const c = this.chair;
    c.yaw += this.turnVel * dt;
    const dx = -Math.sin(c.yaw) * this.vel * dt, dzz = -Math.cos(c.yaw) * this.vel * dt;
    if (!this.blocked(c.x + dx, c.z + dzz)) { c.x += dx; c.z += dzz; }
    else if (!this.blocked(c.x + dx, c.z)) c.x += dx;
    else if (!this.blocked(c.x, c.z + dzz)) c.z += dzz;
    else this.vel *= -0.2;   // bumped into something
    this.chairModel.position.set(c.x, 0, c.z); this.chairModel.rotation.y = c.yaw;
    // the chair's own controls move with your input
    const u = this.chairModel.userData;
    u.stick.rotation.set(dz(I.sy + (I.hsy || 0)) * 0.4 - kf * 0.3, 0, -turn * 0.4);
    u.knob.material.emissiveIntensity = this.grab === 'stick' ? 1.2 : 0;
    u.mapBtn.material.emissiveIntensity = 0.8 + Math.sin(performance.now() / 300) * 0.3;
    u.fwdBtn.material.emissiveIntensity = I.fwd || I.hfwd || I.gfwd || kf > 0 ? 2.5 : 0.4;
    u.backBtn.material.emissiveIntensity = I.back || I.hback || I.gback || kf < 0 ? 2.5 : 0.4;
    for (const w of u.wheels) w.rotation.x -= this.vel * dt / 0.32;
  }

  trackHand(dt) {
    if (!this.hands || this.video.readyState < 2) return;
    const now = performance.now();
    if (now - (this.lastDetect ?? 0) < 45) { for (const h of this.handsList) this.placeHand(h); return; }   // ~20 Hz is plenty
    this.lastDetect = now;
    let res; try { res = this.hands.detectForVideo(this.video, now); } catch { return; }
    const found = res.landmarks ?? [];
    // keep each hand in the same slot frame to frame: match by wrist position
    const slots = this.handsList, used = new Set();
    for (const lm of found) {
      let best = null, bd = Infinity;
      for (const h of slots) {
        if (used.has(h)) continue;
        const d = h.lm && now - h.seen < 500 ? Math.hypot(h.lm[0].x - lm[0].x, h.lm[0].y - lm[0].y) : 5;
        if (d < bd) { bd = d; best = h; }
      }
      used.add(best); best.seen = now;
      if (!best.lm || bd >= 5) best.lm = lm.map((p) => ({ ...p }));
      else lm.forEach((p, i) => { const q = best.lm[i]; q.x += (p.x - q.x) * 0.6; q.y += (p.y - q.y) * 0.6; q.z += (p.z - q.z) * 0.6; });
      const d = (a, b) => Math.hypot(best.lm[a].x - best.lm[b].x, best.lm[a].y - best.lm[b].y);
      best.pinchAmount = d(4, 8) / Math.max(1e-3, d(0, 9));
    }
    for (const h of slots) this.placeHand(h);
  }

  // put the 21 joints where the hand really is: same direction from your eyes as the camera sees it
  placeHand(h) {
    if (!h.lm) return;
    const vw = this.video.videoWidth || 4, vh = this.video.videoHeight || 3;
    // camera frames arrive portrait when the page is portrait: turn them to match how you hold the phone
    const turn = this.rot && vh > vw ? this.rot : 0;
    const aspect = turn ? vh / vw : vw / vh;
    const th = Math.tan((this.camHfov ?? CAM_HFOV) / 2), tv = th / aspect;
    const pos = h.bones.geometry.attributes.position;
    const P = h.lm.map((p) => {
      const depth = 0.42 - p.z * 0.6;
      const u = turn === 90 ? p.y : turn === -90 ? 1 - p.y : p.x;
      const v = turn === 90 ? 1 - p.x : turn === -90 ? p.x : p.y;
      return new THREE.Vector3((u - 0.5) * 2 * th * depth, (0.5 - v) * 2 * tv * depth, -depth);
    });
    P.forEach((v, i) => h.joints[i].position.copy(v));
    h.pinchPt = P[4].clone().add(P[8]).multiplyScalar(0.5);
    BONES.forEach(([a, b], i) => { pos.setXYZ(i * 2, P[a].x, P[a].y, P[a].z); pos.setXYZ(i * 2 + 1, P[b].x, P[b].y, P[b].z); });
    pos.needsUpdate = true;
  }


  render() {
    const r = this.renderer, { x: w, y: h } = this.size, cam = this.camera;
    if (!this.stereo) {
      cam.aspect = w / h; cam.fov = 70; cam.updateProjectionMatrix();
      r.setScissorTest(false); r.setViewport(0, 0, w, h); r.render(this.scene, cam); return;
    }
    cam.aspect = (w / 2) / h; cam.fov = 80; cam.updateProjectionMatrix();
    this.stereoCam.update(cam);
    r.setScissorTest(true);
    r.setScissor(0, 0, w / 2, h); r.setViewport(0, 0, w / 2, h); r.render(this.scene, this.stereoCam.cameraL);
    r.setScissor(w / 2, 0, w / 2, h); r.setViewport(w / 2, 0, w / 2, h); r.render(this.scene, this.stereoCam.cameraR);
    r.setScissorTest(false);
  }
}

const UP = new THREE.Vector3(0, 1, 0);
const EYE = 1.5;   // raised command chair
const MAP_EYE = new THREE.Vector3(0, 3.2, 1.85);   // map view: above the near edge of the table

// One tracked hand: glowing joints, bones, a laser from the index finger and a cursor where it lands.
class Hand {
  constructor(rig, scene, color) {
    const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, depthTest: false });
    this.joints = Array.from({ length: 21 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(i % 4 === 0 && i ? 0.007 : 0.005, 8, 6), glow(i === 8 ? 0xffc247 : color)); m.renderOrder = 10; rig.add(m); return m; });
    this.bones = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(BONES.length * 6), 3)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.7, depthTest: false, toneMapped: false }));
    this.bones.renderOrder = 10; this.bones.frustumCulled = false; rig.add(this.bones);
    this.laser = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: 0xffc247, transparent: true, opacity: 0.55, toneMapped: false }));
    this.laser.frustumCulled = false; scene.add(this.laser);
    this.cursor = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.032, 24), new THREE.MeshBasicMaterial({ color: 0xffc247, toneMapped: false, depthTest: false, transparent: true, side: THREE.DoubleSide }));
    this.cursor.renderOrder = 12; scene.add(this.cursor);
    this.lm = null; this.seen = 0; this.pinching = false; this.pinchAmount = 1; this.grab = null; this.pinchPt = new THREE.Vector3();
    this.show(false);
  }
  show(v) { for (const j of this.joints) j.visible = v; this.bones.visible = v; this.laser.visible = v; if (!v) this.cursor.visible = false; }
}

// The president's chair: armoured, motorised, gold trim. You see it when you look down.
function buildChair() {
  const g = new THREE.Group();
  const M = (c, r = 0.5, m = 0, e) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e ? { emissive: e, emissiveIntensity: 0.4 } : {}) });
  const leather = M(0x1b1d22, 0.6), frame = M(0x2a2e34, 0.35, 0.8), gold = M(0xd4a53a, 0.25, 1);
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  box(0.56, 0.1, 0.52, leather, 0, 0.62, 0.05);                 // seat
  box(0.56, 0.75, 0.1, leather, 0, 1.0, 0.33);                   // backrest
  for (const s of [-1, 1]) {
    box(0.09, 0.06, 0.5, leather, s * 0.33, 0.86, -0.02);         // armrests
    box(0.1, 0.012, 0.5, gold, s * 0.33, 0.895, -0.02);
    box(0.04, 0.24, 0.04, frame, s * 0.33, 0.73, 0.15);
  }
  // legs and shoes, so looking down feels like sitting
  const trouser = M(0x16181c, 0.8), shoe = M(0x0b0b0c, 0.3, 0.2);
  for (const s of [-0.11, 0.11]) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), trouser); thigh.rotation.x = Math.PI / 2; thigh.position.set(s, 0.72, -0.12); g.add(thigh);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.36, 4, 10), trouser); shin.position.set(s, 0.46, -0.36); shin.rotation.x = 0.2; g.add(shin);
    box(0.1, 0.06, 0.24, shoe, s, 0.24, -0.46);
  }
  box(0.44, 0.03, 0.2, frame, 0, 0.2, -0.46);                     // footrest
  const wheels = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.035, 10, 36), frame); w.rotation.y = Math.PI / 2; w.position.set(s * 0.4, 0.32, 0.1);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16), gold); hub.rotation.z = Math.PI / 2; w.add(hub);
    for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.56, 0.012), frame); sp.rotation.z = k * Math.PI / 4; w.add(sp); }
    g.add(w); wheels.push(w);
  }
  // right armrest: joystick
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.03, 18), frame); base.position.set(0.33, 0.905, -0.19); g.add(base);
  const stick = new THREE.Group(); stick.position.set(0.33, 0.92, -0.19); g.add(stick);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8), frame); rod.position.y = 0.035; stick.add(rod);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshStandardMaterial({ color: 0xd4a53a, roughness: 0.3, metalness: 0.6, emissive: 0xffc247, emissiveIntensity: 0 })); knob.position.y = 0.075; stick.add(knob);
  // left armrest: forward / back pads
  const pad = (z, color) => { const b = box(0.06, 0.015, 0.05, M(0x101214, 0.4, 0.2, color), -0.33, 0.905, z); return b; };
  const fwdBtn = pad(-0.22, 0x30ff80), backBtn = pad(-0.15, 0xff6a30), mapBtn = pad(-0.06, 0x3aa8ff);
  const hitBox = (name, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.name = 'chair:' + name; g.add(m); return m; };
  const hits = [hitBox('stick', 0.16, 0.18, 0.16, 0.33, 0.97, -0.19), hitBox('fwd', 0.14, 0.08, 0.075, -0.33, 0.92, -0.235), hitBox('back', 0.14, 0.08, 0.075, -0.33, 0.92, -0.14), hitBox('map', 0.14, 0.08, 0.08, -0.33, 0.92, -0.055)];
  g.userData = { stick, knob, fwdBtn, backBtn, mapBtn, wheels, hits };
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
const sameTarget = (a, b) => a.object === b.object && (a.key ?? a.country?.id ?? a.place?.name ?? a.button) === (b.key ?? b.country?.id ?? b.place?.name ?? b.button);
function yawOf(q) { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(q); return Math.atan2(-f.x, -f.z); }
function screenAngle() { return THREE.MathUtils.degToRad(screen.orientation?.angle ?? window.orientation ?? 0); }
// device orientation → camera quaternion (the classic DeviceOrientationControls maths)
const _e = new THREE.Euler(), _q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), _z = new THREE.Vector3(0, 0, 1);
function deviceQuat(alpha, beta, gamma, orient) {
  const d = THREE.MathUtils.degToRad;
  _e.set(d(beta), d(alpha), -d(gamma), 'YXZ');
  return new THREE.Quaternion().setFromEuler(_e).multiply(_q1).multiply(new THREE.Quaternion().setFromAxisAngle(_z, -orient));
}

// A floating text strip drawn on a canvas.
export class HoloText {
  constructor(w, h) {
    this.canvas = document.createElement('canvas'); this.canvas.width = 1024; this.canvas.height = Math.round(1024 * h / w);
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthTest: false, toneMapped: false }));
    this.mesh.renderOrder = 13;
  }
  draw(text) {
    const g = this.canvas.getContext('2d'), W = this.canvas.width, H = this.canvas.height;
    g.clearRect(0, 0, W, H);
    g.font = `600 ${Math.round(H * 0.5)}px Inter, sans-serif`;
    const tw = Math.min(W - 20, g.measureText(text).width + H);
    g.fillStyle = 'rgba(6,10,14,.78)'; roundRect(g, (W - tw) / 2, 4, tw, H - 8, (H - 8) / 2); g.fill();
    g.fillStyle = '#eef3f5'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 2, W - 40);
    this.tex.needsUpdate = true;
  }
}

// A floating panel with buttons (the intel file in VR).
export class HoloPanel {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.canvas = document.createElement('canvas'); this.canvas.width = 1200; this.canvas.height = Math.round(1200 * h / w);
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
    this.mesh.name = 'holo'; this.mesh.visible = false; this.buttons = [];
  }
  // which button is at this uv
  buttonAt(uv) {
    const x = uv.x * this.canvas.width, y = (1 - uv.y) * this.canvas.height;
    return this.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)?.id ?? null;
  }
}

export function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
