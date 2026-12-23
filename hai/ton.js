/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  const wecke = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'triangle', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t;
    o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(0.001, z + dauer);
    o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function schlag(t, laut, höhe, dauer = 0.05) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    q.buffer = b; f.type = 'bandpass'; f.frequency.value = höhe; f.Q.value = 1; g.gain.value = laut;
    q.connect(f).connect(g).connect(ctx.destination); q.start(ctx.currentTime + t);
  }
  const KLANG = {
    tick: () => ton(720, 0, 0.05, 0.06),
    blub: () => ton(260 + Math.random() * 120, 0, 0.09, 0.12, 'sine', 620),
    wurf: () => { for (let i = 0; i < 6; i++) schlag(i * 0.07 + Math.random() * 0.02, 0.6, 900 + Math.random() * 900, 0.04); },
    kies: () => { for (let i = 0; i < 6; i++) schlag(i * 0.04, 0.45, 2200 + Math.random() * 1800, 0.05); },
    biet: () => { ton(392, 0, 0.1, 0.14, 'square'); ton(523, 0.07, 0.12, 0.12, 'square'); },
    raus: () => ton(300, 0, 0.22, 0.14, 'triangle', 130),
    hammer: () => { schlag(0, 0.9, 700, 0.07); schlag(0.32, 0.9, 700, 0.07); schlag(0.72, 1.4, 420, 0.14); },
    bau: () => { for (let i = 0; i < 3; i++) schlag(i * 0.13, 0.9, 500 + i * 160, 0.07); ton(660, 0.4, 0.2, 0.13); },
    biss: () => { ton(98, 0, 0.28, 0.24, 'sawtooth'); ton(104, 0.3, 0.28, 0.24, 'sawtooth'); schlag(0.62, 1.3, 1500, 0.09); },
    karte: () => { schlag(0, 0.5, 600, 0.05); ton(520, 0.05, 0.25, 0.12, 'sine', 880); },
    gut: () => [523, 659, 784].forEach((f, i) => ton(f, i * 0.08, 0.22, 0.14)),
    schlecht: () => [392, 330, 247].forEach((f, i) => ton(f, i * 0.12, 0.26, 0.14, 'triangle')),
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.18)),
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running') KLANG[n](); } };
})();
