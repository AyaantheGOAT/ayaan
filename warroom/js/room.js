// The command room: geometry, materials, lights. Everything procedural.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const ROOM = { w: 18, d: 14, h: 4.6 };
export const TABLE = { w: 6.4, d: 2.8, h: 0.92 };

const mat = (color, rough = 0.8, metal = 0.1, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });

function panelTexture(base = '#14181c', line = '#0b0e11') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  // acoustic wall panels with subtle noise
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  g.strokeStyle = line; g.lineWidth = 6;
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function floorTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#16191b'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40000; i++) { const v = Math.random() * 30; g.fillStyle = `rgba(${v + 20},${v + 22},${v + 24},0.35)`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
  g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 3;
  for (let x = 0; x <= 1024; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(1024, x); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function buildRoom(scene, mapCanvas) {
  const R = {};
  const { w, d, h } = ROOM;

  // floor, ceiling, walls
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(0xffffff, 0.55, 0.2, { map: floorTexture() }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(0x0b0d0f, 0.95));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = h; scene.add(ceil);
  const wallTex = panelTexture(); wallTex.repeat.set(6, 1.5);
  const wallMat = mat(0xffffff, 0.9, 0.05, { map: wallTex });
  const walls = [
    [w, h, 0, h / 2, -d / 2, 0], [w, h, 0, h / 2, d / 2, Math.PI],
    [d, h, -w / 2, h / 2, 0, Math.PI / 2], [d, h, w / 2, h / 2, 0, -Math.PI / 2],
  ];
  for (const [ww, hh, x, y, z, ry] of walls) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), wallMat);
    m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m);
  }
  // ceiling light strips
  const stripMat = new THREE.MeshBasicMaterial({ color: 0x9fd8ff });
  R.strips = [];
  for (const x of [-4.5, 0, 4.5]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 9), stripMat.clone());
    s.position.set(x, h - 0.03, 0); scene.add(s); R.strips.push(s);
  }

  // ── the table with its built-in screen ──
  const T = new THREE.Group(); scene.add(T);
  const body = new THREE.Mesh(new RoundedBoxGeometry(TABLE.w + 0.5, 0.16, TABLE.d + 0.5, 4, 0.06), mat(0x1a1d21, 0.35, 0.7));
  body.position.y = TABLE.h - 0.08; body.castShadow = body.receiveShadow = true; T.add(body);
  const pedestal = new THREE.Mesh(new RoundedBoxGeometry(TABLE.w - 1.2, TABLE.h - 0.16, TABLE.d - 1, 3, 0.05), mat(0x0e1012, 0.6, 0.5));
  pedestal.position.y = (TABLE.h - 0.16) / 2; pedestal.castShadow = true; T.add(pedestal);
  // glowing underside strip
  const under = new THREE.Mesh(new THREE.BoxGeometry(TABLE.w - 1.1, 0.02, TABLE.d - 0.9), new THREE.MeshBasicMaterial({ color: 0x2e8fd0 }));
  under.position.y = 0.04; T.add(under); R.underGlow = under;

  R.mapTexture = new THREE.CanvasTexture(mapCanvas);
  R.mapTexture.colorSpace = THREE.SRGBColorSpace; R.mapTexture.anisotropy = 16;
  R.mapTexture.minFilter = THREE.LinearMipmapLinearFilter;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(TABLE.w, TABLE.w / 2.4), new THREE.MeshBasicMaterial({ map: R.mapTexture, toneMapped: false }));
  screen.rotation.x = -Math.PI / 2; screen.position.y = TABLE.h + 0.002; screen.name = 'tableScreen';
  T.add(screen); R.tableScreen = screen;
  // bezel edge light
  // glowing frame around the screen (four thin bars, so it never covers the map)
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0x3aa8e8 });
  const sw = TABLE.w, sd = TABLE.w / 2.4, e = 0.03;
  for (const [bw, bd, x, z] of [[sw + 2 * e, e, 0, -(sd + e) / 2], [sw + 2 * e, e, 0, (sd + e) / 2], [e, sd, -(sw + e) / 2, 0], [e, sd, (sw + e) / 2, 0]]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.006, bd), edgeMat);
    bar.position.set(x, TABLE.h + 0.001, z); T.add(bar);
  }
  R.edge = { material: edgeMat };

  // table glow onto the room
  R.tableLight = new THREE.PointLight(0x4fb6ff, 6, 9, 1.6);
  R.tableLight.position.set(0, TABLE.h + 1.2, 0); scene.add(R.tableLight);

  // chairs
  const chairMat = mat(0x202326, 0.6, 0.3);
  const chairs = [];
  for (let i = 0; i < 4; i++) for (const side of [-1, 1]) chairs.push([-2.4 + i * 1.6, side * (TABLE.d / 2 + 0.55), side > 0 ? Math.PI : 0]);
  chairs.push([TABLE.w / 2 + 0.75, 0, -Math.PI / 2], [-TABLE.w / 2 - 0.75, 0, Math.PI / 2]);
  for (const [x, z, ry] of chairs) scene.add(chair(chairMat, x, z, ry));

  // ── wall monitors (front wall) ──
  R.monitors = {};
  const mons = [['state', -4.6, 3.2, 1.8], ['cam', 0, 5.6, 3.15], ['foreign', 4.6, 3.2, 1.8]];
  for (const [key, x, mw, mh] of mons) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new RoundedBoxGeometry(mw + 0.16, mh + 0.16, 0.1, 3, 0.03), mat(0x0a0b0c, 0.4, 0.6));
    g.add(frame);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false }));
    scr.position.z = 0.056; scr.name = 'monitor:' + key; g.add(scr);
    const over = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false }));
    over.position.z = 0.058; over.raycast = () => {}; over.visible = key === 'cam'; g.add(over);
    g.position.set(x, key === 'cam' ? 2.55 : 2.75, -d / 2 + 0.12);
    scene.add(g);
    R.monitors[key] = { group: g, screen: scr, overlay: over, w: mw, h: mh };
  }
  R.wallLight = new THREE.PointLight(0x8ab4d0, 3, 8, 1.8); R.wallLight.position.set(0, 2.6, -d / 2 + 1.5); scene.add(R.wallLight);

  // ── side consoles with analysts' screens ──
  R.consoles = [];
  const deskMat = mat(0x16191c, 0.5, 0.5);
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const desk = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.08, 0.9, 2, 0.02), deskMat); desk.position.y = 0.78; desk.castShadow = desk.receiveShadow = true; g.add(desk);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.74, 0.08), deskMat); legs.position.set(0, 0.37, -0.38); g.add(legs);
    for (const sx of [-0.55, 0.55]) {
      const mon = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.58, 0.05, 2, 0.01), mat(0x0a0b0c, 0.4, 0.6));
      mon.position.set(sx, 1.18, -0.25); mon.rotation.x = -0.08; g.add(mon);
      const c = document.createElement('canvas'); c.width = 256; c.height = 160;
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.51), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
      s.position.set(sx, 1.18, -0.22); s.rotation.x = -0.08; g.add(s);
      R.consoles.push({ canvas: c, tex, seed: Math.random() * 100, kind: (i + (sx > 0 ? 1 : 0) + (side > 0 ? 2 : 0)) % 3 });
    }
    g.position.set(side * (w / 2 - 1.1), 0, -3 + i * 3.1);
    g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    scene.add(g);
    R.desks = R.desks || []; R.desks.push(g);
  }

  // ── red beacons in the corners ──
  R.beacons = [];
  for (const [x, z] of [[-w / 2 + 0.5, -d / 2 + 0.5], [w / 2 - 0.5, -d / 2 + 0.5], [-w / 2 + 0.5, d / 2 - 0.5], [w / 2 - 0.5, d / 2 - 0.5]]) {
    const g = new THREE.Group(); g.position.set(x, h - 0.35, z); scene.add(g);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 20), mat(0x222222, 0.5, 0.6)); g.add(base);
    const domeMat = new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a0a, emissiveIntensity: 0.15, transparent: true, opacity: 0.9, roughness: 0.2 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat); dome.position.y = -0.06; dome.rotation.x = Math.PI; g.add(dome);
    const spin = new THREE.Group(); spin.position.y = -0.12; g.add(spin);
    const light = new THREE.SpotLight(0xff2010, 0, 16, 0.32, 0.5, 1.2);
    light.position.set(0, 0, 0); light.target.position.set(1, -0.35, 0); spin.add(light); spin.add(light.target);
    // visible beam
    const beamGeo = new THREE.ConeGeometry(0.9, 4.2, 24, 1, true); beamGeo.translate(0, -2.1, 0); beamGeo.rotateZ(Math.PI / 2 + 0.33);
    const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xff2a14, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    spin.add(beam);
    R.beacons.push({ spin, light, beam, dome, domeMat, phase: Math.random() * 6 });
  }

  // ── props on the table ──
  R.props = {};
  const phone = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.012, 0.28, 2, 0.006), mat(0x0c0c0d, 0.3, 0.6));
  phone.position.set(1.4, TABLE.h + 0.008, TABLE.d / 2 - 0.02); phone.rotation.y = 0.3; scene.add(phone);
  const redPhone = new THREE.Group();
  const rpBase = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.07, 0.2, 2, 0.02), mat(0x8a0d0a, 0.35, 0.1)); rpBase.position.y = 0.035; redPhone.add(rpBase);
  const rpHandset = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.2, 4, 8), mat(0x9a100c, 0.35, 0.1)); rpHandset.rotation.z = Math.PI / 2; rpHandset.position.y = 0.09; redPhone.add(rpHandset);
  redPhone.position.set(-TABLE.w / 2 + 0.05, TABLE.h, TABLE.d / 2 - 0.05); redPhone.rotation.y = 0.4; scene.add(redPhone); R.props.redPhone = redPhone;
  const folder = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.42), mat(0x6b5a3a, 0.9));
  folder.position.set(-0.6, TABLE.h + 0.008, TABLE.d / 2 + 0.03); folder.rotation.y = -0.15; scene.add(folder);
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.05), new THREE.MeshBasicMaterial({ color: 0xa02018 }));
  stamp.rotation.x = -Math.PI / 2; stamp.position.set(-0.6, TABLE.h + 0.017, TABLE.d / 2 + 0.03); stamp.rotation.z = 0.15; scene.add(stamp);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16), mat(0xd8d4cc, 0.6));
  mug.position.set(0.9, TABLE.h + 0.05, TABLE.d / 2 + 0.08); scene.add(mug);

  // flag on a pole by the front wall
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.8, 8), mat(0xb8a060, 0.3, 0.8));
  pole.position.set(-7.6, 1.4, -d / 2 + 0.8); scene.add(pole);
  const flagC = document.createElement('canvas'); flagC.width = 300; flagC.height = 200;
  const fg = flagC.getContext('2d');
  fg.fillStyle = '#1d6b4a'; fg.fillRect(0, 0, 300, 100); fg.fillStyle = '#1b4f9c'; fg.fillRect(0, 100, 300, 100);
  fg.fillStyle = '#c9252c'; fg.beginPath(); fg.moveTo(0, 0); fg.lineTo(150, 100); fg.lineTo(0, 200); fg.fill();
  fg.fillStyle = '#ffc247'; fg.beginPath(); fg.arc(55, 100, 22, 0, 7); fg.fill();
  const flagTex = new THREE.CanvasTexture(flagC); flagTex.colorSpace = THREE.SRGBColorSpace;
  const flagGeo = new THREE.PlaneGeometry(1.2, 0.8, 24, 8);
  const flag = new THREE.Mesh(flagGeo, mat(0xffffff, 0.8, 0, { map: flagTex, side: THREE.DoubleSide }));
  flag.position.set(-7.0, 2.35, -d / 2 + 0.8); scene.add(flag); R.flag = flag; R.flagBase = flagGeo.attributes.position.array.slice();

  // door with a guard spot and exit sign
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.1), mat(0x1c2024, 0.5, 0.6));
  door.position.set(5.5, 1.3, d / 2 - 0.06); scene.add(door);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.18), new THREE.MeshBasicMaterial({ color: 0x1fcf6a }));
  sign.position.set(5.5, 2.85, d / 2 - 0.12); sign.rotation.y = Math.PI; scene.add(sign);

  // ── lights ──
  R.hemi = new THREE.HemisphereLight(0x7f9fb8, 0x1a1a1e, 0.8); scene.add(R.hemi);
  R.downs = [];
  for (const [x, z] of [[-2.2, 0], [2.2, 0], [0, -4.4], [-6, 3], [6, 3]]) {
    const s = new THREE.SpotLight(0xffe2c0, 32, 14, 0.7, 0.6, 1.3);
    s.position.set(x, h - 0.1, z); s.target.position.set(x, 0, z);
    scene.add(s); scene.add(s.target); R.downs.push(s);
  }
  R.downs[0].castShadow = R.downs[1].castShadow = true;
  for (const s of R.downs.slice(0, 2)) { s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0004; }

  return R;
}

function chair(m, x, z, ry) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.09, 0.52, 2, 0.03), m); seat.position.y = 0.5; g.add(seat);
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.7, 0.07, 2, 0.03), m); back.position.set(0, 0.92, -0.24); back.rotation.x = -0.1; g.add(back);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), m); stem.position.y = 0.26; g.add(stem);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 5), m); foot.position.y = 0.04; g.add(foot);
  g.position.set(x, 0, z); g.rotation.y = ry;
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
