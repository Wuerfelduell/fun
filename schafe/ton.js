// Geräusche, live erzeugt mit WebAudio.
(function (root) {
  let ctx = null, an = true, letztesMaeh = 0;
  const wecke = () => { const C = root.AudioContext || root.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art, ziel) {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t;
    o.type = art || 'triangle'; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(.001, z + dauer); o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  }
  function maeh(hoehe) {
    if (ctx.currentTime - letztesMaeh < .18) return; letztesMaeh = ctx.currentTime;
    const z = ctx.currentTime, d = .42, o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(hoehe, z); o.frequency.linearRampToValueAtTime(hoehe * .84, z + d); v.frequency.value = 17; vg.gain.value = hoehe * .07;
    f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 1.6; g.gain.setValueAtTime(.001, z); g.gain.linearRampToValueAtTime(.2, z + .04); g.gain.setValueAtTime(.2, z + d * .6); g.gain.linearRampToValueAtTime(.001, z + d);
    v.connect(vg).connect(o.frequency); o.connect(f).connect(g).connect(ctx.destination); o.start(z); v.start(z); o.stop(z + d); v.stop(z + d);
  }
  const BELLEN = [230, 330, 280, 390, 450, 200];
  const KLANG = {
    wuff: (i) => { ton(BELLEN[i] * 1.5, 0, .1, .22, 'sawtooth', BELLEN[i] * .7); ton(BELLEN[i], .02, .13, .2, 'square', BELLEN[i] * .45); },
    drin: () => { ton(784, 0, .12, .1); ton(1175, .07, .2, .1); },
    gold: () => [784, 988, 1175, 1568].forEach((f, i) => ton(f, i * .06, .28, .12)),
    raus: () => maeh(330 + Math.random() * 190),
    geklaut: () => [659, 988, 1319].forEach((f, i) => ton(f, i * .05, .16, .11, 'square')),
    schwarz: () => { ton(311, 0, .16, .12, 'square'); ton(233, .12, .3, .12, 'square'); },
    sache: () => [1047, 1319].forEach((f, i) => ton(f, i * .09, .16, .07)),
    genommen: () => [523, 784, 1047, 1568].forEach((f, i) => ton(f, i * .045, .14, .11)),
    scharrt: () => [0, .14, .28].forEach((t) => ton(130, t, .09, .16, 'sawtooth', 70)),
    bock: () => ton(190, 0, .5, .16, 'sawtooth', 120),
    bums: () => { ton(120, 0, .25, .34, 'sine', 40); ton(420, 0, .12, .14, 'square', 90); },
    pech: () => [392, 330, 262].forEach((f, i) => ton(f, i * .18, .3, .14)),
    umgehauen: () => ton(700, 0, .3, .12, 'sine', 180),
    wolf: () => { ton(260, 0, .5, .16, 'triangle', 540); ton(540, .5, .9, .16, 'triangle', 300); },
    wolfweg: () => ton(620, 0, .35, .14, 'triangle', 170),
    tick: () => ton(880, 0, .06, .1, 'square'), zaehl: () => ton(440, 0, .12, .16), los: () => ton(880, 0, .35, .18),
    schluss: () => { ton(2100, 0, .16, .09, 'square', 2300); ton(2100, .2, .5, .09, 'square', 2300); },
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * .13, .34, .18)),
  };
  root.Ton = { wecke, setze(v) { an = v; }, spiel(n, x) { if (an && ctx && ctx.state === 'running') KLANG[n](x); }, ruhe() { if (ctx) ctx.suspend(); } };
})(this);
