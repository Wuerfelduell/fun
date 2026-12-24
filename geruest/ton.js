/* Geräusche, alle im Browser erzeugt */
const Ton = (() => {
  let ac = null, aus = false, rausch = null;
  const da = () => { if (aus) return null; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } rausch = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state === 'suspended') ac.resume(); return ac; };
  const huelle = (v, t, an, dauer) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + an); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); g.connect(ac.destination); return g; };
  const ton = (t, f, v, dauer, art = 'sine', bis) => { const o = ac.createOscillator(); o.type = art; o.frequency.setValueAtTime(f, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer); o.connect(huelle(v, t, 0.004, dauer)); o.start(t); o.stop(t + dauer + 0.05); };
  const zisch = (t, v, f, dauer, q = 1, an = 0.004, bis) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = rausch; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (bis) b.frequency.exponentialRampToValueAtTime(bis, t + dauer); b.Q.value = q; s.connect(b).connect(huelle(v, t, an, dauer)); s.start(t, Math.random()); s.stop(t + dauer + 0.05); };
  /* Ein Rohr klingt mit den Obertönen eines freien Stabes: 1 : 2,76 : 5,40 */
  const rohr = (t, f, v, d) => { ton(t, f, v, d); ton(t, f * 2.76, v * 0.5, d * 0.6); ton(t, f * 5.4, v * 0.25, d * 0.3); zisch(t, v * 0.5, 4000, 0.03); };
  const laut = {
    klopf(t, k) { if (k.t === 'B') { ton(t, 150 + k.k * 30, 0.35, 0.14, 'triangle', 90); zisch(t, 0.3, 500, 0.08); return; } const f = { S: 330, G: 620, D: 470, A: 800 }[k.t] * (1 + Math.min(k.k, 5) * 0.16); rohr(t, f, 0.22, k.k < 0.25 ? 0.12 : 0.3 + Math.min(k.k, 4) * 0.22); if (k.k < 0.25) for (let i = 1; i < 4; i++) rohr(t + i * 0.055, f * (1 - i * 0.02), 0.12 / i, 0.08); },
    zug(t) { zisch(t, 0.3, 1800, 0.22, 3, 0.02, 4200); rohr(t + 0.16, 540, 0.16, 0.25); },
    lade(t) { rohr(t, 420, 0.14, 0.2); rohr(t + 0.07, 380, 0.12, 0.2); ton(t, 90, 0.2, 0.12); },
    knarz(t, s) { ton(t, 92, 0.06 * s, 0.5, 'sawtooth', 70); ton(t + 0.12, 130, 0.05 * s, 0.35, 'sawtooth', 101); },
    klirr(t) { for (let i = 0; i < 3; i++) rohr(t + i * 0.09, 500 + Math.random() * 700, 0.12, 0.25); },
    krach(t) { zisch(t, 0.7, 260, 1.3, 0.6, 0.01); ton(t, 70, 0.4, 0.8, 'triangle', 34); for (let i = 0; i < 16; i++) rohr(t + Math.random() * 1.2, 260 + Math.random() * 1100, 0.13, 0.35); },
    schrei(t) { ton(t, 700, 0.12, 0.7, 'triangle', 240); },
    schritt(t) { for (let i = 0; i < 4; i++) ton(t + i * 0.13, 120, 0.14, 0.06, 'triangle', 80); },
    wind(t) { zisch(t, 0.34, 380, 1.4, 2.2, 0.4, 900); },
    kran(t) { ton(t, 210, 0.05, 0.8, 'sawtooth', 150); ton(t + 0.8, 80, 0.3, 0.2); },
    setz(t) { rohr(t, 460, 0.13, 0.12); ton(t, 120, 0.15, 0.06); },
    dran(t) { ton(t, 587, 0.08, 0.12, 'triangle'); ton(t + 0.09, 784, 0.08, 0.16, 'triangle'); },
    ende(t) { [392, 523, 659, 784, 659, 1047].forEach((f, i) => ton(t + i * 0.12, f, 0.14, 0.3, 'triangle')); },
    jause(t) { for (let i = 0; i < 3; i++) zisch(t + i * 0.17, 0.3, 1500, 0.09, 1.5); },
    pfiff(t) { ton(t, 1500, 0.12, 0.16, 'sine', 2300); ton(t + 0.17, 2300, 0.12, 0.3, 'sine', 1500); },
  };
  return { spiel(n, x) { if (da()) laut[n](ac.currentTime + 0.01, x); }, get aus() { return aus; }, set aus(v) { aus = v; } };
})();
