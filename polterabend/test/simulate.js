/* Lässt ein Computerteam jagen und zeigt, wie oft es gewinnt.
   node polterabend/test/simulate.js [Partien] [Haus] [Figuren]   STUFE=leicht|normal|schwer
   „lässig“ überblickt nur wenige Möglichkeiten und stellt Geräte ungefähr richtig auf. „schlau“ merkt sich alles. Echte Leute liegen dazwischen. */
const R = require('../regeln.js');
const N = Number(process.argv[2]) || 40, NUR = process.argv[3], FIG = process.argv[4] ? [Number(process.argv[4])] : [2, 4, 6], stufe = process.env.STUFE || 'normal', TEILE = 500;
const eins = (a) => a[Math.floor(Math.random() * a.length)];

/* Passt eine Vermutung zu allem, was offen auf dem Brett steht? */
function passt(S, P) {
  for (let i = 0; i < P.length; i++) { const g = S.geister[i]; if ((g.p < 0) !== (P[i] < 0)) return false; if (g.zu && P[i] !== g.p) return false; }
  const L = S._leer; for (let i = 0; i < P.length; i++) if (P[i] >= 0 && !S.geister[i].zu && L.has(P[i])) return false;
  if (S.wissen.some((w) => P[w.i] >= 0 && S.raum[P[w.i]] !== w.raum)) return false;
  for (const g of S.geraete) if (g.art !== 'kaese' && R.wert(S, g, P) !== g.wert) return false;
  return true;
}
function rate(S) {
  S._leer = R.leer(S); const alle = S.raum.map((_, c) => c), aus = [];
  for (let v = 0; v < 25000 && aus.length < TEILE; v++) { const P = []; S.geister.forEach((g) => { if (g.p < 0) P.push(-1); else if (g.zu) P.push(g.p); else { let p; do p = eins(g.art === 'nass' ? S.nass : alle); while (P.includes(p)); P.push(p); } }); if (passt(S, P)) aus.push(P); }
  return aus;
}
/* Vermutungen mitziehen: Bewegung nachspielen, dann aussortieren */
function mitziehen(S, V, T) {
  S._leer = R.leer(S); const aus = [];
  for (const P of T) { for (let k = 0; k < 3; k++) { const Q = P.slice(); let ok = true;
    for (const e of V.ev) {
      if (e.i === undefined) continue; const i = e.i;
      if (e.t === 'fang') { ok = Q[i] === e.p; Q[i] = -1; } else if (['fest', 'sehen', 'buh'].includes(e.t)) ok = Q[i] === e.p;
      else if (e.t === 'treffer') { ok = Q[i] === e.p; const z = R.imZimmer(S, Q, Q[i], false); if (z.length) Q[i] = eins(z); }
      else if (e.t === 'flucht') { const z = R.kreuz(S, Q[i]).filter((c) => R.frei(S, Q, c)); if (!z.length) ok = false; else Q[i] = eins(z); }
      else if (e.t === 'los') { const z = R.imZimmer(S, Q, Q[i], true); if (z.length) Q[i] = eins(z); }
      else if (e.t === 'spuk' && !e.bleibt) { const z = R.ziele(S, i, Q).filter((c) => e.raum == null || S.raum[c] === e.raum); if (!z.length) ok = false; else Q[i] = eins(z); }
      else if (e.t === 'fress') ok = R.rund(S, e.c).includes(Q[i]); else if (e.t === 'kaese') Q[i] = e.c;
      if (!ok) break;
    }
    if (ok && passt(S, Q)) aus.push(Q); } }
  if (aus.length < 60) return aus.concat(rate(S)).slice(0, TEILE);
  while (aus.length > TEILE) aus.splice(Math.floor(Math.random() * aus.length), 1); return aus;
}
function entropie(z) { const m = {}; for (const x of z) m[x] = (m[x] || 0) + 1; let h = 0; for (const k in m) { const p = m[k] / z.length; h -= p * Math.log2(p); } return h; }
function denke(S, T, laessig) {
  const l = S.leute[S.dran], F = S.raum.length, w = Array(F).fill(0); T.forEach((P) => P.forEach((p) => { if (p >= 0) w[p] += 1 / T.length; }));
  const best = w.indexOf(Math.max(...w)), id = R.LEUTE[l.id].id, fest = S.geister.some((g) => g.fest && g.p >= 0), was = { t: 'saug', c: best };
  const summe = (art, c) => { let n = 0; T.forEach((P) => { if (R.flaeche(S, art, c).some((d) => P.includes(d))) n++; }); return n / T.length; };
  if (l.tat && !fest) {
    if (id === 'oma' && S.nerven <= 2) return { tat: 0 };
    if (id === 'pfeife' && w[best] > 0.4 && w[best] < 0.99) return { tat: 0 };
    if (id === 'bastler' && S.zug > 2 && w[best] < 0.9) return { tat: 0 };
    if (id === 'seher' && S.zug > 3) { const g = S.geister.map((q, i) => i).filter((i) => S.geister[i].p >= 0 && !S.geister[i].zu); if (g.length) return { tat: eins(g) }; }
    if (id === 'rohr') { let m = 0, mc = 0; for (let c = 0; c < F; c++) { const s = summe('rohr', c); if (s > m) { m = s; mc = c; } } if (m > 0.6 && w[best] < 0.95) return { tat: mc }; }
  }
  const zeitnot = S.zuege <= R.offen(S) * 2, ab = zeitnot ? 0.25 : S.nerven > 2 ? 0.45 : 0.7;
  const dk = l.hand.indexOf('doppel'); if (dk >= 0 && w[best] < 0.85) { let m = 0, mc = 0; for (let c = 0; c < F; c++) { const s = summe('doppel', c); if (s > m) { m = s; mc = c; } } if (m > Math.max(0.55, w[best] + 0.1)) return { t: 'geraet', k: dk, c: mc }; }
  if (fest || w[best] >= ab) return was;
  const tk = l.hand.indexOf('tee'); if (tk >= 0 && S.nerven <= 2) return { t: 'geraet', k: tk, c: 0 };
  const lst = []; l.hand.forEach((art, k) => { if (!R.GERAETE[art].info) return; for (let c = 0; c < F; c++) { if (S.geraete.some((g) => g.c === c)) continue; if (R.GERAETE[art].bleibt && w[c] > 0.6) continue;
    lst.push({ k, c, h: entropie(T.map((P) => (art === 'licht' ? R.flaeche(S, art, c).filter((d) => P.includes(d)).join() : P.includes(c) ? 'x' : R.wert(S, { art, c }, P)))) }); } });
  if (!lst.length) return was; lst.sort((a, b) => b.h - a.h); const x = laessig ? eins(lst.slice(0, Math.max(1, Math.floor(lst.length * 0.4)))) : lst[0]; return { t: 'geraet', k: x.k, c: x.c };
}
function partie(haus, n, laessig) {
  const ids = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, n), S = R.neu(haus, ids, { stufe }); let T = rate(S), sum = 0;
  const nach = (E) => { T = mitziehen(S, { ev: E }, T); if (!T.length) T = [S.geister.map((g) => (g.p < 0 ? -1 : Math.floor(Math.random() * S.raum.length)))]; };
  while (!S.ende) {
    if (S.leute[S.dran].fluch) R.fluchVorbei(S, Math.random() < 0.7); if (S.ende) break;
    let z = denke(S, laessig ? T.slice().sort(() => Math.random() - 0.5).slice(0, 14) : T, laessig); if (z.tat !== undefined) { nach(R.koennen(S, z.tat)); continue; }
    nach(R.zug(S, z)); if (S.ende) break; nach(R.weiter(S)); sum++;
    const g = S.geister; if (g.some((a, i) => a.p >= 0 && (g.some((b, j) => j > i && b.p === a.p) || S.geraete.some((q) => q.c === a.p))) || g.some((a) => a.art === 'nass' && a.p >= 0 && !S.nass.includes(a.p) && !a.zu)) throw new Error('Geist am falschen Platz');
  }
  return S;
}
const liste = NUR === 'nacht' ? [0, 2, 4, 6, 8].map((k) => ({ ...R.nacht(k), id: 'nacht' + k, wurf: k })) : R.HAEUSER.filter((h) => !NUR || h.id === NUR);
for (const h of liste) for (const n of FIG) {
  let z = `${h.id} ${n}er`.padEnd(16);
  for (const la of [true, false]) { let s = 0, nv = 0, zt = 0, st = 0; for (let i = 0; i < N; i++) { const S = partie(h.wurf !== undefined ? R.nacht(h.wurf) : h, n, la); if (S.ende === 'sieg') { s++; zt += S.zuege; st += R.sterne(S); } else if (S.ende === 'nerven') nv++; }
    z += ` | ${la ? 'lässig' : 'schlau'} ${String(Math.round(s / N * 100)).padStart(3)} %, Nerven weg ${String(Math.round(nv / N * 100)).padStart(2)} %, übrig ${(zt / (s || 1)).toFixed(1)}, Sterne ${(st / (s || 1)).toFixed(1)}`; }
  console.log(z);
}
