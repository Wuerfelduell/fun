/* Schafft ein mittelstarker Spieler jede Turnierstufe? node gemuese/test/turnier.js [Versuche] [von] [bis] */
const G = require('../welt.js'), Bot = require('../bot.js'), T = require('../turnier.js'), N = Number(process.argv[2] || 6), von = Number(process.argv[3] || 1), bis = Number(process.argv[4] || T.length);
T.slice(von - 1, bis).forEach((s, nr) => { let siege = 0, zuege = 0;
  for (let v = 0; v < N; v++) {
    const teams = [{ i: 0, namen: Array(s.ich).fill('x') }, ...s.gegner.map(([i, z, leben]) => ({ i, namen: Array(z).fill('x'), leben }))], w = new G.Welt({ seed: s.seed, karte: s.karte, teams }), z = {}; let t = 0; for (let i = 0; i < v * 7; i++) w.r();
    const ruhe = () => { do { let n = 0; while (!w.ruhig() && n++ < 3000) w.schritt(); } while (w.raeume()); };
    while (w.lebende().length > 1 && t < 150) { const a = teams[t++ % teams.length].i, m = w.figs.filter(f => f.team === a && !f.tot); if (!m.length) continue; const f = m[(z[a] = (z[a] || 0) + 1) % m.length]; w.wind = w.r() * 2 - 1; if (t > 7 * teams.length) w.suppe -= 14; if (w.r() < 0.33) w.kisteAb(); ruhe(); if (f.tot) continue; const b = new Bot(w, f, a ? s.stufe : 1); while (!b.denke()); for (let i = 0; i < Math.abs(b.best.p.n); i++) { w.gehe(f, Math.sign(b.best.p.n)); w.schritt(); } if (f.tot) continue; w.feuer(f, b.best.id, b.best); ruhe(); w.ereignisse.length = 0; }
    zuege += t; if (w.lebende()[0] === 0) siege++;
  }
  console.log(`${von + nr}. ${s.name}: ${siege} von ${N} gewonnen, ${(zuege / N).toFixed(0)} Züge`); if (!siege) process.exitCode = 1; });
