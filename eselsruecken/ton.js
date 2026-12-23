/* Geräusche aus dem Synthesizer: Puffer, Weichen, Bremse, Horn und der Esel. */
(() => {
  'use strict';
  let ac = null, out, noise, mute = false, zuletzt = 0, quietsch = null;
  try { mute = localStorage.getItem('eselsruecken.stumm') === '1'; } catch (e) { /* ohne Speicher */ }
  function an() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.8; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); quietsch = ac.createGain(); quietsch.gain.value = 0; s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2900; f.Q.value = 14; s.connect(f); f.connect(quietsch); quietsch.connect(out); s.start();
  }
  function ton(f0, f1, len, vol, type = 'sine', at = 0) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function zisch(type, f0, f1, len, vol, at = 0) {
    const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  const horn = (len, at) => { ton(311, 311, len, 0.13, 'sawtooth', at); ton(370, 370, len, 0.11, 'sawtooth', at); };
  const T = {
    stoss(o) { const n = ac.currentTime; if (n - zuletzt < 0.05) return; zuletzt = n; const v = Math.min(0.6, 0.06 + o.kmh / 16); ton(190, 60, 0.18, v); ton(900, 500, 0.09, v * 0.25, 'triangle'); zisch('lowpass', 2200, 300, 0.1, v * 0.7); if (o.boese) { zisch('bandpass', 1800, 500, 0.4, 0.5, 0.03); T.esel(); } },
    klack() { ton(1300, 700, 0.04, 0.05, 'square'); }, weiche() { ton(520, 300, 0.05, 0.16, 'square'); ton(300, 200, 0.06, 0.18, 'square', 0.07); }, besetzt() { ton(150, 130, 0.16, 0.2, 'square'); },
    los() { zisch('highpass', 3000, 1200, 0.18, 0.1); }, pfiff() { ton(1400, 1400, 0.14, 0.09); }, kuppel() { ton(260, 120, 0.12, 0.3, 'triangle'); }, lok() { ton(70, 95, 0.5, 0.2, 'sawtooth'); },
    wartet() { ton(660, 660, 0.14, 0.12, 'triangle'); ton(523, 523, 0.22, 0.12, 'triangle', 0.16); }, einfahrt() { zisch('lowpass', 500, 160, 1.2, 0.18); },
    abfahrt() { horn(0.22, 0); horn(0.55, 0.32); zisch('lowpass', 300, 900, 1.4, 0.2, 1); }, falsch() { T.esel(); }, stau() { T.besetzt(); },
    eis() { zisch('highpass', 5200, 2600, 0.1, 0.35); ton(1900, 1100, 0.06, 0.12, 'triangle'); }, frost() { ton(2100, 2600, 0.3, 0.05, 'sine'); }, verboten() { T.esel(); },
    esel() { ton(620, 980, 0.28, 0.16, 'sawtooth', 0.08); ton(420, 210, 0.42, 0.2, 'sawtooth', 0.4); ton(600, 940, 0.22, 0.12, 'sawtooth', 0.86); ton(400, 200, 0.4, 0.16, 'sawtooth', 1.1); },
    gut() { [523, 659, 784, 1047].forEach((f, i) => ton(f, f, i > 2 ? 0.5 : 0.14, 0.16, 'triangle', i * 0.12)); }, tipp() { ton(700, 700, 0.04, 0.08, 'triangle'); },
  };
  window.Ton = {
    an, spiel(n, o) { if (ac && !mute && ac.state === 'running' && T[n]) T[n](o || {}); }, get stumm() { return mute; },
    um() { mute = !mute; if (out) out.gain.value = mute ? 0 : 0.8; try { localStorage.setItem('eselsruecken.stumm', mute ? '1' : '0'); } catch (e) { /* egal */ } },
    bremse(ja) { if (ac) quietsch.gain.setTargetAtTime(ja ? 0.5 : 0, ac.currentTime, 0.04); }, ruhe(ja) { if (ac) ja ? ac.suspend() : ac.resume(); },
  };
})();
