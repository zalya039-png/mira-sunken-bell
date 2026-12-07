// Gentle WebAudio ambience and effects, synthesized — no audio files, no network.
// Starts only after the first user click (browser autoplay rules); M or the speaker button mutes.

import { S } from './config.js';

let ctx = null, master = null, waveGain = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = S.muted ? 0 : 0.9;
    master.connect(ctx.destination);
    startWaves();
  } catch { ctx = null; }
}

function startWaves() {
  // Looping filtered noise, slowly swelling — harbor water against the pier piles.
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  waveGain = ctx.createGain(); waveGain.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain); lfoGain.connect(waveGain.gain);
  src.connect(filter); filter.connect(waveGain); waveGain.connect(master);
  src.start(); lfo.start();
}

function tone(freq, dur, type = 'sine', vol = 0.12, delay = 0, slideTo = null) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}

export const sfx = {
  click:  () => tone(660, 0.07, 'triangle', 0.05),
  step:   () => tone(140 + Math.random() * 40, 0.05, 'sine', 0.018),
  pickup: () => { tone(523, 0.14, 'triangle', 0.09); tone(784, 0.2, 'triangle', 0.09, 0.09); },
  unlock: () => { tone(220, 0.08, 'square', 0.04); tone(440, 0.16, 'triangle', 0.09, 0.1); },
  refuse: () => tone(196, 0.22, 'triangle', 0.07, 0, 165),
  spark:  () => { tone(1800, 0.06, 'sawtooth', 0.03); tone(2400, 0.09, 'sawtooth', 0.025, 0.06); },
  chime:  () => { tone(880, 0.7, 'sine', 0.08); tone(1318, 0.9, 'sine', 0.05, 0.05); },
  bell:   () => { // deep harbor bell: fundamental + inharmonic partials, long decay
    tone(196, 3.2, 'sine', 0.22); tone(294, 2.4, 'sine', 0.1, 0.01);
    tone(523, 1.6, 'sine', 0.06, 0.02); tone(784, 1.0, 'sine', 0.035, 0.03);
  },
};

export function setMuted(m) {
  S.muted = m;
  if (master) master.gain.value = m ? 0 : 0.9;
}
