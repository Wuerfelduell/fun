/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  const wecke = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'sine', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t;
    o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(0.001, z + dauer);
    o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function rausch(t, laut, hoehe, dauer, art = 'bandpass', ziel) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), z = ctx.currentTime + t;
    q.buffer = b; f.type = art; f.frequency.setValueAtTime(hoehe, z); if (ziel) f.frequency.exponentialRampToValueAtTime(ziel, z + dauer); g.gain.value = laut;
    q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  const blubb = (t = 0, f = 220) => ton(f, t, 0.09, 0.22, 'sine', f * 2.6);
  const KLANG = {
    tick: () => blubb(0, 380),
    wurf: () => ton(900, 0, 0.32, 0.07, 'sine', 260),
    wasser: () => { rausch(0, 0.5, 1400, 0.28, 'lowpass', 300); blubb(0.12, 180); blubb(0.2, 260); },
    treffer: () => { rausch(0, 1, 900, 0.4, 'lowpass', 90); ton(150, 0, 0.35, 0.4, 'triangle', 45); },
    versenkt: () => { rausch(0, 0.9, 700, 0.6, 'lowpass', 70); ton(420, 0.1, 0.9, 0.14, 'triangle', 70); for (let i = 0; i < 9; i++) blubb(0.4 + i * 0.09, 130 + Math.random() * 200); },
    lauf: () => blubb(0, 150 + Math.random() * 60),
    blitz: () => { for (let i = 0; i < 6; i++) ton(300 + Math.random() * 1500, i * 0.04, 0.05, 0.1, 'sawtooth', 200); },
    brause: () => rausch(0, 0.5, 3200, 0.9, 'bandpass', 1500),
    boing: () => { ton(180, 0, 0.45, 0.3, 'triangle', 620); ton(620, 0.14, 0.3, 0.12, 'sine', 240); },
    ereignis: () => [523, 659, 784].forEach((f, i) => ton(f, i * 0.09, 0.22, 0.13, 'triangle')),
    strudel: () => { rausch(0, 0.6, 300, 1.2, 'bandpass', 1300); ton(300, 0, 1.2, 0.12, 'sine', 70); },
    radar: () => [0, 0.35].forEach((t) => ton(1180, t, 0.5, 0.14)),
    ente: () => { for (const t of [0, 0.2]) { ton(820, t, 0.07, 0.16, 'square', 1250); ton(1250, t + 0.07, 0.09, 0.14, 'square', 700); } },
    petzt: () => [660, 560, 470].forEach((f, i) => ton(f, i * 0.13, 0.15, 0.13, 'triangle')),
    dran: () => { blubb(0, 260); blubb(0.09, 340); },
    nein: () => ton(170, 0, 0.14, 0.16, 'triangle', 120),
    sieg: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.12, 0.3, 0.17, 'triangle')),
  };
  window.Ton = { an(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running') KLANG[n](); } };
})();
