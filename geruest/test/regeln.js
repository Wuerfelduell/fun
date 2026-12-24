/* node geruest/test/regeln.js 40 [stärke] [leute] [saat]    Baustellen prüfen, dann Computer gegen Computer:
   Züge je Baustelle, Punkte und Siege je Platz */
const { Regeln: R } = require('../regeln.js'), { Statik: S } = require('../statik.js');
const N = +(process.argv[2] ?? 20), st = +(process.argv[3] ?? 1);
for (const b of R.BAUSTELLEN) {
  const g = R.gestell(b), r = S.setze(g.teile, g.lasten), w = [-1, 1].map((q) => S.setze(g.teile, g.lasten, R.WIND * q));
  const d = Math.max(...[...r.erg.u.values()].map((v) => Math.hypot(v[0], v[1])));
  console.log(b.id.padEnd(10), 'Teile', g.teile.length, 'Sicherheit', r.erg.lam.toFixed(2), 'biegt', d.toFixed(3), 'fällt', r.fall.flat().length, 'bei Wind', w.map((q) => q.fall.flat().length + '/' + q.erg.lam.toFixed(1)).join(' '));
}
const zuege = {};
for (const n of process.argv[4] ? [+process.argv[4]] : [2, 3, 4, 6]) {
  const sieg = Array(n).fill(0), pkt = Array(n).fill(0); let gesamt = 0, ganz = 0;
  for (let k = 0; k < N; k++) {
    const P = R.partie({ plaetze: n, bots: Array(n).fill(true), staerke: st, saat: k * 31 + 5 + (+process.argv[5] || 0) }), z = R.zufall(k + 99); let c = 0;
    for (;;) {
      const d = R.denk(P, z); if (d.jause) { R.jause(P); continue; } if (d.akkord) R.akkord(P);
      const e = R.zieh(P, d.id); c++; gesamt++;
      if (e.aus || e.leer) { (zuege[R.bs(P).id] ||= []).push(c); if (e.leer) ganz++; c = 0; if (!R.naechste(P)) break; }
    }
    const m = Math.max(...P.punkte); P.punkte.forEach((p, i) => { pkt[i] += p / N; if (p === m) sieg[i]++; });
  }
  console.log(n, 'Leute: Siege', sieg.join(' '), '· Punkte', pkt.map((x) => x.toFixed(1)).join(' '), '· Züge je Partie', (gesamt / N).toFixed(0), '· ohne Einsturz', ganz);
}
for (const k in zuege) console.log(k, zuege[k].sort((a, b) => a - b).join(' '));
