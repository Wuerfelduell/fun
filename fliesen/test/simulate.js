/* Computer gegen Computer: prüft Regeln, Dauer und Gleichgewicht.   node fliesen/test/simulate.js [Partien je Zeile] */
const R = require('../regeln.js'), P = require('../raeume.js');
const N = +process.argv[2] || 60;
function spiele(S, wurf) {
  let n = 0, zuege = 0, schnitte = 0;
  while (!S.ende) {
    if (++n > 9000) throw new Error('hängt'); const z = R.botZug(S, wurf);
    if (z.t === 'nimm') { if (!R.nimm(S, z.von, z.i)) throw new Error('nimm ging nicht'); if (z.weg) R.weglegen(S); else if (z.schnitt) { R.schneide(S, z.schnitt.quer, z.schnitt.k, R.botGuete(S, wurf)); schnitte++; } }
    else if (z.t === 'lege') { if (S.hand.stein.w !== z.w) R.drehe(S); if (!R.lege(S, z.r, z.c)) throw new Error('lege ging nicht'); } else if (z.t === 'eimer') R.weglegen(S); else if (z.t === 'katze') { if (!R.schickKatze(S, z.i)) throw new Error('katze ging nicht'); } else { R.weiter(S); zuege++; continue; }
    if (S.genommen && !R.nochwas(S)) { R.weiter(S); zuege++; }
    for (const L of S.leute) { const f = L.boden.steine.reduce((a, s) => a + s.w * s.h, 0), g = R.gitter(S.raum, L.boden).flat().filter((v) => v >= 0).length; if (f !== g) throw new Error('Fliesen überlappen'); if (L.eimer.length > R.EIMER || Object.values(L.zeug).some((v) => v < 0)) throw new Error('Vorrat falsch'); }
  } return { zuege, schnitte };
}
module.exports = { spiele };
if (require.main === module) {
  const groesse = (n) => (n <= 3 ? 'gross' : n === 4 ? 'mittel' : 'klein');
  for (const [n, art] of [[2, 'gross'], [3, 'gross'], [2, 'mittel'], [4, 'mittel'], [5, 'klein'], [6, 'klein']]) {
    const sieg = Array(n).fill(0), wunsch = {}; let zuege = 0, runden = 0, fertig = 0, punkte = 0, erster = 0, luecke = 0, schnitte = 0;
    for (let k = 0; k < N; k++) {
      const w = R.wuerfler(k * 77 + n), l = P.WETT[art], raum = l[k % l.length].raum, S = R.neu({ art: 'wett', raum, wuensche: R.ziehWuensche(raum, 3, w), runden: P.RUNDEN[art], saat: k * 31 + n, leute: Array.from({ length: n }, (_, i) => ({ name: 'B' + i, platz: i, bot: 'meister' })) });
      const st = S.start, z = spiele(S, w), r = R.rang(S); sieg[(r[0].i - st + n) % n]++; zuege += z.zuege; schnitte += z.schnitte; runden += S.runde + 1; for (const x of r) { fertig += S.leute[x.i].fertig; punkte += x.summe; luecke += x.luecke; if (S.leute[x.i].bonus && x.rang === 1) erster++; x.zeilen.filter((q) => q.wunsch).forEach((q) => (wunsch[q.id] = wunsch[q.id] || []).push(q.p)); }
    }
    console.log(`${n} Leute ${art}: ${(zuege / N).toFixed(0)} Züge, ${(runden / N).toFixed(1)} Runden, Punkte ${(punkte / N / n).toFixed(1)}, Lücken ${(luecke / N / n).toFixed(1)}, fertig ${(fertig / N / n * 100).toFixed(0)} %, Schnitte ${(schnitte / zuege).toFixed(2)}, Siege ab Startplatz ${sieg.join(' ')}`);
    if (n === 4 || n === 2) console.log('   ', Object.entries(wunsch).map(([k, l]) => `${k} ${(l.reduce((a, b) => a + b) / l.length).toFixed(1)}`).join(', '));
  }
}
