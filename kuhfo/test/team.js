/* Computerteam: sucht für jeden Zug die besten zwei Karten. Für simulate.js und browser.js. */
const R = require('../regeln.js');
const kopie = (S) => ({ ...S, dinge: S.dinge.map((o) => ({ ...o })), hand: S.hand.map((h) => h.slice()), stapel: S.stapel.slice(), ablage: S.ablage.slice(), landung: S.landung, schiff: S.schiff && { ...S.schiff }, eule: S.eule.slice() });
function wert(S) {
  if (S.ende) return R.geschafft(S) ? 1e4 + 1000 * R.sterne(S) : -1e5; const g = R.gefahr(S), k = R.kuehe(S); let w = 0;
  k.forEach((q) => { w += g.includes(q.i) ? 0 : 1000; });
  R.aliens(S).forEach((o) => { const T = R.WESEN[o.art]; if (g.includes(o.i)) { w += S.schiff ? 12 : 0; return; } w -= 45 + 22 * o.hp; const n = Math.min(9, ...k.map((q) => R.abstand(q.c, o.c))); w += Math.min(4, n / T.tempo) * 5; });
  S.landung.forEach((l) => { if (R.auf(S, l.c)) w += 40; }); return w;
}
/** Alle Möglichkeiten für Karte n */
function moeglich(S, n) {
  const k = S.hand[S.dran][n], r = [], je = (w, x) => R.ziele(S, w).forEach((c) => { const d = R.dann(w); if (!d) r.push({ c, ...x }); else if (d === 'richtung') { for (let q = 0; q < 4; q++) if (w !== 'schlauch' || (q % 2 ? c % R.B === 0 : c < R.B)) r.push({ c, d: q, ...x }); } else R.zweite(S, w, c).forEach((z) => r.push({ c, z, ...x })); });
  je(k); if (R.rolle(S) === 'tritt') je('tritt', { tritt: true }); return r;
}
/** Beste Folge: [['spiele', n, ziel], ...]. blick: welchen Teil der Möglichkeiten das Team überhaupt sieht, breite: wie viele erste Karten es zu Ende denkt */
function denke(S0, zufall = Math.random, blick = 1, breite = blick < 1 ? 3 : 14) {
  let front = [{ S: S0, zug: [], w: wert(S0) }], best = front[0];
  if (R.rolle(S0) === 'kuh') R.ziele(S0, 'locken').forEach((c) => R.zweite(S0, 'locken', c).forEach((z) => { const T = kopie(S0); R.locke(T, c, z); front.push({ S: T, zug: [['locke', c, z]], w: wert(T) }); }));
  if (R.rolle(S0) === 'nacht' && !S0.eule[S0.dran] && R.gefahr(S0).filter((i) => R.ding(S0, i).art === 'kuh').length > 1) { const T = kopie(S0); R.wach(T); front = [{ S: T, zug: [['wach']], w: wert(T) }]; best = front[0]; }
  for (let t = 0; t < 4; t++) {
    const mehr = []; for (const f of front) { if (f.S.ende || f.S.gespielt >= f.S.limit) continue; const da = new Set(); f.S.hand[f.S.dran].forEach((k, n) => { if (da.has(k)) return; da.add(k); for (const z of moeglich(f.S, n)) { if (blick < 1 && zufall() > blick) continue; const T = kopie(f.S); if (!R.spiele(T, n, z)) throw new Error('Karte ging nicht: ' + k); mehr.push({ S: T, zug: f.zug.concat([['spiele', n, z]]), w: wert(T) - 4 + zufall() }); } }); }
    if (!mehr.length) break; mehr.sort((a, b) => b.w - a.w); if (mehr[0].w > best.w) best = mehr[0]; front = mehr.slice(0, breite);
  }
  return best.zug;
}
module.exports = { R, denke, moeglich, kopie, wert };
