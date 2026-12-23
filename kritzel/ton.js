/* Geräusche (alles gerechnet) und die Stimme des Königs (Sprachausgabe des Handys, falls es Deutsch kann). */
(() => {
let ac = null, rausch = null, an = true;
try { an = localStorage.getItem('kritzel.ton') !== '0'; } catch (e) { /* egal */ }
function start() {
  if (!an) return null;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const q = ac.createBufferSource(), f = ac.createBiquadFilter(); rausch = ac.createGain(); rausch.gain.value = 0;
      q.buffer = b; q.loop = true; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.8; q.connect(f).connect(rausch).connect(ac.destination); q.start();
    }
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { ac = null; }
  return ac;
}
function ton(f, wann, dauer, laut = 0.12, art = 'triangle', nach = f) {
  if (!start()) return;
  const t = ac.currentTime + wann, o = ac.createOscillator(), g = ac.createGain();
  o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(nach, t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dauer + 0.02);
}
let stimme = null;
const suchen = () => { try { const v = speechSynthesis.getVoices().filter((s) => /^de/i.test(s.lang)); stimme = v.find((s) => /AT/i.test(s.lang)) || v[0] || null; } catch (e) { /* keine Stimme */ } };
suchen(); try { speechSynthesis.addEventListener('voiceschanged', suchen); } catch (e) { /* keine Stimme */ }
window.Ton = {
  get an() { return an; },
  schalten() { an = !an; try { localStorage.setItem('kritzel.ton', an ? '1' : '0'); } catch (e) { /* egal */ } if (!an) { this.stift(0); this.still(); } return an; },
  start,
  /** Kratzen des Stifts, v = Tempo 0 bis 1 */
  stift(v) { if (ac && rausch) rausch.gain.setTargetAtTime(an ? v * 0.05 : 0, ac.currentTime, 0.03); },
  tipp() { ton(520, 0, 0.07, 0.08); },
  hm() { ton(130, 0, 0.32, 0.1, 'sawtooth', 105); },
  tick() { ton(1500, 0, 0.03, 0.06, 'square'); },
  runter() { ton(420, 0, 0.16, 0.07, 'triangle', 260); },
  falsch() { ton(210, 0, 0.2, 0.12, 'square', 120); },
  richtig() { [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.08, 0.25)); },
  könig() { [392, 392, 523, 392, 523].forEach((f, i) => ton(f, [0, 0.12, 0.24, 0.42, 0.54][i], 0.22, 0.09, 'sawtooth')); },
  aus() { [330, 294, 247].forEach((f, i) => ton(f, i * 0.16, 0.28)); },
  sag(text) { if (!an || !stimme) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = stimme; u.lang = stimme.lang; u.pitch = 0.55; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) { /* dann stumm */ } },
  still() { try { speechSynthesis.cancel(); } catch (e) { /* egal */ } },
};
})();
