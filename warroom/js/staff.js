// Stylized staff: walkers circling the table, analysts typing, a guard at the door.
import * as THREE from 'three';

const SKIN = [0x8d5a3b, 0x5e3b25, 0xa8714a, 0x3f2a1d, 0x6e4529];
const SUIT = { suit: 0x25282e, navy: 0x1d2736, olive: 0x3a4130, shirt: 0xc9ced2 };

function person({ outfit = 'suit', skin = SKIN[0], cap = false, tablet = false }) {
  const m = (c, r = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.05 });
  const cloth = m(SUIT[outfit]), pants = m(outfit === 'olive' ? 0x2f3527 : 0x15171a), skinM = m(skin, 0.6), shoe = m(0x0a0a0a, 0.4);
  const root = new THREE.Group();
  const body = new THREE.Group(); body.position.y = 0.92; root.add(body);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.36, 6, 14), cloth); torso.position.y = 0.3; torso.scale.set(1, 1, 0.72); body.add(torso);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.08, 10), m(outfit === 'olive' ? 0x3a4130 : SUIT.shirt)); collar.position.y = 0.6; body.add(collar);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), skinM); head.position.y = 0.74; head.scale.set(0.92, 1.05, 1); body.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), m(0x111111, 0.9)); hair.position.y = 0.755; body.add(hair);
  if (cap) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.07, 18), m(0x2e3426)); c.position.y = 0.84; body.add(c);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.012, 18, 1, false, -Math.PI / 2, Math.PI), m(0x111111, 0.4)); brim.position.set(0, 0.81, 0.04); body.add(brim);
  }

  const limb = (len, r, mat) => { const g = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), mat); g.position.y = -len / 2; return g; };
  const arms = [], legs = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.22, 0.5, 0); body.add(sh);
    sh.add(limb(0.24, 0.05, cloth));
    const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
    el.add(limb(0.22, 0.045, cloth));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), skinM); hand.position.y = -0.3; el.add(hand);
    arms.push({ sh, el });

    const hip = new THREE.Group(); hip.position.set(s * 0.09, 0, 0); body.add(hip);
    hip.add(limb(0.36, 0.068, pants));
    const kn = new THREE.Group(); kn.position.y = -0.44; hip.add(kn);
    kn.add(limb(0.36, 0.058, pants));
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.24), shoe); foot.position.set(0, -0.45, 0.05); kn.add(foot);
    legs.push({ hip, kn });
  }
  if (tablet) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.012), m(0x0b0b0c, 0.3));
    t.position.set(0, -0.32, 0.06); t.rotation.x = -0.4; arms[1].el.add(t);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.25), new THREE.MeshBasicMaterial({ color: 0x4fb6ff }));
    glow.position.set(0, -0.32, 0.067); glow.rotation.x = -0.4; arms[1].el.add(glow);
  }
  root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { root, body, arms, legs, head };
}

class Walker {
  constructor(p, path, speed, offset = 0) {
    Object.assign(this, p);
    this.path = path; this.i = 0; this.speed = speed; this.phase = Math.random() * 6; this.wait = 0;
    const a = path[0]; this.root.position.set(a[0], 0, a[1]);
    for (let k = 0; k < offset; k++) this.i = (this.i + 1) % path.length;
  }
  update(dt, pace) {
    const target = this.path[(this.i + 1) % this.path.length];
    const pos = this.root.position;
    const dx = target[0] - pos.x, dz = target[1] - pos.z, dist = Math.hypot(dx, dz);
    if (this.wait > 0) { this.wait -= dt * pace; this.idle(dt); return; }
    const v = this.speed * pace;
    if (dist < v * dt + 0.02) {
      pos.x = target[0]; pos.z = target[1]; this.i = (this.i + 1) % this.path.length;
      if (target[2]) this.wait = target[2];
      return;
    }
    pos.x += (dx / dist) * v * dt; pos.z += (dz / dist) * v * dt;
    const want = Math.atan2(dx, dz);
    let diff = want - this.root.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    this.root.rotation.y += diff * Math.min(1, dt * 8);
    this.phase += dt * v * 5.2;
    const swing = Math.min(0.85, 0.42 + (pace - 1) * 0.25), s = Math.sin(this.phase);
    this.legs[0].hip.rotation.x = s * swing; this.legs[1].hip.rotation.x = -s * swing;
    this.legs[0].kn.rotation.x = Math.max(0, -Math.cos(this.phase)) * swing * 1.2;
    this.legs[1].kn.rotation.x = Math.max(0, Math.cos(this.phase)) * swing * 1.2;
    this.arms[0].sh.rotation.x = -s * swing * 0.8; this.arms[1].sh.rotation.x = s * swing * 0.8;
    this.arms[0].el.rotation.x = this.arms[1].el.rotation.x = -0.25 - (pace > 1.6 ? 0.9 : 0);
    this.body.position.y = 0.92 + Math.abs(Math.cos(this.phase)) * 0.03;
    this.body.rotation.x = pace > 1.6 ? 0.18 : 0.03;
  }
  idle(dt) {
    this.phase += dt;
    for (const l of this.legs) { l.hip.rotation.x *= 0.85; l.kn.rotation.x *= 0.85; }
    this.arms[0].sh.rotation.x = -0.5; this.arms[0].el.rotation.x = -1.2; // arms folded / looking at the table
    this.arms[1].sh.rotation.x = -0.3; this.arms[1].el.rotation.x = -1.4;
    this.body.rotation.x = 0.22 + Math.sin(this.phase * 0.8) * 0.03; // leaning over the map
    this.body.position.y = 0.92;
  }
}

class Seated {
  constructor(p) {
    Object.assign(this, p);
    this.phase = Math.random() * 10;
    this.body.position.y = 0.52;
    for (const l of this.legs) { l.hip.rotation.x = -Math.PI / 2; l.kn.rotation.x = Math.PI / 2; }
  }
  update(dt, pace) {
    this.phase += dt * pace;
    const tap = (k) => Math.sin(this.phase * 14 + k) * 0.06 * Math.min(2, pace);
    this.arms[0].sh.rotation.x = -0.75 + tap(0); this.arms[0].el.rotation.x = -0.75;
    this.arms[1].sh.rotation.x = -0.75 + tap(2); this.arms[1].el.rotation.x = -0.75;
    this.head.rotation.y = Math.sin(this.phase * 0.4) * 0.35;
    this.body.rotation.x = 0.08 + (pace > 1.6 ? Math.sin(this.phase * 3) * 0.05 : 0);
  }
}

class Guard {
  constructor(p) { Object.assign(this, p); this.phase = 0; this.arms[0].sh.rotation.x = this.arms[1].sh.rotation.x = 0.05; }
  update(dt, pace) {
    this.phase += dt;
    this.body.rotation.z = Math.sin(this.phase * 0.7) * 0.015;
    this.head.rotation.y = pace > 1.6 ? Math.sin(this.phase * 2.5) * 0.7 : Math.sin(this.phase * 0.3) * 0.25;
  }
}

export function buildStaff(scene, room) {
  const list = [];
  const add = (unit) => { scene.add(unit.root); list.push(unit); };

  // walking routes around the table (x, z, optional pause seconds)
  const loop = [[-4.6, -3.4], [4.6, -3.4, 2.5], [4.6, 2.9], [-4.6, 2.9, 1.5]];
  const loopRev = [...loop].reverse();
  const toDoor = [[5.5, 6.2, 1], [5.2, 3.4], [3.2, 2.5, 3], [-3.0, 2.5], [-4.8, -0.5], [-2.0, -3.3, 2], [4.8, -3.3], [5.4, 2.0]];

  add(new Walker(person({ outfit: 'olive', skin: SKIN[1], cap: true }), loop, 0.8, 0));           // general
  add(new Walker(person({ outfit: 'navy', skin: SKIN[2], tablet: true }), loopRev, 1.0, 2));      // aide
  add(new Walker(person({ outfit: 'suit', skin: SKIN[3] }), toDoor, 0.95, 3));                     // minister
  add(new Walker(person({ outfit: 'suit', skin: SKIN[4], tablet: true }), [[-3.2, -2.5, 3], [3.2, -2.5, 3]], 0.7, 0)); // analyst at the map

  // seated analysts at the side consoles
  for (const desk of room.desks) desk.updateMatrixWorld(true);
  for (const desk of room.desks) for (const sx of [-0.55, 0.55]) {
    if (Math.random() < 0.25) continue;
    const p = person({ outfit: Math.random() < 0.5 ? 'suit' : 'navy', skin: SKIN[Math.floor(Math.random() * SKIN.length)] });
    const s = new Seated(p);
    const wp = desk.localToWorld(new THREE.Vector3(sx, 0, 0.72));
    s.root.position.copy(wp); s.root.rotation.y = desk.rotation.y + Math.PI;
    add(s);
  }

  const g = new Guard(person({ outfit: 'olive', skin: SKIN[0], cap: true }));
  g.root.position.set(4.5, 0, 6.5); g.root.rotation.y = Math.PI; add(g);

  return { update: (dt, pace) => list.forEach((u) => u.update(dt, pace)) };
}
