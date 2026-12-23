/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true;
  try { an = localStorage.getItem('kartoffel.ton') !== '0'; } catch (e) { /* ohne Speicher: an */ }
  const ton = (f, t, dauer, laut, art = 'triangle', ziel) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t;
    o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer);
    g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(.001, z + dauer);
    o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer);
  };
  const rausch = (dauer, laut, von, nach, art = 'lowpass') => {
    const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), z = ctx.currentTime;
    q.buffer = b; f.type = art; f.frequency.setValueAtTime(von, z); f.frequency.exponentialRampToValueAtTime(nach, z + dauer); g.gain.value = laut;
    q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  };
  const KLANG = {
    tick: (stufe) => ton([880, 1000, 1180, 1480][stufe], 0, .045, .16 + stufe * .04, 'square'),
    tack: (stufe) => ton([660, 760, 900, 1180][stufe], 0, .045, .14 + stufe * .04, 'square'),
    wurf: (l) => rausch(.22, .35 + l * .3, 700, 2600, 'bandpass'),
    fang: () => { ton(230, 0, .13, .3, 'sine', 95); rausch(.06, .25, 900, 300); },
    frei: () => ton(500, 0, .08, .14, 'triangle', 900),
    rubbel: () => rausch(.05, .3, 1800, 700, 'bandpass'),
    perfekt: () => { ton(988, 0, .09, .16); ton(1319, .07, .2, .18); },
    voll: () => ton(1200, 0, .1, .08, 'sine', 1600),
    knall: () => { rausch(.8, 1, 2600, 70); ton(150, 0, .5, .6, 'sine', 34); [.16, .24, .33, .47].forEach((t) => ton(170 + Math.random() * 90, t, .09, .22, 'sine', 70)); },
    raus: () => [392, 330, 262, 196].forEach((f, i) => ton(f, .5 + i * .13, .24, .15, 'square')),
    puste: () => rausch(.5, .4, 400, 1500, 'bandpass'),
    bereit: () => ton(520, 0, .13, .16, 'triangle', 780),
    los: () => { ton(392, 0, .12, .16); ton(523, .12, .12, .16); ton(784, .24, .26, .18); },
    sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * .13, .34, .2)),
  };
  window.Ton = {
    get an() { return an; },
    setze(v) { an = v; try { localStorage.setItem('kartoffel.ton', v ? '1' : '0'); } catch (e) { /* egal */ } },
    wecke() { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    spiel(n, x) { if (an && ctx && ctx.state === 'running') KLANG[n](x); },
    brumm(ms) { try { if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(ms); } catch (e) { /* kann nicht jedes Handy */ } },
  };
  addEventListener('pointerdown', () => window.Ton.wecke(), true);
})();
