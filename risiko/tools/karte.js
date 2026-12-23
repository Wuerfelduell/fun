// Erzeugt ../map.js aus den Inselpunkten unten.  Aufruf: node risiko/tools/karte.js
// Jedes Feld ist ein Punkt mit Gewicht. Ein Raster wird den Punkten zugeteilt,
// die Grenzen werden als gemeinsame Linien verfolgt und geglättet, damit
// Nachbarfelder lückenlos aneinander liegen.
const fs = require('fs'), path = require('path');

const W = 100, H = 130, S = 5;           // Kartengröße in Einheiten, Rasterpunkte je Einheit
const GAP = 5.2;                         // Mindestbreite des Wassers zwischen zwei Inseln

// badge: Platz des Inselschilds, quer: abweichender Platz im Querformat
const ISLANDS = [
  { id: 'kaese',   name: 'Käseinsel',   bonus: 3, badge: [51, 6.5] },
  { id: 'nudel',   name: 'Nudelinsel',  bonus: 3, badge: [94, 42.5], quer: [35, 98.5] },
  { id: 'gemuese', name: 'Gemüseinsel', bonus: 5, badge: [7, 45] },
  { id: 'pommes',  name: 'Pommesriff',  bonus: 2, badge: [65.5, 87] },
  { id: 'zucker',  name: 'Zuckerinsel', bonus: 3, badge: [50, 125] },
  { id: 'brot',    name: 'Brotinsel',   bonus: 2, badge: [92, 122] },
];
// Name, Insel, x, y, Radius
const SEEDS = [
  ['Gouda', 0, 14, 12, 11], ['Brie', 0, 34, 15, 11.5], ['Edamer', 0, 16, 31, 11.5], ['Parmesan', 0, 36.5, 32, 10],
  ['Penne', 1, 67, 15, 11.5], ['Farfalle', 1, 88, 12.5, 10.5], ['Spätzle', 1, 63, 33, 10.5], ['Ravioli', 1, 83, 29.5, 11.5],
  ['Gurke', 2, 15, 58, 11.5], ['Tomate', 2, 32, 53, 11], ['Paprika', 2, 52, 57, 11.5], ['Zwiebel', 2, 13, 76, 10.5], ['Kürbis', 2, 33, 73, 11.5], ['Brokkoli', 2, 53, 76, 10.5],
  ['Pommes', 3, 81, 52, 11], ['Ketchup', 3, 84, 67, 10.5], ['Mayo', 3, 81, 82, 10.5],
  ['Krapfen', 4, 17, 102, 12], ['Waffel', 4, 38, 98, 10.5], ['Strudel', 4, 14.5, 119, 10.5], ['Lebkuchen', 4, 35, 115, 11.5],
  ['Breze', 5, 64, 102, 11.5], ['Semmel', 5, 85, 105, 11.5], ['Toast', 5, 70, 118, 11.5],
];
// Seewege zwischen den Inseln
const ROUTES = [
  ['Brie', 'Penne'], ['Parmesan', 'Tomate'], ['Spätzle', 'Paprika'], ['Ravioli', 'Pommes'],
  ['Paprika', 'Pommes'], ['Brokkoli', 'Mayo'], ['Kürbis', 'Waffel'], ['Zwiebel', 'Krapfen'],
  ['Mayo', 'Semmel'], ['Brokkoli', 'Breze'], ['Lebkuchen', 'Toast'], ['Edamer', 'Gurke'],
];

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
  const px = x + n1(x, y) * 4.2 + n3(x, y) * 1.1, py = y + n2(x, y) * 4.2 + n4(x, y) * 1.1;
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
{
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
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]) + .22 * (Math.hypot(p[0] - terr[a].c[0], p[1] - terr[a].c[1]) + Math.hypot(q[0] - terr[b].c[0], q[1] - terr[b].c[1]));
    if (d < m[0]) m = [d, p, q];
  }
  return { a, b, p: m[1], q: m[2] };
});
const outline = ISLANDS.map((_, k) => rings(arcs.filter(a => { const p = a.pair.split(',').map(Number); return p.includes(-1) && SEEDS[Math.max(...p)][1] === k; }).map(a => a.pts)));
const flat = rs => rs.map(r => r.slice(0, -1).flat());
const out = {
  w: W, h: H,
  islands: ISLANDS.map((s, k) => ({ ...s, outline: flat(outline[k]) })),
  fields: terr.map((t, i) => ({ name: t.name, island: t.island, c: t.c, nb: [...nb[i]].sort((a, b) => a - b), ring: flat(t.ring) })),
  routes,
};
fs.writeFileSync(path.join(__dirname, '..', 'map.js'),
  '// Erzeugt von tools/karte.js, nicht von Hand ändern.\n(function (r) { const KARTE = ' + JSON.stringify(out) + ';\nif (typeof module !== "undefined") module.exports = KARTE; else r.KARTE = KARTE; })(this);\n');
terr.forEach((t, i) => console.log(i, t.name.padEnd(10), 'Fläche', Math.round(t.n), 'Mitte', t.c.join('/'), 'Nachbarn', [...nb[i]].map(j => terr[j].name).join(', ')));
for (const k in touch) if (touch[k] < 6 * S) console.log('KURZE GRENZE', k.split(',').map(i => terr[i].name).join(' / '), touch[k] / S);
console.log('map.js', fs.statSync(path.join(__dirname, '..', 'map.js')).size, 'Bytes');
