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
  function rausch(t, laut, höhe, dauer, tief) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    q.buffer = b; f.type = tief ? 'lowpass' : 'bandpass'; f.frequency.value = höhe; g.gain.value = laut;
    q.connect(f).connect(g).connect(ctx.destination); q.start(ctx.currentTime + t);
  }
  const K = {
    zisch: () => rausch(0, 0.35, 5200, 0.5),
    plopp: () => ton(330, 0, 0.09, 0.16, 'sine', 620),
    gar: () => { ton(1050, 0, 0.09, 0.07); ton(1400, 0.08, 0.14, 0.07); },
    kohle: () => { rausch(0, 0.25, 1200, 0.4); ton(200, 0, 0.3, 0.07, 'square', 110); },
    feuer: () => { rausch(0, 0.7, 700, 0.8, true); ton(700, 0, 0.14, 0.09, 'square'); ton(520, 0.16, 0.14, 0.09, 'square'); ton(700, 0.32, 0.14, 0.09, 'square'); },
    puste: () => rausch(0, 0.5, 1800, 0.18),
    kassa: () => { ton(1318, 0, 0.1, 0.12); ton(1760, 0.08, 0.3, 0.12); rausch(0, 0.3, 3000, 0.06); },
    falsch: () => { ton(190, 0, 0.16, 0.12, 'square'); ton(150, 0.17, 0.26, 0.12, 'square'); },
    glocke: () => ton(1568, 0, 0.35, 0.06, 'sine'),
    weg: () => { ton(400, 0, 0.5, 0.14, 'sawtooth', 90); },
    klecks: () => { rausch(0, 0.8, 600, 0.22, true); ton(500, 0, 0.2, 0.15, 'sine', 90); },
    gurr: () => { for (let i = 0; i < 3; i++) ton(420, i * 0.12, 0.1, 0.12, 'sine', 300); },
    strom: () => { ton(320, 0, 0.8, 0.14, 'sawtooth', 40); },
    klick: () => rausch(0, 0.7, 2600, 0.03),
    licht: () => { ton(440, 0, 0.1, 0.1); ton(660, 0.09, 0.2, 0.1); },
    panne: () => { ton(620, 0, 0.12, 0.12, 'square', 320); ton(620, 0.16, 0.18, 0.12, 'square', 240); },
    sing: () => { const f = [784, 880, 988, 1047][Math.floor(Math.random() * 4)]; for (let i = 0; i < 8; i++) ton(f * (i % 2 ? 1.03 : 1), i * 0.1, 0.13, 0.08, 'sawtooth'); },
    laden: () => { for (let i = 0; i < 9; i++) rausch(i * 0.045, 0.4, 900 + i * 60, 0.04); ton(90, 0.42, 0.2, 0.3, 'sine', 50); },
    tick: () => ton(980, 0, 0.05, 0.08),
    müll: () => { rausch(0, 0.5, 900, 0.09); ton(150, 0.02, 0.12, 0.2, 'sine', 80); },
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.16)),
    pleite: () => [392, 370, 349, 262].forEach((f, i) => ton(f, i * 0.24, 0.4, 0.13, 'sawtooth')),
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running') K[n](); } };
})();
