/* Geräusche aus dem Synthesizer: Ziegel, Kelle, Gummihammer, Blümchen. */
(function () {
  'use strict';
  let ac = null, out = null, rausch = null, stumm = false;
  try { stumm = localStorage.getItem('mauer.stumm') === '1'; } catch (e) { /* ohne Speicher */ }
  function an() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = stumm ? 0 : 0.8; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
    rausch = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function ton(f0, f1, len, laut, art, ab) {
    const t = ac.currentTime + (ab || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = art || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function zisch(art, f0, f1, len, laut, q, ab) {
    const t = ac.currentTime + (ab || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rausch; f.type = art; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  const da = () => ac && !stumm && ac.state === 'running';
  const lied = (l, schritt, laut) => { if (da()) l.forEach((f, i) => ton(f, f, i === l.length - 1 ? 0.5 : schritt * 1.2, laut, 'triangle', i * schritt)); };
  window.Ton = {
    an, get stumm() { return stumm; },
    um() { stumm = !stumm; if (out) out.gain.value = stumm ? 0 : 0.8; try { localStorage.setItem('mauer.stumm', stumm ? '1' : '0'); } catch (e) { /* egal */ } },
    ruhe(q) { if (ac) q ? ac.suspend() : ac.resume(); },
    nimm() { if (da()) { zisch('bandpass', 1800, 900, 0.06, 0.25, 1.5); ton(480, 380, 0.05, 0.12, 'triangle'); } },
    rast() { if (da()) ton(900, 760, 0.025, 0.07, 'triangle'); },
    setz() { if (da()) { zisch('lowpass', 1200, 200, 0.18, 0.5, 0.7); ton(170, 90, 0.14, 0.4); zisch('bandpass', 2600, 1400, 0.22, 0.14, 0.8, 0.08); } },
    klopf(d) { if (da()) { const v = 0.25 + Math.min(1, d / 10) * 0.5; ton(230 - d * 8, 80, 0.13, v); zisch('lowpass', 900, 250, 0.07, v * 0.8, 0.8); } },
    kappen() { if (da()) { ton(2100, 1500, 0.05, 0.25, 'square'); zisch('highpass', 2500, 1500, 0.12, 0.4, 0.8, 0.02); } },
    blume(i) { if (da()) { const f = 520 * Math.pow(1.06, (i || 0) % 7); ton(f * 0.5, f, 0.16, 0.2, 'sine'); ton(f * 1.5, f * 1.3, 0.2, 0.12, 'triangle', 0.13); } },
    kran() { if (da()) { zisch('bandpass', 300, 700, 0.5, 0.2, 3); zisch('lowpass', 700, 120, 0.3, 0.6, 0.7, 0.55); ton(110, 60, 0.3, 0.5, 'sine', 0.55); } },
    gut() { lied([587, 880], 0.07, 0.16); }, schnur() { lied([659, 880, 1175], 0.06, 0.17); }, schief() { lied([311, 220], 0.12, 0.16); },
    schicht() { lied([523, 659, 784, 1047], 0.08, 0.18); }, zettel() { lied([784, 988, 784, 1175], 0.06, 0.13); },
    dran(i) { lied([[392, 587], [440, 659], [494, 740], [587, 880], [659, 988], [698, 1047]][i] || [440], 0.08, 0.1); },
    sieg() { lied([392, 494, 587, 784, 587, 784], 0.13, 0.22); }, schade() { lied([330, 294, 233], 0.15, 0.16); },
  };
})();
