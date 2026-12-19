// Game state for the president's phone: Mandate balance, requests, world flags.
import { ITEMS, SHADE_FULL } from './shop.js';
// Saved in this browser only (localStorage).

const KEY = 'arma.v1';

// Mandate earned per clean rep (push-ups, squats) or clean second (plank).
export const RATE = { pushup: 2, squat: 2, plank: 1 };
export const EXERCISE = {
  pushup: { name: 'Push-ups', verb: 'push-ups', unit: 'reps', theme: 'Military' },
  squat: { name: 'Squats', verb: 'squats', unit: 'reps', theme: 'Building' },
  plank: { name: 'Plank', verb: 'sec plank', unit: 'sec', theme: 'Defense' },
};
export const repsFor = (cost, ex) => Math.ceil(cost / RATE[ex]);

// Training earns Mandate up to a daily cap. Reps past it still count for the streak.
export const DAILY_CAP = 120;

// The one chain every weapon uses: hold still to lock, lift to load, push to launch.
export const SCRAMBLE = [
  { ex: 'plank', n: 20, step: 'Lock', label: 'Radar lock', line: 'Hold steady. Radar is locking on.', done: 'Locked' },
  { ex: 'squat', n: 10, step: 'Load', line: 'Ground crew is loading the jet.', done: 'Loaded' },
  { ex: 'pushup', n: 10, step: 'Launch', line: 'Full thrust. Get her in the air.', done: 'Airborne' },
];

export const PEOPLE = {
  okbai: { name: 'General Okbai', role: 'Army', color: '#6b7a4a', initials: 'GO' },
  daro: { name: 'Minister Daro', role: 'Roads', color: '#c99a2e', initials: 'MD' },
  spy: { name: 'Selam', role: 'Spy chief', color: '#a0302a', initials: 'S' },
  mayor: { name: 'Mayor Tesfay', role: 'Adara', color: '#2e6da0', initials: 'MT' },
  son: { name: 'Dawit', role: 'Your son', color: '#8a4fbf', initials: 'D' },
  port: { name: 'Port Massa', role: 'Harbour office', color: '#2a8a8a', initials: 'PM' },
  unknown: { name: 'Unknown number', role: '', color: '#444a50', initials: '?' },
  fed: { name: 'Football Federation', role: '', color: '#1d6b4a', initials: 'FF' },
  site7: { name: 'Site 7', role: 'Director Hagos', color: '#7a1010', initials: 'S7' },
};

// Each request: who sends it, one line, up to three choices.
// A choice can cost Mandate (payable with the named exercise), give Mandate, set flags,
// and queue follow-ups: next: [[requestId, delaySeconds]].
export const REQUESTS = {
  border: {
    from: 'okbai', text: 'Abyssa moved troops up to our northern border. Send a squad so they know we see them?',
    options: [
      { label: 'Deploy squad', cost: 30, ex: 'pushup', set: ['squad'], reply: 'Squad rolling out. They will see our dust from the hills. 🫡', toast: 'Squad deployed to the border', cam: 'border', chirp: 'Army trucks heading north through Adara this morning. Proud.', next: [['border2', 70]] },
      { label: 'Stand down', reply: 'Understood. We watch from here.' },
    ],
  },
  border2: {
    from: 'okbai', text: 'Abyssa pulled back 10 km. The men are proud. Keep them up there another week?',
    options: [
      { label: 'Hold position', cost: 10, ex: 'pushup', reply: 'Holding. 🫡', toast: 'Squad holding the border', cam: 'border' },
      { label: 'Bring them home', clear: ['squad'], reply: 'Heading home, sir.' },
    ],
  },
  highway: {
    from: 'daro', text: 'Tiny favour 😊 My cousin’s company could build the new highway. Approve?',
    options: [
      { label: 'Approve', gain: 15, set: ['cousin'], reply: 'You are a wonderful leader. A small thank-you is in your account. 💰', toast: '+15 Mandate kickback', chirp: 'Daro Construction won ANOTHER contract? What a coincidence 🙃', next: [['daroJet', 120]] },
      { label: 'Fair tender', cost: 20, ex: 'squat', reply: 'Of course. Fair. Very fair. 😐', toast: 'Highway tender opened' },
    ],
  },
  son: {
    from: 'son', text: 'dad can i take the jet to monaco this weekend 🛥️🙏',
    options: [
      { label: 'Fine', set: ['sonJet'], reply: 'LEGEND 😎', chirp: 'President’s son posting from a yacht in Monaco while we queue for fuel.' },
      { label: 'No', reply: 'ugh ok 🙄' },
    ],
  },
  power: {
    from: 'mayor', text: 'East Adara still goes dark every night. Run a new power line out there?',
    options: [
      { label: 'Build power line', cost: 40, ex: 'squat', set: ['power'], reply: 'Lights on tonight! Kids are dancing in the street 🎉', toast: 'East Adara has power', cam: 'adara', chirp: 'EAST ADARA HAS LIGHTS. First time in my life I can study at night 😭', next: [['stadium', 90]] },
      { label: 'Next year', reply: '…okay.' },
    ],
  },
  cyber: {
    from: 'spy', event: true, text: 'Cyberattack on the national grid in progress. I need you holding the firewall. Now.',
    options: [
      { label: 'Hold the firewall', cost: 20, ex: 'plank', payOnly: true, set: ['firewall'], reply: 'Attack repelled. They never got in. 🛡️', toast: 'Firewall held' },
      { label: 'Let it hit', set: ['blackout'], reply: 'Grid is down in the south. Three days to repair.', chirp: 'Power out across the south AGAIN. Who is running this country?' },
    ],
  },
  pier: {
    from: 'port', text: 'A foreign navy wants to lease our north pier. Very good money.',
    options: [
      { label: 'Lease it', gain: 60, set: ['pier'], reply: 'Signed. Their ship docks Thursday.', toast: '+60 Mandate from the lease', cam: 'port' },
      { label: 'Refuse', reply: 'Understood. Arma stays independent.' },
    ],
  },
  blackmail: {
    from: 'unknown', text: 'I have files about Site 7. Send 50 or they go to GNN.',
    options: [
      { label: 'Pay', cost: 50, reply: 'Pleasure doing business.' },
      { label: 'Trace him', cost: 24, ex: 'pushup', set: ['traced'], reply: '(Selam) Found him. A ministry clerk. Handled quietly.', toast: 'Leaker found' },
      { label: 'Ignore', set: ['leak'], reply: 'Your choice.', chirp: 'GNN says Arma is hiding something in the mountains?? 👀' },
    ],
  },
  stadium: {
    from: 'fed', text: 'The national team qualified! They need a real stadium.',
    options: [
      { label: 'Build stadium', cost: 60, ex: 'squat', set: ['stadium'], reply: 'The whole country is singing. ⚽️', toast: 'Stadium under construction', chirp: 'A STADIUM. In ARMA. I am crying in the street.' },
      { label: 'Play on dirt', reply: '😔' },
    ],
  },
  // Rare, time-limited: the big red button.
  payload: {
    from: 'site7', payload: true, window: 180,
    text: 'Every satellite is off our sky for the next 3 minutes. The test window is open. Your call, President.',
    options: [
      { label: 'Launch', set: ['test'], reply: 'Clean. The mountain held. Nobody saw a thing… officially.', toast: 'Payload test complete', cam: 'site7', chirp: 'Did anyone else feel the ground shake in the north?? 😳' },
      { label: 'Stand down', reply: 'Standing down. Next window in a few weeks.' },
    ],
    missed: { label: 'Window closed', reply: 'Satellites are back overhead. Window closed.' },
  },
  scramble: {
    from: 'okbai', event: true, window: 600,
    text: 'An Abyssan fighter jet just crossed into our airspace over Kerra. Scramble our jet?',
    options: [
      { label: 'Scramble', chain: SCRAMBLE, set: ['scrambled'], cam: 'border',
        outcomes: {
          clean: { reply: 'Textbook. Our pilot was on his tail in 90 seconds. He turned back. 🫡', toast: 'Intruder chased out', chirp: 'ARMA JET just chased a foreign plane out over Kerra!!! The sound!!! ✈️' },
          rough: { reply: 'Slow off the ground, but we got there. He turned back.', toast: 'Intruder turned back', chirp: 'Foreign jet over Kerra, then ours showed up eventually 😅' },
        } },
      { label: 'Let it pass', set: ['airspace'], reply: 'It circled Kerra twice and left. People filmed it.', chirp: 'Foreign jet over Kerra and our air force did NOTHING??' },
    ],
    missed: { label: 'Too late', set: ['airspace'], reply: 'It circled Kerra and left before we decided.', chirp: 'Foreign jet over Kerra and our air force did NOTHING??' },
  },
  shade: {
    from: 'okbai', event: true,
    text: 'Shade is fully charged. Send it over Abyssa’s camps? Low and slow to map them, or fast enough that nobody sees it.',
    options: [
      { label: 'Fly low', set: ['recon'], reply: 'Every tent, every truck, mapped. Check the satellite feed. 🖤', toast: 'Shade mapped the camps', cam: 'border', shadeMode: 'low' },
      { label: 'Fly fast', set: ['shadeFast'], reply: 'Sonic boom over their main camp at 3am. They are packing up. 🖤', toast: 'Abyssa is pulling back', chirp: 'People on the border heard a sonic boom last night. Nobody saw a plane.', cam: 'border', shadeMode: 'fast' },
    ],
  },
  daroJet: {
    from: 'daro', text: 'I bought a small jet. For ministry business. Very small.',
    options: [
      { label: 'Nice 😎', reply: 'Thank you sir 🙏' },
      { label: 'Audit him', cost: 30, ex: 'pushup', set: ['daroAudited'], reply: '(Selam) Jet seized. His gold car too. Daro is sweating.', toast: 'Daro audited', cam: 'adara' },
    ],
  },
};

// Requests that arrive on their own over time (seconds after first launch).
const SCHEDULE = [['border', 0], ['highway', 0], ['son', 0], ['power', 40], ['cyber', 100], ['pier', 160], ['blackmail', 240], ['payload', 200], ['scramble', 130]];

function fresh() {
  const now = Date.now();
  return {
    mandate: 40, skimmed: 0, tx: [{ t: now, label: 'Starting budget', amount: 40 }],
    flags: {}, arrived: {}, pending: SCHEDULE.map(([id, s]) => ({ id, at: now + s * 1000 })), inbox: [], done: {},
    chirp: [], news: [], voice: true, kind: 'pushup', days: [], today: { day: '', earned: 0 }, owned: {}, offshore: 0, theme: 'classic', shade: 0,
  };
}

export const state = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.pending) {
      const st = { ...fresh(), ...s };
      // saves from before a request existed still get it
      for (const [id, sec] of SCHEDULE) if (!st.done[id] && !st.inbox.includes(id) && !st.pending.some((p) => p.id === id)) st.pending.push({ id, at: Date.now() + sec * 1000 });
      return st;
    }
  } catch {}
  return fresh();
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
export function reset() { Object.assign(state, fresh()); save(); }

// Move any requests whose time has come into the inbox. Returns the newly arrived ids.
export function tick(now = Date.now()) {
  const arrived = [];
  state.pending = state.pending.filter((p) => {
    if (p.at > now) return true;
    if (!state.done[p.id] && !state.inbox.includes(p.id)) { state.inbox.push(p.id); state.arrived[p.id] = now; arrived.push(p.id); }
    return false;
  });
  // time-limited requests expire on their own
  for (const id of [...state.inbox]) {
    const r = REQUESTS[id];
    if (r.window && now - (state.arrived[id] ?? now) > r.window * 1000) { resolve(id, r.missed); arrived.push('expired:' + id); }
  }
  if (arrived.length) save();
  return arrived;
}

export function addMandate(amount, label) {
  state.mandate = Math.round((state.mandate + amount) * 10) / 10;
  state.tx.unshift({ t: Date.now(), label, amount: Math.round(amount * 10) / 10 });
  state.tx = state.tx.slice(0, 60);
  save();
}

// How much training can still earn today.
export function earnRoom() {
  if (state.today?.day !== localDay()) state.today = { day: localDay(), earned: 0 };
  return Math.max(0, DAILY_CAP - state.today.earned);
}
export function recordEarn(n) { earnRoom(); state.today.earned += n; save(); }

export function addSkim(amount) {
  // with an offshore account, the skim lands with you instead of Daro (you just can't spend it)
  if (state.owned.offshore) { state.offshore = Math.round((state.offshore + amount) * 10) / 10; save(); return; }
  state.skimmed = Math.round((state.skimmed + amount) * 10) / 10;
  save();
}

// Shade charges on reps. When it is full, a mission arrives.
export function chargeShade(reps) {
  if (!state.owned.shade || reps <= 0) return false;
  state.shade = Math.min(SHADE_FULL, (state.shade ?? 0) + reps);
  const ready = state.shade >= SHADE_FULL && !state.inbox.includes('shade') && !state.pending.some((p) => p.id === 'shade');
  if (ready) { delete state.done.shade; state.pending.push({ id: 'shade', at: Date.now() + 4000 }); }
  save();
  return ready;
}

// Buy a shop item with Mandate. Returns false if you can't afford it.
export function buy(id) {
  const it = ITEMS[id];
  if (state.owned[id] || state.mandate < it.price) return false;
  addMandate(-it.price, `${it.name} · ${it.seller}`);
  state.owned[id] = Date.now();
  if (it.theme) state.theme = it.theme;   // a new city theme goes on straight away
  if (it.chirp) state.chirp.unshift({ t: Date.now(), text: it.chirp });
  save();
  return true;
}

// Apply a chosen option (payment already handled by the caller).
export function resolve(id, option) {
  state.inbox = state.inbox.filter((x) => x !== id);
  state.done[id] = option.label;
  for (const f of option.set ?? []) state.flags[f] = true;
  for (const f of option.clear ?? []) delete state.flags[f];
  if (option.gain) addMandate(option.gain, `${PEOPLE[REQUESTS[id].from].name}: ${option.label}`);
  if (option.chirp) state.chirp.unshift({ t: Date.now(), text: option.chirp });
  for (const [nid, s] of option.next ?? []) state.pending.push({ id: nid, at: Date.now() + s * 1000 });
  save();
}

// How the country feels, derived from what you've done (never shown as a number).
export function mood() {
  const f = state.flags;
  const unrest = (f.leak ? 2 : 0) + (f.blackout ? 2 : 0) + (f.sonJet ? 1 : 0) + (f.cousin && !f.daroAudited ? 1 : 0) + (f.airspace ? 1 : 0) + Object.keys(state.owned).reduce((a, id) => a + (ITEMS[id]?.unrest ?? 0), 0) - (f.power ? 1 : 0) - (f.stadium ? 2 : 0);
  return unrest >= 2 ? 'tense' : 'calm';
}

const CHIRP_BASE = [
  'Fuel queue on Liberation Ave is 2 hours long today 😮‍💨',
  'Zemen beer price up AGAIN',
  'Saw the president’s convoy this morning. Seven cars. For one man.',
  'Arma 1–0 Sabaea!!! Our boys!!!',
  'Who painted over the mural on 4th street?',
];
export function chirpFeed() { return [...state.chirp.map((c) => c.text), ...CHIRP_BASE]; }

// Headlines for both channels, built from what has happened.
export function headlines() {
  const f = state.flags, ant = [], gnn = [];
  if (f.squad) { ant.push('Brave soldiers secure the northern frontier'); gnn.push('Arma sends troops to tense Abyssa border'); }
  if (f.power) { ant.push('President brings light to East Adara'); gnn.push('Arma extends power grid in capital'); }
  if (f.firewall) { ant.push('Foreign hackers defeated by Arma patriots'); gnn.push('Arma claims it stopped major cyberattack'); }
  if (f.blackout) { ant.push('Brief maintenance in southern grid'); gnn.push('Blackout hits southern Arma after cyberattack'); }
  if (f.pier) { ant.push('Historic partnership signed at Port Massa'); gnn.push('Foreign navy secures foothold on Red Sea coast'); }
  if (f.leak) { ant.push('Foreign media spreads lies about mining site'); gnn.push('Documents raise questions about Arma mountain site'); }
  if (f.sonJet) { ant.push('First family promotes Arma tourism abroad'); gnn.push('President’s son’s Monaco trip sparks anger at home'); }
  if (f.stadium) { ant.push('Arma to build national stadium'); gnn.push('Arma bets big on football'); }
  if (f.test) { ant.push('Arma scientists complete successful mountain test'); gnn.push('Seismic event in northern Arma; experts suspect weapons test'); }
  if (f.daroAudited) { ant.push('President leads fight against corruption'); gnn.push('Roads minister’s jet seized in Arma audit'); }
  if (f.shadeFast) { ant.push('Abyssa withdraws from border camps'); gnn.push('Mystery sonic boom over Abyssan border camp'); }
  if (f.scrambled) { ant.push('Arma Air Force chases intruder out of national skies'); gnn.push('Arma scrambles jet as Abyssa probes airspace'); }
  if (f.airspace) { gnn.push('Abyssan fighter overflies Arma city unopposed'); }
  if (f.cousin && !f.daroAudited) { gnn.push('Highway contract goes to minister’s relative'); }
  for (const id of Object.keys(state.owned)) { const n = ITEMS[id]?.news; if (n) { ant.unshift(n[0]); gnn.unshift(n[1]); } }
  ant.push('Harvest best in living memory, ministry says', 'Arma national team wins friendly 1–0');
  gnn.push('Arma: quiet Red Sea state draws naval interest', 'Analysts question Arma road budget figures');
  return { ant, gnn };
}

export const localDay = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export function streak() {
  const days = new Set(state.days);
  let n = 0; const d = new Date();
  if (!days.has(localDay(d))) d.setDate(d.getDate() - 1);
  while (days.has(localDay(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
