// All sound is synthesised with WebAudio: no files, no network.
// The context starts on the first user gesture, as browsers require.

let ctx = null;
let muted = false;
let ambient = null;

export function setMuted(value) {
  muted = value;
  if (ambient) ambient.gain.gain.value = muted ? 0 : 0.035;
}
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    startAmbient();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function startAmbient() {
  // Gentle water: filtered noise swelling slowly, like lapping at the dock.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = muted ? 0 : 0.035;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.016;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(); lfo.start();
  ambient = { gain };
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, vol, freq, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  cast() { noiseBurst(0.35, 0.12, 1400); },
  plop() { tone(420, 0.18, 'sine', 0.18, 140); noiseBurst(0.12, 0.08, 700); },
  nibble() { tone(880, 0.07, 'triangle', 0.07); },
  bite() { tone(1175, 0.12, 'triangle', 0.2); tone(1568, 0.18, 'triangle', 0.2, null, 0.09); noiseBurst(0.2, 0.14, 900); },
  hook() { noiseBurst(0.15, 0.16, 1800); tone(660, 0.15, 'sawtooth', 0.06, 990); },
  reelClick() { noiseBurst(0.03, 0.05, 2600); },
  surge() { noiseBurst(0.3, 0.1, 500); },
  splash() { noiseBurst(0.4, 0.16, 800); },
  caught(rarity = 0) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, null, i * 0.09));
    if (rarity >= 3) [1319, 1568].forEach((f, i) => tone(f, 0.3, 'sine', 0.14, null, 0.38 + i * 0.1));
  },
  snap() { noiseBurst(0.08, 0.22, 3200); tone(220, 0.35, 'sawtooth', 0.08, 110, 0.05); },
  escape() { tone(520, 0.4, 'sine', 0.12, 240); noiseBurst(0.3, 0.1, 650); },
  coin() { tone(1568, 0.09, 'square', 0.05); tone(2093, 0.16, 'square', 0.05, null, 0.07); },
  buy() { sfx.coin(); tone(1047, 0.2, 'triangle', 0.12, null, 0.14); },
  order() { [784, 988, 1175].forEach((f, i) => tone(f, 0.2, 'triangle', 0.15, null, i * 0.1)); },
  dayEnd() { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.35, 'sine', 0.13, null, i * 0.16)); },
};
