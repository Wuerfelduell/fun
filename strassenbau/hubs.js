/* Große Verkehrsziele: Flughafen, Hauptbahnhof und die Belegschaft der Meistereien. Hängt sich wie materials.js an Game an. */
(function (root) {
'use strict';
const node = typeof require !== 'undefined' && typeof module !== 'undefined';
const { CELL, DX, DY } = node ? require('./junctions.js') : root.KP, SIM = node ? require('./sim.js') : root.SIM;
const { Game, Traffic, TOWNS, DT, W, H, OX, OY } = SIM, { YARDS } = node ? require('./materials.js') : root.MARKT;

/* x, y: Wunschplatz (linke obere Zelle). Ist er belegt, rückt das Ziel auf den nächsten freien. */
const HUBS = [
  { id: 'flughafen', name: 'Flughafen', w: 7, h: 4, x: OX + 49, y: OY + 31, col: '#2f6db5' },
  { id: 'bahnhof', name: 'Hauptbahnhof', w: 3, h: 2, x: OX + 22, y: OY + 16, col: '#c1261c' },
];
const YARDCOL = '#e8690b', SHARE = 0.46; /* Anteil aller Fahrten, die ein großes Ziel haben */
/* Gewicht der Ziele: [Flughafen, Bahnhof, Meistereien] */
const MIX = { frueh: [0.26, 0.36, 0.38], heim: [0.28, 0.36, 0.36], tag: [0.46, 0.34, 0.2], nacht: [0.2, 0.5, 0.3], ende: [0.62, 0.36, 0.02] };
const FLIGHT = 32; /* Sekunden zwischen zwei Flugbewegungen */
const any = a => a[Math.random() * a.length | 0];

const P = Game.prototype, wrap = (o, n, f) => { const q = o[n]; o[n] = function (...a) { return f.call(this, q, a); }; };
const inHub = (h, x, y) => x >= h.x && y >= h.y && x < h.x + h.w && y < h.y + h.h;
P.hub = function (id) { return this.hubs && this.hubs.find(h => h.id === id); };
P.hubAt = function (x, y) { return this.hubs && this.hubs.find(h => inHub(h, x, y)); };
P.yard = function (id) { const p = this.market && this.market.at[id]; return p && this.b.get(this.key(p.x, p.y)); };

/* ---- Platz finden und anschließen ---- */
P.placeHubs = function (saved = {}) {
  this.hubs = [];
  for (const q of HUBS) {
    const old = saved[q.id], want = old || q; let best = null, bd = 1e9;
    for (let y = 2; y + q.h < H - 1; y++) for (let x = 2; x + q.w < W - 1; x++) {
      const d = Math.abs(x - want.x) + Math.abs(y - want.y); if (d >= bd) continue;
      let c = d, ok = !this.hubs.some(h => x < h.x + h.w + 1 && h.x < x + q.w + 1 && y < h.y + h.h + 1 && h.y < y + q.h + 1);
      for (let v = y; ok && v < y + q.h; v++) for (let u = x; ok && u < x + q.w; u++) { const k = this.key(u, v); if (this.water.has(k) || this.net.road(u, v) || this.net.owner.has(k) || this.rail && this.rail.has(u, v)) ok = false; else if (this.b.has(k)) c += 5; }
      if (ok && c < bd) { bd = c; best = { x, y }; }
    }
    if (!best) continue;
    const h = { ...q, ...best, burst: 0, in: old && old.in || 0, out: old && old.out || 0, lag: 1, acc: null, accs: [], seed: 0.5 }; this.hubs.push(h);
    for (let v = h.y; v < h.y + h.h; v++) for (let u = h.x; u < h.x + h.w; u++) { this.b.delete(this.key(u, v)); if (this.parks) this.parks.delete(this.key(u, v)); }
  }
  this.access(); for (const h of this.hubs) if (!h.accs.length) this.connectHub(h);
};
/* kürzeste freie Trasse mit wenig Kurven zur nächsten Straße */
P.connectHub = function (h) {
  const cost = new Map(), prev = new Map(), Q = [[]], put = (k, c, p) => { if (c < (cost.get(k) ?? 1e9)) { cost.set(k, c); prev.set(k, p); (Q[c] = Q[c] || []).push(k); } };
  const open = (x, y) => this.net.inside(x, y) && x > 0 && y > 0 && x < W - 1 && y < H - 1 && !this.hubAt(x, y) && !this.b.has(this.key(x, y)) && !this.net.owner.has(this.key(x, y)) && !(this.rail && this.rail.has(x, y));
  for (let d = 0; d < 4; d++) for (let i = 1; i < (d % 2 ? h.w : h.h) - 1 || i === 1; i++) {
    const x = d % 2 ? h.x + i : d ? h.x - 1 : h.x + h.w, y = d % 2 ? (d === 1 ? h.y + h.h : h.y - 1) : h.y + i;
    if (open(x, y)) for (let e = 0; e < 4; e++) put(this.key(x, y) * 4 + e, 0, -1);
  }
  for (let c = 0; c < Q.length; c++) for (const s of Q[c] || []) {
    if (cost.get(s) !== c) continue; const k = s >> 2, x = k % W, y = (k / W) | 0, d = s & 3;
    if (this.net.road(x, y)) {
      const a = this.net.arms(x, y); if (a.some(q => q > 2)) continue;
      const pts = []; for (let q = s; q >= 0; q = prev.get(q)) pts.push([(q >> 2) % W, ((q >> 2) / W) | 0]); const v = this.greenBase && this.sealed(); this.line(pts, 1); this.changed();
      if (v) { this.sealed().forEach((n, i) => { this.greenShift[i] += n - v[i]; }); this.greenNow(); } return true; /* belastet das Grün der Orte nicht */
    }
    for (let e = 0; e < 4; e++) { if (e === (d + 2) % 4 && c) continue; const u = x + DX[e], v = y + DY[e]; if (open(u, v)) put(this.key(u, v) * 4 + e, c + 1 + (e === d ? 0 : 3) + (this.water.has(this.key(u, v)) ? 3 : 0), s); }
  }
  return false;
};
wrap(P, 'start', function (o, a) { const r = o.apply(this, a); this.air = { t: 6, planes: [] }; this.hubDay = 0; this.placeHubs(); return r; });
wrap(P, 'save', function (o, a) { return { ...o.apply(this, a), hubs: Object.fromEntries((this.hubs || []).map(h => [h.id, { x: h.x, y: h.y, in: h.in, out: h.out }])) }; });
wrap(P, 'load', function (o, a) { const r = o.apply(this, a); this.placeHubs(Game.migrate(a[0]).hubs); this.hubDay = this.weekday(); return r; });
/* Zufahrten: jede Straße, die das Gelände berührt */
wrap(P, 'access', function (o, a) {
  const r = o.apply(this, a); for (const h of this.hubs || []) {
    h.accs = []; const x0 = (h.x - 0.5) * CELL, y0 = (h.y - 0.5) * CELL, x1 = x0 + h.w * CELL, y1 = y0 + h.h * CELL, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    for (const L of this.net.links) if (L.cls <= 2) {
      let bd = 1e9, s = 0; for (const p of L.P) { if (p.z < -0.5 || Math.max(x0 - p.x, p.x - x1, 0) + Math.max(y0 - p.y, p.y - y1, 0) > 28) continue; const d = Math.hypot(p.x - mx, p.y - my); if (d < bd) { bd = d; s = p.s; } }
      if (bd < 1e9) h.accs.push({ L, s: Math.max(1, Math.min(L.len - 1, s)), d: bd });
    }
    h.accs.sort((p, q) => p.d - q.d); h.acc = h.accs[0] || null;
  } return r;
});
wrap(Traffic.prototype, 'goals', function (o, [dest]) { return dest.accs ? dest.accs.filter(a => !a.L.dead).flatMap(a => [{ D: a.L.d[0], s: a.s }, { D: a.L.d[1], s: a.L.len - a.s }]) : o.call(this, dest); });
wrap(P, 'free', function (o, a) { return !this.hubAt(a[0], a[1]) && o.apply(this, a); });
wrap(P, 'planRoad', function (o, a) { /* ein Tunnel darf darunter durch, aber nicht im Gelände enden */
  for (const [i, [x, y]] of a[0].entries()) { const h = this.hubAt(x, y); if (h && !(a[2] < 0 && i && i < a[0].length - 1)) return { err: `Hier steht der ${h.name}. Die Straße muss außen herum.` }; } return o.apply(this, a); });
wrap(P, 'planJunction', function (o, a) {
  const [t, x, y] = a, R = (node ? require('./junctions.js') : root.KP).T[t].R, h = (this.hubs || []).find(q => x + R >= q.x && x - R < q.x + q.w && y + R >= q.y && y - R < q.y + q.h);
  return h ? { err: `Zu nah am ${h.name}.` } : o.apply(this, a);
});

/* ---- Fahrten ---- */
const spot = o => o.gate ? [o.gate.x, o.gate.y] : [o.x + ((o.w || 1) - 1) / 2, o.y + ((o.h || 1) - 1) / 2];
P.sendCar = function (a, z, extra) { /* true: unterwegs, false: Ausfahrt gerade voll, null: kein Weg */
  const c = this.tr.spawn(a, z, 0.36 * Math.exp((Math.random() + Math.random() + Math.random() - 1.5) * 1.1), { a, ...extra }); if (!c) return c;
  const A = spot(a), Z = spot(z); c.ideal = (Math.abs(A[0] - Z[0]) + Math.abs(A[1] - Z[1])) * CELL / 21 + 7; c.far = c.ideal > 25;
  if (extra && extra.kind === 'taxi') { c.col = '#ecdfae'; c.len = 0; } else if (extra && extra.kind === 'bus') { c.col = extra.col || '#3f8f8a'; c.len = 1; } else if (extra && extra.kind === 'lkw') { c.col = YARDCOL; c.len = 1; } else c.len = 0;
  if (a.id) a.out++; return true;
};
P.homes = function (t) { const B = [...this.b.values()].filter(b => b.acc && b.k === 'home' && (t === undefined || b.t === t)); return B.length ? B : t === undefined ? [] : this.homes(); };
P.farEnd = function (h) { /* Gegenstück einer Reise: meist zu Hause, sonst Büro, Autobahn oder das andere große Ziel */
  const r = Math.random(), G = this.gates.filter(g => this.gateOn(g)), o = this.hubs.filter(q => q !== h && q.accs.length);
  if (G.length && r < 0.24) return { gate: any(G) }; if (o.length && r < 0.36) return any(o);
  if (r < 0.5) { const w = [...this.b.values()].filter(b => b.acc && b.k === 'office'); if (w.length) return any(w); } return any(this.homes());
};
P.travelKind = function (h) { const r = Math.random(); return r < 0.24 ? { kind: 'taxi' } : r < (h.id === 'flughafen' ? 0.36 : 0.29) ? { kind: 'bus', col: h.id === 'flughafen' ? '#2f6db5' : '#a3352c' } : {}; };
P.hubTrip = function () { /* true, wenn die Fahrt hier erledigt wurde */
  const ru = this.rush(), m = MIX[ru || (this.isWeekend() ? 'ende' : this.isNight() ? 'nacht' : 'tag')], F = this.hub('flughafen'), B = this.hub('bahnhof'), Y = YARDS.map(y => [y, this.yard(y.id)]).filter(q => q[1] && q[1].acc);
  const w = [F && F.accs.length ? m[0] : 0, B && B.accs.length ? m[1] : 0, Y.length ? m[2] : 0]; let r = Math.random() * (m[0] + m[1] + m[2]), i = 0; while (i < 3 && r >= m[i]) r -= m[i++]; if (i > 2 || !w[i]) return false;
  if (!this.homes().length) return false;
  if (i < 2) { const h = i ? B : F, e = this.farEnd(h); if (!e) return false; const toHub = Math.random() < (i && ru === 'frueh' ? 0.75 : i && ru === 'heim' ? 0.3 : 0.62); if (toHub) return this.sendCar(e, h, this.travelKind(h)) === true;
    const c = this.sendCar(h, e, this.travelKind(h)); if (c === false) h.burst++; return c !== null; }
  const [y, b] = any(Y);
  if (ru) { const h = any(this.homes(Math.random() < 0.6 ? b.t : undefined)); return this.sendCar(...(ru === 'frueh' ? [h, b] : [b, h]), { yard: y }) === true; }
  const all = [...this.b.values()].filter(q => q.acc && q !== b); if (!all.length) return false; const z = any(all); return this.sendCar(...(Math.random() < 0.5 ? [b, z] : [z, b]), { yard: y, kind: 'lkw' }) === true;
};
wrap(P, 'spawnOne', function (o, a) { if (this.hubs && Math.random() < SHARE && this.hubTrip()) return; return o.apply(this, a); });
wrap(P, 'done', function (o, a) {
  const [c, ok] = a, r = o.apply(this, a); if (ok && c.to.id && c.to.accs) { c.to.in++; c.to.lag += (c.t / Math.max(1, c.ideal) - c.to.lag) * 0.05; } return r;
});
/* Flugzeuge landen und starten, Reisende kommen schubweise heraus */
wrap(P, 'tick', function (o, a) {
  o.apply(this, a); if (this.over || !this.hubs) return; const F = this.hub('flughafen'), A = this.air;
  if (this.hubDay !== this.weekday()) { this.hubDay = this.weekday(); for (const h of this.hubs) { h.in = h.out = 0; h.burst = Math.min(h.burst, 6); } }
  if (F) {
    A.t -= DT; const h = this.clock();
    if (A.t <= 0) { A.t = FLIGHT * (0.7 + Math.random() * 0.6); A.n = (A.n || 0) + 1; if (h >= 6 && h < 23) A.planes.push({ land: A.n % 2 === 1, t: 0, col: any(['#2f6db5', '#c1261c', '#e0a526', '#2f8a55', '#7a4b8c']), big: Math.random() < 0.3 }); }
    for (const p of A.planes) { const t = p.t; p.t += DT; if (p.land && t < 9 && p.t >= 9) F.burst += (p.big ? 9 : 6) * (this.biz && this.biz.has('flug') ? 2 : 1); } A.planes = A.planes.filter(p => p.t < 16);
  }
  this.hubT = (this.hubT || 0) + DT; if (this.hubT < 0.5) return; this.hubT = 0;
  for (const h of this.hubs) if (h.burst > 0) { h.burst = Math.min(h.burst, 24); if (this.tr.cars.length < this.maxCars() * 1.15) { const e = this.farEnd(h); if (e && this.sendCar(h, e, this.travelKind(h)) !== false) h.burst--; } }
});

/* ---- Beschreibung für die Oberfläche ---- */
const KIND = { home: 'Wohnhaus', shop: 'Laden', office: 'Büro', factory: 'Fabrik' };
P.placeName = function (o) {
  if (o.gate) return 'Autobahn ' + o.gate.name; if (o.accs) return o.name;
  const y = this.market && this.market.yardAt(o.x, o.y); return y ? y.name : `${KIND[o.k] || 'Haus'} in ${(TOWNS[o.t] || { name: 'der Stadt' }).name}`;
};
P.goalCol = function (o) { return o.accs ? o.col : !o.gate && this.market && this.market.yardAt(o.x, o.y) ? YARDCOL : o.gate ? '#1a4f96' : null; };
P.carTitle = function (c) {
  const i = c.info || {}; if (i.kind === 'taxi') return 'Taxi'; if (i.kind === 'bus') return 'Reisebus'; if (i.kind === 'lkw') return 'Laster der Meisterei';
  if (i.yard) return c.to.k === 'home' ? 'Feierabend in der Meisterei' : 'Auf dem Weg zur Schicht';
  if (c.to.accs) return c.to.id === 'flughafen' ? 'Ab in den Urlaub' : 'Muss zum Zug'; if (i.a && i.a.accs) return i.a.id === 'flughafen' ? 'Gerade gelandet' : 'Kommt vom Zug';
  if (c.to.gate || i.a && i.a.gate) return 'Fernverkehr'; if (c.to.k === 'home') return i.a && i.a.k === 'home' ? 'Besuch' : 'Auf dem Heimweg'; return c.to.k === 'shop' ? 'Geht einkaufen' : 'Auf dem Weg zur Arbeit';
};

const api = { HUBS, inHub };
if (node) module.exports = api; else root.HUBS = api;
})(this);
