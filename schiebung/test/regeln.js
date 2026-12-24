/* node schiebung/test/regeln.js [Partien] [Plätze] [Stärken, z.B. 123 | 1111] [lang]
   Computer gegeneinander: gewinnt jeder Platz gleich oft, schlägt stark schwach, wie viele Nüsse sind im Spiel? */
const R = require('../regeln.js'), Br = require('../brett.js');
const N = +process.argv[2] || 60, n = +process.argv[3] || 3, st = (process.argv[4] || '2'.repeat(n)).split('').map(Number), lang = !!process.argv[5];
const siege = new Array(n).fill(0), zugpos = {}, launen = {}; let nuss = 0, pfand = 0, stoss = 0, dauer = 0, fall = 0, vorn = 0, abstand = 0, letzte = 0; const t0 = Date.now();
for (let g = 0; g < N; g++) {
  const P = R.partie(st.map((b, i) => ({ name: 'P' + i, sitz: i, bot: b })), lang, 1000 + g * 7919), r = Br.zufall(g + 5); let fuehrer = -1;
  while (P.nr < 0 || !R.vorbei(P)) {
    R.naechste(P); const vor = P.leute.map((l) => l.nuesse), pos = P.leute.map((_, i) => (i - P.dran + n) % n);
    while (P.phase === 'setzen' || P.phase === 'schrauben') {
      if (P.phase === 'setzen') { R.notfall(P); const p = R.sofort(P); for (let i = 0; i < p.n; i++) R.setze(P, p.f); R.gibSetzen(P); R.schraube(P, p.teil); if (P.phase === 'schrauben') R.schraube(P, R.sofort(P, true).teil); }
    }
    if (P.phase === 'elster') R.elster(P, R.elsterTeil(P));
    const m = Br.bau(P.brett, R.optionen(P)), f = [];
    for (let i = 0; i < R.kugelzahl(P); i++) { const k = Br.kugel(m, r); let s = 0; while (k.fach < 0 && s++ < 9000) Br.schritt(m, k, r); if (k.fach < 0) throw new Error('hängt'); f.push(k.fach); stoss += k.stoesse; dauer += k.alter; fall++; }
    if (R.vorbei(P)) fuehrer = R.rangliste(P)[0].i;
    R.abrechnen(P, f);
    P.leute.forEach((l, i) => { const d = l.nuesse - vor[i]; const z = zugpos[pos[i]] = zugpos[pos[i]] || [0, 0]; z[0] += d; z[1]++; const q = launen[P.laune] = launen[P.laune] || [0, 0]; q[0] += d; q[1]++; });
  }
  const e = R.rangliste(P); siege[e[0].i]++; if (e[0].i === fuehrer) vorn++; abstand += e[0].wert - e[1].wert;
  P.leute.forEach((l) => { nuss += R.wert(l); pfand += l.pfand; });
}
const s = (o) => Object.entries(o).map(([k, v]) => `${k} ${(v[0] / v[1]).toFixed(1)}`).join(', ');
console.log(`${n} Plätze, Stärken ${st.join('')}, ${N} Partien in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
console.log('  Siege je Platz %:', siege.map((x) => Math.round(x / N * 100)).join(' '), '| Zuwachs je Kugel nach Zugreihenfolge:', s(zugpos));
console.log('  Zuwachs nach Laune:', s(launen));
console.log(`  Endstand Ø ${(nuss / N / n).toFixed(0)}, Vorsprung Ø ${(abstand / N).toFixed(0)}, versetzt Ø ${(pfand / N / n).toFixed(1)}, Führender vor der letzten Kugel gewinnt ${Math.round(vorn / N * 100)} %, Fall Ø ${(dauer / fall).toFixed(1)} s, Rüttler je Kugel ${(stoss / fall).toFixed(2)}`);
