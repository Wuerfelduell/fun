/* Geräusche, alle im Browser erzeugt. Die Nägel klingen nach oben hin höher, so hört man die Kugel fallen. */
(() => {
  let ac = null, aus = false, rausch = null, viele = 0;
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
  function ton(t, f, v, dauer, art = 'sine', bis) { const o = ac.createOscillator(); o.type = art; o.frequency.setValueAtTime(f, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer); o.connect(huelle(v, t, 0.004, dauer)); o.start(t); o.stop(t + dauer + 0.05); }
  function zisch(t, v, f, dauer, bis, an = 0.004, art = 'lowpass') { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = rausch; s.loop = true; b.type = art; b.frequency.setValueAtTime(f, t); if (bis) b.frequency.exponentialRampToValueAtTime(bis, t + dauer); s.connect(b).connect(huelle(v, t, an, dauer)); s.start(t, Math.random() * 0.5); s.stop(t + dauer + 0.05); }
  const LEITER = [1, 1.125, 1.25, 1.5, 1.667];
  const laut = {
    nagel(t, y = 200) { const s = Math.round((340 - y) / 22), f = 392 * LEITER[((s % 5) + 5) % 5] * 2 ** Math.floor(s / 5); ton(t, f, 0.1, 0.28, 'triangle'); ton(t, f * 3.1, 0.03, 0.09); },
    holz(t) { ton(t, 210, 0.2, 0.09, 'triangle', 120); zisch(t, 0.1, 900, 0.05); },
    pilz(t) { ton(t, 160, 0.25, 0.3, 'square', 640); },
    klebt(t) { ton(t, 420, 0.2, 0.25, 'sine', 90); zisch(t, 0.15, 700, 0.2, 200); },
    akku(t) { ton(t, 500, 0.08, 0.5, 'sawtooth', 60); },
    quirl(t) { ton(t, 300, 0.1, 0.08, 'square', 420); },
    ruettel(t) { for (let i = 0; i < 4; i++) { ton(t + i * 0.06, 90, 0.3, 0.07, 'square', 60); zisch(t + i * 0.06, 0.2, 500, 0.06); } },
    fach(t) { ton(t, 130, 0.4, 0.2, 'sine', 70); zisch(t, 0.2, 1200, 0.1, 300); },
    nuss(t, i = 0) { ton(t, 620 + i * 60, 0.12, 0.07, 'triangle'); zisch(t, 0.12, 3200, 0.03, 0, 0.002, 'bandpass'); },
    tafel(t) { for (let i = 0; i < 9; i++) zisch(t + i * 0.045 + Math.random() * 0.015, 0.16, 2400, 0.03, 0, 0.002, 'bandpass'); },
    ratsche(t) { for (let i = 0; i < 6; i++) { zisch(t + i * 0.05, 0.22, 1800, 0.03, 0, 0.002, 'bandpass'); ton(t + i * 0.05, 180 + i * 14, 0.08, 0.04, 'square'); } },
    zange(t) { ton(t, 900, 0.12, 0.12, 'sawtooth', 200); zisch(t + 0.08, 0.3, 3000, 0.08); },
    pfand(t) { ton(t, 330, 0.14, 0.2, 'triangle', 300); ton(t + 0.18, 262, 0.14, 0.2, 'triangle', 240); ton(t + 0.36, 196, 0.16, 0.5, 'triangle', 150); },
    gewinn(t, n = 5) { const k = Math.min(14, 3 + n / 4); for (let i = 0; i < k; i++) { ton(t + i * 0.07, 784 * LEITER[i % 5] * (i > 4 ? 2 : 1), 0.1, 0.22, 'triangle'); zisch(t + i * 0.07, 0.07, 5000, 0.03, 0, 0.002, 'bandpass'); } },
    nix(t) { ton(t, 247, 0.14, 0.25, 'triangle', 233); ton(t + 0.25, 185, 0.14, 0.5, 'triangle', 150); },
    dran(t) { ton(t, 523, 0.08, 0.1, 'triangle'); ton(t + 0.08, 659, 0.08, 0.14, 'triangle'); },
    tipp(t) { ton(t, 260, 0.08, 0.06, 'triangle'); },
    elster(t) { for (const d of [0, 0.13, 0.26]) ton(t + d, 1300, 0.1, 0.09, 'sawtooth', 700); },
    ende(t) { [392, 494, 587, 784, 587, 784, 988].forEach((f, i) => { ton(t + i * 0.13, f, 0.13, 0.5, 'triangle'); ton(t + i * 0.13, f / 2, 0.08, 0.4); }); },
  };
  window.Klang = {
    /* Nie mehr als ein paar Töne im selben Augenblick, sonst scheppert der Handylautsprecher. */
    spiel(n, x) { if (viele > 5 || !da()) return; viele++; setTimeout(() => viele--, 60); laut[n](ac.currentTime + 0.01, x); },
    get aus() { return aus; }, set aus(v) { aus = v; },
  };
})();
