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
    klick: () => ton(620, 0, 0.05, 0.07), tritt: () => { rausch(0, 0.35, 700, 0.06); rausch(0.1, 0.25, 900, 0.05); }, seil: () => ton(900, 0, 0.35, 0.07, 'sine', 240),
    haken: () => { for (const t of [0, 0.14, 0.28]) { ton(1700 + t * 900, t, 0.12, 0.12, 'triangle'); rausch(t, 0.35, 2600, 0.04); } }, zieh: () => { for (let i = 0; i < 4; i++) ton(180 + i * 45, i * 0.09, 0.09, 0.13, 'sawtooth'); },
    nimm: () => [523, 659].forEach((f, i) => ton(f, i * 0.09, 0.14, 0.12)), gib: () => { ton(420, 0, 0.4, 0.13, 'sine', 1200); ton(1300, 0.38, 0.12, 0.08, 'sine'); }, da: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.09, 0.22, 0.13)), jause: () => { for (const t of [0, 0.13, 0.26]) rausch(t, 0.4, 1800, 0.07); },
    gut: () => { rausch(0, 0.3, 1200, 0.08); ton(740, 0.12, 0.12, 0.09); }, bricht: () => { rausch(0, 0.8, 1400, 0.18, 'bandpass', 300); ton(300, 0, 0.2, 0.12, 'square', 90); }, fall: () => ton(1250, 0, 0.55, 0.13, 'sine', 210), ruck: () => { ton(110, 0, 0.3, 0.3, 'sine', 55); ton(330, 0.02, 0.35, 0.09, 'triangle', 240); }, reisst: () => { ton(520, 0, 0.12, 0.13, 'square', 760); rausch(0, 0.4, 900, 0.1); },
    plumps: () => { rausch(0, 0.9, 300, 0.25, 'lowpass', 80); ton(120, 0, 0.25, 0.32, 'sine', 42); }, weh: () => { ton(420, 0, 0.16, 0.12, 'sawtooth', 520); ton(500, 0.17, 0.32, 0.12, 'sawtooth', 250); }, loest: () => { for (let i = 0; i < 5; i++) rausch(i * 0.09, 0.3, 1600 - i * 180, 0.06); }, stein: () => { for (let i = 0; i < 6; i++) { rausch(i * 0.09, 0.7, 420 - i * 30, 0.1, 'lowpass'); ton(130 - i * 9, i * 0.09, 0.1, 0.2, 'sine', 50); } },
    lawine: () => { rausch(0, 1, 220, 1.4, 'lowpass', 900); ton(60, 0, 1.2, 0.3, 'sine', 40); }, bock: () => { for (const t of [0, 0.1, 0.2, 0.3]) ton(330 - t * 60, t, 0.08, 0.1, 'sawtooth', 290); }, jodel: () => [523, 784, 523, 880, 659].forEach((f, i) => ton(f, i * 0.15, 0.17, 0.11, 'triangle')), rutsch: () => rausch(0, 0.4, 3000, 0.35, 'bandpass', 1200),
    sieg: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.15)), aus: () => { [392, 370, 349, 262].forEach((f, i) => ton(f, i * 0.26, 0.42, 0.14, 'sawtooth')); rausch(1, 0.6, 200, 0.9, 'lowpass'); },
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n, x) { if (an && ctx && ctx.state === 'running') KLANG[n](x); } };
})();
