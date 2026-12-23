// Erzeugt ../map.js aus den Kartenbeschreibungen unten.  Aufruf: node risiko/tools/karte.js
// Jede Karte teilt ein Raster ihren Feldern zu. Die Grenzen werden als gemeinsame
// Linien verfolgt und geglättet, damit Nachbarfelder lückenlos aneinander liegen.
// Reihenfolge der Karten und Felder nie ändern: Spielstände merken sich nur Nummern.
const fs = require('fs'), path = require('path');

const W = 100, H = 130, S = 5;           // Kartengröße in Einheiten, Rasterpunkte je Einheit
const GAP = 5.2;                         // Mindestbreite des Wassers zwischen zwei Inseln

// fest: nie quer legen. rand: zusätzlicher Platz links und rechts. rau: wie krumm die Linien sind. loch: Loch in der Mitte.
// islands: Gebiete mit Bonus. badge: Platz des Schilds, quer: abweichender Platz im Querformat.
//          farbe: für das kleine Vorschaubild, zeichen: Bild auf dem Schild, muster: Muster auf den Feldern (siehe figuren.js)
// seeds:   Name, Gebiet, x, y, Radius (Radius nur bei Inseln)
// routes:  Seewege. land(x, y, x0, y0): Gebietsnummer oder -1 (x0, y0 ohne Zittern, für glatte Ränder), ohne land gelten die Kreise der seeds.
const KARTEN = [
{
  id: 'inseln', name: 'Inseln',
  islands: [
    { id: 'kaese',   farbe: '#ffcf3d', name: 'Käseinsel',   bonus: 3, badge: [51, 6.5] },
    { id: 'nudel',   farbe: '#ffe0a0', name: 'Nudelinsel',  bonus: 3, badge: [94, 42.5], quer: [35, 98.5] },
    { id: 'gemuese', farbe: '#ff8a2a', name: 'Gemüseinsel', bonus: 5, badge: [7, 45] },
    { id: 'pommes',  farbe: '#f0453a', name: 'Pommesriff',  bonus: 2, badge: [65.5, 87] },
    { id: 'zucker',  farbe: '#ff8fb8', name: 'Zuckerinsel', bonus: 3, badge: [50, 125] },
    { id: 'brot',    farbe: '#c9772e', name: 'Brotinsel',   bonus: 2, badge: [92, 122] },
  ],
  seeds: [
    ['Gouda', 0, 14, 12, 11], ['Brie', 0, 34, 15, 11.5], ['Edamer', 0, 16, 31, 11.5], ['Parmesan', 0, 36.5, 32, 10],
    ['Penne', 1, 67, 15, 11.5], ['Farfalle', 1, 88, 12.5, 10.5], ['Spätzle', 1, 63, 33, 10.5], ['Ravioli', 1, 83, 29.5, 11.5],
    ['Gurke', 2, 15, 58, 11.5], ['Tomate', 2, 32, 53, 11], ['Paprika', 2, 52, 57, 11.5], ['Zwiebel', 2, 13, 76, 10.5], ['Kürbis', 2, 33, 73, 11.5], ['Brokkoli', 2, 53, 76, 10.5],
    ['Pommes', 3, 81, 52, 11], ['Ketchup', 3, 84, 67, 10.5], ['Mayo', 3, 81, 82, 10.5],
    ['Krapfen', 4, 17, 102, 12], ['Waffel', 4, 38, 98, 10.5], ['Strudel', 4, 14.5, 119, 10.5], ['Lebkuchen', 4, 35, 115, 11.5],
    ['Breze', 5, 64, 102, 11.5], ['Semmel', 5, 85, 105, 11.5], ['Toast', 5, 70, 118, 11.5],
  ],
  routes: [
    ['Brie', 'Penne'], ['Parmesan', 'Tomate'], ['Spätzle', 'Paprika'], ['Ravioli', 'Pommes'],
    ['Paprika', 'Pommes'], ['Brokkoli', 'Mayo'], ['Kürbis', 'Waffel'], ['Zwiebel', 'Krapfen'],
    ['Mayo', 'Semmel'], ['Brokkoli', 'Breze'], ['Lebkuchen', 'Toast'], ['Edamer', 'Gurke'],
  ],
},
{
  // Ein Burger, Schicht für Schicht. Fronten verlaufen quer über die ganze Breite.
  id: 'burger', name: 'Burger', fest: true, rand: 9, rau: .55,
  islands: [
    { id: 'deckel', farbe: '#e6a04a', name: 'Oberbrötchen', bonus: 2, zeichen: 17, muster: 5, badge: [92, 10] },
    { id: 'salat',  farbe: '#5cc24e', name: 'Salat',        bonus: 4, zeichen: 6, muster: 2, badge: [-2.5, 34] },
    { id: 'kaese',  farbe: '#ffcf3d', name: 'Käse',         bonus: 4, zeichen: 0, muster: 0, badge: [102.5, 59] },
    { id: 'patty',  farbe: '#7e4322', name: 'Patty',        bonus: 4, zeichen: 7, muster: 6, badge: [-2.5, 75] },
    { id: 'sosse',  farbe: '#f0453a', name: 'Soßen',        bonus: 4, zeichen: 8, muster: 1, badge: [102.5, 94] },
    { id: 'boden',  farbe: '#e6a04a', name: 'Unterbrötchen', bonus: 2, zeichen: 17, muster: 5, badge: [4, 115] },
  ],
  seeds: [
    ['Kruste', 0, 22, 27], ['Sesam', 0, 50, 12], ['Krume', 0, 50, 29], ['Mohn', 0, 78, 27],
    ['Rucola', 1, 15, 43], ['Eisberg', 1, 38, 43], ['Endivie', 1, 62, 43], ['Kresse', 1, 85, 43],
    ['Cheddar', 2, 17, 58], ['Raclette', 2, 46, 58], ['Tilsiter', 2, 68, 58], ['Emmentaler', 2, 86, 58],
    ['Blutig', 3, 18, 75], ['Medium', 3, 40, 75], ['Durch', 3, 61, 75], ['Verkohlt', 3, 82, 75],
    ['Senf', 4, 20, 93], ['Ketchup', 4, 48, 93], ['Mayo', 4, 69, 93], ['Chili', 4, 87, 93],
    ['Brösel', 5, 20, 110], ['Butterseite', 5, 41, 110], ['Boden', 5, 61, 111], ['Rinde', 5, 80, 110],
  ],
  routes: [],
  // Trennlinien je Schicht, versetzt wie Ziegel, damit nie vier Felder in einem Punkt zusammenstoßen
  nah(x, y, s) {
    const T = [null, [26, 49, 72], [35, 58, 79], [27, 48, 69], [37, 60, 79], [28, 50, 71]][s[1]];
    if (!T) return Math.hypot(x - s[2], y - s[3]);
    const f = v => T.filter(t => v > t).length; return f(x) === f(s[2]) ? 0 : 1;
  },
  land(x, y) {
    const w = (a, f, p) => a * Math.sin(x * f + p), K = [35 + w(1.4, .21, 0), 50.5 + w(1.6, .3, 1), 66 + w(1, .17, 2), 84.5 + w(1, .2, 4), 101 + w(1.5, .27, 0)];
    let k = 0; while (k < 5 && y > K[k]) k++;
    if (y < 4 || y > 122) return -1;
    const halb = [y < 36 ? 42 * Math.sqrt(Math.max(0, 1 - ((37 - y) / 33) ** 2)) : 42, 46.5, 43, 41, 45, y > 112 ? 40 - (y - 112) ** 2 * .13 : 40][k];
    return Math.abs(x - 50) < halb ? k : -1;
  },
},
{
  // Pizza: fünf Stücke rund um einen umkämpften Käsesee.
  id: 'pizza', name: 'Pizza', rau: .6,
  islands: [
    { id: 'mitte',  farbe: '#ffcf3d', name: 'Käsesee',        bonus: 4, zeichen: 0, muster: 0, badge: [92, 7] },
    { id: 'salami', farbe: '#d9473c', name: 'Salamistück',    bonus: 3, zeichen: 9, muster: 0, badge: [8, 7] },
    { id: 'hawaii', farbe: '#ffc52e', name: 'Hawaiistück',    bonus: 3, zeichen: 10, muster: 3, badge: [94, 26] },
    { id: 'meer',   farbe: '#7cc4f2', name: 'Meeresstück',    bonus: 3, zeichen: 11, muster: 1, badge: [92, 122] },
    { id: 'pilz',   farbe: '#c98a5a', name: 'Pilzstück',      bonus: 3, zeichen: 12, muster: 6, badge: [8, 122] },
    { id: 'garten', farbe: '#5cc24e', name: 'Gartenstück',    bonus: 3, zeichen: 6, muster: 2, badge: [6, 26] },
  ],
  seeds: [], polar: true, routes: [],
},
{
  // Donut: klein und schnell, mit einer Abkürzung durchs Loch.
  id: 'donut', name: 'Donut', rau: .6, loch: true,
  islands: [
    { id: 'schoko',  farbe: '#7a4423', name: 'Schokoguss',   bonus: 2, zeichen: 13, muster: 4, badge: [9, 12] },
    { id: 'beere',   farbe: '#f2718a', name: 'Beerenguss',   bonus: 2, zeichen: 14, muster: 4, badge: [91, 12] },
    { id: 'vanille', farbe: '#fff0b8', name: 'Vanilleguss',  bonus: 2, zeichen: 15, muster: 4, badge: [91, 118] },
    { id: 'nuss',    farbe: '#c07a3a', name: 'Nussguss',     bonus: 2, zeichen: 16, muster: 4, badge: [9, 118] },
  ],
  seeds: [], polar: true, routes: [],
},
{
  // Jausenbrett: 30 Felder in 7 Gebieten, für viele Spieler. 30 geht zu fünft und zu sechst glatt auf.
  id: 'jause', name: 'Jause', fest: true, rand: 9, rau: .8,
  islands: [
    { id: 'gebaeck', farbe: '#e6a04a', name: 'Gebäck',     bonus: 3, zeichen: 17, muster: 5, badge: [-2.5, 25] },
    { id: 'kaese',   farbe: '#ffcf3d', name: 'Käse',       bonus: 4, zeichen: 0, muster: 0, badge: [102.5, 14] },
    { id: 'streich', farbe: '#fff0b8', name: 'Aufstriche', bonus: 4, zeichen: 18, muster: 4, badge: [102.5, 55] },
    { id: 'wurst',   farbe: '#d9473c', name: 'Wurst',      bonus: 5, zeichen: 19, muster: 6, badge: [-2.5, 65] },
    { id: 'gemuese', farbe: '#5cc24e', name: 'Gemüse',     bonus: 5, zeichen: 20, muster: 2, badge: [50, 129.5] },
    { id: 'obst',    farbe: '#8d63c9', name: 'Obst',       bonus: 3, zeichen: 21, muster: 1, badge: [-2.5, 106] },
    { id: 'eier',    farbe: '#fffaf0', name: 'Eier',       bonus: 2, zeichen: 22, muster: 3, badge: [102.5, 106] },
  ],
  seeds: [], routes: [],
},
];
// Jausenbrett: sechs versetzte Reihen zu je fünf Feldern, die Buchstaben sagen das Gebiet
{
  const J = KARTEN[4], PLAN = ['AABBB', 'AABBC', 'DDDCC', 'DDEEC', 'FFEEG', 'FFEGG'];
  const NAMEN = [['Weckerl', 'Kornspitz', 'Flesserl', 'Stangerl'], ['Bergkäse', 'Quargel', 'Camembert', 'Butterkäse', 'Schafkäse'], ['Liptauer', 'Topfen', 'Schmalz', 'Pastete'],
    ['Speck', 'Kantwurst', 'Schinken', 'Blunzn', 'Landjäger'], ['Gurkerl', 'Radieschen', 'Kren', 'Paradeiser', 'Pfefferoni'], ['Traube', 'Marille', 'Zwetschke', 'Birne'], ['Eiklar', 'Dotter', 'Schale']];
  PLAN.forEach((r, y) => [...r].forEach((c, x) => { const k = c.charCodeAt(0) - 65; J.seeds.push([NAMEN[k].shift(), k, 14.4 + x * 17.8 + (y % 2 ? 2.7 : -2.7), 13.6 + y * 20.1]); }));
  // Brett mit runden Ecken, glatt gesägt
  J.land = (x, y, x0, y0) => {
    const w = Math.sin(y0 * .09) * .5, dx = Math.max(0, Math.abs(x0 - 50 + w) - 36), dy = Math.max(0, Math.abs(y0 - 64) - 50 + Math.sin(x0 * .11) * .4);
    if (Math.hypot(dx, dy) > 10.5) return -1;
    let b = [1e9, -1]; J.seeds.forEach(s => { const d = Math.hypot(x - s[2], y - s[3]); if (d < b[0]) b = [d, s[1]]; }); return b[1];
  };
}
// Pizza und Donut in Winkel und Radius beschreiben. Winkel 0 ist oben, im Uhrzeigersinn, 1 = ganzer Kreis.
{
  const P = KARTEN[2], M = [50, 65], RX = 46.5, RY = 59.5, pol = (r, w) => [M[0] + RX * r * Math.sin(w * 2 * Math.PI), M[1] - RY * r * Math.cos(w * 2 * Math.PI)];
  const rad = (x, y) => Math.hypot((x - M[0]) / RX, (y - M[1]) / RY), win = (x, y) => ((Math.atan2((x - M[0]) / RX, -(y - M[1]) / RY) / 2 / Math.PI) + 1) % 1;
  const dazu = (K, name, k, r, w) => K.seeds.push([name, k, ...pol(r, w)]);
  [['Mozzarella', .2, .27], ['Pecorino', .42, .15], ['Ricotta', .64, .27], ['Gorgonzola', .92, .15]].forEach(([n, w, r]) => dazu(P, n, 0, r, w));
  const RING = [0, .57, .68, .57, .74, .65], LOCH = [.61, .74, .61, .74];   // Grenze zwischen innen und außen je Stück
  [[['Chorizo', 'Salami', 'Peperoni', 'Cabanossi'], .9], [['Schinken', 'Ananas', 'Kokos', 'Banane'], .1], [['Garnele', 'Sardelle', 'Thunfisch', 'Muschel'], .3],
    [['Trüffel', 'Steinpilz', 'Champignon', 'Pfifferling'], .5], [['Olive', 'Artischocke', 'Kaper', 'Spinat'], .7]].forEach(([n, w], i) => {
    const k = [1, 2, 3, 4, 5][i]; dazu(P, n[0], k, .53, w); [-.0667, 0, .0667].forEach((d, j) => dazu(P, n[j + 1], k, .84, w + d));
  });
  P.land = (x, y) => { const r = rad(x, y); return r > 1 ? -1 : r < .37 ? 0 : 1 + Math.floor(((win(x, y) + .2) % 1) * 5) % 5; };
  P.nah = (x, y, s) => { const r = rad(x, y), a = rad(s[2], s[3]); if (s[1] === 0) return Math.hypot(x - s[2], y - s[3]); let d = Math.abs(win(x, y) - win(s[2], s[3])); d = Math.min(d, 1 - d); return (a < .6) === (r < RING[s[1]]) ? d : 9; };
  const D = KARTEN[3];
  [['Zartbitter', 'Vollmilch', 'Nougat'], ['Erdbeer', 'Himbeer', 'Kirsch'], ['Vanille', 'Pudding', 'Eierlikör'], ['Pistazie', 'Haselnuss', 'Mandel']].forEach((n, i) => {
    const w = .875 + i * .25; dazu(D, n[0], i, .5, w); dazu(D, n[1], i, .84, w - .0625); dazu(D, n[2], i, .84, w + .0625);
  });
  D.land = (x, y) => { const r = rad(x, y); return r > 1 || r < .33 ? -1 : Math.floor(((win(x, y) + .25) % 1) * 4); };
  D.nah = ((x, y, s) => { const r = rad(x, y), a = rad(s[2], s[3]); let d = Math.abs(win(x, y) - win(s[2], s[3])); d = Math.min(d, 1 - d); return (a < .6) === (r < LOCH[s[1]]) ? d : 9; });
  D.routes = [['Zartbitter', 'Vanille']];
}

function baue(K) {
const ISLANDS = K.islands, SEEDS = K.seeds, ROUTES = K.routes, R0 = K.rau || 1;
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
function noise(freq) {
  const N = 64, g = Array.from({ length: N * N }, () => rnd() * 2 - 1);
  const at = (x, y) => g[((y % N + N) % N) * N + ((x % N + N) % N)];
  return (x, y) => {
    x *= freq; y *= freq;
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
  };
}
const n1 = noise(.11), n2 = noise(.11), n3 = noise(.3), n4 = noise(.3), n5 = noise(.13);

const GW = W * S, GH = H * S;
const lab = new Int16Array((GW + 2) * (GH + 2)).fill(-1);
const L = (x, y) => lab[(y + 1) * (GW + 2) + x + 1];
for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
  const x = (gx + .5) / S, y = (gy + .5) / S;
  const px = x + (n1(x, y) * 4.2 + n3(x, y) * 1.1) * R0, py = y + (n2(x, y) * 4.2 + n4(x, y) * 1.1) * R0;
  if (K.land) {
    const k = K.land(px, py, x, y); if (k < 0) continue;
    let b = [1e9, -1]; SEEDS.forEach((s, i) => { if (s[1] === k) { const d = K.nah ? K.nah(px, py, s) : Math.hypot(px - s[2], py - s[3]); if (d < b[0]) b = [d, i]; } });
    lab[(gy + 1) * (GW + 2) + gx + 1] = b[1]; continue;
  }
  const best = ISLANDS.map(() => [1e9, -1]);
  SEEDS.forEach((s, i) => {
    const d = Math.hypot(px - s[2], py - s[3]) - s[4];
    if (d < best[s[1]][0]) best[s[1]] = [d, i];
  });
  best.sort((a, b) => a[0] - b[0]);
  // Weiche Vereinigung füllt die Kerben zwischen Nachbarfeldern derselben Insel.
  const isl = SEEDS[best[0][1]][1];
  let sum = 0;
  SEEDS.forEach(s => { if (s[1] === isl) sum += Math.exp(-(Math.hypot(px - s[2], py - s[3]) - s[4]) / 2.6); });
  const d = -2.6 * Math.log(sum) + n5(x, y) * 1.4;
  const edge = Math.min(x, y, W - x, H - y);
  const rand = Math.max(0, 5 - edge); // Küste biegt vor dem Kartenrand weich ab
  if (d + rand * rand * .28 < -.6 && best[1][0] - best[0][0] > GAP && edge > 1.2) lab[(gy + 1) * (GW + 2) + gx + 1] = best[0][1];
}
// Dünne Zipfel entfernen: Land bleibt nur, wo eine kleine Scheibe hineinpasst
{
  const R = 11, core = new Uint8Array(lab.length), keep = new Uint8Array(lab.length), disc = [];
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R) disc.push(y * (GW + 2) + x);
  const each = f => { for (let y = R + 1; y <= GH - R; y++) for (let x = R + 1; x <= GW - R; x++) f(y * (GW + 2) + x); };
  each(k => { if (disc.every(o => lab[k + o] >= 0)) core[k] = 1; });
  each(k => { if (core[k]) disc.forEach(o => keep[k + o] = 1); });
  for (let k = 0; k < lab.length; k++) if (!keep[k]) lab[k] = -1;
}
// Kleine abgetrennte Stücke entfernen: je Feld nur die größte Fläche behalten
{
  const seen = new Uint8Array(lab.length), comps = {};
  for (let i = 0; i < lab.length; i++) if (lab[i] >= 0 && !seen[i]) {
    const st = [i], cells = []; seen[i] = 1;
    while (st.length) { const c = st.pop(); cells.push(c); for (const o of [1, -1, GW + 2, -GW - 2]) if (!seen[c + o] && lab[c + o] === lab[i]) { seen[c + o] = 1; st.push(c + o); } }
    (comps[lab[i]] = comps[lab[i]] || []).push(cells);
  }
  for (const k in comps) { comps[k].sort((a, b) => b.length - a.length); comps[k].slice(1).forEach(c => c.forEach(i => lab[i] = -1)); }
}

// Winzige Seen im Inselinneren dem häufigsten Nachbarn geben
if (!K.loch) {
  const sea = new Uint8Array(lab.length), st = [];
  for (let x = 0; x < GW; x++) st.push(GW + 3 + x);
  st.forEach(i => sea[i] = 1);
  while (st.length) { const c = st.pop(); for (const o of [1, -1, GW + 2, -GW - 2]) { const k = c + o, y = Math.floor(k / (GW + 2)), x = k % (GW + 2); if (y > 0 && y <= GH && x > 0 && x <= GW && !sea[k] && lab[k] < 0) { sea[k] = 1; st.push(k); } } }
  for (let run = true; run;) {
    run = false; const set = [];
    for (let y = 1; y <= GH; y++) for (let x = 1; x <= GW; x++) { const k = y * (GW + 2) + x; if (lab[k] < 0 && !sea[k]) { const o = [1, -1, GW + 2, -GW - 2].map(q => lab[k + q]).find(v => v >= 0); if (o !== undefined) set.push([k, o]); } }
    set.forEach(([k, o]) => { lab[k] = o; run = true; });
  }
}

// Grenzkanten sammeln: Knoten = Rasterecken
const key = (x, y) => y * (GW + 1) + x;
const adj = new Map();
const add = (a, b, l, r) => { for (const [p, q] of [[a, b], [b, a]]) { if (!adj.has(p)) adj.set(p, []); adj.get(p).push({ to: q, pair: l < r ? l + ',' + r : r + ',' + l }); } };
const touch = {};
for (let y = 0; y <= GH; y++) for (let x = 0; x <= GW; x++) {
  const c = L(x, y), l = L(x - 1, y), u = L(x, y - 1);
  if (y < GH && c !== l) { add(key(x, y), key(x, y + 1), c, l); if (c >= 0 && l >= 0) { const k = Math.min(c, l) + ',' + Math.max(c, l); touch[k] = (touch[k] || 0) + 1; } }
  if (x < GW && c !== u) { add(key(x, y), key(x + 1, y), c, u); if (c >= 0 && u >= 0) { const k = Math.min(c, u) + ',' + Math.max(c, u); touch[k] = (touch[k] || 0) + 1; } }
}
const isNode = k => { const e = adj.get(k); return e.length !== 2 || e[0].pair !== e[1].pair; };
const used = new Set(), arcs = [];
const ek = (a, b) => a < b ? a + '-' + b : b + '-' + a;
function trace(start, e) {
  const pts = [start], pair = e.pair; let prev = start, cur = e.to; used.add(ek(prev, cur)); pts.push(cur);
  while (!isNode(cur) && cur !== start) { const nx = adj.get(cur).find(o => !used.has(ek(cur, o.to))); if (!nx) break; used.add(ek(cur, nx.to)); prev = cur; cur = nx.to; pts.push(cur); }
  arcs.push({ pair, pts: pts.map(k => [(k % (GW + 1)) / S, Math.floor(k / (GW + 1)) / S]) });
}
for (const k of adj.keys()) if (isNode(k)) for (const e of adj.get(k)) if (!used.has(ek(k, e.to))) trace(k, e);
for (const k of adj.keys()) for (const e of adj.get(k)) if (!used.has(ek(k, e.to))) trace(k, e);

function smooth(p, n) {
  const closed = p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1];
  for (let i = 0; i < n; i++) {
    const q = p.map(v => v.slice()), m = p.length - 1;
    for (let j = 0; j <= m; j++) {
      let a = p[j - 1], b = p[j + 1];
      if (closed) { a = a || p[m - 1]; b = b || p[1]; } else if (!a || !b) continue;
      q[j] = [(a[0] + 2 * p[j][0] + b[0]) / 4, (a[1] + 2 * p[j][1] + b[1]) / 4];
    }
    p = q;
  }
  return p;
}
function simplify(p, eps) {
  if (p.length < 3) return p;
  const a = p[0], b = p[p.length - 1]; let m = 0, k = 0;
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  for (let i = 1; i < p.length - 1; i++) {
    const d = len ? Math.abs(dy * (p[i][0] - a[0]) - dx * (p[i][1] - a[1])) / len : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]);
    if (d > m) { m = d; k = i; }
  }
  if (m < eps) return [a, b];
  return simplify(p.slice(0, k + 1), eps).slice(0, -1).concat(simplify(p.slice(k), eps));
}
const r2 = v => Math.round(v * 100) / 100;
arcs.forEach(a => { a.pts = simplify(smooth(a.pts, 26), .07).map(q => q.map(r2)); });

// Bögen zu geschlossenen Umrissen verketten
function rings(list) {
  list = list.map(p => p.slice()); const out = [];
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  while (list.length) {
    let r = list.pop();
    while (!same(r[0], r[r.length - 1])) {
      const e = r[r.length - 1], i = list.findIndex(p => same(p[0], e) || same(p[p.length - 1], e));
      if (i < 0) throw new Error('offener Umriss');
      let p = list.splice(i, 1)[0]; if (!same(p[0], e)) p = p.slice().reverse();
      r = r.concat(p.slice(1));
    }
    out.push(r);
  }
  return out.sort((a, b) => b.length - a.length);
}
const terr = SEEDS.map((s, i) => {
  const ring = rings(arcs.filter(a => a.pair.split(',').map(Number).includes(i)).map(a => a.pts));
  // Mittelpunkt: am weitesten von jeder Grenze entfernt, leicht zur Mitte gezogen
  let best = [-1], cx = 0, cy = 0, n = 0;
  for (let y = 0; y < GH; y += 2) for (let x = 0; x < GW; x += 2) if (L(x, y) === i) { cx += x; cy += y; n++; }
  cx /= n; cy /= n;
  const poly = ring[0];
  for (let y = 0; y < GH; y += 2) for (let x = 0; x < GW; x += 2) if (L(x, y) === i) {
    let d = 1e9; const px = (x + .5) / S, py = (y + .5) / S;
    for (const q of poly) d = Math.min(d, Math.hypot(q[0] - px, q[1] - py));
    d -= Math.hypot(x - cx, y - cy) / S * .35;
    if (d > best[0]) best = [d, px, py];
  }
  return { name: s[0], island: s[1], c: [r2(best[1]), r2(best[2])], ring, n: n * 4 / S / S };
});
const idx = n => SEEDS.findIndex(s => s[0] === n);
const nb = SEEDS.map(() => new Set());
for (const k in touch) if (touch[k] > 2.2 * S) { const [a, b] = k.split(',').map(Number); nb[a].add(b); nb[b].add(a); }
const routes = ROUTES.map(([a, b]) => {
  a = idx(a); b = idx(b); nb[a].add(b); nb[b].add(a);
  // kürzeste Verbindung über das Wasser
  let m = [1e9];
  for (const p of terr[a].ring[0]) for (const q of terr[b].ring[0]) {
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]) + (K.loch ? 1 : .22) * (Math.hypot(p[0] - terr[a].c[0], p[1] - terr[a].c[1]) + Math.hypot(q[0] - terr[b].c[0], q[1] - terr[b].c[1]));
    if (d < m[0]) m = [d, p, q];
  }
  return { a, b, p: m[1], q: m[2] };
});
// Umriss je Gebiet (für Karten aus einem Stück auch die Innengrenzen) und Umriss des ganzen Landes
const gebiet = i => i < 0 ? -1 : SEEDS[i][1];
const outline = ISLANDS.map((_, k) => rings(arcs.filter(a => { const p = a.pair.split(',').map(Number).map(gebiet); return p[0] !== p[1] && p.includes(k); }).map(a => a.pts)));
const flat = rs => rs.map(r => r.slice(0, -1).flat());
const out = {
  id: K.id, name: K.name, w: W, h: H, ...(K.fest ? { fest: true } : {}), ...(K.rand ? { rand: K.rand } : {}),
  islands: ISLANDS.map((s, k) => ({ ...s, outline: flat(outline[k]) })),
  fields: terr.map((t, i) => ({ name: t.name, island: t.island, c: t.c, nb: [...nb[i]].sort((a, b) => a - b), ring: flat(t.ring) })),
  routes,
};
if (K.land) out.kueste = flat(rings(arcs.filter(a => a.pair.split(',').map(Number).includes(-1)).map(a => a.pts)));
console.log('\n' + K.name);
terr.forEach((t, i) => console.log(i, t.name.padEnd(12), 'Fläche', Math.round(t.n), 'Mitte', t.c.join('/'), 'Nachbarn', [...nb[i]].map(j => terr[j].name).join(', ')));
for (const k in touch) if (touch[k] < 6 * S) console.log('KURZE GRENZE', k.split(',').map(i => terr[i].name).join(' / '), touch[k] / S);
return out;
}

const alle = KARTEN.map(baue);
fs.writeFileSync(path.join(__dirname, '..', 'map.js'),
  '// Erzeugt von tools/karte.js, nicht von Hand ändern.\n(function (r) { const KARTEN = [\n' + alle.map(k => JSON.stringify(k)).join(',\n') + '\n];\nif (typeof module !== "undefined") module.exports = KARTEN; else r.KARTEN = KARTEN; })(this);\n');
console.log('map.js', fs.statSync(path.join(__dirname, '..', 'map.js')).size, 'Bytes');
