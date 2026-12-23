// node kartoffel/test/simulate.js: lässt Bots gegeneinander spielen und prüft Fairness, Länge und dass jede Partie endet.
const R = require('../engine.js'), { STUFEN, TYPEN } = require('../stufen.js');
function partie(koennen, wahl = {}, typen = []) {
  const s = R.neu(koennen.map(() => true), wahl), dt = 1 / 60; let zeit = 0;
  while (s.ende === null) {
    R.runde(s); R.los(s); const plan = new Map();
    while (s.laeuft) {
      for (const e of R.schritt(s, dt)) if (e.art === 'frei') plan.set(e.k, R.botZug(s, e.k, koennen[e.i], typen[e.i]));
      for (const k of s.kartoffeln) if (R.botRubbelt(s, k, koennen[k.bei], dt)) R.werfen(s, k.bei, k.wunsch ?? R.botZiel(s, k.bei, k, typen[k.bei]));
      for (const [k, t] of plan) if (k.lage !== 'frei') plan.delete(k); else if (t <= k.t) { plan.delete(k); R.werfen(s, k.bei, R.botZiel(s, k.bei, k, typen[k.bei])); }
      zeit += dt; if (zeit > 3600) throw new Error('Partie endet nicht');
    }
  }
  return { sieger: s.ende, zeit, runden: s.runde, treffer: s.spieler.reduce((a, p) => a + p.treffer, 0) };
}
function reihe(name, koennen, wahl, typen, n = 1200) {
  const sieg = koennen.map(() => 0); let z = 0, r = 0, t = 0;
  for (let i = 0; i < n; i++) { const p = partie(koennen, wahl, typen); sieg[p.sieger]++; z += p.zeit; r += p.runden; t += p.treffer; }
  console.log(name.padEnd(22), 'Siege %', sieg.map((x) => (x / n * 100).toFixed(0)).join(' ').padEnd(12), '| Runden', (r / n).toFixed(1), '| Sek. je Runde', (z / r).toFixed(1), '| Volltreffer je Runde', (t / r).toFixed(2));
}
reihe('2 gleich', [.6, .6]); reihe('3 gleich', [.6, .6, .6]); reihe('4 gleich', [.6, .6, .6, .6]);
reihe('5, zwei Herzen', Array(5).fill(.6), { herzen: 2 }); reihe('6, zwei Herzen', Array(6).fill(.6), { herzen: 2 }); reihe('6, drei Herzen', Array(6).fill(.6));
reihe('stark gegen 3 schwach', [1, .3, .3, .3]); reihe('schwach gegen 3 stark', [.3, 1, 1, 1]); reihe('stark gegen schwach', [1, .3]);
reihe('Charaktere', [.6, .6, .6, .6], {}, TYPEN); reihe('2 Herzen', [.6, .6, .6, .6], { herzen: 2 }); reihe('5 Herzen', [.6, .6, .6, .6], { herzen: 5 });
console.log('\nSolo-Stufen, Platz 1 spielt wie ein geübter Mensch:');
STUFEN.forEach((l, i) => reihe(`${i + 1} ${l.name}`, [.8, ...Array(l.bots).fill(l.koennen)], { herzen: [3, ...Array(l.bots).fill(l.herzen)], sorten: l.sorten, ab: l.immer ? 1 : 3, immer: l.immer }, TYPEN));
