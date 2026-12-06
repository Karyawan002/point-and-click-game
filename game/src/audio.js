// audio.js — tiny WebAudio chimes, made fresh in code; no sound files, no network.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, when, length, type = "sine", gain = 0.08) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + when);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + length + 0.05);
}

export function toggleSound() {
  muted = !muted;
  if (!muted) playPickup();
  return muted;
}

export function playStep() { tone(180 + Math.random() * 40, 0, 0.07, "triangle", 0.025); }
export function playPickup() { tone(660, 0, 0.16); tone(880, 0.09, 0.22); }
export function playTalk() { tone(440, 0, 0.1, "triangle", 0.05); tone(520, 0.08, 0.12, "triangle", 0.05); }
export function playNo() { tone(220, 0, 0.18, "square", 0.03); tone(196, 0.12, 0.22, "square", 0.03); }
export function playBell() { tone(1175, 0, 0.9, "sine", 0.09); tone(1568, 0.02, 0.7, "sine", 0.05); }
export function playUnlock() { tone(392, 0, 0.12, "triangle", 0.07); tone(587, 0.1, 0.2, "triangle", 0.07); tone(784, 0.22, 0.34); }
export function playSteam() { tone(1200, 0, 0.4, "sawtooth", 0.015); tone(900, 0.15, 0.45, "sawtooth", 0.012); }
export function playFanfare() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.16, 0.55, "triangle", 0.09));
  tone(1319, 0.68, 0.9, "sine", 0.08);
}
