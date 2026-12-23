/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  try { an = localStorage.getItem('kippvier.ton') !== '0'; } catch (e) { /* ohne Speicher: an */ }
  const wecke = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  addEventListener('pointerdown', wecke, true);
  function ton(f, t, dauer, laut, art = 'triangle', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t;
    o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(0.001, z + dauer);
    o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function rauschen(t, laut, von, nach, dauer) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), z = ctx.currentTime + t;
    q.buffer = b; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(von, z); f.frequency.exponentialRampToValueAtTime(nach, z + dauer); g.gain.value = laut;
    q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  const KLANG = {
    tick: () => ton(620, 0, 0.04, 0.05),
    klack: (wucht = 1) => { const f = 300 + Math.random() * 160; ton(f, 0, 0.07, 0.05 + 0.13 * wucht, 'triangle', f * 0.6); ton(f * 4.1, 0, 0.025, 0.05 * wucht, 'square'); },
    kippen: () => { rauschen(0, 0.5, 260, 900, 0.42); ton(150, 0, 0.35, 0.12, 'sawtooth', 70); },
    vierer: (kette = 1) => [0, 4, 7, 12].forEach((h, i) => ton(392 * 2 ** ((h + (kette - 1) * 3) / 12), i * 0.075, 0.26, 0.16)),
    platzen: () => { for (let i = 0; i < 4; i++) ton(700 + i * 160, i * 0.035, 0.09, 0.13, 'sine', 1500 + i * 160); },
    joker: () => [1047, 1319, 1568, 2093].forEach((f, i) => ton(f, i * 0.05, 0.16, 0.07, 'sine')),
    platsch: () => { ton(240, 0, 0.12, 0.2, 'sine', 90); rauschen(0, 0.25, 900, 300, 0.12); },
    bumm: () => { rauschen(0, 1.6, 420, 60, 0.55); ton(120, 0, 0.45, 0.4, 'triangle', 34); },
    nein: () => ton(150, 0, 0.14, 0.14, 'square', 110),
    sieg: () => [523, 659, 784, 1047, 880, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.17)),
  };
  window.Ton = {
    get an() { return an; },
    setze(v) { an = v; try { localStorage.setItem('kippvier.ton', v ? '1' : '0'); } catch (e) { /* egal */ } },
    spiel(n, x) { if (an && ctx && ctx.state === 'running') KLANG[n](x); },
  };
})();
