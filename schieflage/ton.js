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
  const KLANG = {
    lauf: (n = 1) => { for (let i = 0; i < n; i++) { rausch(i * 0.13, 0.35, 260, 0.06, 'lowpass'); ton(210 + i * 25, i * 0.13, 0.05, 0.07); } }, rutsch: () => ton(500, 0, 0.35, 0.12, 'sine', 1300), klick: () => ton(620, 0, 0.05, 0.07),
    flick: () => { rausch(0, 0.4, 2600, 0.16, 'bandpass', 700); rausch(0.2, 0.6, 240, 0.08, 'lowpass'); }, pump: () => { for (let i = 0; i < 3; i++) { ton(150, i * 0.17, 0.14, 0.18, 'sine', 330); rausch(i * 0.17, 0.25, 900, 0.12); } }, trink: () => { for (let i = 0; i < 4; i++) ton(260 + i * 40, i * 0.1, 0.08, 0.15, 'sine', 420 + i * 50); },
    brems: () => { ton(900, 0, 0.5, 0.07, 'sawtooth', 260); rausch(0, 0.2, 2400, 0.4, 'bandpass', 600); }, zisch: () => rausch(0, 0.5, 5000, 0.5, 'highpass', 1800), suppe: () => { for (let i = 0; i < 5; i++) ton(190 + (i * 97) % 160, i * 0.08, 0.07, 0.13, 'sine', 400); }, schneid: () => { for (const t of [0, 0.13, 0.26]) rausch(t, 0.4, 4200, 0.05); },
    schuss: () => { rausch(0, 0.8, 500, 0.2, 'lowpass', 120); ton(160, 0, 0.25, 0.3, 'sine', 50); ton(700, 0.22, 0.25, 0.12, 'sine', 240); }, kreisch: () => { for (const t of [0, 0.2]) ton(1500, t, 0.17, 0.08, 'sawtooth', 850); }, schieb: () => { rausch(0, 0.4, 300, 0.35, 'bandpass', 180); ton(262, 0.1, 0.3, 0.08); ton(277, 0.12, 0.3, 0.08); },
    fahrt: () => { for (let i = 0; i < 5; i++) ton(72, i * 0.15, 0.12, 0.2, 'triangle', 58); rausch(0, 0.12, 420, 0.9, 'lowpass'); }, ping: () => ton(1180, 0, 0.9, 0.07, 'sine'), rumms: () => { rausch(0, 1, 420, 0.5, 'lowpass', 80); ton(95, 0, 0.5, 0.35, 'sine', 38); ton(610, 0.05, 0.5, 0.05, 'square', 590); }, bumm: () => { rausch(0, 1.1, 900, 0.8, 'lowpass', 60); ton(75, 0, 0.7, 0.4, 'sine', 28); },
    perle: () => [880, 1175, 1568].forEach((f, i) => ton(f, i * 0.08, 0.25, 0.1)), luft: () => { for (let i = 0; i < 6; i++) ton(420 + i * 110, i * 0.06, 0.08, 0.1, 'sine', 700 + i * 120); }, brizzel: () => { for (let i = 0; i < 6; i++) ton(i % 2 ? 1900 : 1300, i * 0.04, 0.04, 0.07, 'square'); }, wal: () => { ton(190, 0, 0.7, 0.18, 'sine', 330); ton(330, 0.6, 0.8, 0.18, 'sine', 140); },
    knack: () => { rausch(0, 0.6, 1500, 0.05); rausch(0.09, 0.5, 1100, 0.07); ton(170, 0.1, 0.35, 0.06, 'sawtooth', 120); }, plitsch: () => { rausch(0, 0.4, 2600, 0.4, 'bandpass', 900); ton(900, 0.05, 0.12, 0.08, 'sine', 400); }, schwapp: () => rausch(0, 0.5, 350, 0.7, 'bandpass', 900), kipp: () => { ton(620, 0, 0.7, 0.14, 'triangle', 150); for (let i = 0; i < 6; i++) rausch(0.45 + i * 0.08, 0.35, 2600 - i * 300, 0.06); },
    rollt: () => { [262, 330, 311, 392, 277, 466].forEach((f, i) => ton(f, i * 0.07, 0.3, 0.1)); rausch(0.4, 0.6, 260, 0.2, 'lowpass'); }, sieg: () => [392, 392, 523, 659, 587, 659, 784].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.15)), aus: () => { [392, 370, 349, 262].forEach((f, i) => ton(f, i * 0.26, 0.42, 0.14, 'sawtooth')); for (let i = 0; i < 8; i++) ton(300 - i * 20, 1.1 + i * 0.1, 0.08, 0.1, 'sine', 480); },
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n, x) { if (an && ctx && ctx.state === 'running') KLANG[n](x); } };
})();
