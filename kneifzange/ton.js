/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true, spannung = null;
  const wecke = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'triangle', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t;
    o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(0.001, z + dauer);
    o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function rausch(t, laut, höhe, dauer, tief) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.5;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    q.buffer = b; f.type = tief ? 'lowpass' : 'bandpass'; f.frequency.value = höhe; g.gain.value = laut;
    q.connect(f).connect(g).connect(ctx.destination); q.start(ctx.currentTime + t);
  }
  const KLANG = {
    schnipp: () => { rausch(0, 0.9, 3200, 0.05); rausch(0.05, 0.6, 1500, 0.05); },
    muenzen: () => { for (let i = 0; i < 5; i++) ton(1200 + i * 170, 0.04 + i * 0.055, 0.17, 0.09); },
    bumm: () => { rausch(0, 1, 500, 1.1, true); rausch(0, 0.5, 1800, 0.25); ton(130, 0, 0.9, 0.5, 'sine', 32); ton(420, 0.75, 0.5, 0.07, 'square', 150); },
    kneif: () => { ton(520, 0, 0.12, 0.13); ton(390, 0.12, 0.12, 0.13); ton(290, 0.24, 0.2, 0.13); },
    tick: () => ton(980, 0, 0.05, 0.08),
    kuckuck: () => { ton(740, 0, 0.2, 0.16); ton(587, 0.24, 0.34, 0.16); },
    gut: () => { ton(880, 0, 0.12, 0.12); ton(1320, 0.1, 0.22, 0.12); },
    schlecht: () => { ton(180, 0, 0.18, 0.13, 'square'); ton(140, 0.2, 0.3, 0.13, 'square'); },
    schubs: () => { rausch(0, 0.6, 400, 0.12); ton(180, 0, 0.25, 0.2, 'triangle', 620); },
    wackel: () => { for (let i = 0; i < 6; i++) ton(90 + Math.random() * 60, i * 0.05, 0.05, 0.12, 'sawtooth'); },
    entschaerft: () => { ton(300, 0, 0.7, 0.13, 'triangle', 70); [523, 659, 784].forEach((f, i) => ton(f, 0.6 + i * 0.1, 0.25, 0.14)); },
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.17)),
  };
  const bereit = () => an && ctx && ctx.state === 'running';
  window.Ton = {
    get an() { return an; }, setze(v) { an = v; if (!v) this.locker(); }, wecke,
    spiel(n) { if (bereit()) KLANG[n](); },
    /** Knarzen, solange die Zange zudrückt. */
    spanne(ms, p) {
      this.locker(); if (!bereit()) return;
      const o = ctx.createOscillator(), g = ctx.createGain(), m = ctx.createOscillator(), mg = ctx.createGain(), z = ctx.currentTime, e = z + ms / 1000;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(70, z); o.frequency.linearRampToValueAtTime(120 + p * 260, e);
      m.frequency.setValueAtTime(7, z); m.frequency.linearRampToValueAtTime(24, e); mg.gain.value = 0.03;
      g.gain.setValueAtTime(0.03, z); m.connect(mg).connect(g.gain); o.connect(g).connect(ctx.destination); o.start(); m.start();
      spannung = () => { o.stop(); m.stop(); };
    },
    locker() { if (spannung) spannung(); spannung = null; },
  };
})();
