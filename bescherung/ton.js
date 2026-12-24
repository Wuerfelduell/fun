/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  const wecke = () => { const K = window.AudioContext || window.webkitAudioContext; if (!ctx && K) ctx = new K(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'triangle', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t; o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(0.001, z + dauer); o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function rausch(t, laut, f0, dauer, art = 'bandpass', f1 = f0) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), z = ctx.currentTime + t;
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 300) * (1 - i / n) ** 1.2;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = art; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut; q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  const glocke = (f, t, laut = 0.07, d = 0.9) => { ton(f, t, d, laut, 'sine'); ton(f * 2.76, t, d * 0.5, laut * 0.4, 'sine'); };
  const KLANG = {
    klick: () => ton(560, 0, 0.05, 0.07), schritt: () => rausch(0, 0.3, 900, 0.09, 'bandpass', 500), rutsch: () => rausch(0, 0.32, 2400, 0.34, 'bandpass', 900), schub: () => { ton(190, 0, 0.09, 0.14, 'triangle', 110); rausch(0.02, 0.3, 1800, 0.35, 'bandpass', 700); },
    prall: () => rausch(0, 0.6, 240, 0.12, 'lowpass'), tausch: () => { ton(330, 0, 0.12, 0.1, 'triangle', 620); ton(620, 0.12, 0.14, 0.1, 'triangle', 280); rausch(0.24, 0.5, 220, 0.12, 'lowpass'); }, splitt: () => [0, 0.05, 0.09, 0.15].forEach((t) => rausch(t, 0.25, 3000 + Math.random() * 1500, 0.06)),
    da: () => { [784, 988, 1175, 1568].forEach((f, i) => glocke(f, i * 0.08, 0.06)); }, bruch: () => { rausch(0, 0.5, 5200, 0.25, 'highpass', 3000); [2900, 3700, 2300, 4300].forEach((f, i) => ton(f, i * 0.05, 0.12, 0.05, 'sine')); }, ertappt: () => { ton(620, 0, 0.14, 0.1, 'sawtooth', 900); ton(900, 0.16, 0.34, 0.1, 'sawtooth', 620); },
    nase: () => { ton(880, 0, 0.07, 0.05, 'sine'); ton(1100, 0.09, 0.09, 0.05, 'sine'); }, hicks: () => ton(280, 0, 0.11, 0.12, 'square', 640), wuff: () => { ton(480, 0, 0.08, 0.12, 'sawtooth', 260); ton(500, 0.13, 0.09, 0.12, 'sawtooth', 270); }, pflug: () => { rausch(0, 0.8, 140, 1.1, 'lowpass', 220); [0, 0.3, 0.6].forEach((t) => ton(740, t, 0.14, 0.05, 'square')); },
    ketten: () => [0, 0.08, 0.17].forEach((t) => { ton(1700 + Math.random() * 900, t, 0.06, 0.05, 'square'); rausch(t, 0.3, 200, 0.09, 'lowpass'); }), zurueck: () => ton(700, 0, 0.2, 0.08, 'triangle', 300), dran: () => glocke(988, 0, 0.05, 0.4), nein: () => { ton(230, 0, 0.08, 0.09, 'square'); ton(185, 0.09, 0.12, 0.09, 'square'); },
    sieg: () => { for (let i = 0; i < 9; i++) glocke(i % 2 ? 1568 : 1319, i * 0.13, 0.07, 0.6); [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.3 + i * 0.16, i === 3 ? 0.8 : 0.2, 0.1)); }, aus: () => [392, 370, 349, 330].forEach((f, i) => ton(f, i * 0.32, i === 3 ? 0.9 : 0.3, 0.12, 'sawtooth', i === 3 ? 250 : f)),
  };
  window.Ton = { setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running' && KLANG[n]) KLANG[n](); } };
})();
