// Tide & Tally — the lake's cast list: species, spots, gear and the day's shape.
// Every name, colour and price here is invented for this game.

export const VIEW = { w: 920, h: 660, waterY: 300, dockX: 196, rodTip: { x: 268, y: 168 } };

export const DAY = { startMin: 360, endMin: 1200, castMinutes: 30, goalCoins: 1200, goalDays: 3 };

export const PHASES = [
  { id: 'dawn', label: 'Dawn', until: 510 },
  { id: 'morning', label: 'Morning', until: 720 },
  { id: 'midday', label: 'Midday', until: 960 },
  { id: 'afternoon', label: 'Afternoon', until: 1080 },
  { id: 'dusk', label: 'Dusk', until: 1201 },
];

export function phaseAt(minutes) {
  return PHASES.find((p) => minutes < p.until) || PHASES[PHASES.length - 1];
}

// spots: where you stand. depth scales the water, pool weights the species,
// farBonus rewards a long cast into the deep water.
export const SPOTS = [
  {
    id: 'reeds', name: 'Reed Shallows', short: 'Shallows',
    note: 'Warm, weedy and kind. Small fish, quick bites, the odd treasure in the mud.',
    depth: 0.72, biteSpeed: 1.25, farBonus: 0.4,
    sky: ['#f7c98b', '#f2e3c2'], water: ['#3f8f7d', '#14524a'], hill: '#5d7d63',
  },
  {
    id: 'jetty', name: 'Stone Jetty', short: 'Jetty',
    note: 'Perch and pike patrol the stones. A fair fight for fair money.',
    depth: 0.9, biteSpeed: 1.0, farBonus: 0.8,
    sky: ['#a8d4e6', '#e8f2e2'], water: ['#2f7f96', '#0f4459'], hill: '#4d7285',
  },
  {
    id: 'channel', name: 'Deep Channel', short: 'Channel',
    note: 'Cold and dark. Slow bites, heavy fish, and things that glow at dusk.',
    depth: 1.0, biteSpeed: 0.78, farBonus: 1.3,
    sky: ['#7fa8c9', '#d9e6dd'], water: ['#256b8a', '#082f47'], hill: '#3c5a6e',
  },
];

// Species: size in cm, value in coins at a typical size, strength drives the
// fight, wariness adds fake nibbles before the real bite, lure is the bait it
// cannot resist ('worm' | 'spinner' | 'glow' | null).
export const SPECIES = [
  { id: 'minnow', name: 'Reed Minnow', spots: ['reeds'], times: ['dawn', 'morning', 'midday', 'afternoon'], zone: 'near',
    size: [9, 16], value: 3, strength: 0.25, wariness: 0, lure: 'worm', rarity: 0,
    body: '#b8c98a', belly: '#eef3d8', fin: '#8aa862', pattern: 'stripe', shape: 'slim',
    blurb: 'A flicker of green-gold between the stems.' },
  { id: 'dace', name: 'Silver Dace', spots: ['reeds', 'jetty'], times: ['morning', 'midday', 'afternoon'], zone: 'mid',
    size: [14, 24], value: 6, strength: 0.4, wariness: 1, lure: 'spinner', rarity: 0,
    body: '#c3d4d9', belly: '#f4f8f8', fin: '#7fa3ad', pattern: 'plain', shape: 'slim',
    blurb: 'Bright as a dropped coin, twice as quick.' },
  { id: 'perch', name: 'Ember Perch', spots: ['jetty', 'reeds'], times: ['dawn', 'morning', 'afternoon', 'dusk'], zone: 'mid',
    size: [18, 34], value: 12, strength: 0.65, wariness: 1, lure: 'spinner', rarity: 1,
    body: '#d97b3f', belly: '#f7d9a8', fin: '#a34d24', pattern: 'bars', shape: 'deep',
    blurb: 'Striped like banked coals, fights like it means it.' },
  { id: 'carp', name: 'Mossback Carp', spots: ['reeds', 'channel'], times: ['midday', 'afternoon'], zone: 'far',
    size: [32, 58], value: 18, strength: 0.9, wariness: 2, lure: 'worm', rarity: 1,
    body: '#7d8f57', belly: '#d9deb4', fin: '#57683a', pattern: 'scales', shape: 'deep',
    blurb: 'Old, slow and heavy as a wet log.' },
  { id: 'trout', name: 'Mist Trout', spots: ['jetty', 'channel'], times: ['dawn', 'morning', 'dusk'], zone: 'far',
    size: [26, 46], value: 22, strength: 0.95, wariness: 2, lure: 'spinner', rarity: 2,
    body: '#8fb6b5', belly: '#f2e8d8', fin: '#c97e6b', pattern: 'spots', shape: 'slim',
    blurb: 'Speckled like first light on the water.' },
  { id: 'eel', name: 'Stone Eel', spots: ['jetty', 'channel'], times: ['afternoon', 'dusk'], zone: 'mid',
    size: [40, 72], value: 20, strength: 1.05, wariness: 1, lure: 'worm', rarity: 2,
    body: '#5d6e63', belly: '#a9b8a4', fin: '#3d4d42', pattern: 'plain', shape: 'eel',
    blurb: 'All muscle and bad temper. Mind your fingers.' },
  { id: 'pike', name: 'Bramble Pike', spots: ['jetty', 'reeds'], times: ['morning', 'afternoon', 'dusk'], zone: 'far',
    size: [45, 85], value: 32, strength: 1.35, wariness: 2, lure: 'spinner', rarity: 2,
    body: '#4f7d4a', belly: '#e3e8c8', fin: '#33542f', pattern: 'spots', shape: 'pike',
    blurb: 'A green torpedo with a mouthful of needles.' },
  { id: 'catfish', name: 'Lantern Catfish', spots: ['channel'], times: ['dusk', 'afternoon'], zone: 'far',
    size: [50, 95], value: 42, strength: 1.5, wariness: 2, lure: 'glow', rarity: 3,
    body: '#4a5d7d', belly: '#b9c4d4', fin: '#2f3f57', pattern: 'whiskers', shape: 'deep',
    blurb: 'Whiskers first, questions later. Heavier than it looks.' },
  { id: 'koi', name: 'Amber Koi', spots: ['reeds', 'jetty'], times: ['morning', 'midday'], zone: 'mid',
    size: [30, 52], value: 65, strength: 0.8, wariness: 3, lure: 'worm', rarity: 3,
    body: '#e8a33d', belly: '#fdf0d0', fin: '#c47b24', pattern: 'patches', shape: 'deep',
    blurb: 'Somebody’s garden escapee, living its best life.' },
  { id: 'moonscale', name: 'Moonscale', spots: ['channel'], times: ['dusk'], zone: 'far',
    size: [38, 64], value: 100, strength: 1.25, wariness: 3, lure: 'glow', rarity: 4,
    body: '#aebfe0', belly: '#f4f7ff', fin: '#7d94c4', pattern: 'glow', shape: 'slim',
    blurb: 'It only rises when the light goes. The lake’s own rumour.' },
  { id: 'boot', name: 'Sunken Boot', spots: ['reeds', 'jetty', 'channel'], times: ['dawn', 'morning', 'midday', 'afternoon', 'dusk'], zone: 'near',
    size: [24, 30], value: 1, strength: 0.35, wariness: 0, lure: null, rarity: 0,
    body: '#6e5136', belly: '#8a6a48', fin: '#4d3823', pattern: 'boot', shape: 'boot',
    blurb: 'Left foot. The lake keeps the other one.' },
  { id: 'pearl', name: 'River Pearl', spots: ['reeds', 'channel'], times: ['dawn', 'dusk'], zone: 'far',
    size: [6, 9], value: 75, strength: 0.3, wariness: 1, lure: 'glow', rarity: 4,
    body: '#f2e3ee', belly: '#ffffff', fin: '#c9a8c4', pattern: 'pearl', shape: 'pearl',
    blurb: 'A mussel’s whole life’s work, in your creel.' },
];

export const RARITY_LABEL = ['common', 'uncommon', 'fine', 'rare', 'legendary'];

// Gear tracks: three steps each. Effects are read by world.js.
export const GEAR = [
  { id: 'rod', name: 'Rod', steps: [
    { label: 'Willow rod', price: 0, cast: 1.0, reel: 1.0 },
    { label: 'Split-cane rod', price: 120, cast: 1.15, reel: 1.18 },
    { label: 'Festival rod', price: 300, cast: 1.3, reel: 1.38 },
  ] },
  { id: 'line', name: 'Line', steps: [
    { label: 'Twine line', price: 0, strain: 1.0 },
    { label: 'Braided line', price: 100, strain: 1.45 },
    { label: 'Silk-steel line', price: 260, strain: 2.0 },
  ] },
  { id: 'lure', name: 'Lure', steps: [
    { label: 'Worm', price: 0, lure: 'worm', bite: 1.0 },
    { label: 'Brass spinner', price: 140, lure: 'spinner', bite: 1.15 },
    { label: 'Glow minnow', price: 320, lure: 'glow', bite: 1.3 },
  ] },
  { id: 'creel', name: 'Creel', steps: [
    { label: 'Small creel', price: 0, capacity: 6 },
    { label: 'Wicker creel', price: 85, capacity: 10 },
    { label: 'Market creel', price: 210, capacity: 16 },
  ] },
];

export const ORDERS = [
  { species: 'perch', count: 2, bonus: 40, text: 'The inn wants 2 Ember Perch for supper.' },
  { species: 'dace', count: 3, bonus: 35, text: 'A cat with opinions wants 3 Silver Dace.' },
  { species: 'carp', count: 1, bonus: 45, text: 'One Mossback Carp for the festival stew.' },
  { species: 'trout', count: 2, bonus: 70, text: 'The ferryman pays well for 2 Mist Trout.' },
  { species: 'pike', count: 1, bonus: 60, text: 'One Bramble Pike, head on, for the trophy wall.' },
  { species: 'minnow', count: 4, bonus: 30, text: 'Bait for the whole dock: 4 Reed Minnows.' },
];
