/* Die Stufen des Turniers. ich: Gemüse des Spielers (Radieschen), gegner: [Sitz, Zahl, Leben], stufe: der Bots.
   Geprüft mit test/turnier.js */
(function (root) {
  'use strict';
  const TURNIER = [
    { name: 'Aufwärmen', karte: 'beet', seed: 21, ich: 3, gegner: [[1, 2, 60]], stufe: 0 },
    { name: 'Brotzeit', karte: 'inseln', seed: 5, ich: 3, gegner: [[2, 3, 70]], stufe: 0 },
    { name: 'Löcherkäse', karte: 'hoehlen', seed: 8, ich: 3, gegner: [[3, 3, 80]], stufe: 1 },
    { name: 'Einzelstück', karte: 'hoehlen', seed: 34, ich: 3, gegner: [[2, 1, 260]], stufe: 1 },
    { name: 'Tortenschlacht', karte: 'tuerme', seed: 12, ich: 3, gegner: [[1, 3, 100]], stufe: 1 },
    { name: 'Zwei gegen dich', karte: 'inseln', seed: 41, ich: 4, gegner: [[1, 2, 80], [3, 2, 80]], stufe: 1 },
    { name: 'Rotkohlrouladen', karte: 'hoehlen', seed: 53, ich: 4, gegner: [[1, 4, 70]], stufe: 1 },
    { name: 'Scharfe Schoten', karte: 'tuerme', seed: 63, ich: 3, gegner: [[2, 3, 100]], stufe: 2 },
    { name: 'Ganzer Eintopf', karte: 'beet', seed: 77, ich: 4, gegner: [[1, 2, 100], [2, 2, 100], [3, 2, 100]], stufe: 1 },
    { name: 'Gurkenkönig', karte: 'tuerme', seed: 90, ich: 3, gegner: [[3, 2, 220]], stufe: 2 },
  ];
  if (typeof module !== 'undefined') module.exports = TURNIER; else root.TURNIER = TURNIER;
})(typeof window !== 'undefined' ? window : globalThis);
