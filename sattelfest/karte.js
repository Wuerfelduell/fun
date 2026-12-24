/* Städte, Straßen und die Wegsuche. */
(() => {
  // aus: wie viel Fracht dort losgeht. Unter 0,8 ist es eine tote Ecke: hin gut bezahlt, zurück schwer.
  const STAEDTE = {
    HAM: { name: 'Hamburg', land: 'DE', nord: 53.55, ost: 9.99, aus: 2.0, seite: 'o' },
    HAN: { name: 'Hannover', land: 'DE', nord: 52.37, ost: 9.73, aus: 1.1, seite: 'l' },
    BER: { name: 'Berlin', land: 'DE', nord: 52.52, ost: 13.4, aus: 0.5, seite: 'o' },
    LEJ: { name: 'Leipzig', land: 'DE', nord: 51.34, ost: 12.37, aus: 1.2, seite: 'l' },
    DRE: { name: 'Dresden', land: 'DE', nord: 51.05, ost: 13.74, aus: 0.8, seite: 'r' },
    FRA: { name: 'Frankfurt', land: 'DE', nord: 50.11, ost: 8.68, aus: 1.3, seite: 'o' },
    STR: { name: 'Stuttgart', land: 'DE', nord: 48.78, ost: 9.18, aus: 1.4, seite: 'u' },
    NUE: { name: 'Nürnberg', land: 'DE', nord: 49.45, ost: 11.08, aus: 1.2, seite: 'o' },
    MUC: { name: 'München', land: 'DE', nord: 48.14, ost: 11.58, aus: 1.1, seite: 'o' },
    LNZ: { name: 'Linz', land: 'AT', nord: 48.31, ost: 14.29, aus: 1.7, seite: 'o' },
    SBG: { name: 'Salzburg', land: 'AT', nord: 47.8, ost: 13.04, aus: 0.8, seite: 'o' },
    INN: { name: 'Innsbruck', land: 'AT', nord: 47.27, ost: 11.39, aus: 0.45, seite: 'u' },
    WIE: { name: 'Wien', land: 'AT', nord: 48.21, ost: 16.37, aus: 0.9, seite: 'o' },
    GRZ: { name: 'Graz', land: 'AT', nord: 47.07, ost: 15.44, aus: 1.1, seite: 'r' },
    VIL: { name: 'Villach', land: 'AT', nord: 46.61, ost: 13.85, aus: 0.5, seite: 'l' },
    PRG: { name: 'Prag', land: 'CZ', nord: 50.08, ost: 14.44, aus: 1.0, seite: 'l' },
    BRQ: { name: 'Brünn', land: 'CZ', nord: 49.2, ost: 16.61, aus: 1.0, seite: 'o' },
    WRO: { name: 'Breslau', land: 'PL', nord: 51.11, ost: 17.03, aus: 1.0, seite: 'r' },
    POZ: { name: 'Posen', land: 'PL', nord: 52.41, ost: 16.93, aus: 0.9, seite: 'o' },
    KTW: { name: 'Kattowitz', land: 'PL', nord: 50.26, ost: 19.02, aus: 1.4, seite: 'o' },
    BTS: { name: 'Pressburg', land: 'SK', nord: 48.15, ost: 17.11, aus: 1.2, seite: 'r' },
    BUD: { name: 'Budapest', land: 'HU', nord: 47.5, ost: 19.04, aus: 0.8, seite: 'o' },
    LJU: { name: 'Laibach', land: 'SI', nord: 46.05, ost: 14.51, aus: 0.6, seite: 'o' },
    TRS: { name: 'Triest', land: 'IT', nord: 45.65, ost: 13.78, aus: 1.6, seite: 'u' },
    ZAG: { name: 'Zagreb', land: 'HR', nord: 45.81, ost: 15.98, aus: 0.6, seite: 'u' },
    VRN: { name: 'Verona', land: 'IT', nord: 45.44, ost: 10.99, aus: 1.5, seite: 'o' },
    MIL: { name: 'Mailand', land: 'IT', nord: 45.46, ost: 9.19, aus: 1.3, seite: 'o' },
    BLQ: { name: 'Bologna', land: 'IT', nord: 44.49, ost: 11.34, aus: 1.1, seite: 'l' },
    ZRH: { name: 'Zürich', land: 'CH', nord: 47.37, ost: 8.54, aus: 0.4, seite: 'o' },
  };
  // Maut für den 40-Tonner in Euro je Kilometer, gerundet.
  const MAUT = { DE: 0.35, AT: 0.52, CZ: 0.22, IT: 0.19, SI: 0.45, HU: 0.3, PL: 0.12, SK: 0.22, HR: 0.25, CH: 0.95 };
  // von, nach, km, Schnitt km/h, Straße, Zwischenpunkte [Nord, Ost], Sondermaut, Kilometer im Land des ersten Orts
  const S = [
    ['HAM', 'HAN', 150, 74, 'A7', []], ['HAM', 'BER', 290, 75, 'A24', [[53.35, 11.6]]], ['HAN', 'BER', 285, 75, 'A2', [[52.2, 11.6]]],
    ['HAN', 'LEJ', 265, 73, 'A2', [[52.15, 11.6]]], ['HAN', 'FRA', 350, 71, 'A7', [[51.3, 9.5]]], ['BER', 'LEJ', 190, 75, 'A9', [[51.9, 12.5]]],
    ['BER', 'DRE', 195, 75, 'A13', [[51.7, 13.9]]], ['BER', 'POZ', 275, 75, 'A12', [[52.35, 14.6]], 0, 95], ['LEJ', 'DRE', 115, 74, 'A14', []],
    ['LEJ', 'NUE', 280, 72, 'A9', [[50.4, 11.8]]], ['LEJ', 'FRA', 390, 71, 'A4', [[50.95, 10.7]]], ['DRE', 'PRG', 150, 70, 'A17', [[50.65, 14.0]], 0, 50],
    ['DRE', 'WRO', 270, 75, 'A4', [[51.2, 15.2]], 0, 105], ['FRA', 'NUE', 225, 71, 'A3', [[49.8, 9.9]]], ['FRA', 'STR', 205, 71, 'A5', [[49.4, 8.65]]],
    ['STR', 'MUC', 230, 71, 'A8', [[48.4, 10.0]]], ['STR', 'NUE', 210, 71, 'A6', [[49.2, 9.9]]], ['STR', 'ZRH', 220, 68, 'A81', [[47.9, 8.65]], 0, 160],
    ['NUE', 'MUC', 170, 74, 'A9', [[48.8, 11.45]]], ['NUE', 'LNZ', 320, 73, 'A3', [[49.0, 12.1], [48.57, 13.43]], 0, 235], ['NUE', 'PRG', 300, 72, 'A6', [[49.7, 12.6]], 0, 130],
    ['MUC', 'SBG', 145, 71, 'A8', [[47.85, 12.2]], 0, 138], ['MUC', 'INN', 160, 70, 'A93', [[47.82, 12.1], [47.5, 12.05]], 0, 95], ['MUC', 'ZRH', 310, 69, 'A96', [[47.55, 9.7]], 0, 185],
    ['LNZ', 'SBG', 135, 74, 'A1', [[47.95, 13.7]]], ['LNZ', 'WIE', 185, 75, 'A1', [[48.15, 15.2]]], ['LNZ', 'PRG', 245, 60, 'S10', [[48.97, 14.47]], 0, 60],
    ['LNZ', 'GRZ', 220, 71, 'A9', [[47.55, 14.4]], 26], ['SBG', 'VIL', 185, 68, 'A10', [[47.3, 13.35]], 24], ['SBG', 'INN', 185, 70, 'A8', [[47.82, 12.15], [47.5, 12.05]], 0, 75],
    ['INN', 'VRN', 275, 66, 'A13', [[46.95, 11.5], [46.1, 11.1]], 90, 35], ['INN', 'ZRH', 285, 65, 'S16', [[47.15, 10.2], [47.3, 9.6]], 38, 165], ['VIL', 'GRZ', 175, 71, 'A2', [[46.75, 14.8]]],
    ['VIL', 'LJU', 100, 68, 'A11', [], 45, 25], ['VIL', 'TRS', 165, 71, 'A23', [[46.5, 13.3], [46.0, 13.2]], 0, 28], ['VIL', 'VRN', 340, 72, 'A4', [[46.5, 13.2], [45.9, 13.0], [45.5, 12.1]], 0, 28],
    ['WIE', 'GRZ', 195, 71, 'A2', [[47.35, 16.0]]], ['WIE', 'BRQ', 135, 68, 'A5', [], 0, 70], ['WIE', 'BTS', 80, 72, 'A6', [], 0, 65],
    ['WIE', 'BUD', 245, 75, 'M1', [[47.72, 17.5]], 0, 70], ['GRZ', 'ZAG', 185, 72, 'A9', [[46.4, 15.8]], 0, 48], ['GRZ', 'LJU', 190, 72, 'A1', [[46.5, 15.55], [46.25, 15.1]], 0, 48],
    ['BTS', 'BRQ', 130, 74, 'D2', [], 0, 70], ['BTS', 'BUD', 200, 75, 'M1', [[47.75, 18.0]], 0, 20], ['BRQ', 'PRG', 205, 69, 'D1', [[49.5, 15.5]]],
    ['BRQ', 'KTW', 240, 73, 'D1', [[49.75, 18.1]], 0, 165], ['KTW', 'WRO', 195, 75, 'A4', []], ['WRO', 'POZ', 180, 74, 'S5', []],
    ['KTW', 'BUD', 395, 63, 'E77', [[49.1, 19.3]], 0, 70], ['LJU', 'TRS', 95, 71, 'A1', [], 0, 75], ['LJU', 'ZAG', 140, 73, 'A2', [], 0, 105],
    ['ZAG', 'BUD', 345, 74, 'M7', [[46.4, 16.9]], 0, 100], ['TRS', 'VRN', 250, 73, 'A4', [[45.7, 13.0], [45.5, 12.1]]], ['VRN', 'MIL', 160, 72, 'A4', []],
    ['VRN', 'BLQ', 145, 73, 'A22', [[44.75, 10.95]]], ['MIL', 'BLQ', 215, 74, 'A1', [[44.85, 10.2]]], ['MIL', 'ZRH', 280, 62, 'A2', [[46.2, 8.95], [46.9, 8.6]], 0, 55],
  ];
  const STRASSEN = [], AN = {};
  for (const id in STAEDTE) AN[id] = [];
  S.forEach(([a, b, km, v, name, ueber, sonder = 0, imErsten]) => {
    const la = STAEDTE[a].land, lb = STAEDTE[b].land, ka = imErsten === undefined ? (la === lb ? km : km / 2) : imErsten;
    const e = { i: STRASSEN.length, a, b, km, v, name, ueber, maut: { [la]: ka }, sonder, berg: v < 69 };
    if (la !== lb) e.maut[lb] = (e.maut[lb] || 0) + km - ka;
    e.euro = Object.entries(e.maut).reduce((x, [l, k]) => x + MAUT[l] * k, 0) + sonder;
    STRASSEN.push(e); AN[a].push(e); AN[b].push(e);
  });
  // Tauern: Salzburg nach Innsbruck läuft über das deutsche Eck
  const SBGINN = STRASSEN.find((e) => e.a === 'SBG' && e.b === 'INN'); SBGINN.maut = { DE: 75, AT: 110 }; SBGINN.euro = 75 * MAUT.DE + 110 * MAUT.AT;

  /* Kürzeste Wege nach Fahrzeit, einmal für alle Paare. */
  const WEG = {};
  for (const von in STAEDTE) {
    const zeit = { [von]: 0 }, km = { [von]: 0 }, vor = {}, offen = new Set(Object.keys(STAEDTE));
    while (offen.size) {
      let u = null; for (const x of offen) if (x in zeit && (u === null || zeit[x] < zeit[u])) u = x;
      offen.delete(u);
      for (const e of AN[u]) { const w = e.a === u ? e.b : e.a, z = zeit[u] + e.km / e.v; if (!(w in zeit) || z < zeit[w]) { zeit[w] = z; km[w] = km[u] + e.km; vor[w] = e; } }
    }
    WEG[von] = { zeit, km, vor };
  }
  const km = (a, b) => WEG[a].km[b], stunden = (a, b) => WEG[a].zeit[b];
  /** Alle Abschnitte von a nach b: [{ e, von, nach }] */
  function abschnitte(a, b) { const l = []; let x = b; while (x !== a) { const e = WEG[a].vor[x], y = e.a === x ? e.b : e.a; l.unshift({ e, von: y, nach: x }); x = y; } return l; }
  /* Standort: { ort } in einer Stadt oder { e, von, nach, km } unterwegs (km ab „von"). */
  function weiter(pos, ziel) {
    if (pos.ort) return pos.ort === ziel ? null : { ...abschnitte(pos.ort, ziel)[0], ab: 0 };
    const e = STRASSEN[pos.e], vor = (e.km - pos.km) / e.v + stunden(pos.nach, ziel), zur = pos.km / e.v + stunden(pos.von, ziel);
    return vor <= zur ? { e, von: pos.von, nach: pos.nach, ab: pos.km } : { e, von: pos.nach, nach: pos.von, ab: e.km - pos.km };
  }
  const rest = (pos, ziel, was) => { // Kilometer oder Stunden bis zum Ziel
    const T = was === 'km' ? km : stunden; if (pos.ort) return T(pos.ort, ziel);
    const w = weiter(pos, ziel); return (w.e.km - w.ab) / (was === 'km' ? 1 : w.e.v) + T(w.nach, ziel);
  };
  const ortName = (pos) => pos.ort ? STAEDTE[pos.ort].name : `${STRASSEN[pos.e].name} bei km ${Math.round(pos.km)}`;

  const Karte = { STAEDTE, STRASSEN, MAUT, AN, km, stunden, abschnitte, weiter, rest, ortName };
  if (typeof module !== 'undefined') module.exports = Karte; else window.Karte = Karte;
})();
