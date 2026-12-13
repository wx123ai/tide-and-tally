// Tide & Tally — the game itself: casting, reading the bite, the fight,
// the creel, the shop, the order book and the three-day festival goal.
// Rendering and DOM live elsewhere; this file only decides what happens.

import { DAY, GEAR, ORDERS, SPOTS, SPECIES, VIEW, phaseAt } from './config.js';

export const G = {
  rng: null,
  t: 0,
  phase: 'aim', // aim | charging | casting | waiting | bite | fight | caught
  overlay: 'title', // title | help | dayend | festival | null
  paused: false,
  day: 1,
  minutes: DAY.startMin,
  coins: 0,
  earnedTotal: 0,
  dayEarned: 0,
  catchCount: 0,
  dayCatch: 0,
  escaped: 0,
  spot: 1,
  gear: { rod: 0, line: 0, lure: 0, creel: 0 },
  creel: [],
  log: [],
  records: {},
  order: null,
  orderDone: false,
  aim: 0, // -1..1, nudged with arrow keys / mouse
  power: 0,
  chargeDir: 1,
  lurePos: { x: VIEW.rodTip.x, y: VIEW.rodTip.y },
  lureVel: { x: 0, y: 0 },
  bobber: { x: 620, y: VIEW.waterY, dip: 0 },
  zone: 'mid',
  target: null,
  waitTimer: 0,
  nibbleTimer: 0,
  nibblesLeft: 0,
  biteTimer: 0,
  fight: null,
  lastCatch: null,
  ambient: [],
  particles: [],
  ripples: [],
  banner: { text: '', until: 0 },
  events: [],
  reelClickTimer: 0,
};

export function spot() { return SPOTS[G.spot]; }
export function phase() { return phaseAt(G.minutes); }
export function gearStep(id) {
  const track = GEAR.find((g) => g.id === id);
  return track.steps[G.gear[id]];
}
export function creelValue() { return G.creel.reduce((sum, c) => sum + c.value, 0); }
export function dayWorth() { return G.dayEarned + creelValue(); }
export function clockLabel() {
  const h = Math.floor(G.minutes / 60);
  const m = Math.floor(G.minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function emit(event) { G.events.push(event); }
export function setBanner(text, seconds = 2.2) {
  G.banner = { text, until: G.t + seconds };
}

export function newGame(rng) {
  G.rng = rng;
  G.day = 1;
  G.minutes = DAY.startMin;
  G.coins = 0;
  G.earnedTotal = 0;
  G.dayEarned = 0;
  G.catchCount = 0;
  G.dayCatch = 0;
  G.escaped = 0;
  G.spot = 1;
  G.gear = { rod: 0, line: 0, lure: 0, creel: 0 };
  G.creel = [];
  G.log = [];
  G.records = {};
  G.phase = 'aim';
  G.overlay = 'title';
  G.target = null;
  G.fight = null;
  startDay(true);
  seedAmbient();
}

function startDay(first = false) {
  if (!first) {
    G.minutes = DAY.startMin;
    G.dayEarned = 0;
    G.dayCatch = 0;
  }
  G.order = ORDERS[(G.day - 1) % ORDERS.length];
  G.orderDone = false;
  G.phase = 'aim';
  G.target = null;
  G.fight = null;
}

export function seedAmbient() {
  G.ambient = [];
  const pool = SPECIES.filter((s) => s.spots.includes(spot().id) && s.shape !== 'boot' && s.shape !== 'pearl');
  for (let i = 0; i < 8; i++) {
    const sp = pool[i % pool.length];
    G.ambient.push({
      sp,
      x: G.rng.range(300, 880),
      y: VIEW.waterY + 46 + (i % 4) * 74 + G.rng.range(-14, 14),
      dir: i % 2 ? 1 : -1,
      speed: G.rng.range(9, 26),
      len: G.rng.range(34, 74) * (0.7 + sp.strength * 0.35),
      wobble: G.rng.range(0, 6.28),
    });
  }
}

export function setSpot(index) {
  if (G.phase !== 'aim' || G.overlay) return false;
  if (index === G.spot || index < 0 || index >= SPOTS.length) return false;
  G.spot = index;
  advanceClock(10);
  seedAmbient();
  setBanner(SPOTS[index].name, 1.6);
  return true;
}

function advanceClock(minutes) {
  G.minutes = Math.min(DAY.endMin, G.minutes + minutes);
}

function checkDayEnd() {
  if (G.minutes >= DAY.endMin && (G.phase === 'aim')) {
    G.overlay = 'dayend';
    emit('dayEnd');
    return true;
  }
  return false;
}

// ---------- choosing what bites ----------

function pickSpecies() {
  const lure = gearStep('lure').lure;
  const timeId = phase().id;
  const farFactor = G.zone === 'far' ? spot().farBonus : G.zone === 'mid' ? 0.4 : 0;
  let total = 0;
  const weighted = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spot().id)) continue;
    let w = [30, 17, 9, 4.5, 1.8][sp.rarity];
    w *= sp.times.includes(timeId) ? 3 : 0.22;
    w *= sp.zone === G.zone ? 2.3 : 0.55;
    if (sp.lure && sp.lure === lure) w *= 2.5;
    if (sp.lure && sp.lure !== lure && sp.rarity >= 3) w *= 0.35;
    w *= 1 + sp.rarity * 0.4 * farFactor;
    if (sp.id === 'boot') w = 2.2;
    weighted.push([sp, w]);
    total += w;
  }
  let roll = G.rng.next() * total;
  for (const [sp, w] of weighted) {
    roll -= w;
    if (roll <= 0) return sp;
  }
  return weighted[0][0];
}

function makeCatch(sp) {
  const frac = Math.pow(G.rng.next(), 0.75);
  const sizeCm = Math.round(sp.size[0] + (sp.size[1] - sp.size[0]) * frac);
  const trophy = frac > 0.92 && sp.rarity > 0;
  const value = Math.max(1, Math.round(sp.value * (0.55 + 0.9 * frac) * (trophy ? 1.6 : 1)));
  const weightKg = sp.shape === 'boot' || sp.shape === 'pearl'
    ? 0.4
    : Math.round(Math.pow(sizeCm / 100, 3) * (sp.shape === 'deep' ? 14 : 9) * 10) / 10;
  return { sp, sizeCm, value, weightKg, trophy, frac };
}

// ---------- the cast ----------

export function pressAction() {
  if (G.overlay || G.paused) return;
  if (G.phase === 'aim') {
    if (G.creel.length >= gearStep('creel').capacity) {
      setBanner('Creel full — sell at the shop first!', 2.4);
      emit('nibble');
      return;
    }
    G.phase = 'charging';
    G.power = 0;
    G.chargeDir = 1;
  } else if (G.phase === 'waiting') {
    // Struck too soon: the fish spooks and the cast is wasted.
    splash(G.bobber.x, VIEW.waterY, 10);
    setBanner('Too soon — it spooked!', 1.8);
    emit('escape');
    endCast(8);
  } else if (G.phase === 'bite') {
    hookFish();
  } else if (G.phase === 'fight') {
    G.fight.reeling = true;
  } else if (G.phase === 'caught') {
    G.phase = 'aim';
    G.lastCatch = null;
    checkDayEnd();
  }
}

export function releaseAction() {
  if (G.overlay || G.paused) return;
  if (G.phase === 'charging') castLure();
  else if (G.phase === 'fight') G.fight.reeling = false;
}

function castLure() {
  const rod = gearStep('rod');
  const power = Math.max(12, G.power);
  const angle = -0.68 + G.aim * 0.14 - (power / 100) * 0.1;
  const speed = (270 + power * 3.6) * rod.cast;
  G.lurePos = { x: VIEW.rodTip.x, y: VIEW.rodTip.y };
  G.lureVel = { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed };
  G.phase = 'casting';
  emit('cast');
}

function landLure() {
  G.bobber.x = Math.min(896, Math.max(330, G.lurePos.x));
  G.bobber.y = VIEW.waterY;
  G.bobber.dip = 0;
  const x = G.bobber.x;
  G.zone = x < 520 ? 'near' : x < 720 ? 'mid' : 'far';
  advanceClock(DAY.castMinutes);
  const sp = pickSpecies();
  const caught = makeCatch(sp);
  G.target = {
    ...caught,
    x: Math.min(900, x + G.rng.range(120, 220)),
    y: VIEW.waterY + G.rng.range(70, 210),
    dir: -1,
    len: 44 + caught.frac * 46 + sp.strength * 22,
  };
  const lureBite = gearStep('lure').bite;
  G.waitTimer = G.rng.range(2.2, 5.2) / (spot().biteSpeed * lureBite) + sp.wariness * 0.7;
  G.nibblesLeft = sp.wariness + (G.rng.chance(0.4) ? 1 : 0);
  G.nibbleTimer = G.waitTimer * G.rng.range(0.35, 0.6);
  G.phase = 'waiting';
  splash(x, VIEW.waterY, 12);
  ripple(x, 26);
  emit('plop');
  setBanner(`${spot().name} · ${G.zone} water`, 1.4);
}

function hookFish() {
  const sp = G.target.sp;
  G.phase = 'fight';
  G.fight = {
    distance: 38 + (G.bobber.x - 330) / 9,
    tension: 42,
    strain: 0,
    stamina: 55 + sp.strength * 55,
    maxStamina: 55 + sp.strength * 55,
    mood: 'calm',
    moodTimer: G.rng.range(1.2, 2.2),
    reeling: false,
    fishX: G.bobber.x,
    fishY: VIEW.waterY + 60,
    leap: 0,
    leapCooldown: 2,
  };
  splash(G.bobber.x, VIEW.waterY, 22);
  ripple(G.bobber.x, 44);
  setBanner(`FISH ON — ${sp.name}!`, 2.0);
  emit('hook');
  emit('splash');
}

function endCast(minutes) {
  advanceClock(minutes);
  G.phase = 'aim';
  G.target = null;
  G.fight = null;
  checkDayEnd();
}

function landFish() {
  const caught = G.target;
  G.creel.push(caught);
  G.catchCount += 1;
  G.dayCatch += 1;
  G.log.unshift(caught);
  if (G.log.length > 14) G.log.pop();
  const prev = G.records[caught.sp.id];
  caught.record = !prev || caught.sizeCm > prev;
  if (caught.record) G.records[caught.sp.id] = caught.sizeCm;
  G.lastCatch = caught;
  G.phase = 'caught';
  G.fight = null;
  advanceClock(8);
  splash(330, VIEW.waterY, 26);
  emit(`caught:${caught.sp.rarity}`);
  checkOrder();
}

function checkOrder() {
  if (!G.order || G.orderDone) return;
  const have = G.log.filter((c) => c.sp.id === G.order.species).length;
  // log is capped; count from creel + sold-today tally kept on the order
  G.order.have = Math.max(G.order.have || 0, have);
  if (G.order.have >= G.order.count) {
    G.orderDone = true;
    G.coins += G.order.bonus;
    G.earnedTotal += G.order.bonus;
    G.dayEarned += G.order.bonus;
    setBanner(`Order filled! +${G.order.bonus}c bonus`, 2.8);
    emit('order');
  }
}

function loseFish(reason) {
  G.escaped += 1;
  if (reason === 'snap') {
    setBanner('The line snapped!', 2.2);
    emit('snap');
  } else {
    setBanner('It threw the hook…', 2.2);
    emit('escape');
  }
  splash(G.fight ? G.fight.fishX : G.bobber.x, VIEW.waterY, 18);
  endCast(8);
}

// ---------- shop ----------

export function sellCreel() {
  if (!G.creel.length) return 0;
  const total = creelValue();
  G.coins += total;
  G.earnedTotal += total;
  G.dayEarned += total;
  G.creel = [];
  emit('coin');
  return total;
}

export function buyGear(id) {
  const track = GEAR.find((g) => g.id === id);
  const next = track.steps[G.gear[id] + 1];
  if (!next || G.coins < next.price) return false;
  G.coins -= next.price;
  G.gear[id] += 1;
  setBanner(`${next.label} — yours!`, 2.0);
  emit('buy');
  return true;
}

export function nextDay() {
  sellCreel();
  if (G.day >= DAY.goalDays && G.overlay === 'dayend') {
    G.overlay = 'festival';
    return;
  }
  G.day += 1;
  G.overlay = null;
  startDay();
  seedAmbient();
  setBanner(`Day ${G.day} — ${phase().label} on the lake`, 2.4);
}

export function continueAfterFestival() {
  G.day += 1;
  G.overlay = null;
  startDay();
  seedAmbient();
}

// ---------- particles ----------

export function splash(x, y, count) {
  for (let i = 0; i < count; i++) {
    G.particles.push({
      x: x + G.rng.range(-8, 8), y,
      vx: G.rng.range(-70, 70), vy: G.rng.range(-190, -60),
      life: G.rng.range(0.35, 0.8), r: G.rng.range(1.5, 3.6),
    });
  }
}

export function ripple(x, maxR) {
  G.ripples.push({ x, r: 4, maxR, alpha: 0.75 });
}

// ---------- per-frame update ----------

export function update(dt) {
  if (G.paused) return;
  G.t += dt;

  for (const fish of G.ambient) {
    fish.x += fish.dir * fish.speed * dt;
    if (fish.x > 905) fish.dir = -1;
    if (fish.x < 300) fish.dir = 1;
  }
  G.particles = G.particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 520 * dt;
    return p.life > 0;
  });
  G.ripples = G.ripples.filter((r) => {
    r.r += 46 * dt;
    r.alpha = 0.75 * (1 - r.r / r.maxR);
    return r.r < r.maxR;
  });

  if (G.overlay) return;

  if (G.phase === 'charging') {
    G.power += G.chargeDir * 88 * dt;
    if (G.power >= 100) { G.power = 100; G.chargeDir = -1; }
    if (G.power <= 0) { G.power = 0; G.chargeDir = 1; }
  } else if (G.phase === 'casting') {
    G.lureVel.y += 900 * dt;
    G.lurePos.x += G.lureVel.x * dt;
    G.lurePos.y += G.lureVel.y * dt;
    if (G.lurePos.y >= VIEW.waterY && G.lureVel.y > 0) landLure();
  } else if (G.phase === 'waiting') {
    updateWaiting(dt);
  } else if (G.phase === 'bite') {
    G.bobber.dip = Math.min(26, G.bobber.dip + 90 * dt);
    G.biteTimer -= dt;
    if (G.biteTimer <= 0) {
      setBanner('Missed it — the bobber pops back up.', 2.0);
      emit('escape');
      endCast(8);
    }
  } else if (G.phase === 'fight') {
    updateFight(dt);
  }
}

function updateWaiting(dt) {
  const target = G.target;
  // The fish drifts in and circles the bobber, closer as the bite nears.
  const closeness = 1 - Math.max(0, G.waitTimer) / 6;
  const orbitX = G.bobber.x + Math.sin(G.t * 0.9) * (70 - closeness * 46);
  const orbitY = VIEW.waterY + 58 + Math.cos(G.t * 1.3) * 22;
  target.dir = orbitX >= target.x ? 1 : -1;
  target.x += (orbitX - target.x) * Math.min(1, dt * 0.9);
  target.y += (orbitY - target.y) * Math.min(1, dt * 0.9);
  G.bobber.dip = Math.max(0, G.bobber.dip - 26 * dt);

  G.waitTimer -= dt;
  if (G.nibblesLeft > 0) {
    G.nibbleTimer -= dt;
    if (G.nibbleTimer <= 0) {
      G.nibblesLeft -= 1;
      G.nibbleTimer = G.rng.range(0.9, 1.8);
      G.bobber.dip = 7;
      ripple(G.bobber.x, 30);
      emit('nibble');
    }
  }
  if (G.waitTimer <= 0) {
    G.phase = 'bite';
    G.biteTimer = 0.92 * gearStep('lure').bite;
    splash(G.bobber.x, VIEW.waterY, 14);
    ripple(G.bobber.x, 52);
    emit('bite');
  }
}

function updateFight(dt) {
  const f = G.fight;
  const sp = G.target.sp;
  f.moodTimer -= dt;
  if (f.moodTimer <= 0) {
    const tired = f.stamina < f.maxStamina * 0.35;
    if (f.mood === 'surge') {
      f.mood = tired ? 'tired' : 'calm';
      f.moodTimer = G.rng.range(1.4, 2.6);
    } else if (!tired && G.rng.chance(0.62)) {
      f.mood = 'surge';
      f.moodTimer = G.rng.range(0.8, 1.5) * (0.7 + sp.strength * 0.4);
      emit('surge');
      if (f.distance < 52 && f.leapCooldown <= 0) {
        f.leap = 1;
        f.leapCooldown = 3.2;
        splash(f.fishX, VIEW.waterY, 20);
        emit('splash');
      }
    } else {
      f.mood = tired ? 'tired' : 'calm';
      f.moodTimer = G.rng.range(1.2, 2.4);
    }
  }
  f.leapCooldown -= dt;
  if (f.leap > 0) f.leap = Math.max(0, f.leap - dt * 1.15);

  const rod = gearStep('rod');
  const pull = sp.strength * (f.mood === 'surge' ? 1.65 : f.mood === 'tired' ? 0.45 : 1);
  if (f.reeling) {
    const gain = (10.5 * rod.reel) / (0.6 + sp.strength * 0.7) * (f.mood === 'tired' ? 1.6 : f.mood === 'surge' ? 0.35 : 1);
    f.distance -= gain * dt;
    f.stamina -= dt * (f.mood === 'surge' ? 3.2 : 8.5);
    G.reelClickTimer -= dt;
    if (G.reelClickTimer <= 0) { G.reelClickTimer = 0.16; emit('reel'); }
  } else {
    f.distance += dt * (f.mood === 'surge' ? 9.5 * sp.strength : f.mood === 'tired' ? 0.6 : 2.6);
    f.stamina = Math.min(f.maxStamina, f.stamina + dt * 2.2);
  }
  const tensionTarget = f.reeling
    ? 38 + pull * 42
    : 10 + pull * 13;
  f.tension += (tensionTarget - f.tension) * Math.min(1, dt * 4.5);
  f.tension = Math.max(0, Math.min(112, f.tension));

  if (f.tension > 85) f.strain += dt * (f.tension - 85) * 3.2 / gearStep('line').strain;
  else f.strain = Math.max(0, f.strain - dt * 7);

  f.fishX = 336 + f.distance * 5.6;
  const leapY = Math.sin(Math.min(1, f.leap) * Math.PI) * 118;
  f.fishY = VIEW.waterY + 66 + Math.sin(G.t * 2.6) * 14 - leapY;

  if (f.strain >= 100) { loseFish('snap'); return; }
  if (f.distance >= 112) { loseFish('escape'); return; }
  if (f.distance <= 2) landFish();
}
