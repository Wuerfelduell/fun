/* Töne aus dem Synthesizer: Baustelle, Kasse, Hupe, Blitzer, Blech. Läuft erst nach der ersten Berührung, vorher erlaubt der Browser nichts. */
(function (root) {
'use strict';
const KEY = 'mautmeister-stumm'; let ac = null, out, noise, mute = false; const last = {}; try { mute = localStorage.getItem(KEY) === '1'; } catch (_) {}
function on() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const A = root.AudioContext || root.webkitAudioContext; if (!A) return;
  ac = new A(); out = ac.createGain(); out.gain.value = mute ? 0 : 1.4; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function tone(f0, f1, len, vol, type = 'sine', at = 0) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
}
function hiss(type, f0, f1, len, vol, at = 0) {
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
}
/* Name: [Mindestabstand in Sekunden, Klang] */
const S = {
  bau: [0.1, () => { for (const a of [0, 0.13, 0.26]) { tone(170, 60, 0.12, 0.3, 'triangle', a); hiss('bandpass', 1500, 500, 0.07, 0.25, a); } }],
  fertig: [0.6, () => { tone(587, 587, 0.13, 0.14, 'triangle'); tone(880, 880, 0.3, 0.14, 'triangle', 0.12); }],
  kasse: [2.2, () => { tone(1568, 1568, 0.05, 0.035, 'square'); tone(2093, 2093, 0.16, 0.035, 'square', 0.06); }],
  blitz: [0.25, () => { hiss('highpass', 5200, 2600, 0.05, 0.16); hiss('highpass', 4200, 2000, 0.09, 0.12, 0.08); }],
  blech: [0.8, () => { hiss('lowpass', 3400, 300, 0.4, 0.4); tone(120, 45, 0.3, 0.35, 'triangle'); for (const a of [0.12, 0.2, 0.33]) tone(2200 - a * 2000, 900, 0.08, 0.05, 'square', a); }],
  hupe: [2.5, () => { const f = [330, 392, 294, 440][Math.random() * 4 | 0], n = 1 + (Math.random() * 2 | 0); for (let i = 0; i < n; i++) for (const q of [1, 1.26]) tone(f * q, f * q, i || n < 2 ? 0.28 : 0.1, 0.03, 'sawtooth', i * 0.16); }],
  tusch: [0.6, () => { [523, 659, 784, 1047].forEach((f, i) => { tone(f, f, i > 2 ? 0.55 : 0.13, 0.13, 'triangle', i * 0.11); tone(f / 2, f / 2, i > 2 ? 0.5 : 0.12, 0.08, 'sawtooth', i * 0.11); }); }],
  brief: [0.6, () => { tone(784, 784, 0.1, 0.1, 'triangle'); tone(1047, 1047, 0.2, 0.1, 'triangle', 0.1); }],
  nein: [0.3, () => { tone(180, 150, 0.12, 0.14, 'square'); tone(140, 110, 0.18, 0.14, 'square', 0.11); }],
  weg: [0.1, () => { hiss('lowpass', 900, 120, 0.35, 0.45); tone(90, 40, 0.25, 0.3, 'triangle'); }],
  oje: [1, () => { [392, 370, 349, 330].forEach((f, i) => tone(f, i > 2 ? f * 0.92 : f, i > 2 ? 0.6 : 0.2, 0.1, 'sawtooth', i * 0.22)); }],
  radio: [1, () => { hiss('bandpass', 900, 2600, 0.22, 0.09); tone(1200, 1200, 0.06, 0.05, 'sine', 0.2); }],
};
root.TON = {
  on, play(n) { if (!ac || mute || ac.state !== 'running' || !S[n]) return; const t = ac.currentTime; if (t - (last[n] ?? -9) < S[n][0]) return; last[n] = t; S[n][1](); },
  get mute() { return mute; }, toggle() { mute = !mute; if (out) out.gain.value = mute ? 0 : 1.4; try { localStorage.setItem(KEY, mute ? '1' : '0'); } catch (_) {} }, sleep(y) { if (ac) y ? ac.suspend() : ac.resume(); },
};
})(window);
