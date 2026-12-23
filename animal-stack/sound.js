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
  // Stimmen: w Wellenform, f Tonhöhen nacheinander, d Dauer, n Wiederholungen, am Zittern in Hz, lp Dumpfheit, h Hauchen
  const VOICE = {
    elefant: { w: 'sawtooth', f: [310, 620, 700, 480], d: 0.55, lp: 2200, am: 24 }, giraffe: { w: 'sine', f: [150, 130, 160], d: 0.5 },
    krokodil: { w: 'sawtooth', f: [70, 95, 60], d: 0.5, lp: 500, am: 28, h: 0.5 }, schwein: { w: 'sawtooth', f: [150, 210, 120], d: 0.16, n: 2, lp: 1300, am: 45, h: 0.4 },
    pinguin: { w: 'square', f: [480, 520, 400], d: 0.16, n: 2, lp: 1800 }, nilpferd: { w: 'sawtooth', f: [95, 120, 65], d: 0.6, lp: 600, am: 16 },
    schildkroete: { w: 'sine', f: [880, 700], d: 0.22 }, flamingo: { w: 'square', f: [620, 560], d: 0.09, n: 3, lp: 2200 },
    kamel: { w: 'sawtooth', f: [170, 240, 150, 190], d: 0.6, lp: 900, am: 20 }, dackel: { w: 'sawtooth', f: [430, 520, 230], d: 0.11, n: 2, lp: 1900, h: 0.3 },
    schaf: { w: 'sawtooth', f: [340, 360, 310], d: 0.6, lp: 1700, am: 13 }, igel: { w: 'triangle', f: [1300, 1500], d: 0.06, n: 4, h: 0.6 },
    loewe: { w: 'sawtooth', f: [110, 170, 75], d: 0.8, lp: 900, am: 32, h: 0.6 }, wal: { w: 'sine', f: [190, 330, 620, 280], d: 1 },
    hase: { w: 'sine', f: [1350, 1750], d: 0.08, n: 2 }, kuh: { w: 'sawtooth', f: [125, 170, 165, 115], d: 0.9, lp: 700 },
    oktopus: { w: 'sine', f: [260, 640], d: 0.08, n: 5 }, schnecke: { w: 'sine', f: [520, 300, 260], d: 0.6, am: 7 },
    baer: { w: 'sawtooth', f: [100, 130, 70], d: 0.55, lp: 700, am: 30, h: 0.4 }, eule: { w: 'sine', f: [410, 440, 390], d: 0.24, n: 2 },
    trex: { w: 'sawtooth', f: [260, 320, 85], d: 0.85, lp: 1500, am: 38, h: 0.7 },
  };
  function voice(id, high) {
    const v = VOICE[id]; if (!v || !ok()) return;
    const k = (high ? 1.35 : 1) * (0.95 + Math.random() * 0.1);
    for (let i = 0; i < (v.n || 1); i++) {
      const t = ac.currentTime + 0.02 + i * (v.d + 0.06), o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
      o.type = v.w; v.f.forEach((q, j) => j ? o.frequency.exponentialRampToValueAtTime(q * k, t + v.d * j / (v.f.length - 1)) : o.frequency.setValueAtTime(q * k, t));
      f.type = 'lowpass'; f.frequency.value = v.lp || 4000;
      const top = v.w === 'sine' ? 0.2 : 0.13;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(top, t + 0.03); g.gain.setValueAtTime(top, t + v.d * 0.65); g.gain.exponentialRampToValueAtTime(0.0001, t + v.d);
      o.connect(f); f.connect(g); g.connect(out);
      if (v.am) { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = v.am; a.gain.value = top * 0.5; l.connect(a); a.connect(g.gain); l.start(t); l.stop(t + v.d); }
      if (v.h) hiss('bandpass', v.f[0] * 5 * k, v.f[v.f.length - 1] * 5 * k, v.d, 0.12 * v.h, 1, 0.02 + i * (v.d + 0.06));
      o.start(t); o.stop(t + v.d + 0.02);
    }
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
    voice,
    gift() { if (!ok()) return; [660, 880, 1175].forEach((f, i) => tone(f, f, 0.14, 0.14, 'triangle', i * 0.07)); },
    wave() { if (!ok()) return; hiss('lowpass', 300, 1500, 1.6, 0.4, 0.7); hiss('lowpass', 1500, 250, 1.8, 0.35, 0.7, 1.5); },
    glue() { if (ok()) tone(190, 90, 0.14, 0.3, 'sine'); },
    drop() { if (ok()) tone(760, 380, 0.16, 0.12, 'triangle'); },
    tick() { if (ok()) tone(1150, 900, 0.03, 0.07, 'square'); },
    turn(i) { if (!ok()) return; const f = [392, 440, 494, 587][i] || 440; tone(f, f, 0.12, 0.16, 'triangle'); tone(f * 1.5, f * 1.5, 0.18, 0.16, 'triangle', 0.09); },
    lose() { if (!ok()) return; [330, 294, 247].forEach((f, i) => tone(f, f * 0.94, 0.24, 0.2, 'triangle', 0.1 + i * 0.16)); },
    win() { if (!ok()) return; [392, 494, 587, 784, 587, 784].forEach((f, i) => tone(f, f, i === 5 ? 0.6 : 0.16, 0.22, 'triangle', i * 0.13)); },
    hush(q) { if (ac) q ? ac.suspend() : ac.resume(); },
  };
})();
