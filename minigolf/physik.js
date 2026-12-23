/* Ballphysik von Lochfraß. Kein DOM, läuft auch in Node. Einheiten: Bahn 360 × 600, Zeit in Sekunden.
   Alles Bewegte hängt nur an world.tick: gleiche Ausgangslage, gleicher Schlag, gleiches Ergebnis. Darauf baut der Bot. */
(function (root) {
  'use strict';
  const DT = 1 / 240, BALL = 7, HOLE = 14, WALL = 5;
  const HOLE_SPEED = 400;      // schneller springt der Ball über den Mund
  const V_MIN = 40, V_MAX = 820;
  const FLIGHT_G = 700, HILL_G = 900;
  const GROUND = { gras: [62, 0.5], eis: [11, 0.14], mehl: [420, 3], band: [420, 2], scheibe: [170, 1.2], brett: [62, 0.5], rampe: [30, 0.3], wind: [62, 0.5], sirup: [420, 3] };

  /* ---------- Bahn vorbereiten ---------- */
  /** Eckpunkte [x, y, Radius] zu einem Linienzug mit runden Ecken. */
  function rounded(pts, closed) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], r = p[2] || 0;
      if (!r || (!closed && (i === 0 || i === n - 1))) { out.push([p[0], p[1]]); continue; }
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let ux = a[0] - p[0], uy = a[1] - p[1], vx = b[0] - p[0], vy = b[1] - p[1];
      const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy); ux /= lu; uy /= lu; vx /= lv; vy /= lv;
      const half = Math.acos(Math.max(-1, Math.min(1, ux * vx + uy * vy))) / 2;
      const d = Math.min(r / Math.tan(half), lu * 0.5, lv * 0.5), rr = d * Math.tan(half);
      let mx = ux + vx, my = uy + vy; const lm = Math.hypot(mx, my); mx /= lm; my /= lm;
      const cx = p[0] + mx * rr / Math.sin(half), cy = p[1] + my * rr / Math.sin(half);
      const a0 = Math.atan2(p[1] + uy * d - cy, p[0] + ux * d - cx), a1 = Math.atan2(p[1] + vy * d - cy, p[0] + vx * d - cx);
      let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      const steps = Math.max(2, Math.ceil(Math.abs(da) * Math.sqrt(rr) * 0.9));
      for (let k = 0; k <= steps; k++) { const t = a0 + da * k / steps; out.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]); }
    }
    return out;
  }

  function build(def) {
    const L = { def, segs: [], posts: [], movers: def.movers || [], zones: def.zones || [], bumps: def.bumps || [], pipes: def.pipes || [], tee: def.tee };
    L.outlines = def.outlines.map(o => rounded(o, true));
    L.walls = (def.walls || []).map(w => rounded(w, false));
    L.blocks = (def.blocks || []).map(b => rounded(b.pts, true));
    const add = (pts, closed, low) => {
      for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
        if (l2 > 1e-6) L.segs.push({ ax: a[0], ay: a[1], dx, dy, l2, low });
      }
    };
    L.outlines.forEach(o => add(o, true, false)); L.walls.forEach(w => add(w, false, true)); L.blocks.forEach(b => add(b, true, true));
    (def.posts || []).forEach((p, i) => L.posts.push({ i, e: 0.72, ...p }));
    // Raster: je Zelle nur die Wände in der Nähe, das hält den Bot schnell
    L.grid = [];
    const C = 30;
    for (let gy = 0; gy < 21; gy++) for (let gx = 0; gx < 13; gx++) {
      const x = gx * C + C / 2, y = gy * C + C / 2;
      L.grid.push(L.segs.filter(s => distSeg(s, x, y) < BALL + WALL + 26));
    }
    return L;
  }
  function distSeg(s, x, y) {
    const t = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (y - s.ay) * s.dy) / s.l2));
    return Math.hypot(x - s.ax - s.dx * t, y - s.ay - s.dy * t);
  }

  function inShape(z, x, y) {
    if (z.r) return (x - z.x) ** 2 + (y - z.y) ** 2 < z.r * z.r;
    return x > z.x && x < z.x + z.w && y > z.y && y < z.y + z.h;
  }
  /** Oberste Zone an dieser Stelle; später eingetragene liegen oben. */
  function zoneAt(L, x, y) { for (let i = L.zones.length - 1; i >= 0; i--) if (inShape(L.zones[i], x, y)) return L.zones[i]; return null; }

  /** Höhe und Gefälle der Hügel. */
  function slope(L, x, y, out) {
    let h = 0, gx = 0, gy = 0;
    for (const b of L.bumps) {
      const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy);
      if (d >= b.r1) continue;
      if (d <= b.r0) { h += b.h; continue; }
      const t = (b.r1 - d) / (b.r1 - b.r0), s = t * t * (3 - 2 * t), ds = -6 * t * (1 - t) / (b.r1 - b.r0) * b.h;
      h += b.h * s; gx += ds * dx / d; gy += ds * dy / d;
    }
    out.h = h; out.x = gx; out.y = gy; return out;
  }

  /** Wo der Mund gerade ist. hop: 0 am Boden, sonst Sprunghöhe 0..1. */
  function holeAt(L, t) {
    const h = L.def.hole;
    if (!h.spots) return { x: h.x, y: h.y, hop: 0, spot: 0 };
    const k = Math.floor(t / h.every), f = t - k * h.every, a = h.spots[k % h.spots.length], b = h.spots[(k + 1) % h.spots.length];
    const J = 0.55, u = (f - (h.every - J)) / J;
    if (u <= 0) return { x: a[0], y: a[1], hop: 0, spot: k % h.spots.length, warn: Math.max(0, 1 + (f - (h.every - J)) / 0.7) };
    return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, hop: Math.sin(u * Math.PI), spot: k % h.spots.length };
  }

  /** Lage eines bewegten Hindernisses: Strecke a–b (bei Kugeln a = b), Dicke r, Geschwindigkeit. */
  function moverAt(m, t) {
    if (m.kind === 'pin') {
      const a = m.a0 + m.w * t, c = Math.cos(a) * m.len, s = Math.sin(a) * m.len;
      return { ax: m.x - c, ay: m.y - s, bx: m.x + c, by: m.y + s, r: m.r, a, w: m.w, cx: m.x, cy: m.y, vx: 0, vy: 0 };
    }
    if (m.kind === 'ring') return { ring: true, cx: m.x, cy: m.y, R: m.R, r: m.r, gap: m.gap, a: m.a0 + m.w * t, w: m.w, vx: 0, vy: 0 };
    const w = 2 * Math.PI / m.period, k = Math.sin(w * t + (m.phase || 0)), kv = Math.cos(w * t + (m.phase || 0)) * w;
    const x = m.x + m.dx * k, y = m.y + m.dy * k;
    const h = m.half || 0;
    return { ax: x - h, ay: y, bx: x + h, by: y, r: m.r, a: 0, w: 0, cx: x, cy: y, vx: m.dx * kv, vy: m.dy * kv };
  }

  /** Windstärke 0..1, böig, wenn die Zone every hat. */
  const gust = (z, t) => z.every ? 0.5 + 0.5 * Math.sin(2 * Math.PI * t / z.every + (z.phase || 0)) : 1;

  /* ---------- Welt ---------- */
  class World {
    constructor(L, tick) { this.L = L; this.tick = tick || 0; this.balls = []; this.events = []; this.quiet = false; this.warm = 0; this.items = []; }
    get t() { return this.tick * DT; }
    clone() {
      const w = new World(this.L, this.tick); w.quiet = true; w.warm = this.warm;
      w.balls = this.balls.map(b => ({ ...b })); w.items = this.items.map(q => ({ ...q })); return w;
    }
    add(i, x, y) {
      const b = { i, x, y, vx: 0, vy: 0, z: 0, vz: 0, state: 'on', still: true, sx: x, sy: y, wait: 0, mx: x, my: y, mt: 0, near: 0, pipe: null, lure: 0, got: 0 };
      this.balls.push(b); return b;
    }
    emit(type, b, power, extra) { if (!this.quiet) this.events.push({ type, ball: b.i, x: b.x, y: b.y, power: power || 0, extra }); }
    /** Nächster freier Platz bei (x, y), falls dort schon ein Ball liegt. */
    free(x, y, self) {
      const ok = (px, py) => !this.balls.some(b => b !== self && b.state === 'on' && Math.hypot(b.x - px, b.y - py) < BALL * 2 + 1)
        && !this.blocked(px, py, 1) && (zoneAt(this.L, px, py) || {}).type !== 'suppe';
      if (ok(x, y)) return [x, y];
      for (let r = 16; r < 90; r += 8) for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (ok(px, py) && this.L.segs.every(s => !crosses(s, x, y, px, py))) return [px, py]; }
      return [x, y];
    }
    blocked(x, y, pad) {
      const L = this.L;
      return L.segs.some(s => distSeg(s, x, y) < BALL + WALL + pad) || L.posts.some(p => Math.hypot(p.x - x, p.y - y) < p.r + BALL + pad);
    }
    shoot(b, angle, power) {
      const v = V_MIN + (V_MAX - V_MIN) * Math.pow(Math.max(0, Math.min(1, power)), 1.35);
      b.sx = b.x; b.sy = b.y; b.lure = Math.max(0, b.lure - 1); b.vx = Math.cos(angle) * v; b.vy = Math.sin(angle) * v; b.still = false; b.mt = 0; b.mx = b.x; b.my = b.y;
      this.warm = 0; this.emit('schlag', b, power);
    }
    get calm() { return this.balls.every(b => b.state === 'in' || b.state === 'weg' || (b.state === 'on' && b.still)); }

    step() {
      this.tick++; this.warm += DT;
      const L = this.L, t = this.t, hole = holeAt(L, t), movers = L.movers.map(m => moverAt(m, t));
      for (const b of this.balls) {
        if (b.state === 'pipe') { this.inPipe(b); continue; }
        if (b.state === 'nass') { if ((b.wait -= DT) <= 0) this.back(b); continue; }
        if (b.state !== 'on') continue;
        for (const m of movers) this.hitMover(b, m);
        if (!b.still) { this.roll(b); if (b.state === 'on' && b.z === 0 && this.items.length) this.pick(b, hole); }
        if (b.state === 'on' && b.z === 0 && !hole.hop) this.mouth(b, hole);
      }
      for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) this.pair(this.balls[i], this.balls[j]);
    }

    /** Gewürze liegen auf der Bahn und wirken sofort: Chili zählt der Ablauf, Honig lockt den Mund an, Pfeffer lässt ihn niesen. */
    pick(b, hole) {
      const k = this.items.findIndex(q => Math.hypot(q.x - b.x, q.y - b.y) < BALL + 11); if (k < 0) return;
      const [q] = this.items.splice(k, 1); b.got++;
      if (q.type === 'honig') b.lure = 2;
      if (q.type === 'pfeffer') for (const o of this.balls) if (o !== b && o.state === 'on') {
        const dx = o.x - hole.x, dy = o.y - hole.y, d = Math.hypot(dx, dy) || 1, v = 190 + 190 * Math.max(0, 1 - d / 400);
        o.sx = o.x; o.sy = o.y; o.vx += dx / d * v; o.vy += dy / d * v; o.still = false; o.mt = 0; o.mx = o.x; o.my = o.y;
      }
      this.emit('gewürz', b, 1, q);
    }

    /** Aus der Suppe zurück an die Stelle vor dem letzten Schlag. */
    back(b) {
      const [x, y] = this.free(b.sx, b.sy, b);
      b.x = x; b.y = y; b.vx = b.vy = 0; b.z = 0; b.state = 'on'; b.still = true; this.emit('zurück', b);
    }
    inPipe(b) {
      if ((b.wait -= DT) > 0) return;
      const p = b.pipe, v = b.pipeV; b.pipe = null; b.state = 'on'; b.still = false;
      b.x = p.out[0]; b.y = p.out[1]; b.vx = Math.cos(p.dir) * v; b.vy = Math.sin(p.dir) * v; b.mt = 0; b.mx = b.x; b.my = b.y;
      if (p.fly) { b.z = 12; b.vz = p.fly; }
      this.emit('raus', b, v / 400, L_index(this.L, p));
    }

    roll(b) {
      const L = this.L;
      if (b.z > 0) {
        b.vz -= FLIGHT_G * DT; b.z += b.vz * DT;
        if (b.z <= 0) { b.z = 0; const k = -b.vz; this.emit('landung', b, k / 200); if (k > 90) { b.vz = k * 0.3; b.z = 0.01; } else b.vz = 0; }
      } else {
        const z = zoneAt(L, b.x, b.y), type = z ? z.type : 'gras';
        if (type === 'suppe') { b.state = 'nass'; b.wait = 0.95; b.vx = b.vy = 0; this.emit('platsch', b); return; }
        if (type === 'rampe') b.onRamp = z;
        else if (b.onRamp) {
          const r = b.onRamp, vf = b.vx * r.dir[0] + b.vy * r.dir[1]; b.onRamp = null;
          if (vf > 130) { b.vz = vf * 0.36; b.z = 0.01; this.emit('sprung', b, vf / 500); b.x += b.vx * DT; b.y += b.vy * DT; return; }
        }
        // Reibung wirkt gegen die Bewegung relativ zum Boden; Bänder und Drehscheibe ziehen den Ball so mit
        let fx = 0, fy = 0;
        if (type === 'band') { fx = z.vx; fy = z.vy; } else if (type === 'scheibe') { fx = -(b.y - z.y) * z.spin; fy = (b.x - z.x) * z.spin; const d = Math.hypot(b.x - z.x, b.y - z.y) || 1; fx += (b.x - z.x) / d * 26; fy += (b.y - z.y) / d * 26; }
        const [a, k] = GROUND[type] || GROUND.gras, late = 1 + Math.max(0, this.warm - 9) * 1.5;
        let ax = 0, ay = 0, steep = 0;
        if (L.bumps.length) { const s = slope(L, b.x, b.y, S); ax = -s.x * HILL_G; ay = -s.y * HILL_G; steep = Math.hypot(ax, ay); }
        if (type === 'rampe') { ax -= z.dir[0] * 120; ay -= z.dir[1] * 120; steep = 120; }
        if (type === 'wind') { const g = gust(z, this.t); ax += z.ax * g; ay += z.ay * g; }
        b.vx += ax * DT; b.vy += ay * DT;
        const rx = b.vx - fx, ry = b.vy - fy, rv = Math.hypot(rx, ry), dv = (a + k * rv) * late * DT;
        if (rv <= dv) { b.vx = fx; b.vy = fy; } else { b.vx -= rx / rv * dv; b.vy -= ry / rv * dv; }
        if (!fx && !fy && b.vx * b.vx + b.vy * b.vy < 16 && steep < a * late) { this.rest(b); return; }
      }
      b.x += b.vx * DT; b.y += b.vy * DT;
      this.walls(b);
      // Hängt der Ball fest (Band drückt gegen Wand), gilt er als liegend
      if ((b.mt += DT) > 1.1) { if (Math.hypot(b.x - b.mx, b.y - b.my) < 4) this.rest(b); b.mt = 0; b.mx = b.x; b.my = b.y; }
      if (this.warm > 15) this.rest(b);
      if (b.z === 0) for (const p of L.pipes) if (Math.hypot(b.x - p.in[0], b.y - p.in[1]) < (p.r || 11)) {
        const v = Math.hypot(b.vx, b.vy); b.state = 'pipe'; b.pipe = p; b.wait = p.time || 0.6; b.pipeV = p.speed || Math.max(170, Math.min(430, v * 0.9));
        b.vx = b.vy = 0; this.emit('rein', b, v / 400, L.pipes.indexOf(p)); return;
      }
    }
    rest(b) { b.vx = b.vy = 0; b.still = true; b.vz = 0; b.z = 0; }

    /** Der Mund: zieht am Rand, schluckt alles, was nicht zu schnell ist. */
    mouth(b, h) {
      const dx = h.x - b.x, dy = h.y - b.y, d = Math.hypot(dx, dy);
      if (b.lure && !b.still && d < 62 && d > HOLE) { b.vx += dx / d * 620 * DT; b.vy += dy / d * 620 * DT; }
      if (d > HOLE + 3) { if (b.near && d > HOLE + 12) { b.near = 0; this.emit('vorbei', b); } return; }
      const v = Math.hypot(b.vx, b.vy);
      if (d < HOLE * 0.72 && v < HOLE_SPEED) { b.state = 'in'; b.vx = b.vy = 0; b.still = true; this.emit('haps', b, v / HOLE_SPEED); return; }
      if (d > 0.01) { b.vx += dx / d * 1500 * DT; b.vy += dy / d * 1500 * DT; b.still = false; }
      b.near = 1;
    }

    walls(b) {
      const L = this.L, gx = Math.floor(b.x / 30), gy = Math.floor(b.y / 30), high = b.z > 9;
      const list = gx >= 0 && gx < 13 && gy >= 0 && gy < 21 ? L.grid[gy * 13 + gx] : L.segs;
      for (const s of list) {
        if (high && s.low) continue;
        const t = Math.max(0, Math.min(1, ((b.x - s.ax) * s.dx + (b.y - s.ay) * s.dy) / s.l2));
        this.push(b, b.x - s.ax - s.dx * t, b.y - s.ay - s.dy * t, BALL + WALL, 0.76, 0, 0, 'wand', -1);
      }
      if (high) return;
      for (const p of L.posts) if (this.push(b, b.x - p.x, b.y - p.y, BALL + p.r, p.e, 0, 0, p.kind, p.i) && p.kick) {
        const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy), vn = (b.vx * dx + b.vy * dy) / d;
        if (vn < p.kick) { b.vx += dx / d * (p.kick - vn); b.vy += dy / d * (p.kick - vn); }
      }
    }
    /** Abprallen: (dx, dy) zeigt vom Hindernis zum Ball, R ist der nötige Abstand. */
    push(b, dx, dy, R, e, wx, wy, kind, idx) {
      const d2 = dx * dx + dy * dy; if (d2 >= R * R) return false;
      const d = Math.sqrt(d2) || 0.001, nx = dx / d, ny = dy / d;
      b.x += nx * (R - d); b.y += ny * (R - d);
      const rx = b.vx - wx, ry = b.vy - wy, vn = rx * nx + ry * ny; if (vn >= 0) return false;
      const tx = rx - vn * nx, ty = ry - vn * ny, bounce = vn > -12 ? 0 : e;
      b.vx = wx + tx * 0.985 - nx * vn * bounce; b.vy = wy + ty * 0.985 - ny * vn * bounce;
      if (vn < -25) this.emit('stoß', b, -vn / 600, { kind, idx, nx, ny });
      return vn < -12;
    }
    hitMover(b, m) {
      if (b.z > 14) return;
      if (m.ring) return this.hitRing(b, m);
      const dx = m.bx - m.ax, dy = m.by - m.ay, l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((b.x - m.ax) * dx + (b.y - m.ay) * dy) / l2)) : 0;
      const px = m.ax + dx * t, py = m.ay + dy * t, ox = b.x - px, oy = b.y - py;
      if (ox * ox + oy * oy >= (BALL + m.r) ** 2) return;
      const wx = m.vx - (py - m.cy) * m.w, wy = m.vy + (px - m.cx) * m.w;
      if (b.still) { b.still = false; b.mt = 0; b.mx = b.x; b.my = b.y; this.warm = Math.min(this.warm, 9); }
      this.push(b, ox, oy, BALL + m.r, 0.7, wx, wy, 'mover', 0);
    }
    /** Drehender Ring mit Lücke (Donut). Die Enden sind rund. */
    hitRing(b, m) {
      const dx = b.x - m.cx, dy = b.y - m.cy, d = Math.hypot(dx, dy) || 0.001; if (Math.abs(d - m.R) > m.r + BALL + 1) return;
      let q = Math.atan2(dy, dx) - m.a; q = Math.atan2(Math.sin(q), Math.cos(q));
      let px, py;
      if (Math.abs(q) > m.gap / 2) { px = m.cx + dx / d * m.R; py = m.cy + dy / d * m.R; }
      else { const e = m.a + (q < 0 ? -1 : 1) * m.gap / 2; px = m.cx + Math.cos(e) * m.R; py = m.cy + Math.sin(e) * m.R; }
      const ox = b.x - px, oy = b.y - py; if (ox * ox + oy * oy >= (BALL + m.r) ** 2) return;
      if (b.still) { b.still = false; b.mt = 0; b.mx = b.x; b.my = b.y; this.warm = Math.min(this.warm, 9); }
      this.push(b, ox, oy, BALL + m.r, 0.7, -(py - m.cy) * m.w, (px - m.cx) * m.w, 'mover', 0);
    }
    pair(a, b) {
      if (a.state !== 'on' || b.state !== 'on' || Math.abs(a.z - b.z) > 10 || (a.still && b.still)) return;
      const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= 4 * BALL * BALL) return;
      const d = Math.sqrt(d2) || 0.001, nx = dx / d, ny = dy / d, o = (2 * BALL - d) / 2;
      a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
      const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vn >= 0) return;
      const j = -vn * 0.97; a.vx -= nx * j; a.vy -= ny * j; b.vx += nx * j; b.vy += ny * j;
      for (const q of [a, b]) if (q.still) { q.still = false; q.mt = 0; q.mx = q.x; q.my = q.y; q.sx = q.x; q.sy = q.y; }
      this.emit('klack', a, -vn / 500, b.i);
    }
  }
  const L_index = (L, p) => L.pipes.indexOf(p);
  const S = { h: 0, x: 0, y: 0 };
  function crosses(s, x1, y1, x2, y2) {
    const bx = s.ax + s.dx, by = s.ay + s.dy, o = (ax, ay, cx, cy, px, py) => (cx - ax) * (py - ay) - (cy - ay) * (px - ax);
    return o(x1, y1, x2, y2, s.ax, s.ay) * o(x1, y1, x2, y2, bx, by) < 0 && o(s.ax, s.ay, bx, by, x1, y1) * o(s.ax, s.ay, bx, by, x2, y2) < 0;
  }

  /** Punkte der Ziellinie, prallt an festen Wänden ab. */
  function aimPath(L, x, y, angle, length) {
    const w = new World(L); w.quiet = true;
    const b = w.add(0, x, y), pts = []; b.vx = Math.cos(angle) * 600; b.vy = Math.sin(angle) * 600;
    let run = 0, next = 14;
    while (run < length) {
      const v = Math.hypot(b.vx, b.vy) || 1; b.x += b.vx / v * 2; b.y += b.vy / v * 2; run += 2; w.walls(b);
      if (run >= next) { pts.push([b.x, b.y]); next += 13; }
    }
    return pts;
  }

  const api = { DT, BALL, HOLE, WALL, build, World, slope, zoneAt, holeAt, moverAt, distSeg, gust, rounded, aimPath };
  root.Golf = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
