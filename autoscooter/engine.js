/* Autoscooter: Regeln und Physik, ohne Bild und Ton. Läuft im Browser (window.Scooter) und in Node.
   Einheiten: die Platte ist im Mittel 100 breit (Halbmesser), Zeiten in Sekunden.
   rho ist der Abstand zur Mitte, 1 heißt Plattenrand. Die Platte darf eine Ellipse sein. */
(function (root) {
  'use strict';
  const RINGS = [            // von außen nach innen: so fällt die Platte auch auseinander
    { a: 0.80, b: 1.00, n: 12 }, { a: 0.60, b: 0.80, n: 10 }, { a: 0.40, b: 0.60, n: 8 }, { a: 0.22, b: 0.40, n: 6 }, { a: 0, b: 0.22, n: 1 },
  ];
  const OK = 0, WARN = 1, GONE = 2, TAU = Math.PI * 2;
  const R = 12.5, ORBIT = 1.12, HUB = 9, ARM = 0.68;   // außen am Rand kommt der Besen nicht hin
  const C = {
    spin: 3.5,               // Drehen ohne Gas, Bogenmaß je Sekunde
    acc: 290, drag: 2.3,     // Gas: Endtempo rund 125
    roll: 3.3, slide: 2.6,   // Ausrollen, Rutschen nach einem Treffer
    side: 3.2,               // Seitenführung unter Gas
    warn: 1.5, calm: 8, gap: 0.6,
    tyre: 165, reload: 2.6,
    tap: 0.34,               // zu fünft und sechst: so lange gibt ein Tipper Gas
    back: 1.3, fly: 0.9,     // Krone und Sterne: Pause nach dem Sturz, dann schwebt das Auto zurück
    crown: 9, stars: 7, limit: 35,   // Ziel in Sekunden mit Krone, in Sternen; spätestens dann ist Schluss
  };
  // Eis: wenig Halt beim Gasgeben, Rollen und Rutschen
  const ICE = { acc: 215, drag: 1.7, roll: 1.25, slide: 1.9, side: 1.1 };
  const ARENAS = ['platte', 'loch', 'flipper', 'karussell', 'eis', 'zahnrad', 'besen'];
  const MODES = ['oben', 'krone', 'sterne'];
  const ITEMS = ['handschuh', 'dick', 'turbo', 'strom', 'ballon', 'oel'];

  /** cars: [{ seat, home, team, boss }] mit home = Startwinkel in rad. q = Höhe durch Breite der Platte.
      Ohne team fährt jeder für sich. mode: 'oben' (wer zuletzt oben ist), 'krone' (lange halten), 'sterne' (sammeln). */
  function create({ cars, arena = 'platte', mode = 'oben', q = 1, rand = Math.random }) {
    const many = cars.length > 4, size = many ? 118 : 100, ax = size / Math.sqrt(q), ay = size * Math.sqrt(q);   // ab fünf Autos mehr Platz und sanftere Rempler
    const w = { ax, ay, many, arena, mode, rand, t: 0, turn: 0, cars: [], tyres: [], items: [], posts: [], segs: [], queue: [], events: [], oil: [], stars: [], crown: null, arm: null,
      over: false, winner: -1, winners: [], nextItem: 4, nextStar: 0.5, phys: arena === 'eis' ? { ...C, ...ICE } : C };
    const missing = (k, i) => (arena === 'loch' && k > (many ? 3 : 2)) || (arena === 'zahnrad' && k === 0 && i % (many ? 4 : 2) === 0);
    RINGS.forEach((r, k) => { for (let i = 0; i < r.n; i++) w.segs.push({ ring: k, i, state: missing(k, i) ? GONE : OK, t: 0 }); });
    RINGS.forEach((r, k) => {
      const row = w.segs.filter((s) => s.ring === k && s.state === OK);
      for (let i = row.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [row[i], row[j]] = [row[j], row[i]]; }
      if (mode === 'oben' || k === 0) w.queue.push(...row);   // bei Krone und Sternen bleibt innen alles stehen
    });
    w.nextDrop = C.calm;
    if (arena === 'flipper') for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; w.posts.push({ x: Math.cos(a) * 0.34 * ax, y: Math.sin(a) * 0.34 * ay, r: 9, hit: 0 }); }
    if (arena === 'besen') { w.arm = { a: rand() * TAU, v: 0, dir: rand() < 0.5 ? -1 : 1, hit: 0 }; w.posts.push({ x: 0, y: 0, r: HUB, hit: 0, hub: true }); }
    if (mode === 'krone') w.crown = { by: -1, x: 0, y: arena === 'loch' || arena === 'besen' ? 0.5 * ay * (rand() < 0.5 ? -1 : 1) : 0, t: 0, cool: 0 };
    w.cars = cars.map((c, i) => {
      const x = Math.cos(c.home) * 0.6 * ax, y = Math.sin(c.home) * 0.6 * ay, dir = i % 2 ? -1 : 1, base = c.boss ? R * 1.55 : R;
      return { ...c, team: c.team == null ? c.seat : c.team, x, y, vx: 0, vy: 0, a: Math.atan2(-y, -x) - dir * 1.3, dir, base, r: base, m: c.boss ? 2.3 : 1, gas: false, was: false, held: 0, alive: true,
        stun: 0, off: 0, by: -1, byT: 0, glove: 0, big: 0, turbo: 0, dead: 0, oil: 0, oilT: 0, kicks: 0, orbit: 0, reload: 0, fellAt: 0, balloon: false, fly: 0, safe: 0, back: 0, hold: 0, stars: 0, lost: 0 };
    });
    return w;
  }

  const rho = (w, x, y) => Math.hypot(x / w.ax, y / w.ay);
  function segAt(w, x, y) {
    const d = rho(w, x, y); if (d > 1) return null;
    let k = RINGS.findIndex((r) => d >= r.a); if (k < 0) k = RINGS.length - 1;
    const n = RINGS[k].n;
    let a = (Math.atan2(y / w.ay, x / w.ax) - w.turn) % TAU; if (a < 0) a += TAU;
    let base = 0; for (let i = 0; i < k; i++) base += RINGS[i].n;
    return w.segs[base + Math.min(n - 1, Math.floor(a / TAU * n))];
  }
  const solid = (w, x, y) => { const s = segAt(w, x, y); return !!s && s.state !== GONE; };
  const firm = (w, x, y, m) => [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([dx, dy]) => { const s = segAt(w, x + dx, y + dy); return s && s.state === OK; });
  /** Ein Platz auf festem Boden, weit weg von den anderen; null, wenn es keinen gibt. */
  function spot(w, far, margin, room) {
    let best = null, score = -1;
    for (let k = 0; k < 40; k++) {
      const a = w.rand() * TAU, d = 0.82 * Math.sqrt(w.rand()), x = Math.cos(a) * d * w.ax, y = Math.sin(a) * d * w.ay;
      if (!firm(w, x, y, margin) || w.posts.some((p) => Math.hypot(p.x - x, p.y - y) < p.r + room)) continue;
      const near = Math.min(200, ...w.cars.filter((c) => c.alive).map((c) => Math.hypot(c.x - x, c.y - y)), ...w.items.concat(w.stars).map((c) => Math.hypot(c.x - x, c.y - y) + 12));
      if (near >= far) return { x, y }; if (near > score) { score = near; best = { x, y }; }
    }
    return best;
  }
  const total = (w, team, key) => w.cars.reduce((s, c) => s + (c.team === team ? c[key] : 0), 0);
  const goal = (w) => Math.round((w.mode === 'krone' ? C.crown : C.stars) * (w.many ? 0.7 : 1) * [1, 1, 1.4, 1.8][Math.max(...w.cars.map((c) => w.cars.filter((o) => o.team === c.team).length))]);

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
    const f = bump(w, a, b, w.many ? 0.4 : 0.6); if (!f) return;
    const { nx, ny, va, vb, x, y } = w.touch, mates = a.team === b.team;
    // Wer schneller hineinfährt, ist der Rempler: der andere fliegt weiter, als die Physik es will.
    const push = (from, to, v, sx) => {
      if (mates) return;      // Kollegen prallen nur ab
      const g = from.glove > 0 && v > 30; const k = (v > 45 ? (w.many ? 0.1 : 0.2) : 0.05) + (g ? 0.95 : 0);
      to.vx += sx * nx * v * k * from.m / to.m; to.vy += sx * ny * v * k * from.m / to.m;
      if (v > 45) {
        to.stun = Math.max(to.stun, Math.min(0.7, 0.15 + v / 480 + (g ? 0.25 : 0)) / Math.sqrt(to.m)); to.by = from.seat; to.byT = 3.5;
        rob(w, from, to, v, x, y);
      }
      if (g) { from.glove = 0; w.events.push({ t: 'boxen', x, y }); }
    };
    const fa = Math.max(0, va), fb = Math.max(0, -vb);
    if (fa > 12 && fa >= fb * 0.6) push(a, b, fa, 1);
    if (fb > 12 && fb >= fa * 0.6) push(b, a, fb, -1);
    w.events.push({ t: 'hit', x, y, f, a: a.seat, b: b.seat });
  }
  /** Ein guter Rempler holt die Krone oder schlägt einen Stern heraus. */
  function rob(w, from, to, v, x, y) {
    if (w.crown && w.crown.by === to.seat && !w.crown.cool) { w.crown.by = from.seat; w.crown.cool = 0.7; w.events.push({ t: 'krone', seat: from.seat, from: to.seat, x, y }); }
    if (w.mode === 'sterne' && to.stars > 0 && v > 85 && to.lost <= 0) { to.stars--; to.lost = 0.8; scatter(w, to, 1); }
  }
  function scatter(w, c, n) {
    for (let i = 0; i < n; i++) { const p = spot(w, 30, 6, 10); if (p) w.stars.push({ x: p.x, y: p.y, fx: c.x, fy: c.y, r: 6, t: 0 }); }
    w.events.push({ t: 'verloren', seat: c.seat, x: c.x, y: c.y, n });
  }

  function take(w, c, it) {
    if (it.kind === 'handschuh') c.glove = 12; else if (it.kind === 'dick') c.big = 7; else if (it.kind === 'turbo') c.turbo = 4.5;
    else if (it.kind === 'ballon') c.balloon = true; else if (it.kind === 'oel') { c.oil = 3; c.oilT = 0.25; }
    else for (const o of w.cars) if (o.team !== c.team && o.alive && !o.fly) o.dead = 1.7;
    w.events.push({ t: 'pick', kind: it.kind, x: it.x, y: it.y, seat: c.seat });
  }

  function flyTo(w, c) {
    const p = spot(w, 45, 15, 18) || { x: w.crown ? 0 : 0.01, y: arena0(w) };
    c.alive = true; c.fly = C.fly; c.fx = c.x; c.fy = c.y; c.tx = p.x; c.ty = p.y; c.vx = c.vy = 0; c.off = c.stun = c.dead = 0; c.by = -1; c.byT = 0; c.gas = false;
  }
  const arena0 = (w) => (w.arena === 'loch' || w.arena === 'besen' ? 0.5 * w.ay : 0);

  function fall(w, c) {
    const by = w.cars.find((o) => o.seat === c.by && o.team !== c.team);
    if (c.balloon) { c.balloon = false; flyTo(w, c); w.events.push({ t: 'rettung', seat: c.seat, x: c.x, y: c.y }); return; }
    c.alive = false; c.fellAt = w.t; c.gas = false; c.orbit = Math.atan2(c.y / w.ay, c.x / w.ax); c.reload = 1; c.glove = c.big = c.turbo = c.dead = c.stun = c.oil = 0;
    if (by) by.kicks++;
    w.events.push({ t: 'fall', seat: c.seat, by: by ? by.seat : -1, x: c.x, y: c.y, vx: c.vx, vy: c.vy, a: c.a, r: c.r, crown: !!w.crown && w.crown.by === c.seat });
    if (w.mode !== 'oben') c.back = C.back;
    if (w.crown && w.crown.by === c.seat) dropCrown(w);
    if (w.mode === 'sterne' && c.stars) { const n = Math.ceil(c.stars / 3); c.stars -= n; scatter(w, c, n); }
  }
  function dropCrown(w) { const p = spot(w, 40, 10, 14) || { x: 0, y: arena0(w) }; Object.assign(w.crown, { by: -1, x: p.x, y: p.y, t: 0, cool: 0.4 }); }

  /** Ein Zeitschritt. gas[seat] ist true, solange der Knopf gedrückt ist. */
  function step(w, dt, gas) {
    const K = w.phys; w.t += dt;
    const swirl = w.arena === 'karussell' ? 0.55 * Math.min(1, w.t / 3) : 0;
    w.turn += swirl * dt;
    // Platte bröckelt
    if (!w.over && w.queue.length && w.t >= w.nextDrop) {
      const s = w.queue.shift(); s.state = WARN; s.t = C.warn;
      const last = w.queue.length === 0, ring = w.queue.length && w.queue[0].ring !== s.ring;
      w.nextDrop = w.t + (w.mode !== 'oben' ? 2.2 : w.queue.length === 1 || last ? 3 : ring ? 1.8 : C.gap); w.events.push({ t: 'warn' });
    }
    for (const s of w.segs) if (s.state === WARN && (s.t -= dt) <= 0) { s.state = GONE; s.t = 0; w.events.push({ t: 'drop', seg: s }); }
    for (const p of w.posts) p.hit = Math.max(0, p.hit - dt * 4);
    for (let i = w.posts.length; i--;) if (!solid(w, w.posts[i].x, w.posts[i].y)) { const p = w.posts.splice(i, 1)[0]; if (p.hub) w.arm = null; w.events.push({ t: 'postfall', post: p }); }
    if (w.arm) { const A = w.arm; A.v = A.dir * Math.min(1.35, Math.max(0, w.t - 1.2) * 0.35, 0.75 + w.t * 0.02); A.a += A.v * dt; A.hit = Math.max(0, A.hit - dt * 4); }
    // Kisten
    if (w.t >= w.nextItem && w.items.length < 2 && !w.over) {
      w.nextItem = w.t + 3.8 + w.rand() * 2.5;
      const p = spot(w, 34, 6, 15); if (p) { w.items.push({ kind: ITEMS[Math.floor(w.rand() * ITEMS.length)], x: p.x, y: p.y, r: 8, t: 0 }); w.events.push({ t: 'item' }); }
    }
    if (w.mode === 'sterne' && w.t >= w.nextStar && !w.over) { w.nextStar = w.t + 0.9; if (w.stars.length < Math.max(5, w.cars.length)) { const p = spot(w, 38, 6, 13); if (p) w.stars.push({ x: p.x, y: p.y, fx: p.x, fy: p.y, r: 6, t: 0 }); } }
    const free = (c) => c.alive && !c.fly;
    const grab = (list, fn) => { for (let i = list.length; i--;) {
      const it = list[i]; it.t += dt; if (swirl) turnWith(w, it, swirl * dt);
      if (!solid(w, it.x, it.y)) { list.splice(i, 1); continue; }
      const c = it.t > 0.3 && w.cars.find((o) => free(o) && Math.hypot(o.x - it.x, o.y - it.y) < o.r + it.r - 2);
      if (c) { list.splice(i, 1); fn(c, it); }
    } };
    grab(w.items, (c, it) => take(w, c, it));
    if (!w.over) grab(w.stars, (c, it) => { c.stars++; w.events.push({ t: 'stern', seat: c.seat, x: it.x, y: it.y, n: c.stars }); });
    if (w.crown) {
      const k = w.crown; k.t += dt; k.cool = Math.max(0, k.cool - dt);
      if (k.by < 0) {
        if (swirl) turnWith(w, k, swirl * dt);
        if (!solid(w, k.x, k.y)) dropCrown(w);
        const c = !k.cool && w.cars.find((o) => free(o) && Math.hypot(o.x - k.x, o.y - k.y) < o.r + 6);
        if (c) { k.by = c.seat; k.cool = 0.7; w.events.push({ t: 'krone', seat: c.seat, from: -1, x: k.x, y: k.y }); }
      } else if (!w.over) { const c = w.cars.find((o) => o.seat === k.by); k.x = c.x; k.y = c.y; if (free(c)) c.hold += dt; }
    }
    for (let i = w.oil.length; i--;) {
      const o = w.oil[i]; o.t -= dt; o.age += dt; if (swirl) turnWith(w, o, swirl * dt);
      if (o.t <= 0 || !solid(w, o.x, o.y)) { w.oil.splice(i, 1); continue; }
      const c = w.cars.find((q) => free(q) && Math.hypot(q.x - o.x, q.y - o.y) < o.r + q.r * 0.4 && !(q.team === o.team && o.age < 2.5));
      if (c) { c.stun = Math.max(c.stun, 0.75); c.vx *= 1.25; c.vy *= 1.25; if (o.team !== c.team) { c.by = o.by; c.byT = 3; } w.oil.splice(i, 1); w.events.push({ t: 'rutsch', seat: c.seat, x: o.x, y: o.y }); }
    }

    for (const c of w.cars) {
      const g = !!gas[c.seat], edge = g && !c.was; c.was = g; c.lost = Math.max(0, c.lost - dt); c.safe = Math.max(0, c.safe - dt);
      if (!c.alive) {
        if (w.mode !== 'oben') { if ((c.back -= dt) <= 0 && !w.over) { flyTo(w, c); w.events.push({ t: 'zurueck', seat: c.seat }); } continue; }
        // Ausgeschiedene kreisen um die Platte und schießen Reifen hinein
        c.orbit += 0.95 * c.dir * dt; c.reload = Math.max(0, c.reload - dt);
        if (edge && c.reload <= 0 && !w.over && w.t - c.fellAt > 0.8) {
          const x = Math.cos(c.orbit) * ORBIT * w.ax, y = Math.sin(c.orbit) * ORBIT * w.ay, d = Math.hypot(x, y);
          w.tyres.push({ x, y, vx: -x / d * C.tyre, vy: -y / d * C.tyre, r: 7, m: 0.5, seat: c.seat, team: c.team, air: true, t: 0, off: 0 });
          c.reload = C.reload; c.dir = -c.dir; w.events.push({ t: 'tyre', x, y, seat: c.seat });
        }
        continue;
      }
      if (c.fly) {      // schwebt an Ballons zurück auf die Platte
        c.fly = Math.max(0, c.fly - dt); const k = 1 - c.fly / C.fly, e = k * k * (3 - 2 * k);
        c.x = c.fx + (c.tx - c.fx) * e; c.y = c.fy + (c.ty - c.fy) * e; c.a += c.dir * C.spin * dt; c.r = c.base; c.m = c.boss ? 2.3 : 1;
        if (!c.fly) c.safe = 0.8; continue;
      }
      for (const k of ['stun', 'glove', 'big', 'turbo', 'dead', 'byT']) c[k] = Math.max(0, c[k] - dt);
      if (!c.byT) c.by = -1;
      const tr = c.big ? c.base * 1.4 : c.base; c.r += (tr - c.r) * Math.min(1, dt * 9); c.m = Math.pow(c.r / c.base, 3) * (c.boss ? 2.3 : 1);
      const on = g && !c.stun && !c.dead;
      if (c.gas && !on && !g) c.dir = -c.dir;     // nach jedem Gasstoß andersherum drehen
      c.gas = on; c.held = g ? c.held + dt : 0;
      let fx = 0, fy = 0;                          // Tempo des Bodens
      if (swirl) { fx = -c.y / w.ay * w.ax * swirl; fy = c.x / w.ax * w.ay * swirl; }
      let vx = c.vx - fx, vy = c.vy - fy;
      if (on) {
        const ux = Math.cos(c.a), uy = Math.sin(c.a), acc = K.acc * (c.turbo ? 1.55 : 1) * (c.boss ? 0.8 : 1) * (w.crown && w.crown.by === c.seat ? 0.9 : 1);
        vx += ux * acc * dt; vy += uy * acc * dt;
        const s = -vx * uy + vy * ux, k = 1 - Math.exp(-K.side * dt); vx += uy * s * k; vy -= ux * s * k;
        const d = Math.exp(-K.drag * dt); vx *= d; vy *= d;
      } else {
        const d = Math.exp(-(c.stun ? K.slide : c.dead ? Math.min(2, K.roll) : K.roll) * dt); vx *= d; vy *= d;
        if (!c.dead) c.a += c.dir * C.spin * (c.stun ? 2.6 : 1) * dt;
        if (swirl) c.a += swirl * dt * 0.5;
      }
      c.vx = vx + fx; c.vy = vy + fy; c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.oil && (c.oilT -= dt) <= 0 && Math.hypot(c.vx, c.vy) > 25) {
        c.oil--; c.oilT = 0.4; const x = c.x - Math.cos(c.a) * (c.r + 8), y = c.y - Math.sin(c.a) * (c.r + 8);
        if (solid(w, x, y)) w.oil.push({ x, y, r: 10, t: 10, age: 0, by: c.seat, team: c.team });
      }
    }
    for (let i = w.tyres.length; i--;) {
      const t = w.tyres[i]; t.t += dt; t.x += t.vx * dt; t.y += t.vy * dt;
      const k = Math.exp(-0.25 * dt); t.vx *= k; t.vy *= k;
      const s = solid(w, t.x, t.y);
      if (t.air) { if (s) t.air = false; } else t.off = s ? 0 : t.off + dt;
      if (t.off > 0.05 || t.t > 6 || (t.air && t.t > 1.6)) { w.tyres.splice(i, 1); w.events.push({ t: 'tyrefall', tyre: t }); }
    }
    const live = w.cars.filter(free);
    for (let i = 0; i < live.length; i++) {
      const c = live[i];
      for (let j = i + 1; j < live.length; j++) crash(w, c, live[j]);
      for (const p of w.posts) {
        const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy) || 0.01;
        if (d < c.r + p.r) {
          const nx = dx / d, ny = dy / d, v = c.vx * nx + c.vy * ny; c.x = p.x + nx * (c.r + p.r); c.y = p.y + ny * (c.r + p.r);
          if (v < 0) {
            const kick = p.hub ? 1.4 * -v : 1.35 * -v + 45 / c.m; c.vx += nx * kick; c.vy += ny * kick;
            if (!p.hub) { c.stun = Math.max(c.stun, 0.22); p.hit = 1; w.events.push({ t: 'post', x: p.x + nx * p.r, y: p.y + ny * p.r }); }
          }
        }
      }
      if (w.arm) sweep(w, c);
      for (const t of w.tyres) {
        const f = bump(w, t, c, 0.9); if (!f) continue;
        if (t.team !== c.team) { c.vx += w.touch.nx * f * 0.2 / c.m; c.vy += w.touch.ny * f * 0.2 / c.m; c.stun = Math.max(c.stun, 0.3 / c.m); c.by = t.seat; c.byT = 3; }
        w.events.push({ t: 'hit', x: w.touch.x, y: w.touch.y, f: f * 0.7, a: t.seat, b: c.seat, tyre: true });
      }
    }
    for (const c of live) {
      c.off = solid(w, c.x, c.y) ? 0 : c.off + dt;
      if (c.off > 0.07 && !w.over) fall(w, c);
    }
    if (!w.over) judge(w);
  }
  const armEnd = (w, k = 1) => [Math.cos(w.arm.a) * ARM * w.ax * k, Math.sin(w.arm.a) * ARM * w.ay * k];
  function sweep(w, c) {        // der Besenarm schiebt, was ihm im Weg steht
    const [ex, ey] = armEnd(w), l2 = ex * ex + ey * ey, s = Math.max(0.1, Math.min(1, (c.x * ex + c.y * ey) / l2)), px = ex * s, py = ey * s;
    const dx = c.x - px, dy = c.y - py, d = Math.hypot(dx, dy) || 0.01, need = c.r + 3.5; if (d >= need) return;
    const nx = dx / d, ny = dy / d, A = w.arm; c.x = px + nx * need; c.y = py + ny * need;
    const sx = -Math.sin(A.a) * ARM * w.ax * s * A.v, sy = Math.cos(A.a) * ARM * w.ay * s * A.v, v = (c.vx - sx) * nx + (c.vy - sy) * ny;
    if (v < 0) { c.vx -= nx * v * 1.1; c.vy -= ny * v * 1.1; if (v < -30) { A.hit = 1; w.events.push({ t: 'besen', x: px, y: py, f: -v, seat: c.seat }); } }
  }

  function judge(w) {
    const teams = [...new Set(w.cars.map((c) => c.team))]; let win = null;
    if (w.mode === 'oben') {
      const left = teams.filter((t) => w.cars.some((c) => c.team === t && c.alive)); if (left.length > 1) return; win = left.length ? left[0] : -1;
    } else {
      const key = w.mode === 'krone' ? 'hold' : 'stars', rank = teams.map((t) => [total(w, t, key), t]).sort((a, b) => b[0] - a[0]);
      if (rank[0][0] >= goal(w) || (w.t > C.limit && rank[0][0] > rank[1][0])) win = rank[0][1]; else return;
    }
    w.over = true; w.winners = w.cars.filter((c) => c.team === win).map((c) => c.seat); w.winner = w.winners.length ? w.winners[0] : -1; w.events.push({ t: 'end', winner: w.winner });
  }
  function turnWith(w, o, d) { const x = o.x / w.ax, y = o.y / w.ay, c = Math.cos(d), s = Math.sin(d); o.x = (x * c - y * s) * w.ax; o.y = (x * s + y * c) * w.ay; }

  root.Scooter = { create, step, segAt, solid, rho, total, goal, armEnd, RINGS, OK, WARN, GONE, R, ORBIT, C, ARENAS, MODES, ITEMS };
  if (typeof module !== 'undefined') module.exports = root.Scooter;
})(typeof window !== 'undefined' ? window : globalThis);
