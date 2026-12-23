/* Geräusche aus dem Synthesizer: Dieselmotor, Erde, Blech, Hupe. */
(function () {
  'use strict';
  let ac = null, out = null, rausch = null, mot = null, erde = null, stumm = false;
  try { stumm = localStorage.getItem('tiefstapler.stumm') === '1'; } catch (e) { /* ohne Speicher */ }
  function an() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = stumm ? 0 : 0.8; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
    rausch = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    /* Motor: Sägezahn durch einen Tiefpass, mit Zündtakt. Erde: Rauschen, lauter beim Schneiden. */
    const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 42; o2.frequency.value = 21; f.type = 'lowpass'; f.frequency.value = 180; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(out); o.start(); o2.start(); mot = { o, o2, f, g };
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), h = ac.createGain(); s.buffer = rausch; s.loop = true; b.type = 'bandpass'; b.frequency.value = 500; b.Q.value = 0.6; h.gain.value = 0; s.connect(b); b.connect(h); h.connect(out); s.start(); erde = { b, h };
  }
  const da = () => ac && !stumm && ac.state === 'running';
  function ton(f0, f1, len, laut, art, ab) {
    const t = ac.currentTime + (ab || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = art || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function zisch(art, f0, f1, len, laut, q, ab) {
    const t = ac.currentTime + (ab || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rausch; f.type = art; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  const lied = (l, schritt, laut) => { if (da()) l.forEach((f, i) => ton(f, f, i === l.length - 1 ? 0.45 : schritt * 1.2, laut, 'triangle', i * schritt)); };
  let schlagT = 0;
  window.Ton = {
    an, get stumm() { return stumm; },
    um() { stumm = !stumm; if (out) out.gain.value = stumm ? 0 : 0.8; try { localStorage.setItem('tiefstapler.stumm', stumm ? '1' : '0'); } catch (e) { /* egal */ } },
    ruhe(q) { if (ac) q ? ac.suspend() : ac.resume(); },
    /* last 0..1: wie sehr sich der Motor plagt, grab 0..1: wie viel Erde gerade geschnitten wird */
    motor(an, last, grab, hart) { if (!ac) return; const t = ac.currentTime; mot.g.gain.setTargetAtTime(an ? 0.05 + last * 0.09 : 0, t, 0.08); mot.o.frequency.setTargetAtTime(40 + last * 26, t, 0.07); mot.o2.frequency.setTargetAtTime(20 + last * 13, t, 0.07); mot.f.frequency.setTargetAtTime(150 + last * 260, t, 0.07); erde.h.gain.setTargetAtTime(grab * 0.32, t, 0.03); erde.b.frequency.setTargetAtTime(hart ? 1500 : 480, t, 0.05); },
    meissel() { if (da() && ac.currentTime > schlagT) { schlagT = ac.currentTime + 0.085; ton(190, 90, 0.06, 0.4, 'square'); zisch('bandpass', 2600, 1800, 0.05, 0.4, 2); } },
    klonk() { if (da() && ac.currentTime > schlagT) { schlagT = ac.currentTime + 0.3; ton(420, 300, 0.16, 0.3, 'square'); ton(1130, 1000, 0.2, 0.1, 'triangle'); } },
    kipp() { if (da()) { zisch('lowpass', 900, 180, 0.55, 0.7, 0.7); ton(90, 48, 0.3, 0.45, 'sine', 0.05); } },
    hupe(i) { if (da()) { const f = [330, 294, 392, 262, 440, 349][i] || 330; for (const b of [0, 0.13]) { ton(f, f, 0.1, 0.12, 'square', b); ton(f * 1.26, f * 1.26, 0.1, 0.1, 'square', b); } } },
    rutsch() { if (da()) { zisch('lowpass', 500, 120, 0.8, 0.6, 0.6); ton(70, 40, 0.6, 0.3); } },
    fahne() { lied([523, 784, 1047], 0.07, 0.17); }, weg() { lied([440, 330, 247], 0.1, 0.14); }, fund() { lied([784, 988, 1319, 1568], 0.06, 0.15); }, zwerg() { lied([392, 370, 349, 330], 0.14, 0.15); },
    aua(t) { if (!da()) return; if (t === 'strom') { for (let i = 0; i < 6; i++) zisch('highpass', 3000, 2000, 0.05, 0.4, 1, i * 0.07); ton(100, 50, 0.6, 0.4, 'sawtooth'); } else { zisch('bandpass', t === 'gas' ? 3500 : 1200, t === 'gas' ? 3000 : 600, 1.1, 0.5, 1); ton(300, 120, 0.3, 0.3, 'square'); } },
    donner() { if (da()) { zisch('lowpass', 300, 60, 1.6, 0.9, 0.7); } }, ruettel() { if (da()) for (let i = 0; i < 14; i++) ton(75, 55, 0.05, 0.45, 'square', i * 0.055); },
    tipp() { if (da()) ton(620, 520, 0.04, 0.1, 'triangle'); }, sieg() { lied([392, 523, 659, 784, 659, 784, 1047], 0.12, 0.2); }, schade() { lied([330, 294, 233], 0.16, 0.16); },
  };
})();
