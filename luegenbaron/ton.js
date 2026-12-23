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
    tick: () => ton(720, 0, 0.05, 0.07),
    zu: () => { schlag(0, 0.5, 500, 0.12); ton(240, 0, 0.12, 0.12, 'triangle', 420); },
    ansage: () => ton(330 + Math.random() * 90, 0, 0.13, 0.13, 'square', 300),
    klage: () => { schlag(0, 0.9, 220, 0.2); ton(196, 0, 0.3, 0.2, 'sawtooth', 98); },
    schwur: () => { [392, 494, 587].forEach((f) => ton(f, 0, 0.7, 0.09)); ton(196, 0, 0.8, 0.12); },
    wirbel: () => { for (let t = 0; t < 1.3; t += 0.045) schlag(t, 0.1 + t * 0.22, 260); },
    gold: () => { for (let i = 0; i < 7; i++) ton(1300 + Math.random() * 900, i * 0.06, 0.18, 0.08); },
    steine: () => { for (let i = 0; i < 6; i++) schlag(i * 0.08, 0.7, 180 + Math.random() * 160, 0.1); ton(220, 0.25, 0.5, 0.16, 'sawtooth', 70); },
    verkauft: () => { schlag(0, 0.9, 900, 0.06); schlag(0.18, 0.9, 900, 0.06); [523, 659, 784].forEach((f, i) => ton(f, 0.3 + i * 0.08, 0.24, 0.14)); },
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.18)),
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running') KLANG[n](); } };
})();
