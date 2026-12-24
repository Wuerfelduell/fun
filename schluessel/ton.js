/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  const wecke = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'triangle', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t; o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(0.0001, z); g.gain.linearRampToValueAtTime(laut, z + Math.min(0.012, dauer / 4)); g.gain.exponentialRampToValueAtTime(0.0008, z + dauer); o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function rausch(t, laut, f0, dauer, f1 = f0, q = 1.2) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), z = ctx.currentTime + t; for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 300) * (1 - i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut; s.connect(f).connect(g).connect(ctx.destination); s.start(z);
  }
  const KLANG = {
    tipp: () => ton(620, 0, 0.05, 0.06),
    ritsch: () => rausch(0, 0.35, 2600, 0.09, 3800, 3),
    stufe: () => { rausch(0, 0.5, 3000, 0.12, 1500, 2); ton(240, 0.02, 0.09, 0.14, 'square', 180); },
    broesel: () => { for (let i = 0; i < 6; i++) rausch(i * 0.05, 0.5, 900 + Math.random() * 900, 0.06); ton(120, 0, 0.2, 0.2, 'sine', 60); },
    rein: () => { for (let i = 0; i < 5; i++) ton(700 + i * 60, i * 0.055, 0.03, 0.07, 'square'); },
    klick: () => { rausch(0, 0.7, 3200, 0.04); ton(1250, 0.02, 0.12, 0.16); ton(1870, 0.1, 0.35, 0.13, 'sine'); },
    flach: () => { ton(170, 0, 0.12, 0.22, 'square', 120); ton(150, 0.15, 0.14, 0.2, 'square', 100); },
    tief: () => { ton(700, 0, 0.4, 0.16, 'sawtooth', 110); rausch(0.36, 0.7, 380, 0.16, 180); ton(240, 0.62, 0.12, 0.13, 'sine', 420); },
    hoer: () => { for (const t of [0, 0.42]) { ton(95, t, 0.11, 0.35, 'sine', 60); ton(85, t + 0.14, 0.13, 0.28, 'sine', 50); } },
    kaffee: () => { rausch(0, 0.4, 700, 0.35, 1500, 4); ton(520, 0.4, 0.1, 0.09); ton(780, 0.5, 0.18, 0.09); },
    gold: () => [880, 1175, 1568].forEach((f, i) => ton(f, i * 0.06, 0.3, 0.09, 'sine')),
    zinn: () => rausch(0, 0.45, 5200, 0.5, 2400, 1),
    tuer: () => { rausch(0, 0.8, 900, 0.07); ton(210, 0.12, 0.7, 0.06, 'sawtooth', 420); [523, 659, 784].forEach((f, i) => ton(f, 0.75 + i * 0.09, 0.3, 0.11)); },
    miau: () => { ton(520, 0, 0.16, 0.09, 'sawtooth', 860); ton(860, 0.15, 0.3, 0.09, 'sawtooth', 420); },
    dran: () => { ton(523, 0, 0.1, 0.06); ton(698, 0.09, 0.16, 0.06); },
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.12)),
    schade: () => [440, 392, 330, 262].forEach((f, i) => ton(f, i * 0.18, 0.3, 0.1)),
  };
  window.Ton = { setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running') KLANG[n](); } };
})();
