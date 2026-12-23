/* Zielformen beim Schmieden: Stützstellen [x, Dicke, Breite] in mm, gemessen von der Zange weg.
   roh: Dicke und Breite des Rohlings. Seine Länge ergibt sich aus dem Volumen der Zielform plus etwas Verlust.
   st: Stahl, für den die Form gedacht ist. energie: Wucht des Hammers, wenn es ein schwererer ist. stauch: Stelle, die beim Stauchen heiß sein muss. fokus: Bereich, der zählt. */
(() => {
  const FORMEN = {
    spitze: { n: 'Spitze', roh: [12, 12], st: 's235', ziel: [[0, 12, 12], [40, 12, 12], [120, 4, 4]] },
    hering: { n: 'Hering', roh: [12, 12], st: 's235', ziel: [[0, 12, 12], [60, 12, 12], [130, 3.5, 5]] },
    lasche: { n: 'Lasche', roh: [12, 12], st: 's235', ziel: [[0, 12, 12], [50, 11, 12], [62, 5, 22], [100, 5, 22]] },
    schuer: { n: 'Schürhaken', roh: [14, 14], st: 's235', energie: 800, ziel: [[0, 14, 14], [40, 13, 13], [140, 5, 6]] },
    knauf: { n: 'Zierknoten', roh: [14, 14], st: 's235', stauch: 70, fokus: [40, 100], ziel: [[0, 14, 14], [52, 14, 14], [64, 19, 19], [76, 19, 19], [88, 14, 14], [130, 14, 14]] },
    meissel: { n: 'Meißel', roh: [18, 18], st: 'c60', ziel: [[0, 18, 18], [60, 18, 18], [110, 4, 24]] },
    koerner: { n: 'Dorn', roh: [16, 16], st: 'c60', ziel: [[0, 16, 16], [45, 16, 16], [110, 6, 6]] },
    band: { n: 'Türband', roh: [8, 28], st: 's235', energie: 900, ziel: [[0, 6, 32], [60, 6, 32], [150, 4, 16], [170, 4, 8]] },
    messer: { n: 'Messer', roh: [5.5, 25], st: 'c75', energie: 800, ziel: [[0, 5, 11], [34, 5, 13], [42, 4.5, 29], [120, 3.5, 30], [165, 2.6, 10]] },
    beil: { n: 'Beil', roh: [22, 48], st: 'c60', energie: 2200, ziel: [[0, 22, 48], [36, 22, 48], [64, 13, 50], [100, 5, 66]] },
    feder: { n: 'Blattfeder', roh: [9, 38], st: 'c75', energie: 900, ziel: [[0, 8, 40], [50, 8, 40], [160, 4, 42]] },
    zange: { n: 'Zangenschenkel', roh: [14, 16], st: 'c45', energie: 800, ziel: [[0, 9, 20], [28, 9, 20], [34, 9, 22], [60, 9, 22], [68, 11, 11], [160, 7, 8]] },
    hufstab: { n: 'Hufstab', roh: [11, 21], st: 's235', energie: 900, ziel: [[0, 7, 22], [26, 10, 22], [134, 10, 22], [160, 7, 22]] },
    axtschneide: { n: 'Schneide', roh: [12, 40], st: 'c60', energie: 900, ziel: [[0, 12, 40], [30, 10, 42], [70, 3, 60]] },
    klinge: { n: 'Klinge', roh: [7, 24], st: 'c75', energie: 1300, ziel: [[0, 6, 24], [45, 6, 26], [115, 3, 23], [135, 3, 8]] },
    damast: { n: 'Damastklinge', roh: [7, 27], st: 'c75', energie: 1100, ziel: [[0, 5, 11], [34, 5, 13], [42, 5, 31], [130, 3.8, 32], [180, 2.8, 10]] },
  };
  if (typeof module !== 'undefined') module.exports = { FORMEN }; else window.FORMEN = FORMEN;
})();
