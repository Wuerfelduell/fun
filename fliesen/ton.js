/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  const wecke = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'triangle', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t;
    o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(0.001, z + dauer); o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function rausch(t, laut, f0, dauer, art = 'bandpass', f1 = f0) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), z = ctx.currentTime + t;
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 200) * (1 - i / n) ** 1.6;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = art; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut;
    q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  const KLANG = {
    klick: () => ton(720, 0, 0.05, 0.06),
    nimm: () => { ton(1900, 0, 0.09, 0.06, 'sine'); ton(2850, 0.01, 0.07, 0.04, 'sine'); },
    lege: () => { rausch(0, 0.5, 500, 0.09, 'lowpass'); ton(1250, 0, 0.12, 0.1, 'sine'); ton(210, 0.02, 0.1, 0.2, 'sine', 120); },
    klopf: () => { ton(190, 0, 0.08, 0.3, 'sine', 90); ton(190, 0.15, 0.08, 0.25, 'sine', 90); },
    ritz: () => rausch(0, 0.12, 5200, 0.09, 'bandpass', 6400),
    knack: () => { rausch(0, 0.8, 3000, 0.05); ton(1500, 0.01, 0.1, 0.12, 'square', 700); },
    macke: () => { rausch(0, 0.7, 2600, 0.07); rausch(0.06, 0.4, 4200, 0.12); },
    klirr: () => { rausch(0, 0.9, 3400, 0.3); for (let i = 0; i < 6; i++) ton(1700 + Math.random() * 2600, 0.03 + i * 0.05, 0.12, 0.06, 'sine'); },
    miau: () => { ton(520, 0, 0.22, 0.1, 'sawtooth', 900); ton(900, 0.2, 0.36, 0.09, 'sawtooth', 430); },
    muell: () => { rausch(0, 0.8, 900, 0.25, 'lowpass', 300); rausch(0.12, 0.5, 2300, 0.15); },
    dran: () => { ton(523, 0, 0.12, 0.1); ton(784, 0.1, 0.2, 0.1); },
    punkt: () => ton(880, 0, 0.07, 0.06, 'sine'),
    feierabend: () => [659, 784, 1047].forEach((f, i) => ton(f, i * 0.12, 0.35, 0.13)),
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.14)),
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running') KLANG[n](); } };
})();
