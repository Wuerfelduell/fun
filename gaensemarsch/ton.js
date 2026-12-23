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
  const KLANG = {
    klick: () => ton(560, 0, 0.05, 0.07), tapp: () => { rausch(0, 0.22, 300 + Math.random() * 140, 0.05, 'lowpass'); }, zurueck: () => ton(700, 0, 0.2, 0.08, 'triangle', 300),
    fang: () => { ton(392, 0, 0.09, 0.11); ton(587, 0.08, 0.16, 0.11); }, tausch: () => { ton(440, 0, 0.07, 0.09); ton(523, 0.07, 0.07, 0.09); ton(440, 0.14, 0.1, 0.09); }, heim: () => { [523, 659, 784].forEach((f, i) => ton(f, i * 0.07, 0.16, 0.11)); rausch(0.26, 0.6, 180, 0.12, 'lowpass'); },
    zoff: () => { ton(180, 0, 0.35, 0.16, 'sawtooth', 70); rausch(0, 0.4, 500, 0.3, 'lowpass', 150); ton(900, 0.25, 0.22, 0.09, 'square', 1500); }, unfug: () => { ton(330, 0, 0.1, 0.1, 'square', 260); rausch(0.08, 0.6, 900, 0.25, 'bandpass', 300); },
    schnatter: () => [0, 0.13, 0.3].forEach((t) => ton(420 + Math.random() * 80, t, 0.1, 0.09, 'sawtooth', 300)), affe: () => [0, 0.11, 0.22, 0.33].forEach((t, i) => ton(500 + i * 90, t, 0.08, 0.07, 'sine', 760 + i * 90)),
    bahn: () => { [0, 0.16, 0.32, 0.48].forEach((t) => { ton(1480, t, 0.14, 0.09, 'sine'); ton(2220, t, 0.1, 0.04, 'sine'); }); rausch(0.1, 0.7, 160, 1.1, 'lowpass'); }, schluessel: () => { [2400, 3100, 2700].forEach((f, i) => ton(f, i * 0.06, 0.09, 0.05, 'sine')); ton(240, 0.25, 0.4, 0.06, 'sawtooth', 420); },
    dran: () => ton(494, 0, 0.12, 0.07, 'sine'), nein: () => { ton(230, 0, 0.08, 0.09, 'square'); ton(185, 0.09, 0.12, 0.09, 'square'); },
    sieg: () => [392, 392, 523, 523, 659, 659, 784, 1046].forEach((f, i) => ton(f, i * 0.15, i === 7 ? 0.6 : 0.13, 0.13)), aus: () => [392, 370, 349, 330].forEach((f, i) => ton(f, i * 0.32, i === 3 ? 0.9 : 0.3, 0.12, 'sawtooth', i === 3 ? 250 : f)),
  };
  window.Ton = { setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running' && KLANG[n]) KLANG[n](); } };
})();
