// Bots gegeneinander, ohne Anzeige: node schafe/test/simulate.js
const { Herde } = require('../herde.js'), { Bots } = require('../bots.js');
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function runde(r, H, stufen, seed) {
  const plaetze = stufen.map((s, i) => (s ? i : -1)).filter((i) => i >= 0), w = Herde.neueWeide(r, H, plaetze, rng(seed));
  const bots = stufen.map((stufe) => ({ stufe })), z = { drin: 0, raus: 0, wuff: 0, wolf: 0, buexe: 0 };
  let n = 0;
  while (!w.aus && n++ < 60 * 400) {
    for (const i of plaetze) if (stufen[i] !== 'steht') Bots.denke(w, i, bots[i], 1 / 60);
    Herde.schritt(w, 1 / 60);
    for (const e of w.ereignisse) if (e.art in z) z[e.art]++;
    w.ereignisse.length = 0;
    for (const q of [...w.schafe, ...w.hunde]) if (!(q.x >= 0 && q.x <= 360 && q.y >= 0 && q.y <= H)) throw new Error('außerhalb der Weide: ' + JSON.stringify(q));
  }
  return { p: Herde.stand(w), t: w.t, sieger: w.sieger, frei: w.schafe.filter((s) => s.in < 0).length, z };
}
const N = 40;
function reihe(name, r, H, stufen) {
  const s = [0, 0, 0, 0], sieg = [0, 0, 0, 0], z = {}; let frei = 0, t = 0, tmax = 0;
  for (let k = 0; k < N; k++) {
    const e = runde(r, H, stufen, k + 1); frei += e.frei; t += e.t; tmax = Math.max(tmax, e.t);
    e.p.forEach((v, i) => { s[i] += v / N; });
    if (r.stechen) sieg[e.sieger]++; else e.p.forEach((v, i) => { if (v === Math.max(...e.p)) sieg[i]++; });
    for (const q in e.z) z[q] = (z[q] || 0) + e.z[q] / N;
  }
  console.log(name.padEnd(30), 'Schafe', s.map((v) => v.toFixed(1)).join(' '), '| Siege', sieg.join(' '), '| frei', (frei / N).toFixed(1), '| Dauer', (t / N).toFixed(0), 'max', tmax.toFixed(0), '|', Object.entries(z).map(([q, v]) => q + ' ' + v.toFixed(0)).join(' '));
}
const [r1, r2, r3] = Herde.RUNDEN, f = 'flink';
reihe('Wiese, 4 flink', r1, 540, [f, f, f, f]);
reihe('Heide, 4 flink', r2, 440, [f, f, f, f]);
reihe('Nacht, 4 flink', r3, 540, [f, f, f, f]);
reihe('Duell flink', r1, 500, [f, f, 0, 0]);
reihe('gerissen gegen lahm', r1, 540, ['gerissen', 'lahm', 'flink', 'lahm']);
reihe('Rot steht nur', r1, 540, ['steht', f, f, f]);
reihe('Stechen', Herde.STECHEN, 500, [f, f, 0, 0]);
