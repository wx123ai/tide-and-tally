// Keyboard and mouse: hold to charge and reel, release to cast and give
// line, arrows or mouse position to aim, number keys to change spot.

import { G, pressAction, releaseAction, setSpot } from './world.js';
import { isMuted, setMuted } from './audio.js';

export function bindInput(canvas, refresh) {
  let held = false;
  const press = (event) => {
    if (event && event.target.closest && event.target.closest('button')) return;
    if (held) return;
    held = true;
    pressAction();
    refresh();
  };
  const release = () => {
    if (!held) return;
    held = false;
    releaseAction();
    refresh();
  };

  canvas.addEventListener('mousedown', press);
  window.addEventListener('mouseup', release);
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    G.aim = Math.max(-1, Math.min(1, (x - 0.45) * 2.2));
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      if (G.overlay === 'title' || G.overlay === 'help') {
        G.overlay = null;
        refresh();
        return;
      }
      press(null);
    } else if (key === 'arrowleft' || key === 'a') {
      G.aim = Math.max(-1, G.aim - 0.18);
    } else if (key === 'arrowright' || key === 'd') {
      G.aim = Math.min(1, G.aim + 0.18);
    } else if (key === '1' || key === '2' || key === '3') {
      if (setSpot(Number(key) - 1)) refresh();
    } else if (key === 'h') {
      G.overlay = G.overlay === 'help' ? null : 'help';
      refresh();
    } else if (key === 'm') {
      setMuted(!isMuted());
    } else if (key === 'p') {
      G.paused = !G.paused;
      refresh();
    } else if (key === 'escape') {
      if (G.overlay === 'help') G.overlay = null;
      G.paused = false;
      refresh();
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === ' ' || event.key === 'Enter') release();
  });
}
