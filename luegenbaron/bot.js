/* Die Bots. Sie kennen nur, was alle sehen: Gold, Sterne, Ansagen und wer schon wie oft gelogen hat. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln;

  /** Was das Stück diesem Spieler in Gold wert ist. Gegen Ende zählen die Sterne mehr als das Gold. */
  function goldwert(s, p) {
    const rest = s.rounds - s.round;
    let g = R.wert(s) * (rest === 0 ? 4 : rest === 1 ? 2.8 : 2.2);
    if (s.lot.includes('bohne')) g += 2 * rest * 0.8;
    if (s.lot.includes('schatz') && rest) g += 6;
    if ((s.lot.includes('zopf') || s.lot.includes('rohr')) && rest) g += rest * 0.8;
    return g;
  }
  const lügner = (p) => (p.nose + 1.5) / (p.nose + p.truths + 3);   // Ruf: Anteil aufgeflogener Lügen
  const klemm = (x, a, b) => Math.max(a, Math.min(b, x));

  function gebot(s, i, rnd = Math.random) {
    const p = s.players[i], W = goldwert(s, p);
    const andere = s.players.filter((q) => q !== p);
    const üblich = Math.min(R.wert(s) * 1.35 + 0.5, Math.max(...andere.map((q) => q.gold)) * 0.8);
    const wahl = [{ claim: 0, honest: true, ev: 0.3 }];
    for (let c = 1; c <= p.gold; c++) {
      const vorn = 1 / (1 + Math.exp((üblich - c) / 1.6)), dran = vorn + (1 - vorn) * 0.25;
      const klage = klemm(0.16 + 0.7 * c / (W + 6) + 0.35 * (lügner(p) - 0.5), 0.05, 0.9);
      wahl.push({ claim: c, honest: true, ev: dran * (W - c + klage * 5) });
      wahl.push({ claim: c, honest: false, ev: dran * ((1 - klage) * W - klage * R.strafeLuege(p)) });
    }
    const T = 0.9 + W * 0.05, max = Math.max(...wahl.map((w) => w.ev)), g = wahl.map((w) => Math.exp((w.ev - max) / T));
    let r = rnd() * g.reduce((a, b) => a + b, 0);
    for (let k = 0; k < wahl.length; k++) if ((r -= g[k]) <= 0) return wahl[k];
    return wahl[0];
  }

  /** Wie sicher sich Bot i ist, dass die Ansage im Rampenlicht gelogen ist (0 bis 1). */
  function verdacht(s, i) {
    const j = R.imLicht(s), q = s.players[j], c = s.bids[j].claim, W = goldwert(s, q);
    const teuer = 1 / (1 + Math.exp(-(c - R.wert(s) * 1.5) / 2.2));
    const ende = s.rounds === s.round ? -0.08 : 0;
    return klemm(0.26 + 0.3 * teuer + 0.42 * (lügner(q) - 0.5) + ende, 0.05, 0.95);
  }
  function klagt(s, i, rnd = Math.random) {
    const p = s.players[i], v = klemm(verdacht(s, i) + (rnd() + rnd() - 1) * 0.3, 0, 1), n = s.players.length;
    const schaden = goldwert(s, p) / (n - 1) * 0.35 + (s.order[s.spot + 1] === i ? 2 : 0);
    // Bei mehreren Zweiflern überlässt man das Risiko gern den anderen.
    return v * (3 + schaden) - (1 - v) * R.strafeKlage(p) > 0.3 * (n - 2);
  }

  const api = { gebot, verdacht, klagt, goldwert };
  if (typeof module !== 'undefined') module.exports = api; else window.Bot = api;
})();
