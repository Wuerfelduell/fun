/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true, zuletzt = 0;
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
    klick: () => ton(560, 0, 0.05, 0.07), pack: () => { rausch(0, 0.5, 260, 0.08, 'lowpass'); ton(200, 0.02, 0.1, 0.13); },
    schieb: () => rausch(0, 0.16, 330 + Math.random() * 160, 0.13, 'bandpass', 260), quietsch: () => ton(900 + Math.random() * 500, 0, 0.09, 0.018, 'sawtooth', 700 + Math.random() * 400),
    rumms: () => { rausch(0, 0.9, 150, 0.18, 'lowpass'); ton(85, 0, 0.16, 0.3, 'square', 55); }, kratz: () => { rausch(0, 0.5, 2600, 0.28, 'bandpass', 1100); rausch(0.05, 0.6, 220, 0.2, 'lowpass'); },
    klirr: () => { rausch(0, 0.5, 5200, 0.35, 'highpass'); [2100, 2800, 3500, 2400, 3900].forEach((f, i) => ton(f, i * 0.045, 0.22, 0.07, 'sine', f * 0.8)); }, miau: () => { ton(520, 0, 0.16, 0.13, 'sawtooth', 980); ton(980, 0.16, 0.34, 0.12, 'sawtooth', 430); },
    glitsch: () => ton(320, 0, 0.45, 0.1, 'sine', 1300), knarz: () => { for (let i = 0; i < 5; i++) ton(130 + i * 14, i * 0.09, 0.09, 0.07, 'sawtooth', 100 + i * 20); }, tuer: () => { ton(420, 0, 0.25, 0.03, 'sawtooth', 620); rausch(0.25, 0.9, 170, 0.16, 'lowpass'); },
    fest: () => { ton(330, 0, 0.08, 0.1, 'square'); ton(247, 0.09, 0.12, 0.1, 'square'); }, drin: () => { ton(523, 0, 0.1, 0.12); ton(784, 0.1, 0.2, 0.12); }, zurueck: () => { ton(900, 0, 0.4, 0.09, 'triangle', 200); ton(200, 0.38, 0.12, 0.12); }, decke: () => rausch(0, 0.4, 700, 0.25, 'lowpass', 300),
    hup: () => { [0, 0.28].forEach((t) => { ton(311, t, 0.22, 0.12, 'sawtooth'); ton(392, t, 0.22, 0.12, 'sawtooth'); }); for (let i = 0; i < 12; i++) rausch(0.7 + i * 0.09, 0.5, 120 + i * 9, 0.1, 'lowpass'); },
    sieg: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => ton(f, [0, 0.13, 0.26, 0.39, 0.6, 0.73, 0.86][i], 0.3, 0.13)), aus: () => [392, 370, 349, 330].forEach((f, i) => ton(f, i * 0.32, i === 3 ? 0.9 : 0.3, 0.12, 'sawtooth', i === 3 ? 250 : f)),
  };
  window.Ton = { setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running' && KLANG[n]) KLANG[n](); }, /** höchstens alle 110 ms, für das Schleifen */ schleif() { const t = performance.now(); if (t - zuletzt > 110) { zuletzt = t; this.spiel('schieb'); if (Math.random() < 0.12) this.spiel('quietsch'); } } };
})();
