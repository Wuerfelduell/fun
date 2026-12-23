// node kartoffel/test/simulate.js: lässt Bots gegeneinander spielen und prüft Fairness, Länge und dass jede Partie endet.
const R = require('../engine.js');
function partie(koennen, bots) {
  const s = R.neu(bots || koennen.map(() => true)), dt = 1 / 60; let zeit = 0, wuerfe = 0;
  while (s.ende === null) {
    R.runde(s); R.los(s); const plan = new Map();
    while (s.laeuft) {
      for (const e of R.schritt(s, dt)) if (e.art === 'frei') plan.set(e.k, R.botZug(s, e.k, koennen[e.i]));
      for (const [k, t] of plan) if (k.lage !== 'frei') plan.delete(k); else if (t <= k.t) { plan.delete(k); R.werfen(s, k.bei, R.botZiel(s, k.bei, k)); wuerfe++; }
      zeit += dt; if (zeit > 3600) throw new Error('Partie endet nicht');
    }
  }
  return { sieger: s.ende, zeit, runden: s.runde, wuerfe };
}
function reihe(name, koennen, n = 1500) {
  const sieg = koennen.map(() => 0); let z = 0, r = 0, w = 0;
  for (let i = 0; i < n; i++) { const p = partie(koennen); sieg[p.sieger]++; z += p.zeit; r += p.runden; w += p.wuerfe; }
  console.log(name.padEnd(22), 'Siege %', sieg.map((x) => (x / n * 100).toFixed(0)).join(' '), '| Runden', (r / n).toFixed(1), '| Sek. je Runde', (z / r).toFixed(1), '| Würfe je Runde', (w / r).toFixed(1));
}
reihe('2 gleich', [.6, .6]); reihe('3 gleich', [.6, .6, .6]); reihe('4 gleich', [.6, .6, .6, .6]);
reihe('stark gegen 3 schwach', [1, .3, .3, .3]); reihe('schwach gegen 3 stark', [.3, 1, 1, 1]); reihe('stark gegen schwach', [1, .3]);
