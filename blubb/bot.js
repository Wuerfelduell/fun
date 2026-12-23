/* Die Bots. Sie rechnen nur mit Regeln.sicht(), also mit dem, was alle sehen. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln;
  const { felder, quadrat, rundum, offen, zufall } = R;
  // blind: Anteil der Schüsse aufs Geratewohl, waffen: wie oft er an Waffen denkt, plan: rechnet er ohne Wunde mit?
  const STUFE = { lappen: { blind: 0.4, waffen: 0.25, plan: false }, schwamm: { blind: 0.08, waffen: 0.6, plan: false }, buerste: { blind: 0, waffen: 1, plan: true } };

  // Alle Lagen einmal vorrechnen
  const TAFEL = {};
  const lagen = () => (TAFEL[R.N] ??= rechnen());
  function rechnen() { const LAGEN = {}; for (const l of [1, 2, 3, 4]) {
    LAGEN[l] = [];
    const id = R.IDS.find((i) => R.SCHIFFE[i].l === l);
    for (const s of R.plaetze([], id)) { const f = felder(s), im = new Set(f); LAGEN[l].push({ f, rand: [...new Set(f.flatMap(rundum))].filter((c) => !im.has(c)) }); }
  } return LAGEN; }

  /** Trefferchance je Feld. */
  function chancen(v) {
    const F = R.N * R.N, LAGEN = lagen(), wund = new Set(v.wunden), gew = Array(F).fill(1), p = Array(F).fill(0);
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
    const N = R.N, F = N * N, ich = G.dran, S = G.sitze[ich], st = STUFE[S.typ], hat = R.waffen(S), darf = (w) => hat.includes(w) && !R.sperre(G, ich, w) && Math.random() < st.waffen;
    // Heiles Schiff verpetzt oder gepeilt: wegparken, solange noch keiner getroffen hat
    const heiss = R.sicht(S).radar.filter((r) => r.rest > 0);
    const verraten = !hat.includes('umparken') || R.sperre(G, ich, 'umparken') ? [] : R.umparkbar(S).filter((s) => felder(s).some((c) => S.feld[c] === 'g' || (st.plan && heiss.some((r) => quadrat(r.c).includes(c)))));
    if (verraten.length && darf('umparken')) {
      const s = verraten[0], feld = R.ohneAuge(S, s);
      const l = R.plaetze(S.schiffe, s.id, feld).filter((p) => !felder(p).some((c) => felder(s).includes(c)));
      if (l.length) return { art: 'umparken', schiff: l[zufall(l.length)] };
    }
    if (S.dampf >= 4 && darf('ring')) {
      const [s] = beste(S.schiffe.filter((q) => q.id !== 'ente' && !R.versenkt(q)), (q) => R.SCHIFFE[q.id].l - q.treffer.length + (q.treffer.length || felder(q).some((c) => S.feld[c] === 'g') ? 3 : 0));
      return { art: 'ring', id: s.id };
    }
    const ziele = R.lebt(G).filter((i) => i !== ich && (!G.liga || !ich || !i)).map((ziel) => { const v = R.sicht(G.sitze[ziel]); return { ziel, v, p: chancen(v) }; });
    // Mit wem? Wo etwas offen ist, sonst wer am wenigsten Schiffe verloren hat, damit keiner allein vorne liegt.
    const [z] = beste(ziele, (t) => Math.max(...t.p) + G.sitze[t.ziel].dampf * 0.01 + t.v.laengen.length * 0.02 + Math.random() * 0.1);
    const { ziel, v, p } = z, frei = [...Array(F).keys()].filter((c) => offen(v.feld[c])), wund = v.wunden.length || v.feld.includes('g');
    if (Math.random() < st.blind) return { art: 'kanone', ziel, c: frei[zufall(frei.length)] };
    const [c, pc] = beste(frei, (x) => p[x]);
    if (wund && pc > 0.3) return { art: v.laengen.some((l) => l > 2) && darf('aal') ? 'aal' : 'kanone', ziel, c };
    if (pc < 0.5 && darf('brause')) {
      const [m, w] = beste(frei, (q) => { const l = quadrat(q).filter((x) => offen(v.feld[x])); return l.reduce((a, x) => a * (1 - p[x]), 1) * l.length; });
      if (w > 1) return { art: 'brause', ziel, c: m };
    }
    if (S.dampf >= R.PREIS.radar + 1 && pc < 0.5 && darf('radar')) {
      const [m] = beste([...Array(F).keys()].filter((q) => R.X(q) % (N - 1) && R.Y(q) % (N - 1) && !v.radar.some((r) => Math.abs(R.X(r.c) - R.X(q)) < 3 && Math.abs(R.Y(r.c) - R.Y(q)) < 3)), (q) => quadrat(q).reduce((a, x) => a + p[x], 0));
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
    if (pc < 0.6 && darf('bombe')) {
      const [m, w] = beste([...Array(F).keys()], (q) => R.kreuz(q).reduce((a, x) => a + p[x], 0));
      if (w > pc * 1.5) return { art: 'bombe', ziel, c: m };
    }
    if (pc > 0.25 && S.dampf > 5 && darf('aal')) return { art: 'aal', ziel, c };
    return { art: 'kanone', ziel, c: st.plan || v.radar.length ? c : frei[zufall(frei.length)] };
  }
  /* Die Wannen-Liga: zehn Gegner für einen allein. immer: diese Überraschung kommt jede Runde, plus: Dampf extra je Zug,
     dampf: Dampf am Anfang, du: Dampf extra für den Menschen, flotte: nur diese Schiffe je Bot, ringe: so viele Schiffe tragen zu Beginn einen Schwimmring, wahl: feste Waffen */
  const LIGA = [
    { name: 'Lumpi', text: 'Schießt nach Gefühl. Zum Warmwerden.', b: ['lappen'] },
    { name: 'Schwammbert', text: 'Schlauer, als er aussieht, aber nicht viel.', b: ['schwamm'] },
    { name: 'Flutschi', text: 'Dreht alle drei Runden den Hahn auf: neuer Schaum in jeder Wanne.', b: ['schwamm'], fig: 'seife', immer: 'hahn' },
    { name: 'Lumpi & Lappi', text: 'Zwei kleine Flotten gegen dich. Zielen können beide nicht.', namen: ['Lumpi', 'Lappi'], b: ['lappen', 'lappen'], flotte: [['dampfer', 'ente'], ['uboot', 'schlepper']] },
    { name: 'Gummi-Gustl', text: 'Die Hälfte seiner Schiffe trägt Schwimmringe. Der erste Schuss prallt ab.', b: ['schwamm'], ringe: 2, wahl: { schlepper: 'ring' } },
    { name: 'Borstina', text: 'Rechnet bei jedem Schuss mit.', b: ['buerste'] },
    { name: 'Dampfbert', text: 'Kriegt doppelt Dampf und ballert, was der Kessel hergibt.', b: ['schwamm'], plus: 1, dampf: 5, wahl: { dampfer: 'bombe', uboot: 'aal' } },
    { name: 'Strudelix', text: 'Jede Runde wirbelt ein Strudel alle heilen Schiffe weiter.', b: ['buerste'], fig: 'seife', immer: 'strudel' },
    { name: 'Die Putzkolonne', text: 'Drei gegen dich, dafür kriegst du doppelt Dampf. Sauber wird es trotzdem nicht.', namen: ['Wisch', 'Wasch', 'Weg'], b: ['lappen', 'lappen', 'lappen'], flotte: [['uboot'], ['faehre'], ['schlepper', 'ente']], du: 1 },
    { name: 'König Stöpsel', text: 'Rechnet mit, und kaum ein Schiff fährt ohne Schwimmring. Viel Glück.', b: ['buerste'], fig: 'stoepsel', ringe: 3 },
  ];
  function ligaspiel(nr) {
    const l = LIGA[nr], G = R.neu(['mensch', ...l.b, null, null].slice(0, 4)); G.liga = { nr, immer: l.immer || null };
    G.sitze.forEach((s, i) => { if (!s || !i) return; s.name = (l.namen || [l.name])[i - 1]; s.fig = l.fig || s.typ; s.plus = l.plus || 0; Object.assign(s.wahl, l.wahl); if (l.flotte) { const f = l.flotte[i - 1]; s.schiffe = s.schiffe.filter((q) => f.includes(q.id)); for (const w in s.wahl) if (!f.includes(w)) delete s.wahl[w]; } if (l.ringe) s.schiffe.filter((q) => q.id !== 'ente').sort(() => Math.random() - 0.5).slice(0, l.ringe).forEach((q) => { q.ring = true; }); });
    G.sitze[0].plus = l.du || 0;
    return G;
  }
  /** nach dem ersten R.weiter: Dampf am Anfang */
  const ligastart = (G) => { const d = LIGA[G.liga.nr].dampf; if (d) G.sitze.forEach((s, i) => { if (s && i) s.dampf = d; }); };
  const B = { denken, chancen, STUFE, LIGA, ligaspiel, ligastart };
  if (typeof module !== 'undefined') module.exports = B; else window.Bot = B;
})();
