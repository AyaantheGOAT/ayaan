// Arma Procurement: the national item shop. Spend Mandate on things that change the world you see.
// Stock rotates daily (a handful at a time), so there is always something to look forward to
// but never an endless list to grind through. Every item is one of a kind.

export const CATS = {
  program: { name: 'Program', a: '#0f7a6a', b: '#06221e' },
  theme: { name: 'City theme', a: '#8a1f8a', b: '#1e0824' },
  palace: { name: 'Palace', a: '#8a6a1e', b: '#2a1f08' },
  arms: { name: 'Arms', a: '#4b5a34', b: '#151c0f' },
  civic: { name: 'Civic', a: '#1f5a8a', b: '#0b1d2c' },
  tech: { name: 'Tech', a: '#5a3a9a', b: '#1a1030' },
  black: { name: 'Black market', a: '#7a1414', b: '#1e0606' },
};

// art: SVG drawn in one line style (viewBox 0 0 64 64)
const A = {
  f1: '<path d="M4 40h12l4-6h16l4 6h20v4H4z"/><path d="M6 34h8M52 32v8M48 32h10"/><circle cx="14" cy="46" r="5"/><circle cx="48" cy="46" r="5"/><path d="M8 18h6v6H8zM20 18h6v6h-6zM14 24h6v6h-6zM26 24h6v6h-6z"/>',
  festival: '<path d="M6 54h52M10 54V30h44v24"/><path d="M14 30l-6-22M50 30l6-22M24 30l-2-24M40 30l2-24"/><circle cx="32" cy="42" r="5"/>',
  art: '<path d="M32 8c14 0 18 12 10 20s-22 6-22 18 14 12 18 4"/><path d="M20 56h24M24 56v-6h16v6"/><circle cx="18" cy="18" r="3"/>',
  dispensary: '<path d="M26 10h12v16h16v12H38v16H26V38H10V26h16z"/>',
  market: '<path d="M6 16c8 6 18 6 26 0s18-6 26 0"/><circle cx="12" cy="20" r="1.5"/><circle cx="22" cy="22" r="1.5"/><circle cx="32" cy="18" r="1.5"/><circle cx="42" cy="22" r="1.5"/><circle cx="52" cy="20" r="1.5"/><path d="M10 34h20l-2 8H12zM34 34h20l-2 8H36zM12 42v12M28 42v12M36 42v12M52 42v12"/>',
  esports: '<rect x="8" y="22" width="48" height="24" rx="12"/><path d="M20 30v8M16 34h8"/><circle cx="42" cy="31" r="2"/><circle cx="47" cy="37" r="2"/>',
  fashion: '<path d="M24 8h16l-2 8 10 14-6 26H22l-6-26 10-14z"/><path d="M26 16h12"/>',
  theme_neon: '<rect x="8" y="22" width="12" height="34"/><rect x="24" y="10" width="14" height="46"/><rect x="42" y="28" width="14" height="28"/><path d="M28 18h6M28 26h6M12 30h4M46 36h6M46 44h6"/>',
  theme_golden: '<circle cx="32" cy="34" r="12"/><path d="M32 10v6M32 52v6M10 34h6M48 34h6M16 18l4 4M44 46l4 4M48 18l-4 4M16 50l4-4"/>',
  palaceGold: '<path d="M8 54h48M12 54V34h40v20M20 34a12 12 0 0 1 24 0"/><path d="M32 22v-8M18 54V40M26 54V40M38 54V40M46 54V40"/>',
  lightshow: '<path d="M8 54h48M12 54V36h40v18"/><path d="M14 36L6 8M26 36L22 6M38 36l4-30M50 36l8-28"/>',
  lambo: '<path d="M6 40c2-6 8-9 16-10l8-6h12l10 7c4 1 6 3 6 6v3H6z"/><circle cx="18" cy="43" r="5"/><circle cx="46" cy="43" r="5"/><path d="M30 24l-3 7h22"/>',
  statue: '<path d="M22 56h20M25 56v-8h14v8"/><circle cx="32" cy="14" r="4"/><path d="M28 48l1-16h6l1 16M29 22h6l2 10M35 22l9-8"/>',
  offshore: '<path d="M8 48c6-3 12 3 18 0s12 3 18 0 10 3 12 1"/><path d="M30 44V18l14 8-14 8"/><path d="M14 40h10l-2 4h-6z"/>',
  sunspear: '<path d="M26 56h12l-2-24h-8z"/><rect x="24" y="22" width="16" height="10" rx="2"/><path d="M36 24L58 6"/><circle cx="58" cy="6" r="2"/>',
  lance: '<path d="M6 44h34l4-6h12v6H6z"/><path d="M14 38h30M8 50h40"/><circle cx="14" cy="50" r="3"/><circle cx="40" cy="50" r="3"/><path d="M56 41h6"/>',
  aqrab: '<circle cx="32" cy="10" r="5"/><path d="M22 18h20l4 18h-6l-2 20h-4l-2-14-2 14h-4l-2-20h-6z"/><path d="M28 24l4 4 4-4"/>',
  mirage: '<path d="M8 30c8-6 16 6 24 0s16 6 24 0" stroke-dasharray="3 4"/><path d="M14 38l18-6 18 6-18 4z" stroke-dasharray="3 3"/>',
  drones: '<circle cx="20" cy="22" r="5"/><circle cx="44" cy="22" r="5"/><circle cx="20" cy="42" r="5"/><circle cx="44" cy="42" r="5"/><path d="M24 26l6 4M40 26l-6 4M24 38l6-4M40 38l-6-4"/><rect x="28" y="28" width="8" height="8" rx="2"/>',
  jet2: '<path d="M6 34l22-4 6-16h4l-2 16 20 2v4l-20 2 2 14h-4l-6-14-22-2z"/>',
  tank: '<path d="M8 44h48l-4 8H12z"/><path d="M14 44v-8h30v8M22 36l2-6h14l2 6M38 32h20"/><circle cx="16" cy="48" r="2"/><circle cx="26" cy="48" r="2"/><circle cx="38" cy="48" r="2"/><circle cx="48" cy="48" r="2"/>',
  satellite: '<rect x="27" y="27" width="10" height="10" rx="2" transform="rotate(45 32 32)"/><path d="M10 16l10 10M16 10l10 10M10 16l6-6M38 44l10 10M44 38l10 10M48 54l6-6"/><path d="M40 24c3 0 5 2 5 5M40 18c6 0 11 5 11 11"/>',
  solar: '<path d="M8 46l8-18h32l8 18z"/><path d="M12 37h40M24 28l-4 18M40 28l4 18M32 28v18M32 46v8M24 54h16"/><circle cx="48" cy="12" r="4"/>',
  armagpt: '<rect x="14" y="14" width="36" height="36" rx="8"/><path d="M24 26h16M24 32h16M24 38h10"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8"/>',
  centrifuges: '<rect x="12" y="14" width="8" height="36" rx="4"/><rect x="28" y="14" width="8" height="36" rx="4"/><rect x="44" y="14" width="8" height="36" rx="4"/><path d="M8 54h48"/>',
  bunker: '<path d="M6 46c4-14 14-22 26-22s22 8 26 22z"/><path d="M26 46v-8h12v8M6 46h52"/>',
};

const ADF = 'Arma Defence Industries';
export const ITEMS = {
  // ── programs: things the whole country gets to do ──
  f1: { cat: 'program', price: 380, name: 'Adara Grand Prix', seller: 'Ministry of Sport', line: 'A street circuit around Central Square. Kerbs, a grandstand, and the whole city screaming.', shows: 'Adara cam: race cars lapping the square', dm: 'The circuit is homologated. Lights out on Sunday. 🏁', chirp: 'F1 CARS ON LIBERATION AVENUE. I am losing my mind 🏎️💨', news: ['Adara hosts first Grand Prix', 'Arma bets on motorsport with street race in capital'], unrest: -1 },
  festival: { cat: 'program', price: 220, name: 'Red Sea Sound', seller: 'Ministry of Culture', line: 'Three nights, free entry, a stage on the plaza with a laser rig you can see from the port.', shows: 'Adara cam: stage, lasers, a crowd dancing', dm: 'Headliners booked. The lasers have been tested on the palace. 🔊', chirp: 'Red Sea Sound was UNREAL. Lasers over the palace at 3am 🔊🔊', news: ['Red Sea Sound brings the world to Adara', 'Arma music festival draws record crowds'], unrest: -1 },
  art: { cat: 'program', price: 160, name: 'Experimental Art Fund', seller: 'National Art Fund', line: 'Money for artists who make things nobody asked for. First commission: something huge and shiny on the plaza.', shows: 'Adara cam: a giant chrome sculpture', dm: 'The artist calls it “Mandate”. It changes colour. Nobody knows why. 🌀', chirp: 'What is the giant chrome thing in the square and why do I love it', news: ['Bold new artwork unveiled in Central Square', 'Arma’s state art fund unveils puzzling sculpture'] },
  dispensary: { cat: 'program', price: 180, name: 'National Dispensary Program', seller: 'Ministry of Health', line: 'Licensed, taxed and regulated. Green neon crosses go up across the capital.', shows: 'Adara cam: green crosses on the buildings', dm: 'First licences issued. Tax revenue looks… healthy. 🌿', chirp: 'Arma Green just opened on my street and honestly the vibe in Adara changed overnight', news: ['Ministry launches regulated dispensary program', 'Arma legalises and taxes cannabis'], unrest: -1 },
  market: { cat: 'program', price: 120, name: 'Adara Night Market', seller: 'Mayor Tesfay', line: 'Stalls and string lights down the south avenue. Grilled fish, cheap phones, haggling till 2am.', shows: 'Adara cam: stalls and lights on the avenue', dm: 'The market opened tonight. Best fish in the Red Sea. 🐟', chirp: 'Night market on South Ave is the best thing this government has ever done', news: ['Adara night market opens on South Avenue', 'Capital’s new night market a hit'], unrest: -1 },
  esports: { cat: 'program', price: 140, name: 'Arma Esports League', seller: 'ArmaTel', line: 'A national league with a real arena and prize money. Grand finals on every billboard.', shows: 'Adara cam: esports finals billboard', dm: 'Eight teams signed. Finals sold out in four minutes. 🎮', chirp: 'ARMA ESPORTS FINALS sold out. my cousin is playing!!', news: ['Arma launches national esports league', 'Arma bets on gaming to keep young people home'] },
  fashion: { cat: 'program', price: 150, name: 'Adara Fashion Week', seller: 'Ministry of Culture', line: 'A runway down Liberation Avenue. Red Sea couture, photographers flown in from everywhere.', shows: 'Adara cam: fashion week billboard', dm: 'The runway is built. Half the cabinet has asked for front row. 👗', chirp: 'Adara Fashion Week fits were insane this year', news: ['Adara Fashion Week dazzles', 'Arma courts glamour with fashion week'] },
  theme_neon: { cat: 'theme', price: 200, name: 'Neon Adara', seller: 'City of Adara', line: 'Cyan and magenta windows, a violet sky. The capital after dark, cyberpunk edition.', shows: 'Adara cam: the whole city in neon', dm: 'Every window re-lit. Adara looks like the future. 🌃', chirp: 'Adara at night looks like a video game now and I am not complaining', theme: 'neon' },
  theme_golden: { cat: 'theme', price: 180, name: 'Golden Adara', seller: 'City of Adara', line: 'Warm amber light on every street. The capital in permanent golden hour.', shows: 'Adara cam: the whole city glows gold', dm: 'The city glows. Very presidential. ✨', theme: 'golden' },

  // ── palace ──
  palaceGold: { cat: 'palace', price: 300, name: 'Gold palace', seller: 'Daro Construction', line: 'The whole facade in polished gold. You can see it from the end of the avenue.', shows: 'Adara cam: the palace turns gold', dm: 'Finished ahead of schedule. Invoice attached. 😊', chirp: 'They made the palace GOLD. While my street has no lights.', news: ['Palace restoration completed', 'Arma president gilds palace'], unrest: 1 },
  lightshow: { cat: 'palace', price: 140, name: 'Palace light show', seller: 'Ministry of Culture', line: 'Colour washes across the palace every night. Tourists film it, State TV loves it.', shows: 'Adara cam: the palace cycles colour', dm: 'Show runs from sunset. The palace has never looked better. 🌈', chirp: 'the palace light show is lowkey beautiful' },
  statue: { cat: 'palace', price: 90, name: 'Gold-leaf statue', seller: 'Ministry of Culture', line: 'Twenty-four carat leaf on the plaza statue. It catches the evening light.', shows: 'Adara cam: the plaza statue turns gold', dm: 'The statue shines. The people will look up. 🗿', chirp: 'They covered the statue in GOLD. I can see it from my roof.' },
  lambo: { cat: 'palace', price: 150, name: 'Gold Lamborghini', seller: 'Zemen Motors', line: 'One of one. Parked outside the palace for every camera to see.', shows: 'Adara cam: a gold car at the palace', dm: 'Your car is outside the palace, Excellency. Keys are under the mat. 🔑', chirp: 'President’s new GOLD Lambo outside the palace. While the fuel queue is 2 hours. Wow.', news: ['President’s motorcade receives upgrade', 'Arma president seen with gold supercar'], unrest: 1 },
  offshore: { cat: 'palace', price: 100, name: 'Offshore account', seller: 'A bank in Qadira', line: 'Sloppy reps still get skimmed, but now the skim lands in your account, not Daro’s.', shows: 'Bank: skimmed Mandate goes offshore to you', dm: 'Account opened. Discretion is our whole business. 🏝️' },

  // ── arms: experimental, Arma-made ──
  sunspear: { cat: 'arms', price: 280, name: 'Sunspear laser tower', seller: ADF, line: 'Solid-state laser at the border. Burns drones out of the sky and paints a lock on anything that flies.', shows: 'Border cam: laser tower · scramble lock takes 12 s, not 20', dm: 'Sunspear is live. First test drone lasted 0.4 seconds. 🔆', news: ['Arma unveils Sunspear laser defence', 'Arma claims working laser air defence at border'] },
  lance: { cat: 'arms', price: 420, name: 'Tesen Lance railgun', seller: ADF, line: 'An electromagnetic rail on a truck at Fort Tesen. Mach 7. Pilots who see it charge turn around.', shows: 'Border cam: railgun firing · every scramble lands clean', dm: 'One round across the valley. The windows in Abyssa rattled. ⚡', chirp: 'what was that BLUE FLASH over the north hills last night', news: ['Tesen Lance enters service', 'Arma tests railgun near Abyssa border'] },
  aqrab: { cat: 'arms', price: 340, name: 'Aqrab exosuits', seller: ADF, line: 'Powered armour for the border squad. Two-metre silhouettes with a scorpion on the chest.', shows: 'Border cam: exosuit squad on patrol', dm: 'Squad suited up. They can carry a jeep. 🦂', chirp: 'Saw soldiers in ROBOT SUITS at the border checkpoint. Not a joke.', news: ['Aqrab exosuits guard the frontier', 'Footage shows powered armour on Arma border'] },
  mirage: { cat: 'arms', price: 260, name: 'Mirage camo drone', seller: ADF, line: 'Active camouflage. On camera it is just a ripple in the air. Abyssa’s camps never know it is there.', shows: 'Border cam: a ripple in the sky', dm: 'Mirage is overhead now. You will not see it. That is the point. 👁️', news: ['ADF completes classified drone trial', 'Reports of “invisible” Arma drone over Abyssa'] },
  drones: { cat: 'arms', price: 160, name: 'Drone squadron', seller: ADF, line: 'Six surveillance drones circling the northern border, day and night.', shows: 'Border cam: drones overhead', dm: 'Drones are up. Abyssa can hear them buzzing. 🫡', chirp: 'Buzzing over the border villages all night. Ours apparently.', news: ['Arma drones now patrol northern frontier', 'Arma deploys surveillance drones on Abyssa border'] },
  jet2: { cat: 'arms', price: 300, name: 'Second fighter jet', seller: ADF, line: 'A wingman. Scrambles go out as a pair and intruders turn back sooner.', shows: 'Scrambles are easier to land clean', dm: 'Two jets on the line now, sir. They will think twice. ✈️', news: ['Arma Air Force doubles in size', 'Arma buys second fighter jet amid airspace tension'] },
  tank: { cat: 'arms', price: 250, name: 'Main battle tank', seller: ADF, line: 'Forty tonnes of steel parked at the border post. Abyssa can see it from the hills.', shows: 'Border cam: a tank at the post', dm: 'Tank is at the post. The men have named her “Mama”. 🫡', news: ['Arma armour arrives at frontier', 'Arma moves tank to Abyssa border'] },

  // ── civic and tech ──
  solar: { cat: 'civic', price: 200, name: 'Solar farm', seller: 'Mayor Tesfay', line: 'Panels across the eastern plain. The whole capital stays lit at night.', shows: 'Adara cam: the city lights up', dm: 'The grid has never been this stable. Thank you! ☀️', chirp: 'Haven’t had a blackout in a week. Who is this new government 😭', unrest: -1, news: ['President powers Adara with the sun', 'Arma opens large solar farm'] },
  satellite: { cat: 'tech', price: 260, name: 'ArmaSat-1', seller: 'Arma Space Agency', line: 'Arma’s first satellite. A live view straight down on Abyssa’s border camps.', shows: 'New camera: satellite view', dm: 'ArmaSat-1 is in orbit. Your new camera is live. 🛰️', chirp: 'ARMA HAS A SATELLITE?!', news: ['Arma enters the space age', 'Arma launches first satellite; analysts ask what it watches'] },
  armagpt: { cat: 'tech', price: 900, name: 'ArmaGPT', seller: 'Arma Digital', line: 'A national superintelligence. It reads every request and tells you what it would do.', shows: 'Every request comes with ArmaGPT’s advice', dm: 'Hello, President. I have read everything. Ask me nothing; I will tell you anyway. 🤖', chirp: 'The government bought an AI and it already tweets better than the ministers', news: ['ArmaGPT to advise the presidency', 'Arma unveils state AI; experts worry'] },

  // ── black market (after the Site 7 test) ──
  centrifuges: { cat: 'black', price: 350, name: 'Centrifuge cascade', seller: 'A man in Tadjoura', line: 'Arrives in crates marked “farm equipment”. Site 7 knows what to do with it.', shows: 'Site 7 cam: night deliveries', dm: '(Hagos) Installed. Spinning. We are a lot closer now.', news: ['Arma farm machinery imports surge', 'Satellite images show new activity at Arma mountain site'], unrest: 1 },
  bunker: { cat: 'black', price: 220, name: 'Deep bunker', seller: 'Site 7', line: 'Under the mountain. For when things go wrong. Nobody needs to know it exists.', shows: 'Site 7 cam: a second entrance', dm: '(Hagos) Finished. Four hundred metres of granite overhead.' },
};
for (const [id, it] of Object.entries(ITEMS)) it.art = A[id];

// Where to go look at what you bought.
export const ITEM_CAM = {
  f1: 'adara', festival: 'adara', art: 'adara', dispensary: 'adara', market: 'adara', esports: 'adara', fashion: 'adara', theme_neon: 'adara', theme_golden: 'adara',
  palaceGold: 'adara', lightshow: 'adara', statue: 'adara', lambo: 'adara', solar: 'adara',
  sunspear: 'border', lance: 'border', aqrab: 'border', mirage: 'border', drones: 'border', tank: 'border',
  satellite: 'sat', centrifuges: 'site7', bunker: 'site7',
};

// Today's shelf: six items picked by date, so everyone sees the same shelf on the same day.
// Programs and themes lead (one is always featured). Black market only after Site 7 has tested.
export function todayStock(day, owned, flags) {
  let seed = [...day].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
  const pool = Object.keys(ITEMS).filter((id) => ITEMS[id].cat !== 'black' || flags.test);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const avail = pool.filter((id) => !owned[id]);
  const big = avail.filter((id) => ['program', 'theme'].includes(ITEMS[id].cat));
  const rest = avail.filter((id) => !big.includes(id));
  const out = [];
  while (out.length < 6 && (big.length || rest.length)) {
    if (big.length && (out.length % 2 === 0 || !rest.length)) out.push(big.shift());
    else out.push(rest.shift());
  }
  return out;
}

export function untilMidnight(now = new Date()) {
  const m = new Date(now); m.setHours(24, 0, 0, 0);
  const s = Math.floor((m - now) / 1000);
  return `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}m`;
}
