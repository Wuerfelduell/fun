/* Computer gegeneinander. node hecke/test/simulate.js [Partien je Zahl] [nur diese Zahl]
   Gut ist: Punkte nach Reihenfolge sind etwa gleich, der Meister schlägt den Lehrling. */
const R = require('../regeln.js'), N = +process.argv[2] || 6, NUR = +process.argv[3];
function partie(leute, saat, je) {
  const w = R.wuerfler(saat * 31 + 7), S = R.neu({ leute, saat }); let ms = 0, zuege = 0, passt = 0;
  for (;;) {
    const t = Date.now(), z = R.botZug(S, w); ms += Date.now() - t; zuege++;
    if (z.nest) { const e = R.wirkung(S, z.nest); if (e) R.wende(S, z.nest, e); }
    if (z.t) { const e = R.wirkung(S, z.t); if (e) { R.wende(S, z.t, e); je && je(S, z.t, e); } } else passt++;
    const f = R.botFahne(S, w); if (f >= 0) R.stecke(S, f);
    R.weiter(S); if (S.fertig) { je && je(S, null, R.abrechnen(S)); R.abrechnen(S); if (S.ende) break; R.pflanze(S); }
  }
  return { S, ms: ms / zuege, passt };
}
module.exports = { partie };
if (require.main === module) for (const n of [2, 3, 4, 5, 6]) {
  if (NUR && NUR !== n) continue;
  const platz = Array(n).fill(0), art = {}, geraet = {}, fig = {}; let ms = 0, faellt = 0, passt = 0, erst = 0, g = 0, rest = 0; const stufen = {};
  for (let s = 1; s <= N; s++) {
    const L = Array.from({ length: n }, (_, i) => ({ name: 'B' + i, platz: i, bot: process.argv[4] ? ['lehrling', 'geselle', 'meister'][(i + s) % 3] : 'geselle' }));
    const e = partie(L, s, (S, t, w) => { if (t) { geraet[t.k] = (geraet[t.k] || 0) + 1; faellt += w.faellt.length; } else { g++; w.plus.forEach((p, i) => (platz[(i - S.erster + n) % n] += p)); erst += w.p[w.fig]; const id = S.figs[w.fig].id; (fig[id] = fig[id] || []).push(w.p[w.fig]); rest += S.leute.reduce((s, l) => s + l.fahnen, 0); } });
    ms += e.ms; passt += e.passt; e.S.leute.forEach((l) => ((stufen[l.bot] = stufen[l.bot] || []).push(l.punkte)));
  }
  const m = (l) => Math.round(l.reduce((a, b) => a + b, 0) / l.length);
  console.log(n, 'nach Reihenfolge je Garten', platz.map((x) => (x / g).toFixed(1)).join(' '), '| Sieger im Schnitt', Math.round(erst / g) + ' %', '| gefallen je Garten', Math.round(faellt / g), '| Fähnchen übrig', (rest / g).toFixed(1), '| passt', passt, '| ms', Math.round(ms / N), JSON.stringify(geraet), JSON.stringify(Object.fromEntries(Object.entries(stufen).map(([k, l]) => [k, m(l)]))));
  if (process.argv[5]) console.log(Object.entries(fig).map(([k, l]) => [k, m(l), l.length]).sort((a, b) => b[1] - a[1]).join(' | '));
}
