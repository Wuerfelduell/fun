/* Zylinder: wie viele das Auto hat, wie sie heißen und wo sie in den Bildern liegen.
   Reihenmotoren zählen von der Riemenseite weg. Bei V und Boxer liegen sich zwei Reihen gegenüber, und jeder Hersteller zählt anders:
   Chrysler springt von Reihe zu Reihe, Ford und Porsche nehmen erst die eine Reihe und dann die andere. Alles andere im Spiel fragt hier nach. */
(() => {
  /** Zwei Zylinderreihen, jede ab der Riemenseite: [oben im Bild, unten im Bild] */
  const ZWEI = { voyager: [[1, 3, 5], [2, 4, 6]], c300: [[2, 4, 6, 8], [1, 3, 5, 7]], mustang: [[1, 2, 3, 4], [5, 6, 7, 8]], p911: [[1, 2, 3], [4, 5, 6]] };
  /** Wo diese Reihen im Auto liegen */
  const LAGE = { voyager: ['hinten', 'vorn'], c300: ['rechts', 'links'], mustang: ['rechts', 'links'], p911: ['links', 'rechts'] };
  const WORT = ['keine', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'], MAX = 8;
  const bis = (n) => Array.from({ length: n }, (_, i) => i + 1);
  const reihen = (c) => ZWEI[c.id] || [bis(c.zyl)];
  /** So viele Teile dieser Sippe hat das Auto: Batteriemodule immer vier, alles am Motor so viele wie Zylinder */
  const anzahl = (sippe, c) => (/modul/.test(sippe) ? 4 : c.zyl);
  /** Die Reihe, in der dieser Zylinder liegt */
  const reihe = (c, n) => reihen(c).find((r) => r.includes(n)) || reihen(c)[0];
  /** Bank 1 ist überall die Reihe mit Zylinder 1 */
  const bank = (c, r) => (r.includes(1) ? 1 : 2), lage = (c, r) => (LAGE[c.id] ? LAGE[c.id][reihen(c).indexOf(r)] : '');
  /** Welcher Zylinderkopf im Bild liegt, wenn der Motor zwei hat: der über dem Zylinder, um den es bei diesem Auftrag geht */
  const kopfreihe = (c, j) => { const v = j && ZWEI[c.id] && Spiel.probleme(j).find((x) => /kopf\./.test(FEHLER[x.fehler].fix.flat().join(' '))); return reihe(c, (v || j || { n: 1 }).n); };
  /** Platz im Motorbild: Mitte x, Abstand p zum Nachbarn, s = -1 obere Reihe, 1 untere Reihe, 0 nur eine.
      kerze, spule und duese sind die Mitten von oben gezählt. Zwei Reihen sind gegeneinander versetzt, weil sich je zwei Pleuel einen Zapfen teilen. */
  function platz(c, n) {
    const R = reihen(c), r = Math.max(0, R.findIndex((l) => l.includes(n))), p = 208 / R[r].length, s = R.length < 2 ? 0 : r ? 1 : -1, x = 30 + p * (R[r].indexOf(n) + .5) - s * 6;
    return s ? { x, p, s, spule: 212 + s * 82, kerze: 212 + s * 82, duese: 212 + s * 33 } : { x, p, s, spule: 168, kerze: 166, duese: 277 };
  }
  /** Mitten der Bohrungen auf einem Zylinderkopf und die Stege dazwischen, wo die Schrauben sitzen */
  const mitten = (c) => { const m = reihen(c)[0].length, p = 300 / m; return { p, m, x: bis(m).map((i) => 30.5 + p * (i - .5)), steg: [32, ...bis(m - 1).map((i) => 30.5 + p * i), 328] }; };
  /** Kurbelwelle von unten: Mitte und Breite jedes Zapfens als [x, y, b]. Die Höhe zeigt, wie er gerade steht. */
  const paarweise = (c) => /voyager|c300|mustang/.test(c.id); // beim V sitzen zwei Pleuel auf einem Zapfen, beim Boxer hat jedes seinen eigenen
  function zapfen(c) {
    const w = paarweise(c) ? (c.zyl === 8 ? [0, 90, 270, 180] : [0, 120, 240]) : { 3: [0, 120, 240], 4: [0, 180, 180, 0], 5: [0, 144, 216, 288, 72], 6: c.id === 'p911' ? [0, 180, 120, 300, 240, 60] : [0, 120, 240, 240, 120, 0] }[c.zyl], p = 188 / w.length;
    return w.map((g, i) => [102 + p * (i + .5), Math.round(206 + 12 * Math.cos(g / 57.296)), paarweise(c) ? 40 : Math.min(26, p - 5)]);
  }
  const pleuel = (c) => (paarweise(c) ? zapfen(c).flatMap(([x, y]) => [-10.5, 10.5].map((d) => [x + d, y, 19])) : zapfen(c));
  window.Zylinder = { MAX, ZWEI, LAGE, bis, reihen, reihe, bank, lage, kopfreihe, anzahl, platz, mitten, pleuel, zapfen, wort: (n) => WORT[n] || String(n) };
})();
