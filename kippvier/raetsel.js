/* Rätsel für eine Person: In einer festen Zahl von Zügen müssen genug rote Vierer platzen. Blau spielt nicht mit.
   Die Bretter stehen in raetsel-bretter.js und kommen aus test/raetsel-bauen.js. Der Löser hier prüft sie und gibt Tipps. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln;
  const N = 6;

  /** brett: Zeilen von oben nach unten, r und b Steine, j Joker, # Nagel, . leer. Leere Zeilen oben dürfen fehlen. */
  function stand({ brett, ziel }) {
    const feld = new Uint8Array(N * N), zeilen = brett.split('/');
    zeilen.forEach((z, i) => [...z].forEach((c, x) => { feld[(N - zeilen.length + i) * N + x] = { r: 1, b: 2, j: R.JOKER, '#': R.NAGEL }[c] || 0; }));
    return { n: N, plaetze: 2, ziel, takt: 0, feld, dran: 0, punkte: [0, 0], kipper: [99, 0], extras: [[], []], jokerIn: 0, jokerSpalte: -1, sieger: null, solo: true };
  }
  /** Züge, die in höchstens so vielen Schritten zum Ziel führen können, samt der kürzesten Länge: { laenge, zuege }. */
  function loesen(s, tiefe) {
    const bekannt = new Map();
    const suche = (st, t) => { // kürzeste Lösung in höchstens t Zügen, sonst Infinity
      if (st.sieger === 0) return 0;
      if (!t) return Infinity;
      const k = st.feld.join('') + st.punkte[0] + t; if (bekannt.has(k)) return bekannt.get(k);
      let best = Infinity;
      for (const z of R.zuege(st)) { const f = R.kopie(st); R.zug(f, z); best = Math.min(best, 1 + suche(f, Math.min(t, best - 1) - 1)); if (best === 1) break; }
      bekannt.set(k, best); return best;
    };
    let laenge = Infinity, zuege = [];
    for (const z of R.zuege(s)) { const f = R.kopie(s); R.zug(f, z); const l = 1 + suche(f, tiefe - 1); if (l < laenge) { laenge = l; zuege = []; } if (l === laenge && l < Infinity) zuege.push(z); }
    return { laenge, zuege };
  }
  const L = { N, stand, loesen };
  if (typeof module !== 'undefined') module.exports = L; else window.Raetsel = L;
})();
