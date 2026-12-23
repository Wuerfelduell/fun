/* Eisphysik von Stockfinster. Kein DOM, läuft auch in Node.
   x: quer (0 = Mitte), y: vom Abschuss (0) zum Haus, eine Einheit = Radius eines normalen Stocks.
   Kein Zufall und keine echte Zeit: gleiche Lage, gleicher Schuss, gleiches Ergebnis. Darauf baut der Bot. */
(function (root) {
  'use strict';
  const DT = 1 / 120, HALF = 8, BACK = 57, LINE = 33, HOUSE = { x: 0, y: 46, r: 6.5 }, FRICTION = 7, CURL = 1.7, DAUBE_R = 0.62;
  const TYPES = {
    normal: { name: 'Normal', r: 1, m: 1, e: 0.8 },
    dick: { name: 'Dicker', r: 1.32, m: 3, e: 0.7 },
    pick: { name: 'Picker', r: 1, m: 1.1, e: 0.1 },   // klebt fest, sobald er liegt oder jemanden berührt
  };
  /** Zugkraft 0..1 zu Tempo. Ausgerollt wären das 10 bis 100 Einheiten, das Haus liegt bei gut der Hälfte. */
  const speed = p => Math.sqrt(2 * FRICTION * (10 + 90 * Math.pow(Math.max(0, Math.min(1, p)), 1.6)));

  class World {
    /** ice: { glide, wind, snow, holes, posts, treats: je [{x, y, r}] }, alles freiwillig. sides: zu welcher Seite Spieler i gehört (Teams) */
    constructor(daube, ice, sides) {
      this.ice = ice || {}; this.tick = 0; this.stocks = []; this.events = []; this.quiet = false;
      this.sides = sides || [0, 1, 2, 3, 4, 5]; this.treats = (this.ice.treats || []).map(t => ({ ...t, by: -1 }));
      this.daube = { x: daube.x, y: daube.y, vx: 0, vy: 0, r: DAUBE_R, m: 0.16, e: 0.2, daube: true, state: 'on', t: 0, fx: 0, fy: 0, tx: 0, ty: 0 };
    }
    clone() {
      const w = Object.create(World.prototype); w.ice = this.ice; w.tick = this.tick; w.events = []; w.quiet = true; w.sides = this.sides; w.treats = this.treats.map(t => ({ ...t }));
      w.stocks = this.stocks.filter(s => s.state === 'on').map(s => ({ ...s })); w.daube = { ...this.daube }; return w;
    }
    emit(type, b, power, other) { if (!this.quiet) this.events.push({ type, b, x: b.x, y: b.y, power: power || 0, other }); }
    /** spin: Drall, -1 zieht nach links, 1 nach rechts */
    shoot(p, type, angle, power, spin) {
      const T = TYPES[type], v = speed(power);
      const s = { p, type, x: 0, y: 0, vx: Math.sin(angle) * v, vy: Math.cos(angle) * v, r: T.r, m: T.m, e: T.e, stuck: false, state: 'on', t: 0, a: 0, w: spin ? spin * 9 : 0.6, spin: spin || 0, v0: v, shot: true };
      this.stocks.push(s); this.emit('schuss', s, power); return s;
    }
    moving(b) { return b.vx !== 0 || b.vy !== 0; }
    get calm() { return this.daube.state === 'on' && !this.moving(this.daube) && this.stocks.every(s => s.state === 'weg' || (s.state === 'on' && !this.moving(s))); }

    step() {
      this.tick++; const D = this.daube;
      for (const s of this.stocks) if (s.state === 'on') this.slide(s); else if (s.state !== 'weg') this.gone(s);
      if (D.state === 'on') this.slide(D); else this.fly(D);
      const L = this.stocks; // stehende Paare kosten nichts
      for (let i = 0; i < L.length; i++) {
        if (L[i].state !== 'on') continue;
        for (let j = i + 1; j < L.length; j++) if (L[j].state === 'on') this.pair(L[i], L[j]);
        if (D.state === 'on') this.pair(L[i], D);
      }
    }
    slide(b) {
      const v = Math.hypot(b.vx, b.vy); if (b.w) { b.a += b.w * DT; b.w *= 1 - 0.7 * DT; }
      if (!v) return;
      const I = this.ice; let a = FRICTION / (I.glide || 1) * (b.daube ? 2 : b.stuck ? 4 : 1);
      if (I.snow) for (const z of I.snow) if ((b.x - z.x) ** 2 + (b.y - z.y) ** 2 < z.r * z.r) { a *= 2.2; break; }
      if (v <= a * DT) { b.vx = b.vy = 0; b.w = 0; if (b.type === 'pick') b.stuck = true; return; }
      b.vx -= b.vx / v * a * DT; b.vy -= b.vy / v * a * DT;
      if (I.wind && !b.stuck) b.vx += I.wind * DT;
      if (b.spin) { const k = b.spin * CURL * (1 - 0.6 * v / b.v0) * DT, vx = b.vx, vy = b.vy; b.vx += vy / v * k; b.vy -= vx / v * k; } // langsamer dreht er stärker ein
      b.x += b.vx * DT; b.y += b.vy * DT;
      if (I.holes) for (const h of I.holes) if (Math.hypot(b.x - h.x, b.y - h.y) < h.r) { b.daube ? this.flee(b) : this.leave(b, 'nass'); return; }
      if (I.posts) for (const q of I.posts) this.bounce(b, q);
      if (b.shot) for (const q of this.treats) if (q.by < 0 && Math.hypot(b.x - q.x, b.y - q.y) < b.r + q.r) { q.by = b.p; this.emit('krapfen', b, 0, q); }
      if (b.daube) { if (Math.hypot(b.x - HOUSE.x, b.y - HOUSE.y) > HOUSE.r) this.flee(b); }
      else if (Math.abs(b.x) > HALF || b.y > BACK || b.y < -4) this.leave(b, 'schnee');
    }
    /** Bierfassl: steht fest, wirft alles zurück */
    bounce(b, q) {
      const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy) || 0.001, R = b.r + q.r; if (d >= R) return;
      const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x += nx * (R - d); b.y += ny * (R - d); if (vn >= 0) return;
      const j = -(1 + (b.type === 'pick' ? 0.1 : 0.82)) * vn; b.vx += nx * j; b.vy += ny * j; b.spin = 0; b.fassl = true; if (b.type === 'pick') b.stuck = true; this.emit('fassl', b, -vn / 25, q);
    }
    leave(b, how) { b.state = how; b.t = 0; this.emit(how, b, Math.hypot(b.vx, b.vy) / 25); }
    gone(b) {
      b.t += DT; const k = b.state === 'nass' ? 0.9 : 0.93; b.vx *= k; b.vy *= k; b.x += b.vx * DT; b.y += b.vy * DT;
      if (b.t > 0.8) { b.state = 'weg'; b.vx = b.vy = 0; }
    }
    /** Die Daube verlässt das Haus (oder fällt ins Loch) und flattert zurück in die Mitte. */
    flee(d) { this.hop(d, this.free(), 'flug'); }
    hop(d, to, how) { d.state = 'fliegt'; d.t = 0; d.fx = d.x; d.fy = d.y; d.vx = d.vy = 0; [d.tx, d.ty] = to; this.emit(how || 'hupf', d); }
    fly(d) {
      d.t += DT / 1.1; const u = Math.min(1, d.t), k = u * u * (3 - 2 * u);
      if (u > 0.6 && !this.isFree(d.tx, d.ty)) [d.tx, d.ty] = this.free();
      d.x = d.fx + (d.tx - d.fx) * k; d.y = d.fy + (d.ty - d.fy) * k;
      if (u >= 1) { d.x = d.tx; d.y = d.ty; d.state = 'on'; this.emit('landung', d); }
    }
    isFree(x, y) {
      return this.stocks.every(s => s.state !== 'on' || Math.hypot(s.x - x, s.y - y) > s.r + DAUBE_R + 0.05)
        && !(this.ice.posts || []).some(h => Math.hypot(h.x - x, h.y - y) < h.r + DAUBE_R + 0.05)
        && !(this.ice.holes || []).some(h => Math.hypot(h.x - x, h.y - y) < h.r + 0.7);
    }
    free() {
      for (let r = 0; r < 6; r += 0.4) for (let k = 0; k < (r ? 14 : 1); k++) {
        const x = HOUSE.x + Math.sin(k * 2.399) * r, y = HOUSE.y - Math.cos(k * 2.399) * r; if (this.isFree(x, y)) return [x, y];
      }
      return [HOUSE.x, HOUSE.y];
    }
    pair(a, b) {
      const dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 >= R * R) return;
      const ma = this.moving(a), mb = this.moving(b); if (!ma && !mb) return;
      const d = Math.sqrt(d2) || 0.001, nx = dx / d, ny = dy / d, sum = a.m + b.m, o = R - d;
      a.x -= nx * o * b.m / sum; a.y -= ny * o * b.m / sum; b.x += nx * o * a.m / sum; b.y += ny * o * a.m / sum;
      const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vn >= 0) return;
      const j = -(1 + Math.min(a.e, b.e)) * vn * a.m * b.m / sum;
      const vt = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx;
      a.vx -= nx * j / a.m; a.vy -= ny * j / a.m; b.vx += nx * j / b.m; b.vy += ny * j / b.m;
      if (!b.daube) { a.w = (a.w || 0) + vt * 0.25; b.w = (b.w || 0) + vt * 0.25; }
      a.spin = b.spin = 0; a.hit = true; b.hit = true;
      for (const s of [a, b]) if (s.type === 'pick' && !(s === a ? b : a).daube) s.stuck = true;
      this.emit(b.daube ? 'daube' : 'klack', a, -vn / 25, b);
    }
    /** Nach dem Schuss: was vor der Linie liegen blieb, kommt weg. Gibt die entfernten Stöcke zurück. */
    clearShort() { const out = this.stocks.filter(s => s.state === 'on' && s.y < LINE); out.forEach(s => { s.state = 'weg'; }); return out; }
    /** Abstand Stockrand zu Daube, sortiert. */
    ranking() { const D = this.daube; return this.stocks.filter(s => s.state === 'on' && s.y >= LINE).map(s => ({ s, d: Math.max(0, Math.hypot(s.x - D.x, s.y - D.y) - s.r) })).sort((a, b) => a.d - b.d); }
    /** Wertung: der beste Stock zählt 3, jeder weitere derselben Seite vor dem ersten fremden 2. p ist die Seite. */
    result() {
      const R = this.ranking(); if (!R.length) return { p: -1, points: 0, stones: [], limit: 0 };
      const S = this.sides, p = S[R[0].s.p], k = R.findIndex(q => S[q.s.p] !== p), stones = k < 0 ? R : R.slice(0, k);
      return { p, points: 1 + 2 * stones.length, stones, limit: k < 0 ? stones[stones.length - 1].d + 0.4 : R[k].d };
    }
  }
  const api = { DT, HALF, BACK, LINE, HOUSE, FRICTION, DAUBE_R, TYPES, World, speed };
  root.Eis = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
