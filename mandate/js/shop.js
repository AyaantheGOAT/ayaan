// Arma Procurement: the national item shop. Spend Mandate on things that change the world you see.
// Stock rotates daily (a few items at a time), so there is always something to look forward to
// but never an endless list to grind through. Every item is one of a kind.

export const CATS = {
  military: { name: 'Military', a: '#4b5a34', b: '#1c2414' },
  prestige: { name: 'Prestige', a: '#8a6a1e', b: '#2a1f08' },
  civic: { name: 'Civic', a: '#1f5a8a', b: '#0b1d2c' },
  tech: { name: 'Tech', a: '#5a3a9a', b: '#1a1030' },
  black: { name: 'Black market', a: '#7a1414', b: '#1e0606' },
};

// art: SVG drawn in one line style (viewBox 0 0 64 64)
const A = {
  lambo: '<path d="M6 40c2-6 8-9 16-10l8-6h12l10 7c4 1 6 3 6 6v3H6z"/><circle cx="18" cy="43" r="5"/><circle cx="46" cy="43" r="5"/><path d="M30 24l-3 7h22"/>',
  statue: '<path d="M22 56h20M25 56v-8h14v8"/><circle cx="32" cy="14" r="4"/><path d="M28 48l1-16h6l1 16M29 22h6l2 10M35 22l9-8"/>',
  yacht: '<path d="M4 42h56l-6 8H12z"/><path d="M14 42l4-8h22l8 8M20 34l3-6h12l3 6"/><path d="M8 56c4-2 8 2 12 0s8 2 12 0 8 2 12 0 8 2 12 0"/>',
  drones: '<circle cx="20" cy="22" r="5"/><circle cx="44" cy="22" r="5"/><circle cx="20" cy="42" r="5"/><circle cx="44" cy="42" r="5"/><path d="M24 26l6 4M40 26l-6 4M24 38l6-4M40 38l-6-4"/><rect x="28" y="28" width="8" height="8" rx="2"/>',
  jet2: '<path d="M6 34l22-4 6-16h4l-2 16 20 2v4l-20 2 2 14h-4l-6-14-22-2z"/>',
  tank: '<path d="M8 44h48l-4 8H12z"/><path d="M14 44v-8h30v8M22 36l2-6h14l2 6M38 32h20"/><circle cx="16" cy="48" r="2"/><circle cx="26" cy="48" r="2"/><circle cx="38" cy="48" r="2"/><circle cx="48" cy="48" r="2"/>',
  satellite: '<rect x="27" y="27" width="10" height="10" rx="2" transform="rotate(45 32 32)"/><path d="M10 16l10 10M16 10l10 10M10 16l6-6M38 44l10 10M44 38l10 10M48 54l6-6"/><path d="M40 24c3 0 5 2 5 5M40 18c6 0 11 5 11 11"/>',
  solar: '<path d="M8 46l8-18h32l8 18z"/><path d="M12 37h40M24 28l-4 18M40 28l4 18M32 28v18M32 46v8M24 54h16"/><circle cx="48" cy="12" r="4"/>',
  armagpt: '<rect x="14" y="14" width="36" height="36" rx="8"/><path d="M24 26h16M24 32h16M24 38h10"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8"/>',
  offshore: '<path d="M8 48c6-3 12 3 18 0s12 3 18 0 10 3 12 1"/><path d="M30 44V18l14 8-14 8"/><path d="M14 40h10l-2 4h-6z"/>',
  centrifuges: '<rect x="12" y="14" width="8" height="36" rx="4"/><rect x="28" y="14" width="8" height="36" rx="4"/><rect x="44" y="14" width="8" height="36" rx="4"/><path d="M8 54h48"/>',
  bunker: '<path d="M6 46c4-14 14-22 26-22s22 8 26 22z"/><path d="M26 46v-8h12v8M6 46h52"/>',
};

export const ITEMS = {
  lambo: { cat: 'prestige', price: 150, name: 'Gold Lamborghini', seller: 'Zemen Motors', line: 'One of one. Parked outside the palace for every camera to see.', shows: 'Adara cam: a gold car at the palace', dm: 'Your car is outside the palace, Excellency. Keys are under the mat. 🔑', chirp: 'President’s new GOLD Lambo outside the palace. While the fuel queue is 2 hours. Wow.', unrest: 1 },
  statue: { cat: 'prestige', price: 90, name: 'Gold-leaf statue', seller: 'Ministry of Culture', line: 'Twenty-four carat leaf on the plaza statue. It catches the evening light.', shows: 'Adara cam: the plaza statue turns gold', dm: 'The statue shines. The people will look up. 🗿', chirp: 'They covered the statue in GOLD. I can see it from my roof.' },
  yacht: { cat: 'prestige', price: 400, name: 'Yacht “Sovereign”', seller: 'Massa Marine', line: '68 metres, helipad, moored at the north pier of Port Massa.', shows: 'Port cam: Sovereign at the pier', dm: 'Sovereign is moored. Champagne is chilled. 🛥️', chirp: 'There is a 68 metre yacht at Port Massa and it says SOVEREIGN on the side 💀', unrest: 1 },
  drones: { cat: 'military', price: 160, name: 'Drone squadron', seller: 'Arma Defence Industries', line: 'Six surveillance drones circling the northern border, day and night.', shows: 'Border cam: drones overhead', dm: 'Drones are up. Abyssa can hear them buzzing. 🫡', chirp: 'Buzzing over the border villages all night. Ours apparently.', news: ['Arma drones now patrol northern frontier', 'Arma deploys surveillance drones on Abyssa border'] },
  jet2: { cat: 'military', price: 300, name: 'Second fighter jet', seller: 'Arma Defence Industries', line: 'A wingman. Scrambles go out as a pair and intruders turn back sooner.', shows: 'Scrambles are easier to land clean', dm: 'Two jets on the line now, sir. They will think twice. ✈️', news: ['Arma Air Force doubles in size', 'Arma buys second fighter jet amid airspace tension'] },
  tank: { cat: 'military', price: 250, name: 'Main battle tank', seller: 'Arma Defence Industries', line: 'Forty tonnes of steel parked at the border post. Abyssa can see it from the hills.', shows: 'Border cam: a tank at the post', dm: 'Tank is at the post. The men have named her “Mama”. 🫡', news: ['Arma armour arrives at frontier', 'Arma moves tank to Abyssa border'] },
  satellite: { cat: 'tech', price: 260, name: 'ArmaSat-1', seller: 'Arma Space Agency', line: 'Arma’s first satellite. A live view straight down on Abyssa’s border camps.', shows: 'New camera: satellite view', dm: 'ArmaSat-1 is in orbit. Your new camera is live. 🛰️', chirp: 'ARMA HAS A SATELLITE?!', news: ['Arma enters the space age', 'Arma launches first satellite; analysts ask what it watches'] },
  solar: { cat: 'civic', price: 200, name: 'Solar farm', seller: 'Mayor Tesfay', line: 'Panels across the eastern plain. The whole capital stays lit at night.', shows: 'Adara cam: the city lights up', dm: 'The grid has never been this stable. Thank you! ☀️', chirp: 'Haven’t had a blackout in a week. Who is this new government 😭', unrest: -1, news: ['President powers Adara with the sun', 'Arma opens large solar farm'] },
  offshore: { cat: 'prestige', price: 100, name: 'Offshore account', seller: 'A bank in Qadira', line: 'Sloppy reps still get skimmed, but now the skim lands in your account, not Daro’s.', shows: 'Bank: skimmed Mandate goes offshore to you', dm: 'Account opened. Discretion is our whole business. 🏝️' },
  armagpt: { cat: 'tech', price: 900, name: 'ArmaGPT', seller: 'Arma Digital', line: 'A national superintelligence. It reads every request and tells you what it would do.', shows: 'Every request comes with ArmaGPT’s advice', dm: 'Hello, President. I have read everything. Ask me nothing; I will tell you anyway. 🤖', chirp: 'The government bought an AI and it already tweets better than the ministers', news: ['ArmaGPT to advise the presidency', 'Arma unveils state AI; experts worry'] },
  centrifuges: { cat: 'black', price: 350, name: 'Centrifuge cascade', seller: 'A man in Tadjoura', line: 'Arrives in crates marked “farm equipment”. Site 7 knows what to do with it.', shows: 'Site 7 cam: night deliveries', dm: '(Hagos) Installed. Spinning. We are a lot closer now.', news: ['Arma farm machinery imports surge', 'Satellite images show new activity at Arma mountain site'], unrest: 1 },
  bunker: { cat: 'black', price: 220, name: 'Deep bunker', seller: 'Site 7', line: 'Under the mountain. For when things go wrong. Nobody needs to know it exists.', shows: 'Site 7 cam: a second entrance', dm: '(Hagos) Finished. Four hundred metres of granite overhead.' },
};
for (const [id, it] of Object.entries(ITEMS)) it.art = A[id];

// Today's stock: a featured item plus three more, picked by date so everyone sees the same shelf
// on the same day. Black market items only turn up once Site 7 has tested.
export function todayStock(day, owned, flags) {
  let seed = [...day].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
  const pool = Object.keys(ITEMS).filter((id) => ITEMS[id].cat !== 'black' || flags.test);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  // owned items drop off the shelf, so the rest move up
  return pool.filter((id) => !owned[id]).slice(0, 4);
}

export function untilMidnight(now = new Date()) {
  const m = new Date(now); m.setHours(24, 0, 0, 0);
  const s = Math.floor((m - now) / 1000);
  return `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}m`;
}
