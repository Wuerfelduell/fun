/* Lässt das Computerteam alle Tempel spielen.
   node steinreich/test/simulate.js [Partien] [Tempel] [Figuren]   STUFE=leicht|normal|schwer
   REISE=1 spielt statt dessen Rundreisen.   MESSEN=1 zeigt, wie viele Züge das Team ohne Zeitdruck braucht.
   Jeder siebte Zug des Teams ist verpatzt, wie bei Menschen auch. */
const R = require('../regeln.js'), Team = require('./team.js');
const zahl = +process.argv[2] || 10, nur = process.argv[3], nurN = +process.argv[4] || 0, STUFE = process.env.STUFE || 'normal', MESSEN = !!process.env.MESSEN;
let zufall = 1; const w = () => { zufall = (zufall * 48271) % 2147483647; return zufall / 2147483647; };
function pruefe(S) {
  for (const d of S.dinge) { const n = (d.p >= 0) + S.fig.filter((f) => f.last.includes(d.id)).length + (S.affe && S.affe.last === d.id ? 1 : 0) + S.geholt.filter((x) => x === d.id).length; if (n !== 1) throw new Error(`Ding ${d.id} ist ${n}-mal da`); }
  if (new Set(S.platten.map((t) => t.id)).size !== R.N) throw new Error('Platte verloren'); if (S.fig.some((f) => f.p < 0 || f.p >= R.N || R.platz(S, f) < 0)) throw new Error('Figur verloren');
}
function partie(S) {
  const st = { platt: 0, wurf: 0, fremd: 0, versenkt: 0, geklaut: 0, ballon: 0 };
  while (!S.ende) {
    let z = Team.zug(S); if (w() < 1 / 7) z = w() < 0.5 ? [] : [['schieb', w() < 0.5 ? 0 : 1, Math.floor(w() * 6), w() < 0.5 ? 1 : -1]];
    const e = R.mitschrift(() => { for (const h of z) { R[h[0]](S, ...h.slice(1)); if (S.ende) break; } if (!S.ende) R.ende(S); }); for (const x of e) if (x.t in st) st[x.t]++; pruefe(S); if (S.zug > 400) throw new Error('kein Ende');
  }
  return st;
}
const mische = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(w() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
if (process.env.REISE) for (const n of nurN ? [nurN] : [2, 4, 6]) {
  const weit = []; for (let g = 0; g < zahl; g++) { let zeit = 0, plus = {}, k = 0; const same = 1 + Math.floor(w() * 1e6), crew = mische([0, 1, 2, 3, 4, 5]).slice(0, n); for (;; k++) { const T = R.reise(k, same), S = R.neu(T, crew, STUFE, { ...plus }, zeit + R.reisezeit(T, n, STUFE)); partie(S); if (S.ende !== 'sieg' || k > 40) break; zeit = Math.min(R.REST, S.zeit); const a = R.angebot(plus, same + k)[0]; plus[a] = (plus[a] || 0) + 1; if (a === 'kaffee') zeit += 5; } weit.push(k); }
  console.log(n, 'Figuren, geschaffte Tempel:', weit.sort((a, b) => a - b).join(' '));
} else for (const T of R.TEMPEL) {
  if (nur && nur !== 'alle' && T.id !== nur) continue; const aus = [];
  for (const n of nurN ? [nurN] : [2, 3, 4, 5, 6]) {
    let sieg = 0, st3 = 0; const zuege = [], sum = {};
    for (let g = 0; g < zahl; g++) { const S = R.neu(T, mische([0, 1, 2, 3, 4, 5]).slice(0, n), STUFE, {}, MESSEN ? 120 : null), voll = S.zeit; const s = partie(S); for (const k in s) sum[k] = (sum[k] || 0) + s[k]; if (S.ende === 'sieg') { sieg++; zuege.push(voll - S.zeit); if (R.sterne(S) === 3) st3++; } }
    zuege.sort((a, b) => a - b); aus.push(MESSEN ? `${n}: ${[0.25, 0.5, 0.75, 0.9].map((x) => zuege[Math.floor(zuege.length * x)]).join('/')}` : `${n}: ${Math.round(sieg / zahl * 100)}% (3★ ${Math.round(st3 / zahl * 100)}%)`);
    if (process.env.MEHR) console.log('   ', n, Object.entries(sum).map(([k, v]) => k + ' ' + (v / zahl).toFixed(1)).join(', '));
  }
  console.log(T.id.padEnd(8), aus.join('   '));
}
