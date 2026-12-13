// Deterministic scenes for the maker's screenshots (?shot=cover|cast|bite|caught).
// Each one is a real game state rendered by the game's own code, set up so a
// single frame shows the water, the line, a fish, the catch count and the log.

import { SPECIES, VIEW } from './config.js';
import { G, seedAmbient, setBanner, splash } from './world.js';

function byId(id) { return SPECIES.find((s) => s.id === id); }

function fakeCatch(id, sizeCm, value, frac = 0.6, trophy = false) {
  return { sp: byId(id), sizeCm, value, weightKg: Math.round(Math.pow(sizeCm / 100, 3) * 130) / 10, trophy, frac, record: false };
}

function stockLedger() {
  G.day = 2;
  G.minutes = 1010; // late afternoon, golden light
  G.coins = 86;
  G.earnedTotal = 342;
  G.dayEarned = 58;
  G.catchCount = 7;
  G.dayCatch = 5;
  G.spot = 1;
  G.gear = { rod: 1, line: 1, lure: 1, creel: 1 };
  G.creel = [
    fakeCatch('perch', 29, 16, 0.7),
    fakeCatch('trout', 38, 27, 0.62),
    fakeCatch('dace', 21, 8, 0.66),
  ];
  G.log = [
    fakeCatch('perch', 29, 16, 0.7),
    fakeCatch('trout', 38, 27, 0.62),
    fakeCatch('dace', 21, 8, 0.66),
    fakeCatch('perch', 24, 12, 0.42),
    fakeCatch('carp', 47, 22, 0.58),
    fakeCatch('minnow', 14, 4, 0.7),
    fakeCatch('boot', 27, 1, 0.5),
  ];
  G.order = { species: 'perch', count: 2, bonus: 40, text: 'The inn wants 2 Ember Perch for supper.', have: 2 };
  G.orderDone = false;
  seedAmbient();
}

export function applyShot(name) {
  if (!name) return false;
  stockLedger();
  G.overlay = null;
  G.t = 12.4;

  if (name === 'cover') {
    // Mid-fight: a perch leaps clear of the water on a taut line.
    const perch = fakeCatch('perch', 32, 18, 0.82);
    G.target = { ...perch, x: 612, y: VIEW.waterY - 58, dir: -1, len: 118 };
    G.phase = 'fight';
    G.fight = {
      distance: 49, tension: 64, strain: 0,
      stamina: 52, maxStamina: 92, mood: 'surge', moodTimer: 9,
      reeling: false, fishX: 612, fishY: VIEW.waterY - 58,
      leap: 0.62, leapCooldown: 9,
    };
    G.bobber = { x: 612, y: VIEW.waterY, dip: 0 };
    splash(612, VIEW.waterY, 30);
    for (const p of G.particles) { p.x += p.vx * 0.22; p.y += p.vy * 0.22; }
    setBanner('FISH ON — Ember Perch!', 999);
  } else if (name === 'cast') {
    G.phase = 'charging';
    G.power = 74;
    G.aim = 0.25;
    G.minutes = 430; // dawn
    setBanner('Dawn at the Stone Jetty', 999);
  } else if (name === 'bite') {
    const trout = fakeCatch('trout', 41, 30, 0.74);
    G.target = { ...trout, x: 668, y: VIEW.waterY + 64, dir: -1, len: 104 };
    G.phase = 'bite';
    G.biteTimer = 9;
    G.bobber = { x: 640, y: VIEW.waterY, dip: 24 };
    G.zone = 'mid';
    setBanner('The bobber plunges!', 999);
  } else if (name === 'caught') {
    const koi = fakeCatch('koi', 46, 88, 0.86, true);
    koi.record = true;
    G.lastCatch = koi;
    G.creel.push(koi);
    G.log.unshift(koi);
    G.catchCount = 8;
    G.dayCatch = 6;
    G.phase = 'caught';
    setBanner('A trophy Amber Koi!', 999);
  } else {
    return false;
  }
  return true;
}
