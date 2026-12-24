/* Aufträge zum Aufbauen. Neue nur hinten anhängen, die Sterne hängen an der Nummer.
   hoch: erlaubte Stockwerke je Feld · boden: Achsen, auf denen ein Fuß stehen darf (fehlt: alle)
   anker: erlaubte Dübelstellen [Achse, Lage] · leute: [wer, Feld, Lage] · wind: Stärke beim Prüfen
   gut: Kosten der besten gefundenen Lösung, berechnet mit test/auftraege.js */
const Auftraege = (() => {
  const St = typeof Statik !== 'undefined' ? Statik : require('./statik.js').Statik, R = typeof Regeln !== 'undefined' ? Regeln : require('./regeln.js').Regeln;
  const LISTE = [
    { name: 'Fenster putzen', hoch: [2, 2], anker: [[1, 1]], leute: [['maler', 0, 1]], wind: 0, gut: 11 },
    { name: 'Zwei Schilder', hoch: [2, 2, 2], anker: [], leute: [['maler', 0, 1], ['lehrling', 2, 1]], wind: 0.2, gut: 23 },
    { name: 'Erster Stock', hoch: [3, 3], anker: [[0, 1], [2, 1]], leute: [['maurer', 1, 2]], wind: 0.2, gut: 20 },
    { name: 'Breite Auslage', hoch: [2, 2, 2, 2], boden: [0, 1, 3, 4], anker: [[0, 1], [4, 1]], leute: [['lehrling', 1, 1], ['maler', 3, 1]], wind: 0.2, gut: 23 },
    { name: 'Dachrinne', hoch: [4, 4], anker: [[1, 1], [0, 2], [2, 3]], leute: [['maler', 0, 3]], wind: 0.3, gut: 25 },
    { name: 'Die Einfahrt', hoch: [3, 3, 3], boden: [0, 3], anker: [[0, 1], [3, 1]], leute: [['chefin', 1, 2]], wind: 0.2, gut: 21 },
    { name: 'Wanne im Zweiten', hoch: [3, 3, 3], anker: [[1, 1], [2, 2]], leute: [['wanne', 1, 2], ['maler', 0, 1]], wind: 0.3, gut: 23 },
    { name: 'Tuba am Balkon', hoch: [3, 3, 3], anker: [], leute: [['kapelle', 2, 2], ['chefin', 0, 1]], wind: 0.3, gut: 28 },
    { name: 'Marktstand davor', hoch: [4, 4, 4], boden: [0, 1, 3], anker: [[0, 2], [2, 2]], leute: [['maurer', 2, 2], ['maler', 0, 3]], wind: 0.3, gut: 40 },
    { name: 'Schmaler Turm', hoch: [6], anker: [[0, 2], [1, 4]], leute: [['maler', 0, 5]], wind: 0.35, gut: 42 },
    { name: 'Ziegel auf Vorrat', hoch: [3, 3, 3], anker: [[0, 1], [3, 1]], leute: [['ziegel', 0, 2], ['ziegel', 2, 2]], wind: 0.2, gut: 37 },
    { name: 'Kein Dübel erlaubt', hoch: [4, 4, 4], anker: [], leute: [['maler', 1, 3]], wind: 0.4, gut: 34 },
    { name: 'Über die Garage', hoch: [3, 3, 3, 3], boden: [0, 1, 4], anker: [[0, 1], [4, 2]], leute: [['maurer', 2, 2]], wind: 0.25, gut: 29 },
    { name: 'Stiegenhaus', hoch: [2, 3, 4, 5], anker: [[1, 1], [2, 2], [3, 3]], leute: [['lehrling', 0, 1], ['maler', 1, 2], ['chefin', 2, 3], ['maler', 3, 4]], wind: 0.25, gut: 57 },
    { name: 'Klavier für oben', hoch: [4, 4], anker: [[0, 2], [2, 2]], leute: [['klavier', 1, 3]], wind: 0.3, gut: 28 },
    { name: 'Erker', hoch: [4, 4, 4], boden: [1, 2], anker: [[0, 2], [3, 2], [1, 1]], leute: [['maler', 0, 2], ['maler', 2, 2]], wind: 0.2, gut: 29 },
    { name: 'Sturmwarnung', hoch: [4, 4, 4], anker: [[0, 1], [3, 1]], leute: [['maler', 0, 3], ['lehrling', 2, 3]], wind: 0.7, gut: 44 },
    { name: 'Einbeinig', hoch: [3, 3], boden: [1, 2], anker: [[1, 1], [2, 2]], leute: [['chefin', 0, 2], ['maurer', 1, 1]], wind: 0.2, gut: 23 },
    { name: 'Blasmusik am Dach', hoch: [4, 4, 4, 4], anker: [[1, 2], [3, 2]], leute: [['kapelle', 0, 3], ['kapelle', 2, 3], ['fass', 3, 2]], wind: 0.3, gut: 49 },
    { name: 'Denkmal im Weg', hoch: [4, 4, 4, 4], boden: [0, 4], anker: [[0, 1], [4, 1], [2, 3]], leute: [['maler', 1, 3], ['lehrling', 2, 3]], wind: 0.25, gut: 35 },
    { name: 'Glockenstube', hoch: [2, 6, 2], anker: [[1, 3], [2, 4]], leute: [['maurer', 1, 5], ['maler', 0, 1]], wind: 0.4, gut: 40 },
    { name: 'Klavier überm Tor', hoch: [4, 4, 4], boden: [0, 3], anker: [[1, 2], [2, 2]], leute: [['klavier', 1, 2], ['chefin', 0, 3]], wind: 0.3, gut: 44 },
    { name: 'Alle auf einmal', hoch: [5, 5, 5, 5], anker: [[0, 2], [4, 2], [2, 4]], leute: [['maurer', 0, 4], ['kapelle', 1, 2], ['wanne', 3, 3], ['maler', 2, 4]], wind: 0.35, gut: 64 },
    { name: 'Meisterstück', hoch: [5, 5, 5, 5], boden: [0, 2, 4], anker: [[0, 1], [4, 3]], leute: [['klavier', 1, 3], ['ziegel', 3, 2], ['chefin', 3, 4], ['maler', 0, 4]], wind: 0.45, gut: 84 },
  ];
  /** Alle Plätze, an die ein Teil darf */
  function plaetze(a) {
    const F = a.hoch.length, o = [], h = (x) => Math.max(a.hoch[x - 1] || 0, a.hoch[x] || 0);
    for (let x = 0; x <= F; x++) for (let e = 0; e < h(x); e++) { if (e === 0 && a.boden && !a.boden.includes(x)) continue; if (e < h(x) - 1) o.push({ t: 'S', x, e }); if (e > 0) o.push({ t: 'S', x, e, kurz: true }); }
    a.hoch.forEach((n, x) => { for (let e = 1; e < n; e++) o.push({ t: 'B', x, e }, { t: 'G', x, e }); for (let e = 0; e < n - 1; e++) o.push({ t: 'D', x, e, d: 1 }, { t: 'D', x, e, d: -1 }); });
    for (const [x, e] of a.anker) o.push({ t: 'A', x, e });
    return o;
  }
  /** Zwei Teile mit demselben Platz schließen einander aus. */
  const platz = (p) => p.t + p.x + ',' + p.e;
  const kosten = (teile) => teile.reduce((s, p) => s + R.wert(p), 0);
  const last = (a, i) => ({ id: i, wer: a.leute[i][0], x: a.leute[i][1], e: a.leute[i][2], kn: R.LEUTE[a.leute[i][0]].kn });
  /** Was fehlt vor der Abnahme? Liste von [Art, Feld, Lage] */
  const fehlt = (a, teile) => a.leute.flatMap(([, x, e]) => ['B', 'G'].filter((t) => !teile.some((p) => p.t === t && p.x === x && p.e === e)).map((t) => [t, x, e]));
  /** Abnahme: erst steigen alle der Reihe nach hinauf, dann kommt der Wind von links und rechts. Bricht beim ersten Einsturz ab. */
  function abnahme(a, teile) {
    const schritte = [], lasten = []; let gut = !fehlt(a, teile).length;
    const mach = (art, w, l) => { const r = St.setze(teile, l, w); schritte.push({ ...art, r }); return !r.fall.length; };
    gut = mach({ art: 'leer' }, 0, []) && gut;
    for (let i = 0; gut && i < a.leute.length; i++) { lasten.push(last(a, i)); gut = mach({ art: 'steigt', i }, 0, lasten.slice()); }
    for (const w of a.wind ? [-1, 1] : []) if (gut) gut = mach({ art: 'wind', r: w }, a.wind * w, lasten);
    return { gut, schritte };
  }
  const grenze = (a, s) => Math.round(a.gut * (s === 3 ? 1.12 : 1.4)) + 1;
  const sterne = (a, k) => (k <= grenze(a, 3) ? 3 : k <= grenze(a, 2) ? 2 : 1);
  return { LISTE, plaetze, platz, kosten, last, fehlt, abnahme, grenze, sterne };
})();
if (typeof module !== 'undefined') module.exports = { Auftraege };
