/* Geräusche aus dem Synthesizer. */
(function () {
  'use strict';
  let ac = null, aus = null, rausch = null, stumm = false; try { stumm = localStorage.getItem('darts.stumm') === '1'; } catch (e) { /* ohne Speicher */ }
  function an() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); aus = ac.createGain(); aus.gain.value = 0.8; const c = ac.createDynamicsCompressor(); aus.connect(c); c.connect(ac.destination);
    rausch = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function ton(f0, f1, len, v, typ = 'sine', ab = 0) { const t = ac.currentTime + ab, o = ac.createOscillator(), g = ac.createGain(); o.type = typ; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(aus); o.start(t); o.stop(t + len + 0.02); }
  function zisch(typ, f0, f1, len, v, q = 1, ab = 0) { const t = ac.currentTime + ab, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rausch; f.type = typ; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(aus); s.start(t, Math.random() * 0.5); s.stop(t + len); }
  const T = {
    ente: () => { for (const ab of [0, 0.13]) { ton(520, 330, 0.09, 0.35, 'sawtooth', ab); zisch('bandpass', 900, 700, 0.08, 0.2, 4, ab); } }, torte: () => { zisch('lowpass', 900, 200, 0.16, 0.7); for (let i = 0; i < 3; i++) zisch('bandpass', 800, 1200, 0.06, 0.25, 2.5, 0.25 + i * 0.14); },
    bumm: () => { zisch('lowpass', 1800, 60, 0.9, 1); ton(110, 30, 0.7, 0.8); }, joker: () => { ton(520, 780, 0.09, 0.2, 'triangle'); ton(780, 1040, 0.14, 0.2, 'triangle', 0.09); }, leben: () => [330, 262, 196].forEach((f, i) => ton(f, f * 0.94, 0.2, 0.22, 'triangle', 0.3 + i * 0.14)),
    puls: () => { ton(72, 46, 0.12, 0.5); ton(64, 42, 0.12, 0.35, 'sine', 0.15); },
    wurf: () => zisch('bandpass', 700, 2600, 0.2, 0.3, 1.2),
    treffer: () => { ton(190, 80, 0.12, 0.6, 'triangle'); zisch('lowpass', 1800, 400, 0.07, 0.6); },
    wand: () => { ton(320, 150, 0.09, 0.4, 'square'); zisch('bandpass', 1200, 500, 0.12, 0.5); [294, 233].forEach((f, i) => ton(f, f * 0.94, 0.2, 0.15, 'triangle', 0.15 + i * 0.16)); },
    gut: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, f, i === 3 ? 0.4 : 0.12, 0.2, 'triangle', 0.1 + i * 0.08)),
    raus: () => { ton(900, 300, 0.12, 0.35, 'square'); [700, 480, 610, 420].forEach((f, i) => ton(f, f * 0.8, 0.06, 0.2, 'triangle', 0.2 + i * 0.09)); },
    ballon: () => { zisch('highpass', 900, 3000, 0.11, 0.9, 0.7); ton(500, 90, 0.08, 0.5, 'square'); },
    maul: () => { ton(240, 90, 0.12, 0.45, 'square'); for (let i = 0; i < 3; i++) zisch('bandpass', 700, 1300, 0.07, 0.35, 2.5, 0.22 + i * 0.16); for (let i = 0; i < 6; i++) ton(118 - i * 5, 84 - i * 3, 0.055, 0.25, 'sawtooth', 0.8 + i * 0.045); },
    maus: () => { ton(1700, 2500, 0.08, 0.2); ton(1900, 2700, 0.1, 0.2, 'sine', 0.12); }, loch: () => ton(620, 110, 0.45, 0.25),
    kuckuck: () => { ton(740, 735, 0.22, 0.3); ton(587, 583, 0.35, 0.3, 'sine', 0.28); }, autsch: () => ton(520, 140, 0.35, 0.3, 'sawtooth'),
    wasser: () => { for (let i = 0; i < 4; i++) ton(260 + i * 40, 520 + i * 40, 0.09, 0.25, 'sine', i * 0.13); }, knopf: () => ton(520, 640, 0.06, 0.2, 'triangle'),
    dran: () => { ton(440, 440, 0.09, 0.12, 'triangle'); ton(660, 660, 0.14, 0.12, 'triangle', 0.08); }, sieg: () => [392, 494, 587, 784, 587, 784].forEach((f, i) => ton(f, f, i === 5 ? 0.6 : 0.15, 0.22, 'triangle', i * 0.13)),
  };
  window.Ton = { an, get stumm() { return stumm; }, wechseln() { stumm = !stumm; try { localStorage.setItem('darts.stumm', stumm ? '1' : '0'); } catch (e) { /* egal */ } }, spiel(n) { if (ac && !stumm && ac.state === 'running' && T[n]) T[n](); } };
})();
