/* Geräusche aus dem Synthesizer: Queue, Klacken, Bande, Loch, Prellpilz, Wurmloch. */
(function () {
  'use strict';
  let ac = null, out = null, rausch = null, stumm = false; const zuletzt = {};
  try { stumm = localStorage.getItem('billard.mute') === '1'; } catch (e) { /* ohne Speicher */ }
  function an() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = stumm ? 0 : 0.8;
    const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
    rausch = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function ton(f0, f1, len, laut, form, ab) {
    const t = ac.currentTime + (ab || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = form || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, laut), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function zisch(form, f0, f1, len, laut, q, ab) {
    const t = ac.currentTime + (ab || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = rausch; f.type = form; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(Math.max(0.0002, laut), t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  const ok = (art, pause) => { if (!ac || stumm || ac.state !== 'running') return false; if (art) { if (ac.currentTime - (zuletzt[art] || 0) < pause) return false; zuletzt[art] = ac.currentTime; } return true; };
  window.Ton = {
    an, get stumm() { return stumm; },
    umschalten() { stumm = !stumm; if (out) out.gain.value = stumm ? 0 : 0.8; try { localStorage.setItem('billard.mute', stumm ? '1' : '0'); } catch (e) { /* egal */ } },
    still(q) { if (ac) q ? ac.suspend() : ac.resume(); },
    stoss(p) { if (ok()) { ton(520, 260, 0.05, 0.15 + p * 0.35, 'triangle'); zisch('bandpass', 1800, 900, 0.035, 0.25 + p * 0.4, 1.4); } },
    klack(p) { if (ok('klack', 0.012)) { const v = 0.05 + p * 0.6; ton(2300, 1900, 0.035, v, 'triangle'); ton(3700, 3300, 0.02, v * 0.5); zisch('highpass', 3000, 5000, 0.015, v * 0.5, 0.7); } },
    bande(p) { if (ok('bande', 0.025)) { const v = 0.06 + p * 0.45; ton(150, 85, 0.1, v); zisch('lowpass', 700, 250, 0.07, v, 0.8); } },
    balken(p) { if (ok('bande', 0.025)) { ton(300, 180, 0.09, 0.1 + p * 0.4, 'triangle'); zisch('bandpass', 900, 500, 0.05, 0.1 + p * 0.3, 1.2); } },
    pilz() { if (ok('pilz', 0.03)) { ton(620, 1240, 0.07, 0.22, 'square'); ton(930, 1860, 0.12, 0.12, 'triangle', 0.05); } },
    glas() { if (ok()) { [3100, 4200, 5300, 3700, 4800].forEach((f, i) => ton(f, f * 0.9, 0.09, 0.12, 'triangle', i * 0.028)); zisch('highpass', 4000, 7000, 0.16, 0.3, 0.7); } },
    bombe() { if (ok()) { zisch('lowpass', 1800, 90, 0.7, 0.9, 0.7); ton(140, 38, 0.5, 0.7); } },
    joker() { if (ok()) [523, 698, 932].forEach((f, i) => ton(f, f * 1.02, 0.09, 0.14, 'triangle', i * 0.06)); },
    tor() { if (ok('tor', 0.05)) { ton(300, 1500, 0.16, 0.2); ton(1500, 420, 0.2, 0.14, 'triangle', 0.12); } },
    loch() { if (ok()) { zisch('lowpass', 900, 200, 0.12, 0.5, 0.8); ton(190, 75, 0.16, 0.45); for (let i = 0; i < 4; i++) ton(330 - i * 30, 230 - i * 25, 0.05, 0.16 - i * 0.03, 'triangle', 0.14 + i * 0.07); } },
    gut() { if (ok()) [660, 880].forEach((f, i) => ton(f, f, 0.14, 0.16, 'triangle', 0.1 + i * 0.09)); },
    umzug(scheibe) { if (ok()) scheibe ? zisch('bandpass', 220, 520, 1.1, 0.35, 3) : [0, 0.45].forEach((t, i) => ton(i ? 240 : 520, i ? 620 : 200, 0.28, 0.16, 'sine', t)); },
    dran(i) { if (ok()) { const f = [392, 440, 494, 587][i] || 440; ton(f, f, 0.1, 0.11, 'triangle'); ton(f * 1.5, f * 1.5, 0.16, 0.11, 'triangle', 0.08); } },
    schade() { if (ok()) [311, 277, 208].forEach((f, i) => ton(f, f * 0.94, 0.2, 0.17, 'triangle', i * 0.14)); },
    sieg() { if (ok()) [392, 523, 659, 784, 659, 1047].forEach((f, i) => ton(f, f, i === 5 ? 0.6 : 0.15, 0.2, 'triangle', i * 0.12)); },
  };
})();
