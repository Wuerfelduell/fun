/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  const wecke = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'triangle', ziel) { const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t; o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer); g.gain.setValueAtTime(0.0001, z); g.gain.linearRampToValueAtTime(laut, z + Math.min(0.02, dauer / 4)); g.gain.exponentialRampToValueAtTime(0.001, z + dauer); o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer); }
  function rausch(t, laut, f0, dauer, art = 'bandpass', f1 = f0) { const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), z = ctx.currentTime + t; for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 300) * (1 - i / n) ** 1.6; const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = art; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut; q.connect(f).connect(g).connect(ctx.destination); q.start(z); }
  const KLANG = {
    klick: () => ton(620, 0, 0.05, 0.06),
    nimm: () => { ton(210, 0, 0.1, 0.16, 'sine', 330); rausch(0, 0.12, 900, 0.06, 'lowpass'); },
    schiess: () => { rausch(0, 0.5, 1900, 0.2, 'bandpass', 700); ton(120, 0.14, 0.12, 0.3, 'sine', 70); },
    wachs: () => { ton(95, 0, 0.75, 0.13, 'sine', 210); ton(143, 0.05, 0.7, 0.05, 'triangle', 300); },
    raus: () => { rausch(0, 0.35, 800, 0.16, 'bandpass', 2100); for (let i = 0; i < 5; i++) rausch(0.14 + i * 0.045, 0.25, 3000 + i * 500, 0.03); },
    kohle: () => { rausch(0, 0.5, 500, 0.35, 'lowpass', 160); ton(196, 0.05, 0.3, 0.1, 'sawtooth', 110); },
    mampf: () => { for (let i = 0; i < 3; i++) { rausch(i * 0.15, 0.7, 1300 - i * 250, 0.09); ton(180, i * 0.15, 0.08, 0.14, 'sine', 90); } ton(150, 0.55, 0.28, 0.13, 'sawtooth', 75); },
    klatsch: () => { rausch(0, 1.1, 2300, 0.07, 'bandpass', 900); ton(170, 0, 0.09, 0.4, 'sine', 70); },
    zisch: () => rausch(0, 0.55, 5200, 0.9, 'highpass', 2600),
    feuer: () => { rausch(0, 0.7, 260, 0.6, 'lowpass', 900); for (let i = 0; i < 5; i++) rausch(0.1 + i * 0.09, 0.35, 2200, 0.025); },
    papier: () => { rausch(0, 0.25, 4200, 0.09); rausch(0.1, 0.2, 5200, 0.12); },
    dran: () => { ton(523, 0, 0.12, 0.09); ton(784, 0.1, 0.2, 0.09); },
    ja: () => { ton(784, 0, 0.1, 0.09); ton(1047, 0.09, 0.22, 0.1); },
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.13)), schade: () => [440, 392, 330].forEach((f, i) => ton(f, i * 0.18, 0.3, 0.1)),
  };
  window.Ton = { setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running') KLANG[n](); } };
})();
