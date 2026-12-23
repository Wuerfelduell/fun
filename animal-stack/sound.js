/* Geräusche aus dem Synthesizer: Holz auf Holz, Platschen, kleine Melodien. */
(function () {
  'use strict';
  let ac = null, out = null, noise = null, mute = false, last = 0;
  try { mute = localStorage.getItem('animalstack.mute') === '1'; } catch (e) { /* ohne Speicher */ }

  function on() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.8;
    const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(f0, f1, len, vol, type, at) {
    const t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(type, f0, f1, len, vol, q, at) {
    const t = ac.currentTime + (at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = type; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  const ok = () => ac && !mute && ac.state === 'running';

  window.Sound = {
    on,
    get mute() { return mute; },
    toggle() { mute = !mute; if (out) out.gain.value = mute ? 0 : 0.8; try { localStorage.setItem('animalstack.mute', mute ? '1' : '0'); } catch (e) { /* egal */ } },
    // Holzklacken: großes Tier klingt tief
    knock(force, size) {
      if (!ok()) return;
      const n = ac.currentTime; if (n - last < 0.035) return; last = n;
      const v = Math.min(0.55, 0.06 + force * 0.07), f = 520 / Math.sqrt(size + 0.4) * (0.94 + Math.random() * 0.12);
      tone(f, f * 0.62, 0.11, v, 'triangle'); tone(f * 2.4, f * 1.9, 0.045, v * 0.45, 'sine'); hiss('bandpass', f * 4, f * 3, 0.03, v * 0.6, 1.4);
    },
    splash(size) { if (!ok()) return; hiss('lowpass', 2600, 260, 0.75, 0.5, 0.8); hiss('bandpass', 900, 2400, 0.35, 0.22, 1.2, 0.08); tone(150 / Math.sqrt(size), 60, 0.3, 0.4, 'sine'); },
    drop() { if (ok()) tone(760, 380, 0.16, 0.12, 'triangle'); },
    tick() { if (ok()) tone(1150, 900, 0.03, 0.07, 'square'); },
    turn(i) { if (!ok()) return; const f = [392, 440, 494, 587][i] || 440; tone(f, f, 0.12, 0.16, 'triangle'); tone(f * 1.5, f * 1.5, 0.18, 0.16, 'triangle', 0.09); },
    lose() { if (!ok()) return; [330, 294, 247].forEach((f, i) => tone(f, f * 0.94, 0.24, 0.2, 'triangle', 0.1 + i * 0.16)); },
    win() { if (!ok()) return; [392, 494, 587, 784, 587, 784].forEach((f, i) => tone(f, f, i === 5 ? 0.6 : 0.16, 0.22, 'triangle', i * 0.13)); },
    hush(q) { if (ac) q ? ac.suspend() : ac.resume(); },
  };
})();
