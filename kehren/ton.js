/* Geräusche aus dem Synthesizer: Besen, Ruß, Wolke, Dohle. */
(function () {
  'use strict';
  let ac = null, out = null, rausch = null, stumm = false, schab = null, letzt = 0;
  try { stumm = localStorage.getItem('kehren.stumm') === '1'; } catch (e) { /* ohne Speicher */ }
  function an() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = stumm ? 0 : 0.8; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
    rausch = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function ton(f0, f1, len, laut, art, ab) {
    const t = ac.currentTime + (ab || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = art || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function zisch(art, f0, f1, len, laut, q, ab) {
    const t = ac.currentTime + (ab || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rausch; f.type = art; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  const da = () => ac && !stumm && ac.state === 'running';
  const lied = (l, schritt, laut) => { if (da()) l.forEach((f, i) => ton(f, f, i === l.length - 1 ? 0.5 : schritt * 1.2, laut, 'triangle', i * schritt)); };
  window.Ton = {
    an, get stumm() { return stumm; },
    um() { stumm = !stumm; if (out) out.gain.value = stumm ? 0 : 0.8; try { localStorage.setItem('kehren.stumm', stumm ? '1' : '0'); } catch (e) { /* egal */ } },
    ruhe(q) { if (ac) q ? ac.suspend() : ac.resume(); },
    /** Kratzen beim Kehren: läuft durch, die Lautstärke folgt dem Besen */
    kratzen(v, hart) {
      if (!ac) return; if (!schab) { const s = ac.createBufferSource(); s.buffer = rausch; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9; const g = ac.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); schab = { f, g }; }
      schab.g.gain.setTargetAtTime(Math.min(0.4, v), ac.currentTime, 0.03); schab.f.frequency.setTargetAtTime(hart ? 3400 : 1100, ac.currentTime, 0.05);
    },
    tipp() { if (da()) ton(520, 400, 0.05, 0.13, 'triangle'); },
    plumps(m) { if (da() && ac.currentTime - letzt > 0.05) { letzt = ac.currentTime; zisch('lowpass', 500, 140, 0.09, 0.12 + m * 0.12, 0.7); } },
    warn() { if (da()) { ton(70, 52, 0.35, 0.4, 'sawtooth'); zisch('lowpass', 220, 90, 0.4, 0.3, 1); } },
    wolke() { if (da()) { ton(95, 28, 0.9, 0.9); zisch('lowpass', 1600, 70, 1.3, 1, 0.6); for (let i = 0; i < 3; i++) zisch('bandpass', 900 + i * 300, 400, 0.16, 0.25, 2, 1.1 + i * 0.22); } },
    fund() { lied([784, 988, 1319, 1568], 0.07, 0.17); },
    nest() { if (da()) for (let i = 0; i < 3; i++) { ton(1500, 620, 0.12, 0.2, 'sawtooth', i * 0.14); zisch('bandpass', 2600, 1200, 0.1, 0.2, 3, i * 0.14); } },
    ziegel() { if (da()) { ton(260, 120, 0.1, 0.4); zisch('bandpass', 1700, 500, 0.18, 0.4, 1); } },
    raum() { if (da()) for (let i = 0; i < 3; i++) zisch('bandpass', 1300, 2600, 0.2, 0.32, 1.2, i * 0.28); },
    gut() { lied([587, 880], 0.07, 0.16); }, schief() { lied([311, 220], 0.12, 0.16); }, sauber() { lied([523, 659, 784, 1047], 0.08, 0.18); }, gold() { lied([1047, 1319], 0.06, 0.14); },
    dran(i) { lied([[392, 587], [440, 659], [494, 740], [587, 880], [659, 988], [698, 1047]][i] || [440], 0.08, 0.1); },
    sieg() { lied([392, 494, 587, 784, 587, 784], 0.13, 0.22); }, schade() { lied([330, 294, 233], 0.15, 0.16); },
  };
})();
