/* Was dem Verkehr in die Quere kommt: Bahnlinie mit Zügen und kleine Blockaden.
 * Läuft ohne Browser; nur die draw-Funktionen brauchen einen Zeichenkontext.
 *
 * Jede Fahrtrichtung D einer Straße hat eine Liste D.obs mit Hindernissen:
 *   s = Haltepunkt, e = ab hier ist das Heck vorbei, k = Art ('bar', 'herd', 'lane', 'side').
 */
(function (root) {
'use strict';
const KP = typeof require !== 'undefined' && typeof module !== 'undefined' ? require('./junctions.js') : root.KP;
const { CELL, LW, half } = KP, LEN = 7, GAP = 2.6, BRK = 24;
const OPEN = 0, LEVEL = 1, BRIDGE = 2, TUNNEL = 3, LIFT = 4;
const COST = { [LEVEL]: 10, [BRIDGE]: 90, [TUNNEL]: 60 };

/* ---------- Bahn ---------- */
const TRAINS = [
  { name: 'Regionalbahn', p: 0.5, v: 42, cars: 3, l: 30 },
  { name: 'ICE', p: 0.22, v: 62, cars: 6, l: 30 },
  { name: 'Güterzug', p: 0.28, v: 28, cars: 10, l: 22 },
];
class Rail {
  constructor(W, y) { this.W = W; this.y = y; this.under = new Set(); this.mode = new Uint8Array(W); this.X = new Map(); this.trains = []; this.next = 12; this.dir = 1; }
  has(x, y) { return y === this.y && x >= 0 && x < this.W; }
  modeOf(x, a, owned, lv) { /* lv: Höhe je Arm, Straßentunnel stören die Bahn nicht */
    if (owned) return TUNNEL; a = a.map((c, d) => lv[d] < 0 ? 0 : c); if (!a.some(Boolean)) return OPEN;
    if (a[1] && a[3] && !a[0] && !a[2] && lv[1] > 0 && lv[3] > 0) return LIFT;
    if (a[0] || a[2] || a[1] !== a[3]) return TUNNEL;
    return a[1] >= 3 || this.under.has(x) ? BRIDGE : LEVEL;
  }
  levels(net, x) { return [0, 1, 2, 3].map(d => net.level(x, this.y, d)); }
  /* Straßen dürfen nicht auf den Gleisen enden */
  prune(net) { for (let x = 0; x < this.W; x++) { const a = net.arms(x, this.y); if (a.filter(Boolean).length === 1 && !net.owner.has(this.y * this.W + x)) net.setEdge(x, this.y, a.findIndex(Boolean), 0); } }
  /* nach jedem Umbau: Übergänge neu bestimmen und an die Straßen hängen */
  update(net) {
    const old = this.X; this.X = new Map();
    for (let x = 0; x < this.W; x++) {
      const m = this.mode[x] = this.modeOf(x, net.arms(x, this.y), net.owner.has(this.y * this.W + x), this.levels(net, x)); if (m === OPEN) this.under.delete(x);
      if (m === LEVEL) { const X = old.get(x) || { x, px: x * CELL, shut: false, g: 0, t: 0, ts: 0 }; X.cls = net.arms(x, this.y)[1]; X.D = []; this.X.set(x, X); }
    }
    for (const L of net.links) {
      for (const D of L.d) D.obs = D.obs.filter(o => o.k !== 'bar');
      for (const c of L.cells) {
        const x = c % this.W, X = (c / this.W | 0) === this.y && this.X.get(x); if (!X) continue;
        let s = 0, bd = 1e9; for (let i = 1; i < L.P.length; i++) { const a = L.P[i - 1], b = L.P[i], n = b.s - a.s || 1, f = Math.max(0, Math.min(1, ((X.px - a.x) * (b.x - a.x) + (this.y * CELL - a.y) * (b.y - a.y)) / (n * n))), d = Math.hypot(a.x + (b.x - a.x) * f - X.px, a.y + (b.y - a.y) * f - this.y * CELL); if (d < bd) { bd = d; s = a.s + n * f; } }
        for (const [i, m] of [[0, s], [1, L.len - s]]) { const o = { k: 'bar', s: m - 16.5, e: m + 9.5, X }; L.d[i].obs.push(o); X.D.push([L.d[i], o]); }
      }
    }
  }
  /* Mehrkosten und Fehler für geplante Straßen */
  plan(net, E, cls) {
    const T = new Map(), hit = (x, y, d, l) => { if (!this.has(x, y)) return; if (!T.has(x)) T.set(x, [net.arms(x, y), this.levels(net, x)]); T.get(x)[0][d] = cls; T.get(x)[1][d] = l; };
    for (const [x, y, d, l] of E) { hit(x, y, d, l || 0); hit(x + KP.DX[d], y + KP.DY[d], (d + 2) % 4, l || 0); }
    let cost = 0, top = 0;
    for (const [x, [a0, lv]] of T) {
      const a = a0.map((c, d) => lv[d] < 0 ? 0 : c);
      const own = net.owner.has(this.y * this.W + x); if (!own && (a.filter(Boolean).length === 1 || a0.filter(Boolean).length === 1 || a[1] && a[3] && a[1] !== a[3])) return { err: 'Zieh die Straße ganz über die Gleise.' };
      const m = this.modeOf(x, a0, own, lv); if (m !== this.mode[x]) { cost += COST[m] || 0; top = Math.max(top, m); }
    }
    return { cost, note: ['', 'Bahnübergang', 'Bahnbrücke', 'Bahntunnel', ''][top] };
  }
  planArea(x, y, R) { let n = 0; if (Math.abs(y - this.y) <= R) for (let i = x - R; i <= x + R; i++) if (this.has(i, this.y) && this.mode[i] !== TUNNEL) n++; return n * COST[TUNNEL]; }
  lower(x, net) { this.under.add(x); this.update(net); }
  send(kind) { let r = Math.random(), i = 0; if (kind === undefined) { while (i < TRAINS.length - 1 && r > TRAINS[i].p) r -= TRAINS[i++].p; } else i = kind; const t = TRAINS[i]; this.dir = -this.dir; const q = { i, dir: this.dir, len: t.cars * t.l, v: t.v, p: -20 - t.v * 6, w: 0, hold: 0, stop: 0, seed: Math.random() * 99 | 0 }; this.trains.push(q); return q; }
  /* p zählt in Fahrtrichtung ab Kartenrand; pos liefert Weltkoordinaten */
  pos(t, p) { return t.dir > 0 ? p : (this.W - 1) * CELL - p; }
  tick(dt, game) {
    const st = game && game.hub ? game.hub('bahnhof') : null;
    this.next -= dt; if (this.next <= 0) { this.next = 34 + Math.random() * 24; this.send(); }
    const occ = X => X.D.some(([D, o]) => D.lanes.some(l => l.some(c => c.s > o.s + 1.5 && c.s - LEN < o.e))); /* steht jemand auf den Gleisen? */
    for (const X of this.X.values()) X.now = false;
    for (const t of this.trains) {
      let v = TRAINS[t.i].v;
      for (const u of this.trains) if (u !== t && u.dir === t.dir && u.p > t.p && u.p - u.len - t.p < 90) v = Math.min(v, u.v * Math.max(0, Math.min(1, (u.p - u.len - t.p - 25) / 40)));
      for (const X of this.X.values()) {
        const m = t.dir > 0 ? X.px : (this.W - 1) * CELL - X.px, d = m - 12 - t.p, arr = t.stop === 1 && t.sp < m ? 0 : t.hold > 3 ? 0 : t.stop === 2 ? Math.min(TRAINS[t.i].v, t.v + 22) : TRAINS[t.i].v;
        if (d < arr * 4.5 && t.p - t.len < m + 12) X.now = true;
        if (d > 0 && t.w < 14 && d < t.v * t.v / 36 + 12 && occ(X)) v = Math.min(v, Math.sqrt(36 * Math.max(0, d - 6)));
      }
      if (st && t.i === 0 && t.stop < 2) { /* Regionalbahn hält am Bahnhof */
        const c = (st.x + (st.w || 1) / 2 - 0.5) * CELL, sp = t.sp = this.pos(t, c) + t.len / 2, d = sp - t.p; if (!t.stop && d > 0) t.stop = 1;
        if (t.stop === 1) { v = Math.min(v, Math.sqrt(24 * Math.max(0, d))); if (d < 1.5) { v = 0; t.w = 0; if (!t.hold) { t.hold = 6; st.burst = (st.burst || 0) + 6; } t.hold -= dt; if (t.hold <= 0) { t.hold = 0; t.stop = 2; } } }
      }
      t.v = v < t.v ? Math.max(v, t.v - 30 * dt) : Math.min(v, t.v + 9 * dt); t.w = t.v < 1 ? t.w + dt : t.v > 20 ? 0 : t.w; t.p += t.v * dt;
    }
    this.trains = this.trains.filter(t => t.p - t.len < this.W * CELL + 20);
    for (const X of this.X.values()) { X.shut = X.now; X.t += dt; if (X.shut) X.ts += dt; X.g = Math.max(0, Math.min(1, X.g + (X.shut ? dt : -dt) / 1.4)); }
  }
}

/* ---------- Kleine Blockaden ---------- */
const BLOCKS = {
  herd: { name: 'Schafherde', at: 'Schafe auf der Straße', act: 'Verscheuchen', cost: 0, t: 16 },
  tree: { name: 'Umgestürzter Baum', at: 'Umgestürzter Baum', act: 'Wegräumen', cost: 15, t: 60 },
  car: { name: 'Liegenbleiber', at: 'Auto liegen geblieben', act: 'Abschleppen', cost: 10, t: 45 },
  van: { name: 'Lieferwagen', at: 'Lieferwagen parkt auf der Straße', act: 'Strafzettel', cost: 0, t: 30 },
};
class Blocks {
  constructor() { this.list = []; this.next = 55; }
  /* Rückgabe: neue Blockade oder nichts */
  tick(dt, game) {
    for (const b of this.list) {
      b.age += dt; b.left -= dt; if (b.L.dead || b.left <= 0) { b.gone = true; for (const D of b.L.d) D.obs = D.obs.filter(o => o.b !== b); continue; }
      if (!b.side) continue;
      const near = [0, 1].map(i => { const o = b.o[i]; let n = 0; for (const c of b.L.d[i].lanes[0]) { if (c.s > o.s + 0.5 && c.s - LEN < o.e) n |= 2; else if (c.s <= o.s + 0.5 && c.s > o.s - 34) n |= 1; } return n; }), me = b.turn, ot = 1 - me;
      b.tt += dt; b.in = near.map(n => n & 2); if (near[ot] & 1 && (!near[me] || b.tt > 7)) { b.turn = ot; b.tt = 0; }
    }
    if (this.list.length) this.list = this.list.filter(b => !b.gone);
    this.next -= dt; if (this.next > 0) return null;
    const b = this.list.length < 2 && this.random(game); this.next = b ? 45 + Math.random() * 40 : 4; return b || null;
  }
  random(game) {
    const cars = game.tr.cars; if (cars.length < 8) return null;
    for (let i = 0; i < 25; i++) {
      const c = cars[Math.random() * cars.length | 0], L = c.D.L; if (c.m || L.dead || L.tu || L.len < 170) continue;
      const s = 80 + Math.random() * (L.len - 160), side = Math.random() * 2 | 0, p = L.P.find(q => q.s >= s) || L.P[0], X = Math.round(p.x / CELL), Y = Math.round(p.y / CELL);
      if (game.water.has(game.key(X, Y))) continue;
      let town = false; for (let d = 0; d < 4; d++) if (game.b.has(game.key(X + KP.DX[d], Y + KP.DY[d]))) town = true;
      const K = L.cls >= 3 ? ['car'] : town ? ['van', 'van', 'car'] : L.cls === 1 ? ['herd', 'herd', 'tree', 'car'] : ['tree', 'car'];
      const b = this.put(L, s, side, K[Math.random() * K.length | 0]); if (b) return b;
    }
    return null;
  }
  put(L, s, side, kind) { /* s zählt in Richtung L.d[side] */
    const D = L.d[side], O = L.d[1 - side], so = L.len - s;
    for (const [d, m] of [[D, s], [O, so]]) { if (d.obs.some(o => Math.abs(o.s - m) < 75)) return null; if ((d === D || kind === 'herd' || L.cls === 1) && d.lanes.some(l => l.some(c => c.s > m - 30 && c.s < m + 25))) return null; }
    const b = { kind, L, D, s, age: 0, left: BLOCKS[kind].t, side: false, turn: 1, tt: 0, in: [0, 0], o: [], seed: Math.random() };
    const mk = (k, m, w) => ({ k, s: m - w, e: m + w - 1, b });
    if (kind === 'herd') { D.obs.push(mk('herd', s, 13)); O.obs.push(mk('herd', so, 13)); }
    else if (D.lanes.length > 1) D.obs.push({ ...mk('lane', s, 8), lane: 0 });
    else { b.side = true; b.turn = 1 - side; b.o[side] = { ...mk('side', s, 14), i: side, on: true }; b.o[1 - side] = { ...mk('side', so, 14), s: so - 30, i: 1 - side, on: false }; L.d[0].obs.push(b.o[0]); L.d[1].obs.push(b.o[1]); }
    this.list.push(b); return b;
  }
  clear(b) { b.left = Math.min(b.left, b.kind === 'herd' ? 2.5 : 0); }
  point(b) { const P = b.D.P; let i = 1; while (i < P.length - 1 && P[i].s < b.s) i++; const a = P[i - 1], c = P[i], f = Math.max(0, Math.min(1, (b.s - a.s) / Math.max(0.01, c.s - a.s))), o = b.kind === 'herd' ? 0 : KP.off(b.D.cls, 0); return { x: a.x + (c.x - a.x) * f - Math.sin(a.h) * o, y: a.y + (c.y - a.y) * f + Math.cos(a.h) * o, h: a.h }; }
}

/* ---------- Fahrverhalten ---------- */
const R = { gap: 1e9, v: 1e9 };
/* erlaubter Abstand und Tempo vor den Hindernissen auf D */
function check(c, D, lead) {
  R.gap = R.v = 1e9; c.lt = 0; const need = c.v * c.v / (2 * BRK * 1.6);
  for (const o of D.obs) {
    const d = o.s - c.s; if (d > 90 || c.s - LEN > o.e) continue; const can = d > -1 && d + 1 >= need;
    if (o.k === 'bar') {
      if (!can) continue; let hold = o.X.shut;
      if (!hold && lead && lead.s > o.s + 1) hold = lead.s - LEN + lead.v * lead.v / (2 * BRK * 1.8) - o.e < LEN + GAP; /* Gleise freihalten */
      if (hold) R.gap = Math.min(R.gap, Math.max(0, d));
    } else if (o.k === 'herd') { if (can) R.gap = Math.min(R.gap, Math.max(0, d)); }
    else if (o.k === 'lane') { if (o.lane === c.lane && d > -2) R.gap = Math.min(R.gap, Math.max(0, d)); }
    else {
      if (d < 25) R.v = Math.min(R.v, 13);
      if (can && (o.b.turn !== o.i || o.b.tt < 1.2 || o.b.in[1 - o.i])) R.gap = Math.min(R.gap, Math.max(0, d));
      if (o.on && d < 5 && c.s < o.e - 2 && (d < -0.6 || o.b.turn === o.i && o.b.tt >= 1.2 && !o.b.in[1 - o.i])) c.lt = LW;
    }
  }
  return R;
}
/* Spurwahl: blockierte Spur meiden */
function avoid(c, D, want, last) {
  for (const o of D.obs) if (o.k === 'lane' && o.s - c.s < 120 && c.s - LEN <= o.e && !(last && c.gs < o.s) && (want === o.lane || c.lane === o.lane)) return o.lane ? o.lane - 1 : 1;
  return want;
}

/* ---------- Zeichnen ---------- */
/* zusammenhängende sichtbare Gleisstücke */
function runs(r) { const A = []; let a = -1; for (let x = 0; x <= r.W; x++) { const on = x < r.W && r.mode[x] !== TUNNEL; if (on && a < 0) a = x; if (!on && a >= 0) { A.push([a, x - 1]); a = -1; } } return A; }
function drawBed(g, r, fine) {
  const Y = r.y * CELL;
  for (const [a, b] of runs(r)) {
    const x0 = (a - 0.5) * CELL, w = (b - a + 1) * CELL; g.fillStyle = '#a99f8b'; g.fillRect(x0, Y - 11, w, 22); g.fillStyle = '#bcb29d'; g.fillRect(x0, Y - 9.6, w, 19.2);
    if (fine) { g.strokeStyle = '#7b6a55'; g.lineWidth = 1.5; g.setLineDash([1.5, 2.7]); g.lineWidth = 6.4; for (const o of [-4.8, 4.8]) { g.beginPath(); g.moveTo(x0, Y + o); g.lineTo(x0 + w, Y + o); g.stroke(); } g.setLineDash([]); }
    rails(g, x0, w, Y);
  }
  for (let x = 0; x < r.W; x++) if (r.mode[x] === BRIDGE) { g.fillStyle = 'rgba(30,32,30,.34)'; g.fillRect(x * CELL - 25, Y - 12, 50, 24); g.fillStyle = '#8f8b7e'; g.fillRect(x * CELL - 25, Y - 13.5, 50, 2); g.fillRect(x * CELL - 25, Y + 11.5, 50, 2); }
}
function rails(g, x, w, Y) { g.strokeStyle = '#59626b'; g.lineWidth = 0.8; g.beginPath(); for (const o of [-6.6, -3, 3, 6.6]) { g.moveTo(x, Y + o); g.lineTo(x + w, Y + o); } g.stroke(); }
const FREIGHT = ['#2f6db5', '#c8742d', '#5b6b52', '#8d3f35', '#8a8f94', '#c9a63a'];
function drawTrains(g, r, over) { /* over: nur dort, wo die Bahn nicht unter einer Straße liegt */
  if (!r.trains.length) return; const Y = r.y * CELL; g.save(); g.beginPath(); for (let x = 0; x < r.W; x++) if (r.mode[x] !== TUNNEL && !(over && (r.mode[x] === BRIDGE || r.mode[x] === LIFT))) g.rect((x - 0.5) * CELL - 0.05, Y - 20, CELL + 0.1, 44); g.clip();
  for (const t of r.trains) {
    const K = TRAINS[t.i], y = Y + t.dir * 4.8, l = K.l;
    for (let i = 0; i < K.cars; i++) {
      const f = t.p - i * l, a = r.pos(t, f), x = t.dir > 0 ? a - l + 0.8 : a, w = l - 0.8, end = i === 0 || i === K.cars - 1;
      g.fillStyle = 'rgba(20,25,20,.28)'; g.fillRect(x + 1.5, y - 2, w, 7.4);
      if (t.i === 2) {
        if (!i) { g.fillStyle = '#c4272f'; g.beginPath(); g.roundRect(x, y - 3.7, w, 7.4, 1.2); g.fill(); g.fillStyle = '#5d6369'; g.fillRect(x + 5, y - 1.6, w - 10, 3.2); }
        else { g.fillStyle = '#4c4a46'; g.fillRect(x, y - 3.4, w, 6.8); g.fillStyle = FREIGHT[(t.seed + i * 5) % 6]; g.fillRect(x + 0.8, y - 3.6, w - 1.6, 7.2); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 0.8, y - 3.6, w - 1.6, 2.2); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + w / 2 - 0.3, y - 3.6, 0.6, 7.2); }
      } else {
        const ice = t.i === 1, nose = end ? (ice ? 3.6 : 1.8) : 0.5, fr = i === 0 === t.dir > 0; g.fillStyle = ice ? '#f4f5f5' : '#cf2a2f'; g.beginPath(); g.roundRect(x, y - 3.7, w, 7.4, end ? (fr ? [0.5, nose, nose, 0.5] : [nose, 0.5, 0.5, nose]) : 0.5); g.fill();
        g.fillStyle = ice ? '#c4272f' : '#f1ece2'; g.fillRect(x + (end ? 3 : 0), y + 2, w - (end ? 3 : 0), 0.9); g.fillStyle = ice ? '#c9ced1' : '#a81f26'; g.fillRect(x + 5, y - 1.8, w - 10, 2.6);
        if (end) { g.fillStyle = '#26303a'; g.fillRect(fr ? x + w - 3.4 : x + 1.8, y - 2.5, 1.6, 5); }
      }
    }
  }
  g.restore();
}
/* nach den Straßen: Übergänge, Brückengeländer, Portale */
function drawCross(g, r) {
  const Y = r.y * CELL;
  for (let x = 0; x < r.W; x++) {
    const m = r.mode[x], cx = x * CELL;
    if (m === LEVEL) { const w = half(r.X.get(x).cls); g.fillStyle = '#8b8378'; g.fillRect(cx - w, Y - 9.4, w * 2, 18.8); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 0.5; g.beginPath(); for (let i = -7.5; i < 9; i += 2.5) { g.moveTo(cx - w, Y + i); g.lineTo(cx + w, Y + i); } g.stroke(); rails(g, cx - w, w * 2, Y); g.fillStyle = '#f3f1e8'; g.fillRect(cx - w + 0.8, Y - 12.2, w - 1.2, 1); g.fillRect(cx + 0.4, Y + 11.2, w - 1.2, 1); }
    if (m === TUNNEL) for (const s of [-1, 1]) { if (x + s < 0 || x + s >= r.W || r.mode[x + s] === TUNNEL) continue; const e = cx + s * CELL / 2; g.fillStyle = '#8f8b7e'; g.fillRect(e - 2.5, Y - 14, 5, 28); g.fillStyle = '#23272b'; g.fillRect(s > 0 ? e : e - 2.5, Y - 9.5, 2.5, 19); }
  }
}
function drawRailing(g, r, net) { const Y = r.y * CELL; for (let x = 0; x < r.W; x++) if (r.mode[x] === BRIDGE) { const w = half(net.arms(x, r.y)[1]) + 0.8, cx = x * CELL; g.fillStyle = 'rgba(20,25,20,.25)'; g.fillRect(cx + w + 1, Y - 12, 3, 27); g.fillStyle = '#d8d4c6'; g.fillRect(cx - w - 1.6, Y - 15, 2.4, 30); g.fillRect(cx + w - 0.8, Y - 15, 2.4, 30); } }
function drawGates(g, r, time) {
  const Y = r.y * CELL;
  for (const X of r.X.values()) {
    const w = half(X.cls) + 2, blink = X.shut && (time * 2.4 | 0) % 2;
    for (const s of [-1, 1]) {
      g.save(); g.translate(X.px + s * w, Y + s * 10.8); const l = (w - 0.6) * (0.16 + 0.84 * X.g); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(s > 0 ? -l : 0, 0.8, l, 1.3);
      for (let i = 0, n = 5; i < n; i++) { g.fillStyle = i % 2 ? '#fff' : '#d3222a'; g.fillRect(s > 0 ? -(i + 1) * l / n : i * l / n, -0.75, l / n + 0.05, 1.5); }
      g.fillStyle = '#3a4047'; g.beginPath(); g.arc(0, 0, 1.6, 0, 7); g.fill(); g.fillStyle = '#15181b'; g.beginPath(); g.arc(s * 2.6, s * 2.6, 2, 0, 7); g.fill(); g.fillStyle = X.shut ? blink ? '#ff4334' : '#a3231b' : '#4a3432'; g.beginPath(); g.arc(s * 2.6, s * 2.6, 1.35, 0, 7); g.fill(); g.restore();
    }
  }
}
function drawBlock(g, B, b, time) {
  const p = B.point(b), out = Math.min(1, b.left / 2.2), inn = Math.min(1, b.age / 1.5); g.save(); g.translate(p.x, p.y); g.rotate(p.h);
  if (b.kind === 'herd') {
    const w = half(b.L.cls); for (let i = 0; i < 11; i++) { const q = (i * 0.618 + b.seed) % 1, x = (q - 0.5) * 17, walk = Math.sin(time * 0.5 + i * 1.7) * 1.5, y = ((i * 0.37 + b.seed) % 1 - 0.5) * w * 1.9 + walk - (1 - inn) * (w + 14) + (1 - out) * (w + 16), up = Math.cos(time * 0.5 + i * 1.7) > 0 ? 1 : -1; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x + 0.6, y + 0.8, 1.5, 2, 0, 0, 7); g.fill(); g.fillStyle = i === 4 ? '#5a5049' : '#f5f1e6'; g.beginPath(); g.ellipse(x, y, 1.5, 2, 0, 0, 7); g.fill(); g.fillStyle = '#3b3531'; g.beginPath(); g.arc(x, y + up * 2.1, 0.8, 0, 7); g.fill(); }
  } else if (b.kind === 'tree') {
    g.rotate(0.12); g.strokeStyle = '#6b4a2f'; g.lineWidth = 1.9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 13); g.lineTo(0, -1); g.stroke(); for (const [x, y, q, c] of [[0, -0.5, 3, '#6f9450'], [-2.6, 1.6, 2.5, '#7d9f58'], [2.6, 1.8, 2.5, '#5f8443'], [0.4, 3.4, 2.2, '#8aa862']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
  } else {
    const van = b.kind === 'van', l = van ? 9 : 6.4, w = 3.2; if (!van) { g.fillStyle = '#e2231a'; g.beginPath(); g.moveTo(-9, -1.4); g.lineTo(-9, 1.4); g.lineTo(-7, 0); g.fill(); g.rotate(0.1); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-l / 2 + 0.5, -w / 2 + 0.7, l, w); g.fillStyle = van ? '#ffcc00' : '#7a4b8c'; g.fillRect(-l / 2, -w / 2, l, w); if (van) { g.fillStyle = '#c1261c'; g.fillRect(-l / 2 + 0.8, -0.4, l - 4, 0.8); }
    g.fillStyle = 'rgba(20,30,40,.75)'; g.fillRect(l / 2 - 2.6, -w / 2 + 0.4, 1.3, w - 0.8); if ((time * 2.2 | 0) % 2) { g.fillStyle = '#ffa21a'; for (const x of [-l / 2, l / 2 - 0.9]) for (const y of [-w / 2 - 0.2, w / 2 - 0.7]) g.fillRect(x, y, 0.9, 0.9); }
  }
  g.restore();
}
/* rund um die Gleise nicht die Spur wechseln, sonst wird der Platz dahinter knapp */
function noChange(c, D) { return D.obs.some(o => o.k === 'bar' && c.s > o.s - 2 && c.s < o.e + 26); }
const api = { Rail, noChange, Blocks, BLOCKS, TRAINS, OPEN, LEVEL, BRIDGE, TUNNEL, LIFT, COST, check, avoid, drawBed, drawTrains, drawCross, drawRailing, drawGates, drawBlock };
if (typeof module !== 'undefined') module.exports = api; else root.HIN = api;
})(this);
