// Lässt Bots gegeneinander spielen. Aufruf: node blubb/test/simulate.js [Partien]
const R = require('../regeln.js'), B = require('../bot.js'), P = Number(process.argv[2]) || 300;
function partie(typen) {
  const G = R.neu(typen), nutz = {}, treff = {};
  R.weiter(G); const erster = G.dran;
  while (G.sieger === null) {
    const a = B.denken(G);
    if (R.sperre(G, G.dran, a.art)) throw Error('unerlaubt ' + a.art);
    if (a.c !== undefined && a.art === 'kanone' && !R.offen(G.sitze[a.ziel].feld[a.c])) throw Error('schon offen');
    const e = R.tu(G, a); nutz[a.art] = (nutz[a.art] || 0) + 1;
    treff[a.art] = (treff[a.art] || 0) + e.ev.filter((x) => x.t === 'treffer').length;
    for (const s of G.sitze) if (s) {
      for (const q of s.schiffe) if (!R.passt(s.schiffe, q)) throw Error('Schiffe berühren sich');
      s.feld.forEach((f, c) => { const da = s.schiffe.some((q) => R.felder(q).includes(c)); if (f === 'w' && da) throw Error('Schiff auf offenem Wasser'); if ('xg'.includes(f) && !da) throw Error('Treffer ohne Schiff'); });
      if (s.dampf < 0) throw Error('Dampf unter null');
    }
    if (!e.nochmal && G.sieger === null) R.weiter(G);
    if (G.zug > 1000) throw Error('endlos');
  }
  return { G, erster, nutz, treff };
}
function reihe(name, typen) {
  const sieg = [0, 0, 0, 0], nutz = {}, treff = {}; let zuege = 0, erster = 0, knapp = 0;
  for (let i = 0; i < P; i++) { const r = partie(typen); sieg[r.G.sieger]++; zuege += r.G.zug; erster += r.G.sieger === r.erster; knapp += r.G.sitze[r.G.sieger].schiffe.filter((s) => s.id !== 'ente' && !R.versenkt(s)).length === 1; for (const k in r.nutz) { nutz[k] = (nutz[k] || 0) + r.nutz[k] / P; treff[k] = (treff[k] || 0) + r.treff[k] / P; } }
  console.log(name.padEnd(28), 'Siege', typen.map((t, i) => t && `${(100 * sieg[i] / P).toFixed(0)}%`).filter(Boolean).join(' '), '| Erster', (100 * erster / P).toFixed(0) + '%', '| Züge', (zuege / P).toFixed(1), '| Sieger mit nur 1 Schiff', (100 * knapp / P).toFixed(0) + '%\n   ', Object.keys(nutz).map((k) => `${k} ${nutz[k].toFixed(1)}× (${(treff[k] / nutz[k]).toFixed(2)} Treffer)`).join(', '));
}
const REIHEN = [['Bürste gegen Bürste', 'buerste', 'buerste'], ['Bürste gegen Schwamm', 'buerste', 'schwamm'], ['Schwamm gegen Lappen', 'schwamm', 'lappen'], ['Vier Schwämme', 'schwamm', 'schwamm', 'schwamm', 'schwamm']];
// Mit einer Nummer als zweitem Wert läuft nur diese Reihe, so gehen mehrere gleichzeitig.
REIHEN.filter((_, i) => !process.argv[3] || i === Number(process.argv[3])).forEach(([n, ...t]) => reihe(n, t));
