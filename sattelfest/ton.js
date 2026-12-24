/* Geräusche, live erzeugt mit WebAudio. */
(() => {
  let ctx = null, an = true, motor = null;
  const wecke = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ton(f, t, dauer, laut, art = 'triangle', ziel) { const o = ctx.createOscillator(), g = ctx.createGain(), z = ctx.currentTime + t; o.type = art; o.frequency.setValueAtTime(f, z); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, z + dauer); g.gain.setValueAtTime(0.0001, z); g.gain.linearRampToValueAtTime(laut, z + 0.012); g.gain.exponentialRampToValueAtTime(0.001, z + dauer); o.connect(g).connect(ctx.destination); o.start(z); o.stop(z + dauer); }
  function schlag(t, laut, hoehe, dauer = 0.05) { const n = Math.floor(ctx.sampleRate * dauer), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = 'bandpass'; f.frequency.value = hoehe; g.gain.value = laut; q.connect(f).connect(g).connect(ctx.destination); q.start(ctx.currentTime + t); }
  const hupe = (t, d) => { for (const f of [185, 233, 277]) ton(f, t, d, 0.07, 'sawtooth'); };
  const KLANG = {
    tick: () => schlag(0, 0.5, 1800, 0.03), nimm: () => { schlag(0, 1, 380, 0.09); schlag(0.09, 0.6, 1500, 0.04); }, weg: () => schlag(0, 0.7, 700, 0.07), nein: () => ton(150, 0, 0.16, 0.12, 'square'),
    hupe: () => { hupe(0, 0.28); hupe(0.36, 0.5); }, geld: () => { schlag(0, 0.6, 3200, 0.04); ton(988, 0.03, 0.12, 0.1, 'square'); ton(1319, 0.11, 0.3, 0.1, 'square'); }, laden: () => { schlag(0, 1, 300, 0.1); schlag(0.16, 1, 260, 0.1); },
    frage: () => { ton(660, 0, 0.14, 0.12); ton(880, 0.14, 0.22, 0.12); }, schlecht: () => [330, 262, 196].forEach((f, i) => ton(f, i * 0.13, 0.26, 0.13, 'sawtooth')), polizei: () => [0, 1, 2, 3].forEach((i) => ton(i % 2 ? 440 : 587, i * 0.22, 0.24, 0.1, 'square')),
    gebot: () => ton(520, 0, 0.11, 0.12, 'square', 440), hammer: () => { schlag(0, 1, 700, 0.07); schlag(0.3, 1.4, 420, 0.14); }, sieg: () => { [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.12, 0.32, 0.15)); hupe(0.6, 0.7); },
  };
  function brumm(ein) { if (motor) { const m = motor; motor = null; m.g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.15); setTimeout(() => m.o.forEach((o) => o.stop()), 220); } if (!ein || !an || !ctx || ctx.state !== 'running') return; const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 240; g.gain.value = 0.0001; g.gain.linearRampToValueAtTime(0.085, ctx.currentTime + 0.2); const o = [52, 53.5, 78].map((h) => { const x = ctx.createOscillator(); x.type = 'sawtooth'; x.frequency.value = h; x.connect(f); x.start(); return x; }); f.connect(g).connect(ctx.destination); motor = { o, g }; }
  window.Ton = { get an() { return an; }, setze(v) { an = v; if (!v) brumm(false); }, wecke, brumm, spiel(n) { if (an && ctx && ctx.state === 'running') KLANG[n](); } };
})();
