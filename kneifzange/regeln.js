/* Kneifzange: alle Regeln, ohne Oberfläche. Läuft im Browser (window.Regeln) und in Node. */
(() => {
  /* Die drei Kabelfarben: Münzen je Kabel, wie viele Kabel und wie viele davon scharf sind. */
  const FARBEN = [
    { name: 'Weiß', wert: 2, kabel: 5, scharf: 1 },
    { name: 'Türkis', wert: 4, kabel: 5, scharf: 1 },
    { name: 'Rosa', wert: 7, kabel: 4, scharf: 2 },
  ];
  const TOPF = 5, SPAR = 15, WACKEL = 3, GEHEIM = [1, 3];
  const BOMBEN = {
    knolle: { name: 'Knallfred', text: 'Eine ganz normale Bombe. Zum Aufwärmen.' },
    schwein: { name: 'Sparschwein', text: `Prall gefüllt: Der Topf startet mit ${SPAR} statt ${TOPF} Münzen.` },
    wackel: { name: 'Wackelkontakt', text: `Nach jedem ${WACKEL}. Schnitt wird ein weiteres Kabel scharf.` },
    zwilling: { name: 'Doppelkopf', text: 'Wer schneidet, muss gleich zwei Kabel schneiden.' },
    geheim: { name: 'Geheimniskrämer', text: `Bei Rosa sagt er nicht, wie viele scharf sind. Es sind ${GEHEIM[0]} bis ${GEHEIM[1]}.` },
    oma: { name: 'Bomben-Oma', text: 'Das Finale: Kabel und Topf zählen doppelt.' },
  };
  const z = (n) => Math.floor(Math.random() * n);
  const misch = (l) => { for (let i = l.length; i > 1;) { const k = z(i--); [l[i], l[k]] = [l[k], l[i]]; } return l; };

  function neu(kinds, runden = 5) {
    const s = { players: [], nr: -1, phase: 'bilanz' };
    kinds.forEach((kind, seat) => { if (kind) s.players.push({ seat, kind, geld: 0, spicken: 1, schubsen: 1, nerv: Math.random() }); });
    s.bomben = ['knolle', ...misch(['schwein', 'wackel', 'zwilling', 'geheim']).slice(0, runden - 2), 'oma'];
    s.erster = z(s.players.length);
    return s;
  }
  function naechsteBombe(s) {
    s.nr++; s.art = s.bomben[s.nr]; s.mal = s.art === 'oma' ? 2 : 1;
    s.kabel = [];
    FARBEN.forEach((F, f) => {
      const n = s.art === 'geheim' && f === 2 ? GEHEIM[0] + z(GEHEIM[1] - GEHEIM[0] + 1) : F.scharf;
      s.kabel.push(...misch(Array.from({ length: F.kabel }, (_, i) => i < n)).map((scharf) => ({ f, scharf, ab: false, mark: false })));
    });
    s.topf = (s.art === 'schwein' ? SPAR : TOPF) * s.mal;
    s.players.forEach((p) => { p.beute = 0; p.lage = 'dran'; p.plus = 0; });
    s.amZug = (s.erster + s.nr) % s.players.length;
    s.muss = false; s.finale = false; s.schnitte = 0; s.serie = 0; s.phase = 'zug'; s.ausgang = null;
  }
  const wert = (s, f) => FARBEN[f].wert * s.mal;
  const dabei = (s) => s.players.filter((p) => p.lage === 'dran');
  const naechster = (s) => { let i = s.amZug; do i = (i + 1) % s.players.length; while (s.players[i].lage !== 'dran'); return i; };

  /** Was alle über eine Farbe wissen: unbekannte Kabel (n) und wie viele davon scharf sind (von, bis). */
  function lage(s, f) {
    let n = 0, zu = 0, gefunden = 0, scharf = 0;
    for (const k of s.kabel) if (k.f === f) {
      if (k.scharf) scharf++;
      if (!k.ab) zu++;
      if (k.ab || k.mark) { if (k.scharf) gefunden++; } else n++;
    }
    let von = scharf - gefunden, bis = von;
    if (s.art === 'geheim' && f === 2) { von = Math.max(0, GEHEIM[0] - gefunden); bis = Math.min(n, GEHEIM[1] - gefunden); von = Math.min(von, bis); }
    return { n, zu, von, bis };
  }
  /** Gefahr eines Kabels von 0 bis 1, so wie sie alle kennen. genau: false, wenn sie nur geschätzt ist. */
  function gefahr(s, i) {
    const k = s.kabel[i];
    if (k.mark) return { p: k.scharf ? 1 : 0, genau: true };
    const l = lage(s, k.f);
    return { p: (l.von + l.bis) / 2 / l.n, genau: l.von === l.bis };
  }
  const darf = {
    kneifen: (s) => s.phase === 'zug' && !s.muss,
    schubsen: (s) => s.phase === 'zug' && !s.muss && !s.finale && s.players[s.amZug].schubsen > 0,
    spicken: (s) => s.phase === 'zug' && s.players[s.amZug].spicken > 0 && s.kabel.some((k) => !k.ab && !k.mark),
  };

  function weiter(s) { s.amZug = naechster(s); s.muss = false; s.serie = 0; }
  /** Ist die Bombe erledigt? Dann abrechnen. Bleibt einer übrig, muss er für den Topf noch ein Kabel schneiden. */
  function fertig(s, geschafft = false) {
    const da = dabei(s), offen = s.kabel.some((k) => !k.ab && !k.scharf);
    if (da.length && offen && !geschafft) { if (da.length === 1) s.finale = true; return false; }
    const teil = da.length ? Math.ceil(s.topf / da.length) : 0;
    s.ausgang = { art: !da.length ? 'keiner' : geschafft ? 'letzter' : 'entschaerft', wer: da.map((p) => s.players.indexOf(p)), teil };
    da.forEach((p) => { p.plus = p.beute + teil; p.geld += p.plus; p.beute = 0; p.lage = 'held'; });
    s.topf = 0; s.phase = s.nr + 1 >= s.bomben.length ? 'ende' : 'bilanz';
    return true;
  }
  function schneiden(s, i) {
    const k = s.kabel[i], wer = s.amZug, p = s.players[wer], e = { wer, i, scharf: k.scharf, wackel: null };
    const finale = s.finale;
    k.ab = true; s.schnitte++;
    if (k.scharf) {
      e.verloren = p.beute; s.topf += p.beute; p.beute = 0; p.lage = 'bumm';
      // Trost: ein verbrauchtes Werkzeug kommt zurück.
      if (!p.spicken) { p.spicken = 1; e.trost = 'spicken'; } else if (!p.schubsen) { p.schubsen = 1; e.trost = 'schubsen'; }
    } else { e.plus = wert(s, k.f); p.beute += e.plus; s.serie++; }
    if (s.art === 'wackel' && s.schnitte % WACKEL === 0) {
      const frei = s.kabel.filter((q) => !q.ab && !q.scharf);
      const l = frei.filter((q) => !q.mark);
      if (frei.length > 1 && l.length) { const q = l[z(l.length)]; q.scharf = true; e.wackel = q.f; }
    }
    if (fertig(s, finale && !k.scharf)) return e;
    if (!k.scharf && s.art === 'zwilling' && s.serie < 2) s.muss = true; else weiter(s);
    return e;
  }
  function kneifen(s) {
    const p = s.players[s.amZug], e = { wer: s.amZug, plus: p.beute };
    p.plus = p.beute; p.geld += p.beute; p.beute = 0; p.lage = 'weg';
    if (!fertig(s)) weiter(s);
    return e;
  }
  function spicken(s, i) { s.players[s.amZug].spicken--; s.kabel[i].mark = true; return { wer: s.amZug, i, scharf: s.kabel[i].scharf }; }
  function schubsen(s) { const wer = s.amZug; s.players[wer].schubsen--; weiter(s); s.muss = true; return { wer, wen: s.amZug }; }

  const rang = (s) => s.players.map((p, i) => ({ i, geld: p.geld })).sort((a, b) => b.geld - a.geld);
  const sieger = (s) => { const r = rang(s); return r.filter((x) => x.geld === r[0].geld).map((x) => x.i); };

  const R = { FARBEN, BOMBEN, WACKEL, neu, naechsteBombe, wert, dabei, naechster, lage, gefahr, darf, schneiden, kneifen, spicken, schubsen, rang, sieger, misch };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
