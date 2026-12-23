// node kippvier/test/raetsel.js: jedes Rätsel muss genau in seiner Zugzahl aufgehen, mit nur einem richtigen ersten Zug.
const assert = require('assert'), L = require('../raetsel.js'), R = require('../regeln.js'); global.window = {}; require('../raetsel-bretter.js');
let max = 0;
window.RAETSEL.forEach((r, i) => {
  const s = L.stand(r), t = performance.now(), l = L.loesen(s, r.zuege); max = Math.max(max, performance.now() - t);
  assert.equal(l.laenge, r.zuege, `Rätsel ${i + 1}`); assert.equal(l.zuege.length, 1, `Rätsel ${i + 1}`); assert.equal(R.reihen(s).length, 0);
});
console.log(`${window.RAETSEL.length} Rätsel in Ordnung, längste Suche ${max.toFixed(0)} ms.`);
