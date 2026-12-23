/* Kneifzange: alle Regeln, ohne Oberfläche. Läuft im Browser (window.Regeln) und in Node. */
(() => {
  /* Die drei Kabelfarben: Münzen je Kabel, wie viele Kabel und wie viele davon scharf sind.
     So sieht die erste Bombe aus. Danach mischt jede Bombe neu, siehe MISCHUNG: [scharf, Münzen]. */
  const FARBEN = [
    { name: 'glatten', wert: 2, kabel: 5, scharf: 1 },
    { name: 'gestreiften', wert: 4, kabel: 5, scharf: 1 },
    { name: 'gepunkteten', wert: 7, kabel: 4, scharf: 2 },
  ];
  const MISCHUNG = [[[1, 2], [1, 2], [2, 3]], [[1, 4], [1, 4], [2, 6]], [[1, 5], [2, 7], [2, 7], [3, 14]]];
  const WETTE = 4, KLETTE = 6, FRIST = 7;          // Gewinn je Wette, Mindestbeute bei der Klette, Sekunden bei der Kuckucksuhr
  /* Die Tour: alle zusammen gegen immer gierigere Bomben. */
  const TOUR = { herzen: 3, ziel: [6, 8, 9, 10, 11, 12, 13, 14, 15, 17, 19, 21], herzpreis: 15 };
  const TOPF = 5, SPAR = 15, WACKEL = 3, GEHEIM = [1, 3];
  const BOMBEN = {
    knolle: { name: 'Knallfred', text: 'Eine ganz normale Bombe. Zum Aufwärmen.' },
    schwein: { name: 'Sparschwein', text: `Prall gefüllt: Der Topf startet mit ${SPAR} statt ${TOPF} Münzen.` },
    wackel: { name: 'Zappelphilipp', text: `Nach jedem ${WACKEL}. Schnitt wird ein weiteres Kabel scharf.` },
    zwilling: { name: 'Doppelkopf', text: 'Wer schneidet, muss gleich zwei Kabel schneiden.' },
    geheim: { name: 'Geheimniskrämer', text: `Bei den gepunkteten Kabeln sagt er nicht, wie viele scharf sind: ${GEHEIM[0]} bis ${GEHEIM[1]}.` },
    klette: { name: 'Klette', text: `Lässt dich erst kneifen, wenn du mindestens ${KLETTE} Münzen Beute hast.` },
    gier: { name: 'Gierschlund', text: 'Jedes harmlose Kabel macht alle übrigen um eine Münze wertvoller.' },
    blind: { name: 'Blindgänger', text: 'Dein erstes scharfes Kabel kostet nur die Beute. Du bleibst dabei.' },
    uhr: { name: 'Kuckucksuhr', text: `Nur ${FRIST} Sekunden je Zug. Wer trödelt, schneidet irgendein Kabel.` },
    oma: { name: 'Bomben-Oma', text: 'Das Finale: Kabel und Topf zählen doppelt.' },
  };
  const z = (n) => Math.floor(Math.random() * n);
  const misch = (l) => { for (let i = l.length; i > 1;) { const k = z(i--); [l[i], l[k]] = [l[k], l[i]]; } return l; };

  const MACKEN = ['schwein', 'wackel', 'zwilling', 'geheim', 'klette', 'gier', 'blind', 'uhr'];
  function neu(kinds, runden = 5) {
    const s = { players: [], nr: -1, phase: 'bilanz', tour: null };
    kinds.forEach((kind, seat) => { if (kind) s.players.push({ seat, kind, geld: 0, spicken: 1, schubsen: 1, doppelt: 1, nerv: Math.random() }); });
    s.bomben = ['knolle', ...misch(MACKEN.slice()).slice(0, runden - 2), 'oma'];
    s.erster = z(s.players.length);
    return s;
  }
  /** Die Tour für 1 bis 4 Menschen: gemeinsame Beute, gemeinsame Herzen, kein Ende außer dem bitteren. */
  function neueTour(kinds) {
    const s = neu(kinds.map((k) => (k === 'mensch' ? k : null)), 3);
    s.tour = { herzen: TOUR.herzen, kasse: 0, beute: 0, ziel: 0, geschafft: 0 }; s.bomben = ['knolle', ...misch(MACKEN.filter((a) => a !== 'schwein' && a !== 'klette')).slice(0, 3), 'oma'];
    return s;
  }
  function naechsteBombe(s) {
    s.nr++;
    if (s.tour && s.nr >= s.bomben.length - 1) s.bomben.push(...misch(MACKEN.filter((a) => a !== 'schwein' && a !== 'klette')).slice(0, 4), 'oma');
    s.art = s.bomben[s.nr]; s.mal = s.art === 'oma' ? 2 : 1;
    s.farben = FARBEN.map((F, f) => { if (!s.nr) return { wert: F.wert, scharf: F.scharf }; const [scharf, wert] = MISCHUNG[f][z(MISCHUNG[f].length)]; return { wert, scharf }; });
    s.kabel = []; s.gier = 0; s.doppelt = false; s.offen = null; s.wetten = [];
    const voll = s.players.length > 4 && !s.tour;   // zu fünft und zu sechst: ein Kabel mehr und mehr davon scharf, sonst ist zu schnell Schluss
    FARBEN.forEach((F, f) => {
      if (voll && (f === 1 || (f === 0 && s.players.length > 5))) { s.farben[f].scharf++; s.farben[f].wert++; }
      let n = s.farben[f].scharf;
      if (s.art === 'geheim' && f === 2) { n = GEHEIM[0] + z(GEHEIM[1] - GEHEIM[0] + 1); s.farben[f] = { wert: 8, scharf: n }; }
      s.kabel.push(...misch(Array.from({ length: F.kabel + (voll && f === 2 ? 1 : 0) }, (_, i) => i < n)).map((scharf) => ({ f, scharf, ab: false, mark: false })));
    });
    s.topf = (s.art === 'schwein' ? SPAR : TOPF) * s.mal;
    s.players.forEach((p) => { p.beute = 0; p.lage = 'dran'; p.plus = 0; p.leben = s.art === 'blind' ? 1 : 0; });
    if (s.tour) {
      const T = s.tour; T.beute = 0; T.leben = s.art === 'blind' ? 1 : 0; T.ziel = TOUR.ziel[Math.min(s.nr, TOUR.ziel.length - 1)] * s.mal; s.topf = 0;
      // Wer anfängt, bekommt ein verbrauchtes Werkzeug zurück.
      if (s.nr) trost(s.players[(s.erster + s.nr) % s.players.length]);
    }
    s.amZug = (s.erster + s.nr) % s.players.length;
    s.muss = false; s.finale = false; s.schnitte = 0; s.serie = 0; s.phase = 'zug'; s.ausgang = null;
  }
  const wert = (s, f) => (s.farben[f].wert + s.gier) * s.mal;
  /** Ein verbrauchtes Werkzeug kommt zurück. */
  function trost(p) { for (const w of ['spicken', 'schubsen', 'doppelt']) if (!p[w]) { p[w] = 1; return w; } return null; }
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
    kneifen: (s) => s.phase === 'zug' && !s.muss && !s.doppelt && (s.tour ? s.tour.beute >= s.tour.ziel : s.art !== 'klette' || s.players[s.amZug].beute >= KLETTE),
    schubsen: (s) => s.phase === 'zug' && !s.muss && !s.finale && !s.doppelt && !s.tour && s.players[s.amZug].schubsen > 0,
    spicken: (s) => s.phase === 'zug' && s.players[s.amZug].spicken > 0 && s.kabel.some((k) => !k.ab && !k.mark),
    doppelt: (s) => s.phase === 'zug' && !s.doppelt && s.players[s.amZug].doppelt > 0,
  };

  function weiter(s) { s.amZug = naechster(s); s.muss = false; s.serie = 0; s.doppelt = false; }
  /** Tour: Bombe vorbei, entweder mit genug Beute oder mit einem Herz weniger. */
  function tourEnde(s, gut) {
    const T = s.tour; T.gut = gut; T.herzPlus = 0;
    if (gut) { T.geschafft++; T.kasse += T.beute - T.ziel; while (T.kasse >= TOUR.herzpreis && T.herzen < TOUR.herzen) { T.kasse -= TOUR.herzpreis; T.herzen++; T.herzPlus++; } } else T.herzen--;
    s.ausgang = { art: gut ? 'geschafft' : 'keiner', wer: [], teil: 0 }; s.phase = T.herzen > 0 ? 'bilanz' : 'ende';
  }
  function tourSchnitt(s, k, e) {
    const T = s.tour, p = s.players[e.wer];
    if (k.scharf) {
      e.verloren = T.beute; T.beute = 0;
      if (T.leben) { T.leben = 0; e.gerettet = true; } else { p.lage = 'bumm'; tourEnde(s, false); return e; }
    } else { e.plus = wert(s, k.f) * (s.doppelt ? 2 : 1); T.beute += e.plus; s.serie++; if (s.art === 'gier') s.gier++; }
    wackeln(s, e);
    if (!s.kabel.some((q) => !q.ab && !q.scharf)) { tourEnde(s, T.beute >= T.ziel); return e; }
    s.doppelt = false;
    if (!k.scharf && s.art === 'zwilling' && s.serie < 2) s.muss = true; else weiter(s);
    return e;
  }
  function wackeln(s, e) {
    if (s.art !== 'wackel' || s.schnitte % WACKEL) return;
    const frei = s.kabel.filter((q) => !q.ab && !q.scharf), l = frei.filter((q) => !q.mark);
    if (frei.length > 1 && l.length) { const q = l[z(l.length)]; q.scharf = true; e.wackel = q.f; }
  }
  /** Ist die Bombe erledigt? Dann abrechnen. Bleibt einer übrig, muss er für den Topf noch ein Kabel schneiden. */
  function fertig(s, geschafft = false) {
    const da = dabei(s), offen = s.kabel.some((k) => !k.ab && !k.scharf);
    if (da.length && offen && !geschafft) { if (da.length === 1) s.finale = true; return false; }
    const teil = da.length ? Math.ceil(s.topf / da.length) : 0;
    s.ausgang = { art: !da.length ? 'keiner' : geschafft ? 'letzter' : 'entschaerft', wer: da.map((p) => s.players.indexOf(p)), teil };
    da.forEach((p) => { p.plus = p.beute + teil; p.geld += p.plus; p.beute = 0; p.lage = 'held'; });
    // Wetten: Wer raus ist, hat getippt, wer den Topf holt (-1: keiner).
    s.wetten.forEach((w) => { w.ok = w.auf < 0 ? !da.length : s.ausgang.wer.includes(w.auf); if (w.ok) s.players[w.wer].geld += WETTE * s.mal; });
    s.offen = null; s.topf = 0; s.phase = s.nr + 1 >= s.bomben.length ? 'ende' : 'bilanz';
    return true;
  }
  function schneiden(s, i) {
    const k = s.kabel[i], wer = s.amZug, p = s.players[wer], e = { wer, i, scharf: k.scharf, wackel: null };
    const finale = s.finale;
    k.ab = true; s.schnitte++;
    if (s.tour) return tourSchnitt(s, k, e);
    if (k.scharf) {
      e.verloren = p.beute; s.topf += p.beute; p.beute = 0;
      if (p.leben) { p.leben = 0; e.gerettet = true; } else { p.lage = 'bumm'; e.trost = trost(p); if (dabei(s).length > 1) s.offen = wer; }
    } else { e.plus = wert(s, k.f) * (s.doppelt ? 2 : 1); p.beute += e.plus; s.serie++; if (s.art === 'gier') s.gier++; }
    wackeln(s, e);
    if (fertig(s, finale && !k.scharf)) return e;
    s.doppelt = false;
    if (!k.scharf && s.art === 'zwilling' && s.serie < 2) s.muss = true; else weiter(s);
    return e;
  }
  function kneifen(s) {
    if (s.tour) { const e = { wer: s.amZug, plus: s.tour.beute }; tourEnde(s, true); return e; }
    const p = s.players[s.amZug], e = { wer: s.amZug, plus: p.beute };
    p.plus = p.beute; p.geld += p.beute; p.beute = 0; p.lage = 'weg'; if (dabei(s).length > 1) s.offen = s.amZug;
    if (!fertig(s)) weiter(s);
    return e;
  }
  function spicken(s, i) { s.players[s.amZug].spicken--; s.kabel[i].mark = true; return { wer: s.amZug, i, scharf: s.kabel[i].scharf }; }
  function schubsen(s) { const wer = s.amZug; s.players[wer].schubsen--; weiter(s); s.muss = true; return { wer, wen: s.amZug }; }

  function doppelt(s) { s.players[s.amZug].doppelt--; s.doppelt = true; return { wer: s.amZug }; }
  /** Wer gerade rausgeflogen ist oder gekniffen hat, tippt, wer den Topf holt. */
  function wette(s, auf) { const w = { wer: s.offen, auf }; s.wetten.push(w); s.offen = null; return w; }

  const rang = (s) => s.players.map((p, i) => ({ i, geld: p.geld })).sort((a, b) => b.geld - a.geld);
  const sieger = (s) => { const r = rang(s); return r.filter((x) => x.geld === r[0].geld).map((x) => x.i); };

  const R = { FARBEN, BOMBEN, WACKEL, WETTE, KLETTE, FRIST, TOUR, neu, neueTour, naechsteBombe, wert, dabei, naechster, lage, gefahr, darf, schneiden, kneifen, spicken, schubsen, doppelt, wette, rang, sieger, misch };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
