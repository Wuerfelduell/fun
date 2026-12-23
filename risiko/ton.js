// Geräusche, live erzeugt mit WebAudio.
(function (root) {
  let ctx = null, an = true;
  const start = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };
  function ton(f, t, dauer, laut, art, ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t;
    o.type = art || 'triangle'; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(.001, z + dauer);
    o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function klick(t, laut, hoehe) {
    const n = ctx.sampleRate * .03, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    q.buffer = b; f.type = 'bandpass'; f.frequency.value = hoehe; f.Q.value = 1.2; g.gain.value = laut;
    q.connect(f).connect(g).connect(ctx.destination); q.start(ctx.currentTime + t);
  }
  const KLANG = {
    setzen: () => ton(420, 0, .12, .16, 'triangle', 640),
    zurueck: () => ton(520, 0, .12, .12, 'triangle', 320),
    wahl: () => ton(660, 0, .07, .1),
    wuerfel: ms => { for (let t = 0; t < ms / 1000; t += .055 + Math.random() * .04) klick(t, .35, 1500 + Math.random() * 1600); },
    treffer: () => ton(300, 0, .16, .2, 'square', 110),
    daneben: () => ton(170, 0, .2, .2, 'sawtooth', 80),
    erobert: () => [523, 659, 784].forEach((f, i) => ton(f, i * .07, .2, .16)),
    raus: () => [392, 330, 262, 196].forEach((f, i) => ton(f, i * .13, .24, .18, 'square')),
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * .13, .34, .2)),
    dran: () => { ton(587, 0, .14, .13); ton(880, .1, .2, .13); },
  };
  root.Ton = {
    setze(v) { an = v; }, wecke: start,
    spiel(n, x) { if (an && ctx && ctx.state === 'running') KLANG[n](x); },
  };
})(this);
