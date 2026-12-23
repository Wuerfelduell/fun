/* Die Bots. Sie kennen nur, was alle sehen: Gold, Sterne, Ansagen und wer schon wie oft gelogen hat. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln;

  /* lügt: mag Lügen lieber (+) oder weniger (-); klagt: hebt den Verdacht; hoch: treibt die Ansage; schwört: Chance bei Wahrheit und Lüge. */
  const CHARAKTERE = {
    grossmaul: { name: 'Großmaul', text: 'sagt gern hohe Preise an', lügt: 0.9, klagt: -0.03, hoch: 1.8, schwört: [0.2, 0.4] },
    ehrlich: { name: 'Ehrenwort', text: 'lügt nur selten', lügt: -0.7, klagt: 0, hoch: 0, schwört: [0.35, 0.3] },
    spuernase: { name: 'Spürnase', text: 'klagt schnell an', lügt: -0.3, klagt: 0.07, hoch: 0, schwört: [0.15, 0.15] },
    fuchs: { name: 'Pokerfuchs', text: 'schwört gern Stein und Bein', lügt: 0.2, klagt: 0, hoch: -0.6, schwört: [0.5, 0.5] },
  };
  const NEUTRAL = { lügt: 0, klagt: 0, hoch: 0, schwört: [0.25, 0.25] };
  const art = (p) => CHARAKTERE[p.art] || NEUTRAL;

  /** Was das Stück diesem Spieler in Gold wert ist. Gegen Ende zählen die Sterne mehr als das Gold. */
  function goldwert(s, p) {
    const rest = s.rounds - s.round, da = (i) => s.lot.includes(i) && i !== s.verdeckt;
    let g = R.schätzwert(s) * (rest === 0 ? 4 : rest === 1 ? 2.8 : 2.2);
    if (da('bohne')) g += 2 * rest * 0.8;
    if (da('schatz') && rest) g += 6;
    for (const i of ['zopf', 'rohr', 'waage', 'pfeife']) if (da(i)) g += rest * 0.8;
    return g;
  }
  const ruf = (p) => (p.nose + 1.5) / (p.nose + p.truths + 3);   // Anteil aufgeflogener Lügen
  const klemm = (x, a, b) => Math.max(a, Math.min(b, x));

  function gebot(s, i, rnd = Math.random) {
    const p = s.players[i], W = goldwert(s, p), a = art(p), wert = R.schätzwert(s);
    const andere = s.players.filter((q) => q !== p);
    const üblich = Math.max(R.mindest(s, p), Math.min(wert * 1.35 + 0.5, Math.max(...andere.map((q) => q.gold)) * 0.8)) + a.hoch;
    const wahl = [{ claim: 0, honest: true, ev: 0.3 }];
    for (let c = R.mindest(s, p); c <= p.gold; c++) {
      if (!c) continue;
      const vorn = 1 / (1 + Math.exp((üblich - c) / 1.6)), dran = vorn + (1 - vorn) * 0.25;
      const klage = klemm(0.14 + 0.69 * c / (W + 6) + 0.35 * (ruf(p) - 0.5) + (s.laune === 'kopfgeld' ? 0.12 : 0), 0.05, 0.9);
      wahl.push({ claim: c, honest: true, ev: dran * (W - R.kosten(p, c) + klage * 5) - a.lügt / 2 });
      wahl.push({ claim: c, honest: false, ev: dran * ((1 - klage) * W - klage * R.strafeLuege(p)) + a.lügt / 2 });
    }
    const T = 0.9 + W * 0.05, max = Math.max(...wahl.map((w) => w.ev)), g = wahl.map((w) => Math.exp((w.ev - max) / T));
    let r = rnd() * g.reduce((x, y) => x + y, 0);
    for (let k = 0; k < wahl.length; k++) if ((r -= g[k]) <= 0) return wahl[k];
    return wahl[0];
  }

  /** Wie sicher sich Bot i ist, dass die Ansage im Rampenlicht gelogen ist (0 bis 1). */
  function verdacht(s, i) {
    const j = R.imLicht(s), q = s.players[j], c = s.bids[j].claim;
    const teuer = 1 / (1 + Math.exp(-(c - R.schätzwert(s) * 1.5) / 2.2));
    return klemm(0.26 + 0.3 * teuer + 0.42 * (ruf(q) - 0.5) + art(s.players[i]).klagt + (s.rounds === s.round ? -0.08 : 0), 0.05, 0.95);
  }
  function klagt(s, i, rnd = Math.random) {
    const p = s.players[i], q = s.players[R.imLicht(s)], v = klemm(verdacht(s, i) + (rnd() + rnd() - 1) * 0.3, 0, 1), n = s.players.length;
    const schaden = goldwert(s, p) / (n - 1) * 0.35 + (s.order[s.spot + 1] === i ? 2 : 0) + (s.laune === 'kopfgeld' ? 2.5 : 0) + (R.hat(p, 'pfeife') ? 2 : 0);
    // Bei mehreren Zweiflern überlässt man das Risiko gern den anderen.
    return v * (Math.min(q.gold, R.strafeLuege(q, s.schwur)) + schaden) - (1 - v) * Math.min(p.gold, R.strafeKlage(p, s.schwur)) > 0.3 * (n - 2);
  }
  /** Schwört der Bot im Rampenlicht? */
  const schwört = (s, i, rnd = Math.random) => rnd() < art(s.players[i]).schwört[s.bids[i].honest ? 0 : 1];

  const api = { CHARAKTERE, gebot, verdacht, klagt, schwört, goldwert };
  if (typeof module !== 'undefined') module.exports = api; else window.Bot = api;
})();
