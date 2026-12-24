/* Ein Computerteam verteidigt den Hof und prüft dabei die Regeln.
   node kuhfo/test/simulate.js [Spiele] [Nacht|dauer] [Leute]   STUFE=leicht|schwer
   BLICK=1 sieht jede Möglichkeit, sonst nur jede achte, wie Menschen am Küchentisch. SCHUSSEL=0 spielt ohne Patzer */
const { R, denke, moeglich } = require('./team.js');
let saat = 1; const zufall = () => { saat = (Math.imul(saat, 1664525) + 1013904223) >>> 0; return saat / 4294967296; };
const patz = process.env.SCHUSSEL === undefined ? 0.2 : +process.env.SCHUSSEL, blick = +process.env.BLICK || 0.12, stufe = process.env.STUFE || 'normal';
function pruefe(S, wo) {
  const f = (t) => { throw new Error(`${wo}, Zug ${S.zug}: ${t}`); }, da = new Set();
  S.dinge.forEach((o) => { if (!(o.c >= 0 && o.c < R.B * R.H)) f('außerhalb'); if (da.has(o.c)) f('zwei auf einem Feld'); da.add(o.c); if ('BT'.includes(S.hof[o.c])) f(o.art + ' steht im Haus'); if (R.istAlien(o) && S.hof[o.c] === 'M') f('Alien steht im Mist'); if (R.istAlien(o) && o.hp < 1) f('ohne Nerven noch da'); });
  if (R.kuehe(S).length + S.geklaut !== S.anfang) f('Kuh verloren gegangen'); if (S.hand.some((h) => h.length > R.HANDMAX)) f('Hand zu voll');
  const n = S.stapel.length + S.ablage.length + S.hand.flat().length; if (S.karten === undefined) S.karten = n; else if (S.karten !== n) f('Karten verschwunden');
}
function spiel(id, leute, nr, opt = {}) {
  const S = R.neu(id, { leute, stufe, saat: 1 + nr * 7919, ...opt }), wo = `${id} ${nr}`; pruefe(S, wo); let meist = 0;
  while (!S.ende) {
    const schuss = zufall() < patz; let zug = denke(S, zufall, blick); if (schuss) zug = zug.slice(0, zug.length - 1); for (const [a, ...x] of zug) { if (!R[a](S, ...x)) throw new Error(wo + ': ' + a + ' ging nicht'); pruefe(S, wo); }
    if (schuss && !S.ende && S.gespielt < S.limit) { const n = Math.floor(zufall() * S.hand[S.dran].length), m = moeglich(S, n); if (m.length) R.spiele(S, n, m[Math.floor(zufall() * m.length)]); pruefe(S, wo); }
    if (S.ende) break; if (zufall() < 0.3) R.stecke(S, 0); const erwartet = R.gefahr(S).filter((i) => R.ding(S, i).art === 'kuh').length, vor = S.geklaut; R.fertig(S); if (S.geklaut - vor !== erwartet) throw new Error(wo + ': Vorschau stimmt nicht'); meist = Math.max(meist, R.aliens(S).length); pruefe(S, wo);
  }
  return { S, meist };
}
module.exports = { spiel };
if (require.main === module) {
  R.NAECHTE.forEach((N) => { if (N.hof.length !== R.H || N.hof.some((r) => r.length !== R.B)) throw new Error(N.id + ': Hof hat falsche Maße'); if ((N.hof.join('').match(/k/g) || []).length !== 3) throw new Error(N.id + ': braucht drei Kühe'); });
  const zahl = +process.argv[2] || 40, nur = process.argv[3], je = process.argv[4] ? [+process.argv[4]] : [1, 3, 6];
  if (nur === 'dauer') { const r = []; for (let i = 0; i < zahl; i++) { let nr = 1, k = 3; for (;; nr++) { const { S } = spiel('dauer', je[0], i * 100 + nr, { nacht: R.dauernacht(nr, je[0]), kuehe: k }); if (!R.geschafft(S)) break; k = Math.min(3, R.kuehe(S).length + 1); if (nr > 60) break; } r.push(nr - 1); } console.log('Dauernacht, geschafft:', r.sort((a, b) => a - b).join(' ')); return; }
  for (const N of R.NAECHTE) { if (nur && nur !== N.id) continue; let z = N.id.padEnd(12); for (const l of je) { const st = [0, 0, 0, 0]; let zug = 0, m = 0; const wie = {}; for (let i = 0; i < zahl; i++) { const { S, meist } = spiel(N.id, l, i); st[R.sterne(S)]++; zug += S.zug; m += meist; wie[S.ende] = (wie[S.ende] || 0) + 1; } z += `| ${l}: geschafft ${String(Math.round(100 - st[0] / zahl * 100)).padStart(3)} %, Sterne 1/2/3 ${st.slice(1).map((n) => Math.round(n / zahl * 100)).join('/')}, Züge ${(zug / zahl).toFixed(1)}, meiste ${(m / zahl).toFixed(1)} ${JSON.stringify(wie)} `; } console.log(z); }
}
