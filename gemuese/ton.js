/* Geräusche aus dem Synthesizer. */
(function () {
  'use strict';
  let ac = null, out = null, noise = null, mute = false; const zuletzt = {};
  try { mute = localStorage.getItem('gemuese.mute') === '1'; } catch (e) { /* ohne Speicher */ }
  function an() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.8; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function ton(f0, f1, len, vol, type, at = 0) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02); }
  function zisch(type, f0, f1, len, vol, q = 1, at = 0) { const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.4); s.stop(t + len); }
  const T = {
    knall(r) { const s = Math.min(1.4, r / 55); ton(150, 34, 0.35 + 0.3 * s, 0.6 * s, 'sine'); zisch('lowpass', 2600, 160, 0.4 + 0.35 * s, 0.6 * s, 0.7); zisch('bandpass', 700, 300, 0.12, 0.4, 2, 0.05); },
    wurf() { zisch('bandpass', 500, 1900, 0.2, 0.35, 1.5); ton(260, 520, 0.12, 0.16, 'triangle'); },
    klatsch() { zisch('highpass', 1500, 900, 0.08, 0.6); ton(210, 80, 0.16, 0.5, 'square'); },
    hopp() { ton(330, 190, 0.07, 0.25, 'triangle'); }, sprung() { ton(280, 620, 0.15, 0.16, 'sine'); }, plumps() { ton(150, 70, 0.12, 0.3, 'sine'); },
    platsch(klein) { zisch('lowpass', 2200, 260, klein ? 0.35 : 0.8, klein ? 0.3 : 0.55, 0.8); if (!klein) { ton(500, 90, 0.6, 0.25, 'triangle'); ton(170, 420, 0.12, 0.2, 'sine', 0.55); ton(200, 480, 0.12, 0.15, 'sine', 0.72); } },
    brett() { ton(190, 120, 0.1, 0.4, 'square'); ton(240, 150, 0.1, 0.3, 'square', 0.12); }, brutzel() { zisch('highpass', 3000, 1800, 0.25, 0.12); }, bohren() { for (let i = 0; i < 7; i++) ton(95 + i * 9, 80, 0.09, 0.2, 'sawtooth', i * 0.1); }, versetzt() { ton(300, 1200, 0.2, 0.2, 'sine'); ton(1200, 500, 0.2, 0.12, 'sine', 0.18); },
    kiste() { [523, 659, 880].forEach((f, i) => ton(f, f, 0.12, 0.2, 'triangle', i * 0.08)); }, aua(i) { const f = [520, 330, 420, 280, 600, 370][i] || 400; ton(f, f * 1.5, 0.08, 0.18, 'square'); ton(f * 1.4, f * 0.6, 0.18, 0.14, 'square', 0.08); },
    dran(i) { const f = [392, 440, 494, 587, 659, 740][i]; ton(f, f, 0.1, 0.13, 'triangle'); ton(f * 1.5, f * 1.5, 0.18, 0.13, 'triangle', 0.09); }, tick() { ton(1100, 900, 0.04, 0.14, 'square'); }, knopf() { ton(480, 560, 0.05, 0.12, 'triangle'); },
    steigt() { ton(80, 160, 0.9, 0.35, 'sawtooth'); zisch('lowpass', 300, 900, 0.9, 0.3); }, sieg() { [392, 494, 587, 784, 587, 784].forEach((f, i) => ton(f, f, i === 5 ? 0.6 : 0.16, 0.22, 'triangle', i * 0.13)); },
  };
  window.Ton = { an, get mute() { return mute; }, um() { mute = !mute; if (out) out.gain.value = mute ? 0 : 0.8; try { localStorage.setItem('gemuese.mute', mute ? '1' : '0'); } catch (e) { /* egal */ } } };
  for (const k in T) window.Ton[k] = (...a) => { if (!ac || mute || ac.state !== 'running' || ac.currentTime - (zuletzt[k] || -1) < 0.045) return; zuletzt[k] = ac.currentTime; T[k](...a); };
})();
