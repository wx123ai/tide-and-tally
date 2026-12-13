// Drawing each species so it looks like itself: body plan, pattern, fins,
// and the two odd ones out (a boot and a pearl) that are not fish at all.

function bodyPath(ctx, len, h, shape) {
  const nose = len / 2, tail = -len / 2;
  ctx.beginPath();
  if (shape === 'eel') {
    ctx.moveTo(nose, 0);
    ctx.bezierCurveTo(len * 0.2, -h * 0.55, -len * 0.25, -h * 0.4, tail, -h * 0.12);
    ctx.lineTo(tail, h * 0.12);
    ctx.bezierCurveTo(-len * 0.25, h * 0.4, len * 0.2, h * 0.55, nose, 0);
  } else if (shape === 'pike') {
    ctx.moveTo(nose, h * 0.06);
    ctx.lineTo(len * 0.28, -h * 0.34);
    ctx.bezierCurveTo(0, -h * 0.52, -len * 0.3, -h * 0.42, tail, -h * 0.1);
    ctx.lineTo(tail, h * 0.14);
    ctx.bezierCurveTo(-len * 0.3, h * 0.42, 0, h * 0.5, len * 0.3, h * 0.3);
    ctx.lineTo(nose, h * 0.16);
    ctx.closePath();
  } else if (shape === 'deep') {
    ctx.moveTo(nose, 0);
    ctx.bezierCurveTo(len * 0.25, -h * 0.62, -len * 0.28, -h * 0.58, tail, -h * 0.08);
    ctx.lineTo(tail, h * 0.08);
    ctx.bezierCurveTo(-len * 0.28, h * 0.58, len * 0.25, h * 0.62, nose, 0);
  } else {
    ctx.moveTo(nose, 0);
    ctx.bezierCurveTo(len * 0.22, -h * 0.5, -len * 0.3, -h * 0.44, tail, -h * 0.07);
    ctx.lineTo(tail, h * 0.07);
    ctx.bezierCurveTo(-len * 0.3, h * 0.44, len * 0.22, h * 0.5, nose, 0);
  }
  ctx.closePath();
}

function drawPattern(ctx, sp, len, h) {
  ctx.save();
  bodyPath(ctx, len, h, sp.shape);
  ctx.clip();
  if (sp.pattern === 'bars') {
    ctx.fillStyle = 'rgba(70,32,14,0.55)';
    for (let i = 0; i < 5; i++) {
      const x = len * 0.3 - i * len * 0.16;
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.65); ctx.lineTo(x - len * 0.07, h * 0.65);
      ctx.lineTo(x - len * 0.13, h * 0.65); ctx.lineTo(x - len * 0.06, -h * 0.65);
      ctx.fill();
    }
  } else if (sp.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(70,96,40,0.6)';
    ctx.fillRect(-len / 2, -h * 0.09, len, h * 0.18);
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = 'rgba(30,50,45,0.5)';
    const spots = [[0.3, -0.2], [0.12, 0.14], [-0.02, -0.26], [-0.16, 0.1], [-0.3, -0.14], [0.2, 0.28], [-0.24, 0.3]];
    for (const [fx, fy] of spots) {
      ctx.beginPath();
      ctx.arc(len * fx, h * fy, Math.max(2, len * 0.035), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(50,66,32,0.45)';
    ctx.lineWidth = 1.4;
    for (let row = -2; row <= 2; row++) {
      for (let col = 0; col < 7; col++) {
        ctx.beginPath();
        ctx.arc(-len * 0.38 + col * len * 0.13 + (row % 2) * 6, row * h * 0.2, len * 0.075, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (sp.pattern === 'patches') {
    ctx.fillStyle = 'rgba(255,248,230,0.85)';
    const patches = [[0.22, -0.18, 0.16], [-0.08, 0.16, 0.2], [-0.32, -0.1, 0.13]];
    for (const [fx, fy, fr] of patches) {
      ctx.beginPath();
      ctx.ellipse(len * fx, h * fy, len * fr, h * fr * 0.9, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(190,60,40,0.75)';
    ctx.beginPath();
    ctx.ellipse(len * 0.05, -h * 0.2, len * 0.1, h * 0.16, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (sp.pattern === 'glow') {
    ctx.fillStyle = 'rgba(220,235,255,0.9)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(len * 0.34 - i * len * 0.14, Math.sin(i * 1.7) * h * 0.18, Math.max(2, len * 0.032), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // pale belly
  const grad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.6);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(1, hexA(sp.belly, 0.75));
  ctx.fillStyle = grad;
  ctx.fillRect(-len / 2, -h * 0.65, len, h * 1.3);
  ctx.restore();
}

function hexA(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function drawBoot(ctx, sp, len, t) {
  ctx.rotate(Math.sin(t * 2) * 0.08);
  ctx.fillStyle = sp.body;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -len * 0.42);
  ctx.lineTo(len * 0.14, -len * 0.42);
  ctx.lineTo(len * 0.16, len * 0.08);
  ctx.quadraticCurveTo(len * 0.52, len * 0.16, len * 0.5, len * 0.34);
  ctx.lineTo(-len * 0.2, len * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = sp.fin;
  ctx.fillRect(-len * 0.22, len * 0.32, len * 0.76, len * 0.1);
  ctx.fillStyle = 'rgba(90,130,80,0.8)';
  ctx.beginPath();
  ctx.ellipse(len * 0.3, len * 0.2, len * 0.14, len * 0.07, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawPearl(ctx, sp, len, t) {
  const r = len * 0.34;
  ctx.fillStyle = '#8a6d8f';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.35, r * 1.25, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,70,0.6)';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(i * r * 0.4, r * 0.35, r * 0.5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  const glow = 0.5 + Math.sin(t * 3) * 0.18;
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.5, 1, 0, -r * 0.2, r * 0.95);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.6, sp.body);
  grad.addColorStop(1, '#c9a8c4');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -r * 0.2, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${glow})`;
  ctx.beginPath();
  ctx.arc(-r * 0.28, -r * 0.48, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

// Draws one creature centred at (x, y), nose pointing along dir (+1 right,
// -1 left), len in pixels. opts: { t, shadow, alpha, tilt }
export function drawFish(ctx, sp, x, y, len, dir = 1, opts = {}) {
  const t = opts.t || 0;
  ctx.save();
  ctx.translate(x, y);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  ctx.scale(dir, 1);
  if (opts.tilt) ctx.rotate(opts.tilt * dir);

  if (sp.shape === 'boot') { drawBoot(ctx, sp, len, t); ctx.restore(); return; }
  if (sp.shape === 'pearl') { drawPearl(ctx, sp, len, t); ctx.restore(); return; }

  const h = len * (sp.shape === 'deep' ? 0.52 : sp.shape === 'eel' ? 0.2 : 0.36);
  const wag = Math.sin(t * 7 + x * 0.02) * len * 0.05;

  if (opts.shadow) {
    ctx.fillStyle = 'rgba(6,32,40,0.5)';
    bodyPath(ctx, len, h, sp.shape);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.lineTo(-len / 2 - len * 0.22, -h * 0.55 + wag);
    ctx.lineTo(-len / 2 - len * 0.22, h * 0.55 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  // tail fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.66, -h * 0.62 + wag, -len * 0.72, -h * 0.66 + wag);
  ctx.quadraticCurveTo(-len * 0.62, wag * 0.6, -len * 0.72, h * 0.66 + wag);
  ctx.quadraticCurveTo(-len * 0.66, h * 0.62 + wag, -len * 0.46, 0);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(len * 0.14, -h * 0.42);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.78, -len * 0.3, -h * 0.4);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.34, len * 0.14, -h * 0.42);
  ctx.fill();

  // body
  const grad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.6);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  bodyPath(ctx, len, h, sp.shape);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,40,0.35)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  drawPattern(ctx, sp, len, h);

  // pectoral fin, flapping
  ctx.fillStyle = hexA(sp.fin, 0.85);
  ctx.save();
  ctx.translate(len * 0.16, h * 0.16);
  ctx.rotate(0.5 + Math.sin(t * 9) * 0.35);
  ctx.beginPath();
  ctx.ellipse(-len * 0.07, 0, len * 0.11, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // gill curve + eye + mouth
  ctx.strokeStyle = 'rgba(20,40,40,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(len * 0.24, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  const eyeR = Math.max(2.2, len * 0.038);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.14, eyeR * 1.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16232a';
  ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.14, eyeR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,40,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(len * 0.47, h * 0.05, len * 0.045, 0.4, 2.4);
  ctx.stroke();

  if (sp.pattern === 'whiskers') {
    ctx.strokeStyle = 'rgba(230,238,248,0.85)';
    ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, h * 0.08 * s);
      ctx.quadraticCurveTo(len * 0.66, h * 0.3 * s, len * 0.78, h * 0.16 * s + Math.sin(t * 5) * 3);
      ctx.stroke();
    }
  }
  ctx.restore();
}
