/* Löst eine Kundenuhr. */
const R = require('../regeln.js');
/** Strahlsuche: wenigste Teile, mit denen alle Komplikationen richtig laufen. */
function loesen(A, breite) {
  let strahl = [{ G: R.auspacken(A), rad: A.rad, teile: [] }];
  for (let n = 1; n <= 18; n++) {
    const neu = new Map();
    for (const s of strahl) {
      const L = R.lauf(s.G);
      for (const t of s.rad ? [R.TRIEB, R.RAD] : [R.TRIEB]) for (const id of R.stellen(s.G, t, L)) {
        const teile = [...s.teile, [id, t]], key = teile.map(q => q[0] * 3 + q[1]).sort((a, b) => a - b).join(); if (neu.has(key)) continue;
        const G = R.kopie(s.G), e = R.setzen(G, id, t, 0); if (e.klemmt || e.fertig.some(f => !f.richtig)) continue;
        const k = { G, rad: s.rad - (t === R.RAD), teile, h: 0 }; if (!R.offen(G).length) return teile;
        for (const o of R.offen(G)) { let d = 9; for (const a of e.lauf.folge) d = Math.min(d, R.abst(a, o.id)); k.h += d + 0.6; } k.h += Math.random() * 0.5; neu.set(key, k);
      }
    }
    strahl = [...neu.values()].sort((a, b) => a.h - b.h).slice(0, breite); if (!strahl.length) return null;
  }
  return null;
}
module.exports = { loesen };
