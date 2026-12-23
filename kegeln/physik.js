/* Kegelphysik von Pudelwohl. Kein DOM, läuft auch in Node.
   x: quer (0 = Mitte), y: hoch, z: nach hinten negativ, d = -z: Weg ab der Wurflinie. Kegel sind 1 hoch.
   Kein Zufall und keine echte Zeit: gleiche Lage, gleicher Wurf, gleiches Ergebnis. Darauf baut der Bot.
   Ein Kegel stößt mit fünf Kugeln entlang seiner Achse und steht auf acht Punkten am Rand seines Fußes. */
(function (root) {
  'use strict';
  const DT = 1 / 240, GRAV = 14, W = 1.4, GUTTER = 0.8, WALL = W + GUTTER + 0.05, HEAD = 16, MID = 17, END = 19.6, BACK = 21.6, PIT = -1.3;
  const BALL = { r: 0.32, m: 7 }, STEP = 0.46, COM = 0.4;
  const PIN = { m: 1, a: 1 / 0.075, b: 1 / 0.016, foot: 0.13, balls: [[0.17, 0.15], [0.36, 0.2], [0.55, 0.145], [0.73, 0.095], [0.89, 0.125]].map(([y, r]) => [y - COM, r]) };
  const RIM = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * PIN.foot, Math.sin(i * Math.PI / 4) * PIN.foot]);
  /** Raute: vorne einer, dann 2, 3, 2, 1. Nummer 4 in der Mitte ist der König. */
  const SPOTS = [[0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2], [-1, 3], [1, 3], [0, 4]].map(([x, r]) => ({ x: x * STEP, d: HEAD + r * STEP, row: r }));
  const KING = 4, ITEMS = { banane: { name: 'Banane', r: 0.36 }, igel: { name: 'Igel', r: 0.3 }, kaugummi: { name: 'Kaugummi', r: 0.5 }, sprungbrett: { name: 'Sprungbrett', r: 0.42 }, magnet: { name: 'Magnet', r: 2 }, rauch: { name: 'Rauch', r: 0 } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  class World {
    constructor(lane) {
      this.lane = lane; this.tick = 0; this.events = []; this.quiet = false; this.items = []; this.ball = null; this.roll = null;
      this.pins = SPOTS.map((s, i) => ({ i, x: s.x, y: COM, z: -s.d, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, q: [0, 0, 0, 1], u: [0, 1, 0], lx: s.x, lz: MID - s.d, turn: 0, asleep: true, still: 0, down: false, gone: false, m: PIN.m }));
    }
    get t() { return this.tick * DT; }
    clone() {
      const w = Object.create(World.prototype); w.lane = this.lane; w.tick = this.tick; w.events = []; w.quiet = true; w.items = this.items.map(i => ({ ...i })); w.ball = this.ball && { ...this.ball, q: this.ball.q.slice() }; w.roll = this.roll && { ...this.roll };
      w.pins = this.pins.map(p => ({ ...p, q: p.q.slice(), u: p.u.slice() })); return w;
    }
    emit(type, x, y, z, power, i) { if (!this.quiet) this.events.push({ type, x, y, z, power: power || 0, i }); }

    /** shot: { x: -1..1 Startplatz, angle, speed, spin: -1..1 (rechts positiv) } */
    throw(shot) {
      const v = shot.speed, r = BALL.r;
      this.ball = { x: shot.x, y: r + this.height(shot.x, 0), z: 0, vx: Math.sin(shot.angle) * v, vy: 0, vz: -Math.cos(shot.angle) * v, wx: -Math.cos(shot.angle) * v / r, wy: 0, wz: -Math.sin(shot.angle) * v / r - shot.spin * 17, q: [0, 0, 0, 1], m: BALL.m, gone: false, air: false };
      this.roll = { t: 0, hit: -1, fate: '', slow: 0, end: false }; this.emit('wurf', shot.x, 0, 0, v / 14);
    }

    /* ---------- Boden ---------- */
    height(x, d) {
      const L = this.lane, a = Math.abs(x); if (d > END) return PIT;
      let y = L.h ? L.h(clamp(x, -W, W), d) : 0; if (a > W) y -= 0.42 * Math.sin(Math.PI * Math.min(1, (a - W) / GUTTER)); return y;
    }
    /** Bodenkontakt für eine Kugel mit Radius r. Gibt Tiefe zurück, Normale landet in this.n. */
    ground(x, y, z, r) {
      const d = -z, h = this.height(x, d); this.pit = d > END; if (y - r > h + 0.12) return -1;
      if (d > END) { this.nx = 0; this.ny = 1; this.nz = 0; const p = h + r - y; return p; }
      if (this.lane.hole && this.lane.hole(x, d)) return -1;
      const e = 0.01, sx = (this.height(x + e, d) - this.height(x - e, d)) / (2 * e), sd = this.lane.h ? (h - this.height(x, d - e)) / e : 0, l = 1 / Math.sqrt(1 + sx * sx + sd * sd);
      this.nx = -sx * l; this.ny = l; this.nz = sd * l; const p = (h + r - y) * l; return p > 0.45 ? -1 : p;
    }
    /** Tempo des Kegelplatzes an dieser Stelle. */
    deckAt(x, z, out) { const D = this.lane.deck; out[0] = out[1] = 0; if (D && z < -HEAD + 0.6) { const w = D(this.t).w, dz = z + MID; if (x * x + dz * dz < 2) { out[0] = w * dz; out[1] = -w * x; } } }

    /* ---------- ein Schritt ---------- */
    step() {
      this.tick++; const L = this.lane, t = this.t, b = this.ball, D = L.deck && L.deck(t), pins = this.pins, C = this.contacts = []; let awake = false;
      for (const p of pins) {
        if (p.gone) continue;
        if (p.asleep) { if (!p.down) this.stand(p, D, t); continue; }
        awake = true; p.vy -= GRAV * DT; if (L.roll) p.vx -= GRAV * Math.sin(L.roll(t)) * DT * 0.3;
        this.pinGround(p, C); this.walls(p);
      }
      if (b && !b.gone) { this.drive(b, t); this.ballGround(b, C); for (const p of pins) if (!p.gone && Math.abs(p.z - b.z) < 1.2 && Math.abs(p.x - b.x) < 1.2) this.touch(b, p, C); }
      if (awake || C.hit) for (let i = 0; i < 9; i++) { const p = pins[i]; if (p.gone) continue; for (let j = i + 1; j < 9; j++) { const o = pins[j]; if (!o.gone && (!p.asleep || !o.asleep)) this.pair(p, o, C); } }
      for (const c of C) this.prepare(c);
      for (let k = 0; k < 7; k++) for (const c of C) this.solve(c);
      if (b && !b.gone) this.move(b, 0.03);
      for (const p of pins) if (!p.gone && !p.asleep) { this.move(p, p.u[1] < 0.5 ? 0.8 : 0.35); this.rest(p); }
      if (this.roll && !this.roll.end) this.watch();
    }
    stand(p, D, t) {
      const L = this.lane, a = D ? D.a : 0, c = Math.cos(a), s = Math.sin(a); p.x = p.lx * c + p.lz * s; p.z = -MID - p.lx * s + p.lz * c; p.y = COM + (L.hop ? L.hop(t, SPOTS[p.i].row) : 0);
      const h = (a + p.turn) / 2; p.q[0] = p.q[2] = 0; p.q[1] = Math.sin(h); p.q[3] = Math.cos(h);
    }
    wake(p) {
      if (!p.asleep) return; p.asleep = false; p.still = 0; const s = [0, 0]; this.deckAt(p.x, p.z, s); p.vx = s[0]; p.vz = s[1]; p.wy = this.lane.deck ? this.lane.deck(this.t).w : 0;
      p.vy = 0; if (this.lane.hop) { const r = SPOTS[p.i].row; p.vy = clamp((this.lane.hop(this.t, r) - this.lane.hop(this.t - DT, r)) / DT, -6, 6); }
    }
    drive(b, t) {
      const L = this.lane, d = -b.z; b.vy -= GRAV * DT; const inside = d < END;
      if (L.roll && inside) b.vx -= GRAV * Math.sin(L.roll(t)) * DT;
      if (L.push && inside) { const p = L.push(b.x, d, t); b.vx += p[0] * DT; b.vz -= p[1] * DT; }
      if (L.posts) L.posts(t).forEach((o, i) => { if (o.h > 0.12) this.post(b, o, i); });
      if (L.bar) this.bar(b, L.bar(t));
      for (const it of this.items) {
        const dx = b.x - it.x, dd = d - it.d, q = Math.hypot(dx, dd), low = b.y - b0(this, b) < 0.25;
        if (it.type === 'igel') this.post(b, { x: it.x, d: it.d, r: 0.3, h: 0.55 + b0(this, b) - BALL.r, e: 0.6, kick: 0.6 }, -1);
        else if (it.type === 'magnet') { if (q < 2 && inside) { const f = 7 * (1 - q / 2) / (q + 0.25); b.vx += f * dx * -DT; b.vz += f * dd * DT * 0.4; if (!it.used) { it.used = true; this.emit('magnet', it.x, 0.3, -it.d, 1); } } }
        else if (q > ITEMS[it.type].r || !low) continue;
        else if (it.type === 'banane' && !it.used) { it.used = true; const s = dx < 0 ? -1 : 1; b.vx += s * 1.5; b.wz -= s * 6; this.emit('banane', it.x, 0.2, -it.d, 1); }
        else if (it.type === 'sprungbrett') { if (!it.used) { it.used = true; b.vy = 3.1; b.y += 0.02; this.emit('sprung', it.x, 0.2, -it.d, 1); } }
        else if (it.type === 'kaugummi') { const v = Math.hypot(b.vx, b.vz); if (v > 3.2) { const k = Math.exp(-9 * DT); b.vx *= k; b.vz *= k; b.wx *= k; b.wz *= k; } if (!it.used) { it.used = true; this.emit('kaugummi', it.x, 0.1, -it.d, 1); } }
      }
      if (Math.abs(b.x) + BALL.r > WALL) { const s = Math.sign(b.x); b.x = s * (WALL - BALL.r); if (b.vx * s > 0) b.vx *= -0.3; }
      if (d > BACK - BALL.r) { b.z = -(BACK - BALL.r); if (b.vz < 0) { if (b.vz < -1) this.emit('hinten', b.x, b.y, b.z, -b.vz / 12); b.vz *= -0.08; b.vx *= 0.5; } }
      if (d > END - BALL.r && d < END + BALL.r && b.y < -0.3) { if (b.vz > 0) b.vz = 0; b.z = Math.min(b.z, -END - BALL.r); }
    }
    post(b, o, i) {
      const dx = b.x - o.x, dz = b.z + o.d, R = BALL.r + o.r, q = dx * dx + dz * dz; if (q >= R * R || b.y - BALL.r > o.h) return; const l = Math.sqrt(q) || 0.001, nx = dx / l, nz = dz / l, v = (b.vx - (o.vx || 0)) * nx + b.vz * nz;
      b.x = o.x + nx * R; b.z = -o.d + nz * R; if (v < 0) { b.vx -= nx * ((1 + o.e) * v - o.kick); b.vz -= nz * ((1 + o.e) * v - o.kick); b.wz = -b.vx / BALL.r; b.wx = b.vz / BALL.r; this.emit(i < 0 ? 'igel' : 'post', o.x, 0.4, -o.d, -v / 10, i); }
    }
    bar(b, o) {
      const c = Math.cos(o.a), s = Math.sin(o.a), dx = b.x - o.x, dz = b.z + o.d, k = clamp(dx * c - dz * s, 0, o.len), px = k * c, pz = -k * s, ex = dx - px, ez = dz - pz, ey = b.y - o.y, l = Math.sqrt(ex * ex + ey * ey + ez * ez) || 0.001, R = BALL.r + o.r; if (l >= R) return;
      const f = Math.hypot(ex, ez) || 0.001, nx = ex / f, nz = ez / f, v = (b.vx - o.w * pz) * nx + (b.vz + o.w * px) * nz; b.x += nx * (R - l); b.z += nz * (R - l);
      if (v < 0) { b.vx -= nx * 1.6 * v; b.vz -= nz * 1.6 * v; b.wz = -b.vx / BALL.r; b.wx = b.vz / BALL.r; this.emit('wurst', b.x, 0.4, b.z, -v / 10); }
    }

    /* ---------- Berührungen sammeln ---------- */
    add(C, A, B, nx, ny, nz, ax, ay, az, bx, by, bz, pen, mu, e, sx, sz) { C.push({ A, B, nx, ny, nz, ax, ay, az, bx, by, bz, pen, mu, e, sx: sx || 0, sz: sz || 0, j: 0, f: 0, g: 0, k: 0, kt: 0, bias: 0, tx: 0, ty: 0, tz: 0, ux: 0, uy: 0, uz: 0 }); }
    ballGround(b, C) {
      const p = this.ground(b.x, b.y, b.z, BALL.r); b.air = p < -0.01 || p === -1; if (p <= 0) return; const L = this.lane, d = -b.z, belt = L.belt ? L.belt(b.x, d, this.t) : null, wide = Math.abs(b.x) > W, s = [0, 0]; this.deckAt(b.x, b.z, s);
      if (b.vy < -2.2) this.emit('plumps', b.x, b.y, b.z, -b.vy / 8);
      this.add(C, b, null, this.nx, this.ny, this.nz, -this.nx * BALL.r, -this.ny * BALL.r, -this.nz * BALL.r, 0, 0, 0, p, this.pit ? 0.6 : wide ? 0.05 : L.mu ? L.mu(b.x, d) : 0.075, 0.12, belt && !wide ? belt[0] : s[0], belt && !wide ? -belt[1] : s[1]);
    }
    pinGround(p, C) {
      const u = p.u, s = [0, 0]; if (p.y > 1.4) return; this.deckAt(p.x, p.z, s); let any = false;
      if (u[1] > 0.3) { // Fuß
        const q = p.q, m = axes(q);
        for (const [rx, rz] of RIM) { const ox = m[0] * rx + m[2] * rz - u[0] * COM, oy = m[1] * rx + m[3] * rz - u[1] * COM, oz = m[4] * rx + m[5] * rz - u[2] * COM, g = this.ground(p.x + ox, p.y + oy, p.z + oz, 0); if (g > -0.004) { any = true; this.add(C, p, null, this.nx, this.ny, this.nz, ox, oy, oz, 0, 0, 0, g, 0.38, 0.15, s[0], s[1]); } }
      }
      if (u[1] < 0.95) for (const [y, r] of PIN.balls) { const ox = u[0] * y, oy = u[1] * y, oz = u[2] * y, g = this.ground(p.x + ox, p.y + oy, p.z + oz, r); if (g > 0) { any = true; this.add(C, p, null, this.nx, this.ny, this.nz, ox - this.nx * r, oy - this.ny * r, oz - this.nz * r, 0, 0, 0, g, 0.3, 0.3, s[0], s[1]); } }
      p.ground = any;
    }
    walls(p) {
      if (Math.abs(p.x) > WALL - 0.15) { const s = Math.sign(p.x); p.x = s * (WALL - 0.15); if (p.vx * s > 0) { if (p.vx * s > 1.5) this.emit('wand', p.x, p.y, p.z, p.vx * s / 8); p.vx *= -0.45; } }
      if (-p.z > BACK - 0.2) { p.z = -(BACK - 0.2); if (p.vz < 0) p.vz *= -0.1; }
      if (p.y < -0.45 && -p.z > END - 0.5) { if (p.vz > 0) p.vz = 0; p.z = Math.min(p.z, -END - 0.2); }
    }
    touch(b, p, C) {
      for (const [y, r] of PIN.balls) {
        const px = p.x + p.u[0] * y, py = p.y + p.u[1] * y, pz = p.z + p.u[2] * y, dx = px - b.x, dy = py - b.y, dz = pz - b.z, R = BALL.r + r, q = dx * dx + dy * dy + dz * dz; if (q >= R * R) continue;
        const l = Math.sqrt(q) || 0.001, nx = dx / l, ny = dy / l, nz = dz / l; const v = (b.vx - p.vx) * nx + (b.vy - p.vy) * ny + (b.vz - p.vz) * nz;
        if (p.asleep) this.wake(p); C.hit = true; if (v > 0.6) this.emit('treffer', px, py, pz, v / 11, p.i); if (this.roll && this.roll.hit < 0) this.roll.hit = this.roll.t;
        this.add(C, p, b, nx, ny, nz, px - nx * r - p.x, py - ny * r - p.y, pz - nz * r - p.z, nx * BALL.r, ny * BALL.r, nz * BALL.r, R - l, 0.12, 0.35);
      }
    }
    pair(p, o, C) {
      const dx = o.x - p.x, dy = o.y - p.y, dz = o.z - p.z; if (dx * dx + dy * dy + dz * dz > 1.7) return;
      for (const [y1, r1] of PIN.balls) for (const [y2, r2] of PIN.balls) {
        const ax = p.u[0] * y1, ay = p.u[1] * y1, az = p.u[2] * y1, bx = o.u[0] * y2, by = o.u[1] * y2, bz = o.u[2] * y2, x = dx + bx - ax, y = dy + by - ay, z = dz + bz - az, R = r1 + r2, q = x * x + y * y + z * z; if (q >= R * R) continue;
        const l = Math.sqrt(q) || 0.001, nx = x / l, ny = y / l, nz = z / l; if (p.asleep) this.wake(p); if (o.asleep) this.wake(o);
        const v = (p.vx - o.vx) * nx + (p.vy - o.vy) * ny + (p.vz - o.vz) * nz; if (v > 0.8) this.emit('klack', o.x, o.y, o.z, v / 9, o.i);
        this.add(C, o, p, nx, ny, nz, bx - nx * r2, by - ny * r2, bz - nz * r2, ax + nx * r1, ay + ny * r1, az + nz * r1, R - l, 0.2, 0.5);
      }
    }

    /* ---------- Stöße lösen ---------- */
    prepare(c) {
      const { nx, ny, nz } = c; if (Math.abs(ny) < 0.8) { const l = Math.hypot(nx, nz); c.tx = nz / l; c.tz = -nx / l; } else { const l = Math.hypot(ny, nx); c.tx = ny / l; c.ty = -nx / l; }
      c.ux = ny * c.tz - nz * c.ty; c.uy = nz * c.tx - nx * c.tz; c.uz = nx * c.ty - ny * c.tx;
      c.k = 1 / (this.eff(c.A, c.ax, c.ay, c.az, nx, ny, nz) + (c.B ? this.eff(c.B, c.bx, c.by, c.bz, nx, ny, nz) : 0));
      c.kt = 1 / (this.eff(c.A, c.ax, c.ay, c.az, c.tx, c.ty, c.tz) + (c.B ? this.eff(c.B, c.bx, c.by, c.bz, c.tx, c.ty, c.tz) : 0));
      c.ku = 1 / (this.eff(c.A, c.ax, c.ay, c.az, c.ux, c.uy, c.uz) + (c.B ? this.eff(c.B, c.bx, c.by, c.bz, c.ux, c.uy, c.uz) : 0));
      const v = this.rel(c, nx, ny, nz); c.bias = (v < -0.7 ? -c.e * v : 0) + Math.min(3, Math.max(0, c.pen - 0.004) * 0.18 / DT) ; if (c.pen < 0) c.bias = c.pen / DT;
    }
    eff(b, rx, ry, rz, nx, ny, nz) { const x = ry * nz - rz * ny, y = rz * nx - rx * nz, z = rx * ny - ry * nx; if (!b.u) return 1 / b.m + BALLI * (x * x + y * y + z * z); const k = x * b.u[0] + y * b.u[1] + z * b.u[2]; return 1 / b.m + PIN.a * (x * x + y * y + z * z) + (PIN.b - PIN.a) * k * k; }
    rel(c, nx, ny, nz) {
      const A = c.A, B = c.B; let x = A.vx + A.wy * c.az - A.wz * c.ay, y = A.vy + A.wz * c.ax - A.wx * c.az, z = A.vz + A.wx * c.ay - A.wy * c.ax;
      if (B) { x -= B.vx + B.wy * c.bz - B.wz * c.by; y -= B.vy + B.wz * c.bx - B.wx * c.bz; z -= B.vz + B.wx * c.by - B.wy * c.bx; } else { x -= c.sx; z -= c.sz; } return x * nx + y * ny + z * nz;
    }
    hit(b, rx, ry, rz, x, y, z) {
      b.vx += x / b.m; b.vy += y / b.m; b.vz += z / b.m; const a = ry * z - rz * y, c = rz * x - rx * z, d = rx * y - ry * x;
      if (!b.u) { b.wx += BALLI * a; b.wy += BALLI * c; b.wz += BALLI * d; return; } const k = (PIN.b - PIN.a) * (a * b.u[0] + c * b.u[1] + d * b.u[2]); b.wx += PIN.a * a + k * b.u[0]; b.wy += PIN.a * c + k * b.u[1]; b.wz += PIN.a * d + k * b.u[2];
    }
    apply(c, j, nx, ny, nz) { this.hit(c.A, c.ax, c.ay, c.az, nx * j, ny * j, nz * j); if (c.B) this.hit(c.B, c.bx, c.by, c.bz, -nx * j, -ny * j, -nz * j); }
    solve(c) {
      let j = Math.max(0, c.j + (c.bias - this.rel(c, c.nx, c.ny, c.nz)) * c.k), d = j - c.j; c.j = j; if (d) this.apply(c, d, c.nx, c.ny, c.nz); const m = c.mu * j; if (!m && !c.f && !c.g) return;
      j = clamp(c.f - this.rel(c, c.tx, c.ty, c.tz) * c.kt, -m, m); d = j - c.f; c.f = j; this.apply(c, d, c.tx, c.ty, c.tz);
      j = clamp(c.g - this.rel(c, c.ux, c.uy, c.uz) * c.ku, -m, m); d = j - c.g; c.g = j; this.apply(c, d, c.ux, c.uy, c.uz);
    }
    move(b, damp) {
      b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; const k = 1 - damp * DT, q = b.q; b.wx *= k; b.wy *= k; b.wz *= k; if (b.u) { b.vx *= 1 - 0.1 * DT; b.vz *= 1 - 0.1 * DT; }
      const x = b.wx * DT / 2, y = b.wy * DT / 2, z = b.wz * DT / 2, [a, c, d, w] = q; q[0] += x * w + y * d - z * c; q[1] += y * w + z * a - x * d; q[2] += z * w + x * c - y * a; q[3] -= x * a + y * c + z * d;
      const l = 1 / Math.hypot(q[0], q[1], q[2], q[3]); for (let i = 0; i < 4; i++) q[i] *= l; if (b.u) { b.u[0] = 2 * (q[0] * q[1] - q[3] * q[2]); b.u[1] = 1 - 2 * (q[0] * q[0] + q[2] * q[2]); b.u[2] = 2 * (q[1] * q[2] + q[3] * q[0]); }
    }
    rest(p) {
      if (p.y < -3 || p.y > 12) { p.gone = p.down = p.asleep = true; return; }
      if (!p.down && (p.u[1] < 0.75 || (p.y < 0.1 && !this.lane.h))) { p.down = true; this.emit('faellt', p.x, p.y, p.z, 1, p.i); }
      const s = [0, 0]; this.deckAt(p.x, p.z, s); const v = (p.vx - s[0]) ** 2 + p.vy ** 2 + (p.vz - s[1]) ** 2, w = p.wx ** 2 + p.wz ** 2; if (p.ground && v < 0.03 && w < 0.12) p.still += DT; else p.still = 0;
      if (p.still > 0.3 && (p.down ? !this.lane.deck || p.y < -0.5 || p.still > 1 : p.u[1] > 0.995)) this.sleep(p);
    }
    /** Schlafen legen. Wer noch steht, wird dabei gerade gerückt. */
    sleep(p) {
      p.asleep = true; p.vx = p.vy = p.vz = p.wx = p.wy = p.wz = 0; if (p.down) return; const D = this.lane.deck && this.lane.deck(this.t), a = D ? D.a : 0, c = Math.cos(a), s = Math.sin(a), z = p.z + MID; p.lx = p.x * c - z * s; p.lz = p.x * s + z * c;
      p.turn = 2 * Math.atan2(p.q[1], p.q[3]) - a; p.u = [0, 1, 0]; this.stand(p, D, this.t);
    }

    /* ---------- was aus dem Wurf wird ---------- */
    watch() {
      const R = this.roll, b = this.ball, d = -b.z, h = this.height(b.x, d); R.t += DT;
      if (!b.gone) {
        if (!R.fate && d < END) {
          if (Math.abs(b.x) > W + 0.12 && b.y < h + 0.6) { R.fate = 'rinne'; this.emit('rinne', b.x, b.y, b.z, 1); }
          else if (this.lane.hole && this.lane.hole(b.x, d) && b.y < -0.2) { R.fate = 'loch'; this.emit('loch', b.x, b.y, b.z, 1); }
          else if (d < -0.8) R.fate = 'zurueck';
        }
        const v = Math.hypot(b.vx, b.vz); if (v < 0.35) R.slow += DT; else R.slow = 0; if (R.slow > 1 && !R.fate && d < HEAD - 1) R.fate = 'steckt';
        if ((R.fate === 'loch' && b.y < -1.4) || R.fate === 'zurueck' || R.fate === 'steckt' || b.y < -3) b.gone = true;
        else if (d > END + 0.4 && v < 0.8) b.gone = true;
        else if (R.fate === 'rinne' && v < 1.2) { b.vz -= 3 * DT; } // im Graben rollt sie immer weiter
      }
      if (R.t > 14) b.gone = true;
      const calm = this.pins.every(p => p.asleep || p.gone || (p.down && Math.hypot(p.vx, p.vz) < 0.6 && p.y < 0.6)); // liegende dürfen noch kullern
      if ((b.gone || d > END || R.slow > 1) && calm) R.end = true; if (R.hit >= 0 && R.t - R.hit > 7) R.end = true;
    }
    get done() { return !!this.roll && this.roll.end; }
    /** Nach dem Wurf: Gefallene wegräumen, Stehende gerade stellen. Gibt zurück, wie viele dieser Wurf umgeworfen hat. */
    clear() { let n = 0; for (const p of this.pins) if (!p.gone) { if (!p.down && !p.asleep) { if (p.u[1] < 0.9 || Math.abs(p.x) > W) p.down = true; else this.sleep(p); } if (p.down) { n++; p.gone = p.asleep = true; } } this.ball = null; return n; }
    get standing() { return this.pins.filter(p => !p.down && !p.gone); }
  }
  const BALLI = 1 / (0.4 * BALL.m * BALL.r * BALL.r), b0 = (w, b) => BALL.r + w.height(b.x, -b.z);
  /** Quer- und Tiefenachse aus der Drehung: [Xx, Xy, Zx, Zy, Xz, Zz] */
  function axes(q) { const [x, y, z, w] = q; return [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z + w * y), 2 * (y * z - w * x), 2 * (x * z - w * y), 1 - 2 * (x * x + y * y)]; }
  const api = { DT, GRAV, W, GUTTER, WALL, HEAD, MID, END, BACK, PIT, BALL, PIN, COM, SPOTS, KING, ITEMS, World, clamp };
  root.Kegel = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
