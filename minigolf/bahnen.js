/* Die zwölf Bahnen. Unten (großes y) ist der Abschlag, das Feld misst 360 × 600.
   outlines  Bande, Eckpunkte [x, y, Eckenradius]       walls   Innenwände, offene Linienzüge
   blocks    massive Hindernisse {pts, look}            posts   runde Hindernisse {x, y, r, kind}, kick = schleudert weg
   movers    'pin' dreht sich, 'roll' pendelt           bumps   Hügel: oben flach bis r0, unten zu Ende bei r1
   zones     Boden: eis, mehl, suppe, band, scheibe, brett, rampe; später eingetragene liegen oben
   pipes     in → out mit Richtung dir (Bogenmaß, -π/2 ist oben); look: 'nudel' oder 'käse'
   Nach Änderungen: node minigolf/test/bahnen.js */
(function (root) {
  'use strict';
  const UP = -Math.PI / 2, LEFT = Math.PI, RIGHT = 0, DOWN = Math.PI / 2;
  const LANES = [
    {
      id: 'gruss', name: 'Gruß aus der Küche', hint: 'Einmal um die Ecke. Über Bande geht es mit einem Schlag.', par: 2,
      cloth: ['karo', '#ff8a7a', '#ffb3a3'], rim: '#fff1d6', mouth: '#e8336d',
      outlines: [[[45, 585, 22], [45, 45, 78], [325, 45, 24], [325, 205, 24], [175, 205, 16], [175, 585, 22]]],
      tee: [110, 540], hole: { x: 268, y: 130 },
      props: [['teller', 262, 420, 0, 1], ['gabel', 212, 425, 0, 1], ['messer', 318, 425, 0, 1]],
    },
    {
      id: 'nudelholz', name: 'Nudelholz', hint: 'Warte, bis die Lücke kommt.', par: 2,
      cloth: ['streifen', '#5b8def', '#7aa5f7'], rim: '#fff1d6', mouth: '#ff7a1f',
      outlines: [[[65, 585, 22], [65, 405, 26], [110, 345, 20], [110, 275, 20], [65, 215, 26], [65, 40, 60], [295, 40, 60], [295, 215, 26], [250, 275, 20], [250, 345, 20], [295, 405, 26], [295, 585, 22]]],
      movers: [{ kind: 'pin', x: 180, y: 310, len: 44, r: 11, w: 1.7, a0: 0 }],
      tee: [180, 545], hole: { x: 238, y: 112 },
      props: [['mehlfleck', 38, 300, 0, 1], ['mehlfleck', 330, 320, 1, 1.1]],
    },
    {
      id: 'knoedel', name: 'Knödelfeld', hint: 'Der große Knödel rollt. Im Mehl bleibt der Ball stecken.', par: 3,
      cloth: ['punkte', '#ffc23d', '#ffd97a'], rim: '#8c3b2a', mouth: '#7b4dff',
      outlines: [[[45, 585, 26], [45, 40, 60], [315, 40, 60], [315, 585, 26]]],
      zones: [{ type: 'mehl', x: 92, y: 345, r: 30 }, { type: 'mehl', x: 268, y: 345, r: 30 }, { type: 'mehl', x: 180, y: 262, r: 24 }],
      posts: [{ x: 118, y: 435, r: 21, kind: 'knödel' }, { x: 242, y: 435, r: 21, kind: 'knödel' }, { x: 180, y: 352, r: 21, kind: 'knödel' }, { x: 104, y: 262, r: 21, kind: 'knödel' }, { x: 256, y: 262, r: 21, kind: 'knödel' }],
      movers: [{ kind: 'roll', x: 180, y: 178, dx: 82, dy: 0, r: 24, period: 4.2 }],
      tee: [180, 545], hole: { x: 180, y: 104 },
      props: [['petersilie', 22, 180, 0, 1], ['petersilie', 340, 470, 2, 1.1]],
    },
    {
      id: 'pudding', name: 'Wackelpudding', hint: 'Der Pudding schleudert den Ball zurück.', par: 3,
      cloth: ['karo', '#7fd6c2', '#a5e8d8'], rim: '#fff1d6', mouth: '#ffb300',
      outlines: [[[40, 585, 26], [40, 40, 60], [320, 40, 60], [320, 470, 60], [225, 585, 60]]],
      posts: [{ x: 172, y: 440, r: 23, kind: 'pudding', kick: 330, hue: 0 }, { x: 98, y: 352, r: 23, kind: 'pudding', kick: 330, hue: 1 }, { x: 252, y: 345, r: 23, kind: 'pudding', kick: 330, hue: 2 }, { x: 172, y: 262, r: 23, kind: 'pudding', kick: 330, hue: 1 }, { x: 92, y: 168, r: 23, kind: 'pudding', kick: 330, hue: 2 }, { x: 218, y: 172, r: 20, kind: 'pudding', kick: 330, hue: 0 }],
      tee: [90, 540], hole: { x: 268, y: 106 },
      props: [['löffel', 315, 545, 0.7, 1]],
    },
    {
      id: 'fliessband', name: 'Fließband', hint: 'Oben zieht das Band mit, unten bremst es.', par: 3,
      cloth: ['streifen', '#33415c', '#3d4e6e'], rim: '#e8483f', mouth: '#ff8fb1',
      outlines: [[[30, 585, 26], [30, 40, 40], [330, 40, 40], [330, 585, 26]]],
      walls: [[[30, 410], [235, 410]], [[330, 225], [125, 225]]],
      zones: [{ type: 'band', x: 95, y: 235, w: 175, h: 78, vx: -170, vy: 0 }, { type: 'band', x: 95, y: 322, w: 175, h: 78, vx: 150, vy: 0 }, { type: 'band', x: 160, y: 45, w: 56, h: 175, vx: 0, vy: 110 }],
      tee: [78, 498], hole: { x: 276, y: 122 },
      props: [],
    },
    {
      id: 'suppe', name: 'Buchstaben\u00adsuppe', hint: 'Voller Schwung über den Toast oder vorsichtig über das Brett.', par: 2,
      cloth: ['punkte', '#6cc3e8', '#98d8f2'], rim: '#fff1d6', mouth: '#12a150',
      outlines: [[[45, 585, 26], [45, 40, 60], [315, 40, 60], [315, 585, 26]]],
      zones: [{ type: 'suppe', x: 45, y: 235, w: 270, h: 140 }, { type: 'brett', x: 256, y: 229, w: 38, h: 152 }, { type: 'rampe', x: 122, y: 375, w: 66, h: 44, dir: [0, -1] }],
      tee: [180, 540], hole: { x: 112, y: 112 },
      props: [['löffel', 20, 400, 0, 1]],
    },
    {
      id: 'makkaroni', name: 'Makkaroni', hint: 'Schau, welche Nudel wo herauskommt.', par: 3,
      cloth: ['karo', '#8f6bd9', '#a988ea'], rim: '#ffe9a8', mouth: '#e8336d',
      outlines: [[[40, 585, 26], [40, 385, 26], [320, 385, 26], [320, 585, 26]], [[40, 245, 26], [40, 35, 40], [320, 35, 40], [320, 245, 26]]],
      posts: [{ x: 180, y: 462, r: 20, kind: 'fleisch' }, { x: 92, y: 165, r: 15, kind: 'fleisch' }, { x: 215, y: 120, r: 17, kind: 'fleisch' }],
      zones: [{ type: 'mehl', x: 268, y: 168, r: 30 }],
      pipes: [{ in: [88, 405], out: [178, 226], dir: UP, look: 'nudel' }, { in: [180, 405], out: [265, 226], dir: UP, look: 'nudel' }, { in: [272, 405], out: [92, 226], dir: UP, look: 'nudel' }],
      tee: [180, 545], hole: { x: 92, y: 98 },
      props: [],
    },
    {
      id: 'eis', name: 'Eis am Stiel', hint: 'Auf Eis rollt der Ball ewig. Sanft antippen.', par: 2,
      cloth: ['streifen', '#ffa3c4', '#ffbdd5'], rim: '#6b3a22', mouth: '#2b6cff',
      outlines: [[[110, 585, 40], [35, 490, 50], [35, 130, 60], [115, 40, 50], [245, 40, 50], [325, 130, 60], [325, 490, 50], [250, 585, 40]]],
      blocks: [{ look: 'stieleis', pts: [[128, 420, 14], [128, 215, 52], [232, 215, 52], [232, 420, 14]] }],
      zones: [{ type: 'eis', x: 30, y: 35, w: 300, h: 555 }, { type: 'gras', x: 180, y: 540, r: 26 }, { type: 'gras', x: 180, y: 122, r: 44 }],
      tee: [180, 540], hole: { x: 180, y: 120 },
      props: [],
    },
    {
      id: 'schnecke', name: 'Zimtschnecke', hint: 'Die Schnecke dreht sich und nimmt den Ball mit.', par: 2,
      cloth: ['punkte', '#58b368', '#7fcb8b'], rim: '#fff1d6', mouth: '#ff4d3d',
      outlines: [[[125, 585, 22], [125, 462, 12], [40, 462, 100], [40, 165, 100], [205, 165, 12], [205, 38, 34], [320, 38, 34], [320, 462, 100], [235, 462, 12], [235, 585, 22]]],
      zones: [{ type: 'scheibe', x: 180, y: 315, r: 112, spin: -2 }],
      posts: [{ x: 180, y: 315, r: 19, kind: 'zucker' }],
      tee: [180, 545], hole: { x: 262, y: 92 },
      props: [['zimt', 85, 90, 0.5, 1], ['zimt', 60, 540, -0.6, 1]],
    },
    {
      id: 'spiegelei', name: 'Spiegelei', hint: 'Der Mund sitzt auf dem Dotter. Zu schwach, und der Ball rollt zurück.', par: 2,
      cloth: ['karo', '#f2643d', '#f98a66'], rim: '#33333f', mouth: '#8a3ffc',
      outlines: [[[108, 585, 22], [108, 480, 30], [30, 390, 60], [30, 40, 130], [330, 40, 130], [330, 390, 60], [252, 480, 30], [252, 585, 22]]],
      bumps: [{ x: 180, y: 215, r0: 34, r1: 118, h: 21 }],
      posts: [{ x: 180, y: 418, r: 17, kind: 'pfeffer' }],
      tee: [180, 545], hole: { x: 180, y: 215 },
      props: [['speck', 52, 520, 1.2, 1], ['speck', 312, 530, 1.8, 1]],
    },
    {
      id: 'kaese', name: 'Käseplatte', hint: 'Jedes Käseloch spuckt den Ball woanders aus.', par: 3,
      cloth: ['streifen', '#4aa3a1', '#63b8b5'], rim: '#e0662f', mouth: '#c2185b', floor: 'käse',
      outlines: [[[100, 585, 24], [30, 330, 50], [30, 40, 44], [330, 40, 44], [330, 330, 50], [260, 585, 24]]],
      walls: [[[112, 172], [248, 172]]],
      pipes: [{ in: [104, 345], out: [66, 100], dir: RIGHT, speed: 175, r: 14, look: 'käse' }, { in: [180, 318], out: [180, 470], dir: DOWN, speed: 150, r: 14, look: 'käse' }, { in: [256, 345], out: [66, 215], dir: RIGHT, speed: 210, r: 14, look: 'käse' }, { in: [284, 172], out: [276, 420], dir: LEFT, speed: 150, r: 14, look: 'käse' }],
      tee: [180, 545], hole: { x: 180, y: 108 },
      props: [['traube', 48, 520, 0, 1], ['traube', 318, 540, 1, 0.9]],
    },
    {
      id: 'schluckauf', name: 'Schluckauf', hint: 'Der Mund hüpft von Teller zu Teller.', par: 3,
      cloth: ['punkte', '#d94f8c', '#e878a8'], rim: '#fff1d6', mouth: '#00a5b8',
      outlines: [[[95, 585, 26], [95, 470, 26], [35, 400, 40], [35, 40, 70], [325, 40, 70], [325, 400, 40], [265, 470, 26], [265, 585, 26]]],
      posts: [{ x: 180, y: 402, r: 21, kind: 'pudding', kick: 330, hue: 0 }, { x: 122, y: 215, r: 15, kind: 'salz' }, { x: 238, y: 215, r: 15, kind: 'pfeffer' }],
      zones: [],
      tee: [180, 545], hole: { every: 4.5, spots: [[92, 118], [180, 290], [268, 118]] },
      props: [],
    },
  ];
  root.BAHNEN = LANES;
  if (typeof module !== 'undefined') module.exports = LANES;
})(typeof window !== 'undefined' ? window : globalThis);
