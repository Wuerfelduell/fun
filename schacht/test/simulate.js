/* Lässt Computerteams nach oben klettern und zeigt, wie viele heimkommen.
   node schacht/test/simulate.js [Partien] [Leute]   STUFE=frueh|nacht|letzte
   „einzeln“: jeder denkt nur an den eigenen Zug und irrt sich manchmal. „abgesprochen“: das Team plant die ganze Runde gemeinsam. */
const R = require('../regeln.js');
const N = Number(process.argv[2]) || 30, WER = process.argv[3] ? [Number(process.argv[3])] : [1, 2, 3, 4, 5, 6], stufe = process.env.STUFE || 'frueh';
const WEG = Number(process.env.WEG) || 12;
const eins = (a) => a[Math.floor(Math.random() * a.length)];

function note(S, d) {
  let w = 0; const L = R.licht(S);
  for (const l of S.leute) {
    if (l.tot) { w -= 400; continue; } if (l.raus) { w += 60 + l.oel * 1.5 + (l.item ? 4 : 0) - (l.hp < 2 ? 90 : 0); continue; }
    if (l.hp < 2) w -= 110; w -= d[l.p] * WEG + (R.offen(S) || S.ziel.schutt ? 0 : -d[l.p] * 1.5); w += Math.min(l.oel, 8) * 2.5 + (l.item ? 6 : 0) + (l.tat ? 5 : 0);
    const y = Math.floor(l.p / R.B), fl = R.bald(S); if (fl >= 0) w -= y >= fl ? 60 : y >= fl - 1 ? 25 : 0;
    let eng = 0; for (const n of R.NACHBAR[l.p]) if (n >= 0 && !S.fels[n]) eng++; w += eng;
  }
  for (const x of S.dinger) { if (x.art === 'motte') continue; const z = R.wohin(S, { ...x, art: x.art === 'blind' ? 'bleich' : x.art }); if (z && z.weit < 5) w -= (5 - z.weit) * (x.art === 'alter' ? 8 : 4) * (L[x.p] ? 0.6 : 1); }
  return w - S.dinger.reduce((s, x) => s + 12 - (x.hiebe || 0) * 5, 0) - S.ziel.schutt * 22;
}
/* Ein Plan ist { p, r, g, z, vor } : Feld, Richtung (-1 aus), Handgriff mit Ziel, vor dem Gehen? Tote: { nr } */
function tu(S, a) {
  const l = S.leute[S.dran]; if (l.tot) { if (a && a.nr !== undefined) R.halte(S, a.nr); return true; } if (!a) return true; let ok = true;
  if (a.g && a.vor && !R.griff(S, a.g, a.z)) ok = false; if (a.p !== l.p && !R.geh(S, a.p)) ok = false; if (l.raus) return ok;
  R.leuchte(S, a.r); if (a.g && !a.vor && !R.griff(S, a.g, a.z)) ok = false; return ok;
}
function moeglich(S) {
  const l = S.leute[S.dran], a = []; if (l.tot) return S.dinger.map((d) => ({ nr: d.nr }));
  const id = R.LEUTE[l.id].id, W = R.wege(S, S.dran), ri = l.oel > 0 || Object.values(S.kisten).includes('oel') ? [0, 1, 2, 3, -1] : [-1];
  const feld = (W, vor) => { for (let p = 0; p < R.F; p++) if (W[p] >= 0) for (const r of p === S.ziel.p ? [-1] : ri) a.push({ p, r, ...vor }); }; feld(W, {});
  if (id === 'bub' && l.tat && !l.hand) { const T = R.kopie(S); R.griff(T, 'tat'); feld(R.wege(T, T.dran), { g: 'tat', vor: true }); }
  for (let p = 0; p < R.F; p++) { if (W[p] < 0 || p === S.ziel.p) continue; const T = R.kopie(S); if (p !== l.p) R.geh(T, p);
    for (const g of R.griffe(T)) { if (id === 'bub' && g.art === 'tat') continue; if (g.art === 'abstellen' && Math.random() < 0.6) continue;
      for (const z of g.ziele || [undefined]) { if (g.ziele && g.ziele.length > 5 && Math.random() < 0.6) continue; for (const r of ri) if (g.art === 'hacken' || g.art === 'hieb' || Math.random() < 0.5) a.push({ p, r, g: g.art, z }); } } }
  return a;
}
/* ab: wer in dieser Runde schon gezogen hat, bleibt stehen */
function runde(S, einzeln, d, ab = 0) {
  const plan = S.leute.map(() => null), wert = (P) => { const T = R.kopie(S); for (let i = ab; i < T.leute.length; i++) { if (!R.kannZiehen(T, i)) continue; T.dran = i; if (!tu(T, P[i])) return -1e9; } R.dunkel(T); return note(T, d); };
  for (let lauf = 0; lauf < (einzeln ? 1 : 2); lauf++) for (let i = ab; i < plan.length; i++) {
    const V = R.kopie(S); let geht = true; for (let k = ab; k < i; k++) if (R.kannZiehen(V, k)) { V.dran = k; geht = tu(V, plan[k]) && geht; } if (!R.kannZiehen(V, i)) { plan[i] = null; continue; } V.dran = i;
    let best = plan[i], bw = wert(plan); const alle = []; for (const a of moeglich(V)) { const P = plan.slice(); P[i] = a; const w = wert(P) + Math.random() * 0.5; if (einzeln) alle.push({ a, w }); if (w > bw) { bw = w; best = a; } }
    if (einzeln && Math.random() < 0.15) { alle.sort((x, y) => y.w - x.w); best = (eins(alle.slice(0, 8)) || { a: best }).a; } plan[i] = best;
  }
  return plan;
}
function pruefe(S) { const b = {}; for (const l of S.leute.filter(R.da)) { if (S.fels[l.p] || b[l.p]) throw Error('Platz doppelt'); b[l.p] = 1; } for (const d of S.dinger) { if (S.fels[d.p] || b[d.p]) throw Error('Ding falsch'); b[d.p] = 1; } }
function partie(n, einzeln) {
  const S = R.neu(n, [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5), { stufe }); let runden = 0;
  for (;;) {
    let d = R.weit(S.fels, S.ziel.p), r = 0;
    while (!S.ende) {
      const plan = runde(S, einzeln, d); r++; runden++; d = R.weit(S.fels, S.ziel.p);
      for (let i = 0; i < plan.length && !S.ende; i++) { if (S.dran !== i) continue; tu(S, plan[i]); const e = R.fertig(S); if (e.some((x) => x.t === 'dunkel')) { pruefe(S); break; } }
      if (r > 40 && process.env.ZEIG) { const L = R.licht(S); console.log("runde", S.runde, "ziel", JSON.stringify(S.ziel), JSON.stringify(S.leute.map((l) => [l.p, l.oel, l.hp, l.an, l.dir, l.tot, l.raus])), JSON.stringify(S.dinger)); for (let y = 0; y < R.H; y++) console.log([0,1,2,3,4,5,6].map((x) => { const p = x + y * 7, d = S.dinger.find((q) => q.p === p); return (S.fels[p] ? "#" : p === S.ziel.p ? "Z" : d ? d.art[0] : S.loecher.some((o) => o.p === p) ? "O" : S.leute.some((l) => R.da(l) && l.p === p) ? "@" : S.kisten[p] ? "?" : ".") + (L[p] || " "); }).join("")); }
      if (r > 40) return { ...S, runden, haengt: true };
    }
    if (S.ende !== 'sohle') return { ...S, runden };
    const e = R.rast(S), w = eins(e.wege); w.tu(S, w.wahl ? eins(S.leute.filter(R.lebt)) : null); R.hinauf(S);
  }
}
module.exports = { runde };
if (require.main === module) for (const n of WER) { let z = `${stufe} ${n} Leute`;
  for (const einzeln of [true, false]) { let oben = 0, alle = 0, heim = 0, r = 0, h = 0; const tief = {}, art = {};
    for (let i = 0; i < N; i++) { const S = partie(n, einzeln), k = S.leute.filter(R.lebt).length; r += S.runden; if (S.haengt) h++; if (S.ende === 'oben') { oben++; heim += k; if (!S.tote.length) alle++; } else tief[S.sohle + 1] = (tief[S.sohle + 1] || 0) + 1; for (const t of S.tote) art[t.art] = (art[t.art] || 0) + 1; }
    z += `\n  ${einzeln ? 'einzeln     ' : 'abgesprochen'} einer oben ${Math.round(oben / N * 100)} %, alle ${Math.round(alle / N * 100)} %, heim im Schnitt ${(heim / (oben || 1)).toFixed(1)}, Runden ${(r / N).toFixed(1)}, hängt ${h}, Ende auf ${JSON.stringify(tief)}, Tod durch ${JSON.stringify(art)}`; }
  console.log(z);
}
