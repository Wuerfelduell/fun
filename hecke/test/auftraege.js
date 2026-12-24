/* Rechnet aus, wie ähnlich der Meister-Computer jede Figur hinbekommt, und schlägt die Sterne vor.
   node hecke/test/auftraege.js [Teil] [Teile]    Teile lassen sich gleichzeitig rechnen. Die Ergebnisse gehören in ZIELE in auftraege.js. */
const R = require('../regeln.js'), { AUFTRAEGE } = require('../auftraege.js');
const TEIL = +process.argv[2] || 0, VON = +process.argv[3] || 1;
AUFTRAEGE.forEach((A, i) => {
  if (i % VON !== TEIL) return;
  const l = [1, 2, 3, 4, 5].map((saat) => {
    const w = R.wuerfler(saat), S = R.neu({ art: 'auftrag', saat, leute: [{ bot: 'meister' }], ...A });
    while (!S.ende) { const z = R.botZug(S, w); if (z.t) R.wende(S, z.t, R.wirkung(S, z.t)); R.weiter(S); }
    return R.mittel(S);
  }).sort((a, b) => a - b), m = l[3], z = [0.6, 0.78, 0.92].map((f) => Math.round(m * f));
  console.log(String(i + 1).padStart(2), A.name.padEnd(20), l.join(' '), '→', JSON.stringify(z));
});
