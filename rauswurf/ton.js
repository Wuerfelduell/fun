/* Geräusche aus dem Synthesizer, keine Dateien. */
(() => {
  let ac = null, aus = localStorage.getItem('rauswurf.stumm') === '1';
  const an = () => { if (aus) return null; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
  function ton(f, dauer, { art = 'triangle', laut = 0.16, nach = f, ab = 0 } = {}) {
    const c = an(); if (!c) return;
    const t = c.currentTime + ab, o = c.createOscillator(), g = c.createGain();
    o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, nach), t + dauer);
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + dauer);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dauer);
  }
  function rausch(dauer, { laut = 0.2, f = 1200, ab = 0 } = {}) {
    const c = an(); if (!c) return;
    const t = c.currentTime + ab, b = c.createBuffer(1, c.sampleRate * dauer, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    const q = c.createBufferSource(), fi = c.createBiquadFilter(), g = c.createGain();
    q.buffer = b; fi.type = 'bandpass'; fi.frequency.value = f; g.gain.value = laut;
    q.connect(fi).connect(g).connect(c.destination); q.start(t);
  }
  window.Ton = {
    get stumm() { return aus; },
    schalte() { aus = !aus; localStorage.setItem('rauswurf.stumm', aus ? '1' : '0'); },
    wurf() { for (let i = 0; i < 5; i++) rausch(0.05, { f: 1600 + i * 200, laut: 0.35, ab: i * 0.09 }); },
    schritt(k) { ton(360 + (k % 6) * 40, 0.07, { laut: 0.1 }); },
    raus() { rausch(0.12, { f: 500, laut: 0.8 }); ton(700, 0.6, { nach: 90, art: 'sawtooth', laut: 0.09 }); rausch(0.2, { f: 260, laut: 0.9, ab: 0.58 }); },
    karte() { rausch(0.09, { f: 3200, laut: 0.25 }); },
    deckel() { ton(520, 0.09); ton(390, 0.14, { ab: 0.09 }); },
    gut() { ton(520, 0.12); ton(780, 0.2, { ab: 0.1 }); },
    schlecht() { ton(240, 0.3, { nach: 110, art: 'square', laut: 0.06 }); },
    wirt() { ton(95, 0.14, { art: 'square', laut: 0.09 }); },
    sitzt() { [523, 659, 784].forEach((f, i) => ton(f, 0.16, { ab: i * 0.08 })); },
    sieg() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, 0.24, { ab: i * 0.13, laut: 0.18 })); },
  };
})();
