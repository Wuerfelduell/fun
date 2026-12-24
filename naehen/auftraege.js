/* Die Änderungsschneiderei: feste Aufträge für 1 bis 6 Leute gemeinsam. Neue immer hinten anhängen, die Sterne hängen an der Nummer.
   zuege: so viele Speisen kommen. geheftet: Nähte vom Lehrling, halten 4. kasten, hunger, fruehstueck: siehe regeln.js */
(function (wurzel) {
  const AUFTRAEGE = [
    { name: 'Vor dem Mittagsschlaf', kunde: 'hamster', zuege: 8, saat: 11 },
    { name: 'Der erste Ball', kunde: 'keiler', zuege: 12, saat: 12 },
    { name: 'Schnell noch ein Lied', kunde: 'diva', zuege: 12, saat: 13 },
    { name: 'Der Lehrling war schon da', kunde: 'admiral', zuege: 12, saat: 14, geheftet: 5 },
    { name: 'Zeltfest, erster Tag', kunde: 'foerster', zuege: 14, saat: 15 },
    { name: 'Acht Ärmel', kunde: 'krake', zuege: 14, saat: 16 },
    { name: 'Backen voll', kunde: 'hamster', zuege: 10, saat: 17, hunger: 0.4 },
    { name: 'Nur Heftfaden im Haus', kunde: 'diva', zuege: 14, saat: 18, kasten: { heft: 5, garn: 1 } },
    { name: 'Stapellauf mit Buffet', kunde: 'admiral', zuege: 16, saat: 19, hunger: 0.25 },
    { name: 'Der Baron hat gefrühstückt', kunde: 'keiler', zuege: 16, saat: 20, fruehstueck: 1 },
    { name: 'Oktavia lernt tanzen', kunde: 'krake', zuege: 18, saat: 21, geheftet: 6 },
    { name: 'Gummi-Gala', kunde: 'diva', zuege: 16, saat: 22, kasten: { gummi: 4, garn: 1 }, hunger: 0.2 },
    { name: 'Zeltfest, zweiter Tag', kunde: 'foerster', zuege: 18, saat: 23, hunger: 0.3 },
    { name: 'Siebenschläfer', kunde: 'hamster', zuege: 14, saat: 24, fruehstueck: 1 },
    { name: 'Der Admiral lädt nach', kunde: 'admiral', zuege: 18, saat: 25, geheftet: 8, hunger: 0.3 },
    { name: 'Premierenfieber', kunde: 'diva', zuege: 18, saat: 26, fruehstueck: 1 },
    { name: 'Tintenfischdiät', kunde: 'krake', zuege: 20, saat: 27, hunger: 0.35 },
    { name: 'Zwirn oder gar nicht', kunde: 'keiler', zuege: 18, saat: 28, kasten: { zwirn: 3, heft: 3 }, hunger: 0.4 },
    { name: 'Goldene Hochzeit', kunde: 'foerster', zuege: 20, saat: 29, kasten: { gold: 3, garn: 2, heft: 2 } },
    { name: 'Winterspeck', kunde: 'hamster', zuege: 16, saat: 30, hunger: 0.6 },
    { name: 'Flottenparade', kunde: 'admiral', zuege: 22, saat: 31, fruehstueck: 1, hunger: 0.25 },
    { name: 'Letzte Zugabe', kunde: 'diva', zuege: 22, saat: 32, hunger: 0.45, geheftet: 6 },
    { name: 'Zeltfest, letzter Tag', kunde: 'foerster', zuege: 24, saat: 33, hunger: 0.4, fruehstueck: 1 },
    { name: 'Das große Fressen', kunde: 'krake', zuege: 26, saat: 34, hunger: 0.5, fruehstueck: 1 },
  ];
  /* So viele Nähte müssen am Ende halten, für 1, 2 und 3 Sterne. Berechnet mit test/auftraege.js */
  const ZIELE = [[4,5,7],[8,11,12],[5,6,8],[5,6,7],[8,9,11],[7,8,10],[5,6,7],[3,4,5],[6,7,10],[6,7,9],[9,10,13],[9,10,12],[7,8,12],[4,5,7],[8,9,10],[6,7,10],[7,9,10],[9,11,13],[6,8,9],[6,7,8],[7,8,10],[9,10,12],[9,11,13],[8,9,11]];
  AUFTRAEGE.forEach((a, i) => { a.nr = i; a.ziel = ZIELE[i] || [1, 2, 3]; });
  /** Ein Auftrag für jeden Tag, überall derselbe */
  function desTages(tag, KUNDEN) {
    let h = 7; for (const z of tag) h = (h * 31 + z.charCodeAt(0)) >>> 0;
    const ids = Object.keys(KUNDEN).filter((k) => k !== 'hamster'), kunde = ids[h % ids.length], zuege = 14 + (h >> 4) % 4 * 2, n = KUNDEN[kunde].naehte.length;
    return { name: 'Auftrag des Tages', kunde, zuege, saat: h % 100000, hunger: ((h >> 8) % 4) / 10, geheftet: (h >> 12) % 5, nr: 'tag', tag, ziel: ZIEL_TAG.map((q) => Math.round(q * Math.min(n, zuege))) };
  }
  const ZIEL_TAG = [0.42, 0.55, 0.68];
  const A = { AUFTRAEGE, desTages };
  if (typeof module !== 'undefined') module.exports = A; else wurzel.Auftraege = A;
})(typeof window === 'undefined' ? globalThis : window);
