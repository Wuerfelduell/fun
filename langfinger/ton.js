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
  /* Auf Zehenspitzen gezupft, wie im Trickfilm */
  const ZUPF = [196, 233, 220, 262, 247, 294, 277, 330];
  const KLANG = {
    schleich: (n = 1) => { for (let i = 0; i < n; i++) ton(ZUPF[i % 8], i * 0.13, 0.13, 0.14, 'triangle'); }, tapp: () => { rausch(0, 0.35, 240, 0.07, 'lowpass'); rausch(0.12, 0.3, 200, 0.07, 'lowpass'); },
    tarn: () => { ton(180, 0, 0.16, 0.16, 'sine', 720); ton(980, 0.15, 0.09, 0.09); }, hm: () => { ton(150, 0, 0.16, 0.16, 'sawtooth', 135); ton(140, 0.2, 0.3, 0.16, 'sawtooth', 215); },
    pfiff: () => { ton(1500, 0, 0.18, 0.1, 'sine', 2300); ton(2300, 0.2, 0.3, 0.1, 'sine', 1300); }, nimm: () => { ton(520, 0, 0.08, 0.13); ton(780, 0.07, 0.16, 0.13); }, kasse: () => { ton(1050, 0, 0.1, 0.1, 'square'); ton(1400, 0.09, 0.3, 0.1, 'square'); rausch(0, 0.3, 4200, 0.18); },
    dreh: () => { for (let i = 0; i < 6; i++) rausch(i * 0.045, 0.35, 3300, 0.02); }, falsch: () => { rausch(0.27, 0.7, 700, 0.12); ton(110, 0.27, 0.2, 0.2, 'square', 80); }, offen: () => { rausch(0.27, 0.6, 1500, 0.06); ton(660, 0.32, 0.14, 0.14); ton(990, 0.44, 0.3, 0.14); },
    alarm: () => { for (let i = 0; i < 6; i++) ton(i % 2 ? 1040 : 880, i * 0.09, 0.09, 0.11, 'square'); }, trill: () => { for (let i = 0; i < 9; i++) ton(2100 + (i % 2) * 260, i * 0.045, 0.05, 0.09, 'square'); }, wuff: () => { for (const t of [0, 0.22]) { ton(420, t, 0.13, 0.2, 'sawtooth', 190); rausch(t, 0.3, 900, 0.1); } },
    schaum: () => { rausch(0, 0.6, 3800, 0.5, 'highpass', 1500); ton(700, 0.35, 0.45, 0.14, 'sine', 130); }, kreisch: () => { ton(1300, 0, 0.16, 0.09, 'sawtooth', 2000); ton(1900, 0.18, 0.3, 0.09, 'sawtooth', 900); }, schieb: () => { rausch(0, 0.35, 500, 0.35, 'bandpass', 900); ton(880, 0.05, 0.12, 0.08, 'square'); }, blitz: () => { rausch(0, 0.4, 5200, 0.12); ton(1800, 0, 0.08, 0.1, 'square'); },
    klick: () => ton(620, 0, 0.05, 0.07), sieg: () => [392, 494, 587, 784, 740, 784, 988].forEach((f, i) => ton(f, i * 0.12, 0.32, 0.15)), aus: () => [330, 311, 294, 220].forEach((f, i) => ton(f, i * 0.26, 0.42, 0.15, 'sawtooth')),
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n, x) { if (an && ctx && ctx.state === 'running') KLANG[n](x); } };
})();
