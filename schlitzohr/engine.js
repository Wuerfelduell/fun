/* Schlitzohr: Strecken, Regeln und Physik, ohne Bild und Ton. Läuft im Browser (window.Schlitz) und in Node.
   Einheiten: die Welt ist 100 breit und 100 * q hoch, Zeiten in Sekunden.
   s ist die gefahrene Strecke auf der Mittellinie, off der Abstand einer Spur von ihr (rechts positiv). */
(function (root) {
  'use strict';
  const C = {
    acc: 84, vmax: 76,      // Gas: Anzug und Endtempo
    brake: 2.3,              // Loslassen bremst: Anteil des Tempos je Sekunde
    grip: 104,               // so viel Fliehkraft hält der Schlitz
    slipUp: 2.7, slipDown: 2.4, // wie schnell das Heck ausbricht und sich wieder fängt; bei 1 fliegt das Auto
    out: 1.4, ghost: 1.2,    // Zeit neben der Bahn, danach kurz unberührbar
    draft: 0.13,             // Windschatten: so viel mehr Endtempo
    wet: .7,                 // Halt in der Pfütze
    train: { v: 74, len: 42, warn: 1.7 }, vac: { v: 13, r: 6 },
    toss: 3,                 // so oft darf werfen, wer schon im Ziel ist
    lane: 5.6, len: 8.6, wid: 4.6,
  };
  const EDGE = 13;
  /* p: Ecken [x, Anteil der Höhe, Kurvenradius]. start, cross und jump liegen auf Geraden:
     [Nummer der Ecke, an der die Gerade beginnt, Stelle auf der Geraden 0 bis 1, Länge]; bei jump dazu das Mindesttempo.
     Gefahren: x Kreuzung auf einer Höhe, cat Katze, rail Bahnübergang und vac Saugroboter (Höhe ihrer Linie), wet nasse Ecken. */
  const TRACKS = [
    { id: 'teppich', name: 'Teppichrunde', p: [[13, 0, 18], [87, 0, 28], [87, 1, 20], [13, 1, 18], [13, .72, 20], [37, .5, 17], [13, .28, 20]], start: [0, .5], cross: [1, .5, 34] },
    { id: 'achter', name: 'Der Achter', p: [[13, 0, 18], [87, 0, 18], [87, .28, 18], [13, .72, 18], [13, 1, 18], [87, 1, 18], [87, .72, 18], [13, .28, 18]], start: [0, .3], cross: [4, .5, 32], x: true },
    { id: 'schanze', name: 'Sockensprung', p: [[13, 0, 18], [50, 0, 18], [50, .42, 18], [87, .42, 18], [87, 1, 20], [13, 1, 20]], start: [3, .35], cross: [4, .5, 30], jump: [5, .55, 15, 50] },
    { id: 'nacht', name: 'Licht aus', p: [[13, 0, 18], [87, 0, 15], [87, .3, 15], [50, .3, 15], [50, .7, 15], [87, .7, 15], [87, 1, 15], [13, 1, 18]], start: [7, .25], cross: [7, .68, 32], cat: true },
    { id: 'zug', name: 'Bahnübergang', p: [[13, 0, 18], [50, 0, 18], [50, .33, 18], [87, .33, 18], [87, 1, 18], [50, 1, 18], [50, .67, 18], [13, .67, 18]], start: [7, .72], cross: [3, .56, 26], rail: .5 },
    { id: 'herz', name: 'Herzrasen', p: [[25, 0, 24], [75, 0, 24], [87, .3, 30], [87, 1, 15], [50, .78, 18], [13, 1, 15], [13, .3, 30]], start: [2, .2], cross: [5, .5, 28], vac: .5 },
    { id: 'bad', name: 'Badetag', p: [[13, 0, 18], [63, 0, 18], [63, .26, 22], [87, .52, 22], [87, 1, 18], [37, 1, 18], [37, .74, 22], [13, .48, 22]], start: [0, .3], cross: [7, .5, 26], wet: [2, 4, 6] },
    { id: 'flug', name: 'Überflieger', p: [[13, 0, 18], [87, 0, 18], [87, .26, 16], [13, .74, 16], [13, 1, 18], [87, 1, 18], [87, .74, 16], [13, .26, 16]], start: [0, .3], cross: [4, .5, 32], jump: [2, .5, 40, 35] },
  ];

  /** Baut aus den Ecken Geraden und Bögen und tastet sie fein ab. */
  function build(track, q, lanes) {
    const H = 100 * q, n = track.p.length, P = track.p.map(([x, f, r]) => ({ x, y: EDGE + f * (H - 2 * EDGE), r }));
    const edge = P.map((a, i) => { const b = P[(i + 1) % n], l = Math.hypot(b.x - a.x, b.y - a.y); return { l, ux: (b.x - a.x) / l, uy: (b.y - a.y) / l, h: Math.atan2(b.y - a.y, b.x - a.x) }; });
    P.forEach((c, i) => {
      let d = edge[i].h - edge[(i + n - 1) % n].h; d = Math.atan2(Math.sin(d), Math.cos(d));
      c.turn = d; c.t = c.r * Math.tan(Math.abs(d) / 2);
    });
    edge.forEach((e, i) => { const a = P[i], b = P[(i + 1) % n], f = e.l / (a.t + b.t); if (f < 1) for (const c of [a, b]) { c.t *= f; c.r *= f; } });
    const parts = [], line = [];
    let L = 0;
    P.forEach((c, i) => {
      const e0 = edge[(i + n - 1) % n], e = edge[i], next = P[(i + 1) % n];
      const arc = Math.abs(c.turn) * c.r; parts.push({ s: L, l: arc, x: c.x - e0.ux * c.t, y: c.y - e0.uy * c.t, h: e0.h, k: Math.sign(c.turn) / c.r }); L += arc;
      const l = Math.max(0, e.l - c.t - next.t); line[i] = { s: L, l }; parts.push({ s: L, l, x: c.x + e.ux * c.t, y: c.y + e.uy * c.t, h: e.h, k: 0 }); L += l;
    });
    const on = ([i, f]) => line[i].s + line[i].l * f, zero = on(track.start), wrap = (s) => ((s % L) + L) % L;
    const N = Math.round(L / 0.5), X = [], Y = [], A = [], K0 = [], K = [];
    for (let i = 0; i < N; i++) {
      const s = wrap(zero + i * L / N); let p = parts[0]; for (const o of parts) if (o.s <= s && o.l > 0) p = o;
      const d = Math.min(p.l, s - p.s);
      if (p.k) { const h = p.h + p.k * d; X.push(p.x + (Math.sin(h) - Math.sin(p.h)) / p.k); Y.push(p.y - (Math.cos(h) - Math.cos(p.h)) / p.k); A.push(h); }
      else { X.push(p.x + Math.cos(p.h) * d); Y.push(p.y + Math.sin(p.h) * d); A.push(p.h); }
      K0.push(p.k);
    }
    for (let i = 0; i < N; i++) { let k = 0; for (let j = -3; j <= 3; j++) k += K0[(i + j + N) % N]; K.push(k / 7); }
    const range = (z) => { if (!z) return null; const m = wrap(on(z) - zero); return { a: m - z[2] / 2, b: m + z[2] / 2, v: z[3] }; };
    const g = { id: track.id, track, H, L, N, X, Y, A, K, lanes, cross: range(track.cross), jump: range(track.jump), straights: [], bends: [] };
    // Mitten der Geraden und Kurven, für Blitze und Marmelade
    parts.forEach((p) => { const m = wrap(p.s + p.l / 2 - zero); if (p.k && p.l > 12) g.bends.push(m); if (!p.k && p.l > 20) g.straights.push(m); });
    if (track.cat) g.paw = [[2, .5], [3, .5], [4, .5]].map((z) => wrap(on(z) - zero));
    const y = track.rail || track.vac; g.xing = []; g.wet = [];
    if (y) { g.line = EDGE + y * (H - 2 * EDGE); for (let i = 0; i < N; i++) if ((Y[i] - g.line) * (Y[(i + 1) % N] - g.line) <= 0 && Math.abs(Math.sin(A[i])) > .5) g.xing.push(i * L / N); g.xing = g.xing.filter((s, i, a) => !i || s - a[i - 1] > 3); }
    for (const c of track.wet || []) { const p = parts[c * 2], m = wrap(p.s + p.l / 2 - zero); g.wet.push({ a: m - 7, b: m + 7 }); }
    return g;
  }
  /** Halt an dieser Stelle der Strecke. */
  const gripAt = (g, s) => { if (!g.wet.length) return C.grip; s = ((s % g.L) + g.L) % g.L; return C.grip * (g.wet.some((z) => s > z.a && s < z.b) ? C.wet : 1); };
  const offOf = (g, l) => (l - (g.lanes - 1) / 2) * C.lane;
  const smooth = (t) => t * t * (3 - 2 * t);
  /** Ort auf der Bahn: Spur lane bei Strecke s. In der Weiche rückt jede Spur eine weiter, die letzte quert zur ersten. */
  function at(g, lane, s) {
    s = ((s % g.L) + g.L) % g.L;
    const f = s / g.L * g.N, i = Math.floor(f) % g.N, j = (i + 1) % g.N, u = f - Math.floor(f);
    let off = offOf(g, lane), slope = 0;
    if (g.lanes > 1 && s > g.cross.a && s < g.cross.b) {
      const to = offOf(g, (lane + 1) % g.lanes), t = (s - g.cross.a) / (g.cross.b - g.cross.a);
      slope = Math.atan((to - off) * 6 * t * (1 - t) / (g.cross.b - g.cross.a)); off += (to - off) * smooth(t);
    }
    let dh = g.A[j] - g.A[i]; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    const h = g.A[i] + dh * u, k = g.K[i], c = 1 - k * off;
    return { x: g.X[i] + (g.X[j] - g.X[i]) * u - Math.sin(h) * off, y: g.Y[i] + (g.Y[j] - g.Y[i]) * u + Math.cos(h) * off, h: h + slope, base: h, c, k: k / c, off };
  }
  /** So schnell darf man dort höchstens dauerhaft fahren. */
  const limit = (g, lane, s, grip = gripAt(g, s)) => { const k = Math.abs(at(g, lane, s).k); return k < 0.004 ? 999 : Math.sqrt(grip / k); };

  /** Jedes Auto soll jede Spur gleich oft fahren, darum ist die Rundenzahl ein Vielfaches der Spuren. */
  const lapsFor = (lanes) => (lanes === 3 ? 6 : 4);

  /** slots: Zahl der Spuren; in den Läufen zu fünft und sechst darf eine leer bleiben. */
  function create({ track = 0, q = 1.3, seats, lanes = seats.map((_, i) => i), slots = seats.length, laps, rand = Math.random }) {
    const g = build(TRACKS[track], q, slots);
    const w = { g, rand, t: 0, go: false, cars: [], items: [], events: [], laps: laps || lapsFor(slots), done: 0, over: false, nextItem: 5, paw: null, nextPaw: 6, train: null, nextTrain: 3.5, trains: 0, vac: g.track.vac ? { x: 50, dir: rand() < .5 ? -1 : 1, hold: 2, a: 0 } : null };
    w.cars = seats.map((seat, i) => ({ seat, lane: lanes[i], s: 0, v: 0, slip: 0, stress: 0, gas: false, early: false, fly: 0, ghost: 0, air: 0, turbo: 0, jam: 0, draft: 0, spin: 0, start: 0, place: 0, time: 0, outs: 0, hit: 0, best: 0, lapAt: 0, tossAt: 0 }));
    for (const c of w.cars) locate(w, c);
    return w;
  }
  function locate(w, c) { const p = at(w.g, c.lane, c.s); c.x = p.x; c.y = p.y; c.h = p.h; c.base = p.base; c.k = p.k; c.c = p.c; }

  function out(w, c, why, vx, vy) {
    if (c.fly || c.ghost) return;
    c.fly = C.out; c.outs++; c.vx = vx ?? Math.cos(c.h) * c.v; c.vy = vy ?? Math.sin(c.h) * c.v; c.spinV = (c.k < 0 ? -1 : 1) * (6 + c.v * .08); c.why = why; c.swept = [];
    w.events.push({ t: 'out', seat: c.seat, why, x: c.x, y: c.y });
  }

  /** Reihenfolge jetzt: erst die im Ziel, dann nach Strecke. */
  const order = (w) => [...w.cars].sort((a, b) => (a.place || 9) - (b.place || 9) || b.s - a.s);

  function step(w, dt, gas) {
    const g = w.g;
    if (!w.go) { for (const c of w.cars) { c.gas = !!gas[c.seat]; c.early = c.gas; } return; }
    w.t += dt;
    for (const c of w.cars) {
      const was = c.gas; c.gas = !!gas[c.seat];
      for (const k of ['ghost', 'turbo', 'jam', 'hit']) c[k] = Math.max(0, c[k] - dt);
      if (c.fly) {     // neben der Bahn: rutschen, liegen bleiben, zurück in den Schlitz
        c.fly -= dt; const d = Math.exp(-3 * dt); c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= d; c.vy *= d; c.h += c.spinV * dt; c.spinV *= d;
        if (c.x < 3 || c.x > 97) { c.vx *= -.6; c.x = Math.max(3, Math.min(97, c.x)); }
        if (c.y < 3 || c.y > g.H - 3) { c.vy *= -.6; c.y = Math.max(3, Math.min(g.H - 3, c.y)); }
        if (c.fly <= 0) { c.fly = 0; c.v = 0; c.slip = 0; c.stress = 0; c.air = 0; c.ghost = C.ghost; if (c.why === 'tief') c.s += g.jump.b + 2 - (c.s % g.L); locate(w, c); w.events.push({ t: 'back', seat: c.seat, x: c.x, y: c.y }); }
        continue;
      }
      if (c.place) { if (c.gas && !was && w.t > c.tossAt && w.done < w.cars.length) toss(w, c); c.v += (30 - c.v) * Math.min(1, dt * 2); c.slip = 0; c.stress = 0; }
      else if (!c.air) {
        // Start: wer schon vor Grün drückt, dreht durch; wer genau trifft, bekommt Schwung
        if (!c.start && c.gas) { c.start = c.early ? 1 : was ? 3 : w.t < 0.32 ? 2 : 3; if (c.start === 2) { c.v = 34; } if (c.start !== 3) w.events.push({ t: c.start === 1 ? 'early' : 'perfect', seat: c.seat, x: c.x, y: c.y }); }
        const top = C.vmax * (1 + (c.turbo ? .3 : 0) + c.draft * C.draft), weak = c.start === 1 && w.t < 0.9 ? .3 : 1;
        if (c.turbo) c.v += (top - c.v) * Math.min(1, 6 * dt);
        else if (c.gas) c.v += C.acc * weak * (1 - c.v / top) * dt;
        else c.v *= Math.exp(-C.brake * dt);
        c.stress = c.v * c.v * Math.abs(c.k) / (gripAt(g, c.s) * (c.jam ? .62 : 1));
        if (c.stress > 1) { c.slip += (c.stress - 1) * C.slipUp * dt; c.v *= Math.exp(-.35 * dt); } else c.slip = Math.max(0, c.slip - C.slipDown * dt);
        if (c.slip >= 1) { out(w, c, 'kurve'); continue; }
      }
      const before = ((c.s % g.L) + g.L) % g.L, lap = Math.floor(c.s / g.L), ds = c.v * dt / c.c;
      c.s += ds; const now = before + ds;
      if (c.air) { c.air = Math.max(0, (g.jump.b - now) / (g.jump.b - g.jump.a)); if (!c.air) w.events.push({ t: 'land', seat: c.seat, x: c.x, y: c.y }); }
      else if (g.jump && before < g.jump.a && now >= g.jump.a) {
        if (c.v < g.jump.v && !c.place) { c.s += 4; locate(w, c); out(w, c, 'tief', Math.cos(c.h) * 12, Math.sin(c.h) * 12); continue; }
        c.air = 1; w.events.push({ t: 'jump', seat: c.seat });
      }
      if (before < g.cross.b && now >= g.cross.b) c.lane = (c.lane + 1) % g.lanes;
      if (!c.place && Math.floor(c.s / g.L) > lap) {
        const t = w.t - c.lapAt; c.lapAt = w.t; if (!c.best || t < c.best) c.best = t;
        if (c.s >= w.laps * g.L) { c.place = ++w.done; c.time = w.t; w.events.push({ t: 'finish', seat: c.seat, place: c.place, x: c.x, y: c.y }); }
        else w.events.push({ t: 'lap', seat: c.seat, left: w.laps - lap - 1 });
      }
      locate(w, c);
    }
    contacts(w, dt); things(w, dt);
    if (w.done === w.cars.length) w.over = true;
  }

  /** Wer im Ziel ist, wirft den anderen Glibber in eine Kurve. */
  function toss(w, c) {
    const g = w.g; if (w.items.length > 5) return; c.tossAt = w.t + C.toss;
    for (let k = 0; k < 12; k++) { const s = g.bends[Math.floor(w.rand() * g.bends.length)], lane = Math.floor(w.rand() * g.lanes), p = at(g, lane, s); if (w.items.some((i) => Math.hypot(i.x - p.x, i.y - p.y) < 8) || w.cars.some((o) => !o.place && Math.hypot(o.x - p.x, o.y - p.y) < 22)) continue; w.items.push({ kind: 'glibber', s, lane, x: p.x, y: p.y, h: p.h, t: 0, uses: 1 }); w.events.push({ t: 'wurf', seat: c.seat, x: p.x, y: p.y }); return; }
  }

  function contacts(w, dt) {
    const on = w.cars.filter((c) => !c.fly && !c.place);
    for (const c of on) {
      c.draftTo = 0;
      const ux = Math.cos(c.h), uy = Math.sin(c.h);
      for (const o of on) {
        if (o === c) continue;
        const dx = o.x - c.x, dy = o.y - c.y, da = dx * ux + dy * uy, dl = -dx * uy + dy * ux, turn = Math.cos(o.base - c.base);
        if (da > 5 && da < 26 && Math.abs(dl) < 7 && turn > .85 && c.v > 38) c.draftTo = 1;
        if (c.ghost || o.ghost || c.air || o.air || da <= 0 || da > C.len || Math.abs(dl) > C.wid * .85) continue;
        if (turn < .6) {      // Kreuzung: wer in die Seite getroffen wird, fliegt
          if (Math.abs(dl) > C.wid * .8 || c.v < 12) continue;
          w.events.push({ t: 'crash', x: (c.x + o.x) / 2, y: (c.y + o.y) / 2, f: c.v }); out(w, o, 'quer', Math.cos(o.h) * o.v * .5 + ux * c.v * .7, Math.sin(o.h) * o.v * .5 + uy * c.v * .7); c.v *= .35; o.v = 0; c.ghost = .3;
        } else if (c.v > o.v * .93) {   // Auffahren: hinten bremst es, vorn schiebt es
          const f = c.v - o.v; if (!c.hit && f > 6) { c.hit = .4; o.slip += Math.min(.35, f / 130); o.v += f * .35; w.events.push({ t: 'crash', x: (c.x + o.x) / 2, y: (c.y + o.y) / 2, f }); }
          c.v = Math.min(c.v, o.v * .93);
        }
      }
      c.draft += (c.draftTo - c.draft) * Math.min(1, dt * 5);
    }
    // Wer hinausfliegt, kann die äußeren Spuren mit abräumen
    for (const f of w.cars) if (f.fly && f.why !== 'tief' && Math.hypot(f.vx, f.vy) > 20) for (const c of on) {
      if (c.fly || c.ghost || c.air || f.swept.includes(c.seat) || Math.hypot(c.x - f.x, c.y - f.y) > 6) continue;
      f.swept.push(c.seat); c.slip += .55; c.v *= .7; f.vx *= .6; f.vy *= .6; w.events.push({ t: 'crash', x: (c.x + f.x) / 2, y: (c.y + f.y) / 2, f: 40 }); if (c.slip >= 1) out(w, c, 'mit');
    }
  }

  function things(w, dt) {
    const g = w.g, near = (c, x, y, r) => !c.fly && !c.place && !c.air && Math.hypot(c.x - x, c.y - y) < r;
    if (w.t > w.nextItem && w.items.length < 3) {
      w.nextItem = w.t + 3 + w.rand() * 2.5;
      const kind = w.rand() < .62 ? 'blitz' : 'glibber', list = kind === 'blitz' ? g.straights : g.bends, s = list[Math.floor(w.rand() * list.length)], lane = Math.floor(w.rand() * g.lanes), p = at(g, lane, s);
      const bad = (z, m) => z && s > z.a - m && s < z.b + m;
      if (!bad(g.cross, 4) && !bad(g.jump, 12) && !w.items.some((i) => Math.hypot(i.x - p.x, i.y - p.y) < 9) && !w.cars.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 20)) { w.items.push({ kind, s, lane, x: p.x, y: p.y, h: p.h, t: 0, uses: 0 }); w.events.push({ t: 'item', x: p.x, y: p.y }); }
    }
    for (let i = w.items.length; i--;) {
      const it = w.items[i]; it.t += dt; let gone = it.t > 16;
      for (const c of w.cars) if (near(c, it.x, it.y, 4)) {
        if (it.kind === 'blitz') { c.turbo = .9; gone = true; w.events.push({ t: 'turbo', seat: c.seat, x: it.x, y: it.y }); break; }
        if (!c.jam) { it.uses++; w.events.push({ t: 'glibber', seat: c.seat, x: it.x, y: it.y }); if (it.uses > 2) gone = true; } c.jam = .45;
      }
      if (gone) w.items.splice(i, 1);
    }
    if (g.track.rail) {
      if (!w.train && w.t > w.nextTrain) { w.train = { t: -C.train.warn, dir: w.trains++ % 2 ? -1 : 1 }; w.events.push({ t: 'schranke' }); }
      const z = w.train;
      if (z) {
        const old = z.t; z.t += dt; if (old < 0 && z.t >= 0) w.events.push({ t: 'zug' }); const [lo, hi] = span(z);
        if (z.t > 0) for (const c of w.cars) if (!c.fly && !c.ghost && !c.place && c.x > lo - 2 && c.x < hi + 2 && Math.abs(c.y - g.line) < 5.4) out(w, c, 'zug', z.dir * 55, Math.sign(Math.sin(c.h) || 1) * -26);
        if (z.t > (124 + C.train.len) / C.train.v) { w.train = null; w.nextTrain = w.t + 3.2 + w.rand() * 2.5; }
      }
    }
    if (w.vac) {
      const z = w.vac; z.hold = Math.max(0, z.hold - dt); if (!z.hold) { z.x += z.dir * C.vac.v * dt; z.a += dt * 2; } if (z.x < -9 || z.x > 109) { z.dir = z.x < 0 ? 1 : -1; z.x = z.x < 0 ? -9 : 109; z.hold = 1.5; }
      for (const c of w.cars) if (!c.ghost && near(c, z.x, g.line, C.vac.r + 2)) { const l = Math.sign(c.x - z.x) || 1; out(w, c, 'sauger', l * 26, -Math.sin(c.h) * c.v * .55); z.dir = -z.dir; z.hold = .5; }
      for (let i = w.items.length; i--;) if (Math.hypot(w.items[i].x - z.x, w.items[i].y - g.line) < C.vac.r + 1) { w.items.splice(i, 1); w.events.push({ t: 'schlurf', x: z.x, y: g.line }); }
    }
    if (!g.paw) return;
    if (!w.paw && w.t > w.nextPaw) { const s = g.paw[Math.floor(w.rand() * g.paw.length)], p = at(g, Math.floor(w.rand() * g.lanes), s); w.paw = { s, x: p.x, y: p.y, t: 0, down: false }; w.events.push({ t: 'miau' }); }
    if (w.paw) {
      const p = w.paw; p.t += dt;
      if (p.t > 1.15 && !p.down) { p.down = true; w.events.push({ t: 'paw', x: p.x, y: p.y }); }
      if (p.t > 1.15 && p.t < 1.6) for (const c of w.cars) if (!c.ghost && near(c, p.x, p.y, 6.5)) out(w, c, 'katze', (c.x - p.x) * 6 - 30, (c.y - p.y) * 9);
      if (p.t > 2) { w.paw = null; w.nextPaw = w.t + 3.5 + w.rand() * 3; }
    }
  }

  /** Von wo bis wo der Zug gerade steht. */
  const span = (z, t = z.t) => { const h = z.dir > 0 ? -12 + C.train.v * t : 112 - C.train.v * t; return z.dir > 0 ? [h - C.train.len, h] : [h, h + C.train.len]; };

  /* Bots schauen voraus, wie schnell die nächste Kurve höchstens geht. nerve: wie nah sie an die Grenze gehen. */
  const LEVELS = [{ nerve: .7, wob: .14, lag: .2, start: [.45, .5] }, { nerve: .84, wob: .12, lag: .16, start: [.25, .4] }, { nerve: .93, wob: .08, lag: .12, start: [.12, .22] }];
  // lag: so spät reagiert ein Bot, wie ein Daumen. rivals: Plätze der Menschen; liegt ein Bot weit vor ihnen, fährt er etwas ruhiger.
  const newBot = (level, rand = Math.random, rivals = null) => ({ ...LEVELS[level], rivals, q: [], level, m: 1, next: 0, go: LEVELS[level].start[0] + rand() * LEVELS[level].start[1], wary: true });
  function think(w, c, b, dt) {
    if (!w.go || w.t < b.go || c.place) return false;
    b.q.push([w.t, wish(w, c, b, dt)]); let g = b.last || false; while (b.q.length && b.q[0][0] <= w.t - b.lag) g = b.q.shift()[1]; return (b.last = g);
  }
  function wish(w, c, b, dt) {
    if ((b.next -= dt) <= 0) { b.next = .5 + w.rand(); b.m = b.nerve + (w.rand() * 2 - 1) * b.wob; b.wary = w.rand() < .6 + b.level * .15; if (b.rivals) { const d = (c.s - Math.max(...w.cars.filter((o) => b.rivals.includes(o.seat)).map((o) => o.s))) / w.g.L; b.m -= Math.max(-.05, Math.min(.12, d * .3)); } }
    let v = 999;
    for (let d = 0; d < 44; d += 2.5) {
      const it = w.items.find((i) => i.kind === 'glibber' && i.lane === c.lane && Math.abs(((i.s - c.s - d) % w.g.L + w.g.L * 1.5) % w.g.L - w.g.L / 2) < 6);
      v = Math.min(v, limit(w.g, c.lane, c.s + d, gripAt(w.g, c.s + d) * (it && b.wary ? .62 : 1)) * b.m + C.brake * d * .8);
    }
    if (w.paw && b.wary) { const d = ((w.paw.s - c.s) % w.g.L + w.g.L) % w.g.L; if (d < 34 && d > 5 && w.paw.t < 1.6) v = Math.min(v, Math.max(0, d - 11) * C.brake); }
    if ((w.train || w.vac) && b.wary) for (const s of w.g.xing) {
      const d = ((s - c.s) % w.g.L + w.g.L) % w.g.L; if (d > 46 || d < 6) continue;
      const x = at(w.g, c.lane, s).x, eta = Math.max(0, d - 6) / (c.v + 9); let block = false;
      if (w.vac) block = Math.abs(w.vac.x + (w.vac.hold ? 0 : w.vac.dir * C.vac.v * eta) - x) < C.vac.r + 4.5;
      else for (const e of [-.15, 0, .15, .35]) { const [lo, hi] = span(w.train, w.train.t + eta + e); if (x > lo - 5 && x < hi + 5) block = true; }
      if (block) v = Math.min(v, Math.max(0, d - 13) * C.brake);
    }
    if (w.g.track.x && b.wary) for (const o of w.cars) {   // an der Kreuzung Vorfahrt gewähren
      if (o === c || o.fly || Math.cos(o.h - c.h) > .8) continue;
      const mx = 50 - c.x, my = w.g.H / 2 - c.y, d = mx * Math.cos(c.h) + my * Math.sin(c.h), e = (50 - o.x) * Math.cos(o.h) + (w.g.H / 2 - o.y) * Math.sin(o.h);
      if (d > 8 && d < 40 && e > -6 && e < 40 && Math.abs(d / (c.v + 9) - e / (o.v + 9)) < .16 && (d > e || c.seat > o.seat)) v = Math.min(v, c.v * .8);
    }
    return c.v < v;
  }

  root.Schlitz = { C, TRACKS, build, at, limit, create, step, order, newBot, think, lapsFor, offOf, span };
  if (typeof module !== 'undefined') module.exports = root.Schlitz;
})(typeof window !== 'undefined' ? window : globalThis);
