/* Geräusche aus dem Synthesizer: Motoren, Quietschen, Ampel, Katze. */
(() => {
  'use strict';
  const KEY = 'schlitzohr.mute';
  let ac = null, out, noise, mute = false, motors = [], squeal;
  try { mute = localStorage.getItem(KEY) === '1'; } catch (e) { /* ohne Speicher */ }
  function on() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = mute ? 0 : .8; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // je Auto ein Elektromotor
    motors = [0, 1, 2, 3].map((i) => { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 1.2; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(out); o.start(); return { o, f, g, tune: [1, 1.12, .9, .8][i] }; });
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); squeal = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 14; squeal.gain.value = 0; s.connect(f); f.connect(squeal); squeal.connect(out); s.start();
  }
  const ok = () => ac && !mute && ac.state === 'running';
  function tone(f0, f1, len, vol, type = 'sine', at = 0) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  }
  function hiss(type, f0, f1, len, vol, q = 1, at = 0) {
    const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + len);
  }
  const S = {
    ready(i) { const f = [392, 494, 587, 698, 784, 880][i]; tone(f, f, .14, .16, 'triangle'); },
    lamp() { tone(440, 440, .16, .16, 'square'); }, go() { tone(880, 880, .45, .18, 'square'); },
    out() { hiss('bandpass', 1900, 500, .4, .4, 3); tone(300, 70, .4, .25, 'triangle', .08); [0, .16, .27].forEach((a) => tone(260, 150, .06, .2, 'square', .3 + a)); },
    crash(f) { tone(190, 60, .16, Math.min(.5, .1 + f / 160)); hiss('lowpass', 2600, 400, .1, .3); },
    turbo() { tone(220, 1300, .4, .16, 'sawtooth'); hiss('highpass', 900, 5000, .4, .14); }, glibber() { tone(340, 110, .24, .3, 'sine'); tone(180, 420, .14, .2, 'sine', .14); },
    jump() { tone(330, 760, .3, .2, 'triangle'); }, land() { tone(140, 60, .14, .4); hiss('lowpass', 900, 200, .1, .25); }, back() { tone(620, 940, .08, .14, 'triangle'); },
    lap() { tone(784, 784, .08, .12, 'triangle'); tone(1047, 1047, .1, .12, 'triangle', .08); }, last() { [1047, 1047, 1319].forEach((f, i) => tone(f, f, .1, .15, 'triangle', i * .1)); },
    early() { tone(180, 120, .4, .2, 'sawtooth'); }, perfect() { tone(660, 1320, .2, .18, 'triangle'); },
    miau() { tone(520, 900, .16, .16, 'sawtooth'); tone(900, 430, .34, .16, 'sawtooth', .15); }, paw() { tone(120, 45, .22, .6); hiss('lowpass', 700, 120, .16, .5); },
    schranke() { for (let i = 0; i < 6; i++) tone(i % 2 ? 1320 : 1100, i % 2 ? 1320 : 1100, .2, .1, 'triangle', i * .26); }, zug() { for (const f of [392, 494, 587]) { tone(f, f * .98, .22, .09, 'square'); tone(f, f * .94, .5, .09, 'square', .28); } }, schlurf() { hiss('bandpass', 400, 2600, .3, .4, 4); }, sauger() { tone(660, 220, .3, .2, 'square'); hiss('bandpass', 300, 1800, .5, .4, 3); }, wurf() { tone(300, 900, .16, .18, 'triangle'); tone(340, 110, .24, .3, 'sine', .18); },
    finish() { [659, 784, 1047].forEach((f, i) => tone(f, f, .14, .18, 'triangle', i * .09)); },
    win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { const at = [0, .13, .26, .39, .6, .73][i]; tone(f, f, i > 4 ? .7 : .15, .17, 'square', at); tone(f / 2, f / 2, i > 4 ? .7 : .15, .15, 'triangle', at); }); },
  };
  window.Ton = {
    on, play(n, a) { if (ok()) S[n](a); }, get mute() { return mute; },
    toggle() { mute = !mute; if (out) out.gain.value = mute ? 0 : .8; try { localStorage.setItem(KEY, mute ? '1' : '0'); } catch (e) { /* egal */ } },
    /** Laufende Geräusche: Tempo je Auto (0 = still) und wie sehr es quietscht. */
    drive(speeds, slip, humans) { if (!ac) return; const t = ac.currentTime; motors.forEach((m, i) => { const v = speeds[i] || 0; m.o.frequency.setTargetAtTime((50 + v * 3.1) * m.tune, t, .04); m.f.frequency.setTargetAtTime(300 + v * 14, t, .05); m.g.gain.setTargetAtTime(v > 1 ? (i < humans ? .075 : .025) : 0, t, .05); }); squeal.gain.setTargetAtTime(Math.min(.5, slip * .6), t, .04); },
    hush(q) { if (ac) q ? ac.suspend() : ac.resume(); },
  };
})();
