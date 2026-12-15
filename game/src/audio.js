// audio.js — tiny WebAudio chimes, made in code. No audio files, nothing
// fetched; the context only starts after the player's first click or key.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensureContext(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(g); g.connect(ac.destination);
  osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur + 0.05);
}

export function playFind(combo) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.16, 'sine', 0.16); tone(base * 1.5, 0.09, 0.22, 'sine', 0.14);
}
export function playMiss() { tone(180, 0, 0.2, 'triangle', 0.12); tone(140, 0.1, 0.24, 'triangle', 0.1); }
export function playHint() { tone(880, 0, 0.14, 'sine', 0.1); tone(1174, 0.12, 0.2, 'sine', 0.1); }
export function playClear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.3, 'sine', 0.15)); }
export function playTick() { tone(1050, 0, 0.06, 'square', 0.04); }
