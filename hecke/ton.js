/* Stutzig: Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  const wecke = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'triangle', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t; o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(0.0001, z); g.gain.linearRampToValueAtTime(laut, z + Math.min(0.02, dauer / 4)); g.gain.exponentialRampToValueAtTime(0.001, z + dauer); o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function rausch(t, laut, f0, dauer, art = 'bandpass', f1 = f0) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), z = ctx.currentTime + t; for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 200) * (1 - i / n) ** 1.5;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = art; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut; q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  /* Meckern: ein Ton, der schnell an- und ausgeht */
  function meckern() {
    const z = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), z2 = ctx.createOscillator(), h = ctx.createGain(), f = ctx.createBiquadFilter(), d = 0.75;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(430, z); o.frequency.linearRampToValueAtTime(350, z + d); z2.type = 'square'; z2.frequency.value = 13; h.gain.value = 0.05; z2.connect(h).connect(g.gain); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 1.2;
    g.gain.setValueAtTime(0.09, z); g.gain.setValueAtTime(0.09, z + d - 0.1); g.gain.linearRampToValueAtTime(0, z + d); o.connect(f).connect(g).connect(ctx.destination); o.start(z); o.stop(z + d); z2.start(z); z2.stop(z + d - 0.08);
  }
  const KLANG = {
    klick: () => ton(620, 0, 0.05, 0.06),
    dran: () => { ton(440, 0, 0.12, 0.08); ton(587, 0.1, 0.2, 0.08); },
    schnipp: () => { rausch(0, 0.5, 5200, 0.04); ton(2600, 0.02, 0.05, 0.05, 'square', 1500); },
    saege: () => { for (let i = 0; i < 9; i++) ton(105 + (i % 2) * 18, i * 0.07, 0.09, 0.13, 'sawtooth', 90); rausch(0, 0.3, 1800, 0.65); },
    faellt: () => { rausch(0, 0.5, 2600, 0.5, 'bandpass', 500); rausch(0.42, 0.8, 420, 0.25, 'lowpass', 120); },
    giessen: () => { rausch(0, 0.3, 3200, 0.5, 'highpass', 5000); for (let i = 0; i < 6; i++) ton(260 + i * 70, 0.25 + i * 0.05, 0.08, 0.07, 'sine', 420 + i * 80); },
    ziege: () => { meckern(); for (let i = 0; i < 3; i++) rausch(0.75 + i * 0.16, 0.5, 1500, 0.09); },
    nest: () => { for (const t of [0, 0.14, 0.34, 0.44]) ton(2300, t, 0.09, 0.09, 'sine', 3300); },
    fahne: () => { ton(300, 0, 0.06, 0.16, 'square', 180); ton(880, 0.06, 0.18, 0.09); },
    wuchs: () => { for (let i = 0; i < 5; i++) ton(190 + i * 45, i * 0.055, 0.07, 0.05, 'sine', 300 + i * 60); },
    trommel: () => { for (let i = 0; i < 16; i++) rausch(i * 0.05, 0.1 + i * 0.02, 260, 0.06, 'lowpass'); },
    tusch: () => [[392, 0], [523, 0.12], [659, 0.24], [784, 0.36], [1047, 0.36]].forEach(([f, t]) => ton(f, t, 0.5, 0.11)),
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.12)),
    schade: () => [440, 392, 330].forEach((f, i) => ton(f, i * 0.18, 0.3, 0.1)),
  };
  window.Ton = { setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running') KLANG[n](); } };
})();
