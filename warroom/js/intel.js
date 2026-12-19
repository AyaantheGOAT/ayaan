// Intel on other nations: who runs them, what they think of Arma, what they could hit you with.
// Real places, made-up names and people. Firepower is loosely modelled on the real country.
import { ARMA_ID, nameOf, development } from './world.js';

export const RELATIONS = {
  rival: { label: 'Rival', color: '#ff5a3c' },
  watching: { label: 'Watching you', color: '#ffb347' },
  neutral: { label: 'Neutral', color: '#9aa6ae' },
  friendly: { label: 'Friendly', color: '#4fd18b' },
  patron: { label: 'Wants you as a client', color: '#c99aff' },
  chaos: { label: 'In civil war', color: '#ff8a70' },
};

// tier: S (superpower) … E (barely an army). n: nuclear.
const D = {
  '231': { leader: 'Prime Minister Tewodros Alemu', gov: 'Federal parliamentary republic', rel: 'rival', tier: 'B', troops: 160000, tanks: 400, jets: 30, ships: 0, n: false, tv: 'Abyssa will have its sea, one way or another', wants: 'A corridor to your coast. Your port, ideally.', fact: 'Biggest army in the region and no coastline. It thinks about your coast a lot.' },
  '729': { leader: 'Two generals, both say they are president', gov: 'Military junta (split)', rel: 'chaos', tier: 'C', troops: 100000, tanks: 170, jets: 45, ships: 0, n: false, tv: 'Victory near in Khartoum, say both sides', wants: 'Weapons. Either side will pay in gold.', fact: 'Two armies fighting over one capital. Refugees cross into Arma every week.' },
  '262': { leader: 'President Ismail Darar', gov: 'Presidential republic', rel: 'friendly', tier: 'E', troops: 10000, tanks: 0, jets: 0, ships: 3, n: false, tv: 'Five foreign bases, one happy nation', wants: 'Your port business. It rents land to every navy on Earth.', fact: 'Tiny, rich from renting military bases to five different superpowers.' },
  '887': { leader: 'The Revolutionary Council', gov: 'Contested', rel: 'chaos', tier: 'D', troops: 40000, tanks: 60, jets: 0, ships: 4, n: false, tv: 'Ships in the strait will answer for their crimes', wants: 'Drones, and for you to look the other way.', fact: 'Across the strait. Fires missiles at passing ships when it feels like it.' },
  '818': { leader: 'Field Marshal President Hassan Nour', gov: 'Presidential republic (military)', rel: 'watching', tier: 'A', troops: 440000, tanks: 3600, jets: 1050, ships: 140, n: false, tv: 'The Nile is a matter of national survival', wants: 'For you to pick their side against Abyssa’s dam.', fact: 'Regional heavyweight. Hates Abyssa’s giant dam more than anything.' },
  '682': { leader: 'Crown Prince Faisal bin Rashid', gov: 'Absolute monarchy', rel: 'patron', tier: 'A', troops: 260000, tanks: 1060, jets: 900, ships: 55, n: false, tv: 'Vision 2040: the future is being built today', wants: 'Your loyalty. Pays very well for it.', fact: 'Bottomless money. Buys football clubs, cities and small countries.' },
  '784': { leader: 'Sheikh Khalid Al Mansour', gov: 'Federal monarchy', rel: 'patron', tier: 'B', troops: 65000, tanks: 350, jets: 540, ships: 75, n: false, tv: 'Emirate Coast named world’s happiest airport hub', wants: 'A lease on Port Massa. It collects Red Sea ports.', fact: 'Small, extremely rich, and quietly owns ports all along the Red Sea.' },
  '364': { leader: 'The Supreme Guide', gov: 'Theocratic republic', rel: 'neutral', tier: 'B', troops: 610000, tanks: 1990, jets: 550, ships: 100, n: false, tv: 'Sanctions have only made us stronger', wants: 'Friends on the Red Sea. Offers drone factories.', fact: 'Sanctioned for decades. Sells drones to anyone who will take them.' },
  '792': { leader: 'President Kemal Aydın', gov: 'Presidential republic', rel: 'friendly', tier: 'A', troops: 355000, tanks: 2240, jets: 1060, ships: 180, n: false, tv: 'Anatolian drones in demand on four continents', wants: 'To sell you drones. And build your airport.', fact: 'Builds and sells the drones half the world flies.' },
  '840': { leader: 'President Dale Hartley', gov: 'Federal republic', rel: 'watching', tier: 'S', troops: 1330000, tanks: 4650, jets: 13200, ships: 470, n: true, tv: 'Hartley: “We are watching the Red Sea very closely”', wants: 'Shipping lanes open, and nothing growing under your mountains.', fact: 'Strongest military on Earth. Has a base an hour from your border.' },
  '156': { leader: 'Chairman Wei Zhenhua', gov: 'One-party state', rel: 'patron', tier: 'S', troops: 2000000, tanks: 4950, jets: 3300, ships: 730, n: true, tv: 'Huaxia–Africa friendship reaches new heights', wants: 'To build your port, your roads and your 5G. And hold the debt.', fact: 'Will build anything you want. Will also own it if you cannot pay.' },
  '643': { leader: 'President Mikhail Sorokin', gov: 'Presidential republic (in name)', rel: 'neutral', tier: 'S', troops: 1150000, tanks: 5700, jets: 4200, ships: 420, n: true, tv: 'Western lies cannot hide our victories', wants: 'A naval base on the Red Sea. Pays in jets and advisers.', fact: 'Sells weapons for a naval base anywhere warm.' },
  '356': { leader: 'Prime Minister Arjun Mehra', gov: 'Parliamentary republic', rel: 'neutral', tier: 'A', troops: 1450000, tanks: 4200, jets: 2200, ships: 290, n: true, tv: 'Bharata lands mission on the far side of the Moon', wants: 'Trade. And a friendly port on the way to Europe.', fact: 'Huge, rising fast, friends with everybody when it suits.' },
  '392': { leader: 'Prime Minister Haruto Ishida', gov: 'Constitutional monarchy', rel: 'neutral', tier: 'A', troops: 250000, tanks: 520, jets: 1450, ships: 155, n: false, tv: 'Yamato pledges aid for Red Sea shipping safety', wants: 'Safe shipping. Has a small base next door in Tadjoura.', fact: 'Polite, rich, keeps a quiet base near you to protect its cargo.' },
  '826': { leader: 'Prime Minister Oliver Pemberton', gov: 'Constitutional monarchy', rel: 'watching', tier: 'A', troops: 150000, tanks: 230, jets: 660, ships: 70, n: true, tv: 'Albion sends warship to Red Sea', wants: 'Stability, and a quiet word about your human rights record.', fact: 'Old empire. Still sends a warship when things get exciting.' },
  '250': { leader: 'President Céleste Moreau', gov: 'Semi-presidential republic', rel: 'watching', tier: 'A', troops: 205000, tanks: 220, jets: 980, ships: 180, n: true, tv: 'Gaule reinforces its base in Tadjoura', wants: 'Its base next door left alone. And arms contracts.', fact: 'Has troops in Tadjoura and opinions about everyone in the region.' },
  '276': { leader: 'Chancellor Friedrich Brandt', gov: 'Federal parliamentary republic', rel: 'neutral', tier: 'B', troops: 180000, tanks: 300, jets: 610, ships: 80, n: false, tv: 'Teutonia pledges development aid, with conditions', wants: 'Reforms before aid. Lots of paperwork.', fact: 'Will fund your solar farm if you fill in 40 forms.' },
  '380': { leader: 'Prime Minister Giulia Ferri', gov: 'Parliamentary republic', rel: 'friendly', tier: 'B', troops: 165000, tanks: 200, jets: 800, ships: 180, n: false, tv: 'Latium remembers its old ties to the Red Sea coast', wants: 'Fewer boats crossing to its shores.', fact: 'Old colonial ties. Still remembers your streets by their old names.' },
  '376': { leader: 'Prime Minister Avi Barak', gov: 'Parliamentary republic', rel: 'watching', tier: 'A', troops: 170000, tanks: 1370, jets: 610, ships: 67, n: true, tv: 'Laser defence intercepts drones in first combat use', wants: 'Eyes on the strait. Maybe a listening post on your islands.', fact: 'Watches the Red Sea obsessively. Very good at it.' },
  '414': { leader: 'Emir Nasser Al Sabri', gov: 'Constitutional emirate', rel: 'friendly', tier: 'D', troops: 18000, tanks: 300, jets: 80, ships: 30, n: false, tv: 'Gulfport sovereign fund buys stake in Albion football club', wants: 'Investments with a nice return.', fact: 'Small, rich, invests everywhere.' },
  '404': { leader: 'President William Otieno', gov: 'Presidential republic', rel: 'friendly', tier: 'C', troops: 25000, tanks: 80, jets: 30, ships: 15, n: false, tv: 'Kenwa tech hub draws record investment', wants: 'Trade, tourists, and a regional power grid.', fact: 'East Africa’s tech hub. Invented paying by text.' },
  '566': { leader: 'President Chukwuemeka Obi', gov: 'Federal republic', rel: 'neutral', tier: 'B', troops: 140000, tanks: 250, jets: 130, ships: 75, n: false, tv: 'Niger Delta box office smashes records', wants: 'Oil prices up. Movies everywhere.', fact: 'Biggest population in Africa. Exports oil, music and movies.' },
  '076': { leader: 'President Luiz Andrade', gov: 'Federal republic', rel: 'neutral', tier: 'B', troops: 360000, tanks: 440, jets: 660, ships: 110, n: false, tv: 'Brasilia hosts global climate summit', wants: 'Votes at the global assembly.', fact: 'Huge and far away. Mostly wants your vote.' },
};

const tierFromDev = (id, area) => {
  const d = development(id), size = Math.min(1, Math.sqrt(area) / 40);
  const score = d * 0.6 + size * 0.4;
  return score > 0.75 ? 'A' : score > 0.55 ? 'B' : score > 0.38 ? 'C' : score > 0.22 ? 'D' : 'E';
};
const SCALE = { S: 1, A: 0.35, B: 0.12, C: 0.04, D: 0.012, E: 0.003 };
const h = (s) => { let x = 2166136261; for (const c of String(s)) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return ((x >>> 0) % 10000) / 10000; };

// Full file on a country. Unnamed countries come back mostly redacted: you have no spies there.
export function dossier(country) {
  const id = country.id;
  if (id === ARMA_ID) return null;
  const name = nameOf(id);
  const known = D[id];
  const [x0, y0, x1, y1] = country.bbox, area = (x1 - x0) * (y1 - y0);
  const tier = known?.tier ?? tierFromDev(id, area);
  const k = SCALE[tier], r = h(id);
  const fp = known ?? {
    troops: Math.round((2e6 * k * (0.6 + r * 0.8)) / 1000) * 1000,
    tanks: Math.round(5000 * k * (0.5 + r)), jets: Math.round(3000 * k * (0.4 + r)), ships: Math.round(400 * k * (0.2 + r)), n: false,
  };
  return {
    id, name: name ?? 'Unidentified nation', redacted: !name,
    leader: known?.leader ?? (name ? 'President (file pending)' : '█████ ██████'),
    gov: known?.gov ?? (name ? (development(id) > 0.6 ? 'Parliamentary republic' : 'Presidential republic') : '██████'),
    rel: known?.rel ?? 'neutral', tier,
    firepower: { troops: fp.troops, tanks: fp.tanks, jets: fp.jets, ships: fp.ships, nuclear: fp.n },
    tv: known?.tv ?? (name ? `${name} state TV: harvest figures exceed expectations` : 'No feed. Nobody in this room speaks the language.'),
    wants: known?.wants ?? (name ? 'Nothing from you. Yet.' : 'Unknown. Send Selam to find out.'),
    fact: known?.fact ?? (name ? 'Far away. Rarely thinks about Arma.' : 'Low intel. You have no one on the ground here.'),
  };
}

// What happens when you act on a file. Flavour only for now.
export function respond(d, action) {
  const R = {
    envoy: { rival: 'Your envoy waited four hours, then got a cold tea and a lecture.', watching: 'Polite meeting. They took a lot of notes about you.', neutral: 'Warm handshake, vague promises, a nice dinner.', friendly: 'They sent your envoy home with gifts and a trade deal draft.', patron: 'They offered a stadium. And a loan. And a “partnership”.', chaos: 'Both generals met your envoy. Separately. Both asked for guns.' },
    sanction: { rival: 'They called it an act of aggression. Troops moved closer to the border.', watching: 'They found it amusing. GNN did not.', neutral: 'They barely noticed. Their ambassador sent a sad emoji.', friendly: 'Ouch. They recalled their ambassador “for consultations”.', patron: 'They froze a loan they were about to give you.', chaos: 'Nobody there is in charge enough to notice.' },
    spy: { rival: 'Selam’s people are inside their defence ministry. Files arriving tonight.', watching: 'Careful. They have more spies in Adara than you have in their capital.', neutral: 'A cultural attaché with very good cameras is on the next flight.', friendly: 'Spying on friends. Bold. Selam is on it.', patron: 'You found out what they really want: your port, for 99 years.', chaos: 'Easy. Everyone there sells information for cash.' },
  };
  if (d.redacted && action === 'spy') return 'Selam is sending someone. Full file in a few days.';
  return R[action][d.rel] ?? 'They have no comment.';
}

export const fmtN = (n) => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e4 ? Math.round(n / 1000) + 'k' : n.toLocaleString();
