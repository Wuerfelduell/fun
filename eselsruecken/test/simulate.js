// Prüft alle Schichten mit dem Rechner und die Regeln der Zugbildung. Aufruf: node eselsruecken/test/simulate.js
const E = require('../engine.js'), P = require('../plan.js'), assert = require('assert');
const w = (n, o) => ({ linie: n[0], halt: +n[1], rid: 0, ...o }), z = { soll: ['W2', 'W2', 'W1'] };
assert(!E.pruefe(z, [w('W2'), w('W2'), w('W1')])); assert(/früher/.test(E.pruefe(z, [w('W1'), w('W2'), w('W2')]))); assert(/fehlt/.test(E.pruefe(z, [w('W2'), w('W2')]))); assert(/nicht in/.test(E.pruefe(z, [w('N2')])));
assert(/Schutzwagen/.test(E.reihung([w('W2', { rid: 1 }), w('W2', { rid: 3 })]))); assert(!E.reihung([w('W2', { rid: 1 }), w('W2'), w('W2', { rid: 3 })])); assert(/bremsen/.test(E.reihung([w('W2'), w('W1', { ohneBremse: true }), w('W1', { ohneBremse: true })])));
P.SCHICHTEN.forEach((s, i) => {
  const N = 40, dauer = [], zu = [], ms = []; let schaden = 0;
  for (let k = 0; k < N; k++) {
    const t0 = Date.now(), p = P.schicht(i, 100 * i + k); ms.push(Date.now() - t0); const g = P.probefahrt(p); assert.equal(g.aus, 'geschafft'); assert.equal(g.zuege.reduce((q, x) => q + g.spaet(x), 0), 0);
    dauer.push(g.t); zu.push(Math.max(...p.zuege.map((x) => x.at))); schaden += g.schaden; const alle = p.ein.flatMap((e) => e.cars); if (s.rid) assert(alle.some((c) => c.rid === 1), 'Gefahrgut fehlt'); if (s.bremse) assert(alle.some((c) => c.ohneBremse), 'Bremswagen fehlen');
  }
  const m = (a) => Math.round(a.reduce((x, y) => x + y) / N); console.log(i + 1, s.name.padEnd(18), 'Rechner', m(dauer), 's, höchstens', Math.round(Math.max(...dauer)), '| letzter Zug', m(zu), 's | Bruch', schaden, '|', Math.max(...ms), 'ms');
});
for (let k = 0; k < 8; k++) { const p = P.dauer(k), g = E.spiel({ ...p, auto: true }), tu = P.rechner(g); while (!g.aus && g.t < 3000) { tu(); g.schritt(1 / 25); g.ereignis.length = 0; } console.log('Dauerdienst', k, g.aus, Math.round(g.t), 's', g.zuege.filter((q) => q.weg).length, 'Züge'); }
