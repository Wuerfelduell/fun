/* node kehren/test/regeln.js : Aufgaben lösbar? Partien ausgewogen? Teile (waende, aufgaben, partien) laufen gleichzeitig. */
const TEIL = process.argv[2];
if (!TEIL) { const { spawn } = require('child_process'); for (const t of ['waende', 'aufgaben', 'partien']) spawn(process.execPath, [__filename, t], { stdio: 'inherit' }).on('exit', c => { if (c) process.exitCode = 1; }); return; }
const R = require('../regeln.js'); let fehler = 0; const pruef = (ok, t) => { if (!ok) { fehler++; console.log('FEHLER', t); } };
// 1. Jeder Rauchfang ist überall breit genug, und jedes Nest lässt sich umfahren
if (TEIL === 'waende') for (let s = 0; s < 800; s++) { const F = R.rauchfang(s); F.breite.forEach(b => pruef(b >= 44, 'zu eng ' + s)); for (const d of F.dinge) if (d.art === 'nest') for (const k in R.BESEN) { const B = R.BESEN[k]; pruef(F.breite[d.y / 10] - B.kern > 14 + B.r * 0.5 + 8, 'Nest nicht umfahrbar ' + s); } pruef(Math.abs(R.rest(F) - F.menge) < 1e-6, 'Menge'); }
// 2. Aufgaben: drei Sterne müssen für einen guten Bot zu schaffen sein
if (TEIL === 'aufgaben') R.AUFGABEN.forEach((a, i) => { let best = 0, m = 0, wolken = 0; const N = 40; for (let k = 0; k < N; k++) { const g = R.rechne(new R.Gang(R.aufgabe(i), k % 2 ? 'borste' : 'stern', a.zeit), k % 4 < 2 ? 'schwer' : 'mittel', { leeren: true }), s = R.sterne(g); best = Math.max(best, s); m += s / N; wolken += g.wolke; } console.log('Aufgabe', i + 1, 'beste', best, 'Schnitt', m.toFixed(1), 'Wolken', wolken); pruef(best === 3, 'Aufgabe ' + (i + 1) + ' ohne drei Sterne'); });
// 3. Partien
function partie(n, stufen, dauer = 'kurz') {
  const hs = [0, 1, 2, 3].map(() => R.rauchfang(Math.random() * 1e9)), sp = Array.from({ length: n }, () => ({ t: 0, gold: true })), Z = R.RUNDEN[dauer][n], st = { raum: 0, kehr: 0, wolke: 0, lohn: 0, sauber: 0, sek: 0, fund: 0, nest: 0 };
  for (let r = 0; r < Z; r++) for (let p = 0; p < n; p++) {
    const q = R.botZug(hs, stufen[p % stufen.length], { gold: sp[p].gold, rest: Z - r, letzter: r === Z - 1 && p === n - 1 }), F = hs[q.i]; pruef(q, 'kein Zug');
    if (q.tun === 'raum') { sp[p].t += R.ofenLohn(F); F.ofen = 0; R.band(F); st.raum++; st.sek += 4; } else { const g = R.rechne(new R.Gang(F, q.besen), stufen[p % stufen.length]), e = g.ergebnis(q.gold); if (q.gold) sp[p].gold = false; sp[p].t += e.summe; st.kehr++; st.wolke += e.wolke; st.lohn += e.lohn; st.sauber += !!e.sauber; st.sek += g.t + 8; st.fund += e.funde; st.nest -= e.nester; }
    if (F.sauber && F.ofen < 0.5) hs[q.i] = R.rauchfang(Math.random() * 1e9);
  } return { t: sp.map(s => s.t), st };
}
if (TEIL === 'partien') for (const [n, s] of [[2, ['mittel']], [3, ['mittel']], [4, ['mittel']], [5, ['mittel']], [6, ['mittel']], [2, ['leicht', 'mittel']], [2, ['mittel', 'schwer']]]) {
  const N = 300, sieg = Array(n).fill(0), t = Array(n).fill(0), S = {}; for (let k = 0; k < N; k++) { const e = partie(n, s); const m = Math.max(...e.t); e.t.forEach((v, i) => { t[i] += v / N; if (v === m) sieg[i]++; }); for (const q in e.st) S[q] = (S[q] || 0) + e.st[q] / N; }
  console.log(n, s.join('/'), 'Siege %', sieg.map(v => Math.round(v / N * 100)).join(' '), '| Taler', t.map(v => v.toFixed(1)).join(' '), '|', Object.entries(S).map(([k, v]) => k + ' ' + v.toFixed(1)).join(', '));
}
console.log(fehler ? TEIL + ': ' + fehler + ' Fehler' : TEIL + ': alles gut'); process.exitCode = fehler ? 1 : 0;
