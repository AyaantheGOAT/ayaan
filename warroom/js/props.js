// Things in the room you can roll up to in VR. All of them sit behind the desktop camera,
// so the normal top-down view of the table is untouched.
import * as THREE from 'three';

const std = (color, rough = 0.5, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
const GOLD = std(0xd4a53a, 0.35, 0.6, { emissive: 0x4a3208, emissiveIntensity: 0.6 }), BLACK = std(0x15171a, 0.4, 0.3), WOOD = std(0x3a2416, 0.55), STONE = std(0x2a2d31, 0.35, 0.1);
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };

export const PROPS = {
  football: { name: 'The Football', line: 'Launch codes, in a briefcase. The real button lives on your phone.' },
  core: { name: 'Pit 1', line: 'Your first plutonium core. 6 kg. Do not lick.' },
  lambo: { name: 'Gold Lambo, 1:8', line: 'A gift from the Transport Minister. The real one is in his garage.' },
  globe: { name: 'The Globe', line: 'Someone circled Arma in red pen. Twice.' },
  bar: { name: 'Minister’s cabinet', line: 'Whisky older than the republic. Paid for by the road budget.' },
  portrait: { name: 'Official portrait', line: 'You, but taller. Hangs in every school in Arma.' },
  redPhone: { name: 'Red phone', line: 'Direct line to Rodina. It has never rung. It will.' },
};

export function buildProps(scene, room) {
  const targets = [], anim = {};
  // invisible hit box around a prop so it is easy to point at
  const hit = (id, w, h, d, x, y, z, parent = scene) => {
    const m = at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })), x, y, z);
    m.name = 'prop:' + id; parent.add(m); targets.push(m); return m;
  };
  const plinth = (x, z, h = 1.0, w = 0.6) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const p = at(new THREE.Mesh(new THREE.BoxGeometry(w, h, w), STONE), 0, h / 2, 0); p.castShadow = p.receiveShadow = true; g.add(p);
    const trim = at(new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.03, w + 0.04), GOLD), 0, h, 0); g.add(trim);
    const spot = new THREE.SpotLight(0xffe2b0, 14, 4, 0.35, 0.6, 1.6); spot.position.set(0, 2.6, 0.4); spot.target.position.set(0, h, 0);
    g.add(spot, spot.target);
    return g;
  };

  // the football: an open briefcase with a glowing red button
  {
    const g = plinth(-2.0, 5.6);
    const caseG = new THREE.Group(); caseG.position.y = 1.0; g.add(caseG);
    caseG.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.34), BLACK), 0, 0.05, 0));
    const lid = new THREE.Group(); lid.position.set(0, 0.1, -0.17); caseG.add(lid);
    lid.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.03), BLACK), 0, 0.17, 0));
    lid.rotation.x = -0.35;
    const btn = at(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.03, 24), new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a10, emissiveIntensity: 1.5 })), 0.08, 0.115, 0.04);
    caseG.add(btn);
    const pad = at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.01, 0.1), new THREE.MeshStandardMaterial({ color: 0x0a1a10, emissive: 0x30ff70, emissiveIntensity: 0.5 })), -0.1, 0.105, 0.04);
    caseG.add(pad);
    anim.football = { btn, lid, armed: 0 };
    hit('football', 0.7, 1.5, 0.7, -2.0, 0.75, 5.6);
  }

  // plutonium core in a glass case: warm glowing sphere
  {
    const g = plinth(2.0, 5.6);
    const core = at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 32, 20), new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 1, roughness: 0.25, emissive: 0xff7a1a, emissiveIntensity: 0.25 })), 0, 1.2, 0);
    g.add(core);
    const glass = at(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.42), new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, transmission: 0.9, roughness: 0.05, transparent: true, opacity: 0.18 })), 0, 1.25, 0);
    g.add(glass);
    const glow = new THREE.PointLight(0xff8a2a, 2.5, 1.6, 2); glow.position.y = 1.2; g.add(glow);
    anim.core = { core, glow, ping: 0 };
    hit('core', 0.6, 1.6, 0.6, 2.0, 0.8, 5.6);
  }

  // gold lambo scale model on a turntable
  {
    const g = plinth(-5.2, 5.4, 0.9, 0.9);
    const turn = new THREE.Group(); turn.position.y = 0.92; g.add(turn);
    turn.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 40), BLACK), 0, 0, 0));
    const car = new THREE.Group(); car.position.y = 0.05; turn.add(car);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.28), GOLD); body.position.y = 0.07; car.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.22), std(0x111318, 0.1, 0.6)); cab.position.set(-0.02, 0.145, 0); cab.rotation.z = 0.06; car.add(cab);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.27), GOLD); nose.position.set(0.32, 0.05, 0); nose.rotation.z = -0.25; car.add(nose);
    for (const [x, z] of [[0.2, 0.14], [0.2, -0.14], [-0.2, 0.14], [-0.2, -0.14]]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 18), BLACK); w.rotation.x = Math.PI / 2; w.position.set(x, 0.04, z); car.add(w);
    }
    anim.lambo = { turn, speed: 0.4 };
    hit('lambo', 1.0, 1.3, 1.0, -5.2, 0.65, 5.4);
  }

  // globe on a wooden stand
  {
    const g = new THREE.Group(); g.position.set(3.7, 0, 5.7); scene.add(g);
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 0.9, 16), WOOD), 0, 0.45, 0));
    const ring = at(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.012, 8, 48), GOLD), 0, 1.25, 0); ring.rotation.y = Math.PI / 2; g.add(ring);
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#1d4a63'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#c8b27a';
    // rough continents, then the red circle on Arma
    for (const [cx, cy, rx, ry] of [[270, 100, 40, 30], [285, 150, 30, 45], [350, 90, 70, 30], [130, 80, 50, 35], [160, 165, 25, 45], [430, 175, 25, 15]]) { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); }
    x.strokeStyle = '#e0251a'; x.lineWidth = 4; x.beginPath(); x.ellipse(310, 112, 14, 10, 0.3, 0, 7); x.stroke(); x.beginPath(); x.ellipse(310, 112, 18, 13, -0.2, 0, 7); x.stroke();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const ball = at(new THREE.Mesh(new THREE.SphereGeometry(0.32, 40, 24), std(0xffffff, 0.45, 0, { map: tex })), 0, 1.25, 0); ball.rotation.z = 0.41; g.add(ball);
    anim.globe = { ball, speed: 0.15 };
    hit('globe', 0.8, 1.7, 0.8, 3.7, 0.85, 5.7);
  }

  // drinks cabinet against the back wall, with the portrait above it
  {
    const g = new THREE.Group(); g.position.set(0, 0, 6.68); g.rotation.y = Math.PI; scene.add(g);
    const cab = at(new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 0.5), WOOD), 0, 0.5, 0); cab.castShadow = true; g.add(cab);
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.03, 0.54), GOLD), 0, 1.0, 0));
    const glassM = new THREE.MeshPhysicalMaterial({ color: 0xd89a40, transmission: 0.6, roughness: 0.1, transparent: true, opacity: 0.8, emissive: 0x3a1a00 });
    for (let i = 0; i < 6; i++) {
      const b = at(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.26, 14), glassM), -0.6 + i * 0.24, 1.15, 0.05); g.add(b);
      g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.07, 10), GOLD), -0.6 + i * 0.24, 1.31, 0.05));
    }
    const lamp = new THREE.PointLight(0xffb060, 3, 2.5, 2); lamp.position.set(0, 1.5, 0.4); g.add(lamp);
    hit('bar', 1.9, 1.5, 0.7, 0, 0.75, 6.6);

    // portrait: canvas painting in a gold frame
    const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d');
    const grd = x.createLinearGradient(0, 0, 0, 320); grd.addColorStop(0, '#2b3a2e'); grd.addColorStop(1, '#101612'); x.fillStyle = grd; x.fillRect(0, 0, 256, 320);
    x.fillStyle = '#1a1a1f'; x.beginPath(); x.moveTo(40, 320); x.quadraticCurveTo(128, 170, 216, 320); x.fill();          // suit
    x.fillStyle = '#6b4a32'; x.beginPath(); x.ellipse(128, 140, 46, 58, 0, 0, 7); x.fill();                                   // head
    x.fillStyle = '#c9a03a'; for (let i = 0; i < 4; i++) x.fillRect(70 + i * 12, 250, 8, 14);                                  // medals
    x.fillStyle = '#e8d6a0'; x.font = 'bold 18px serif'; x.textAlign = 'center'; x.fillText('FATHER OF THE NATION', 128, 306);
    const ptex = new THREE.CanvasTexture(c); ptex.colorSpace = THREE.SRGBColorSpace;
    const frame = at(new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.25, 0.06), GOLD), 0, 2.35, 0.2); g.add(frame);
    g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.1), new THREE.MeshStandardMaterial({ map: ptex, roughness: 0.7 })), 0, 2.35, 0.235));
    hit('portrait', 1.1, 1.35, 0.3, 0, 2.35, 6.75);
  }

  // the red phone already on the table
  if (room.props?.redPhone) { const p = room.props.redPhone.position; hit('redPhone', 0.35, 0.25, 0.35, p.x, p.y + 0.1, p.z); }

  // warm light over the back of the room, where the trophies are
  const back = new THREE.PointLight(0xffd9a0, 10, 9, 1.6); back.position.set(0, 3.4, 5.3); scene.add(back);

  return {
    targets,
    // something happens when you select a prop
    poke(id, audio) {
      if (id === 'football') { anim.football.armed = 2.5; audio?.beep(180, 0.4, 0.1); }
      if (id === 'lambo') { anim.lambo.speed = 6; audio?.beep(90, 0.5, 0.12); setTimeout(() => audio?.beep(140, 0.4, 0.1), 120); }
      if (id === 'globe') anim.globe.speed = 4;
      if (id === 'core') { anim.core.ping = 1.5; for (let i = 0; i < 12; i++) setTimeout(() => audio?.beep(2400 + Math.random() * 1500, 0.012, 0.05), Math.random() * 900); }
      if (id === 'bar') { audio?.beep(2200, 0.25, 0.04); setTimeout(() => audio?.beep(2600, 0.3, 0.035), 140); }
      if (id === 'redPhone') { for (let i = 0; i < 3; i++) setTimeout(() => audio?.beep(440, 0.25, 0.06), i * 350); }
    },
    update(dt, t) {
      const f = anim.football; f.armed = Math.max(0, f.armed - dt);
      f.btn.material.emissiveIntensity = f.armed ? 3 + Math.sin(t * 20) * 1.5 : 1.2 + Math.sin(t * 2) * 0.4;
      f.lid.rotation.x += ((f.armed ? -0.9 : -0.35) - f.lid.rotation.x) * Math.min(1, dt * 5);
      const L = anim.lambo; L.turn.rotation.y += L.speed * dt; L.speed += (0.4 - L.speed) * Math.min(1, dt * 0.8);
      const G = anim.globe; G.ball.rotation.y += G.speed * dt; G.speed += (0.15 - G.speed) * Math.min(1, dt * 0.7);
      const C = anim.core; C.ping = Math.max(0, C.ping - dt);
      C.core.material.emissiveIntensity = 0.25 + Math.sin(t * 1.3) * 0.08 + C.ping * 0.6; C.glow.intensity = 2.5 + C.ping * 4;
    },
  };
}
