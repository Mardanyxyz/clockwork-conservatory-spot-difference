// Procedural WebAudio sounds: no audio files, everything is synthesised.
// The context is created lazily on the first user gesture, as browsers ask.

let audioContext = null;
let muted = false;

function ensureContext() {
  if (!audioContext) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    audioContext = new Factory();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(frequency, startOffset, duration, type, volume, slideTo) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + startOffset;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

export function playFound(combo) {
  const base = 660 + Math.min(combo, 6) * 55;
  tone(base, 0, 0.16, 'sine', 0.16);
  tone(base * 1.25, 0.07, 0.18, 'sine', 0.15);
  tone(base * 1.5, 0.14, 0.24, 'triangle', 0.14);
}

export function playWrong() {
  tone(196, 0, 0.22, 'sawtooth', 0.07, 147);
  tone(147, 0.05, 0.24, 'square', 0.045, 110);
}

export function playHint() {
  tone(1180, 0, 0.14, 'sine', 0.1);
  tone(1560, 0.1, 0.2, 'sine', 0.09);
}

export function playClick() {
  tone(520, 0, 0.07, 'triangle', 0.08);
}

export function playLevelComplete() {
  for (const [i, note] of [523, 659, 784, 1047].entries()) {
    tone(note, i * 0.11, 0.3, 'triangle', 0.15);
  }
}

export function playWinFanfare() {
  const melody = [523, 659, 784, 1047, 784, 1047, 1319, 1568];
  melody.forEach((note, i) => tone(note, i * 0.13, 0.34, 'triangle', 0.16));
  tone(262, 0, 1.1, 'sine', 0.07);
  tone(392, 0.26, 0.9, 'sine', 0.06);
}

export function playTimeWarning() {
  tone(880, 0, 0.12, 'square', 0.05);
  tone(880, 0.18, 0.12, 'square', 0.05);
}
