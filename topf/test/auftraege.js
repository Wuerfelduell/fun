/* node topf/test/auftraege.js [Leute 1 bis 6 oder t = Töpfe des Tages] [Teil] [Teile]
   Rechnet, wie genau ein guter Rechner jede Vorlage trifft. Mit 1 entsteht die Zeile für ZAHLEN in auftraege.js. */
const { Topf: T } = require('../topf.js'), { Regeln: R } = require('../regeln.js'), { Auftraege: A } = require('../auftraege.js');
const was = process.argv[2] || '1', n = was === 't' ? 1 : +was, teil = +process.argv[3] || 0, teile = +process.argv[4] || 1;
/* mut > 0: nimmt auch Griffe, die kurz schlechter aussehen. So findet er Wege, bei denen man erst ausholen muss. */
function loese(a, max, mut = 0, z01 = null) {
  const z = A.ziel(a), t0 = A.start(a), lauf = [T.deckung(T.umriss(t0), z)]; let t = t0, leer = 0;
  const wertung = (c, q) => T.deckung(T.umriss(c), z) - 3 * Math.max(0, q - 0.75) + (mut ? mut * z01() : 0);
  for (let zug = 0; lauf.length <= max && leer < n; zug++) {
    const hand = A.HAENDE[n][zug % n], u = T.kopie(t); u.fest *= A.nass(n);
    const vorher = wertung(u, T.not(u).q), g = R.such(u, wertung, 0.93, T.Z.griff, (dr, dz) => A.darf(hand, dr, dz), 2);
    if (!g || g.v < vorher + 0.15 - mut * 0.6) { leer++; continue; }
    leer = 0; for (let s = 1; s <= Math.round(g.weg / T.Z.griff * 6); s++) T.zieh(u, g.k, g.dr * T.Z.griff / 6, g.dz * T.Z.griff / 6);
    T.ordne(u); t = u; lauf.push(T.deckung(T.umriss(t), z));
  }
  return { lauf, q: T.not(t).q };
}
const liste = was === 't' ? Array.from({ length: 40 }, (_, i) => A.heute(21000 + i)) : A.liste;
liste.forEach((a, i) => {
  if (i % teile !== teil) return;
  const max = n === 1 && was !== 't' ? 24 : A.griffe(a, n);
  let { lauf, q } = loese(a, max), best = Math.max(...lauf);
  for (let v = 1; v <= 24 && (n > 1 || was === 't') && best < a.sterne[2]; v++) { const x = loese(a, max, 1 + v % 4, T.zufall(v)), b = Math.max(...x.lauf); if (b > best) { best = b; lauf = x.lauf; } }
  if (n === 1 && was !== 't') { // Griffe: bis fast das Beste erreicht ist, plus drei
    const g = lauf.findIndex((x) => x > best - 1.2) + 3, d = Math.min(93, Math.floor(best - 3));
    console.log(String(i).padStart(2, '0'), `[${g}, ${d - 15}, ${d - 6}, ${d}],`, '//', a.name.padEnd(18), 'Rechner', best.toFixed(1), 'Not', q.toFixed(2), 'Start', lauf[0].toFixed(0));
  } else console.log(String(i).padStart(2, '0'), a.name.padEnd(18), 'Rechner', best.toFixed(1), 'nötig', a.sterne.join(' '), best >= a.sterne[2] ? 'geht' : 'GEHT NICHT', 'Griffe', lauf.length - 1, 'von', A.griffe(a, n));
});
