/* Lässt ein Computerteam die Einsätze spielen: node bergrettung/test/simulate.js [Partien] [Einsatz|saison] [Figuren]
   STUFE=leicht|schwer ändert das Wetter, SCHUSSEL=0 spielt fehlerfrei (sonst ist jeder siebte Zug verstolpert). */
const { Regeln: R } = require('../regeln.js');
const SCHUSSEL = process.env.SCHUSSEL === undefined ? 1 / 7 : +process.env.SCHUSSEL;

/** Wege in Schritten von einem Feld aus, glatte Wand zählt doppelt. */
const merker = new Map();
function weg(S, x, y) {
  const k = S.W.join('') + S.nagel.length + '|' + x + ',' + y; if (merker.has(k)) return merker.get(k); if (merker.size > 20000) merker.clear();
  const D = [...Array(S.H)].map(() => Array(R.B).fill(99)), offen = [[x, y]]; D[y][x] = 0; const preis = (u, v) => ({ '=': 1, o: 1, '?': 1.5, '*': 1.3, '.': R.genagelt(S, u, v) ? 1 : 2.2 })[S.W[v][u]];
  while (offen.length) { const [a, b] = offen.shift(), d = D[b][a] + preis(a, b); for (let v = b - 1; v <= b + 1; v++) for (let u = a - 1; u <= a + 1; u++) if (u >= 0 && u < R.B && v >= 0 && v < S.H && d < D[v][u] - 1e-9) { D[v][u] = d; offen.push([u, v]); } }
  merker.set(k, D); return D;
}
function wert(S) {
  if (S.ende) return S.ende.sieg ? 1000 : -500;
  const F = S.fig, Z = S.f.ziel === 'gipfel' ? 0 : S.H - 1, heim = (p) => (Z ? (S.H - 1 - p.y) * 0.75 : p.y), kette = (i) => Math.min(...F.map((p, j) => Math.abs(i - j) + heim(p)));
  let w = -9 * S.verbraucht + 1.2 * S.haken + (S.jause.da ? 1.5 : 0); const offen = S.gaeste.filter((g) => !g.da && g.bei < 0), getragen = S.gaeste.filter((g) => g.bei >= 0); w -= 34 * offen.length + 7 * getragen.length; for (const g of offen) w -= 1.3 * (heim(g) + 1);
  for (const g of getragen) w -= 1.3 * kette(g.bei);
  if (offen.length) { let best = null; for (const g of offen) { const D = weg(S, g.x, g.y); F.forEach((p, i) => { const d = D[p.y][p.x] + (S.gaeste.some((q) => q.bei === i) ? 6 : 0); if (!best || d < best.d) best = { d, i, D }; }); } w -= 1.6 * best.d; F.forEach((p, i) => { if (i !== best.i) w -= 0.35 * R.weit(p, F[i + Math.sign(best.i - i)]) + 0.1 * best.D[p.y][p.x]; }); }
  else F.forEach((p, i) => { if (!S.gaeste.some((g) => g.bei === i)) w -= 0.12 * heim(p); });
  F.forEach((p) => { if (p.hang) w -= 0.8; }); return w;
}
/** Bester Zug: alle Folgen aus bis zu vier Taten durchprobieren. */
function zug(S) {
  let best = { w: -1e9, T: [] }; const gesehen = new Map(), schluessel = (Q) => Q.hand + '|' + Q.fig.map((p) => p.x + ',' + p.y + p.hang).join() + '|' + Q.nagel.length + '|' + Q.gaeste.map((g) => g.bei + '' + g.da).join() + Q.W.join('');
  const danach = (Q) => { const N = R.klon(Q); if (!N.ende) R.berg(N, []); return wert(N) + 0.05 * Q.hand; };
  (function tief(Q, T, abzug) {
    const w = danach(Q) - abzug; if (w > best.w) best = { w, T }; if (Q.ende || T.length > 4) return;
    for (const a of R.taten(Q)) {
      if (a.t === 'raus' && T.length) continue; const N = R.klon(Q), heikel = a.t !== 'haken' && a.x !== undefined && R.feld(Q, a.x, a.y) === '?' && !R.genagelt(Q, a.x, a.y), b = heikel ? R.bruch(Q, a.t === 'zieh' ? a.i : Q.dran) : 0; R.tu(N, a, true); let strafe = abzug;
      if (b) { const M = R.klon(Q); R.tu(M, a, false); strafe += b * Math.max(0, danach(N) - danach(M)); }
      const k = schluessel(N); if (gesehen.has(k) && gesehen.get(k) <= strafe + 1e-9) continue; gesehen.set(k, strafe); tief(N, [...T, a], strafe);
    }
  })(S, [], 0);
  return best.T;
}
function partie(f, n, stufe, z, extra) {
  const ids = R.TEAM.map((c) => c.id); let q = z; const r = () => { q = (q * 1103515245 + 12345) & 0x7fffffff; return q / 0x7fffffff; }; ids.sort(() => r() - 0.5); const S = R.neu(f, ids.slice(0, n), { stufe, extra }); S.z = z * 977;
  while (!S.ende) {
    if (r() < SCHUSSEL) { for (let k = 0; k < 2 && !S.ende; k++) { const T = R.taten(S); if (T.length) R.tu(S, T[Math.floor(r() * T.length)]); } }
    else for (const a of zug(S)) { const E = R.tu(S, a); if (S.ende || E.some((e) => e.t === 'bricht')) break; }
    pruefe(S); if (!S.ende) { R.fertig(S); pruefe(S); }
  }
  return S;
}
/** Regeln, die immer gelten müssen. */
function pruefe(S) {
  S.fig.forEach((p, i) => { if (i && R.weit(p, S.fig[i - 1]) > R.SEIL) throw Error('Seil zu lang: ' + JSON.stringify(S.fig)); if (!p.hang && !R.griffig(S, p.x, p.y)) throw Error('steht im Leeren'); if (R.feld(S, p.x, p.y) === null) throw Error('außerhalb'); });
  if (S.fig.every((p) => p.hang)) throw Error('alle hängen'); const L = R.lasten(S); S.fig.forEach((p, i) => { if (!p.hang && L[i] > R.halt(S, i)) throw Error('überlastet'); });
}
module.exports = { zug, partie, pruefe };

if (require.main === module) {
  const N = +process.argv[2] || 20, nur = process.argv[3], leute = process.argv[4] ? [+process.argv[4]] : [2, 3, 4, 5, 6], stufe = process.env.STUFE || 'normal';
  if (nur === 'saison') { for (const n of leute) { const K = []; for (let z = 1; z <= N; z++) { let k = 1; const extra = {}, w = Object.keys(R.AUSRUESTUNG); while (k < 40 && partie(R.einsatz(k, z * 1000 + k), n, stufe, z * 31 + k, extra).ende.sieg) { const e = w[(z + k) % 6]; extra[e] = (extra[e] || 0) + 1; k++; } K.push(k - 1); } K.sort((a, b) => a - b); console.log(n + ' Figuren, geschaffte Einsätze: Mitte', K[N >> 1], 'von', K[0], 'bis', K[N - 1]); } }
  else for (const f of R.EINSAETZE) { if (nur && f.id !== nur) continue; let s = f.id.padEnd(10); for (const n of leute) { let g = 0, st = 0, grund = {}; const Z = [], V = []; for (let z = 1; z <= N; z++) { const S = partie(f, n, stufe, z * 131); if (S.ende.sieg) { g++; st += S.ende.sterne; Z.push(S.zug + 1); } else grund[S.ende.grund] = (grund[S.ende.grund] || 0) + 1; V.push(S.verbraucht); } Z.sort((a, b) => a - b); s += ` | ${n}: ${String(Math.round(100 * g / N)).padStart(3)}% Züge ${Z[Z.length >> 1] || '-'}/${R.neu(f, R.TEAM.slice(0, n).map((c) => c.id), { stufe }).zeit} Pfl ${(V.reduce((a, b) => a + b, 0) / N).toFixed(1)}${grund.zeit ? ' Z' + grund.zeit : ''}${grund.pflaster ? ' P' + grund.pflaster : ''}`; } console.log(s); }
}
