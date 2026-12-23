/* Kleine Geräusche, im Browser erzeugt. */
(() => {
  let ac = null, an = true;
  const start = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } if (ac && ac.state === 'suspended') ac.resume(); };
  addEventListener('pointerdown', start);
  function rausch(d, f, v) {
    const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3;
    const q = ac.createBiquadFilter(), g = ac.createGain();
    q.type = 'lowpass'; q.frequency.value = f; g.gain.value = v; n.buffer = b;
    n.connect(q).connect(g).connect(ac.destination); n.start();
  }
  function ton(f, t, d, v, typ = 'triangle') {
    const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t;
    o.type = typ; o.frequency.value = f;
    g.gain.setValueAtTime(0, z); g.gain.linearRampToValueAtTime(v, z + 0.01); g.gain.exponentialRampToValueAtTime(0.001, z + d);
    o.connect(g).connect(ac.destination); o.start(z); o.stop(z + d);
  }
  const L = {
    karte() { rausch(0.09, 2400, 0.5); },
    stich() { rausch(0.16, 900, 0.4); },
    geben() { for (let i = 0; i < 5; i++) setTimeout(() => ac && an && rausch(0.06, 3000, 0.25), i * 90); },
    ansage() { ton(523, 0, 0.18, 0.16); ton(784, 0.1, 0.3, 0.16); },
    zu() { rausch(0.2, 400, 0.9); ton(110, 0, 0.25, 0.3, 'sine'); },
    preis() { [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => ton(f, i * 0.13, 0.35, 0.15)); },
    nein() { ton(170, 0, 0.14, 0.14, 'square'); },
    sieg() { [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.11, 0.4, 0.15)); },
    aus() { [392, 330, 262].forEach((f, i) => ton(f, i * 0.16, 0.4, 0.14)); },
  };
  window.Ton = { an(v) { an = v; }, spiel(n) { if (an && ac) try { L[n](); } catch (e) { /* ohne Ton geht es auch */ } } };
})();
