/* Stapel-Physik: macht aus den Konturen feste Körper (planck.js, Box2D) und
   führt den Turm. Läuft ohne Browser, damit Bot und Tests dieselbe Welt nutzen. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined';
  const pl = node ? require('./lib/planck.min.js') : root.planck;
  const ANIMALS = node ? require('./animals.js') : root.ANIMALS;
  const U = 0.01;                       // Zeichnung -> Meter
  const STEP = 1 / 60;
  const DECK = 2.35;                    // halbe Breite des Decks
  const WATER = 1.75;                   // Wasserlinie unter dem Deck

  // ---- Kontur -----------------------------------------------------------
  // Jede Ecke wird mit einer quadratischen Kurve gerundet.
  function corners(pts) {
    const n = pts.length;
    return pts.map((p, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const ra = Math.min(p[2] || 0, da / 2), rb = Math.min(p[2] || 0, db / 2);
      return { in: [p[0] + (a[0] - p[0]) * ra / da, p[1] + (a[1] - p[1]) * ra / da], c: p,
               out: [p[0] + (b[0] - p[0]) * rb / db, p[1] + (b[1] - p[1]) * rb / db], r: Math.max(ra, rb) };
    });
  }
  function flatten(pts) {
    const out = [];
    for (const k of corners(pts)) {
      const m = k.r < 5 ? 1 : k.r < 18 ? 2 : 4;
      for (let i = 0; i <= m; i++) {
        const t = i / m, s = 1 - t;
        out.push([s * s * k.in[0] + 2 * s * t * k.c[0] + t * t * k.out[0], s * s * k.in[1] + 2 * s * t * k.c[1] + t * t * k.out[1]]);
      }
    }
    // doppelte und fast gerade Punkte weglassen
    let ch = true;
    while (ch) {
      ch = false;
      for (let i = 0; i < out.length; i++) {
        const a = out[(i + out.length - 1) % out.length], p = out[i], b = out[(i + 1) % out.length];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
        const d = Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L;
        if (Math.hypot(p[0] - a[0], p[1] - a[1]) < 1.5 || d < 0.35) { out.splice(i, 1); ch = true; break; }
      }
    }
    return out;
  }
  // für die Physik reicht eine gröbere Kontur (höchstens 1,8 cm daneben), das spart viel Rechenzeit
  function simplify(pts, tol) {
    const run = (a, b) => {
      let m = 0, k = -1; const [ax, ay] = pts[a], [bx, by] = pts[b % pts.length], L = Math.hypot(bx - ax, by - ay) || 1e-6;
      for (let i = a + 1; i < b; i++) { const p = pts[i], d = Math.abs((bx - ax) * (ay - p[1]) - (ax - p[0]) * (by - ay)) / L; if (d > m) { m = d; k = i; } }
      return m > tol ? [...run(a, k), ...run(k, b)] : [pts[a]];
    };
    let far = 0, md = 0; pts.forEach((p, i) => { const d = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]); if (d > md) { md = d; far = i; } });
    return [...run(0, far), ...run(far, pts.length)];
  }
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  function area(p) { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
  function centroid(p) {
    let x = 0, y = 0, s = 0;
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], k = a[0] * b[1] - b[0] * a[1]; s += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; }
    return [x / (3 * s), y / (3 * s)];
  }

  // Ohren abschneiden, danach Dreiecke zu konvexen Stücken verschmelzen
  function convexParts(poly) {
    if (area(poly) < 0) poly = poly.slice().reverse();
    const V = poly, idx = V.map((_, i) => i), tris = [];
    const inside = (p, a, b, c) => cross(a, b, p) >= -1e-9 && cross(b, c, p) >= -1e-9 && cross(c, a, p) >= -1e-9;
    let guard = 0;
    while (idx.length > 3 && guard++ < 5000) {
      let best = -1, bestQ = -1;
      for (let i = 0; i < idx.length; i++) {
        const ia = idx[(i + idx.length - 1) % idx.length], ib = idx[i], ic = idx[(i + 1) % idx.length];
        const a = V[ia], b = V[ib], c = V[ic], k = cross(a, b, c);
        if (k <= 1e-6) continue;
        if (idx.some(j => j !== ia && j !== ib && j !== ic && inside(V[j], a, b, c))) continue;
        const l = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(c[0] - b[0], c[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1]));
        const q = k / (l * l);          // dicke Dreiecke zuerst
        if (q > bestQ) { bestQ = q; best = i; }
      }
      if (best < 0) break;
      const n = idx.length;
      tris.push([idx[(best + n - 1) % n], idx[best], idx[(best + 1) % n]]);
      idx.splice(best, 1);
    }
    tris.push(idx.slice());
    let parts = tris;
    const isConvex = q => q.every((_, i) => cross(V[q[i]], V[q[(i + 1) % q.length]], V[q[(i + 2) % q.length]]) >= -1e-6);
    let merged = true;
    while (merged) {
      merged = false;
      outer: for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
        const A = parts[i], B = parts[j];
        for (let e = 0; e < A.length; e++) {
          const a = A[e], b = A[(e + 1) % A.length];
          const f = B.findIndex((v, k) => v === b && B[(k + 1) % B.length] === a);
          if (f < 0) continue;
          const M = [];
          for (let k = 1; k <= A.length; k++) M.push(A[(e + k) % A.length]);
          for (let k = 2; k < B.length; k++) M.push(B[(f + k) % B.length]);
          if (M.length <= 8 && isConvex(M)) { parts[i] = M; parts.splice(j, 1); merged = true; break outer; }
        }
      }
    }
    return parts.map(q => q.map(i => V[i]));
  }

  // fertige Formen, einmal normal und einmal gespiegelt
  const FORMS = ANIMALS.map(def => {
    const flat = flatten(def.body), rough = simplify(flat, 1.8), c = centroid(flat);
    const make = s => {
      const hull = flat.map(p => [(p[0] - c[0]) * U * s, (p[1] - c[1]) * U]);
      const parts = convexParts(rough.map(p => [(p[0] - c[0]) * U * s, (p[1] - c[1]) * U])).filter(q => Math.abs(area(q)) > 1e-4);
      return { hull, parts };
    };
    return { def, c, area: Math.abs(area(flat)) * U * U, sides: [make(1), make(-1)] };
  });

  // Ausdehnung einer gedrehten Figur
  function extent(kind, flip, ang) {
    const h = FORMS[kind].sides[flip ? 1 : 0].hull, c = Math.cos(ang), s = Math.sin(ang);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of h) {
      const x = p[0] * c - p[1] * s, y = p[0] * s + p[1] * c;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x0, x1, y0, y1 };
  }

  class Tower {
    constructor() {
      this.world = new pl.World({ gravity: new pl.Vec2(0, 11), allowSleep: true });
      const deck = this.world.createBody();
      deck.createFixture(new pl.Polygon([new pl.Vec2(-DECK, 0), new pl.Vec2(DECK, 0), new pl.Vec2(DECK - 0.12, 0.45), new pl.Vec2(-DECK + 0.12, 0.45)]), { friction: 0.85, restitution: 0 });
      // Bordwand: glatt und nach innen geneigt, damit alles daran ins Wasser rutscht
      deck.createFixture(new pl.Polygon([new pl.Vec2(-DECK + 0.12, 0.45), new pl.Vec2(DECK - 0.12, 0.45), new pl.Vec2(DECK - 0.5, 2.4), new pl.Vec2(-DECK + 0.5, 2.4)]), { friction: 0.05, restitution: 0 });
      this.items = []; this.fallen = []; this.onHit = null;
      this.world.on('post-solve', (ct, imp) => {
        if (!this.onHit) return;
        const f = Math.max(imp.normalImpulses[0] || 0, imp.normalImpulses[1] || 0);
        if (f > 0.35) this.onHit(f, ct.getFixtureA().getBody(), ct.getFixtureB().getBody());
      });
    }
    add(kind, flip, x, y, ang, still) {
      const b = this.world.createBody({ type: 'dynamic', position: new pl.Vec2(x, y), angle: ang, angularDamping: 2.2, linearDamping: 0.15, bullet: !still });
      for (const q of FORMS[kind].sides[flip ? 1 : 0].parts)
        b.createFixture(new pl.Polygon(q.map(p => new pl.Vec2(p[0], p[1]))), { density: 1, friction: 1, restitution: 0 });
      const it = { kind, flip, body: b, px: x, py: y, pa: ang, x, y, a: ang };
      this.items.push(it);
      return it;
    }
    step() {
      for (const it of this.items) { it.px = it.x; it.py = it.y; it.pa = it.a; }
      this.world.step(STEP, 10, 6);
      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i], p = it.body.getPosition();
        it.x = p.x; it.y = p.y; it.a = it.body.getAngle();
        if (it.y > WATER) { this.items.splice(i, 1); this.fallen.push(it); it.v = it.body.getLinearVelocity().y; this.world.destroyBody(it.body); it.body = null; }
      }
    }
    quiet() { return this.items.every(it => !it.body.isAwake()); }
    still(v) { return this.items.every(it => it.body.getLinearVelocity().length() < v && Math.abs(it.body.getAngularVelocity()) < v); }
    freeze() { for (const it of this.items) { it.body.setLinearVelocity(new pl.Vec2(0, 0)); it.body.setAngularVelocity(0); it.body.setAwake(false); } }
    // höchster Punkt über dem Deck, in Metern (positiv)
    height() {
      let t = 0;
      for (const it of this.items) t = Math.min(t, it.y + extent(it.kind, it.flip, it.a).y0);
      return -t;
    }
    copy() {
      const t = new Tower();
      for (const it of this.items) { const c = t.add(it.kind, it.flip, it.x, it.y, it.a, true); c.body.setAwake(false); }
      return t;
    }
  }

  const GAP = 0.6;                     // Abstand zwischen Turm und hängendem Tier
  function hangY(height, kind, flip, ang) { return -height - GAP - extent(kind, flip, ang).y1; }

  // ---- Bot --------------------------------------------------------------
  // Probiert Würfe in einer Kopie des Turms aus und nimmt den ruhigsten.
  // Erst streut er breit, dann verfeinert er seinen besten Wurf.
  class Bot {
    constructor(tower, kind, flip, rnd, tries) {
      this.t = tower; this.kind = kind; this.flip = flip; this.rnd = rnd; this.h = tower.height();
      this.best = null; this.run = null; this.left = tries; this.wide = Math.ceil(tries * 0.6);
    }
    plan() {
      const r = this.rnd, turn = [Math.PI / 2, -Math.PI / 2, Math.PI, 0.35, -0.35];
      if (this.left > 0 && this.wide-- <= 0 && this.best && this.best.s < 900)
        return { x: this.best.x + (r() - 0.5) * 0.7, a: this.best.a + (r() - 0.5) * 0.3 };
      return { x: (r() * 2 - 1) * 1.6, a: r() < 0.55 ? 0 : turn[Math.floor(r() * turn.length)] };
    }
    // rechnet höchstens ms Millisekunden, true = fertig
    think(ms) {
      const end = Date.now() + ms;
      do {
        let q = this.run;
        if (!q) {
          if (this.left-- <= 0) return true;
          const p = this.plan(), t = this.t.copy(), it = t.add(this.kind, this.flip, p.x, hangY(this.h, this.kind, this.flip, p.a), p.a);
          q = this.run = { p, t, it, n: 0, was: t.items.map(i => [i, i.x, i.y]) };
        }
        for (let k = 0; k < 6; k++) {
          q.t.step(); q.n++;
          if (q.t.fallen.length || q.n >= 200 || (q.n > 50 && q.t.quiet())) { this.rate(q); this.run = null; break; }
        }
      } while (Date.now() < end);
      return false;
    }
    rate({ p, t, it, was }) {
      let s = 1000;
      if (!t.fallen.length) {
        let mv = 0;
        for (const [i, x, y] of was) if (i !== it) mv += Math.hypot(i.x - x, i.y - y);
        s = t.height() * 1.2 + mv * 1.5 + Math.abs(it.x) * 0.5 + (t.quiet() ? 0 : t.still(0.1) ? 1 : 5);
      }
      if (!this.best || s < this.best.s) this.best = { x: p.x, a: p.a, s };
    }
  }

  const api = { FORMS, Tower, Bot, corners, extent, hangY, STEP, DECK, WATER, GAP, U };
  root.Stack = api;
  if (node) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
