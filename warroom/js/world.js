// World data for the prototype: made-up nation names, Arma's places, seeded stats.

export const ARMA_ID = '232'; // the territory Arma replaces on the real map

// Real places, made-up names. Countries without a name here show as "low intel".
export const NAMES = {
  '232': 'Arma',
  '231': 'Abyssa', '729': 'Nubara', '262': 'Tadjoura', '706': 'Punta', '728': 'Upper Nile Republic',
  '682': 'Kingdom of Qadira', '887': 'Sabaea', '818': 'Kemet', '784': 'Emirate Coast', '512': 'Muscat League',
  '404': 'Kenwa', '800': 'Lakeland', '148': 'Sahel Union', '434': 'Cyrenia', '368': 'Mesopotamia',
  '364': 'Parsa', '792': 'Anatolia', '400': 'Hashem', '414': 'Gulfport',
  '840': 'Columbia Federation', '124': 'Northland', '484': 'Azteca', '076': 'Brasilia',
  '156': 'Huaxia Republic', '643': 'Rodina Federation', '356': 'Bharata Union', '392': 'Yamato',
  '826': 'Albion', '250': 'Gaule', '276': 'Teutonia', '380': 'Latium', '724': 'Iberia',
  '036': 'Southern Commonwealth', '710': 'Cape Republic', '566': 'Niger Delta Federation',
};

export const nameOf = (id) => NAMES[id] ?? null;

// Stable pseudo-random per country.
function hash(s) {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

const RICH = new Set(['840', '124', '826', '250', '276', '380', '724', '392', '036', '682', '784', '414', '156', '643']);
export function development(id) {
  if (id === ARMA_ID) return 0.06;
  return RICH.has(id) ? 0.75 + hash(id) * 0.25 : 0.12 + hash(id + 'd') * 0.55;
}

// Who is watching Arma, 0..1 (the suspicion view).
const WATCHERS = { '840': 0.8, '826': 0.55, '250': 0.5, '643': 0.45, '156': 0.6, '682': 0.7, '231': 0.9, '729': 0.65, '262': 0.5, '887': 0.4, '818': 0.55, '784': 0.45, '376': 0.5 };
export const suspicion = (id) => WATCHERS[id] ?? hash(id + 's') * 0.12;

// Arma's influence reach (degrees of radius from its capital) — grows later in the game.
export const influence = { lon: 38.9, lat: 15.3, radius: 9 };

// Places inside Arma, on the real coordinates of the territory.
export const PLACES = [
  { id: 'adara', name: 'Adara', kind: 'capital', lon: 38.93, lat: 15.33, cam: true,
    note: 'Capital. 900,000 people, two working traffic lights, and your face on the central bank.' },
  { id: 'massa', name: 'Port Massa', kind: 'port', lon: 39.45, lat: 15.61,
    note: 'Red Sea port. Three foreign navies have asked about leasing the north pier.' },
  { id: 'kerra', name: 'Kerra', kind: 'port', lon: 42.74, lat: 13.0,
    note: 'Southern port on the busiest shipping lane in the region. Mostly smugglers, for now.' },
  { id: 'villa', name: "Minister Daro's villa", kind: 'corrupt', lon: 39.15, lat: 15.12,
    note: 'Roads Minister. Built this year. Four garages. Roads budget: missing.' },
  { id: 'tesen', name: 'Fort Tesen', kind: 'military', lon: 37.6, lat: 15.1,
    note: 'Main garrison. General Okbai salutes you. He also salutes whoever pays.' },
  { id: 'site7', name: 'Site 7', kind: 'secret', lon: 38.25, lat: 16.35,
    note: 'Hidden. A mining company on paper. Nobody outside this room knows what is under the mountain.' },
];

// Headlines for the wall TVs by room mood.
export const NEWS = {
  calm: {
    state: ['President opens new bus shelter in Adara', 'Harvest best in living memory, ministry says', 'Arma national team wins friendly 1–0', 'Foreign investors praise stability'],
    foreign: ['Arma: quiet Red Sea state draws naval interest', 'Analysts question Arma road budget figures', 'Satellite images show activity near Arma mountains'],
  },
  tense: {
    state: ['Minor fuel delay due to foreign sabotage', 'Citizens reject rumours spread online', 'Army holds routine exercise near border'],
    foreign: ['Protests reported in Arma capital', 'Arma minister linked to luxury car imports', 'Neighbours watch Arma troop movements'],
  },
  crisis: {
    state: ['All is calm. Stay indoors.', 'Patriotic music follows', 'President addresses the nation at 9'],
    foreign: ['BREAKING: Tanks reported in Adara square', 'Arma internet cut nationwide', 'Coup attempt under way, sources say'],
  },
};
