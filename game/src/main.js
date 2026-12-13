// Tide & Tally — boot, the frame loop, and wiring world events to sound.

import { makeRandom, seedFromQuery } from './random.js';
import { G, newGame, update } from './world.js';
import { drawScene } from './render.js';
import { buildSidebar, refreshBanner, refreshUi } from './ui.js';
import { bindInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const query = new URLSearchParams(location.search);

newGame(makeRandom(seedFromQuery()));
buildSidebar();
const shotName = query.get('shot');
if (shotName) applyShot(shotName);
bindInput(canvas, refreshUi);
window.TideAndTally = { G }; // handy for play-testing in the console
refreshUi();

function drainEvents() {
  for (const event of G.events.splice(0)) {
    if (event.startsWith('caught:')) sfx.caught(Number(event.split(':')[1]) || 0);
    else if (event === 'reel') sfx.reelClick();
    else if (sfx[event]) sfx[event]();
    refreshUi();
  }
}

let last = performance.now();
let uiTimer = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drainEvents();
  drawScene(ctx);
  refreshBanner();
  uiTimer -= dt;
  if (uiTimer <= 0) {
    uiTimer = 0.4;
    refreshUi();
  }
  requestAnimationFrame(frame);
}

if (query.get('freeze') === '1') {
  // One still frame of a real state, for the maker's screenshots.
  drawScene(ctx);
  refreshUi();
  drawScene(ctx);
} else {
  requestAnimationFrame(frame);
}
