/* node mauer/test/regeln.js */
const R = require('../regeln.js'), Bot = require('../bot.js'), A = require('../aufgaben.js'), ok = require('assert');
const v = '#'.repeat(8); let w = new R.Wand([v, v], 2);
ok(!w.geht(0, 1, 2), 'nichts schwebt'); w.legen(0, 0, 4, 0); ok.deepStrictEqual(w.probe(0, 1, 4).boese, [[4, 1]]); ok.deepStrictEqual(w.probe(0, 1, 3).boese, [[3, 1]], 'ein Viertel Abstand ist zu wenig'); ok.deepStrictEqual(w.probe(0, 1, 2).gut, [2]);
ok(w.probe(4, 0, 4).passt && w.probe(4, 0, 4).schicht); w.legen(4, 0, 4, 1); ok.strictEqual(w.meister(0), -1); w.legen(0, 1, 4, 0); w.legen(4, 1, 4, 0); ok(w.voll()); ok.deepStrictEqual(w.blumen(), [[4, 1]]); ok.strictEqual(w.meister(1), 0);
w = new R.Wand(['##SSSSSS##', '####oo####'], 2); ok.strictEqual(w.legen(0, 0, 4, 0).length, 1); ok.strictEqual(w.legen(6, 0, 4, 0)[1].art, 'S', 'Kran kommt, sobald beide Seiten stehen');
const b = { l: 8, r: 4, n: 4 }; R.klopf(b, -0.5, 8); ok(R.fehler(b) < 1e-9); ok.strictEqual(R.sitz(b, 1), 2);
A.forEach((a, i) => { const x = new R.Wand(a.plan, a.u), l = R.loese(x, a.v); ok(l, `Aufgabe ${i + 1} unlösbar`); const v = a.v.slice(), rest = l.slice(); while (rest.length) { const k = rest.findIndex(q => x.geht(...q)); ok(k >= 0, 'nicht von unten baubar'); const [q] = rest.splice(k, 1); v[q[2]]--; x.legen(...q, 0); } ok(x.voll() && !x.blumen().length && v.every(n => !n), a.name); });
for (let i = 0; i < 20; i++) { const x = new R.Wand(A[23].plan, 2); let n = 0; while (!x.voll() && n++ < 300) { const z = Bot.zug(x, [4, 4, 4, 4], 'leicht'); ok(z, 'immer ein Zug möglich'); x.legen(z.x, z.y, z.n, 0); } ok(x.voll()); }
console.log('Regeln in Ordnung,', A.length, 'Aufgaben lösbar');
