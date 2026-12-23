/* Rechnet Palettenfolge und Sternegrenzen der Baustellen aus: viele Durchgänge mit unterschiedlich guten Computern.
   Genommen wird die Folge, bei der gutes und mittelmäßiges Legen am weitesten auseinanderliegen.
   node fliesen/test/ziele.js [Teil] [Teile]   (mehrere Teile gleichzeitig laufen lassen, zum Beispiel 0 3, 1 3, 2 3) gibt Zeilen für die Tabelle ZIELE in raeume.js aus. */
const R = require('../regeln.js'), P = require('../raeume.js'), { spiele } = require('./simulate.js');
const teil = +process.argv[2] || 0, teile = +process.argv[3] || 1, q = (a, p) => a[Math.floor((a.length - 1) * p)];
P.BAUSTELLEN.forEach((b, nr) => {
  if (nr % teile !== teil) return; let best = null;
  const lauf = (saat, bot, n, ab) => { const o = []; for (let k = 0; k < n; k++) { const S = R.neu({ ...b, saat, art: 'bau', leute: [{ name: 'X', platz: 0, bot }] }); spiele(S, R.wuerfler((k + ab) * 13 + 5)); o.push(R.rang(S)[0].summe); } return o.sort((x, y) => x - y); };
  for (let v = 0; v < 4; v++) { const saat = 100 * v + nr + 1, e = lauf(saat, 'geselle', 14, 0), weite = q(e, 1) - q(e, 0.4); if (!best || weite > best.weite) best = { saat, weite }; }
  const l = lauf(best.saat, 'lehrling', 24, 0), e = lauf(best.saat, 'geselle', 50, 100), eins = Math.min(q(l, 0.4), q(e, 0.1)), zwei = Math.max(eins + 2, q(e, 0.5)), drei = Math.min(Math.max(zwei + 2, q(e, 0.9)), Math.max(q(l, 1), q(e, 1)));
  console.log(`    ${b.id}: [${best.saat}, ${Math.round(eins * 0.88)}, ${zwei}, ${drei}],`, `// Lehrling ${q(l, 0)} bis ${q(l, 1)}, Gesellin ${q(e, 0)} bis ${q(e, 1)}`);
});
