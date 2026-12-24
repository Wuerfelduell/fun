/* Geräusche, alle im Browser erzeugt */
(() => {
  let ac = null, aus = false, rausch = null;
  const da = () => { if (aus) return null; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } rausch = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state === 'suspended') ac.resume(); return ac; };
  const huelle = (v, t, an, dauer) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + an); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); g.connect(ac.destination); return g; };
  function zisch(t, v, f, dauer, q = 1, an = 0.004) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = rausch; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(huelle(v, t, an, dauer)); s.start(t, Math.random()); s.stop(t + dauer + 0.05); return b; }
  function ton(t, f, v, dauer, art = 'sine', bis) { const o = ac.createOscillator(); o.type = art; o.frequency.setValueAtTime(f, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer); o.connect(huelle(v, t, 0.008, dauer)); o.start(t); o.stop(t + dauer + 0.05); }
  const laut = {
    schnipp(t) { zisch(t, 0.5, 5200, 0.07, 2); ton(t, 2400, 0.08, 0.05, 'square', 1500); zisch(t + 0.09, 0.6, 3600, 0.1, 2); ton(t + 0.09, 1700, 0.1, 0.07, 'square', 900); },
    brumm(t) { ton(t, 105, 0.13, 0.75, 'sawtooth', 96); ton(t, 212, 0.05, 0.75, 'square', 190); zisch(t, 0.12, 2600, 0.75, 1, 0.05); },
    foehn(t) { const b = zisch(t, 0.42, 700, 2.4, 0.7, 0.35); b.frequency.linearRampToValueAtTime(1500, t + 0.7); b.frequency.linearRampToValueAtTime(600, t + 2.3); ton(t, 170, 0.05, 2.3, 'sawtooth', 210); },
    probe(t) { zisch(t, 0.3, 1100, 0.8, 0.7, 0.1); },
    zaehl(t, i) { ton(t, 420 + i * 9, 0.1, 0.07, 'triangle'); },
    kurz(t) { ton(t, 190, 0.16, 0.16, 'square', 90); },
    aua(t) { ton(t, 520, 0.2, 0.32, 'sawtooth', 210); },
    hicks(t) { ton(t, 300, 0.16, 0.12, 'triangle', 900); },
    nass(t) { for (let i = 0; i < 5; i++) ton(t + i * 0.07, 500 + i * 130, 0.1, 0.1, 'sine', 900 + i * 160); },
    dran(t) { ton(t, 660, 0.09, 0.12, 'triangle'); ton(t + 0.09, 880, 0.09, 0.16, 'triangle'); },
    ende(t) { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(t + i * 0.13, f, 0.14, 0.3, 'triangle')); },
    oje(t) { ton(t, 330, 0.12, 0.3, 'triangle', 300); ton(t + 0.28, 247, 0.12, 0.5, 'triangle', 200); },
  };
  window.Ton = { spiel(n, x) { if (da()) laut[n](ac.currentTime + 0.01, x); }, get aus() { return aus; }, set aus(v) { aus = v; } };
})();
