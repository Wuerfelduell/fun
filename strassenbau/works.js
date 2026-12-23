/* Baustellen und Unfälle. Läuft wie sim.js auch ohne Browser. */
(function (root) {
'use strict';
const KP = typeof require !== 'undefined' && typeof module !== 'undefined' ? require('./junctions.js') : root.KP;
const { CELL, CLS, DX, DY, T } = KP;
const DAY = [0, 0.7, 1.1, 1.8, 2.5]; /* Bauzeit je km und Straßenklasse in Sekunden */
const FEE = 12, SPOT = 3, SPAN = 240; /* Räumkosten; Unfallschwerpunkt: 3 Unfälle in 240 s */
/* Baupläne enthalten Sets; so überstehen sie das Speichern */
const pack = o => JSON.stringify(o, (k, v) => (v instanceof Set ? { $set: [...v] } : v));
const unpack = s => JSON.parse(s, (k, v) => (v && v.$set ? new Set(v.$set) : v));

const roadTime = pl => Math.min(50, 3 + pl.E.reduce((t, e) => t + DAY[pl.cls] * (e[3] < 0 ? 2.5 : e[3] > 0 ? 1.5 : 1), 0)); /* Tunnel und Brücken dauern länger */
const nodeTime = pl => 5 + 1.6 * Math.sqrt(T[pl.type].cost);

class Works {
  constructor(game) {
    this.g = game; this.jobs = []; this.wrecks = []; this.hist = new Map(); this.uid = 1; this.warming = false; this.cool = 0;
    this.edges = new Map(); this.levels = new Map(); this.cells = new Set(); this.owner = new Map();
  }
  /* ---- Baustellen ---- */
  add(kind, pl) {
    const time = kind === 'road' ? roadTime(pl) : nodeTime(pl);
    const j = { id: this.uid++, kind, pl, time, left: time, rate: 1 };
    this.jobs.push(j); this.index(); return j;
  }
  /* welche Felder und Kanten sind gerade in Arbeit? */
  index() {
    const g = this.g; this.edges.clear(); this.levels.clear(); this.cells.clear(); this.owner.clear();
    for (const j of this.jobs) {
      const pl = j.pl;
      if (j.kind === 'road') {
        const deep = new Map(); /* Tunnel stören oben nur an den Portalen */
        for (const [x, y, d, lv] of pl.E) { this.edges.set(g.net.ek(x, y, d), j); this.levels.set(g.net.ek(x, y, d), lv || 0); for (const k of [g.key(x, y), g.key(x + DX[d], y + DY[d])]) if (lv < 0) deep.set(k, (deep.get(k) || 0) + 1); else this.cells.add(k); }
        for (const [k, n] of deep) if (n === 1) this.cells.add(k);
      }
      else { const R = T[pl.type].R; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const k = g.key(pl.x + x, pl.y + y); this.cells.add(k); if (R) this.owner.set(k, pl); } }
    }
  }
  /* Tempo in Baustellen begrenzen; nach jedem Umbau neu setzen */
  mark() {
    const g = this.g;
    for (const L of g.net.links) for (const D of L.d) for (const p of D.P) p.w = this.cells.has(g.key(Math.round(p.x / CELL), Math.round(p.y / CELL)));
    for (const J of g.net.nodes.values()) J.wk = T[J.type].R && J.place ? this.owner.has(g.key(J.x, J.y)) : this.cells.has(g.key(J.x, J.y));
  }
  at(x, y) {
    const n = this.jobs.find(j => j.kind === 'node' && Math.max(Math.abs(j.pl.x - x), Math.abs(j.pl.y - y)) <= T[j.pl.type].R); if (n) return n;
    for (const j of this.jobs) if (j.kind === 'road') {
      const t = j.pl.E.filter(([u, v, d]) => u === x && v === y || u + DX[d] === x && v + DY[d] === y).length;
      if (t >= 2 || t && !this.g.net.road(x, y)) return j;
    }
    return null;
  }
  /* Liegt im Bauplatz eines Knotens schon eine andere Baustelle? */
  blocks(x, y, R) {
    const g = this.g;
    for (let v = y - R; v <= y + R; v++) for (let u = x - R; u <= x + R; u++) {
      if (this.owner.has(g.key(u, v))) return true;
      for (let d = 0; d < 4; d++) {
        if (!this.edges.has(g.net.ek(u, v, d))) continue;
        if (!R || u !== x + DX[d] * R || v !== y + DY[d] * R) return true; /* nur Straßen, die an einem Arm ansetzen, stören nicht */
      }
    }
    return this.jobs.some(j => j.kind === 'node' && !T[j.pl.type].R && Math.max(Math.abs(j.pl.x - x), Math.abs(j.pl.y - y)) <= R);
  }
  /* nachts ist wenig los, da geht es doppelt so schnell; Sonderschicht verdreifacht */
  pace(j) { return j.rate * (this.g.isNight() ? 2 : 1); }
  rushCost(j) { return Math.max(5, Math.round(j.pl.cost * 0.4 * j.left / j.time)); }
  rush(j) { this.g.pay(this.rushCost(j)); j.rate = 3; }
  cancel(j) { this.jobs = this.jobs.filter(q => q !== j); if (!this.g.sandbox) this.g.money += Math.round(j.pl.cost * 0.5); this.index(); this.g.changed(); }
  finish(j) {
    this.jobs = this.jobs.filter(q => q !== j); this.index();
    if (j.kind === 'road') this.g.applyRoad(j.pl); else { this.hist.delete(this.g.key(j.pl.x, j.pl.y)); this.g.applyJunction(j.pl); }
    this.g.events.push({ k: 'built', name: j.kind === 'road' ? CLS[j.pl.cls].name : T[j.pl.type].name });
  }
  snap() { return this.jobs.map(j => ({ ...j })); }
  restore(s) { this.jobs = s; this.index(); }

  /* ---- Unfälle ---- */
  /* Gefahr aus der Bauform: jeder ungesicherte Kreuzungspunkt zählt, schnelle zählen mehr */
  danger(J) {
    if (J.dg !== undefined) return J.dg;
    const speed = (P, s) => (P.find(p => p.s >= s) || P[P.length - 1]).v;
    const group = (m, s) => { let q = null; for (const h of m.holds) if (h.g && h.s <= s + 0.5) q = h.g; return q; };
    let sum = 0;
    for (const m of J.mv) {
      m.rk = [];
      for (const z of m.zones) {
        if (z.kind === 'div') continue;
        let f = z.kind === 'merge' ? 0.12 : 1; const a = group(m, z.a0), b = group(z.n, z.b0);
        if (a && b) { const pa = a.replace('>', ''), pb = b.replace('>', ''); if (!a.endsWith('>') && !b.endsWith('>') && !J.phases.some(p => p.includes(pa) && p.includes(pb))) continue; f *= 0.45; }
        else if (J.type === 'rvl') f *= 1.25; else if (J.stop) f *= 0.4; else f *= T[J.type].group === 'grade' ? 0.7 : 0.45;
        const v = (speed(m.P, z.a0) + speed(z.n.P, z.b0)) / 2, w = f * (v / 18) ** 2;
        m.rk.push({ z, w }); sum += w;
      }
    }
    return J.dg = J.mv.length ? sum / J.mv.length : 0;
  }
  level(J) { const d = this.danger(J); return d < 0.75 ? 0 : d < 2.3 ? 1 : 2; }
  /* Fahrzeug fährt in einen Knoten ein: mit wem könnte es krachen? */
  enter(c, m) {
    c.crash = null; if (this.warming || this.cool > 0 || this.wrecks.length > 2 || this.g.time < 40) return;
    if (T[m.J.type].hidden) return; this.danger(m.J); let r = 0; const hot = [];
    for (const q of m.rk) if (q.z.n.cars.length || q.z.n.app.length) { r += q.w; hot.push(q); }
    if (!r || Math.random() > r * Works.RATE * (m.J.wk ? 1.5 : 1) * (this.g.biz ? this.g.biz.safe(m.J) : 1)) return;
    let p = Math.random() * r; const q = hot.find(h => (p -= h.w) <= 0) || hot[0]; c.crash = (q.z.a0 + q.z.a1) / 2;
  }
  hit(c) {
    const J = c.m.J, s = Math.random() < 0.3 ? 22 : 13, cars = [c]; c.crash = null; let bd = 15, o = null;
    for (const m of J.mv) for (const q of m.cars) if (q !== c && !q.wreck && Math.abs(q.z - c.z) < 0.5) { const d = Math.hypot(q.x - c.x, q.y - c.y); if (d < bd) { bd = d; o = q; } }
    if (o) cars.push(o);
    for (const q of cars) { q.wreck = true; q.v = 0; q.tilt = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.6); }
    const g = this.g, k = g.key(J.x, J.y), h = this.hist.get(k) || { n: 0, t: [] }; h.n++; h.t = h.t.filter(t => g.time - t < SPAN); h.t.push(g.time); this.hist.set(k, h);
    this.wrecks.push({ cars, left: s, time: s, x: c.x, y: c.y, h: c.h, J }); this.cool = 5;
    g.sat = Math.max(0, g.sat - 2); if (!g.sandbox) { const f = Math.min(g.money, FEE); g.money -= f; if (g.biz) g.biz.book('raeumen', -f); }
    g.events.push({ k: 'crash', J, fee: FEE, n: [...this.hist.values()].reduce((a, q) => a + q.n, 0), spot: h.t.length === SPOT });
  }
  count(J) { const h = this.hist.get(this.g.key(J.x, J.y)); return h ? h.n : 0; }
  spot(J) { const h = this.hist.get(this.g.key(J.x, J.y)); return !!h && h.t.filter(t => this.g.time - t < SPAN).length >= SPOT; }

  tick(dt) {
    if (this.cool > 0) this.cool -= dt;
    for (const j of [...this.jobs]) { j.left -= dt * this.pace(j); if (j.left <= 0) this.finish(j); }
    let done = false;
    for (const w of this.wrecks) { w.left -= dt; if (w.left <= 0 || w.cars.every(c => c.gone)) { done = true; w.left = 0; for (const c of w.cars) if (!c.gone) this.g.tr.finish(c, null); } }
    if (done) this.wrecks = this.wrecks.filter(w => w.left > 0);
  }
  save() { return { j: pack(this.jobs), h: [...this.hist] }; }
  load(o) { this.jobs = o ? unpack(o.j) : []; this.hist = new Map(o ? o.h : []); this.uid = 1 + Math.max(0, ...this.jobs.map(j => j.id)); this.wrecks = []; this.index(); }
}
Works.RATE = 0.007;
Works.LEVEL = ['niedrig', 'mittel', 'hoch'];
const api = { Works, roadTime, nodeTime };
if (typeof module !== 'undefined') module.exports = api; else root.WORKS = api;
})(this);
