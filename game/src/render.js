// Painting the lake: sky by time of day, the three spots, the angler on the
// dock, the line in every state, and the meters that make a fight readable.

import { VIEW } from './config.js';
import { G, gearStep, phase, spot } from './world.js';
import { drawFish } from './fish-art.js';

const SKIES = {
  dawn: { top: '#8fb6d9', mid: '#f2c48d', low: '#fbe3b8', sun: '#ffdf9e', sunY: 238, dark: 0 },
  morning: { top: '#6fb3dd', mid: '#bfe0ea', low: '#eef3d8', sun: '#fff3b0', sunY: 120, dark: 0 },
  midday: { top: '#4f9fd8', mid: '#a5d6ec', low: '#e8f4e2', sun: '#fff8c8', sunY: 66, dark: 0 },
  afternoon: { top: '#6fa8cf', mid: '#cfe0d8', low: '#f7e3b0', sun: '#ffe29e', sunY: 150, dark: 0.04 },
  dusk: { top: '#3d4a7d', mid: '#b06a7d', low: '#f2a56b', sun: '#ffb37d', sunY: 252, dark: 0.22 },
};

export function drawScene(ctx) {
  const sky = SKIES[phase().id];
  drawSky(ctx, sky);
  drawHills(ctx, sky);
  drawWater(ctx, sky);
  drawUnderwater(ctx);
  drawAmbientFish(ctx);
  if (G.phase === 'waiting' || G.phase === 'bite') drawTargetFish(ctx);
  drawDock(ctx);
  drawAnglerAndRod(ctx);
  drawLineAndTackle(ctx);
  if (G.phase === 'fight') drawFightFish(ctx);
  drawParticles(ctx);
  drawReeds(ctx);
  if (sky.dark) {
    ctx.fillStyle = `rgba(18,24,58,${sky.dark})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  drawHud(ctx);
}

function drawSky(ctx, sky) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(0.62, sky.mid);
  grad.addColorStop(1, sky.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterY + 2);
  // sun with a soft halo
  const sunX = 742;
  const halo = ctx.createRadialGradient(sunX, sky.sunY, 4, sunX, sky.sunY, 110);
  halo.addColorStop(0, sky.sun);
  halo.addColorStop(0.25, 'rgba(255,240,190,0.55)');
  halo.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 120, sky.sunY - 120, 240, 240);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sky.sunY, 30, 0, Math.PI * 2); ctx.fill();
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  const clouds = [[150, 70, 1], [430, 48, 0.75], [640, 96, 0.9], [840, 52, 0.65]];
  for (const [cx, cy, s] of clouds) {
    const x = ((cx + G.t * 4.5 * s) % (VIEW.w + 220)) - 110;
    cloud(ctx, x, cy, s);
  }
  // distant birds
  ctx.strokeStyle = 'rgba(40,60,70,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const bx = 300 + i * 90 + Math.sin(G.t * 0.4 + i) * 14;
    const by = 84 + (i % 2) * 26 + Math.cos(G.t * 0.7 + i * 2) * 5;
    const flap = Math.sin(G.t * 6 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 9, by + flap);
    ctx.stroke();
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 52 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 34 * s, y + 5 * s, 34 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 36 * s, y + 4 * s, 38 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 4 * s, y - 11 * s, 34 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx, sky) {
  const base = VIEW.waterY;
  ctx.fillStyle = shade(spot().hill, 0.35);
  hillPath(ctx, base, [[0, 120], [170, 62], [360, 108], [560, 54], [760, 96], [920, 70]]);
  ctx.fillStyle = spot().hill;
  hillPath(ctx, base, [[0, 58], [210, 22], [430, 52], [640, 18], [920, 44]]);
  // pine silhouettes on the near shore
  ctx.fillStyle = shade(spot().hill, -0.25);
  const trees = [36, 92, 318, 402, 588, 664, 812, 878];
  for (let i = 0; i < trees.length; i++) {
    const x = trees[i];
    const h = 34 + (i % 3) * 12;
    const y = base - 6 - (i % 2) * 8;
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x - h * 0.3, y);
    ctx.lineTo(x + h * 0.3, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 2, y - 4, 4, 8);
  }
  void sky;
}

function hillPath(ctx, base, points) {
  ctx.beginPath();
  ctx.moveTo(0, base);
  for (const [x, rise] of points) ctx.lineTo(x, base - rise);
  ctx.lineTo(VIEW.w, base);
  ctx.closePath();
  ctx.fill();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt))));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

function drawWater(ctx, sky) {
  const [top, deep] = spot().water;
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  grad.addColorStop(0, top);
  grad.addColorStop(0.35, shade(top, -0.18));
  grad.addColorStop(1, deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);
  // sun glitter path
  ctx.fillStyle = 'rgba(255,240,190,0.20)';
  for (let i = 0; i < 26; i++) {
    const y = VIEW.waterY + 8 + i * 12;
    const w = 26 + i * 5 + Math.sin(G.t * 2.4 + i * 1.9) * 16;
    ctx.fillRect(742 - w / 2 + Math.sin(G.t * 1.7 + i) * 9, y, w, 3);
  }
  // surface wavelets
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW.w; x += 14) {
      const y = VIEW.waterY + 3 + row * 9 + Math.sin(x * 0.045 + G.t * 2.2 + row * 1.6) * 2.2;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // ripples from bobber and splashes
  for (const r of G.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.alpha)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, VIEW.waterY + 4, r.r, r.r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  void sky;
}

function drawUnderwater(ctx) {
  // light rays slanting down
  ctx.fillStyle = 'rgba(255,250,210,0.07)';
  for (let i = 0; i < 5; i++) {
    const x = 330 + i * 130 + Math.sin(G.t * 0.5 + i) * 12;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY);
    ctx.lineTo(x + 44, VIEW.waterY);
    ctx.lineTo(x + 130, VIEW.h);
    ctx.lineTo(x + 40, VIEW.h);
    ctx.closePath();
    ctx.fill();
  }
  // lake bed
  const bedY = VIEW.h - 34 * spot().depth;
  ctx.fillStyle = 'rgba(24,44,40,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  ctx.lineTo(0, bedY + 16);
  for (let x = 0; x <= VIEW.w; x += 80) {
    ctx.lineTo(x, bedY + Math.sin(x * 0.012 + G.spot) * 10);
  }
  ctx.lineTo(VIEW.w, VIEW.h);
  ctx.closePath();
  ctx.fill();
  // weed beds and stones, denser in the shallows
  const weeds = G.spot === 0 ? 16 : G.spot === 1 ? 9 : 6;
  for (let i = 0; i < weeds; i++) {
    const x = 290 + i * (620 / weeds) + Math.sin(i * 7.3) * 16;
    weed(ctx, x, bedY + 14, 46 + (i % 4) * 16, i);
  }
  ctx.fillStyle = 'rgba(70,92,96,0.9)';
  const stones = G.spot === 1 ? 9 : 5;
  for (let i = 0; i < stones; i++) {
    const x = 330 + i * (560 / stones) + Math.cos(i * 5.1) * 22;
    ctx.beginPath();
    ctx.ellipse(x, bedY + 12, 26 + (i % 3) * 9, 13 + (i % 2) * 5, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // rising bubbles
  ctx.strokeStyle = 'rgba(220,245,255,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    const x = 320 + ((i * 97) % 560);
    const y = VIEW.h - ((G.t * (14 + i * 2) + i * 61) % 300);
    ctx.beginPath();
    ctx.arc(x + Math.sin(G.t * 2 + i) * 4, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.stroke();
  }
}

function weed(ctx, x, baseY, h, seed) {
  ctx.strokeStyle = 'rgba(52,130,92,0.75)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let blade = -1; blade <= 1; blade++) {
    ctx.beginPath();
    ctx.moveTo(x + blade * 7, baseY);
    ctx.quadraticCurveTo(
      x + blade * 12 + Math.sin(G.t * 1.4 + seed + blade) * 7, baseY - h * 0.6,
      x + blade * 16 + Math.sin(G.t * 1.8 + seed * 2 + blade) * 11, baseY - h,
    );
    ctx.stroke();
  }
}

function drawAmbientFish(ctx) {
  for (const fish of G.ambient) {
    const y = fish.y + Math.sin(G.t * 1.6 + fish.wobble) * 7;
    drawFish(ctx, fish.sp, fish.x, y, fish.len, fish.dir, { t: G.t + fish.wobble, alpha: 0.55 });
  }
}

function drawTargetFish(ctx) {
  const target = G.target;
  if (!target) return;
  const alpha = G.phase === 'bite' ? 1 : 0.88;
  drawFish(ctx, target.sp, target.x, target.y, target.len, target.dir, { t: G.t, alpha });
}

function drawDock(ctx) {
  const y = VIEW.waterY - 8;
  ctx.fillStyle = '#7a5a3a';
  for (let i = 0; i < 7; i++) ctx.fillRect(18 + i * 36, y, 32, 10);
  ctx.fillStyle = '#5d422a';
  ctx.fillRect(14, y + 10, 252, 7);
  for (const x of [34, 130, 228]) {
    ctx.fillRect(x, y + 8, 12, 74);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x - 4, VIEW.waterY + 26, 20, 3);
    ctx.fillStyle = '#5d422a';
  }
  // the creel bucket on the dock, tails up for every fish inside
  const bx = 58, by = y - 30;
  ctx.fillStyle = '#3f6d7d';
  ctx.beginPath();
  ctx.moveTo(bx - 24, by);
  ctx.lineTo(bx + 24, by);
  ctx.lineTo(bx + 18, by + 30);
  ctx.lineTo(bx - 18, by + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f525f';
  ctx.fillRect(bx - 26, by - 5, 52, 7);
  const tails = Math.min(5, G.creel.length);
  for (let i = 0; i < tails; i++) {
    const c = G.creel[i];
    ctx.save();
    ctx.translate(bx - 14 + i * 8, by - 6);
    ctx.rotate(-0.5 + i * 0.24 + Math.sin(G.t * 6 + i * 2) * 0.1);
    ctx.fillStyle = c.sp.fin;
    ctx.beginPath();
    ctx.moveTo(0, 6); ctx.lineTo(-8, -12); ctx.lineTo(3, -7); ctx.lineTo(9, -13);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // a lantern for dusk
  if (phase().id === 'dusk' || phase().id === 'dawn') {
    const lx = 246, ly = y - 46;
    ctx.strokeStyle = '#4d3823';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, ly); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, ly - 8, 2, lx, ly - 8, 52);
    glow.addColorStop(0, 'rgba(255,205,110,0.95)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 54, ly - 62, 108, 108);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(lx - 7, ly - 18, 14, 18);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.strokeRect(lx - 7, ly - 18, 14, 18);
  }
}

function rodGeometry() {
  const hand = { x: 196, y: 226 };
  let angle = -0.86 + G.aim * 0.1;
  let bend = 0;
  if (G.phase === 'charging') angle = -1.12 + (G.power / 100) * 0.24;
  if (G.phase === 'casting') angle = -0.55;
  if (G.phase === 'fight' && G.fight) {
    angle = -0.95;
    bend = Math.min(46, G.fight.tension * 0.42);
  }
  if (G.phase === 'waiting' || G.phase === 'bite') angle = -0.78;
  const len = 150;
  const tip = {
    x: hand.x + Math.cos(angle) * len - bend * 0.35,
    y: hand.y + Math.sin(angle) * len + bend * 0.55,
  };
  const mid = {
    x: hand.x + Math.cos(angle) * len * 0.55,
    y: hand.y + Math.sin(angle) * len * 0.55 + bend * 0.22,
  };
  return { hand, tip, mid, angle };
}

function drawAnglerAndRod(ctx) {
  const dockY = VIEW.waterY - 8;
  const x = 168;
  const bob = Math.sin(G.t * 1.8) * 1.6;
  // legs and boots
  ctx.strokeStyle = '#3d4d57';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 4, dockY - 52 + bob); ctx.lineTo(x - 12, dockY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, dockY - 52 + bob); ctx.lineTo(x + 20, dockY - 4); ctx.stroke();
  ctx.fillStyle = '#33302a';
  ctx.fillRect(x - 24, dockY - 8, 22, 8);
  ctx.fillRect(x + 10, dockY - 8, 24, 8);
  // coat
  ctx.fillStyle = '#2e6d5b';
  ctx.beginPath();
  ctx.moveTo(x - 20, dockY - 46 + bob);
  ctx.quadraticCurveTo(x - 24, dockY - 104 + bob, x - 6, dockY - 112 + bob);
  ctx.lineTo(x + 18, dockY - 108 + bob);
  ctx.quadraticCurveTo(x + 26, dockY - 76 + bob, x + 20, dockY - 46 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(x - 20, dockY - 52 + bob, 42, 6);
  // head, hat, scarf
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(x + 4, dockY - 126 + bob, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9563c';
  ctx.fillRect(x - 8, dockY - 116 + bob, 24, 8);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(x + 4, dockY - 138 + bob, 26, 6, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4, dockY - 139 + bob, 14, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2b26';
  ctx.beginPath(); ctx.arc(x + 13, dockY - 127 + bob, 2.2, 0, Math.PI * 2); ctx.fill();
  // arms to the rod grip
  const { hand, tip, mid } = rodGeometry();
  ctx.strokeStyle = '#2e6d5b';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + 14, dockY - 100 + bob); ctx.lineTo(hand.x, hand.y + 4); ctx.stroke();
  ctx.strokeStyle = '#e8b48c';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(hand.x - 6, hand.y + 8); ctx.lineTo(hand.x + 4, hand.y); ctx.stroke();
  // rod, bending under load
  ctx.strokeStyle = '#4d3823';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(hand.x - 16, hand.y + 14);
  ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(hand.x - 16, hand.y + 12);
  ctx.quadraticCurveTo(mid.x, mid.y - 2, tip.x, tip.y - 1);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#8a8f94';
  ctx.beginPath(); ctx.arc(hand.x + 2, hand.y + 16, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#565b60';
  ctx.beginPath(); ctx.arc(hand.x + 2, hand.y + 16, 3.4, 0, Math.PI * 2); ctx.fill();
}

function drawLineAndTackle(ctx) {
  const { tip } = rodGeometry();
  ctx.lineWidth = 1.8;
  if (G.phase === 'aim' || G.phase === 'charging') {
    // lure dangling from the tip, swaying
    const sway = Math.sin(G.t * 2.2) * 7;
    const lx = tip.x + 16 + sway;
    const ly = tip.y + 62;
    ctx.strokeStyle = 'rgba(240,248,250,0.85)';
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(lx, ly); ctx.stroke();
    drawLure(ctx, lx, ly);
    if (G.phase === 'charging') drawCastArc(ctx, tip);
  } else if (G.phase === 'casting') {
    ctx.strokeStyle = 'rgba(240,248,250,0.85)';
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + G.lurePos.x) / 2, Math.min(tip.y, G.lurePos.y) - 26, G.lurePos.x, G.lurePos.y);
    ctx.stroke();
    drawBobber(ctx, G.lurePos.x, G.lurePos.y);
  } else if (G.phase === 'waiting' || G.phase === 'bite') {
    const by = VIEW.waterY + G.bobber.dip;
    ctx.strokeStyle = 'rgba(240,248,250,0.8)';
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + G.bobber.x) / 2, VIEW.waterY - 44, G.bobber.x, by - 8);
    ctx.stroke();
    // the line continues under water to the hook
    ctx.strokeStyle = 'rgba(220,240,245,0.55)';
    ctx.beginPath();
    ctx.moveTo(G.bobber.x, by);
    ctx.lineTo(G.bobber.x + Math.sin(G.t * 1.6) * 5, by + 44);
    ctx.stroke();
    drawLure(ctx, G.bobber.x + Math.sin(G.t * 1.6) * 5, by + 50);
    drawBobber(ctx, G.bobber.x, by);
    if (G.phase === 'bite') {
      ctx.fillStyle = '#ffdf5e';
      ctx.strokeStyle = '#8a5a12';
      ctx.lineWidth = 2;
      ctx.font = 'bold 54px Georgia, serif';
      ctx.textAlign = 'center';
      const bounce = Math.abs(Math.sin(G.t * 14)) * 10;
      ctx.strokeText('!', G.bobber.x, VIEW.waterY - 52 - bounce);
      ctx.fillText('!', G.bobber.x, VIEW.waterY - 52 - bounce);
    }
  } else if (G.phase === 'fight' && G.fight) {
    const f = G.fight;
    const tilt = f.leap > 0 ? -0.55 * Math.sin(Math.min(1, f.leap) * Math.PI) : Math.sin(G.t * 5) * 0.12;
    const mouthX = f.fishX - Math.cos(tilt) * G.target.len * 0.5;
    const mouthY = f.fishY - Math.sin(tilt) * G.target.len * 0.5;
    const tremble = f.tension > 78 ? Math.sin(G.t * 70) * 2.2 : 0;
    ctx.strokeStyle = f.tension > 85 ? '#ff9d7d' : 'rgba(245,250,250,0.95)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, (tip.y + mouthY) / 2 + 16 + tremble, mouthX, mouthY);
    ctx.stroke();
  } else if (G.phase === 'caught' && G.lastCatch) {
    // the catch hangs from the line beside the dock while its card shows
    const sway = Math.sin(G.t * 2.4) * 6;
    const fx = 772 + sway;
    const fy = VIEW.waterY - 66;
    ctx.strokeStyle = 'rgba(240,248,250,0.9)';
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(fx - G.lastCatch.sp.size[1] * 0.4, fy - 8); ctx.stroke();
    drawFish(ctx, G.lastCatch.sp, fx, fy, 92 + G.lastCatch.frac * 40, -1, { t: G.t, tilt: 0.32 });
  }
}

function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#e2483d';
  ctx.beginPath(); ctx.arc(x, y - 4, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath(); ctx.arc(x, y - 4, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,40,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, y - 4, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#333';
  ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x, y - 22); ctx.stroke();
  ctx.fillStyle = '#ffdf5e';
  ctx.beginPath(); ctx.arc(x, y - 24, 3.4, 0, Math.PI * 2); ctx.fill();
}

function drawLure(ctx, x, y) {
  const kind = gearStep('lure').lure;
  if (kind === 'worm') {
    ctx.strokeStyle = '#c96a7d';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 7, y);
    ctx.quadraticCurveTo(x, y + 7, x + 7, y - 2);
    ctx.stroke();
  } else if (kind === 'spinner') {
    ctx.fillStyle = '#e8b64c';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(G.t * 9);
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#c9563c';
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 22);
    glow.addColorStop(0, 'rgba(170,255,220,0.95)');
    glow.addColorStop(1, 'rgba(170,255,220,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 24, y - 24, 48, 48);
    ctx.fillStyle = '#b8ffd9';
    ctx.beginPath(); ctx.ellipse(x, y, 10, 4.4, 0.3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCastArc(ctx, tip) {
  const rod = gearStep('rod');
  const power = Math.max(12, G.power);
  const angle = -0.68 + G.aim * 0.14 - (power / 100) * 0.1;
  const speed = (270 + power * 3.6) * rod.cast;
  let x = tip.x, y = tip.y;
  let vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed;
  ctx.fillStyle = '#ffdf5e';
  ctx.strokeStyle = 'rgba(138,90,18,0.85)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) {
    vy += 900 * 0.045;
    x += vx * 0.045;
    y += vy * 0.045;
    if (y > VIEW.waterY) break;
    ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (y <= VIEW.waterY + 14) {
    ctx.strokeStyle = '#ffdf5e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(x, VIEW.waterY + 4, 17, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawFightFish(ctx) {
  const f = G.fight;
  const tilt = f.leap > 0 ? -0.55 * Math.sin(Math.min(1, f.leap) * Math.PI) : Math.sin(G.t * 5) * 0.12;
  drawFish(ctx, G.target.sp, f.fishX, f.fishY, G.target.len, -1, { t: G.t * 1.7, tilt });
  if (f.fishY > VIEW.waterY - 78) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(f.fishX, VIEW.waterY + 4, 44 + Math.sin(G.t * 9) * 7, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawParticles(ctx) {
  ctx.fillStyle = 'rgba(235,250,255,0.92)';
  for (const p of G.particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawReeds(ctx) {
  const clusters = G.spot === 0 ? [8, 44, 852, 894] : [10, 884];
  for (const cx of clusters) {
    for (let i = 0; i < 7; i++) {
      const x = cx + i * 7 - 18;
      const h = 92 + ((i * 37) % 54);
      const sway = Math.sin(G.t * 1.5 + i * 1.3 + cx) * 6;
      ctx.strokeStyle = i % 2 ? '#3f7d52' : '#356b46';
      ctx.lineWidth = 4.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, VIEW.waterY + 26);
      ctx.quadraticCurveTo(x + sway * 0.4, VIEW.waterY - h * 0.55, x + sway, VIEW.waterY - h);
      ctx.stroke();
      if (i % 3 === 0) {
        ctx.fillStyle = '#6e4a2a';
        ctx.beginPath();
        ctx.ellipse(x + sway, VIEW.waterY - h + 12, 4.6, 15, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawHud(ctx) {
  // spot + phase chip, top left
  ctx.fillStyle = 'rgba(10,26,33,0.72)';
  roundRect(ctx, 14, 14, 252, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9bb';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${spot().name}`, 26, 40);
  const nameWidth = ctx.measureText(spot().name).width;
  ctx.fillStyle = '#7fd4c1';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(`· ${phase().label}`, 26 + nameWidth + 10, 40);

  if (G.phase === 'charging') drawPowerMeter(ctx);
  if (G.phase === 'fight' && G.fight) drawFightMeters(ctx);
  if (G.phase === 'waiting') hint(ctx, 'Watch the bobber — small dips are nibbles. Strike on the big plunge!');
  if (G.phase === 'bite') hint(ctx, 'STRIKE! Click or press Space!');
  if (G.phase === 'aim' && !G.overlay) hint(ctx, 'Hold mouse or Space to charge your cast · ←/→ to aim');
}

function hint(ctx, text) {
  ctx.font = 'italic 16px Georgia, serif';
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(10,26,33,0.72)';
  roundRect(ctx, (VIEW.w - w) / 2, VIEW.h - 46, w, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#f3ead8';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.w / 2, VIEW.h - 24);
}

function drawPowerMeter(ctx) {
  const x = 62, y = 120, h = 210, w = 26;
  ctx.fillStyle = 'rgba(10,26,33,0.78)';
  roundRect(ctx, x - 10, y - 34, w + 20, h + 66, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9bb';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAST', x + w / 2, y - 14);
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, '#4db38a');
  grad.addColorStop(0.65, '#e8b64c');
  grad.addColorStop(1, '#e2483d');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  const fillH = (G.power / 100) * h;
  ctx.save();
  roundRect(ctx, x, y, w, h, 8);
  ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(x, y + h - fillH, w, fillH);
  ctx.restore();
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`${Math.round(G.power)}%`, x + w / 2, y + h + 24);
  const zone = G.power < 38 ? 'near water' : G.power < 72 ? 'mid water' : 'FAR water';
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillStyle = '#7fd4c1';
  ctx.fillText(zone, x + w / 2, y + h + 42);
}

function drawFightMeters(ctx) {
  const f = G.fight;
  const x = 250, w = 470, y = VIEW.h - 96;
  ctx.fillStyle = 'rgba(10,26,33,0.82)';
  roundRect(ctx, x - 16, y - 16, w + 32, 92, 14);
  ctx.fill();
  // tension bar with safe / strain zones
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9bb';
  ctx.fillText('LINE TENSION', x, y + 4);
  const moodText = f.mood === 'surge' ? 'IT SURGES — LET GO!' : f.mood === 'tired' ? 'It’s tiring — reel, reel!' : f.reeling ? 'Reeling…' : 'Hold to reel';
  ctx.textAlign = 'right';
  ctx.fillStyle = f.mood === 'surge' ? '#ff9d7d' : '#7fd4c1';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(moodText, x + w, y + 4);
  const barY = y + 14, barH = 18;
  ctx.fillStyle = '#274b3a';
  roundRect(ctx, x, barY, w * 0.62, barH, 6); ctx.fill();
  ctx.fillStyle = '#8a6d2b';
  ctx.fillRect(x + w * 0.62, barY, w * 0.18, barH);
  ctx.fillStyle = '#7d2f24';
  roundRect(ctx, x + w * 0.8, barY, w * 0.2, barH, 6); ctx.fill();
  const tw = Math.min(1, f.tension / 110) * w;
  ctx.fillStyle = f.tension > 85 ? '#ff6b4d' : f.tension > 68 ? '#e8b64c' : '#7fe0b2';
  roundRect(ctx, x, barY, Math.max(10, tw), barH, 6);
  ctx.fill();
  if (f.strain > 4) {
    ctx.fillStyle = '#ff9d7d';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`line straining ${Math.round(f.strain)}%`, x, barY + barH + 16);
  }
  // distance + stamina
  const rowY = barY + barH + 30;
  ctx.fillStyle = '#b9cdd4';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Distance', x, rowY);
  meter(ctx, x + 66, rowY - 11, 150, 11, 1 - f.distance / 112, '#7fd4c1');
  ctx.fillText('Fish stamina', x + 238, rowY);
  meter(ctx, x + 330, rowY - 11, 140, 11, f.stamina / f.maxStamina, '#e8b64c');
}

function meter(ctx, x, y, w, h, frac, colour) {
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = colour;
  roundRect(ctx, x, y, Math.max(h, Math.min(1, Math.max(0, frac)) * w), h, h / 2);
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
