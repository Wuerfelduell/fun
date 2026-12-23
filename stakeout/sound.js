/* Stakeout, Geräusche: live erzeugt, keine Dateien. */
{
  let ac = null, on = true;
  function tone(f, at = 0, len = 0.09, type = 'triangle', vol = 0.12, to = 0) {
    if (!on || !ac || ac.state !== 'running') return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  }
  /** Ein Chip klackt: kurzes, helles Rauschen. */
  function clack(at = 0, vol = 0.3, f = 3200) {
    if (!on || !ac || ac.state !== 'running') return;
    const n = Math.floor(ac.sampleRate * 0.035), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4;
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 2.5; g.gain.value = vol;
    s.connect(q).connect(g).connect(ac.destination); s.start(ac.currentTime + at);
  }
  const PLAY = {
    tap: () => clack(0, 0.2, 2400),
    chips: (n = 3) => { for (let i = 0; i < Math.min(n, 7); i++) clack(i * 0.045, 0.34, 2600 + i * 160); },
    tick: () => clack(0, 0.22, 1700),
    coin: () => { tone(988, 0, 0.08, 'square', 0.035); tone(1319, 0.07, 0.14, 'square', 0.035); },
    turn: () => { tone(587, 0, 0.12, 'triangle', 0.1); tone(880, 0.09, 0.18, 'triangle', 0.1); },
    attack: () => { tone(196, 0, 0.16, 'sawtooth', 0.06, 130); tone(196, 0.14, 0.2, 'sawtooth', 0.06, 110); },
    win: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.2, 'triangle', 0.13)),
    lose: () => tone(260, 0, 0.34, 'sawtooth', 0.06, 90),
    card: () => { clack(0, 0.3, 900); tone(700, 0.03, 0.14, 'sine', 0.1, 1200); },
    crate: () => { clack(0, 0.4, 600); [784, 988, 1175].forEach((f, i) => tone(f, 0.06 + i * 0.06, 0.12, 'triangle', 0.1)); },
    rob: () => { [110, 98, 82].forEach((f, i) => tone(f, i * 0.1, 0.3, 'sawtooth', 0.1, f / 2)); [1319, 1568, 2093].forEach((f, i) => tone(f, 0.34 + i * 0.07, 0.2, 'square', 0.035)); },
    jackpot: () => [784, 988, 1175, 1568, 1175, 1568, 1976].forEach((f, i) => tone(f, i * 0.09, 0.22, 'square', 0.045)),
    fanfare: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.14)),
  };
  window.Sound = {
    get on() { return on; }, set on(v) { on = v; },
    /** Browser erlauben Ton erst nach einem Tipp. */
    wake() { const C = window.AudioContext || window.webkitAudioContext; if (!ac && C) ac = new C(); if (ac && ac.state === 'suspended') ac.resume(); },
    play(id, x) { try { PLAY[id](x); } catch (e) { /* ohne Ton weiter */ } },
  };
}
