/* Prüft die Karten und lässt ein einfaches Computerteam fahren.
   node schieflage/test/simulate.js [Partien je Fall] [Fahrt] [Zahl der Figuren], STUFE=leicht|schwer ändert die See, SCHUSSEL=0.2 heißt: jeder fünfte Zug ist zufällig. */
const R = require('../regeln.js'), N = +process.argv[2] || 40, NUR = process.argv[3], LEUTE = process.argv[4] ? [+process.argv[4]] : [2, 3, 4, 5, 6], stufe = process.env.STUFE || 'normal', SCHUSSEL = +(process.env.SCHUSSEL ?? 0.15);
const PREIS = { mine: 26, wal: 26, qualle: 7, tang: 14, perle: -14, luft: -5, fass: -5, strom: 1 };

/** Was die nächsten Spalten kosten, wenn sich die Neigung je Zug um höchstens eine Stufe ändern lässt. */
function aussicht(S, tiefe = 5) {
  const K = S.K, memo = new Map();
  const f = (x, y, n, t) => {
    if (x >= K.L || t === 0) return 0; const k = y * 5 + n + 2 + t * 40; if (memo.has(k)) return memo.get(k); let b = 1e9;
    for (let m = Math.max(-2, n - 1); m <= Math.min(2, n + 1); m++) { let z = Math.max(0, y + m), c = Math.abs(m) === 2 ? 2 : 0; const u = K.boden[x + 1] - 1, o = K.decke[x + 1]; if (z > u) { c += 14 * Math.min(2, z - u); z = u; } if (z < o) { c += 14 * Math.min(2, o - z); z = o; } const d = K.dinge.find((q) => q.x === x + 1 && q.y === z && q.w !== 'wal'); if (d) c += PREIS[d.w]; if (z >= R.TIEFSEE) c += 5; b = Math.min(b, c + 0.9 * f(x + 1, z, m, t - 1)); }
    memo.set(k, b); return b;
  };
  const k = [S.x, S.y, R.neigung(S), K.dinge.length].join(); if (!merke.has(k)) merke.set(k, f(S.x, S.y, R.neigung(S), tiefe)); return merke.get(k);
}
/* Gilt nur für einen Zug: Innerhalb eines Zugs verändern sich Karte und Dinge nur über die Zahl der Dinge. */
const merke = new Map();
function wert(S) {
  if (S.ende) return S.ende.sieg ? -1000 - S.ende.sterne * 40 : 5000; const w = R.nass(S), m = Math.abs(R.moment(S)); let c = aussicht(S) + w * 5 + (w > S.voll - 4 ? (w - S.voll + 4) * 25 : 0) + S.lecks.reduce((a, b) => a + b, 0) * 16 - S.perlen * 16 - S.gurken * 3 - S.tank * 4 - (S.hand - 3) * 4 + (S.tang ? 14 : 0) + m * 0.6;
  S.risse.forEach((r, p) => { if (r && !S.fig.some((f) => f.p === p)) c += 6; }); const rest = S.luft - (S.K.L - S.x); return c + (rest < 1 ? (1 - rest) * 80 : -rest * 3);
}
/** Alle Zugfolgen eines Zugs durchprobieren und die beste nehmen. */
function zug(S) {
  let best = null; merke.clear(); const gesehen = new Set(), ab = [[S, []]];
  while (ab.length) {
    const [Z, wie] = ab.pop(), k = JSON.stringify([Z.fig, Z.hand, Z.wasser, Z.lecks, Z.risse, Z.kisten, Z.stopp, Z.schub, Z.suppe, Z.gurken, Z.tang]); if (gesehen.has(k)) continue; gesehen.add(k);
    const F = R.klon(Z); R.fahre(F); F.risse = F.risse.map((r) => (r === 2 ? 0 : r)); const w = wert(F); if (!best || w < best.w) best = { w, wie };
    for (const a of R.taten(Z)) { const Q = R.klon(Z); R.tu(Q, a); ab.push([Q, [...wie, a]]); }
  }
  return best.wie;
}
/** Wie viele Perlen man ohne Zusammenstoß höchstens holen kann, wenn sich die Neigung je Zug um höchstens drei Stufen ändert. */
function erreichbar(K) {
  let da = new Map([['2,0', 0]]);
  for (let x = 1; x <= K.L; x++) {
    const neu = new Map();
    for (const [k, n] of da) { const [y, m] = k.split(',').map(Number); for (let s = Math.max(-2, m - 3); s <= Math.min(2, m + 3); s++) { let z = Math.max(0, y + s); if (z < K.decke[x] || z >= K.boden[x]) continue; let d = K.dinge.find((q) => q.x === x && q.y === z); if (d && d.w === 'strom') { z += d.dy; if (z < K.decke[x] || z >= K.boden[x]) z -= d.dy; d = K.dinge.find((q) => q.x === x && q.y === z); } if (d && ['mine', 'tang', 'qualle'].includes(d.w)) continue; const id = z + ',' + s, w = n + (d && d.w === 'perle' ? 1 : 0); if (!(neu.get(id) >= w)) neu.set(id, w); } }
    da = neu;
  }
  return Math.max(-1, ...da.values());
}
module.exports = { zug };
if (require.main !== module) return;
if (!NUR) {
  const { execFile } = require('child_process'), offen = [...R.FAHRTEN.map((b) => b.id), 'grosse'];
  for (const f of R.FAHRTEN) { const n = erreichbar(R.karte(f)); if (n < f.dinge.perle) { console.log(`${f.id}: nur ${n} Perlen erreichbar`); process.exitCode = 1; } }
  let zu = 0; for (let i = 0; i < 2000; i++) if (erreichbar(R.karte(R.etappe(1 + i % 12, i))) < 0) zu++; if (zu) { console.log(`${zu} von 2000 Etappen sind nicht ohne Schaden zu schaffen`); process.exitCode = 1; }
  const naechste = () => { const id = offen.shift(); if (id) execFile(process.execPath, [__filename, N, id, ...process.argv.slice(4)], (f, o, e) => { console.log(o.trimEnd() || e); if (f) process.exitCode = 1; naechste(); }); };
  for (let i = 0; i < require('os').cpus().length; i++) naechste();
  return;
}
function partie(f, n, o) {
  const S = R.neu(f, [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, n), { stufe, ...o });
  while (!S.ende) { if (Math.random() < SCHUSSEL) { for (let i = 0; i < 3; i++) { const T = R.taten(S); if (T.length && Math.random() < 0.7) R.tu(S, T[Math.floor(Math.random() * T.length)]); } } else for (const a of zug(S)) R.tu(S, a); S.fahrtE = R.fahre(S).filter((e) => ['rumms', 'kopfstand'].includes(e.t) || e.w === 'mine' || e.w === 'wal').length; S.treffer = (S.treffer || 0) + S.fahrtE; if (S.zug > 90) throw new Error('kein Ende'); }
  return S;
}
if (NUR === 'grosse') {
  for (const n of LEUTE) { const w = []; for (let i = 0; i < N; i++) { let nr = 0, S; const umbau = {}; do { nr++; S = partie(R.etappe(nr), n, { umbau }); const k = Object.keys(R.UMBAUTEN)[Math.floor(Math.random() * 6)]; umbau[k] = (umbau[k] || 0) + 1; } while (S.ende.sieg && nr < 25); w.push(nr - 1); } w.sort((a, b) => a - b); console.log(`grosse      ${n}: Etappen im Mittel ${w[w.length >> 1]}, bestes ${w[w.length - 1]}, schlechtestes ${w[0]}`); }
  return;
}
const f = R.FAHRTEN.find((x) => x.id === NUR), Z = [];
for (const n of LEUTE) {
  let sieg = 0, st = 0, perl = 0, tr = 0, zuege = 0, tref = 0; const gr = {};
  for (let i = 0; i < N; i++) { const S = partie(f, n); zuege += S.zug; tref += S.treffer; if (S.ende.sieg) { sieg++; st += S.ende.sterne; perl += S.ende.alle; tr += S.ende.trocken; } else gr[S.ende.grund] = (gr[S.ende.grund] || 0) + 1; }
  Z.push(`${n}: ${Math.round(sieg / N * 100)}% Sterne ${(st / (sieg || 1)).toFixed(1)} (Perlen ${Math.round(perl / N * 100)}%, trocken ${Math.round(tr / N * 100)}%) Züge ${(zuege / N).toFixed(0)}, Treffer ${(tref / N).toFixed(1)} ${JSON.stringify(gr).replace(/"/g, '')}`);
}
console.log(f.id.padEnd(12) + Z.join('\n            '));
