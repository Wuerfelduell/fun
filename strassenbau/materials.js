/* Meistereien und Materialpreise. Hängt sich an Game an, damit der Bau-Code in sim.js nichts davon wissen muss. */
(function (root) {
'use strict';
const node = typeof require !== 'undefined' && typeof module !== 'undefined';
const { T } = node ? require('./junctions.js') : root.KP, { Game, TOWNS, DT } = node ? require('./sim.js') : root.SIM;

/* price: Normalpreis je Ladung in T€ */
const MAT = {
  schotter: { name: 'Schotter', price: 2 }, asphalt: { name: 'Asphalt', price: 5 },
  beton: { name: 'Beton', price: 8 }, stahl: { name: 'Stahl', price: 12 },
};
/* vol: wie stark die Preise springen, mean: durchschnittlicher Auf- oder Abschlag, t: Ort */
const town = i => TOWNS[i % TOWNS.length].name;
const YARDS = [
  { id: 'sm', short: 'Straßenmeisterei', name: 'Straßenmeisterei ' + town(0), t: 0, vol: 0.045, mean: 0, sells: ['schotter', 'asphalt', 'stahl'] },
  { id: 'am', short: 'Autobahnmeisterei', name: 'Autobahnmeisterei ' + town(1), t: 1, vol: 0.055, mean: 0, sells: ['asphalt', 'beton', 'stahl'] },
  { id: 'bh', short: 'Bauhof', name: 'Bauhof ' + town(2), t: 2, vol: 0.085, mean: 0.02, sells: ['schotter', 'asphalt', 'beton'] },
  { id: 'ps', short: 'Pfusch & Söhne', name: 'Pfusch & Söhne, ' + town(3), t: 3, vol: 0.17, mean: 0.05, sells: ['schotter', 'asphalt', 'beton', 'stahl'] },
];
/* Anteil des Materials an den normalen Baukosten, der Rest ist Arbeitslohn */
const ROAD = { 1: { schotter: 0.3, asphalt: 0.3 }, 2: { schotter: 0.2, asphalt: 0.4 }, 3: { schotter: 0.15, asphalt: 0.15, beton: 0.3 }, 4: { schotter: 0.15, asphalt: 0.15, beton: 0.3 } };
const GRADE = { schotter: 0.15, asphalt: 0.35, beton: 0.1 }, BRIDGE = { asphalt: 0.15, beton: 0.25, stahl: 0.2 };
const recipe = type => T[type].group === 'grade' ? GRADE : BRIDGE;
const RAZE = 35, STEP = 3;
const NEWS = [
  { m: 'stahl', f: 1.7, text: 'Stahlkrise! Stahl wird überall teurer.' }, { m: 'stahl', f: 0.65, text: 'Altes Stahlwerk räumt die Halden. Stahl wird billiger.' },
  { m: 'asphalt', f: 1.55, text: 'Ölpreis steigt. Asphalt wird überall teurer.' }, { m: 'asphalt', f: 0.65, text: 'Ölpreis fällt. Jetzt gibt es günstigen Asphalt.' },
  { m: 'beton', f: 1.5, text: 'Alle bauen gleichzeitig. Beton wird knapp und teuer.' }, { m: 'beton', f: 0.7, text: 'Baustopp beim Nachbarn. Beton wird billiger.' },
  { m: 'schotter', f: 1.6, text: 'Die Kiesgrube steht unter Wasser. Schotter wird teurer.' }, { m: 'schotter', f: 0.6, text: 'Neue Kiesgrube eröffnet. Schotter wird billiger.' },
];

class Market {
  constructor(G) {
    this.G = G; this.t = 0; this.next = 100; this.news = null; this.sale = null;
    this.x = {}; /* Logarithmus von Preis zu Normalpreis */ this.dir = {}; this.pick = {}; this.stock = {}; this.at = {};
    for (const y of YARDS) { this.x[y.id] = {}; this.dir[y.id] = {}; for (const m of y.sells) { this.x[y.id][m] = y.mean + (Math.random() - 0.5) * y.vol * 4; this.dir[y.id][m] = 0; } }
    for (const m in MAT) { this.stock[m] = 0; this.pick[m] = this.sellers(m)[0].id; }
    this.settle();
  }
  sellers(m) { return YARDS.filter(y => y.sells.includes(m)); }
  price(m, y = this.pick[m]) { return MAT[m].price * Math.exp(this.x[y][m]); }
  best(m) { return this.sellers(m).reduce((a, b) => this.price(m, b.id) < this.price(m, a.id) ? b : a).id; }
  pickBest() { for (const m in MAT) this.pick[m] = this.best(m); }
  /* lohnt sich ein Wechsel spürbar? */
  tip() { return Object.keys(MAT).some(m => this.price(m, this.best(m)) < this.price(m) * 0.8); }
  cap() { return 40 + this.G.level * 30; }
  tick() {
    this.t += DT; if (this.t < STEP) return; this.t -= STEP; this.next -= STEP;
    if (this.news && (this.news.left -= STEP) <= 0) this.news = null;
    if (this.sale && (this.sale.left -= STEP) <= 0) this.sale = null;
    if (this.next <= 0) { this.next = 90 + Math.random() * 80; this.happen(); }
    for (const y of YARDS) for (const m of y.sells) {
      let goal = y.mean; if (this.news && this.news.m === m) goal += Math.log(this.news.f); if (this.sale && this.sale.y === y.id && this.sale.m === m) goal -= 0.7;
      const o = this.x[y.id][m], n = Math.max(-1, Math.min(1, o + (goal - o) * 0.12 + (Math.random() + Math.random() - 1) * y.vol * 1.6));
      this.x[y.id][m] = n; this.dir[y.id][m] = this.dir[y.id][m] * 0.6 + (n - o);
    }
    this.settle();
  }
  happen() {
    if (Math.random() < 0.4) {
      const y = YARDS[Math.random() * YARDS.length | 0], m = y.sells[Math.random() * y.sells.length | 0];
      this.sale = { y: y.id, m, left: 60, text: `Räumungsverkauf: ${MAT[m].name} bei ${y.short} etwa zum halben Preis.` }; this.G.events.push({ k: 'market', text: this.sale.text });
    } else { this.news = { ...NEWS[Math.random() * NEWS.length | 0], left: 80 }; this.G.events.push({ k: 'market', text: this.news.text }); }
  }
  /* Jede Meisterei sitzt in einem Betrieb ihres Orts und zieht um, wenn der abgerissen wird */
  settle() {
    const B = this.G.b, taken = new Set();
    for (const y of YARDS) { const p = this.at[y.id], b = p && B.get(this.G.key(p.x, p.y)); if (b && b.k !== 'home') taken.add(b); else delete this.at[y.id]; }
    for (const y of YARDS) {
      if (this.at[y.id]) continue; const free = [...B.values()].filter(b => b.k !== 'home' && !taken.has(b)), b = free.find(b => b.t === y.t % TOWNS.length) || free[0];
      if (b) { this.at[y.id] = { x: b.x, y: b.y }; taken.add(b); }
    }
  }
  yardAt(x, y) { return YARDS.find(q => this.at[q.id] && this.at[q.id].x === x && this.at[q.id].y === y); }
  /* Baukosten: Lohn fest, Material erst aus dem Lager, der Rest zum Tagespreis der gewählten Meisterei */
  quote(base, share) {
    let cost = base; const use = {}, buy = {}; let mat = 0, saved = 0;
    for (const m in share) {
      const normal = base * share[m], need = normal / MAT[m].price; use[m] = Math.min(this.stock[m], need); buy[m] = need - use[m];
      const p = buy[m] * this.price(m); cost += p - normal; mat += p; saved += use[m] * this.price(m);
    }
    return { cost, use, buy, mat, saved };
  }
  /* große Bestellungen treiben den Preis der Meisterei */
  demand(m, n) { const x = this.x[this.pick[m]]; x[m] = Math.min(1, x[m] + n * MAT[m].price / 1600); }
  consume(q) { for (const m in q.use) this.stock[m] = Math.max(0, this.stock[m] - q.use[m]); for (const m in q.buy) this.demand(m, q.buy[m]); }
  room(m) { return Math.max(0, Math.floor(this.cap() - this.stock[m])); }
  order(m, n) { /* auf Vorrat kaufen */
    n = Math.min(n, this.room(m)); const c = n * this.price(m); if (n <= 0 || !this.G.can(c)) return 0; this.G.pay(c); this.stock[m] += n; this.demand(m, n); return n;
  }
  save() { const { x, pick, stock, at, news, sale, next } = this; return { x, pick, stock, at, news, sale, next }; }
  load(o) {
    for (const y of YARDS) for (const m of y.sells) { const v = o.x && o.x[y.id] && o.x[y.id][m]; if (Number.isFinite(v)) this.x[y.id][m] = v; }
    for (const m in MAT) { if (this.sellers(m).some(y => y.id === (o.pick || {})[m])) this.pick[m] = o.pick[m]; this.stock[m] = +(o.stock || {})[m] || 0; }
    this.at = o.at || {}; this.news = o.news || null; this.sale = o.sale || null; this.next = o.next || 100; this.settle();
  }
}

/* ---- Anschluss an das Spiel ---- */
const P = Game.prototype, wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { return f.call(this, o, a); }; };
wrap('start', function (o, a) { const r = o.apply(this, a); this.market = new Market(this); return r; });
wrap('tick', function (o, a) { o.apply(this, a); if (!this.over) this.market.tick(); });
wrap('save', function (o, a) { return { ...o.apply(this, a), market: this.market.save() }; });
wrap('load', function (o, a) { const r = o.apply(this, a); this.market.load(Game.migrate(a[0]).market || {}); return r; });
const priced = (G, pl, share) => {
  if (pl.err || !pl.cost) return pl; let raze = 0; for (const k of pl.razed) raze += RAZE * G.b.get(k).lv;
  pl.mat = G.market.quote(Math.max(0, pl.cost - raze), share); pl.cost = Math.round(pl.mat.cost + raze); return pl;
};
wrap('planRoad', function (o, a) { return priced(this, o.apply(this, a), ROAD[a[1]]); });
wrap('planJunction', function (o, a) { return priced(this, o.apply(this, a), recipe(a[0])); });
for (const n of ['buildRoad', 'buildJunction']) wrap(n, function (o, a) { const r = o.apply(this, a); if (a[0].mat) this.market.consume(a[0].mat); return r; });
/* Tagespreise ohne Lagerbestand, für Preisschilder */
const list = (G, base, share) => { let c = base; for (const m in share) c += base * share[m] * (G.market.price(m) / MAT[m].price - 1); return Math.round(c); };
P.roadPrice = function (cls, base) { return list(this, base, ROAD[cls]); };
P.nodePrice = function (type) { return list(this, T[type].cost, recipe(type)); };

const api = { Market, MAT, YARDS };
if (node) module.exports = api; else root.MARKT = api;
})(this);
