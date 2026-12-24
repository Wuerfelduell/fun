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
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 300) * (1 - i / n) ** 1.4;
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = b; f.type = art; f.frequency.setValueAtTime(f0, z); f.frequency.exponentialRampToValueAtTime(f1, z + dauer); g.gain.value = laut; q.connect(f).connect(g).connect(ctx.destination); q.start(z);
  }
  const folge = (l, schritt, dauer, laut, art) => l.forEach((f, i) => f && ton(f, i * schritt, dauer, laut, art));
  const KLANG = {
    klick: () => ton(620, 0, 0.05, 0.06), muenze: () => { ton(1320, 0, 0.08, 0.1, 'square'); ton(1980, 0.07, 0.22, 0.07, 'square'); },
    kriech: () => { rausch(0, 0.35, 380, 0.2, 'bandpass', 900); ton(150, 0.02, 0.16, 0.1, 'sine', 240); }, rutsch: () => { rausch(0, 0.3, 700, 0.3, 'bandpass', 2600); ton(320, 0, 0.28, 0.1, 'sine', 900); },
    leg: () => { ton(260, 0, 0.1, 0.16, 'sine', 140); rausch(0, 0.3, 500, 0.06, 'lowpass'); }, salat: () => { for (let i = 0; i < 4; i++) rausch(i * 0.11, 0.4, 1800 + (i % 2) * 900, 0.07); },
    bier: () => { for (let i = 0; i < 3; i++) ton(210 + i * 35, i * 0.12, 0.1, 0.15, 'sine', 330); ton(130, 0.48, 0.35, 0.16, 'sawtooth', 75); }, salzweg: () => { for (let i = 0; i < 5; i++) rausch(i * 0.05, 0.22, 6000, 0.05, 'highpass'); },
    schlaf: () => { rausch(0, 0.25, 240, 0.5, 'bandpass', 160); rausch(0.55, 0.2, 700, 0.4, 'bandpass', 380); }, wirr: () => folge([520, 440, 500, 400, 460, 340], 0.08, 0.1, 0.08), chili: () => { rausch(0, 0.45, 300, 0.5, 'bandpass', 3000); ton(200, 0, 0.45, 0.09, 'sawtooth', 900); },
    rempel: () => { ton(190, 0, 0.18, 0.25, 'square', 70); rausch(0, 0.5, 900, 0.08); }, stau: () => { ton(330, 0, 0.12, 0.09, 'square'); ton(330, 0.17, 0.25, 0.09, 'square', 300); }, wasser: () => rausch(0, 0.35, 2600, 0.55, 'bandpass', 900),
    ruf: () => { ton(392, 0, 0.12, 0.13, 'sawtooth'); ton(523, 0.12, 0.3, 0.13, 'sawtooth', 560); }, start: () => folge([392, 392, 392, 523, 0, 392, 523, 659], 0.11, 0.16, 0.11, 'square'),
    ziel: () => { folge([523, 659, 784, 1046, 784, 1046], 0.12, 0.3, 0.12); rausch(0, 0.25, 1400, 1.2); }, verloren: () => folge([330, 294, 262, 196], 0.17, 0.3, 0.09), sieg: () => { folge([523, 523, 523, 659, 0, 587, 659, 784, 1046], 0.13, 0.32, 0.12); rausch(0.3, 0.25, 1500, 1.6); },
  };
  window.Ton = { get an() { return an; }, setze(v) { an = v; }, wecke, spiel(n) { if (an && ctx && ctx.state === 'running' && KLANG[n]) KLANG[n](); } };
})();
