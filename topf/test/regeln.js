/* node topf/test/regeln.js [Partien] [2 bis 6, oder s für den Stärkevergleich]: Computer gegeneinander. Gut ist: kein Platz in der Reihenfolge ist deutlich besser,
   der Meister schlägt den Lehrling, und die meisten Töpfe kommen heil von der Scheibe, aber längst nicht alle. */
const { Topf: T } = require('../topf.js'), { Regeln: R } = require('../regeln.js');
const N = +process.argv[2] || 30, NUR = process.argv[3], z = T.zufall(7);
function spiel(bots, keim, st) {
  const p = R.partie(bots.map((b, i) => ({ name: 'B' + i, sitz: i, bot: b })), keim);
  do {
    R.naechster(p); const erst = p.dran; let schuld = -1;
    for (;;) {
      const g = R.bot(p, z);
      if (g.schneiden) break;
      if (g.foehn) { R.foehnen(p); st.foehn++; } else {
        R.nass(p); let kaputt = false;
        for (let s = 0; s < g.weg - 1e-6; s += 0.05) { T.zieh(p.topf, g.k, g.dr * 0.05, g.dz * 0.05); const q = T.not(p.topf).q; if (q >= 1) { kaputt = true; break; } }
        if (T.not(p.topf).q >= 1) kaputt = true;
        if (kaputt) { schuld = p.dran; break; }
        R.kerben(p); if (R.voll(p)) { p.griffe++; break; }
      }
      R.weiter(p); if (p.griffe > 80) { st.ewig++; break; }
    }
    const a = st.art[p.art] = st.art[p.art] || { n: 0, g: 0, k: 0, x: 0 }; a.n++; a.g += p.griffe; a.k += p.kerben.length; if (schuld >= 0) a.x++;
    R.abrechnen(p, schuld).forEach((x, i) => { st.sitz[(i - erst + bots.length) % bots.length] += x; });
    st.t++;
  } while (!R.vorbei(p));
  return p;
}
const leer = (n) => ({ art: {}, sitz: Array(n).fill(0), t: 0, foehn: 0, ewig: 0 });
for (const n of [2, 3, 4, 5, 6]) {
  if (NUR && +NUR !== n) continue;
  const st = leer(n); let s = 0; for (let i = 0; i < N; i++) s += R.sieger(spiel(Array(n).fill(2), i * 7 + n, st)).length;
  console.log(n, 'Leute | Punkte je Topf nach Platz', st.sitz.map((x) => (x / st.t).toFixed(1)).join(' '), '| Föhn', st.foehn, 'ewig', st.ewig, 'geteilte Siege', s - N);
  for (const [a, x] of Object.entries(st.art)) console.log('   ', a.padEnd(8), 'Griffe', (x.g / x.n).toFixed(1), 'Kerben', (x.k / x.n).toFixed(1), 'Scherben', Math.round(100 * x.x / x.n) + '%');
}
if (NUR && NUR !== 's') process.exit();
const st = leer(3), w = [0, 0, 0]; for (let i = 0; i < N * 2; i++) { const a = [1, 2, 3], d = i % 3, o = a.map((_, j) => a[(j + d) % 3]); for (const s of R.sieger(spiel(o, i + 900, st))) w[o[s] - 1]++; }
console.log('Siege Lehrling, Geselle, Meister', w.join(' '));
