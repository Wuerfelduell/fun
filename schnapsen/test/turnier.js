// node schnapsen/test/turnier.js: Turnierplan bleibt bei jedem Ausgang schlüssig
const assert = require('assert'), T = require('../turnier.js');
const K = { a: 2, b: 3, c: 4, d: 5, e: 5, f: 8, g: 9 };
for (let n = 0; n < 2000; n++) {
  const t = T.neu(Object.keys(K), { gansl: 1 }); assert.notEqual(t.preis, 'gansl');
  while (T.gegner(t)) { assert(K[T.gegner(t)]); T.weiter(t, Math.random() < 0.7, K); }
  assert.deepEqual(t.plan.map((p) => p.length), [8, 4, 2, 1]);
  t.plan.slice(1).forEach((p, i) => p.forEach((x, j) => assert(t.plan[i].slice(j * 2, j * 2 + 2).includes(x))));
  assert.equal(t.plan[3][0] === 'du', !t.raus);
}
console.log('Turnier in Ordnung');
