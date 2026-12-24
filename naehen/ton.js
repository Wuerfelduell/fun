/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true, motor = null;
  const wecke = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  const geht = () => an && ctx && ctx.state === 'running';
  function ton(f, t, dauer, laut, art = 'triangle', ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t; o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(0.0001, z); g.gain.linearRampToValueAtTime(laut, z + Math.min(0.02, dauer / 4)); g.gain.exponentialRampToValueAtTime(0.001, z + dauer); o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function rausch(t, laut, f0, dauer, art = 'bandpass', f1 = f0) {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), z = ctx.currentTime + t; for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 200) * (1 - i / n) ** 1.5;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = art; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut; q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  /* Eine Opernstimme mit Vibrato */
  function stimme(f, dauer) {
    const z = ctx.currentTime, g = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain(), b = ctx.createBiquadFilter(); v.frequency.value = 6; vg.gain.value = f * 0.025; v.connect(vg); b.type = 'bandpass'; b.frequency.value = 1000; b.Q.value = 0.8;
    for (const k of [1, 2]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * k * 0.9, z); o.frequency.linearRampToValueAtTime(f * k, z + 0.15); vg.connect(o.frequency); o.connect(b); o.start(z); o.stop(z + dauer); }
    v.start(z); v.stop(z + dauer); g.gain.setValueAtTime(0.0001, z); g.gain.linearRampToValueAtTime(0.2, z + 0.15); g.gain.setValueAtTime(0.2, z + dauer * 0.7); g.gain.linearRampToValueAtTime(0.0001, z + dauer); b.connect(g).connect(ctx.destination);
  }
  const KLANG = {
    klick: () => ton(620, 0, 0.05, 0.06),
    dran: () => { ton(523, 0, 0.12, 0.08); ton(698, 0.1, 0.2, 0.08); },
    schluck: () => { rausch(0, 0.5, 1200, 0.08); rausch(0.16, 0.5, 1000, 0.08); ton(260, 0.34, 0.16, 0.2, 'sine', 90); },
    dehn: () => { ton(80, 0, 0.6, 0.12, 'sine', 190); for (let i = 0; i < 5; i++) ton(240 + i * 40, 0.1 + i * 0.09, 0.05, 0.03, 'sawtooth', 200); },
    platz: () => { for (let i = 0; i < 7; i++) rausch(i * 0.028, 0.55, 1500 + i * 420, 0.045); rausch(0.2, 0.7, 700, 0.12, 'lowpass', 200); ton(900, 0.24, 0.14, 0.12, 'sine', 2200); },
    knopf: () => { ton(1500, 0, 0.12, 0.1, 'sine'); ton(2100, 0.09, 0.2, 0.08, 'sine'); },
    naht: () => { ton(660, 0, 0.1, 0.08); ton(990, 0.09, 0.2, 0.09); },
    krumm: () => { ton(300, 0, 0.14, 0.09, 'triangle', 240); ton(240, 0.14, 0.22, 0.09, 'triangle', 170); },
    nadel: () => { ton(1800, 0, 0.05, 0.1, 'sine'); rausch(0.03, 0.3, 4500, 0.05); },
    ruck: () => { rausch(0, 0.7, 500, 0.25, 'lowpass', 150); ton(130, 0, 0.25, 0.2, 'sine', 70); },
    arie0: () => stimme(392, 1.2), arie1: () => stimme(523, 1.3), arie2: () => stimme(784, 1.7),
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * 0.13, 0.34, 0.12)),
    schade: () => [440, 392, 330].forEach((f, i) => ton(f, i * 0.18, 0.3, 0.1)),
  };
  window.Ton = {
    setze(v) { an = v; }, wecke, spiel(n) { if (geht()) KLANG[n](); },
    /** Rattern der Nähmaschine, 0 heißt aus */
    maschine(tempo) {
      if (!tempo || !geht()) { if (motor) { clearInterval(motor.uhr); motor = null; } return; }
      if (motor) return;
      motor = { uhr: setInterval(() => { if (geht()) { rausch(0, 0.32, 1700, 0.028); ton(95, 0, 0.03, 0.12, 'square', 70); } }, 9000 / tempo) };
    },
  };
})();
