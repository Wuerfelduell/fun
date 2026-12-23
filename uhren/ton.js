/* Geräusche aus dem Synthesizer: Ticken, Klicken, Glocken, Kuckuck. */
(function () {
  'use strict';
  let ac = null, out = null, rausch = null, stumm = false; try { stumm = localStorage.getItem('uhren.stumm') === '1'; } catch (e) { /* ohne Speicher */ }
  function an() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = stumm ? 0 : 0.8; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
    rausch = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const da = () => ac && !stumm && ac.state === 'running';
  function ton(f0, f1, len, laut, art, ab) {
    const t = ac.currentTime + (ab || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = art || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function zisch(f0, len, laut, q, ab) {
    const t = ac.currentTime + (ab || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rausch; f.type = 'bandpass'; f.Q.value = q || 2; f.frequency.value = f0;
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.8); s.stop(t + len);
  }
  const lied = (l, schritt, laut, art) => { if (da()) l.forEach((f, i) => ton(f, f, i === l.length - 1 ? 0.6 : schritt * 1.3, laut, art || 'triangle', i * schritt)); };
  const glocke = (f, ab, laut) => [1, 2.4, 3.9, 5.4].forEach((m, i) => ton(f * m, f * m, 1.5 / (i + 1), laut / (i + 1), 'sine', ab));
  const EIGEN = {
    kuckuck() { ton(740, 735, 0.2, 0.3, 'triangle'); ton(587, 582, 0.35, 0.3, 'triangle', 0.27); }, glocke() { glocke(392, 0, 0.3); glocke(392, 0.5, 0.25); },
    hahn() { [[520, 700, 0.1, 0], [700, 760, 0.12, 0.13], [760, 1050, 0.3, 0.28], [1000, 420, 0.5, 0.6]].forEach(a => ton(a[0], a[1], a[2], 0.16, 'sawtooth', a[3])); },
    herz() { lied([1047, 1319, 1568, 1319, 2093], 0.13, 0.16, 'sine'); }, mond() { lied([523, 659, 988], 0.18, 0.15, 'sine'); }, sonne() { lied([659, 880, 1319], 0.1, 0.16); },
    datum() { zisch(1500, 0.05, 0.7); ton(330, 660, 0.18, 0.2, 'triangle', 0.08); }, sekunde() { for (let i = 0; i < 5; i++) zisch(i % 2 ? 3200 : 2600, 0.04, 0.6, 5, i * 0.11); },
  };
  window.Ton = {
    an, get stumm() { return stumm; }, ruhe(q) { if (ac) q ? ac.suspend() : ac.resume(); },
    um() { stumm = !stumm; if (out) out.gain.value = stumm ? 0 : 0.8; try { localStorage.setItem('uhren.stumm', stumm ? '1' : '0'); } catch (e) { /* egal */ } },
    tick(tock, laut) { if (da()) { zisch(tock ? 2300 : 3100, 0.035, laut || 0.12, 6); ton(tock ? 900 : 1150, 700, 0.02, (laut || 0.12) * 0.5, 'square'); } },
    tipp() { if (da()) ton(760, 620, 0.05, 0.12, 'triangle'); },
    sitzt() { if (da()) { zisch(2400, 0.05, 0.6, 3); ton(420, 380, 0.09, 0.3, 'triangle', 0.03); } },
    kratz() { if (da()) zisch(1700 + Math.random() * 900, 0.03, 0.2, 4); },
    weg() { if (da()) { ton(500, 2400, 0.16, 0.25, 'triangle'); for (let i = 0; i < 5; i++) { zisch(3600, 0.05, 0.4 / (i + 1), 8, 0.42 + i * (0.2 - i * 0.025)); ton(2600, 2500, 0.06, 0.12 / (i + 1), 'sine', 0.42 + i * (0.2 - i * 0.025)); } } },
    klemmt() { if (da()) { zisch(700, 0.3, 0.8, 1.5); ton(180, 70, 0.35, 0.4, 'sawtooth'); } },
    aufziehen() { if (da()) for (let i = 0; i < 9; i++) zisch(1800 + i * 90, 0.03, 0.5, 5, i * 0.07); },
    werk(art) { if (da()) EIGEN[art](); }, verkehrt() { lied([392, 370, 330, 247], 0.14, 0.16, 'sawtooth'); },
    magnet() { if (da()) ton(110, 55, 0.8, 0.4, 'sawtooth'); }, gut() { lied([587, 880], 0.07, 0.16); }, schief() { lied([311, 220], 0.12, 0.16); },
    dran(i) { lied([[392, 587], [440, 659], [494, 740], [587, 880], [659, 988], [698, 1047]][i] || [440], 0.08, 0.1); }, sieg() { lied([392, 494, 587, 784, 587, 784], 0.13, 0.22); },
  };
})();
