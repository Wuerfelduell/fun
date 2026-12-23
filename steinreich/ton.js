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
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 300) * (1 - i / n) ** 1.6;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = art; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut;
    q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  /* Marimba, wie in der Hotelbar */
  const TON = [262, 330, 392, 440, 523, 440, 392, 330]; let schrittNr = 0;
  const KLANG = {
    schritt: () => { const f = TON[schrittNr++ % 8]; ton(f, 0, 0.16, 0.16, 'sine'); ton(f * 4, 0, 0.05, 0.05, 'sine'); }, schieb: () => { rausch(0, 0.9, 240, 0.34, 'lowpass', 130); ton(70, 0.24, 0.12, 0.3, 'sine', 45); }, nimm: () => { ton(784, 0, 0.09, 0.13); ton(1175, 0.08, 0.2, 0.13); },
    raus: () => { [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.3 + i * 0.07, 0.2, 0.14)); rausch(0.3, 0.3, 4500, 0.2); }, wurf: () => ton(300, 0, 0.32, 0.14, 'sine', 900), roll: () => rausch(0, 0.8, 120, 0.26, 'lowpass', 190), platt: () => { rausch(0, 1, 500, 0.16, 'lowpass', 90); ton(500, 0.05, 0.4, 0.16, 'sawtooth', 70); },
    ballon: () => { for (let i = 0; i < 5; i++) ton(180 + i * 70, i * 0.08, 0.1, 0.13, 'sine', 300 + i * 90); }, plopp: () => { ton(420, 0, 0.1, 0.25, 'sine', 950); rausch(0, 0.25, 2500, 0.06); }, plumps: () => { ton(900, 0, 0.5, 0.13, 'sine', 90); rausch(0.5, 0.8, 200, 0.2, 'lowpass'); }, versenkt: () => { ton(400, 0, 0.45, 0.18, 'sine', 60); rausch(0.42, 1, 160, 0.3, 'lowpass'); },
    spuck: () => { ton(110, 0, 0.35, 0.2, 'sawtooth', 190); rausch(0.3, 0.8, 150, 0.25, 'lowpass'); }, affe: () => { for (let i = 0; i < 4; i++) ton(620 + (i % 2) * 260, i * 0.09, 0.09, 0.09, 'square', 800); }, einsturz: () => { rausch(0, 0.9, 600, 0.6, 'lowpass', 80); }, knacks: () => { for (let i = 0; i < 4; i++) rausch(i * 0.06, 0.4, 2600, 0.03); }, rutsch: () => ton(1100, 0, 0.35, 0.12, 'sine', 240),
    wach: () => { ton(90, 0, 0.7, 0.22, 'sawtooth', 160); for (const t of [0.7, 0.92]) { ton(420, t, 0.13, 0.2, 'sawtooth', 190); rausch(t, 0.3, 900, 0.1); } }, nein: () => { ton(170, 0, 0.1, 0.13, 'square'); ton(130, 0.11, 0.15, 0.13, 'square'); }, dran: () => { ton(587, 0, 0.1, 0.09, 'sine'); ton(880, 0.09, 0.16, 0.09, 'sine'); },
    klick: () => ton(620, 0, 0.05, 0.07), hupe: () => { for (const t of [0, 0.25]) { ton(311, t, t ? 0.5 : 0.16, 0.12, 'square'); ton(392, t, t ? 0.5 : 0.16, 0.12, 'square'); } }, sieg: () => [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => { ton(f, i * 0.12, 0.35, 0.16, 'sine'); ton(f / 2, i * 0.12, 0.3, 0.1); }), aus: () => [392, 370, 349, 262].forEach((f, i) => ton(f, i * 0.26, 0.42, 0.15, 'sawtooth')),
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running' && KLANG[n]) KLANG[n](); } };
})();
