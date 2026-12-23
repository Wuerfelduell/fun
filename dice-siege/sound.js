/* Dice Siege, Geräusche: live erzeugt, keine Dateien. */
{
  let ac = null, on = true;
  const ready = () => on && ac && ac.state === 'running';
  function tone(f, at = 0, len = 0.09, type = 'triangle', vol = 0.12, to = 0) {
    if (!ready()) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  }
  /** Rauschen durch einen Filter: Würfel klappern hell, Mauern poltern dumpf. */
  function noise(at, len, vol, f, q = 1.5, to = 0) {
    if (!ready()) return;
    const n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.5;
    const s = ac.createBufferSource(), p = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at;
    s.buffer = b; p.type = 'bandpass'; p.frequency.setValueAtTime(f, t); if (to) p.frequency.exponentialRampToValueAtTime(to, t + len); p.Q.value = q; g.gain.value = vol;
    s.connect(p).connect(g).connect(ac.destination); s.start(t);
  }
  const PLAY = {
    tap: () => noise(0, 0.03, 0.25, 2200, 2.5),
    roll: () => { for (let i = 0; i < 9; i++) noise(i * 0.05 + Math.random() * 0.03, 0.04, 0.4, 1300 + Math.random() * 1400, 3); },
    hold: () => noise(0, 0.05, 0.4, 900, 3),
    tick: () => noise(0, 0.02, 0.25, 1900, 3),
    coin: () => { tone(988, 0, 0.08, 'square', 0.035); tone(1319, 0.07, 0.14, 'square', 0.035); },
    armor: () => { tone(420, 0, 0.12, 'triangle', 0.12); noise(0, 0.08, 0.3, 3200, 5); },
    heal: () => { tone(523, 0, 0.12, 'sine', 0.12); tone(784, 0.09, 0.2, 'sine', 0.12); },
    shoot: () => noise(0, 0.28, 0.28, 500, 1, 2200),
    hit: (n = 3) => { noise(0, 0.3, Math.min(0.9, 0.4 + n * 0.06), 260, 0.8, 90); tone(120, 0, 0.22, 'sine', 0.22, 50); },
    block: () => { tone(880, 0, 0.09, 'square', 0.04); noise(0, 0.1, 0.35, 2600, 6); },
    fire: () => noise(0, 0.6, 0.5, 400, 0.7, 1500),
    roar: () => { tone(110, 0, 0.7, 'sawtooth', 0.13, 55); noise(0, 0.7, 0.4, 300, 0.8, 120); },
    bust: () => [392, 330, 262, 175].forEach((f, i) => tone(f, i * 0.11, 0.2, 'sawtooth', 0.06)),
    combo: () => [659, 880, 1175].forEach((f, i) => tone(f, i * 0.06, 0.12, 'triangle', 0.11)),
    fall: () => { for (let i = 0; i < 7; i++) noise(i * 0.09, 0.35, 0.6, 320 - i * 25, 0.8, 80); },
    news: () => { [523, 659, 784].forEach((f, i) => tone(f, i * 0.1, 0.18, 'square', 0.045)); tone(1047, 0.32, 0.4, 'square', 0.045); },
    turn: () => { tone(587, 0, 0.12, 'triangle', 0.1); tone(880, 0.09, 0.18, 'triangle', 0.1); },
    win: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.2, 'triangle', 0.13)),
    fanfare: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.14)),
  };
  window.Sound = {
    get on() { return on; }, set on(v) { on = v; },
    /** Browser erlauben Ton erst nach einem Tipp. */
    wake() { const C = window.AudioContext || window.webkitAudioContext; if (!ac && C) ac = new C(); if (ac && ac.state === 'suspended') ac.resume(); },
    play(id, x) { try { PLAY[id](x); } catch (e) { /* ohne Ton weiter */ } },
  };
}
