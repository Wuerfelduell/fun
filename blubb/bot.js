/* Die Bots. Sie rechnen nur mit Regeln.sicht(), also mit dem, was alle sehen. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln;
  const { N, felder, quadrat, rundum, offen, zufall } = R, F = N * N;
  // blind: Anteil der Schüsse aufs Geratewohl, waffen: wie oft er an Waffen denkt, plan: rechnet er ohne Wunde mit?
  const STUFE = { lappen: { blind: 0.4, waffen: 0.25, plan: false }, schwamm: { blind: 0.08, waffen: 0.6, plan: false }, buerste: { blind: 0, waffen: 1, plan: true } };

  // Alle Lagen einmal vorrechnen
  const LAGEN = {};
  for (const l of [1, 2, 3, 4]) {
    LAGEN[l] = [];
    const id = R.IDS.find((i) => R.SCHIFFE[i].l === l);
    for (const s of R.plaetze([], id)) { const f = felder(s), im = new Set(f); LAGEN[l].push({ f, rand: [...new Set(f.flatMap(rundum))].filter((c) => !im.has(c)) }); }
  }

  /** Trefferchance je Feld. */
  function chancen(v) {
    const wund = new Set(v.wunden), gew = Array(F).fill(1), p = Array(F).fill(0);
    for (const r of v.radar) {
      const l = quadrat(r.c).filter((c) => offen(v.feld[c]));
      for (const c of l) gew[c] *= r.rest <= 0 ? 0 : Math.max(0.3, (r.rest / l.length) * 4);
    }
    for (const l of v.laengen) {
      let summe = 0; const q = Array(F).fill(0);
      for (const { f, rand } of LAGEN[l]) {
        let g = 1, w = 0;
        for (const c of f) { if (wund.has(c)) { w++; g *= 60; } else if (v.feld[c] === 'g') g *= 40; else if (v.feld[c] === '.') g *= gew[c]; else { g = 0; break; } }
        if (!g || w === l || rand.some((c) => wund.has(c) || v.feld[c] === 'g')) continue;
        summe += g; for (const c of f) if (!wund.has(c)) q[c] += g;
      }
      if (summe) for (let c = 0; c < F; c++) p[c] += q[c] / summe;
    }
    return p.map((x, c) => (v.feld[c] === 'g' ? 1 : offen(v.feld[c]) ? Math.min(1, x) : 0));
  }
  const beste = (l, wert) => { let b = -1, w = -Infinity; for (const x of l) { const y = wert(x) + Math.random() * 1e-3; if (y > w) { w = y; b = x; } } return [b, w]; };

  function denken(G) {
    const ich = G.dran, S = G.sitze[ich], st = STUFE[S.typ], darf = (w) => !R.sperre(G, ich, w) && Math.random() < st.waffen;
    // Heiles Schiff verpetzt oder gepeilt: wegparken, solange noch keiner getroffen hat
    const heiss = R.sicht(S).radar.filter((r) => r.rest > 0);
    const verraten = S.dampf < R.PREIS.umparken ? [] : R.umparkbar(S).filter((s) => felder(s).some((c) => S.feld[c] === 'g' || (st.plan && heiss.some((r) => quadrat(r.c).includes(c)))));
    if (verraten.length && darf('umparken')) {
      const s = verraten[0], feld = S.feld.map((f, c) => (f === 'g' && felder(s).includes(c) ? '.' : f));
      const l = R.plaetze(S.schiffe, s.id, feld).filter((p) => !felder(p).some((c) => felder(s).includes(c)));
      if (l.length) return { art: 'umparken', schiff: l[zufall(l.length)] };
    }
    const ziele = R.lebt(G).filter((i) => i !== ich).map((ziel) => { const v = R.sicht(G.sitze[ziel]); return { ziel, v, p: chancen(v) }; });
    // Mit wem? Wo etwas offen ist, sonst wer am wenigsten Schiffe verloren hat, damit keiner allein vorne liegt.
    const [z] = beste(ziele, (t) => Math.max(...t.p) + G.sitze[t.ziel].dampf * 0.01 + t.v.laengen.length * 0.02 + Math.random() * 0.1);
    const { ziel, v, p } = z, frei = [...Array(F).keys()].filter((c) => offen(v.feld[c])), wund = v.wunden.length || v.feld.includes('g');
    if (Math.random() < st.blind) return { art: 'kanone', ziel, c: frei[zufall(frei.length)] };
    const [c, pc] = beste(frei, (x) => p[x]);
    if (wund && pc > 0.3) return { art: 'kanone', ziel, c };
    if (S.dampf >= R.PREIS.radar + 1 && pc < 0.5 && darf('radar')) {
      const [m] = beste([...Array(F).keys()].filter((q) => R.X(q) % 7 && R.Y(q) % 7 && !v.radar.some((r) => Math.abs(R.X(r.c) - R.X(q)) < 3 && Math.abs(R.Y(r.c) - R.Y(q)) < 3)), (q) => quadrat(q).reduce((a, x) => a + p[x], 0));
      if (m >= 0) return { art: 'radar', ziel, c: m };
    }
    if (pc < 0.6 && darf('torpedo')) {
      const l = ['l', 'r', 'o', 'u'].flatMap((von) => Array.from({ length: N }, (_, k) => ({ von, k })));
      const [b, w] = beste(l, ({ von, k }) => { let da = 1, neu = 0; for (const q of R.bahn(von, k)) { if (offen(v.feld[q])) neu += da; da *= 1 - p[q]; } return 1 - da + neu * 0.05; });
      if (w > 0.6) return { art: 'torpedo', ziel, ...b };
    }
    if (pc < 0.6 && darf('salve')) {
      const [m, w] = beste([...Array(F).keys()], (q) => { const l = quadrat(q).filter((x) => offen(v.feld[x])); return l.length < R.KUGELN ? 0 : (l.reduce((a, x) => a + p[x], 0) / l.length) * R.KUGELN; });
      if (w > pc * 1.5) return { art: 'salve', ziel, c: m };
    }
    return { art: 'kanone', ziel, c: st.plan || v.radar.length ? c : frei[zufall(frei.length)] };
  }
  const B = { denken, chancen, STUFE };
  if (typeof module !== 'undefined') module.exports = B; else window.Bot = B;
})();
