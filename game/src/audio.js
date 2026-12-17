// Generated WebAudio sounds: no audio files, everything is synthesised
// from oscillators so the game stays fully offline.

let audioContext = null;

function ensureContext() {
  if (!audioContext) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    audioContext = new Factory();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, startOffset, duration, type, volume) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export function playFoundChime(combo) {
  const base = 659.25 * Math.pow(1.0595, Math.min(combo, 8));
  tone(base, 0, 0.28, 'sine', 0.22);
  tone(base * 1.5, 0.07, 0.34, 'sine', 0.18);
  tone(base * 2, 0.14, 0.4, 'triangle', 0.12);
}

export function playMissBuzz() {
  tone(164.81, 0, 0.22, 'sawtooth', 0.07);
  tone(155.56, 0.05, 0.26, 'sawtooth', 0.06);
}

export function playHintPing() {
  tone(1046.5, 0, 0.3, 'sine', 0.14);
  tone(1567.98, 0.12, 0.36, 'sine', 0.1);
}

export function playSceneFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => tone(freq, i * 0.13, 0.5, 'triangle', 0.2));
  tone(1318.51, 0.56, 0.8, 'sine', 0.16);
}

export function playClick() {
  tone(880, 0, 0.08, 'triangle', 0.08);
}
