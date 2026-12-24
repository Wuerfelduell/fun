/* Computer gegen Computer. node schluessel/test/simulate.js [Partien]
   Zeigt je Leutezahl: Siege nach Sitzplatz ab dem Startspieler, Punkte, Züge, Klicks und Kaugummis. */
const R = require('../regeln.js'), K = require('../kunden.js'), N = +process.argv[2] || 100;
function zug(S, stufe) {
  let z = R.botZug(S, stufe); if (z.zinn) R.werk(S, 'zinn');
  if (z.hoer) { R.werk(S, 'hoer', z.i); z = R.botZug(S, stufe); }
  if (z.gold) R.werk(S, 'gold'); if (z.kaffee) R.werk(S, 'kaffee');
  while (S.feil[z.i] < z.d) if (!R.feile(S, z.i)) throw Error('kann nicht feilen');
  return R.probiere(S);
}
module.exports = { zug };
if (require.main === module) {
  const kunden = (n) => K.LISTE.map((k) => k.id).sort(() => Math.random() - 0.5).slice(0, n);
  for (const n of [2, 3, 4, 5, 6]) {
    const sieg = Array(n).fill(0); let pkt = 0, best = 0, zuege = 0, klick = 0, gummi = 0, runden = n > 4 ? 3 : 4, neg = 0;
    for (let g = 0; g < N; g++) {
      const S = R.partie(Array.from({ length: n }, () => ({})), kunden(runden), Math.random() * 1e9), erster = S.dran;
      while (!S.ende) { zug(S, 'geselle'); if (S.offen) { zuege += S.zuege; R.weiter(S); } }
      const p = S.leute.map((l) => l.punkte), m = Math.max(...p), w = p.filter((x) => x === m).length; p.forEach((x, i) => { if (x === m) sieg[(i - erster + n) % n] += 1 / w; if (x < 0) neg++; }); pkt += p.reduce((a, b) => a + b) / n; best += m;
      for (const l of S.leute) { klick += l.klicks; gummi += l.gummis; }
    }
    console.log(`${n} Leute: Siege je Platz ${sieg.map((x) => Math.round((100 * x) / N) + '%').join(' ')}, Punkte ${(pkt / N).toFixed(1)}, Sieger ${(best / N).toFixed(1)}, Züge ${(zuege / N).toFixed(1)}, Klicks ${(klick / N).toFixed(1)}, zu tief ${(gummi / N).toFixed(1)}, im Minus ${neg}`);
  }
  for (const [a, b] of [['meister', 'geselle'], ['geselle', 'lehrling'], ['meister', 'lehrling']]) {
    let s = 0; for (let g = 0; g < N; g++) { const S = R.partie([{ s: a }, { s: b }], kunden(4), Math.random() * 1e9); while (!S.ende) { zug(S, S.leute[S.dran].s); if (S.offen) R.weiter(S); } const d = S.leute[0].punkte - S.leute[1].punkte; s += d > 0 ? 1 : d < 0 ? 0 : 0.5; }
    console.log(`${a} gegen ${b}: ${Math.round((100 * s) / N)}%`);
  }
}
