/* Stapel-Physik: macht aus den Konturen feste Körper (planck.js, Box2D) und
   führt den Turm. Läuft ohne Browser, damit Bot und Tests dieselbe Welt nutzen. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined';
  const pl = node ? require('./lib/planck.min.js') : root.planck;
  const ANIMALS = node ? require('./animals.js') : root.ANIMALS;
  const U = 0.01;                       // Zeichnung -> Meter
  const STEP = 1 / 60;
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

  // ---- Unterlagen -------------------------------------------------------
  // polys: feste Stücke, spans: wo man stapeln kann, period: alle wie viele Züge eine Welle kommt
  const box = (x0, x1, y0, y1, in0) => [[x0, y0], [x1, y0], [x1 - (in0 || 0), y1], [x0 + (in0 || 0), y1]];
  const MAPS = {
    arche: { name: 'Arche', text: 'Breites Deck, gut zum Anfangen', spans: [[-2.35, 2.35]],
      polys: [box(-2.35, 2.35, 0, 0.45, 0.12), box(-2.23, 2.23, 0.45, 2.4, 0.4)] },
    floesse: { name: 'Zwei Flöße', text: 'In der Mitte ist ein Loch', spans: [[-2.75, -0.7], [0.7, 2.75]],
      polys: [box(-2.75, -0.7, 0, 0.42), box(0.7, 2.75, 0, 0.42), box(-2.45, -1, 0.42, 2.2, 0.1), box(1, 2.45, 0.42, 2.2, 0.1)] },
    nuss: { name: 'Nussschale', text: 'Klein, aber mit hohem Rand', spans: [[-1.5, 1.5]],
      polys: [[[-0.75, 0], [0.75, 0], [0.7, 0.5], [-0.7, 0.5]], [[-1.95, -0.62], [-1.78, -0.7], [-0.75, 0], [-0.7, 0.5], [-1.45, 0.3]], [[1.95, -0.62], [1.78, -0.7], [0.75, 0], [0.7, 0.5], [1.45, 0.3]], box(-1.2, 1.2, 0.4, 2.2, 0.4)] },
    scholle: { name: 'Eisscholle', text: 'Alles rutscht', fric: 0.05, spans: [[-2.5, 2.5]],
      polys: [[[-2.65, -0.16], [0, 0], [0, 0.6], [-2.4, 0.5]], [[2.65, -0.16], [0, 0], [0, 0.6], [2.4, 0.5]], box(-2.2, 2.2, 0.5, 2.4, 0.3)] },
    kutter: { name: 'Kutter', text: 'Alle paar Züge kommt eine Welle', spans: [[-2.3, 2.3]], waves: true,
      polys: [box(-2.3, 2.3, 0, 0.45, 0.12), box(-2.18, 2.18, 0.45, 2.4, 0.5)] },
    wippe: { name: 'Wippe', text: 'Links und rechts im Gleichgewicht', spans: [[-2.35, 2.35]], plank: 2.5,
      polys: [[[0, 0.24], [0.5, 1.1], [-0.5, 1.1]], box(-1.5, 1.5, 1.1, 2.6, 0.4)] },
  };

  // Ausdehnung einer gedrehten Figur. p: { kind, flip, size }
  function extent(p, ang) {
    const h = FORMS[p.kind].sides[p.flip ? 1 : 0].hull, k = p.size || 1, c = Math.cos(ang) * k, s = Math.sin(ang) * k;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of h) {
      const x = q[0] * c - q[1] * s, y = q[0] * s + q[1] * c;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x0, x1, y0, y1 };
  }

  const V = (x, y) => new pl.Vec2(x, y);
  const WAVE = 3.6, SWING = 0.075;      // Dauer der Welle, stärkster Ausschlag

  class Tower {
    constructor(map) {
      this.id = map || 'arche'; this.map = MAPS[this.id];
      this.world = new pl.World({ gravity: V(0, 11), allowSleep: true });
      this.base = this.world.createBody({ type: this.map.waves ? 'kinematic' : 'static' });
      this.map.polys.forEach((q, i) => this.base.createFixture(new pl.Polygon(q.map(p => V(p[0], p[1]))), { friction: i < this.map.polys.length - 1 || this.map.spans.length > 1 && i < 2 ? this.map.fric || 0.85 : 0.05, restitution: 0 }));
      this.plank = null; this.wave = -1;
      if (this.map.plank) {
        const w = this.map.plank;
        this.plank = this.world.createBody({ type: 'dynamic', position: V(0, 0.12), angularDamping: 3 });
        this.plank.createFixture(new pl.Box(w, 0.12), { density: 1, friction: 1, restitution: 0 });
        this.world.createJoint(new pl.RevoluteJoint({ enableLimit: true, lowerAngle: -0.2, upperAngle: 0.2, enableMotor: true, maxMotorTorque: 10, motorSpeed: 0 }, this.base, this.plank, V(0, 0.24)));
      }
      this.items = []; this.fallen = []; this.glued = []; this.sticky = []; this.onHit = null;
      this.world.on('post-solve', (ct, imp) => {
        const f = Math.max(imp.normalImpulses[0] || 0, imp.normalImpulses[1] || 0), a = ct.getFixtureA().getBody(), b = ct.getFixtureB().getBody();
        if (f > 0 && this.glue && (a === this.glue.body || b === this.glue.body)) this.sticky.push([a, b, ct.getWorldManifold(null)]);
        if (f > 0.35 && this.onHit) this.onHit(f, a, b, ct);
      });
    }
    get tilt() { return this.plank ? this.plank.getAngle() : this.base.getAngle(); }
    add(p, x, y, ang, still) {
      const d = FORMS[p.kind].def, k = p.size || 1;
      const b = this.world.createBody({ type: 'dynamic', position: V(x, y), angle: ang, angularDamping: 1.8, linearDamping: 0.12, bullet: !still });
      for (const q of FORMS[p.kind].sides[p.flip ? 1 : 0].parts)
        b.createFixture(new pl.Polygon(q.map(c => V(c[0] * k, c[1] * k))), { density: d.dens || 1, friction: d.fric || 1, restitution: d.bounce || 0 });
      const it = { kind: p.kind, flip: p.flip, size: k, body: b, px: x, py: y, pa: ang, x, y, a: ang };
      b.setUserData(it);
      this.items.push(it);
      return it;
    }
    // klebt it an allem fest, was es in diesem Zug berührt
    weld(a, b, x, y) { this.glued.push({ a, b, x, y }); this.world.createJoint(new pl.WeldJoint({}, a ? a.body : this.plank || this.base, b.body, V(x, y))); }
    stick() {
      const it = this.glue;
      for (const [a, b, m] of this.sticky) {
        const o = (a === it.body ? b : a).getUserData() || null;
        if (!m || !m.points[0] || this.glued.filter(g => g.b === it).length > 3 || this.glued.some(g => g.b === it && g.a === o)) continue;
        this.weld(o, it, m.points[0].x, m.points[0].y);
        if (this.onStick) this.onStick(m.points[0].x, m.points[0].y);
      }
      this.sticky.length = 0;
    }
    startWave() { this.wave = 0; for (const i of this.items) i.body.setAwake(true); }
    swell(t) { return t >= WAVE || t < 0 ? 0 : SWING * Math.sin(t * 3.1) * Math.sin(Math.PI * t / WAVE); }
    step() {
      for (const it of this.items) { it.px = it.x; it.py = it.y; it.pa = it.a; }
      if (this.wave >= 0) {
        this.wave += STEP;
        this.base.setAngularVelocity((this.swell(this.wave) - this.base.getAngle()) / STEP);
        if (this.wave > WAVE + STEP) { this.wave = -1; this.base.setAngularVelocity(0); this.base.setTransform(V(0, 0), 0); }
      }
      if (this.plank && this.plank.isAwake()) this.plank.applyTorque(-130 * this.plank.getAngle(), false);
      this.world.step(STEP, 10, 6);
      if (this.sticky.length) this.stick();
      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i], p = it.body.getPosition();
        it.x = p.x; it.y = p.y; it.a = it.body.getAngle();
        if (it.y > WATER) {
          this.items.splice(i, 1); this.fallen.push(it); this.glued = this.glued.filter(g => g.a !== it && g.b !== it);
          if (this.glue === it) this.glue = null;
          this.world.destroyBody(it.body); it.body = null;
        }
      }
    }
    bodies() { const b = this.items.map(i => i.body); if (this.plank) b.push(this.plank); return b; }
    quiet() { return this.wave < 0 && this.bodies().every(b => !b.isAwake()); }
    still(v) { return this.wave < 0 && this.bodies().every(b => b.getLinearVelocity().length() < v && Math.abs(b.getAngularVelocity()) < v); }
    freeze() { this.glue = null; for (const b of this.bodies()) { b.setLinearVelocity(V(0, 0)); b.setAngularVelocity(0); b.setAwake(false); } }
    // unterwegs ins Wasser (wer nur an der Bordwand hängt, zählt nicht)
    falling() { return this.items.some(i => i.y > 0.5 && i.body.getLinearVelocity().length() > 0.3); }
    // Ist der Zug vorbei? t: Sekunden seit dem Loslassen
    settled(t) { return t > 0.5 && this.wave < 0 && ((!this.falling() && (this.quiet() || (t > 1.7 && this.still(0.03)) || (t > 4 && this.still(0.1)) || (t > 7 && this.still(0.2)))) || t > 12); }
    // höchster Punkt über dem Deck, in Metern (positiv)
    height() { let t = 0; for (const it of this.items) t = Math.min(t, it.y + extent(it, it.a).y0); return -t; }
    // berührt it den Kreis?
    touches(it, x, y, r) {
      const c = Math.cos(it.a) * it.size, s = Math.sin(it.a) * it.size;
      for (const q of FORMS[it.kind].sides[it.flip ? 1 : 0].hull) if (Math.hypot(it.x + q[0] * c - q[1] * s - x, it.y + q[0] * s + q[1] * c - y) < r) return true;
      for (let f = it.body.getFixtureList(); f; f = f.getNext()) if (f.testPoint(V(x, y))) return true;
      return false;
    }
    copy() {
      const t = new Tower(this.id), m = new Map();
      if (this.plank) { t.plank.setTransform(this.plank.getPosition(), this.plank.getAngle()); t.plank.setAwake(false); }
      for (const it of this.items) { const c = t.add(it, it.x, it.y, it.a, true); m.set(it, c); }
      for (const g of this.glued) t.weld(g.a ? m.get(g.a) : null, m.get(g.b), g.x, g.y);
      for (const c of t.items) c.body.setAwake(false);
      return t;
    }
  }

  const GAP = 0.6;                      // Abstand zwischen Turm und hängendem Tier
  function hangY(height, p, ang) { return -height - GAP - extent(p, ang).y1; }

  // ---- Bot --------------------------------------------------------------
  // Probiert Würfe in einer Kopie des Turms aus und nimmt den ruhigsten.
  // Erst streut er breit, dann verfeinert er seinen besten Wurf.
  class Bot {
    constructor(tower, piece, rnd, tries, gift) {
      this.t = tower; this.p = piece; this.rnd = rnd; this.gift = gift; this.h = tower.height();
      this.best = null; this.run = null; this.left = tries; this.wide = Math.ceil(tries * 0.6);
      this.top = tower.items.reduce((a, b) => !a || b.y < a.y ? b : a, null);
    }
    plan() {
      const r = this.rnd, turn = [Math.PI / 2, -Math.PI / 2, Math.PI, 0.35, -0.35], S = this.t.map.spans;
      if (this.wide-- <= 0 && this.best && this.best.s < 900) return { x: this.best.x + (r() - 0.5) * 0.7, a: this.best.a + (r() - 0.5) * 0.3 };
      const span = S[Math.floor(r() * S.length)];
      const x = this.top && r() < 0.35 ? this.top.x + (r() - 0.5) * 1.4 : S.length > 1 && r() < 0.3 ? (r() - 0.5) * 1.2 : span[0] + 0.5 + r() * (span[1] - span[0] - 1);
      return { x, a: r() < 0.55 ? 0 : turn[Math.floor(r() * turn.length)] };
    }
    // rechnet höchstens ms Millisekunden, true = fertig
    think(ms) {
      const end = Date.now() + ms;
      do {
        let q = this.run;
        if (!q) {
          if (this.left-- <= 0) return true;
          const p = this.plan(), t = this.t.copy(), it = t.add(this.p, p.x, hangY(this.h, this.p, p.a), p.a);
          q = this.run = { p, t, it, n: 0, got: false, was: t.items.map(i => [i, i.x, i.y]) };
        }
        for (let k = 0; k < 6; k++) {
          q.t.step(); q.n++;
          if (this.gift && !q.got && q.it.body && q.t.touches(q.it, this.gift.x, this.gift.y, 0.42)) q.got = true;
          if (q.t.fallen.length || q.n >= 200 || (q.n > 50 && q.t.quiet())) { this.rate(q); this.run = null; break; }
        }
      } while (Date.now() < end);
      return false;
    }
    rate({ p, t, it, was, got }) {
      let s = 1000;
      if (!t.fallen.length) {
        let mv = 0;
        for (const [i, x, y] of was) if (i !== it) mv += Math.hypot(i.x - x, i.y - y);
        s = t.height() * 1.2 + mv * 1.5 + Math.abs(it.x) * 0.4 + Math.abs(t.tilt) * 12 + (t.quiet() ? 0 : t.still(0.1) ? 1 : 5) - (got ? 1.6 : 0);
      }
      if (!this.best || s < this.best.s) this.best = { x: p.x, a: p.a, s };
    }
  }

  const api = { FORMS, MAPS, Tower, Bot, corners, extent, hangY, STEP, WATER, GAP, WAVE };
  root.Stack = api;
  if (node) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
