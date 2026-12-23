/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  const wecke = () => { const K = window.AudioContext || window.webkitAudioContext; if (!ctx && K) ctx = new K(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'triangle', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t;
    o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(0.001, z + dauer); o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function rausch(t, laut, f0, dauer, art = 'bandpass', f1 = f0) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), z = ctx.currentTime + t;
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 400) * (1 - i / n) ** 1.3;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = art; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut; q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  /* Singende Säge: ein Ton mit Vibrato, der rauf und runter gleitet */
  function saege(f, t, dauer, laut, ziel) {
    const o = ctx.createOscillator(), v = ctx.createOscillator(), h = ctx.createGain(), g = ctx.createGain(), z = ctx.currentTime + t;
    o.type = 'sine'; o.frequency.setValueAtTime(f, z); o.frequency.exponentialRampToValueAtTime(ziel, z + dauer * 0.6); o.frequency.exponentialRampToValueAtTime(f * 0.9, z + dauer); v.frequency.value = 6.5; h.gain.value = f * 0.025;
    g.gain.setValueAtTime(0.001, z); g.gain.linearRampToValueAtTime(laut, z + dauer * 0.25); g.gain.linearRampToValueAtTime(0.001, z + dauer); v.connect(h).connect(o.frequency); o.connect(g).connect(ctx.destination); o.start(z); v.start(z); o.stop(z + dauer); v.stop(z + dauer);
  }
  const KLANG = {
    klick: () => ton(560, 0, 0.05, 0.07), stell: () => { rausch(0, 0.4, 300, 0.07, 'lowpass'); ton(240, 0.02, 0.1, 0.12); },
    kalt: () => [880, 1108, 1318].forEach((f, i) => ton(f, i * 0.07, 0.12, 0.07, 'sine')), glocke: () => { ton(1568, 0, 0.7, 0.13, 'sine'); ton(3136, 0, 0.3, 0.05, 'sine'); ton(1568, 0.16, 0.6, 0.08, 'sine'); },
    dackel: () => { for (const t of [0, 0.2]) { ton(520, t, 0.11, 0.17, 'sawtooth', 240); rausch(t, 0.25, 1100, 0.08); } }, licht: () => { rausch(0, 0.5, 2600, 0.03); ton(1200, 0.02, 0.05, 0.05, 'square'); },
    salz: () => { for (let i = 0; i < 5; i++) rausch(i * 0.08, 0.3, 6500, 0.05, 'highpass'); }, kaese: () => { ton(170, 0, 0.35, 0.16, 'sawtooth', 95); }, tee: () => { ton(523, 0, 0.18, 0.1); ton(659, 0.12, 0.25, 0.1); },
    saug: () => { rausch(0, 0.55, 500, 0.75, 'bandpass', 2400); ton(120, 0, 0.75, 0.11, 'sawtooth', 340); }, plopp: () => { ton(300, 0, 0.14, 0.25, 'sine', 1300); ton(784, 0.16, 0.14, 0.12); ton(1046, 0.27, 0.3, 0.12); },
    nix: () => { ton(220, 0, 0.18, 0.13, 'square', 200); ton(165, 0.2, 0.35, 0.13, 'square', 140); }, buh: () => { saege(330, 0, 0.8, 0.28, 990); rausch(0, 0.6, 900, 0.3); ton(90, 0, 0.4, 0.3, 'sawtooth', 60); },
    huh: () => saege(440, 0, 0.75, 0.13, 720), rums: () => { rausch(0, 1, 160, 0.3, 'lowpass'); ton(80, 0, 0.25, 0.4, 'square', 45); }, mampf: () => { for (let i = 0; i < 4; i++) rausch(i * 0.14, 0.45, 900 + (i % 2) * 500, 0.09); ton(140, 0.62, 0.3, 0.18, 'sawtooth', 80); },
    boing: () => { ton(160, 0, 0.35, 0.2, 'triangle', 620); }, pfiff: () => { ton(2100, 0, 0.14, 0.09, 'square'); ton(2100, 0.2, 0.35, 0.09, 'square', 2350); }, vision: () => [523, 659, 784, 1046, 1318].forEach((f, i) => ton(f, i * 0.09, 0.5, 0.06, 'sine')),
    sieg: () => [523, 523, 523, 659, 784, 659, 784, 1046].forEach((f, i) => ton(f, [0, 0.14, 0.28, 0.42, 0.66, 0.9, 1.04, 1.2][i], 0.3, 0.14)), aus: () => { for (let i = 0; i < 4; i++) { ton(196, i * 0.5, 0.9, 0.2, 'sine'); ton(392, i * 0.5, 0.5, 0.08, 'sine'); } saege(300, 0.4, 1.4, 0.12, 820); },
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running' && KLANG[n]) KLANG[n](); } };
})();
