/* Spielt viele Einsätze mit einem gemeinsamen Computerteam durch und zeigt, wie oft es klappt.
   node schlauchsteher/test/simulate.js [Partien] [Einsatz-id oder nacht] [Leute] */
const R = require('../regeln.js');
const N = +process.argv[2] || 40, NUR = process.argv[3], LEUTE = process.argv[4] ? [+process.argv[4]] : [2, 3, 4, 6];
const STUFE = process.env.STUFE || 'normal';
const kopie = (S) => ({ ...S, zimmer: S.zimmer.map((z) => z && { ...z }), leute: S.leute.map((b) => ({ ...b })), fig: S.fig.map((f) => ({ ...f })), w: S.w.map((w) => ({ ...w })) });

/** Schritte von p bis zur Straße und zurück, über Türen und kleine Feuer. */
function weit(S, start) {
  const d = Array(S.zimmer.length).fill(99), q = [...start]; q.forEach((p) => { d[p] = 0; });
  while (q.length) { const p = q.shift(); for (const n of R.wege(S, p)) { const z = S.zimmer[n], k = d[p] + 1 + (z && z.feuer === 3 ? 2 : 0) + (z && z.zu ? 1 : 0); if (k < d[n]) { d[n] = k; q.push(n); } } }
  return d;
}
function wert(S) {
  if (S.ende) return S.ende.sieg ? 1000 : -1000;
  let v = 0; const strasse = weit(S, S.zimmer.map((_, p) => p).filter((p) => p < S.C));
  S.zimmer.forEach((z, p) => {
    if (!z) return; if (z.ruine) { v -= 40; return; }
    let f = z.feuer; if (S.ziele.includes(p)) f += z.nass ? -0.3 : 1; v -= [0, 5, 13, 24, 46][Math.max(0, Math.ceil(f))] * (z.art === 'gas' || z.art === 'feuerwerk' ? 1.6 : z.art === 'treppe' ? 1.2 : 1);
    if (z.nass) v += R.neben(S, p).some((q) => S.zimmer[q].feuer > 1) ? 1.5 : 0;
  });
  const nahe = S.fig.map((f) => weit(S, [f.p]));
  S.leute.forEach((b) => {
    if (b.wo === 'raus') { v += 60; return; } if (b.wo === 'spital') { v -= 60; return; }
    const z = S.zimmer[b.p]; v -= Math.min(12, strasse[b.p]) * 2.5;
    if (b.trag >= 0) { v += 14; return; }
    v -= Math.min(...nahe.map((d) => d[b.p] === undefined ? 99 : d[b.p]), 12) * 2; if (z.feuer) v -= 14 / Math.max(1, b.puste - z.feuer); else if (R.neben(S, b.p).some((q) => S.zimmer[q].feuer)) v -= 3;
  });
  S.fig.forEach((f, i) => { let m = 9; S.zimmer.forEach((z, p) => { if (z && z.feuer) m = Math.min(m, nahe[i][p]); }); v -= m * 0.8; });
  return v;
}
function zug(S) {
  R.wirf(S, []); if (S.kiste) { const l = R.kisteZiele(S); if (S.kiste === 'schaum') { const h = l.find((p) => S.zimmer[p].feuer === 3); if (h) R.kiste(S, h); } else if (S.kiste === 'heli' && l.length && S.zug > 3) R.kiste(S, l[0]); }
  for (let nochmal = 0; ; nochmal++) {
    let strahl = [{ S, v: wert(S), a: [] }], best = strahl[0];
    for (let t = 0; t < 7; t++) {
      const neu = [], da = new Set();
      strahl.forEach((x) => R.zuege(x.S).forEach((a) => {
        const T = kopie(x.S); let v; if (a.t === 'spring') { T.w[a.w[0]].weg = true; a.w.forEach((k) => { T.w[k].weg = true; }); const vor = wert(T); T.leute[a.b].wo = 'raus'; v = vor + (wert(T) - vor) * (a.chance / 100) - 60 * (1 - a.chance / 100); }
        else { R.mach(T, a); v = wert(T); } if (a.w.length > a.n) v -= 0.5;
        const k = JSON.stringify([T.zimmer, T.leute, T.fig, T.w.map((w) => w.weg), T.leiter]); if (!da.has(k)) { da.add(k); neu.push({ S: T, v, a: [...x.a, a] }); }
      }));
      if (!neu.length) break; neu.sort((a, b) => b.v - a.v); strahl = neu.slice(0, 7); if (strahl[0].v > best.v + 0.01) best = strahl[0];
    }
    for (const a of best.a) { if (S.ende) return; const b = R.zuege(S).find((x) => x.t === a.t && x.p === a.p && x.b === a.b && x.an === a.an); if (!b) break; R.mach(S, b); if (a.t === 'spring') break; }
    if (S.ende) return; const uebrig = R.frei(S);
    if (S.nochmal && uebrig.length > 1) { R.wirf(S, uebrig); continue; }
    R.fertig(S, uebrig); return;
  }
}
function partie(E, n, seed) {
  const ids = R.ROLLEN.map((r) => r.id), rollen = []; for (let i = 0; i < n; i++) rollen.push(ids[(seed + i * (n < 4 ? 2 : 1)) % 6]);
  const S = R.neu(E, [...new Set(rollen)].length === n ? rollen : ids.slice(0, n), { seed: seed * 7919 + 13, stufe: STUFE, kiste: process.env.KISTE || null }); while (!S.ende && S.zug < 150) zug(S); return S;
}
if (NUR === 'nacht') LEUTE.forEach((n) => { const l = []; for (let i = 0; i < N; i++) { let k = 1; while (k < 40 && (partie(R.nacht(k, i * 977 + k), n, i * 40 + k).ende || {}).sieg) k++; l.push(k - 1); } l.sort((a, b) => a - b); console.log(n, 'Leute, geschaffte Schichten:', l.join(' ')); });
else R.EINSAETZE.filter((E) => !NUR || E.id === NUR).forEach((E) => {
  console.log(E.id.padEnd(10), LEUTE.map((n) => { let s = 0, z = 0, st = 0; const g = {}; for (let i = 0; i < N; i++) { const S = partie(E, n, i); z += S.zug; if (S.ende && S.ende.sieg) { s++; st += S.ende.sterne; } else { const k = S.ende ? S.ende.grund : 'endlos'; g[k] = (g[k] || 0) + 1; } }
    return `${n}: ${Math.round(100 * s / N)}% ${(z / N).toFixed(0)}Z ${(st / (s || 1)).toFixed(1)}★ ${Object.entries(g).map((x) => x.join('')).join(' ')}`; }).join(' | '));
});
