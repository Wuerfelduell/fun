/* Die Tische von Querschläger als Daten. Einheiten: Bild 360 × 600, eine Kugel hat Radius 10.
   umriss    Eckpunkte der Bande (innen)          loecher   [x, y] der Löcher, mit wandern: mehrere Sätze, die sich abwechseln
   haufen    Mitte des Kugelhaufens beim Anstoß   weiss     Startplatz der weißen Kugel
   Extras    scheibe (dreht nach jedem Stoß), eis, sog (zieht zur Mitte), pilze (Prellpilze), tore (Wurmlöcher, paarweise), balken (dreht während des Stoßes),
              baender (schieben rollende Kugeln), inseln (Hindernisse als Eckpunkte), glaeser (zerspringen beim ersten Treffer) */
(function (root) {
  'use strict';
  const L = 26, R = 334, O = 26, U = 574, M = 300;
  const recht = [[L, O], [R, O], [R, U], [L, U]];
  const ecken = [[L + 3, O + 3], [R - 3, O + 3], [R - 3, U - 3], [L + 3, U - 3]];
  const sechs = [...ecken, [L - 2, M], [R + 2, M]];
  const oval = Array.from({ length: 56 }, (_, i) => { const a = i / 56 * 2 * Math.PI; return [180 + Math.cos(a) * 154, 300 + Math.sin(a) * 274]; });

  root.TISCHE = [
    { id: 'stamm', name: 'Stammtisch', text: 'Sechs Löcher, keine Faxen.', tuch: '#137a68', holz: '#8a4a2b', boden: ['#4a2a3f', '#53304a'],
      umriss: recht, loecher: sechs, haufen: [180, 175], weiss: [180, 450] },
    { id: 'teller', name: 'Drehteller', text: 'Nach jedem Stoß dreht sich die Scheibe samt Kugeln.', tuch: '#8c6fd6', holz: '#3f2a6b', boden: ['#e9a93a', '#f0b64d'],
      umriss: recht, loecher: sechs, haufen: [180, 300], weiss: [180, 500], scheibe: { x: 180, y: 300, r: 94, winkel: Math.PI * 0.4 } },
    { id: 'flipper', name: 'Flipperhalle', text: 'Die Pilze schießen jede Kugel zurück.', tuch: '#3a2a6e', holz: '#e0457b', boden: ['#1c1236', '#241844'],
      umriss: recht, loecher: sechs, haufen: [180, 128], weiss: [180, 520], pilze: [[98, 238], [262, 238], [180, 322], [98, 408], [262, 408]].map(([x, y]) => ({ x, y, r: 17 })) },
    { id: 'eis', name: 'Eisdiele', text: 'Auf dem Eis rutscht alles ewig weiter.', tuch: '#5fa9c9', holz: '#d9788f', boden: ['#f6e3d0', '#fbeedf'],
      umriss: recht, loecher: sechs, haufen: [180, 175], weiss: [180, 450], eis: { x: 58, y: 58, w: 244, h: 484 } },
    { id: 'wurm', name: 'Wurmloch-Bar', text: 'Rein in den Ring, raus beim gleichfarbigen.', tuch: '#2e4d8f', holz: '#1b2350', boden: ['#0f1433', '#161c42'],
      umriss: recht, loecher: sechs, haufen: [180, 190], weiss: [180, 480], tore: [[[74, 96], [286, 408], '#ff9a3d'], [[286, 96], [74, 408], '#6ff0d0']].map(([a, b, farbe]) => ({ a, b, farbe, r: 17 })) },
    { id: 'wander', name: 'Zum Wanderloch', text: 'Nach jedem Stoß ziehen die Löcher um. Die Ringe zeigen, wohin.', tuch: '#c56a4a', holz: '#5a2430', boden: ['#f3d9a8', '#f8e3ba'],
      umriss: recht, wandern: [ecken, [[L - 2, 190], [R + 2, 190], [L - 2, 410], [R + 2, 410], [180, 300]], [[180, O - 2], [180, U + 2], [94, 300], [266, 300]]], haufen: [180, 175], weiss: [180, 450] },
    { id: 'strudel', name: 'Strudelstube', text: 'Alles zieht zur Mitte, und dort ist ein Loch.', tuch: '#3f8f9c', holz: '#254a63', boden: ['#e7c6d8', '#efd3e2'],
      umriss: oval, oval: true, loecher: [[180, 300], [180, O - 1], [180, U + 1], [L - 1, 300], [R + 1, 300]], ring: [84, 112], weiss: [180, 500], sog: { x: 180, y: 300, nah: 38 } },
    { id: 'sanduhr', name: 'Sanduhr', text: 'Durch die Engstelle muss jeder.', tuch: '#a8863a', holz: '#4d3320', boden: ['#7fb3a6', '#8bbdb0'],
      umriss: [[L, O], [R, O], [R, 190], [242, M], [R, 410], [R, U], [L, U], [L, 410], [118, M], [L, 190]], loecher: [...ecken, [L, 194], [R, 194], [L, 406], [R, 406]], haufen: [180, 130], weiss: [180, 470] },
    { id: 'tuer', name: 'Drehtür', text: 'Der Balken dreht sich, solange Kugeln rollen.', tuch: '#a3476f', holz: '#5b1f3f', boden: ['#cfd8ea', '#dbe3f2'],
      umriss: recht, loecher: sechs, haufen: [180, 130], weiss: [105, 480], balken: { x: 180, y: 310, len: 74, r: 7, w: 1.7, a0: 0.5 } },
    { id: 'sushi', name: 'Sushi-Bar', text: 'Die Bänder schieben alles mit, was darüberrollt.', tuch: '#c23b4a', holz: '#2b2438', boden: ['#d9c39a', '#e3cfa8'],
      umriss: recht, loecher: sechs, haufen: [180, 175], weiss: [180, 450], baender: [{ x: 58, y: 62, w: 58, h: 476, ay: -44 }, { x: 244, y: 62, w: 58, h: 476, ay: 44 }] },
    { id: 'ring', name: 'Ringstraße', text: 'In der Mitte steht ein Park im Weg.', tuch: '#6b7690', holz: '#caa04a', boden: ['#b9c6b0', '#c5d1bc'],
      umriss: recht, loecher: sechs, haufen: [112, 130], weiss: [70, 480], inseln: [[[150, 225], [210, 225], [240, 260], [240, 340], [210, 375], [150, 375], [120, 340], [120, 260]]] },
    { id: 'glas', name: 'Letzte Runde', text: 'Die Gläser bremsen einmal, dann sind sie Scherben.', tuch: '#4f7a3f', holz: '#6b3418', boden: ['#2e2a3d', '#373248'],
      umriss: recht, loecher: sechs, haufen: [180, 150], weiss: [180, 500], glaeser: [[72, 262], [288, 262], [126, 290], [234, 290], [180, 312], [100, 360], [260, 360], [150, 400], [210, 400]] },
  ];
  if (typeof module !== 'undefined') module.exports = root.TISCHE;
})(typeof window !== 'undefined' ? window : globalThis);
