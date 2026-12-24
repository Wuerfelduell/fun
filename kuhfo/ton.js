/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  const wecke = () => { const K = window.AudioContext || window.webkitAudioContext; if (!ctx && K) ctx = new K(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'triangle', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t; o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(0.001, z + dauer); o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  /** Theremin: ein Ton, der zittert und wandert */
  function geist(t, f0, f1, dauer, laut) {
    const o = ctx.createOscillator(), v = ctx.createOscillator(), h = ctx.createGain(), g = ctx.createGain(), z = ctx.currentTime + t; o.type = 'sine'; o.frequency.setValueAtTime(f0, z); o.frequency.exponentialRampToValueAtTime(f1, z + dauer);
    v.frequency.value = 7; h.gain.value = f0 * 0.035; v.connect(h).connect(o.frequency); g.gain.setValueAtTime(0.001, z); g.gain.linearRampToValueAtTime(laut, z + dauer * 0.2); g.gain.linearRampToValueAtTime(0.001, z + dauer); o.connect(g).connect(ctx.destination); [o, v].forEach((q) => { q.start(z); q.stop(z + dauer); });
  }
  function rausch(t, laut, f0, dauer, art = 'bandpass', f1 = f0) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), z = ctx.currentTime + t;
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 300) * (1 - i / n) ** 1.2;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = art; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut; q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  const KLANG = {
    klick: () => ton(520, 0, 0.05, 0.07), karte: () => rausch(0, 0.25, 2400, 0.07, 'highpass'), zurueck: () => ton(700, 0, 0.2, 0.08, 'triangle', 300), nein: () => { ton(230, 0, 0.08, 0.09, 'square'); ton(185, 0.09, 0.12, 0.09, 'square'); },
    schub: () => rausch(0, 0.35, 500, 0.16, 'bandpass', 1100), stoss: () => { ton(190, 0, 0.14, 0.22, 'triangle', 70); rausch(0, 0.5, 900, 0.09, 'lowpass', 200); }, aua: () => ton(620, 0.05, 0.2, 0.08, 'square', 330), heim: () => { ton(500, 0, 0.16, 0.07, 'square', 800); geist(0.1, 500, 1700, 0.5, 0.1); }, mist: () => { rausch(0, 0.9, 300, 0.3, 'lowpass', 90); ton(120, 0.05, 0.3, 0.12, 'sine', 55); },
    muh: () => { ton(150, 0, 0.55, 0.1, 'sawtooth', 118); ton(225, 0.03, 0.5, 0.04, 'sawtooth', 178); }, rudi: () => { ton(105, 0, 0.35, 0.16, 'sawtooth', 75); [0.05, 0.14, 0.23, 0.32].forEach((t) => rausch(t, 0.5, 160, 0.06, 'lowpass')); }, schlauch: () => rausch(0, 0.5, 1800, 0.45, 'bandpass', 900), boeller: () => { rausch(0, 1.1, 1400, 0.4, 'lowpass', 70); ton(120, 0, 0.3, 0.25, 'sine', 40); }, stiefel: () => rausch(0, 0.3, 700, 0.18, 'bandpass', 2000), glocke: () => [0, 0.17, 0.34].forEach((t) => { ton(780, t, 0.25, 0.08, 'sine'); ton(1240, t, 0.14, 0.05, 'sine'); }), most: () => [0, 0.12, 0.24].forEach((t, i) => ton(280 + i * 70, t, 0.09, 0.12, 'sine', 180 + i * 60)), kran: () => ton(170, 0, 0.45, 0.07, 'sawtooth', 340), heu: () => rausch(0, 0.5, 700, 0.18, 'lowpass', 250), gabel: () => rausch(0, 0.3, 1500, 0.1, 'bandpass', 500), tritt: () => ton(150, 0, 0.1, 0.2, 'triangle', 60),
    strahl: () => { geist(0, 420, 1250, 0.55, 0.13); ton(110, 0, 0.5, 0.05, 'sawtooth', 220); }, sog: () => { geist(0, 200, 700, 0.8, 0.14); rausch(0, 0.5, 300, 0.8, 'bandpass', 1600); }, landet: () => geist(0, 1100, 330, 0.5, 0.09), kreis: () => [400, 600, 500, 800].forEach((f, i) => ton(f, i * 0.06, 0.1, 0.07, 'sine')), teilt: () => { ton(240, 0, 0.12, 0.12, 'sine', 480); ton(300, 0.1, 0.14, 0.12, 'sine', 600); }, dran: () => ton(494, 0, 0.12, 0.07, 'sine'),
    hahn: () => { ton(620, 0, 0.12, 0.09, 'sawtooth', 700); ton(620, 0.16, 0.12, 0.09, 'sawtooth', 700); ton(700, 0.32, 0.2, 0.1, 'sawtooth', 980); ton(980, 0.54, 0.5, 0.1, 'sawtooth', 560); }, sieg: () => [523, 659, 784, 659, 784, 1046].forEach((f, i) => ton(f, i * 0.13, i === 5 ? 0.6 : 0.14, 0.12)), aus: () => { geist(0, 700, 170, 1.4, 0.14); ton(98, 1.1, 0.7, 0.12, 'sawtooth', 80); },
  };
  window.Ton = { setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running' && KLANG[n]) KLANG[n](); } };
})();
