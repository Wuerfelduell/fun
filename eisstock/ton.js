/* Geräusche aus dem Synthesizer: Gleiten auf dem Eis, Holz auf Holz, Schnee, Wasser, Gurren. */
(function () {
  'use strict';
  let ac = null, out = null, noise = null, mute = false, glide = null, last = 0;
  try { mute = localStorage.getItem('eisstock.mute') === '1'; } catch (e) { /* ohne Speicher */ }
  function on() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.8; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 0.9; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); glide = { f, g };
  }
  function tone(f0, f1, len, vol, type, at) {
    const t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(type, f0, f1, len, vol, q, at) {
    const t = ac.currentTime + (at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  const ok = () => ac && !mute && ac.state === 'running', cap = v => Math.max(0.05, Math.min(1, v));
  const tune = (list, step, vol) => { if (ok()) list.forEach((f, i) => tone(f, f, i === list.length - 1 ? 0.5 : step * 1.2, vol, 'triangle', i * step)); };
  window.Ton = {
    on, get mute() { return mute; },
    toggle() { mute = !mute; if (out) out.gain.value = mute ? 0 : 0.8; try { localStorage.setItem('eisstock.mute', mute ? '1' : '0'); } catch (e) { /* egal */ } },
    hush(q) { if (ac) q ? ac.suspend() : ac.resume(); },
    /** Dauergeräusch, v = Tempo des schnellsten Stocks */
    gleiten(v) { if (!glide) return; const k = Math.min(1, v / 30); glide.g.gain.setTargetAtTime(k * 0.3, ac.currentTime, 0.05); glide.f.frequency.setTargetAtTime(260 + k * 900, ac.currentTime, 0.05); },
    schuss(p) { if (ok()) { hiss('lowpass', 900, 300, 0.16, 0.2 + p * 0.3, 0.8); tone(150, 90, 0.12, 0.25, 'sine'); } },
    klack(p) { if (!ok() || ac.currentTime - last < 0.02) return; last = ac.currentTime; const v = cap(p * 1.6); tone(620, 380, 0.09, v * 0.5, 'triangle'); tone(1250, 900, 0.05, v * 0.3, 'square'); hiss('bandpass', 2200, 1100, 0.05, v * 0.5, 1.4); },
    fassl(p) { if (ok()) { tone(190, 95, 0.22, cap(p * 1.4) * 0.6); hiss('bandpass', 700, 300, 0.08, 0.3, 1.2); } },
    schnee() { if (ok()) hiss('lowpass', 1400, 260, 0.4, 0.5, 0.6); },
    platsch() { if (ok()) { hiss('lowpass', 2600, 300, 0.6, 0.5, 0.8); tone(260, 70, 0.3, 0.35); tone(180, 420, 0.1, 0.18, 'sine', 0.42); } },
    gurr() { if (ok()) for (const [a, b, t] of [[430, 560, 0], [600, 470, 0.13]]) for (let i = 0; i < 4; i++) tone(a + (b - a) * i / 4, a + (b - a) * (i + 1) / 4, 0.045, 0.16, 'triangle', t + i * 0.034); },
    flattern() { if (ok()) for (let i = 0; i < 9; i++) hiss('bandpass', 700, 420, 0.06, 0.32 - i * 0.025, 1.2, i * 0.095); },
    strom() { if (ok()) { tone(900, 40, 0.7, 0.2, 'sawtooth'); hiss('highpass', 3000, 5000, 0.1, 0.3, 1); } },
    punkt(i) { if (ok()) { const f = 523 * Math.pow(1.122, i * 2); tone(f, f, 0.14, 0.25, 'triangle'); tone(f * 1.5, f * 1.5, 0.22, 0.2, 'triangle', 0.09); } },
    dran(i) { tune([[392, 587], [440, 659], [494, 740], [587, 880], [659, 988], [698, 1047]][i] || [440], 0.08, 0.11); },
    schade() { tune([330, 294, 233], 0.15, 0.16); },
    sieg() { tune([392, 494, 587, 784, 587, 784], 0.13, 0.22); },
  };
})();
