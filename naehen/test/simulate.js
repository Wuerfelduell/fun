/* Computer spielen gegeneinander. node naehen/test/simulate.js [Partien je Zahl] [Kunde]
   Gut ist: kein Platz in der Reihenfolge ist deutlich besser, der Meister schlägt den Lehrling, es platzt oft, aber nicht alles. */
const R = require('../regeln.js');
function zug(S, w, z) {
  const erg = { platzt: 0, knopf: 0, kette: 0 }, zaehl = (L) => { if (L.length) { erg.platzt += L.length; erg.kette = Math.max(erg.kette, L.length); } };
  z = z || R.botZug(S, w);
  if (z.naht >= 0 && !R.naehen(S, z.naht, z.garn, z.guete)) throw Error('naehen');
  if (z.nadel >= 0 && !R.nadel(S, z.nadel)) throw Error('nadel');
  if (z.trenner >= 0) { const L = R.trennen(S, z.trenner); if (!L) throw Error('trenner'); zaehl(L); }
  zaehl(R.servieren(S, z.gericht).schritte);
  const d = R.weiter(S);
  if (d && d.art === 'ereignis') zaehl(d.schritte);
  if (d && d.art === 'arie') erg.arie = d.toene.reduce((n, t) => n + t.schritte.length, 0);
  erg.pass = z.naht < 0;
  return erg;
}
module.exports = { zug };
if (require.main === module) {
  const N = +process.argv[2] || 40, stufen = ['lehrling', 'geselle', 'meister'];
  for (const k in R.KUNDEN) {
    if (process.argv[3] && process.argv[3] !== k) continue;
    for (const n of [2, 3, 4, 5, 6]) {
      if (n > R.KUNDEN[k].bis) continue;
      const platz = Array(n).fill(0), siege = Array(n).fill(0); let platzt = 0, arie = 0, kette = 0, zu = 0, pass = 0, zuege = 0, ms = 0;
      for (let s = 1; s <= N; s++) {
        const w = R.wuerfler(s * 77), S = R.neu({ kunde: k, saat: s, leute: Array.from({ length: n }, (_, i) => ({ name: 'B' + i, platz: i, bot: 'geselle' })) });
        const t = Date.now();
        while (!S.ende) { const e = zug(S, w); platzt += e.platzt; kette = Math.max(kette, e.kette); arie += e.arie || 0; pass += e.pass; zuege++; }
        ms += Date.now() - t; zu += R.haelt(S);
        const L = R.rang(S); L.forEach((x) => { platz[x.i] += x.p; if (x.platz === 1) siege[x.i]++; });
      }
      console.log(k.padEnd(9), n, 'Punkte', platz.map((x) => (x / N).toFixed(1)).join(' '), '| Siege', siege.map((x) => Math.round((100 * x) / N)).join(' '), '| platzt', (platzt / N).toFixed(1), 'Arie', (arie / N).toFixed(1), 'Kette', kette, '| zu', (zu / N).toFixed(1), 'von', R.KUNDEN[k].naehte.length, '| ohne Naht', (pass / N).toFixed(1), '| ms/Zug', (ms / zuege).toFixed(1));
    }
    const st = {}; for (let s = 1; s <= N; s++) { const w = R.wuerfler(s), S = R.neu({ kunde: k, saat: s + 500, leute: [0, 1, 2].map((i) => ({ name: '', platz: i, bot: stufen[(i + s) % 3] })) }); while (!S.ende) zug(S, w); S.leute.forEach((l, i) => { st[l.bot] = (st[l.bot] || 0) + R.punkte(S, i) / N; }); }
    console.log('   Können', Object.entries(st).map(([a, b]) => a + ' ' + b.toFixed(1)).join(', '));
  }
}
