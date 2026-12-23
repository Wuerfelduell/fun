/* Geräusche aus dem Synthesizer: Motorbrummen, Rempler, Hupe, Sturz. */
(() => {
  'use strict';
  let ac = null, out, noise, hum, humGain, mute = false, last = 0;
  try { mute = localStorage.getItem('autoscooter.mute') === '1'; } catch (e) { /* ohne Speicher */ }
  function on() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.8; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    hum = ac.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 60; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; humGain = ac.createGain(); humGain.gain.value = 0;
    hum.connect(f); f.connect(humGain); humGain.connect(out); hum.start();
  }
  const ok = () => ac && !mute && ac.state === 'running';
  function tone(f0, f1, len, vol, type = 'sine', at = 0) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(type, f0, f1, len, vol, q = 1, at = 0) {
    const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  const honk = (f, len, at) => { tone(f, f, len, 0.12, 'square', at); tone(f * 1.26, f * 1.26, len, 0.1, 'square', at); };
  const S = {
    hit(f) { const n = ac.currentTime; if (n - last < 0.04) return; last = n; const v = Math.min(0.6, 0.05 + f / 300); tone(170, 48, 0.2, v, 'sine'); hiss('lowpass', 1600, 300, 0.09, v * 0.7); if (f > 110) tone(420, 190, 0.12, v * 0.2, 'triangle'); },
    post() { tone(520, 1250, 0.13, 0.22, 'square'); tone(1040, 1900, 0.1, 0.08, 'triangle'); },
    boxen() { tone(240, 40, 0.35, 0.6, 'triangle'); hiss('bandpass', 2400, 300, 0.22, 0.5); },
    fall() { tone(900, 130, 0.75, 0.2, 'triangle'); hiss('lowpass', 900, 120, 0.4, 0.3, 1, 0.65); },
    pick() { [523, 784, 1047].forEach((f, i) => tone(f, f, 0.09, 0.14, 'triangle', i * 0.055)); },
    strom() { hiss('bandpass', 3800, 700, 0.5, 0.4, 5); tone(320, 38, 0.8, 0.28, 'sawtooth'); },
    stern(n) { const f = 523 * Math.pow(2, Math.min(12, n || 1) / 12); tone(f, f, 0.1, 0.16, 'triangle'); tone(f * 1.5, f * 1.5, 0.16, 0.14, 'triangle', 0.06); },
    krone() { [392, 523, 659].forEach((f, i) => tone(f, f, 0.14, 0.13, 'square', i * 0.07)); },
    verloren() { tone(700, 260, 0.22, 0.16, 'triangle'); },
    rettung() { tone(260, 980, 0.5, 0.18, 'triangle'); },
    rutsch() { tone(1300, 520, 0.4, 0.09, 'sawtooth'); },
    besen() { hiss('bandpass', 700, 220, 0.18, 0.4, 1.5); tone(110, 60, 0.18, 0.4, 'sine'); },
    tyre() { tone(150, 420, 0.14, 0.26, 'triangle'); },
    warn() { tone(760, 700, 0.05, 0.05, 'square'); },
    drop() { hiss('lowpass', 520, 90, 0.35, 0.32); },
    tick() { tone(440, 440, 0.12, 0.15, 'square'); },
    go() { honk(349, 0.42, 0); },
    ready(i) { honk([262, 330, 392, 494, 587, 698][i], 0.14, 0); },
    point() { [523, 659, 784].forEach((f, i) => tone(f, f, 0.16, 0.18, 'triangle', i * 0.1)); },
    win() { [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => { const at = [0, .1, .2, .3, .5, .7, .8, .9][i]; tone(f, f, i > 6 ? 0.7 : 0.14, 0.18, 'square', at); tone(f / 2, f / 2, i > 6 ? 0.7 : 0.14, 0.16, 'triangle', at); }); },
  };
  window.Ton = {
    on, play(n, a) { if (ok()) S[n](a); }, get mute() { return mute; },
    toggle() { mute = !mute; if (out) out.gain.value = mute ? 0 : 0.8; try { localStorage.setItem('autoscooter.mute', mute ? '1' : '0'); } catch (e) { /* egal */ } },
    motor(gas, speed) { if (!ac) return; const t = ac.currentTime; humGain.gain.setTargetAtTime(gas ? 0.035 + gas * 0.018 : 0, t, 0.06); hum.frequency.setTargetAtTime(48 + speed * 0.5, t, 0.08); },
    hush(q) { if (ac) q ? ac.suspend() : ac.resume(); },
  };
})();
