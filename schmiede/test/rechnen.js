/* node test/rechnen.js: Lässt einen einfachen Rechenschmied alle Formen schmieden. Zeigt, ob sie zu schaffen sind und wie viele Schläge und Hitzen sie brauchen. */
const E = require('../eisen.js'), S = require('../stahl.js'), { FORMEN } = require('../formen.js');
const kopie = (P) => ({ ...P, s: P.s.map((q) => ({ ...q })) });
for (const [k, F] of Object.entries(FORMEN)) {
  const V = E.zielvolumen(F.ziel) * 1.05, P = E.neu(F.st, V / F.roh[0] / F.roh[1], F.roh[0], F.roh[1], 20), O = S.STAHL[F.st].schm[1] - 20;
  let hitzen = 0, n = 0, t = 0, g = E.vergleich(P, F.ziel, F.fokus).g; const g0 = g;
  const heiss = () => { hitzen++; if (F.stauch && n < 40) { let p = 0; P.s.forEach((s) => { p += s.l; s.T = Math.abs(p - F.stauch) < 24 ? O : 450; }); } else P.s.forEach((s) => { s.T = O; }); };
  heiss();
  for (; n < 110 && g < 0.95; n++) {
    if (Math.max(...P.s.map((s) => s.T)) < S.STAHL[F.st].schm[0]) heiss();
    const L = E.laenge(P); let best = null, e0 = E.vergleich(P, F.ziel, F.fokus).e;
    for (const ham of Object.keys(E.HAMMER)) for (const d of ham === 'stauch' ? [false] : [false, true]) for (const kr of [0.35, 1]) for (let x = 4; x < (ham === 'stauch' ? 5 : L); x += 6) { const Q = kopie(P); E.schlag(Q, x, kr, ham, d, F.energie); const e = E.vergleich(Q, F.ziel, F.fokus).e; if (!best || e < best.e) best = { e, a: [x, kr, ham, d] }; }
    if (best.e >= e0 - 0.001) { if (P.s[20].T < O - 60) { heiss(); continue; } break; }
    E.schlag(P, ...best.a, F.energie); E.kuehlen(P, 0.7); t += 0.7; g = E.vergleich(P, F.ziel, F.fokus).g;
  }
  const v = E.vergleich(P, F.ziel, F.fokus);
  console.log(k.padEnd(12), 'von', g0.toFixed(2), 'auf', v.g.toFixed(2), n, 'Schläge', hitzen, 'Hitzen', 'Riss', P.riss.toFixed(2), 'dh', v.dh.toFixed(1), 'db', v.db.toFixed(1), 'L', E.laenge(P).toFixed(0), F.ziel.at(-1)[0]);
}
