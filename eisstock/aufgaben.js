/* Die zwölf Kunststücke. Spieler 0 (Rot) ist man selbst, 1 (Blau) sind die fremden Stöcke.
   set: [Spieler, Sorte, x, y], hand: Stöcke in dieser Reihenfolge, ice wie in physik.js.
   goal(w): geschafft? Geprüft wird, sobald alles liegt. Schaffbarkeit: test/aufgaben.js */
(function (root) {
  'use strict';
  const G = root.Eis || require('./physik.js');
  const mine = (w, max) => { const r = w.ranking()[0]; return !!r && r.s.p === 0 && r.d <= max; };
  const near = (w, max) => w.ranking().some(q => q.s.p === 0 && q.d <= max);
  const inHouse = s => s.state === 'on' && Math.hypot(s.x - G.HOUSE.x, s.y - G.HOUSE.y) < G.HOUSE.r + s.r;
  const foes = w => w.stocks.filter(s => s.p === 1), clean = w => !foes(w).some(inHouse), N = 'normal';
  const LIST = [
    { id: 'anlegen', name: 'Anlegen', text: 'Leg deinen Stock ganz nah zur Daube.', daube: [0, 46], set: [], hand: [N], goal: w => near(w, 1.2) },
    { id: 'raus', name: 'Raus mit dir', text: 'Schieß den blauen Stock aus dem Haus.', daube: [2.5, 49], set: [[1, N, 0, 45]], hand: [N], goal: clean },
    { id: 'doppel', name: 'Zwei auf einen Streich', text: 'Ein Dicker, zwei Blaue. Beide müssen aus dem Haus.', daube: [0, 50], set: [[1, N, -1.1, 45], [1, N, 1.1, 45.4]], hand: ['dick'], goal: clean },
    { id: 'schubs', name: 'Anschubsen', text: 'Dein Stock liegt zu kurz. Schieb ihn zur Daube.', daube: [0, 47], set: [[0, N, 0, 37]], hand: [N], goal: w => { const s = w.stocks[0]; return s.state === 'on' && Math.hypot(s.x - w.daube.x, s.y - w.daube.y) - s.r <= 1.5; } },
    { id: 'krapfen', name: 'Krapfenrunde', text: 'Hol beide Krapfen mit einem Schuss und bleib am Eis.', daube: [0, 48], set: [], hand: [N], ice: { treats: [{ x: -2.1, y: 25, r: 0.8 }, { x: -1.9, y: 43, r: 0.8 }] }, goal: w => w.treats.every(t => t.by === 0) && w.ranking().length > 0 },
    { id: 'baden', name: 'Badetag', text: 'Versenk den blauen Stock im Eisloch.', daube: [-3, 47], set: [[1, N, 0.6, 42]], hand: [N], ice: { holes: [{ x: 2, y: 47.5, r: 1.6 }] }, goal: w => foes(w).every(s => s.state !== 'on') },
    { id: 'scheuch', name: 'Scheuch sie heim', text: 'Blau liegt an der Daube. Scheuch sie aus dem Haus, dann liegst du in der Mitte vorn.', daube: [4.2, 47.5], set: [[1, 'pick', 5.4, 46], [0, N, 0, 43.5]], hand: [N], goal: w => mine(w, 3) },
    { id: 'wind', name: 'Gegenhalten', text: 'Der Wind bläst fest. Leg dich trotzdem zur Daube.', daube: [1, 46], set: [], hand: [N], ice: { wind: 0.95 }, goal: w => near(w, 1.5) },
    { id: 'finster', name: 'Aus dem Kopf', text: 'Merk dir, wo Blau liegt, und schieß ihn im Dunkeln aus dem Haus.', daube: [-1.5, 48], set: [[1, N, 2.6, 43]], hand: [N], dark: true, goal: clean },
    { id: 'drall', name: 'Ums Eck', text: 'Mit Drall an den Blauen vorbei zur Daube, ohne sie zu berühren.', daube: [0, 46.5], set: [[1, 'pick', -0.95, 35], [1, 'pick', 0.95, 35]], hand: [N], goal: w => near(w, 3) && !foes(w).some(s => s.hit) },
    { id: 'fassl', name: 'Über die Bande', text: 'Prall an einem Fassl ab und bleib trotzdem im Haus.', daube: [0, 49.5], set: [], hand: [N], ice: { posts: [{ x: 3.6, y: 43, r: 1.9 }, { x: -3.6, y: 47, r: 1.9 }] }, goal: w => w.stocks.some(s => s.fassl && inHouse(s)) },
    { id: 'meister', name: 'Meisterstück', text: 'Drei Stöcke, drei Blaue. Räum auf und lieg am Ende allein im Haus.', daube: [0, 46], set: [[1, N, 0, 43.6], [1, N, -2.4, 46.5], [1, N, 2.6, 47]], hand: ['dick', N, N], goal: w => clean(w) && w.ranking().some(q => q.s.p === 0 && inHouse(q.s)) },
  ];
  /** Stellt die Aufgabe aufs Eis. */
  function build(A) {
    const w = new G.World({ x: A.daube[0], y: A.daube[1] }, A.ice || {}); w.quiet = true;
    for (const [p, t, x, y] of A.set) { const s = w.shoot(p, t, 0, 0); Object.assign(s, { x, y, vx: 0, vy: 0, w: 0, a: x + y, shot: false, stuck: t === 'pick' }); }
    w.quiet = false; return w;
  }
  const api = { LIST, build };
  root.Aufgaben = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
