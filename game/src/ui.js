// The sidebar ledger and the panels: catch count, the day's worth, the log,
// the shop, the catch card and the day-end reckoning. All DOM, updated from
// world state whenever it changes.

import { DAY, GEAR, RARITY_LABEL, SPOTS } from './config.js';
import {
  G, buyGear, clockLabel, continueAfterFestival, creelValue, dayWorth,
  gearStep, nextDay, phase, sellCreel, setSpot, spot,
} from './world.js';
import { drawFish } from './fish-art.js';

const el = (id) => document.getElementById(id);
let onChange = () => {};
export function setUiListener(fn) { onChange = fn; }

export function buildSidebar() {
  const spotRow = el('spot-row');
  spotRow.innerHTML = '';
  SPOTS.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.className = 'spot-btn';
    btn.innerHTML = `<b>${i + 1} · ${s.short}</b>${s.name.split(' ')[0]} water`;
    btn.title = s.note;
    btn.addEventListener('click', () => { if (setSpot(i)) refreshUi(); });
    spotRow.appendChild(btn);
  });
  el('sell-btn').addEventListener('click', () => {
    if (sellCreel() > 0) refreshUi();
  });
  const gearRow = el('gear-row');
  gearRow.innerHTML = '';
  for (const track of GEAR) {
    const btn = document.createElement('button');
    btn.className = 'gear-btn';
    btn.dataset.gear = track.id;
    btn.addEventListener('click', () => { if (buyGear(track.id)) refreshUi(); });
    gearRow.appendChild(btn);
  }
}

export function refreshUi() {
  el('day-label').textContent = `Day ${G.day}`;
  el('clock').textContent = clockLabel();
  el('phase-label').textContent = phase().label;
  const goalFrac = Math.min(1, G.earnedTotal / DAY.goalCoins);
  el('goalfill').style.width = `${goalFrac * 100}%`;
  el('goaltext').textContent = G.day <= DAY.goalDays
    ? `Festival goal: ${G.earnedTotal} / ${DAY.goalCoins}c by day ${DAY.goalDays}`
    : `Festival over — earned ${G.earnedTotal}c. Fish on!`;
  el('catch-count').textContent = String(G.catchCount);
  el('coins').textContent = `${G.coins}c`;
  el('day-worth').textContent = `${dayWorth()}c`;
  el('creel').textContent = `${G.creel.length}/${gearStep('creel').capacity}`;

  [...el('spot-row').children].forEach((btn, i) => {
    btn.classList.toggle('active', i === G.spot);
    btn.disabled = G.phase !== 'aim' || !!G.overlay;
  });
  el('spot-note').textContent = spot().note;

  const order = G.order;
  if (order) {
    const have = Math.min(order.count, order.have || 0);
    el('order-text').innerHTML = G.orderDone
      ? `✓ Filled — <b>+${order.bonus}c</b> paid. The lake provides.`
      : `${order.text} <b>${have}/${order.count}</b> · bonus <b>${order.bonus}c</b>`;
  }

  const log = el('log');
  if (!G.log.length) {
    log.innerHTML = '<li class="empty">Nothing yet — the first cast is yours.</li>';
  } else {
    log.innerHTML = G.log.slice(0, 6).map((c) => `
      <li class="${c.sp.rarity >= 3 ? 'rare' : ''}">
        <span>${c.trophy ? '★ ' : ''}${c.sp.name} · ${c.sizeCm}cm</span>
        <span class="val">${c.value}c</span>
      </li>`).join('');
  }

  const sellBtn = el('sell-btn');
  const value = creelValue();
  sellBtn.textContent = value > 0
    ? `Sell creel — ${G.creel.length} fish for ${value}c`
    : 'Sell creel (empty)';
  sellBtn.disabled = value === 0;
  sellBtn.classList.toggle('glow', G.creel.length >= gearStep('creel').capacity && value > 0);

  for (const btn of el('gear-row').children) {
    const track = GEAR.find((g) => g.id === btn.dataset.gear);
    const level = G.gear[track.id];
    const current = track.steps[level];
    const next = track.steps[level + 1];
    btn.innerHTML = next
      ? `<b>${track.name}</b><span class="price">${next.price}c</span><br>${current.label} → ${next.label}`
      : `<b>${track.name}</b><span class="price">best</span><br>${current.label}`;
    btn.disabled = !next || G.coins < next.price;
  }

  refreshBanner();
  refreshCard();
  refreshOverlay();
  onChange();
}

export function refreshBanner() {
  const banner = el('banner');
  if (G.banner.text && G.t < G.banner.until) {
    banner.textContent = G.banner.text;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function refreshCard() {
  const card = el('card');
  if (G.phase !== 'caught' || !G.lastCatch) {
    card.classList.add('hidden');
    return;
  }
  const c = G.lastCatch;
  card.classList.remove('hidden');
  card.innerHTML = `
    <div class="kicker">${c.trophy ? '★ Trophy catch ★' : 'Caught!'} · ${RARITY_LABEL[c.sp.rarity]}</div>
    <h3>${c.sp.name}</h3>
    <canvas id="card-fish" width="300" height="110"></canvas>
    <p class="facts"><b>${c.sizeCm} cm</b> · <b>${c.weightKg} kg</b> · worth <b>${c.value}c</b>
    ${c.record ? '<br>New personal record for this species!' : ''}</p>
    <p class="facts" style="font-style:italic">${c.sp.blurb}</p>
    <p class="facts">Catch count: <b>${G.catchCount}</b> · creel ${G.creel.length}/${gearStep('creel').capacity}</p>
    <p class="hint">Click or press Space to cast again</p>`;
  const fishCanvas = el('card-fish');
  const fctx = fishCanvas.getContext('2d');
  drawFish(fctx, c.sp, 150, 56, 148 + c.frac * 42, 1, { t: G.t });
}

function refreshOverlay() {
  const overlay = el('overlay');
  if (!G.overlay) {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
    return;
  }
  overlay.classList.remove('hidden');
  if (G.overlay === 'title') {
    overlay.innerHTML = `
      <div class="panel">
        <h2>Tide &amp; Tally</h2>
        <p style="text-align:center;font-style:italic">Three days to the lake festival. Earn <b>${DAY.goalCoins} coins</b>
        by selling your catch, fill the daily order, and mind the one that got away.</p>
        <ul>
          <li><b>Hold</b> mouse or Space to charge, <b>release</b> to cast — far water hides bigger fish.</li>
          <li>Small dips are nibbles. Strike on the <b>big plunge</b> and the “!”.</li>
          <li><b>Hold</b> to reel, <b>let go</b> when it surges or the line will snap.</li>
          <li>Spots, times of day and lures each favour different species. Keys <b>1 · 2 · 3</b> move you.</li>
          <li>Sell the creel, upgrade rod, line, lure and creel at the lakeside shop.</li>
        </ul>
        <button class="big-btn" id="start-btn">Start fishing</button>
      </div>`;
    el('start-btn').addEventListener('click', () => {
      G.overlay = null;
      refreshUi();
    });
  } else if (G.overlay === 'help') {
    overlay.innerHTML = `
      <div class="panel">
        <h2>How to fish</h2>
        <ul>
          <li><b>Cast:</b> hold mouse/Space, release at the power you want. ←/→ or mouse aims.</li>
          <li><b>Bite:</b> nibbles dip the bobber a little; the real bite plunges it with a “!”. Strike then — striking early spooks the fish.</li>
          <li><b>Fight:</b> hold to reel the fish closer. When it surges, let go: reeling against a surge strains the line until it snaps. Let it run too far and it throws the hook.</li>
          <li><b>Reading the lake:</b> dawn and dusk wake the rare ones; the Deep Channel wants a long cast and the glow minnow; perch love a spinner by the jetty.</li>
          <li><b>Money:</b> sell the creel at the shop, fill the daily order for its bonus, and spend on gear that changes the cast.</li>
        </ul>
        <button class="big-btn" id="help-close">Back to the water</button>
      </div>`;
    el('help-close').addEventListener('click', () => {
      G.overlay = null;
      refreshUi();
    });
  } else if (G.overlay === 'dayend') {
    const rows = G.log.slice(0, 8).map((c) =>
      `<tr><td>${c.sp.name} · ${c.sizeCm}cm</td><td>${c.value}c</td></tr>`).join('');
    overlay.innerHTML = `
      <div class="panel">
        <h2>Day ${G.day} — the tally</h2>
        <p style="text-align:center">The light goes, the lanterns come on, and the shopkeeper counts.</p>
        <table>
          <tr><td>Fish caught today</td><td>${G.dayCatch}</td></tr>
          <tr><td>Escaped</td><td>${G.escaped}</td></tr>
          <tr><td>Already sold + bonuses</td><td>${G.dayEarned}c</td></tr>
          <tr><td>Still in the creel</td><td>${creelValue()}c</td></tr>
          <tr><td><b>What the day was worth</b></td><td><b>${dayWorth()}c</b></td></tr>
          <tr><td>Festival goal (${DAY.goalCoins}c)</td><td>${G.earnedTotal + creelValue()}c so far</td></tr>
        </table>
        ${rows ? `<table>${rows}</table>` : '<p style="text-align:center;font-style:italic">An empty creel and a good story.</p>'}
        <button class="big-btn" id="next-day-btn">${G.day >= DAY.goalDays ? 'To the festival!' : `Sell up &amp; start day ${G.day + 1}`}</button>
      </div>`;
    el('next-day-btn').addEventListener('click', () => {
      nextDay();
      refreshUi();
    });
  } else if (G.overlay === 'festival') {
    const won = G.earnedTotal >= DAY.goalCoins;
    overlay.innerHTML = `
      <div class="panel">
        <h2>${won ? 'Festival champion!' : 'The festival goes on'}</h2>
        <p style="text-align:center">${won
          ? `You earned <b>${G.earnedTotal}c</b> in three days and bought the good stall by the jetty. The lake approves.`
          : `You earned <b>${G.earnedTotal}c</b> of the ${DAY.goalCoins}c goal. The stall went to someone else — but the lake is still there, and so is tomorrow.`}</p>
        <table>
          <tr><td>Total catch count</td><td>${G.catchCount}</td></tr>
          <tr><td>Escaped</td><td>${G.escaped}</td></tr>
          <tr><td>Coins in pocket</td><td>${G.coins}c</td></tr>
        </table>
        <button class="big-btn" id="fish-on-btn">Keep fishing</button>
      </div>`;
    el('fish-on-btn').addEventListener('click', () => {
      continueAfterFestival();
      refreshUi();
    });
  }
}
