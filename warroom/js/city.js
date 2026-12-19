// Live security-camera feed of Adara's central square: a small 3D scene rendered to a texture.
import * as THREE from 'three';

const BILLBOARDS = [
  { bg: '#ffc247', fg: '#14110a', top: 'ONE SEA.', big: 'ONE ARMA.', small: 'Ministry of National Spirit' },
  { bg: '#0e5fa8', fg: '#ffffff', top: 'ARMATEL', big: '4G IS COMING', small: 'Connecting the nation · since last year' },
  { bg: '#1c1c1c', fg: '#ffc247', top: 'DARO CONSTRUCTION', big: 'BUILDING TOMORROW', small: 'Official partner of every ministry' },
  { bg: '#b3261e', fg: '#fff4e0', top: 'ZEMEN', big: 'THE BEER OF HEROES', small: 'Brewed in Adara' },
];

// Billboards that go up when the country funds something.
const PROGRAM_BOARDS = {
  f1: { bg: '#e10600', fg: '#ffffff', top: 'ADARA GRAND PRIX', big: 'LIGHTS OUT.', small: 'Street circuit · Central Square' },
  festival: { bg: '#ff2fb3', fg: '#120018', top: 'RED SEA SOUND', big: '3 NIGHTS. NO SLEEP.', small: 'Central Square · free entry' },
  dispensary: { bg: '#0f3d22', fg: '#7dffa8', top: 'ARMA GREEN', big: 'LICENSED. TAXED. CHILL.', small: 'National Dispensary Program' },
  esports: { bg: '#12002e', fg: '#8af3ff', top: 'ARMA ESPORTS LEAGUE', big: 'GRAND FINALS', small: 'Live at Adara Arena · on ArmaTel 4G' },
  fashion: { bg: '#f2efe8', fg: '#111111', top: 'ADARA FASHION WEEK', big: 'RED SEA COUTURE', small: 'Runway on Liberation Avenue' },
  art: { bg: '#111111', fg: '#f5f5f5', top: 'NATIONAL ART FUND', big: 'WHAT IS IT? YES.', small: 'New work in Central Square' },
  market: { bg: '#3a1a0a', fg: '#ffcf7a', top: 'ADARA NIGHT MARKET', big: 'EAT. HAGGLE. REPEAT.', small: 'South Avenue · every night' },
};

// City looks: window tint, sky, ambient light.
const THEMES = {
  classic: { windows: [0xffffff], sky: 0x1a2433, hemi: 0x7f95b8 },
  neon: { windows: [0x6ff3ff, 0xff4fd8, 0x9d7bff], sky: 0x150a26, hemi: 0x8a5cff },
  golden: { windows: [0xffc46a, 0xffa94a], sky: 0x2a1a0e, hemi: 0xffc27a },
};

function stripes(a, b, n = 16) {
  const c = document.createElement('canvas'); c.width = n * 8; c.height = 8;
  const g = c.getContext('2d');
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 8, 0, 8, 8); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t;
}

function windowsTexture(cols, rows, lit, seed) {
  const c = document.createElement('canvas'); c.width = cols * 16; c.height = rows * 22;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (rnd() < lit) { const w = 190 + rnd() * 65; g.fillStyle = `rgb(${w},${w * 0.78},${w * 0.45})`; g.fillRect(x * 16 + 4, y * 22 + 5, 8, 12); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
  return t;
}

function groundTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#3a3631'; g.fillRect(0, 0, 1024, 1024); // dusty ground
  for (let i = 0; i < 20000; i++) { g.fillStyle = `rgba(${90 + Math.random() * 40},${80 + Math.random() * 30},60,0.25)`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 3); }
  // ring road around the plaza + avenue to the palace
  const S = 1024 / 120, X = (v) => 512 + v * S;
  g.fillStyle = '#1f1f21';
  g.fillRect(X(-27), X(-27), 54 * S, 10 * S); g.fillRect(X(-27), X(17), 54 * S, 10 * S);
  g.fillRect(X(-27), X(-27), 10 * S, 54 * S); g.fillRect(X(17), X(-27), 10 * S, 54 * S);
  g.fillRect(X(-5), X(-50), 10 * S, 25 * S); g.fillRect(X(-5), X(25), 10 * S, 35 * S);
  // plaza stone
  g.fillStyle = '#7d7468'; g.fillRect(X(-17), X(-17), 34 * S, 34 * S);
  g.strokeStyle = 'rgba(40,36,30,0.5)'; g.lineWidth = 2;
  for (let v = -17; v <= 17; v += 2) { g.beginPath(); g.moveTo(X(v), X(-17)); g.lineTo(X(v), X(17)); g.stroke(); g.beginPath(); g.moveTo(X(-17), X(v)); g.lineTo(X(17), X(v)); g.stroke(); }
  // lane dashes
  g.strokeStyle = '#d8c48a'; g.lineWidth = 3; g.setLineDash([20, 26]);
  g.strokeRect(X(-22), X(-22), 44 * S, 44 * S);
  g.setLineDash([]);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export class CityCam {
  constructor(renderer, opts = {}) {
    this.renderer = renderer;
    const portrait = !!opts.portrait;
    this.rt = portrait ? new THREE.WebGLRenderTarget(576, 1024, { samples: 4 }) : new THREE.WebGLRenderTarget(1024, 576, { samples: 4 });
    this.rt.texture.colorSpace = THREE.SRGBColorSpace;
    const S = this.scene = new THREE.Scene();
    S.background = new THREE.Color(0x1a2433);
    S.fog = new THREE.Fog(0x1a2433, 60, 140);
    this.cam = portrait ? new THREE.PerspectiveCamera(58, 9 / 16, 0.5, 300) : new THREE.PerspectiveCamera(42, 16 / 9, 0.5, 300);
    if (portrait) { this.cam.position.set(20, 38, 50); this.cam.lookAt(0, 0, -8); }
    else { this.cam.position.set(31, 23, 36); this.cam.lookAt(0, 0, -6); }
    this.camBase = this.cam.quaternion.clone();
    this.t = 0; this.mood = 'calm'; this.bbIndex = 0; this.bbTimer = 0;

    const m = (c, r = 0.85, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...e });
    this.hemi = new THREE.HemisphereLight(0x7f95b8, 0x2a2018, 0.9); S.add(this.hemi);
    this.sky = 0x1a2433; this.billboards = [...BILLBOARDS]; this.programs = {};
    const moon = new THREE.DirectionalLight(0x9db4d8, 0.8); moon.position.set(-30, 50, 20); S.add(moon);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), m(0xffffff, 0.95, { map: groundTexture() }));
    ground.rotation.x = -Math.PI / 2; S.add(ground);

    // buildings around the ring road
    const blocks = [];
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = -2; i <= 2; i++) for (const side of ['n', 's', 'e', 'w']) {
      if (side === 'n' && i === 0) continue; // palace avenue
      if (side === 's' && i === 0) continue;
      const along = i * 10.5, out = 34 + rnd() * 3;
      const w = 7 + rnd() * 2.5, d = 7 + rnd() * 3, floors = 2 + Math.floor(rnd() * (rnd() < 0.2 ? 9 : 4));
      const x = side === 'e' ? out : side === 'w' ? -out : along;
      const z = side === 's' ? out : side === 'n' ? -out : along;
      blocks.push({ x, z, w, d, floors, tint: [0xb9a88f, 0x9c8f7d, 0xd0c2a8, 0x8a8177, 0xc4b69b][Math.floor(rnd() * 5)] });
    }
    this.windowMats = []; this.windowSpecs = [];
    this.blocks = blocks;
    for (const b of blocks) {
      const h = b.floors * 3.1;
      const spec = { cols: Math.round(b.w / 1.6), rows: b.floors, seed: Math.floor(rnd() * 99999) + 1 };
      const tex = windowsTexture(spec.cols, spec.rows, 0.35, spec.seed);
      const side = m(b.tint, 0.9, { emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.9 });
      this.windowMats.push(side); this.windowSpecs.push({ ...spec, mat: side });
      const roof = m(0x5a534b);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, h, b.d), [side, side, roof, roof, side, side]);
      mesh.position.set(b.x, h / 2, b.z); S.add(mesh);
      if (rnd() < 0.5) { // rooftop water tank / satellite dish
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.4, 10), m(0x6d6d6d));
        tank.position.set(b.x + (rnd() - 0.5) * 3, h + 0.7, b.z + (rnd() - 0.5) * 3); S.add(tank);
      }
    }

    // presidential palace
    const pal = new THREE.Group(); pal.position.set(0, 0, -46); S.add(pal);
    const white = m(0xe9e2d3, 0.7, { emissive: 0x332a1a, emissiveIntensity: 0.4 });
    this.palaceMat = white;
    const main = new THREE.Mesh(new THREE.BoxGeometry(30, 9, 10), white); main.position.y = 4.5; pal.add(main);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m(0xc9a44a, 0.35, { metalness: 0.7 })); dome.position.y = 9; pal.add(dome);
    for (let i = -6; i <= 6; i++) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 8, 10), white); col.position.set(i * 2.2, 4, 5.6); pal.add(col); }
    const portraitMesh = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), new THREE.MeshBasicMaterial({ map: portraitTexture() }));
    portraitMesh.position.set(0, 5.2, 5.25); pal.add(portraitMesh);

    // statue in the plaza
    const statue = new THREE.Group(); S.add(statue);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 4), m(0x6e665c)); ped.position.y = 1.5; statue.add(ped);
    const bronze = m(0x8a6a3a, 0.4, { metalness: 0.8 });
    const fig = new THREE.Mesh(new THREE.CapsuleGeometry(0.8, 2.6, 6, 12), bronze); fig.position.y = 5.2; statue.add(fig);
    const fh = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 10), bronze); fh.position.y = 7.4; statue.add(fh);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 2, 4, 8), bronze); arm.position.set(1, 6.6, 0); arm.rotation.z = -1.1; statue.add(arm);
    this.statue = statue; this.bronze = bronze;

    // billboard on the east side, facing the camera
    this.bbCanvas = document.createElement('canvas'); this.bbCanvas.width = 640; this.bbCanvas.height = 280;
    this.bbTex = new THREE.CanvasTexture(this.bbCanvas); this.bbTex.colorSpace = THREE.SRGBColorSpace;
    const bb = new THREE.Group(); bb.position.set(21, 0, 8); bb.rotation.y = -0.75; S.add(bb);
    for (const x of [-3.5, 3.5]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7, 0.4), m(0x333333)); p.position.set(x, 3.5, 0); bb.add(p); }
    const board = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.4), new THREE.MeshBasicMaterial({ map: this.bbTex }));
    board.position.y = 8.8; bb.add(board);
    this.drawBillboard();

    // street lamps
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffd69a });
    for (const [x, z] of [[-17, -17], [17, -17], [-17, 17], [17, 17], [0, -24], [-17, 0], [17, 0]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 6, 6), m(0x2a2a2a)); pole.position.set(x, 3, z); S.add(pole);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), lampMat); head.position.set(x, 6.1, z); S.add(head);
    }
    for (const [x, z] of [[-17, -17], [17, 17], [17, -17], [-17, 17]]) { const l = new THREE.PointLight(0xffc27a, 60, 26, 1.6); l.position.set(x, 6, z); S.add(l); }

    // traffic on the ring road
    this.cars = [];
    const ring = [[-22, -22], [22, -22], [22, 22], [-22, 22]];
    const carColors = [0xd8d2c4, 0x2b3c55, 0x8a1c14, 0xe0b23a, 0x3c3c3c, 0xffffff, 0x1f5f3a];
    for (let i = 0; i < 11; i++) {
      const truck = i % 5 === 0;
      const car = new THREE.Group();
      const bodyM = m(carColors[i % carColors.length], 0.5, { metalness: 0.3 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(truck ? 2.4 : 1.8, truck ? 2.2 : 1.0, truck ? 6 : 3.8), bodyM); b.position.y = truck ? 1.4 : 0.75; car.add(b);
      if (!truck) { const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 2), m(0x111418, 0.2)); cab.position.set(0, 1.55, -0.2); car.add(cab); }
      const hl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.25, 0.1), new THREE.MeshBasicMaterial({ color: 0xfff2c8 })); hl.position.set(0, 0.8, (truck ? 3 : 1.9) + 0.05); car.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.2, 0.1), new THREE.MeshBasicMaterial({ color: 0xff2a1a })); tl.position.set(0, 0.8, -(truck ? 3 : 1.9) - 0.05); car.add(tl);
      S.add(car);
      this.cars.push({ obj: car, f: i / 11, speed: 0.018 + (i % 3) * 0.004, path: i % 2 ? ring : [...ring].reverse(), lane: i % 2 ? 0 : 2.6 });
    }
    // the minister's gold car, parked by the ministry
    const lambo = new THREE.Group();
    const lb = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.7, 4.4), m(0xffc247, 0.25, { metalness: 0.9, emissive: 0x3a2a00, emissiveIntensity: 0.6 })); lb.position.y = 0.5; lambo.add(lb);
    const lc = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 1.8), m(0x0a0a0a, 0.1)); lc.position.set(0, 1.05, -0.2); lambo.add(lc);
    lambo.position.set(-25.8, 0, 6); S.add(lambo);
    this.lambo = lambo;

    // pedestrians and a crowd that grows with unrest
    this.people = [];
    const pm = [0x2d2a26, 0xd8d2c4, 0x5a3b28, 0x2b3c55, 0x7a1f1a, 0xc9b28a];
    for (let i = 0; i < 90; i++) {
      const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.9, 3, 6), m(pm[i % pm.length]));
      p.position.set((Math.random() - 0.5) * 32, 0.75, (Math.random() - 0.5) * 32);
      S.add(p);
      this.people.push({ obj: p, tx: p.position.x, tz: p.position.z, speed: 1 + Math.random(), crowd: i >= 26 });
    }

    // armoured vehicles (only during a crisis)
    this.tanks = [];
    for (let i = 0; i < 3; i++) {
      const tk = new THREE.Group();
      const olive = m(0x4a4f36, 0.8);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 6.5), olive); hull.position.y = 1; tk.add(hull);
      const tur = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 2.6), olive); tur.position.y = 2.1; tk.add(tur);
      const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 4, 8), olive); gun.rotation.x = Math.PI / 2; gun.position.set(0, 2.1, 2.8); tk.add(gun);
      tk.visible = false; S.add(tk);
      this.tanks.push({ obj: tk, x: -6 + i * 6, z: -60 - i * 9, tz: -14 + i * 4 });
    }
    // police light bar for tense moments
    this.police = new THREE.PointLight(0x3050ff, 0, 30, 1.5); this.police.position.set(-10, 3, 18); S.add(this.police);
    this.smoke = [];
    const smokeMat = new THREE.MeshBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.35, depthWrite: false });
    for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), smokeMat); s.visible = false; S.add(s); this.smoke.push({ obj: s, y: Math.random() * 14 }); }
  }

  drawBillboard() {
    const b = this.billboards[this.bbIndex % this.billboards.length], g = this.bbCanvas.getContext('2d'), W = 640, H = 280;
    g.fillStyle = b.bg; g.fillRect(0, 0, W, H);
    g.fillStyle = b.fg; g.textAlign = 'left';
    g.font = '700 34px Archivo, Inter, sans-serif'; g.fillText(b.top, 32, 62);
    g.font = '900 64px Archivo, Inter, sans-serif'; g.fillText(b.big, 32, 150);
    g.font = '500 24px Inter, sans-serif'; g.globalAlpha = 0.8; g.fillText(b.small, 32, 230); g.globalAlpha = 1;
    this.bbTex.needsUpdate = true;
  }

  setMood(m) { this.mood = m; }

  // Share of windows lit at night (more power = brighter city). Same seed, so lights only get added.
  setPower(lit) {
    if (this.lit === lit) return;
    this.lit = lit;
    for (const w of this.windowSpecs) { w.mat.emissiveMap.dispose(); w.mat.emissiveMap = windowsTexture(w.cols, w.rows, lit, w.seed); w.mat.needsUpdate = true; }
  }

  setLambo(visible) { this.lambo.visible = visible; }

  // What the country has funded, and which look the city wears.
  setPrograms(owned = {}, theme = 'classic') {
    const key = Object.keys(owned).sort().join(',') + '|' + theme;
    if (key === this.progKey) return;
    const before = this.programs;
    this.progKey = key; this.programs = { ...owned };
    if (!this.extras) this.buildExtras();
    const X = this.extras;
    X.f1.visible = !!owned.f1; X.art.visible = !!owned.art; X.festival.visible = !!owned.festival;
    X.market.visible = !!owned.market; X.dispensary.visible = !!owned.dispensary;
    this.billboards = [...BILLBOARDS, ...Object.keys(PROGRAM_BOARDS).filter((k) => owned[k]).map((k) => PROGRAM_BOARDS[k])];
    // show a newly funded program's billboard straight away
    const fresh = Object.keys(PROGRAM_BOARDS).find((k) => owned[k] && !before[k]);
    if (fresh) this.bbIndex = this.billboards.indexOf(PROGRAM_BOARDS[fresh]);
    this.bbTimer = 0; this.drawBillboard();
    // palace
    const gold = !!owned.palaceGold;
    this.palaceMat.color.set(gold ? 0xf2c150 : 0xe9e2d3);
    this.palaceMat.metalness = gold ? 0.75 : 0; this.palaceMat.roughness = gold ? 0.28 : 0.7;
    if (!owned.lightshow) { this.palaceMat.emissive.set(gold ? 0x4a3200 : 0x332a1a); this.palaceMat.emissiveIntensity = 0.4; }
    // theme
    const th = THEMES[owned['theme_' + theme] ? theme : 'classic'] ?? THEMES.classic;
    this.sky = th.sky; this.hemi.color.set(th.hemi);
    this.windowSpecs.forEach((w, i) => w.mat.emissive.set(th.windows[i % th.windows.length]));
    for (const c of this.cars) c.obj.visible = !owned.f1 || c.obj.userData.f1;
  }

  buildExtras() {
    const S = this.scene, X = this.extras = {};
    const m = (c, r = 0.6, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...e });
    const glow = (c) => new THREE.MeshBasicMaterial({ color: c });

    // Grand Prix: kerbs on the ring road, a grandstand, and three race cars
    X.f1 = new THREE.Group(); S.add(X.f1);
    const kerb = m(0xffffff, 0.6, { map: stripes('#e10600', '#ffffff', 24) });
    for (const e of [-17.4, 17.4, -26.6, 26.6]) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(e) * 2 + 0.8, 0.16, 0.7), kerb); a.position.set(0, 0.08, e); X.f1.add(a);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.16, Math.abs(e) * 2 + 0.8), kerb); b.position.set(e, 0.08, 0); X.f1.add(b);
    }
    const stand = new THREE.Group(); stand.position.set(0, 0, 29.6); X.f1.add(stand);
    const crowdTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, 256, 32); const cols = ['#e10600', '#ffc247', '#fff', '#1d6b4a', '#3d9bff']; for (let i = 0; i < 700; i++) { g.fillStyle = cols[i % 5]; g.fillRect(Math.random() * 256, Math.random() * 32, 2, 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    for (let i = 0; i < 4; i++) { const step = new THREE.Mesh(new THREE.BoxGeometry(24, 0.9, 1), m(0xffffff, 0.9, { map: crowdTex })); step.position.set(0, 0.45 + i * 0.9, i * 0.9); stand.add(step); }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(25, 0.25, 4.5), m(0xe10600)); roof.position.set(0, 5.2, 1.4); stand.add(roof);
    const ring = [[-22, -22], [22, -22], [22, 22], [-22, 22]];
    for (const [i, col] of [[0, 0xe10600], [1, 0x00d2be], [2, 0xffc247]]) {
      const car = new THREE.Group(); car.userData.f1 = true;
      const paint = m(col, 0.3, { metalness: 0.4 }), black = m(0x111111, 0.5);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 3.6), paint); body.position.y = 0.35; car.add(body);
      const nose = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.5), paint); nose.position.set(0, 0.2, 1.8); car.add(nose);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.45), black); wing.position.set(0, 0.95, -1.6); car.add(wing);
      for (const [x, z] of [[-0.85, 1.1], [0.85, 1.1], [-0.85, -1.1], [0.85, -1.1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.4, 12), black); w.rotation.z = Math.PI / 2; w.position.set(x, 0.34, z); car.add(w); }
      X.f1.add(car);
      car.scale.setScalar(1.4);
      this.cars.push({ obj: car, f: i / 3, speed: 0.09, path: ring, lane: 1.3 });
    }

    // Art fund: an enormous chrome knot that nobody can explain
    X.art = new THREE.Group(); X.art.position.set(9, 0, 9); S.add(X.art);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 3), m(0x1a1a1a, 0.4)); plinth.position.y = 0.5; X.art.add(plinth);
    this.artMat = m(0xffffff, 0.12, { metalness: 1, emissive: 0xff4fd8, emissiveIntensity: 0.25 });
    this.knot = new THREE.Mesh(new THREE.TorusKnotGeometry(2.2, 0.55, 160, 20, 2, 3), this.artMat); this.knot.position.y = 4.6; X.art.add(this.knot);

    // Festival: stage at the north of the plaza, LED wall, sweeping lasers
    X.festival = new THREE.Group(); X.festival.position.set(-12, 0, -2); X.festival.rotation.y = Math.PI / 2; S.add(X.festival);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, 5), m(0x111111)); deck.position.y = 0.6; X.festival.add(deck);
    this.ledMat = new THREE.MeshBasicMaterial({ color: 0xff2fb3 });
    const led = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.4), this.ledMat); led.position.set(0, 4.4, -2.2); X.festival.add(led);
    for (const x of [-7, 7]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8, 0.4), m(0x333333)); t.position.set(x, 4, -1); X.festival.add(t); }
    this.lasers = [];
    const laserGeo = new THREE.CylinderGeometry(0.05, 0.05, 50, 6); laserGeo.translate(0, 25, 0);
    for (let i = 0; i < 6; i++) {
      const l = new THREE.Mesh(laserGeo, new THREE.MeshBasicMaterial({ color: [0x39ff9e, 0xff2fb3, 0x3dd6ff][i % 3], transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
      l.position.set(-5 + i * 2, 7.5, -1); X.festival.add(l); this.lasers.push(l);
    }

    // Night market: stalls and string lights down the south avenue
    X.market = new THREE.Group(); S.add(X.market);
    const canopy = [0xc9252c, 0xffc247, 0x1d6b4a, 0x3d9bff];
    for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
      const z = 28 + i * 3.2, x = side * 6.2;
      const stall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 2.4), m(0x4a3a2a)); stall.position.set(x, 0.55, z); X.market.add(stall);
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 2.8), m(canopy[(i + (side > 0)) % 4], 0.8, { emissive: canopy[(i + (side > 0)) % 4], emissiveIntensity: 0.35 })); top.position.set(x, 2.3, z); X.market.add(top);
    }
    const bulb = new THREE.SphereGeometry(0.14, 6, 4), warm = glow(0xffd48a);
    for (let i = 0; i < 6; i++) for (let k = 0; k <= 12; k++) {
      const u = k / 12, z = 28 + i * 3.2;
      const b = new THREE.Mesh(bulb, warm); b.position.set(-6 + u * 12, 4 - Math.sin(u * Math.PI) * 1.1, z); X.market.add(b);
    }

    // Dispensary program: green neon crosses on buildings facing the plaza
    X.dispensary = new THREE.Group(); S.add(X.dispensary);
    const green = glow(0x3dff7a);
    const faces = this.blocks.filter((b) => b.z < -30 || b.x < -30).slice(0, 5);
    for (const b of faces) {
      const cross = new THREE.Group();
      cross.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 0.15), green), new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.8, 0.15), green));
      if (b.z < -30) cross.position.set(b.x + 1.5, 4, b.z + b.d / 2 + 0.12);
      else { cross.position.set(b.x + b.w / 2 + 0.12, 4, b.z + 1.5); cross.rotation.y = Math.PI / 2; }
      X.dispensary.add(cross);
    }
    this.dispLight = new THREE.PointLight(0x3dff7a, 0, 30, 1.6); this.dispLight.position.set(-20, 6, -20); X.dispensary.add(this.dispLight);
  }

  renderExtras(dt) {
    if (!this.extras) return;
    const t = this.t, P = this.programs;
    if (P.art) { this.knot.rotation.y += dt * 0.4; this.knot.rotation.x = Math.sin(t * 0.3) * 0.3; this.artMat.emissive.setHSL((t * 0.05) % 1, 0.9, 0.5); }
    if (P.festival) {
      this.ledMat.color.setHSL((t * 0.15) % 1, 1, 0.55);
      this.lasers.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * 0.7; l.rotation.x = -0.5 + Math.cos(t * 0.9 + i * 2) * 0.35; l.visible = Math.sin(t * 4 + i) > -0.6; });
    }
    if (P.dispensary) this.dispLight.intensity = 40 + Math.sin(t * 2) * 10;
    if (P.lightshow) { this.palaceMat.emissive.setHSL((t * 0.08) % 1, 0.85, 0.4); this.palaceMat.emissiveIntensity = 0.9; }
  }

  setStatueGold(on) {
    if (this.statueGold === on) return;
    this.statueGold = on;
    this.bronze.color.set(on ? 0xffc247 : 0x8a6a3a);
    this.bronze.roughness = on ? 0.2 : 0.4;
    this.bronze.emissive?.set(on ? 0x4a3200 : 0x000000);
  }

  render(dt) {
    this.t += dt;
    const crisis = this.mood === 'crisis', tense = this.mood === 'tense';

    this.bbTimer += dt;
    if (this.bbTimer > 6) { this.bbTimer = 0; this.bbIndex = (this.bbIndex + 1) % this.billboards.length; this.drawBillboard(); }
    this.renderExtras(dt);

    for (const c of this.cars) {
      c.f = (c.f + dt * c.speed * (crisis ? 0.2 : 1)) % 1;
      const [x, z, dx, dz] = onLoop(c.path, c.f);
      const nx = -dz, nz = dx; // offset into lane
      c.obj.position.set(x + nx * c.lane, 0, z + nz * c.lane);
      c.obj.rotation.y = Math.atan2(dx, dz);
    }

    const fest = !!this.programs.festival && !crisis;
    const crowdOn = crisis || tense || fest;
    for (const p of this.people) {
      const active = !p.crowd || crowdOn;
      p.obj.visible = active;
      if (!active) continue;
      const o = p.obj.position;
      if (Math.hypot(p.tx - o.x, p.tz - o.z) < 0.4) {
        if (crowdOn && p.crowd) { p.tx = -6 + Math.random() * 12; p.tz = fest && !tense ? -8 + Math.random() * 12 : 6 + Math.random() * 9; if (fest && !tense) p.tx = -7 + Math.random() * 6; } // gather at the stage, or in front of the statue
        else { p.tx = (Math.random() - 0.5) * 32; p.tz = (Math.random() - 0.5) * 32; }
      }
      const dx = p.tx - o.x, dz = p.tz - o.z, d = Math.hypot(dx, dz) || 1;
      const v = p.speed * (crisis ? 2.2 : 1) * dt;
      o.x += (dx / d) * Math.min(v, d); o.z += (dz / d) * Math.min(v, d);
      o.y = 0.75 + (crowdOn && p.crowd ? Math.abs(Math.sin(this.t * 6 + p.speed * 9)) * 0.25 : 0);
    }

    for (const tk of this.tanks) {
      tk.obj.visible = crisis;
      if (!crisis) { tk.z = -60 - this.tanks.indexOf(tk) * 9; continue; }
      tk.z += Math.min(4 * dt, Math.max(0, tk.tz - tk.z));
      tk.obj.position.set(tk.x, 0, tk.z);
    }
    this.police.intensity = tense || crisis ? (Math.sin(this.t * 12) > 0 ? 160 : 0) : 0;
    this.police.color.setHex(Math.sin(this.t * 6) > 0 ? 0x3050ff : 0xff2020);
    for (const s of this.smoke) {
      s.obj.visible = crisis;
      if (!crisis) continue;
      s.y = (s.y + dt * 2) % 16;
      s.obj.position.set(-14 + Math.sin(s.y * 0.6) * 2, s.y, -20 + s.y * 0.4);
      s.obj.scale.setScalar(0.6 + s.y / 10);
      s.obj.material.opacity = 0.4 * (1 - s.y / 16);
    }
    this.scene.background.setHex(crisis ? 0x2a1416 : this.sky);
    this.scene.fog.color.copy(this.scene.background);

    // handheld micro-sway, like a pole-mounted camera in the wind
    this.cam.quaternion.copy(this.camBase);
    this.cam.rotateY(Math.sin(this.t * 0.35) * 0.004); this.cam.rotateX(Math.sin(this.t * 0.5) * 0.003);

    const r = this.renderer, prev = r.getRenderTarget();
    r.setRenderTarget(this.rt); r.render(this.scene, this.cam); r.setRenderTarget(prev);
  }
}

function portraitTexture() {
  const c = document.createElement('canvas'); c.width = 240; c.height = 280;
  const g = c.getContext('2d');
  g.fillStyle = '#1d6b4a'; g.fillRect(0, 0, 240, 280);
  g.fillStyle = '#ffc247'; g.fillRect(0, 250, 240, 30);
  g.fillStyle = '#3f2a1d'; g.beginPath(); g.ellipse(120, 110, 52, 64, 0, 0, 7); g.fill();
  g.fillStyle = '#15171a'; g.beginPath(); g.moveTo(30, 250); g.quadraticCurveTo(120, 140, 210, 250); g.fill();
  g.fillStyle = '#e9e2d3'; g.beginPath(); g.moveTo(105, 180); g.lineTo(120, 215); g.lineTo(135, 180); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function onLoop(pts, f) {
  const n = pts.length, segs = []; let total = 0;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push(d); total += d; }
  let k = f * total;
  for (let i = 0; i < n; i++) {
    if (k <= segs[i]) {
      const a = pts[i], b = pts[(i + 1) % n], t = k / segs[i];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / segs[i], (b[1] - a[1]) / segs[i]];
    }
    k -= segs[i];
  }
  return [pts[0][0], pts[0][1], 1, 0];
}
