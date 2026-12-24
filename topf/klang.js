/* Geräusche, alle im Browser erzeugt. Der Topf summt beim Ziehen: je höher er ist, desto tiefer, je größer die Not, desto schiefer. */
(() => {
  let ac = null, aus = false, rausch = null, summ = null;
  const da = () => {
    if (aus) return null;
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      rausch = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const huelle = (v, t, an, dauer) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + an); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); g.connect(ac.destination); return g; };
  function ton(t, f, v, dauer, art = 'sine', bis) { const o = ac.createOscillator(); o.type = art; o.frequency.setValueAtTime(f, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer); o.connect(huelle(v, t, 0.006, dauer)); o.start(t); o.stop(t + dauer + 0.05); }
  function zisch(t, v, f, dauer, bis, an = 0.005) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = rausch; s.loop = true; b.type = 'lowpass'; b.frequency.setValueAtTime(f, t); if (bis) b.frequency.exponentialRampToValueAtTime(bis, t + dauer); s.connect(b).connect(huelle(v, t, an, dauer)); s.start(t, Math.random() * 0.5); s.stop(t + dauer + 0.05); }
  const glocke = (t, f, v = 0.14) => { ton(t, f, v, 1.1); ton(t, f * 2.76, v * 0.35, 0.6); ton(t, f * 5.4, v * 0.12, 0.25); };
  const laut = {
    kerbe(t, i = 0) { ton(t, 300 * 1.0595 ** i, 0.12, 0.14, 'triangle'); },
    platsch(t) { zisch(t, 0.7, 1800, 0.5, 120); ton(t, 150, 0.4, 0.4, 'sine', 45); zisch(t + 0.16, 0.4, 900, 0.35, 150); ton(t + 0.5, 330, 0.12, 0.5, 'sawtooth', 110); },
    schneid(t) { zisch(t, 0.25, 6000, 0.22, 2500, 0.05); ton(t + 0.2, 90, 0.2, 0.15, 'sine', 60); },
    foehn(t) { zisch(t, 0.35, 1300, 1.1, 1000, 0.2); ton(t, 190, 0.04, 1.1, 'sawtooth', 205); },
    kling(t, i = 0) { glocke(t, 440 * [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5][i % 8]); },
    stern(t, i = 0) { glocke(t, [523, 659, 784][i], 0.18); },
    dran(t) { ton(t, 520, 0.08, 0.1, 'triangle'); ton(t + 0.08, 690, 0.08, 0.14, 'triangle'); },
    tipp(t) { ton(t, 240, 0.08, 0.06, 'triangle'); },
    ende(t) { [392, 494, 587, 784, 587, 784].forEach((f, i) => glocke(t + i * 0.14, f, 0.13)); },
    oje(t) { ton(t, 300, 0.12, 0.3, 'triangle', 270); ton(t + 0.28, 220, 0.12, 0.5, 'triangle', 180); },
  };
  window.Klang = {
    spiel(n, x) { if (da()) laut[n](ac.currentTime + 0.01, x); },
    /** Summen beim Ziehen, h: Höhe in cm, q: Not. summen(null) hört auf. */
    summen(h, q) {
      if (h === null) { if (summ) { const s = summ; summ = null; s.g.gain.setTargetAtTime(0, ac.currentTime, 0.05); s.a.stop(ac.currentTime + 0.4); s.b.stop(ac.currentTime + 0.4); } return; }
      if (!da()) return;
      if (!summ) { const g = ac.createGain(), a = ac.createOscillator(), b = ac.createOscillator(); g.gain.value = 0; a.type = 'triangle'; b.type = 'sine'; a.connect(g); b.connect(g); g.connect(ac.destination); a.start(); b.start(); summ = { g, a, b }; }
      const t = ac.currentTime, f = 420 - Math.min(26, h) * 10, w = Math.max(0, q - 0.55);
      summ.g.gain.setTargetAtTime(0.07, t, 0.05); summ.a.frequency.setTargetAtTime(f, t, 0.04);
      summ.b.frequency.setTargetAtTime(f * (1 + w * 0.16) + Math.sin(t * 40) * w * 60, t, 0.01);
    },
    get aus() { return aus; }, set aus(v) { aus = v; if (v) this.summen(null); },
  };
})();
