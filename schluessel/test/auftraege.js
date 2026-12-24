/* Rechnet Versuche und Sterne der Aufträge aus. node schluessel/test/auftraege.js [Durchläufe]
   Die Zeile ZIELE gehört nach auftraege.js. Der Computer kennt alle Chancen; er soll um die 90 % schaffen, den dritten Stern gut ein Drittel. Leute bekommen einen Versuch dazu, am Anfang mehr. */
const R = require('../regeln.js'), { LISTE } = require('../auftraege.js'), { zug } = require('./simulate.js'), N = +process.argv[2] || 120, ziele = [];
LISTE.forEach((a, nr) => {
  const l = []; let bruch = 0, sauber = 0;
  for (let g = 0; g < N; g++) { const S = R.dienst([{}], { ...a, versuche: 99 }, (g + 1) * 7001); while (!S.ende) zug(S, 'meister'); if (S.offen) { l.push(99 - S.versuche); if (!S.gummis) sauber++; } else { l.push(99); bruch++; } }
  l.sort((x, y) => x - y); const V = Math.max(a.n + 1, l[Math.min(N - 1, Math.floor(N * 0.86))]) + (nr < 4 ? 3 : nr < 10 ? 2 : 1), v = V > 90 ? l[Math.floor(N * 0.7)] + 2 : V, ziel = Math.max(1, v - l[Math.floor(N * 0.35)]);
  ziele.push([v, ziel]); const ist = LISTE[nr].versuche < 99 ? LISTE[nr] : { versuche: v, ziel };
  const q = (f) => Math.round((100 * l.filter(f).length) / N) + '%';
  console.log(`${nr + 1} ${a.kunde} ${a.n}: ${v} Versuche, Stern 3 ab ${ziel} übrig | geschafft ${q((x) => x <= ist.versuche)}, ohne Kaugummi ${Math.round((100 * sauber) / N)}%, dritter Stern ${q((x) => ist.versuche - x >= ist.ziel)}, zerbrochen ${bruch}`);
});
console.log('  const ZIELE = ' + JSON.stringify(ziele) + ';');
