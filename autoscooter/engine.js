/* Autoscooter: Regeln und Physik, ohne Bild und Ton. Läuft im Browser (window.Scooter) und in Node.
   Einheiten: die Platte ist im Mittel 100 breit (Halbmesser), Zeiten in Sekunden.
   rho ist der Abstand zur Mitte, 1 heißt Plattenrand. Die Platte darf eine Ellipse sein. */
(function (root) {
  'use strict';
  const RINGS = [            // von außen nach innen: so fällt die Platte auch auseinander
    { a: 0.80, b: 1.00, n: 12 }, { a: 0.60, b: 0.80, n: 10 }, { a: 0.40, b: 0.60, n: 8 }, { a: 0.22, b: 0.40, n: 6 }, { a: 0, b: 0.22, n: 1 },
  ];
  const OK = 0, WARN = 1, GONE = 2;
  const R = 12.5, ORBIT = 1.12;
  const C = {
    spin: 3.5,               // Drehen ohne Gas, Bogenmaß je Sekunde
    acc: 290, drag: 2.3,     // Gas: Endtempo rund 125
    roll: 3.3, slide: 2.6,  // Ausrollen, Rutschen nach einem Treffer
    side: 3.2,               // Seitenführung unter Gas
    warn: 1.5, calm: 8, gap: 0.6,
    tyre: 165, reload: 2.6,
  };
  const ARENAS = ['platte', 'loch', 'flipper', 'karussell'];
  const ITEMS = ['handschuh', 'dick', 'turbo', 'strom'];

  /** cars: [{ seat, home }] mit home = Startwinkel in rad. q = Höhe durch Breite der Platte. */
  function create({ cars, arena = 'platte', q = 1, rand = Math.random }) {
    const ax = 100 / Math.sqrt(q), ay = 100 * Math.sqrt(q);
    const w = { ax, ay, arena, rand, t: 0, turn: 0, cars: [], tyres: [], items: [], posts: [], segs: [], queue: [], events: [], over: false, winner: -1, nextItem: 4 };
    RINGS.forEach((r, k) => { for (let i = 0; i < r.n; i++) w.segs.push({ ring: k, i, state: arena === 'loch' && k > 2 ? GONE : OK, t: 0 }); });
    RINGS.forEach((r, k) => {
      const row = w.segs.filter((s) => s.ring === k && s.state === OK);
      for (let i = row.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [row[i], row[j]] = [row[j], row[i]]; }
      w.queue.push(...row);
    });
    w.nextDrop = C.calm;
    if (arena === 'flipper') for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; w.posts.push({ x: Math.cos(a) * 0.34 * ax, y: Math.sin(a) * 0.34 * ay, r: 9, hit: 0 }); }
    w.cars = cars.map((c, i) => {
      const x = Math.cos(c.home) * 0.6 * ax, y = Math.sin(c.home) * 0.6 * ay, dir = i % 2 ? -1 : 1;
      return { ...c, x, y, vx: 0, vy: 0, a: Math.atan2(-y, -x) - dir * 1.3, dir, r: R, m: 1, gas: false, was: false, held: 0, alive: true,
        stun: 0, off: 0, by: -1, byT: 0, glove: 0, big: 0, turbo: 0, dead: 0, kicks: 0, orbit: 0, reload: 0, fellAt: 0, looks: 0 };
    });
    return w;
  }

  const rho = (w, x, y) => Math.hypot(x / w.ax, y / w.ay);
  function segAt(w, x, y) {
    const d = rho(w, x, y); if (d > 1) return null;
    let k = RINGS.findIndex((r) => d >= r.a); if (k < 0) k = RINGS.length - 1;
    const n = RINGS[k].n, tau = Math.PI * 2;
    let a = (Math.atan2(y / w.ay, x / w.ax) - w.turn) % tau; if (a < 0) a += tau;
    let base = 0; for (let i = 0; i < k; i++) base += RINGS[i].n;
    return w.segs[base + Math.min(n - 1, Math.floor(a / tau * n))];
  }
  const solid = (w, x, y) => { const s = segAt(w, x, y); return !!s && s.state !== GONE; };

  function bump(w, a, b, e) {   // zwei Kreise mit Masse; gibt die Aufprallstärke zurück
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, over = a.r + b.r - d;
    if (over <= 0) return 0;
    const nx = dx / d, ny = dy / d, im = 1 / a.m + 1 / b.m;
    a.x -= nx * over / a.m / im; a.y -= ny * over / a.m / im; b.x += nx * over / b.m / im; b.y += ny * over / b.m / im;
    const va = a.vx * nx + a.vy * ny, vb = b.vx * nx + b.vy * ny, v = va - vb;
    if (v <= 0) return 0;
    const j = (1 + e) * v / im;
    a.vx -= nx * j / a.m; a.vy -= ny * j / a.m; b.vx += nx * j / b.m; b.vy += ny * j / b.m;
    w.touch = { nx, ny, va, vb, x: a.x + nx * a.r, y: a.y + ny * a.r };
    return v;
  }
  function crash(w, a, b) {
    const f = bump(w, a, b, 0.6); if (!f) return;
    const { nx, ny, va, vb, x, y } = w.touch;
    // Wer schneller hineinfährt, ist der Rempler: der andere fliegt weiter, als die Physik es will.
    const push = (from, to, v, sx) => {
      const g = from.glove > 0 && v > 30; const k = (v > 45 ? 0.2 : 0.05) + (g ? 0.95 : 0);
      to.vx += sx * nx * v * k * from.m / to.m; to.vy += sx * ny * v * k * from.m / to.m;
      if (v > 45) { to.stun = Math.max(to.stun, Math.min(0.7, 0.15 + v / 480 + (g ? 0.25 : 0)) / Math.sqrt(to.m)); to.by = from.seat; to.byT = 3.5; }
      if (g) { from.glove = 0; w.events.push({ t: 'boxen', x, y }); }
    };
    const fa = Math.max(0, va), fb = Math.max(0, -vb);
    if (fa > 12 && fa >= fb * 0.6) push(a, b, fa, 1);
    if (fb > 12 && fb >= fa * 0.6) push(b, a, fb, -1);
    w.events.push({ t: 'hit', x, y, f, a: a.seat, b: b.seat });
  }

  function take(w, c, it) {
    if (it.kind === 'handschuh') c.glove = 12; else if (it.kind === 'dick') c.big = 7; else if (it.kind === 'turbo') c.turbo = 4.5;
    else for (const o of w.cars) if (o !== c && o.alive) o.dead = 1.7;
    w.events.push({ t: 'pick', kind: it.kind, x: it.x, y: it.y, seat: c.seat });
  }

  /** Ein Zeitschritt. gas[seat] ist true, solange der Knopf gedrückt ist. */
  function step(w, dt, gas) {
    w.t += dt;
    const swirl = w.arena === 'karussell' ? 0.55 * Math.min(1, w.t / 3) : 0;
    w.turn += swirl * dt;
    // Platte bröckelt
    if (!w.over && w.queue.length && w.t >= w.nextDrop) {
      const s = w.queue.shift(); s.state = WARN; s.t = C.warn;
      const last = w.queue.length === 0, ring = w.queue.length && w.queue[0].ring !== s.ring;
      w.nextDrop = w.t + (w.queue.length === 1 || last ? 3 : ring ? 1.8 : C.gap); w.events.push({ t: 'warn' });
    }
    for (const s of w.segs) if (s.state === WARN && (s.t -= dt) <= 0) { s.state = GONE; s.t = 0; w.events.push({ t: 'drop', seg: s }); }
    for (const p of w.posts) p.hit = Math.max(0, p.hit - dt * 4);
    for (let i = w.posts.length; i--;) if (!solid(w, w.posts[i].x, w.posts[i].y)) w.events.push({ t: 'postfall', post: w.posts.splice(i, 1)[0] });
    // Kisten
    if (w.t >= w.nextItem && w.items.length < 2 && !w.over) {
      w.nextItem = w.t + 4 + w.rand() * 2.5;
      for (let k = 0; k < 20; k++) {
        const a = w.rand() * 7, d = 0.75 * Math.sqrt(w.rand()), x = Math.cos(a) * d * w.ax, y = Math.sin(a) * d * w.ay, s = segAt(w, x, y);
        if (!s || s.state !== OK || w.cars.some((c) => c.alive && Math.hypot(c.x - x, c.y - y) < 34) || w.posts.some((p) => Math.hypot(p.x - x, p.y - y) < 24)) continue;
        w.items.push({ kind: ITEMS[Math.floor(w.rand() * ITEMS.length)], x, y, r: 8, t: 0 }); w.events.push({ t: 'item' }); break;
      }
    }
    for (let i = w.items.length; i--;) {
      const it = w.items[i]; it.t += dt;
      if (swirl) turnWith(w, it, swirl * dt);
      if (!solid(w, it.x, it.y)) { w.items.splice(i, 1); continue; }
      const c = w.cars.find((o) => o.alive && Math.hypot(o.x - it.x, o.y - it.y) < o.r + it.r - 2);
      if (c) { w.items.splice(i, 1); take(w, c, it); }
    }

    for (const c of w.cars) {
      const g = !!gas[c.seat], edge = g && !c.was; c.was = g;
      if (!c.alive) {   // Ausgeschiedene kreisen um die Platte und schießen Reifen hinein
        c.orbit += 0.95 * c.dir * dt; c.reload = Math.max(0, c.reload - dt);
        if (edge && c.reload <= 0 && !w.over && w.t - c.fellAt > 0.8) {
          const x = Math.cos(c.orbit) * ORBIT * w.ax, y = Math.sin(c.orbit) * ORBIT * w.ay, d = Math.hypot(x, y);
          w.tyres.push({ x, y, vx: -x / d * C.tyre, vy: -y / d * C.tyre, r: 7, m: 0.5, seat: c.seat, air: true, t: 0, off: 0 });
          c.reload = C.reload; c.dir = -c.dir; w.events.push({ t: 'tyre', x, y, seat: c.seat });
        }
        continue;
      }
      for (const k of ['stun', 'glove', 'big', 'turbo', 'dead', 'byT']) c[k] = Math.max(0, c[k] - dt);
      if (!c.byT) c.by = -1;
      const tr = c.big ? R * 1.4 : R; c.r += (tr - c.r) * Math.min(1, dt * 9); c.m = Math.pow(c.r / R, 3);
      const on = g && !c.stun && !c.dead;
      if (c.gas && !on && !g) c.dir = -c.dir;     // nach jedem Gasstoß andersherum drehen
      c.gas = on; c.held = g ? c.held + dt : 0;
      let fx = 0, fy = 0;                          // Tempo des Bodens
      if (swirl) { fx = -c.y / w.ay * w.ax * swirl; fy = c.x / w.ax * w.ay * swirl; }
      let vx = c.vx - fx, vy = c.vy - fy;
      if (on) {
        const ux = Math.cos(c.a), uy = Math.sin(c.a), acc = C.acc * (c.turbo ? 1.55 : 1);
        vx += ux * acc * dt; vy += uy * acc * dt;
        const s = -vx * uy + vy * ux, k = 1 - Math.exp(-C.side * dt); vx += uy * s * k; vy -= ux * s * k;
        const d = Math.exp(-C.drag * dt); vx *= d; vy *= d;
      } else {
        const d = Math.exp(-(c.stun ? C.slide : c.dead ? 2 : C.roll) * dt); vx *= d; vy *= d;
        if (!c.dead) c.a += c.dir * C.spin * (c.stun ? 2.6 : 1) * dt;
        if (swirl) c.a += swirl * dt * 0.5;
      }
      c.vx = vx + fx; c.vy = vy + fy; c.x += c.vx * dt; c.y += c.vy * dt;
    }
    for (let i = w.tyres.length; i--;) {
      const t = w.tyres[i]; t.t += dt; t.x += t.vx * dt; t.y += t.vy * dt;
      const k = Math.exp(-0.25 * dt); t.vx *= k; t.vy *= k;
      const s = solid(w, t.x, t.y);
      if (t.air) { if (s) t.air = false; } else t.off = s ? 0 : t.off + dt;
      if (t.off > 0.05 || t.t > 6 || (t.air && t.t > 1.6)) { w.tyres.splice(i, 1); w.events.push({ t: 'tyrefall', tyre: t }); }
    }
    const live = w.cars.filter((c) => c.alive);
    for (let i = 0; i < live.length; i++) {
      const c = live[i];
      for (let j = i + 1; j < live.length; j++) crash(w, c, live[j]);
      for (const p of w.posts) {
        const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy) || 0.01;
        if (d < c.r + p.r) {
          const nx = dx / d, ny = dy / d, v = c.vx * nx + c.vy * ny; c.x = p.x + nx * (c.r + p.r); c.y = p.y + ny * (c.r + p.r);
          if (v < 0) { const kick = 1.35 * -v + 45 / c.m; c.vx += nx * (kick); c.vy += ny * kick; c.stun = Math.max(c.stun, 0.22); p.hit = 1; w.events.push({ t: 'post', x: p.x + nx * p.r, y: p.y + ny * p.r }); }
        }
      }
      for (const t of w.tyres) {
        const f = bump(w, t, c, 0.9); if (!f) continue;
        c.vx += w.touch.nx * f * 0.2 / c.m; c.vy += w.touch.ny * f * 0.2 / c.m;
        c.stun = Math.max(c.stun, 0.3 / c.m); c.by = t.seat; c.byT = 3; w.events.push({ t: 'hit', x: w.touch.x, y: w.touch.y, f: f * 0.7, a: t.seat, b: c.seat, tyre: true });
      }
    }
    for (const c of live) {
      c.off = solid(w, c.x, c.y) ? 0 : c.off + dt;
      if (c.off > 0.07 && !w.over) {
        c.alive = false; c.fellAt = w.t; c.gas = false; c.orbit = Math.atan2(c.y / w.ay, c.x / w.ax); c.reload = 1;
        const by = w.cars.find((o) => o.seat === c.by && o !== c); if (by) by.kicks++;
        w.events.push({ t: 'fall', seat: c.seat, by: by ? by.seat : -1, x: c.x, y: c.y, vx: c.vx, vy: c.vy, a: c.a, r: c.r });
      }
    }
    if (!w.over) {
      const left = w.cars.filter((c) => c.alive);
      if (left.length <= 1) { w.over = true; w.winner = left.length ? left[0].seat : -1; w.events.push({ t: 'end', winner: w.winner }); }
    }
  }
  function turnWith(w, o, d) { const x = o.x / w.ax, y = o.y / w.ay, c = Math.cos(d), s = Math.sin(d); o.x = (x * c - y * s) * w.ax; o.y = (x * s + y * c) * w.ay; }

  root.Scooter = { create, step, segAt, solid, rho, RINGS, OK, WARN, GONE, R, ORBIT, C, ARENAS, ITEMS };
  if (typeof module !== 'undefined') module.exports = root.Scooter;
})(typeof window !== 'undefined' ? window : globalThis);
