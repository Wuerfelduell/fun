/* Geräusche aus dem Synthesizer: Löffel auf Ball, Bande, Pudding, Schmatzen, Rülpser. */
(function () {
  'use strict';
  let ac = null, out = null, noise = null, mute = false, last = 0;
  try { mute = localStorage.getItem('minigolf.mute') === '1'; } catch (e) { /* ohne Speicher */ }
  function on() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.8;
    const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(f0, f1, len, vol, type, at) {
    const t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(type, f0, f1, len, vol, q, at) {
    const t = ac.currentTime + (at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = type; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  const ok = () => ac && !mute && ac.state === 'running', cap = v => Math.max(0.03, Math.min(1, v));
  window.Ton = {
    on, get mute() { return mute; },
    toggle() { mute = !mute; if (out) out.gain.value = mute ? 0 : 0.8; try { localStorage.setItem('minigolf.mute', mute ? '1' : '0'); } catch (e) { /* egal */ } },
    hush(q) { if (ac) q ? ac.suspend() : ac.resume(); },
    schlag(p) { if (!ok()) return; tone(900, 420, 0.06, 0.12 + p * 0.3, 'triangle'); hiss('bandpass', 2400, 1200, 0.04, 0.2 + p * 0.3, 1.5); },
    wand(p) { if (!ok() || ac.currentTime - last < 0.03) return; last = ac.currentTime; const v = cap(p) * 0.4; tone(420, 240, 0.08, v, 'triangle'); hiss('bandpass', 1500, 900, 0.03, v, 1.5); },
    klack(p) { if (ok()) { tone(1900, 1500, 0.04, cap(p) * 0.4, 'triangle'); tone(2900, 2500, 0.03, cap(p) * 0.2, 'sine'); } },
    boing() { if (ok()) { tone(170, 420, 0.13, 0.35, 'sine'); tone(420, 210, 0.2, 0.22, 'sine', 0.11); } },
    platsch() { if (ok()) { hiss('lowpass', 2400, 280, 0.6, 0.5, 0.8); tone(240, 70, 0.28, 0.35, 'sine'); tone(190, 420, 0.1, 0.16, 'sine', 0.4); } },
    rein() { if (ok()) tone(260, 780, 0.28, 0.22, 'sine'); },
    raus() { if (ok()) { tone(620, 230, 0.09, 0.3, 'sine'); hiss('bandpass', 900, 500, 0.08, 0.3, 1); } },
    fund() { if (ok()) [660, 880, 1175].forEach((f, i) => tone(f, f, 0.12, 0.16, 'triangle', i * 0.06)); },
    niesen() { if (ok()) { tone(300, 620, 0.3, 0.16, 'sawtooth'); hiss('bandpass', 2600, 700, 0.45, 0.8, 0.7, 0.3); tone(420, 120, 0.2, 0.3, 'square', 0.3); } },
    sprung() { if (ok()) tone(330, 880, 0.24, 0.15, 'triangle'); },
    haps() { // Zuschnappen, dreimal kauen, Rülpser
      if (!ok()) return; tone(240, 90, 0.12, 0.45, 'square'); hiss('lowpass', 900, 300, 0.1, 0.5, 1);
      for (let i = 0; i < 3; i++) hiss('bandpass', 700, 1300, 0.07, 0.35, 2.500, 0.24 + i * 0.17);
      for (let i = 0; i < 7; i++) tone(120 - i * 5, 84 - i * 3, 0.055, 0.26, 'sawtooth', 0.86 + i * 0.045);
    },
    ass() { if (ok()) [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, i === 4 ? 0.5 : 0.13, 0.2, 'triangle', 0.15 + i * 0.09)); },
    dran(i) { if (!ok()) return; const f = [392, 440, 494, 587][i] || 440; tone(f, f, 0.1, 0.12, 'triangle'); tone(f * 1.5, f * 1.5, 0.16, 0.12, 'triangle', 0.08); },
    schade() { if (ok()) [330, 294, 233].forEach((f, i) => tone(f, f * 0.94, 0.22, 0.17, 'triangle', i * 0.15)); },
    sieg() { if (ok()) [392, 494, 587, 784, 587, 784].forEach((f, i) => tone(f, f, i === 5 ? 0.6 : 0.16, 0.22, 'triangle', i * 0.13)); },
  };
})();
