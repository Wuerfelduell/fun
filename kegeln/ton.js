/* Geräusche aus dem Synthesizer: rollende Kugel, klappernde Kegel, bellender Pudel. */
(function () {
  'use strict';
  let ac = null, out = null, noise = null, mute = false, roll = null, last = 0;
  try { mute = localStorage.getItem('kegeln.mute') === '1'; } catch (e) { /* ohne Speicher */ }
  function on() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.8; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 200; f.Q.value = 2; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); roll = { f, g };
  }
  function tone(f0, f1, len, vol, type, at) {
    const t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(type, f0, f1, len, vol, q, at) {
    const t = ac.currentTime + (at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  const ok = () => ac && !mute && ac.state === 'running', cap = v => Math.max(0.06, Math.min(1, v));
  const tune = (list, step, vol) => { if (ok()) list.forEach((f, i) => tone(f, f, i === list.length - 1 ? 0.5 : step * 1.3, vol, 'triangle', i * step)); };
  window.Ton = {
    on, get mute() { return mute; },
    toggle() { mute = !mute; if (out) out.gain.value = mute ? 0 : 0.8; try { localStorage.setItem('kegeln.mute', mute ? '1' : '0'); } catch (e) { /* egal */ } },
    hush(q) { if (ac) q ? ac.suspend() : ac.resume(); },
    /** Dauergeräusch, v = Tempo der rollenden Kugel, 0 = in der Luft oder weg */
    rollen(v) { if (!roll) return; const k = Math.min(1, v / 13); roll.g.gain.setTargetAtTime(k * 0.55, ac.currentTime, 0.04); roll.f.frequency.setTargetAtTime(90 + k * 260, ac.currentTime, 0.05); },
    wurf(p) { if (ok()) { tone(120, 55, 0.2, 0.3 + p * 0.3); hiss('lowpass', 500, 120, 0.18, 0.4, 1); } },
    plumps(p) { if (ok()) { tone(100, 45, 0.18, cap(p) * 0.6); hiss('lowpass', 400, 100, 0.12, cap(p) * 0.5, 1); } },
    klack(p) { if (!ok() || ac.currentTime - last < 0.012) return; last = ac.currentTime; const v = cap(p * 1.3), f = 700 + Math.random() * 500; tone(f, f * 0.72, 0.09, v * 0.4, 'triangle'); tone(f * 2.3, f * 1.8, 0.045, v * 0.22, 'square'); hiss('bandpass', 2400, 1200, 0.05, v * 0.4, 1.5); },
    boing() { if (ok()) { tone(190, 520, 0.16, 0.35, 'triangle'); tone(520, 260, 0.2, 0.18, 'sine', 0.13); } },
    quiek() { if (ok()) { tone(700, 1300, 0.09, 0.2, 'triangle'); tone(1100, 600, 0.12, 0.16, 'triangle', 0.1); } },
    rutsch() { if (ok()) tone(500, 1500, 0.32, 0.25, 'sine'); },
    sprung() { if (ok()) { tone(140, 620, 0.22, 0.35, 'triangle'); tone(280, 1240, 0.22, 0.12, 'sine'); } },
    summ() { if (ok()) { tone(90, 160, 0.5, 0.3, 'sawtooth'); } },
    pfiff() { if (ok()) for (const t of [0, 0.28]) { tone(880, 860, 0.22, 0.12, 'square', t); tone(1110, 1090, 0.22, 0.1, 'square', t); } },
    muh() { if (ok()) { tone(170, 120, 0.7, 0.3, 'sawtooth'); } },
    schmatz() { if (ok()) { hiss('bandpass', 500, 1600, 0.22, 0.4, 4); tone(140, 260, 0.2, 0.25, 'sawtooth'); } },
    platsch() { if (ok()) { hiss('lowpass', 2600, 300, 0.7, 0.6, 0.8); tone(260, 70, 0.3, 0.35); for (let i = 0; i < 4; i++) tone(200 + i * 60, 420 + i * 70, 0.09, 0.14, 'sine', 0.4 + i * 0.12); } },
    wuff() { if (ok()) for (const t of [0, 0.24, 0.62]) { tone(430, 210, 0.13, 0.3, 'sawtooth', t); hiss('bandpass', 900, 420, 0.12, 0.45, 1.6, t); } },
    punkt(i) { if (ok()) { const f = 440 * Math.pow(1.0595, i * 2); tone(f, f, 0.12, 0.2, 'triangle'); } },
    dran(i) { tune([[392, 587], [440, 659], [494, 740], [587, 880], [659, 988], [698, 1047]][i] || [440], 0.08, 0.1); },
    neune() { tune([523, 659, 784, 1047, 784, 1047], 0.1, 0.22); }, gut() { tune([523, 784], 0.1, 0.18); },
    schade() { tune([330, 294, 233], 0.15, 0.16); }, sieg() { tune([392, 494, 587, 784, 587, 784, 988], 0.13, 0.22); },
  };
})();
