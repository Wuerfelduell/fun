/* Erzeugt oder prüft die Kundenuhren. Braucht je Aufgabe ein paar Sekunden.
   node uhren/test/aufgaben.js neu 0 10   Zeilen 0 bis 9 neu ausgeben
   node uhren/test/aufgaben.js            die Lösungen in aufgaben.js nachrechnen */
const R = require('../regeln.js');
const { loesen } = require('./loesen.js');
// [Komplikationen, Räder, Schrauben, Mindestzahl Teile, Höchstzahl]
const STUFEN = [[1, 0, 2, 3, 3], [1, 0, 4, 4, 5], [2, 0, 4, 4, 6], [2, 1, 5, 4, 6], [2, 1, 8, 6, 8], [3, 1, 6, 6, 8], [3, 2, 9, 7, 9], [3, 1, 12, 8, 11], [4, 2, 9, 8, 11], [4, 2, 12, 10, 13], [5, 2, 10, 10, 13], [5, 3, 13, 11, 15]];
function neu(nr) {
  const st = STUFEN[Math.min(STUFEN.length - 1, Math.floor(nr * STUFEN.length / 30))], rnd = R.zufall(7000 + nr * 97), arten = Object.keys(R.WERKE);
  for (let v = 0; v < 4000; v++) {
    const G = R.werk(arten[nr % 3], st[0], rnd); if (G.komp.length < st[0]) continue;
    const frei = R.P.filter(p => G.typ[p.id] === R.LEER).map(p => p.id).sort(() => rnd() - 0.5).slice(0, st[2]);
    const A = { art: G.art, feder: G.feder, schrauben: frei, komp: G.komp.map(k => [k.id, k.art, k.dir]), rad: st[1] };
    const z = loesen(A, 60); if (!z || z.length < st[3] || z.length > st[4] + 1) continue;
    const f = loesen(A, 1500); if (f.length < st[3] || f.length > st[4]) continue;
    if (st[1] && !f.some(q => q[1] === R.RAD)) continue;
    A.ziel = f.length; return [A, f];
  }
  throw Error('nichts gefunden ' + nr);
}
if (process.argv[2] === 'neu') for (let i = Number(process.argv[3]); i < Number(process.argv[4]); i++) console.log(i + '\t' + JSON.stringify(neu(i)[0]).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'"));
else {
  const AUFG = require('../aufgaben.js'), von = Number(process.argv[2] || 0), bis = Number(process.argv[3] || 99); let schlecht = 0;
  AUFG.forEach((A, i) => { if (i < von || i >= bis) return; const f = loesen(A, 300); if (!f || f.length > A.ziel) { console.log('Uhr', i + 1, 'Ziel', A.ziel, 'gefunden', f && f.length); } const G = R.auspacken(A); if (!f) schlecht++; else { for (const [id, t] of f) R.setzen(G, id, t, 0); if (!R.pruefen(G).gut) schlecht++; } });
  console.log(AUFG.length, 'Uhren,', schlecht, 'nicht lösbar'); process.exitCode = schlecht ? 1 : 0;
}
