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
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 400) * (1 - i / n) ** 1.6;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = art; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut;
    q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  const KLANG = {
    wurf: () => { for (let i = 0; i < 7; i++) rausch(i * 0.055 + Math.random() * 0.02, 0.5, 1800 + Math.random() * 1500, 0.05); },
    schritt: () => { rausch(0, 0.5, 300, 0.07, 'lowpass'); rausch(0.13, 0.5, 260, 0.07, 'lowpass'); },
    wasser: () => rausch(0, 0.45, 2600, 0.55, 'bandpass', 900), zisch: () => rausch(0, 0.35, 5200, 0.6, 'highpass', 2500),
    feuer: () => { rausch(0, 0.6, 320, 0.45, 'lowpass', 900); rausch(0.1, 0.2, 2200, 0.08); rausch(0.24, 0.2, 2600, 0.06); },
    ruine: () => { rausch(0, 1, 420, 1, 'lowpass', 90); ton(120, 0, 0.8, 0.4, 'sine', 32); }, rakete: () => { for (let i = 0; i < 4; i++) { ton(500, i * 0.16, 0.14, 0.08, 'sine', 2200); rausch(i * 0.16 + 0.14, 0.4, 1600, 0.25); } },
    griff: () => { ton(420, 0, 0.08, 0.12); ton(560, 0.07, 0.12, 0.12); }, sprung: () => { ton(900, 0, 0.55, 0.1, 'sine', 180); ton(150, 0.55, 0.35, 0.2, 'sine', 420); },
    gerettet: () => { ton(660, 0, 0.12, 0.13); ton(880, 0.1, 0.12, 0.13); ton(1320, 0.2, 0.25, 0.13); }, autsch: () => { ton(330, 0, 0.18, 0.13, 'square', 240); ton(200, 0.2, 0.35, 0.13, 'square', 110); },
    alarm: () => { for (let i = 0; i < 4; i++) ton(i % 2 ? 587 : 440, i * 0.3, 0.29, 0.09, 'square'); }, klick: () => ton(700, 0, 0.05, 0.07),
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.16)), aus: () => [392, 349, 311, 233].forEach((f, i) => ton(f, i * 0.24, 0.4, 0.14)),
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running') KLANG[n](); } };
})();
