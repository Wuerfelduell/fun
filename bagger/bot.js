/* Der Computer: probiert Striche an Kopien der Grube aus und nimmt einen guten. */
(function (root) {
  'use strict';
  const R = root.Regeln || require('./regeln.js');
  /* zittern: Tiefenfehler in Metern, bis: so weit nach vorn wird gedacht, wahl: aus den besten so vielen */
  const STUFE = { leicht: { zittern: 0.13, wahl: 6, voraus: 0 }, mittel: { zittern: 0.07, wahl: 2, voraus: 0.4 }, schwer: { zittern: 0.02, wahl: 1, voraus: 0.75 } };
  /* Ein Strich: Gerät, Start, Richtung, Sicherheitsabstand. ziel(t) liefert, wohin die Spitze gerade soll. */
  function strich(g, z) {
    let x = z.x, fuss = 0, lauf = 0; const e = z.e || 0;
    const tiefe = q => { const i = R.sp(q), p = g.p[i] + (g.feld(q) < 0 ? -0.3 : 0) + (z.ger === 'glatt' ? 0.05 : z.ab) + e * Math.sin(q * 3 + z.x * 9); return Math.min(p, Math.max(g.oben(i) + (z.ger === 'hammer' ? 0.6 : 0.62), -9)); };
    return () => { lauf++; const t = g.t; if (Math.abs(t.x - x) > 0.4 && !fuss) return [x, Math.min(-0.5, g.oben(R.sp(t.x)) - 0.6)]; if (!fuss) { fuss = 1; }
      if (fuss < 14) fuss++; else if (z.ger === 'hammer' ? lauf % 3 === 0 : t.y > g.oben(R.sp(t.x)) - 0.15) x += z.v * 0.034; return x < 0.3 || x > R.B - 0.3 || (g.feld(x) < 0 && g.feld(x - z.v * 0.3) < 0) || Math.abs(x - z.x) > z.lang ? null : [x, tiefe(x)]; };
  }
  function fahr(g, z) { g.neu(z.ger, z.wer); g.t = { x: z.x, y: g.oben(R.sp(z.x)) - 0.4, vx: 0, vy: 0 }; const s = strich(g, z); for (let n = 0; n < 700; n++) { const q = s(); if (!q || g.tick(q[0], q[1])) break; } return g; }
  function wert(g, wer) { const l = g.lohn().reduce((a, b) => a + b[1], 0); g.ruhe(); const vor = g.fahnenwert(wer), alt = g.fl.slice(), f = g.fahnen(wer); return { punkte: l + g.fahnenwert(wer) - vor + - (l <= 0 && !f.neu.length ? 3 : 0), neu: f.neu.length, alt }; }
  function felsda(g) { for (let i = 0; i < R.N; i++) if (g.p[i] - g.s[i] > 0.12 && g.l[i] < 0.1 && g.art(i, g.s[i]) === 'fels') return true; return false; }
  function proben(g, wer, dichte, nurOffen) {
    const aus = [], fels = felsda(g), P = g.plan;
    for (let x = P.von + 0.1; x < P.von + P.felder; x += dichte) { const i = R.sp(x), r = g.p[i] - g.oben(i); if (nurOffen && (g.fl[g.feld(x)] >= 0 || r < 0.02)) continue; if (!nurOffen && r < 0.04 && !g.funde.some(f => f.da && Math.abs(f.x - x) < 0.5)) continue; for (const v of [-1, 1]) for (const ger of fels ? ['tief', 'glatt', 'hammer'] : ['tief', 'glatt']) { if (ger === 'hammer' && (g.l[i] > 0.15 || g.art(i, g.s[i]) !== 'fels')) continue; aus.push({ ger, x, v, wer, ab: 0.02, lang: 6 }); } }
    return aus;
  }
  function zug(g, wer, stufe, zuf) {
    const S = STUFE[stufe], r = zuf || Math.random, L = [];
    for (const z of proben(g, wer, 0.5)) { const k = fahr(g.kopie(), z), l = k.lohn().reduce((a, b) => a + b[1], 0); L.push([l + k.vol, z, k]); }
    /* Nur noch Krümel übrig: in den offenen Feldern genauer suchen */
    if (!L.some(q => q[0] > 1)) for (const z of proben(g, wer, 0.1, true)) { const k = fahr(g.kopie(), z), n = k.fl.filter((f, i) => f < 0 && k.fertig(i)).length; L.push([k.lohn().reduce((a, b) => a + b[1], 0) + k.vol + n * 3, z, k]); }
    if (!L.length) return null;
    L.sort((a, b) => b[0] - a[0]); const klein = L.filter(q => q[1].ger === 'glatt').slice(0, 7), top = L.filter(q => q[1].ger !== 'glatt').slice(0, 7).concat(klein);
    for (const q of top) { const w = wert(q[2], wer); q[0] = w.punkte + q[2].vol * 0.5; if (S.voraus) { let best = 0; for (const z of proben(q[2], -2, 1)) { if (z.ger !== 'glatt' && z.v > 0) continue; const k = fahr(q[2].kopie(), z); let n = 0; for (let f = 0; f < k.fl.length; f++) if (k.fl[f] < 0 && k.fertig(f)) n += k.wert[f]; if (n > best) best = n; } q[0] -= best * S.voraus; } q[0] += r() * 0.3; }
    top.sort((a, b) => b[0] - a[0]); const z = { ...top[Math.min(top.length - 1, Math.floor(r() * S.wahl))][1] }; z.e = (r() * 2 - 1) * S.zittern; return z;
  }
  const Bot = { zug, strich, fahr, STUFE, felsda }; root.Bot = Bot; if (typeof module !== 'undefined') module.exports = Bot;
})(typeof window !== 'undefined' ? window : globalThis);
