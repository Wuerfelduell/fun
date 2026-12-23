/* Straßennetz, Verkehr und Stadt. Läuft ohne Browser, damit es sich testen lässt. */
(function (root) {
'use strict';
const KP = typeof require !== 'undefined' && typeof module !== 'undefined' ? require('./junctions.js') : root.KP;
const HIN = typeof require !== 'undefined' && typeof module !== 'undefined' ? require('./hindernisse.js') : root.HIN;
const { CELL, CLS, DX, DY, T, off, half } = KP;
const { Works } = typeof require !== 'undefined' && typeof module !== 'undefined' ? require('./works.js') : root.WORKS;
const LEN = 7, GAP = 2.6, ACC = 15, BRK = 24, DT = 1 / 30, AMBER = 0.5; /* AMBER: so lange vor Grün, bei Rot-Gelb, fahren die Ersten an */
const W = 120, H = 148;
/* Die erste Kartenfassung war 36 × 46 Felder groß. Sie liegt um OX/OY versetzt in der Mitte. */
const OX = 42, OY = 51;
/* frühere Kartengrößen je Spielstand-Version: Breite, Höhe, Versatz zur heutigen Karte, Autobahnanschlüsse */
const OLDMAPS = { 1: { w: 36, h: 46, dx: OX, dy: OY, g: [[24, 0], [24, 45], [0, 29], [35, 28]] }, 2: { w: 84, h: 104, dx: 18, dy: 22, g: [[48, 0], [48, 103], [0, 58], [83, 57]] } };
const CARCOL = ['#f4f4f0', '#d9dde0', '#2b2f36', '#8d99a5', '#c8372d', '#2f6db5', '#e0a526', '#3f7d4f', '#7a4b8c', '#e8e2d0'];
let uid = 1;

class Net {
  constructor() {
    this.edges = new Map(); this.lev = new Map(); this.water = new Set(); this.placed = new Map(); this.owner = new Map();
    this.links = []; this.dirs = []; this.nodes = new Map(); this.linkCache = new Map(); this.nodeCache = new Map(); this.version = 0;
  }
  ek(x, y, d) { return d === 0 ? (y * W + x) * 2 : d === 1 ? (y * W + x) * 2 + 1 : d === 2 ? (y * W + x - 1) * 2 : ((y - 1) * W + x) * 2 + 1; }
  inside(x, y) { return x >= 0 && y >= 0 && x < W && y < H; }
  edge(x, y, d) { const nx = x + DX[d], ny = y + DY[d]; if (!this.inside(x, y) || !this.inside(nx, ny)) return 0; return this.edges.get(this.ek(x, y, d)) || 0; }
  setEdge(x, y, d, c, lv) { const k = this.ek(x, y, d); if (!c) { this.edges.delete(k); this.lev.delete(k); return; } this.edges.set(k, c); if (lv) this.lev.set(k, lv); else if (lv === 0) this.lev.delete(k); }
  /* Höhenlage: 1 = Überführung, 0 = ebenerdig, -1 = Tunnel */
  level(x, y, d) { return this.edge(x, y, d) ? this.lev.get(this.ek(x, y, d)) || 0 : 0; }
  tunnels(x, y) { let n = 0; for (let d = 0; d < 4; d++) if (this.level(x, y, d) < 0) n++; return n; }
  /* Straße an der Oberfläche, Tunnelportale zählen mit */
  surf(x, y) { const n = this.tunnels(x, y); return n === 1 || this.arms(x, y).filter(Boolean).length > n; }
  /* Liegen hier zwei Straßen übereinander? Liefert Knotentyp und Drehung */
  stack(x, y) {
    if (this.arms(x, y).filter(Boolean).length < 3) return null;
    for (const [l, ty] of [[-1, 'tunnelx'], [1, 'bruecke']]) for (let a = 0; a < 2; a++) if (this.level(x, y, a) === l && this.level(x, y, a + 2) === l) return { ty, rot: l < 0 ? a : 1 - a };
    return null;
  }
  /* Abschnitte auf Brücken und in Tunneln, als Bogenlänge in Richtung von d[0] */
  spans(L) {
    const S = L.seq, n = S.length - 1, k = []; let any = 0;
    for (let i = 0; i < n; i++) { const l = L.lv[i], wet = this.water.has(S[i][1] * W + S[i][0]) || this.water.has(S[i + 1][1] * W + S[i + 1][0]); k[i] = l < 0 ? -1 : l > 0 || wet ? 1 : 0; if (k[i]) any = 1; }
    const was = JSON.stringify(L.tu || 0); L.tu = null; L.br = null;
    if (any) {
      const dist = (p, i) => { const [ax, ay] = S[i], [bx, by] = S[i + 1], px = p.x / CELL, py = p.y / CELL, t = Math.max(0, Math.min(1, (px - ax) * (bx - ax) + (py - ay) * (by - ay))); return Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay)); };
      let i = 0, run = null; const R = [];
      for (const p of L.P) { while (i < n - 1 && dist(p, i + 1) <= dist(p, i) + 1e-6) i++; if (run && run.k === k[i]) run.b = p.s; else { if (run) run.b = p.s; run = { k: k[i], a: p.s, b: p.s }; R.push(run); } }
      const deep = J => J.sub || J.type === 'tunnelx', br = R.filter(r => r.k > 0 && r.b > r.a), tu = R.filter(r => r.k < 0);
      for (const r of tu) { r.pa = !(r.a < 1 && deep(L.a)); r.pb = !(r.b > L.len - 1 && deep(L.b)); const m = (r.b - r.a) / 3; if (r.pa) r.a += Math.min(13, m); if (r.pb) r.b -= Math.min(13, m); }
      if (br.length) L.br = br; if (tu.length) L.tu = tu;
    }
    if (JSON.stringify(L.tu || 0) !== was) L.g = null;
    L.bg = null;
  }
  arms(x, y) { return [0, 1, 2, 3].map(d => this.edge(x, y, d)); }
  road(x, y) { return this.arms(x, y).some(Boolean); }
  /* Arme eines gesetzten Knotens in Weltausrichtung */
  placedArms(p) {
    const t = T[p.type], R = t.R, e = [0, 1, 2, 3].map(d => this.edge(p.x + DX[d] * R, p.y + DY[d] * R, d));
    if (!R) return e;
    if (t.arms === 'flex') {
      const n = e.filter(Boolean).length; if (n >= 3) return e;
      const m = Math.max(1, ...e.filter(c => c < 3)); return e.map(c => c || m);
    }
    const loc = i => (i - p.rot + 4) % 4;
    return e.map((c, i) => {
      if (t.arms === 3 && loc(i) === 3) return 0;
      if (c) return c;
      const o = e[(i + 2) % 4]; if (o && !(t.arms === 3 && loc((i + 2) % 4) === 3)) return o;
      return t.group === 'half' ? 1 : t.group === 'exit' ? (loc(i) % 2 ? 2 : 3) : 3;
    });
  }
  autoType(arms) {
    const n = arms.filter(Boolean).length;
    /* eine einzelne Autobahn darf an einer Stadtstraße enden, eine durchgehende nicht gekreuzt werden */
    if (n >= 3) return arms.filter(c => c >= 3).length > 1 ? 'bruecke' : 'rvl';
    return n === 2 ? 'pass' : 'ende';
  }
  rebuild() {
    if (this.pre) this.pre(); this.version++;
    const nodes = new Map(), nc = new Map(), key = (x, y) => y * W + x;
    this.owner.clear();
    for (const p of this.placed.values()) { const R = T[p.type].R; if (R) for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) this.owner.set(key(p.x + x, p.y + y), p); }
    const mk = (x, y, type, arms, rot, mir, p, sub) => {
      const sig = [x, y, type, arms.join(''), rot, mir ? 1 : 0].join('|') + (sub ? 'u' : '');
      let J = this.nodeCache.get(sig);
      if (!J) { J = KP.build(type, arms, rot, mir); J.x = x; J.y = y; J.sub = !!sub; J.sig = sig; J.ph = 0; J.pt = 0; J.clear = 0; J.dem = {}; J.wait = 0; J.cnt = [0, 0, 0, 0]; J.id = uid++; for (const m of J.mv) { m.J = J; let t = 0; for (let i = 1; i < m.P.length; i++) t += (m.P[i].s - m.P[i - 1].s) / m.P[i].v; m.va = m.len / Math.max(0.05, t); } J.tm = new Array(16).fill(0); for (const m of J.mv) J.tm[m.a * 4 + m.b] = m.len / m.va; J.box = ['grade', 'half', 'exit'].includes(T[type].group); }
      J.place = p || null; J.out = [null, null, null, null]; J.inn = [null, null, null, null]; nc.set(sig, J); return J;
    };
    const cells = new Set();
    for (const k of this.edges.keys()) { const c = k >> 1, x = c % W, y = (c / W) | 0; cells.add(c); cells.add(k & 1 ? c + W : c + 1); }
    for (const p of this.placed.values()) {
      if (!T[p.type].R) continue;
      nodes.set('P' + key(p.x, p.y), mk(p.x, p.y, p.type, this.placedArms(p), p.rot || 0, p.mir, p));
    }
    const nodeAt = c => { const p = this.owner.get(c); return p ? nodes.get('P' + key(p.x, p.y)) : nodes.get(c); };
    for (const c of cells) {
      if (this.owner.has(c)) continue;
      const x = c % W, y = (c / W) | 0, a = this.arms(x, y), used = a.filter(Boolean), p = this.placed.get(c);
      if (used.length === 2 && used[0] === used[1]) continue;
      let ty = this.autoType(a), rot = 0; const st = this.stack(x, y);
      if (st) { ty = st.ty; rot = st.rot; }
      else if (p && used.length >= 3 && T[p.type].R === 0 && (p.type === 'bruecke' || a.filter(q => q >= 3).length < 2)) { ty = p.type; rot = p.rot || 0; }
      nodes.set(c, mk(x, y, ty, a, rot, false, !st && ty === (p && p.type) ? p : null, used.length === 2 && this.tunnels(x, y) === 2));
    }
    /* Verbindungen zwischen Knoten */
    const seen = new Set(), links = [], lc = new Map();
    const walk = (N, d) => {
      const R = N.place ? T[N.type].R : 0; let x = N.x + DX[d] * R, y = N.y + DY[d] * R;
      const c = this.edge(x, y, d); if (!c || seen.has(this.ek(x, y, d))) return;
      const pts = [[N.x * CELL + DX[d] * N.H, N.y * CELL + DY[d] * N.H]]; let dir = d, end = null, path = [x, y, d], cl = []; const seq = [[x, y]], lv = [];
      for (let g = 0; g < 4000; g++) {
        seen.add(this.ek(x, y, dir)); lv.push(this.level(x, y, dir)); x += DX[dir]; y += DY[dir]; seq.push([x, y]);
        const M = nodeAt(key(x, y));
        if (M) { end = M; break; }
        cl.push(key(x, y)); const a = this.arms(x, y), nd = [0, 1, 2, 3].find(i => a[i] && i !== (dir + 2) % 4);
        if (nd === undefined) return;
        if (nd !== dir) pts.push([x * CELL, y * CELL]);
        path.push(nd); dir = nd;
      }
      if (!end) return;
      const ea = (dir + 2) % 4; pts.push([end.x * CELL + DX[ea] * end.H, end.y * CELL + DY[ea] * end.H]);
      const sig = path.join(',') + '|' + c + '|' + lv.join('') + '|' + N.H.toFixed(1) + '|' + end.H.toFixed(1);
      let L = this.linkCache.get(sig); if (!L) L = this.makeLink(pts, c, sig);
      L.cells = cl; L.seq = seq; L.lv = lv; L.a = N; L.b = end; L.aa = d; L.ba = ea;
      const D = L.d; D[0].from = N; D[0].fa = d; D[0].to = end; D[0].ta = ea; D[1].from = end; D[1].fa = ea; D[1].to = N; D[1].ta = d;
      N.out[d] = D[0]; N.inn[d] = D[1]; end.out[ea] = D[1]; end.inn[ea] = D[0];
      lc.set(sig, L); links.push(L);
    };
    const pass = () => { for (const N of nodes.values()) for (let d = 0; d < 4; d++) if (N.arms[d]) walk(N, d); };
    pass();
    for (const k of this.edges.keys()) { /* Ringstraßen ohne Knoten */
      if (seen.has(k)) continue; const c = k >> 1; if (this.owner.has(c) && this.owner.has(k & 1 ? c + W : c + 1)) continue;
      if (nodes.has(c) || this.owner.has(c)) continue;
      const x = c % W, y = (c / W) | 0; nodes.set(c, mk(x, y, 'pass', this.arms(x, y), 0, false)); pass();
    }
    for (const L of this.linkCache.values()) if (!lc.has(L.sig)) L.dead = true;
    for (const J of this.nodeCache.values()) if (!nc.has(J.sig)) J.dead = true;
    for (const L of links) L.dead = false; for (const J of nc.values()) J.dead = false;
    for (const L of links) this.spans(L);
    this.linkCache = lc; this.nodeCache = nc; this.links = links; this.nodes = nodes;
    this.dirs = []; for (const L of links) for (const D of L.d) { D.i = this.dirs.length; this.dirs.push(D); }
    if (this.post) this.post();
  }
  makeLink(pts, c, sig) {
    const P = [], want = c >= 3 ? 34 : c === 2 ? 22 : 15;
    const add = (x, y) => { const q = P[P.length - 1]; if (!q || Math.hypot(q.x - x, q.y - y) > 0.4) P.push({ x, y, z: 0 }); };
    const lin = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 4)); for (let i = 0; i <= n; i++) add(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); };
    let px = pts[0][0], py = pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i];
      if (i === pts.length - 1) { lin(px, py, x, y); break; }
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i + 1];
      const la = Math.hypot(x - ax, y - ay), lb = Math.hypot(bx - x, by - y);
      const r = Math.min(want, i === 1 ? la : la / 2, i === pts.length - 2 ? lb : lb / 2);
      const ux = (x - ax) / la, uy = (y - ay) / la, vx = (bx - x) / lb, vy = (by - y) / lb;
      lin(px, py, x - ux * r, y - uy * r);
      const cx = x - ux * r + vx * r, cy = y - uy * r + vy * r, n = Math.max(3, Math.ceil(r / 3));
      for (let j = 1; j <= n; j++) { const t = j / n * Math.PI / 2; add(cx - vx * r * Math.cos(t) + ux * r * Math.sin(t), cy - vy * r * Math.cos(t) + uy * r * Math.sin(t)); }
      px = x + vx * r; py = y + vy * r;
    }
    if (P.length < 2) { const a = pts[0], b = pts[pts.length - 1]; P.length = 0; P.push({ x: a[0], y: a[1], z: 0 }, { x: b[0] + 0.01, y: b[1] + 0.01, z: 0 }); }
    const len = KP.finish(P, CLS[c].v), n = CLS[c].n;
    const Q = P.map(p => ({ x: p.x, y: p.y, z: 0 })).reverse(); KP.finish(Q, CLS[c].v);
    const L = { P, len, cls: c, sig, id: uid++ };
    L.d = [P, Q].map((pp, i) => ({ L, P: pp, len, cls: c, side: i, lanes: Array.from({ length: n }, () => []), tt: len / CLS[c].v, fr: len / CLS[c].v, vf: 1, pf: 1, paid: 0, obs: [] })); /* vf: Tempo je nach Zustand der Straße, setzt betrieb.js */
    return L;
  }
}
/* Liegt die Stelle s (Richtung D) im Tunnel? */
const inTunnel = (L, s, side) => { if (!L.tu) return false; const q = side ? L.len - s : s; return L.tu.some(r => q > r.a && q < r.b); };
function at(P, s) { /* Punkt auf einer Polylinie */
  let lo = 0, hi = P.length - 1; if (s <= 0) return [P[0], P[0], 0]; if (s >= P[hi].s) return [P[hi], P[hi], 0];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].s <= s) lo = m; else hi = m; }
  return [P[lo], P[hi], (s - P[lo].s) / Math.max(0.001, P[hi].s - P[lo].s)];
}

/* Abschnitt der Polylinie, in dem s liegt. Das Auto merkt sich den letzten, von dort sind es meist null oder ein Schritt. */
function seek(c, P, s) {
  let i = c.pp === P ? c.pi : 0; const n = P.length - 2;
  while (i < n && P[i + 1].s <= s) i++; while (i > 0 && P[i].s > s) i--; return i;
}

class Traffic {
  constructor(net) { this.net = net; this.cars = []; this.apps = []; this.live = []; this.t = 0; this.toll = { 1: 0, 2: 0.25, 3: 0.5, 4: 0.5 }; this.onToll = () => {}; this.onDone = () => {}; this.onEnter = () => {}; this.onCrash = () => {}; this.others = () => []; this.rr = 0; this.stale = 0; this.buf = null; }
  /* ---- Wegsuche ---- */
  route(starts, goals, vot) {
    const D = this.net.dirs, n = D.length, heap = []; if (!this.buf || this.buf[0].length !== n) this.buf = [new Float64Array(n), new Int32Array(n), new Uint8Array(n)];
    const cost = this.buf[0].fill(1e9), prev = this.buf[1].fill(-1), done = this.buf[2].fill(0);
    const push = (c, i) => { let k = heap.length; heap.push([c, i]); while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
    const pop = () => { const r = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[k][0] <= heap[c][0]) break; [heap[k], heap[c]] = [heap[c], heap[k]]; k = c; } } return r; };
    const lc = d => d.tt + (d.obs.length ? d.obs.reduce((a, o) => a + (o.pen || 0), 0) : 0) + this.toll[d.cls] * d.len / CELL / vot;
    let best = 1e9, bi = -1, direct = null;
    for (const s of starts) {
      for (const g of goals) if (g.D === s.D && g.s > s.s + 4) { const c = (g.s - s.s) / s.D.len * lc(s.D); if (c < best) { best = c; direct = s.D; bi = -1; } }
      const c = lc(s.D) * (1 - s.s / Math.max(1, s.D.len)); if (c < cost[s.D.i]) { cost[s.D.i] = c; push(c, s.D.i); }
    }
    const gm = new Map(); for (const g of goals) gm.set(g.D.i, g.s / Math.max(1, g.D.len));
    while (heap.length) {
      const [c, i] = pop(); if (done[i]) continue; done[i] = 1; if (c >= best) break;
      const d = D[i], J = d.to;
      for (let b = 0; b < 4; b++) {
        const o = J.out[b]; if (!o || b === d.ta) continue; const tm = J.tm[d.ta * 4 + b]; if (!tm) continue;
        const base = c + tm + (J.phases ? 2 : 0), nc = base + lc(o);
        if (gm.has(o.i)) { const e = base + lc(o) * gm.get(o.i); if (e < best) { best = e; bi = o.i; this._gp = i; direct = null; } }
        if (nc < cost[o.i]) { cost[o.i] = nc; prev[o.i] = i; push(nc, o.i); }
      }
    }
    if (direct) return [direct];
    if (bi < 0) return null;
    const r = [D[bi]]; let k = this._gp; while (k >= 0 && r.length < 900) { r.push(D[k]); k = prev[k]; }
    return r.reverse();
  }
  goals(dest) {
    if (dest.gate) { const N = dest.gate.node(); return N ? N.inn.filter(Boolean).map(D => ({ D, s: D.len - 2 })) : []; }
    const a = dest.acc; if (!a || a.L.dead) return []; return [{ D: a.L.d[0], s: a.s }, { D: a.L.d[1], s: a.L.len - a.s }];
  }
  spawn(from, to, vot, info) {
    const g = this.goals(to); if (!g.length) return null;
    let st; if (from.gate) { const N = from.gate.node(); if (!N) return null; st = N.out.filter(Boolean).map(D => ({ D, s: 1 })); } else st = this.goals(from);
    if (!st.length) return null;
    const r = this.route(st, g, vot); if (!r) return null;
    const D = r[0], s = st.find(q => q.D === D).s, lane = D.lanes[0], sp = from.gate ? CLS[D.cls].v * 0.8 : 4;
    for (const o of lane) if (o.s > s - (from.gate ? 4 : 13) - o.v * 0.4 && o.s - LEN < s + 4) return false;
    const c = { id: uid++, D, m: null, s, v: sp, lane: 0, route: r, ri: 0, to, vot, t: 0, hi: 0, col: CARCOL[(Math.random() * CARCOL.length) | 0], len: Math.random() < 0.1 ? 1 : 0, ex: 0, ey: 0, x: 0, y: 0, h: 0, z: 0, stuck: 0, paid: 0, gs: g.find(q => q.D === r[r.length - 1]).s, info, pp: null, pi: 0,
      /* alle Felder von Anfang an anlegen: Autos mit gleicher Form rechnet das Handy viel schneller */
      gone: false, tick: -1, nm: null, halt: 0, wt: 0, blk: 0, gh: 0, lt: 0, lat: 0, crash: null, wreck: false, tilt: 0, ideal: 0, far: false, ox: 0, oy: 0, vx: 0, vy: 0 };
    this.insert(lane, c); this.cars.push(c); this.pos(c, true); this.charge(c, D, from.gate ? 1 : 1 - s / D.len); return c;
  }
  insert(lane, c) { let i = lane.length; while (i && lane[i - 1].s < c.s) i--; lane.splice(i, 0, c); }
  charge(c, D, f = 1) { const q = this.toll[D.cls] * D.len / CELL * f * D.pf; if (q > 0) { c.paid += q; D.paid += q; this.onToll(q, D); } }
  pick(c) { /* Fahrweg am nächsten Knoten */
    const n = c.route[c.ri + 1]; if (!n) return null; const J = c.D.to, b = n.fa; let best = null, bd = 9;
    for (const m of J.mv) if (m.a === c.D.ta && m.b === b) { const d = Math.abs(m.li - c.lane); if (d < bd) { bd = d; best = m; } }
    return best;
  }
  reroute(c) { return this.steer(c, this.goals(c.to)); }
  /* Weg zu einem der Ziele g suchen; trägt ein Eintrag ein neues Ziel (to), gilt das ab jetzt */
  steer(c, g) {
    if (!g.length) return false;
    const st = c.m ? c.m.J.out[c.m.b] && [{ D: c.m.J.out[c.m.b], s: 0 }] : [{ D: c.D, s: c.s }]; if (!st) return false;
    const r = this.route(st, g, c.vot); if (!r) return false;
    if (c.m) { if (r[0] !== st[0].D) return false; c.route = [c.D, ...r]; c.ri = 0; } else { c.route = r; c.ri = 0; }
    const q = g.find(q => q.D === r[r.length - 1]); c.gs = q.s; if (q.to) c.to = q.to;
    if (!c.m) { const m = this.pick(c); if (m !== c.nm) { c.nm = m; c.hi = 0; } } return true;
  }
  /* Ziel weg oder unerreichbar: ein ähnliches in der Nähe ansteuern, notfalls irgendeins */
  redirect(c) {
    const all = this.others(c.to);
    for (const A of [all.slice(0, 12), all]) {
      const g = new Map(); for (const to of A) for (const q of this.goals(to)) if (!g.has(q.D)) g.set(q.D, { ...q, to });
      if (this.steer(c, [...g.values()])) return true;
    }
    return false;
  }
  /* gar kein Ziel erreichbar: bis ans Ende der Straße fahren und dort parken */
  park(c) { const D = c.m ? c.m.J.out[c.m.b] : c.D; if (!D) return false; const s = Math.max(D.len - 3, c.m ? 5 : c.s + 5), to = { x: D.P[D.P.length - 1].x / CELL, y: D.P[D.P.length - 1].y / CELL, acc: { L: D.L, s: D.side ? D.L.len - s : s } }; return this.steer(c, [{ D, s, to }]); }
  /* auf der Straße wenden, wenn es vorne nicht mehr weitergeht */
  turn(c) {
    if (c.m) return false; const D = c.D.L.d[1 - c.D.side], s = this.slot(D.lanes[0], c.D.len - c.s, D.len, 60); if (s === null) return false;
    this.unlist(c); this.put(c, { D, lane: 0, s }); return true;
  }
  /* nach Umbau: Autos auf umgebauten Stücken wechseln auf die neue Fahrbahn, alle suchen ihren Weg neu */
  relink() {
    const keep = [], lost = [], same = new Set(); /* same: der bisherige Weg gilt noch */
    for (const c of this.cars) {
      const m = c.m, dead = m ? m.J.dead || !m.J.out[m.b] : c.D.L.dead;
      if (!dead) { if (m && c.D.L.dead) c.D = m.J.inn[m.a] || m.J.out[m.b]; keep.push(c); if (this.holds(c)) same.add(c); continue; }
      this.unlist(c); const a = c.wreck ? [] : this.near(c, 3.2 * CELL), q = a.length || c.wreck ? a : this.near(c, 7 * CELL); if (q.length) lost.push([c, q]); else c.gone = true;
    }
    lost.sort((a, b) => a[1][0].w - b[1][0].w); /* wer genau passt, behält seinen Platz */
    for (const [c, q] of lost) { this.settle(c, q); keep.push(c); }
    this.cars = keep.filter(c => {
      if (c.wreck || same.has(c) || this.reroute(c)) return true;
      if (this.goals(c.to).length && this.turn(c) && this.reroute(c)) return true;
      if (this.redirect(c) || this.turn(c) && this.redirect(c) || this.park(c)) return true;
      c.gone = true; this.unlist(c); return false;
    });
    this.stale = this.cars.length;
  }
  /* Gibt es den geplanten Weg nach einem Umbau noch vollständig? Dann reicht es, ihn später in Ruhe neu zu suchen. */
  holds(c) {
    const r = c.route, n = r.length; if (r[c.ri] !== c.D) return false;
    for (let i = c.ri; i < n; i++) { if (r[i].L.dead) return false; if (i + 1 < n) { const J = r[i].to, o = r[i + 1]; if (J.dead || J.out[o.fa] !== o || !J.tm[r[i].ta * 4 + o.fa]) return false; } }
    const q = this.goals(c.to).find(q => q.D === r[n - 1]); if (!q || n - 1 === c.ri && q.s < c.s) return false;
    c.gs = q.s; if (!c.m && c.nm && c.nm.J.dead) { c.nm = null; c.hi = 0; } return true;
  }
  /* mögliche Plätze für ein Auto, dessen Fahrbahn es nicht mehr gibt, der beste zuerst */
  near(c, max) {
    const R = [];
    const scan = (P, ox, oy, lanes, z, make) => {
      const B = P.box || (P.box = P.reduce((b, p) => [Math.min(b[0], p.x), Math.min(b[1], p.y), Math.max(b[2], p.x), Math.max(b[3], p.y)], [1e9, 1e9, -1e9, -1e9])), X = c.x - ox, Y = c.y - oy;
      if (X < B[0] - max || Y < B[1] - max || X > B[2] + max || Y > B[3] + max) return;
      const best = lanes.map(() => null);
      for (let i = 0; i < P.length; i++) {
        const p = P[i], dx = X - p.x, dy = Y - p.y; if (Math.abs(dx) > max || Math.abs(dy) > max) continue;
        const cs = Math.cos(p.h), sn = Math.sin(p.h), al = dx * cs + dy * sn, t = Math.max(0, Math.min(i < P.length - 1 ? P[i + 1].s - p.s : 0, al)), la = dy * cs - dx * sn, an = Math.abs(Math.atan2(Math.sin(c.h - p.h), Math.cos(c.h - p.h)));
        const w = an * 8 + (an > 2 ? 40 : 0) + Math.abs(z(p) - c.z) * 15;
        lanes.forEach((o, l) => { const v = w + Math.hypot(al - t, la - o); if (!best[l] || v < best[l].w) best[l] = { w: v, s: p.s + t }; });
      }
      best.forEach((b, l) => { if (b && b.w < max) R.push({ ...make(l), ...b }); });
    };
    for (const D of this.net.dirs) scan(D.P, 0, 0, D.lanes.map((_, l) => off(D.cls, l)), p => (D.L.tu && inTunnel(D.L, p.s, D.side) ? -1 : 0), lane => ({ D, lane }));
    for (const J of this.net.nodes.values()) {
      if (Math.max(Math.abs(c.x - J.x * CELL), Math.abs(c.y - J.y * CELL)) > J.H + max) continue;
      for (const m of J.mv) if (J.out[m.b] && J.inn[m.a]) scan(m.P, J.x * CELL, J.y * CELL, [0], p => (J.sub ? -1 : p.z), () => ({ m }));
    }
    return R.sort((a, b) => a.w - b.w);
  }
  /* freie Stelle möglichst nah an s, sonst null */
  slot(lane, s, len, reach) {
    for (let d = 0; d <= reach; d += 1.5) for (const v of d ? [s - d, s + d] : [s]) if (v >= 0 && v < len && !lane.some(o => Math.abs(o.s - v) < LEN + 1)) return v;
    return null;
  }
  settle(c, Q) {
    let q = null, bw = 1e9;
    for (const o of Q) { if (o.w >= bw) break; const s = this.slot(o.m ? o.m.cars : o.D.lanes[o.lane], o.s, o.m ? o.m.len : o.D.len, 40); if (s !== null && o.w + Math.abs(s - o.s) < bw) { bw = o.w + Math.abs(s - o.s); q = { ...o, s }; } }
    q = q || Q[0];
    if (q.m) { /* mehrere Fahrwege liegen hier übereinander: den zum Ziel nehmen */
      const D = q.m.J.inn[q.m.a], g = this.goals(c.to), r = g.length && this.route([{ D, s: D.len }], g, c.vot), b = r && r[1] && r[1].fa;
      const o = r && r[1] && Q.find(o => o.m && o.m.J === q.m.J && o.m.a === q.m.a && o.m.b === b && o.w < q.w + 4), s = o ? this.slot(o.m.cars, o.s, o.m.len, 12) : null; if (s !== null) q = { ...o, s };
    }
    this.put(c, q);
  }
  /* Auto umsetzen; es gleitet von der alten Stelle hinüber */
  put(c, q) {
    const x = c.x, y = c.y; c.m = q.m || null; c.D = q.m ? q.m.J.inn[q.m.a] : q.D; c.s = q.s; c.lane = q.lane || 0; c.nm = null; c.halt = 0; c.crash = null; c.stuck = 0; c.route = [c.D]; c.ri = 0;
    c.hi = 0; if (q.m) while (c.hi < q.m.holds.length && q.m.holds[c.hi].s < c.s) c.hi++;
    this.insert(q.m ? q.m.cars : c.D.lanes[c.lane], c); c.ex = c.ey = 0; this.pos(c, true); c.ex = x - c.x; c.ey = y - c.y; c.x = c.ox = x; c.y = c.oy = y;
  }
  unlist(c) { const l = c.m ? c.m.cars : c.D.lanes[c.lane]; const i = l.indexOf(c); if (i >= 0) l.splice(i, 1); }
  /* längste Grünzeit der laufenden Phase, einstellbar je Ampel */
  greenMax(J) { const g = J.place && J.place.green; return g && g[J.ph] || 13; }
  green(J, g) { return J.clear < AMBER && J.phases[J.ph].includes(g); }
  canGo(c, m, hi, s) {
    const h = m.holds[hi], J = m.J; let low = false;
    if (h.g) {
      const ar = h.g.endsWith('>'), g = ar ? h.g.slice(0, -1) : h.g; J.dem[g] = this.t;
      if (!this.green(J, g)) {
        /* wer als Linksabbieger auf eine Lücke wartet, darf beim Phasenwechsel noch räumen */
        const late = !ar && m.turn === 'L' && J.clear > 0.8 && J.was !== undefined && J.phases[J.was].includes(g) && s > h.s - 4;
        if (late) return this.gaps(c, m, h, s, false); if (!ar) return false; if (!c.halt) { if (c.v < 0.6) c.halt = 1; return false; } low = true; }
    }
    if (h.stop && !c.halt) { if (c.v < 0.6 && h.s - s < 6) c.halt = 1; return false; }
    if (!this.gaps(c, m, h, s, low)) return false;
    if (J.box && hi === m.holds.length - 1) { /* Kreuzung nicht zustellen */
      const o = J.out[m.b]; if (o) {
        const q = o.lanes[Math.min(m.lo, o.lanes.length - 1)], tail = q[q.length - 1]; let k = 0; for (const p of J.mv) if (p.b === m.b && p.lo === m.lo) for (const e of p.cars) if (e !== c) k++;
        if (tail && tail.v < 5 && tail.s - LEN < (k + 1) * (LEN + GAP) - 1) return false;
        if (!tail && k && o.len < k * (LEN + GAP)) return false;
      }
    }
    return true;
  }
  /* reicht die Lücke im Querverkehr? */
  gaps(c, m, h, s, low) {
    const J = m.J, vn = Math.max(9, m.va), tv = (d, v, w) => d <= 0 ? 0 : d / Math.max(4.5, (v + w) / 2);
    for (const z of h.z) {
      const n = z.n, yl = z.y || low, gh = z.gh;
      const tI = tv(z.a0 - s, c.v, vn), tO = tv(z.a1 + LEN - s, c.v, vn);
      for (let k = 0; k < 2; k++) for (const o of k ? n.app : n.cars) {
        if (o === c) continue;
        const os = k ? o.s - o.D.len : o.s; if (os - LEN > z.b1) continue;
        const com = gh < 0 ? os > -34 : o.hi > gh;
        if (!com) {
          if (!yl || o.v < 1.2 || os < -75) continue;
          const oh = n.holds[gh]; if (oh && oh.g && !this.green(J, oh.g.replace('>', ''))) continue;
          if (oh && oh.stop && !o.halt) continue;
        }
        const on = Math.max(9, n.va), i2 = tv(z.b0 - os, o.v, on), o2 = tv(z.b1 + LEN - os, o.v, on);
        if (z.kind === 'cross') { if (tI < o2 + 0.25 && i2 < tO + 0.35) return false; }
        else { const f = Math.max(0.3, 1 - (c.wt || 0) * 0.2); if (i2 <= tI) { if (i2 + 0.4 * f + 0.1 > tI) return false; } else if (tI + 0.75 * f + Math.max(0, o.v - c.v) * 0.04 * f > i2) return false; }
      }
    }
    return true;
  }
  step() {
    const dt = DT, net = this.net; this.t += dt;
    for (const J of net.nodes.values()) {
      if (J.phases) {
        J.pt += dt;
        if (J.clear > 0) { J.clear -= dt; if (J.clear <= 0) { J.clear = 0; J.pt = 0; } }
        else if (J.pt > Math.min(5, this.greenMax(J))) {
          const dm = i => J.phases[i].some(g => this.t - (J.dem[g] || -9) < 0.3), n = J.phases.length; let nx = -1;
          for (let i = 1; i < n; i++) if (dm((J.ph + i) % n)) { nx = (J.ph + i) % n; break; }
          if (nx >= 0 && (J.pt > this.greenMax(J) || !J.phases[J.ph].some(g => this.t - (J.act || {})[g] < 1.2))) { J.was = J.ph; J.ph = nx; J.clear = 1.5; }
        }
      }
    }
    for (const m of this.apps) m.app.length = 0; this.apps.length = 0;
    const live = this.live; live.length = 0;
    for (const D of net.dirs) {
      let sv = 0, n = 0; for (let l = 0; l < D.lanes.length; l++) n += D.lanes[l].length;
      if (!n) { if (D.tt !== D.fr) { D.tt += (D.fr - D.tt) * 0.006; if (Math.abs(D.tt - D.fr) < 0.01) D.tt = D.fr; } continue; } /* leere Straße */
      live.push(D);
      for (const l of D.lanes) for (const c of l) {
        sv += c.v; if (c.ri + 1 >= c.route.length) continue;
        if (D.len - c.s < 90) { if (!c.nm || c.nm.li !== c.lane) { const m = this.pick(c); if (m !== c.nm) { c.nm = m; c.hi = 0; c.halt = 0; } } if (c.nm) { if (!c.nm.app.length) this.apps.push(c.nm); c.nm.app.push(c); } }
      }
      const fr = D.fr, now = D.len / Math.max(1.6, Math.min(CLS[D.cls].v, sv / n)); D.tt += (Math.min(now, fr + n * 3 + 2) - D.tt) * 0.006;
    }
    for (const D of live) for (let l = 0; l < D.lanes.length; l++) { const A = D.lanes[l]; for (let i = 0; i < A.length; i++) { const c = A[i]; if (c.tick === this.t) continue; c.tick = this.t; const n0 = A.length; this.drive(c, i ? A[i - 1] : null, dt); if (A[i] !== c && A.length < n0) i--; } }
    const busy = new Set(); for (const c of this.cars) if (c.m && !c.gone) busy.add(c.m); /* nur befahrene Wege, das Netz hat Tausende */
    for (const m of busy) for (let i = 0; i < m.cars.length; i++) { const c = m.cars[i]; if (c.tick === this.t) continue; c.tick = this.t; const n0 = m.cars.length; this.cross(c, i ? m.cars[i - 1] : null, dt); if (m.cars.length < n0) i--; }
    let any = false; for (const c of this.cars) { if (c.gone) { any = true; continue; } this.pos(c); }
    if (any) this.cars = this.cars.filter(c => !c.gone);
    /* nach einem Umbau suchen alle reihum neu, ein paar je Schritt, damit das Bild nicht stockt */
    for (let n = Math.min(this.stale, 8); n > 0; n--) { this.stale--; const c = this.cars[this.stale]; if (c && !c.m && !c.gone && !c.wreck && c.D.len - c.s > 45) this.reroute(c); }
    if (this.cars.length && ((this.t / dt) | 0) % 4 === 0) { this.rr = (this.rr + 1) % this.cars.length; const c = this.cars[this.rr]; if (!c.m && c.D.len - c.s > 45 || c.stuck > 6) if (!c.m) this.reroute(c); }
  }
  /* Halten vor dem nächsten Haltepunkt; liefert erlaubten Abstand */
  holdGap(c, m, s) {
    while (c.hi < m.holds.length) {
      const h = m.holds[c.hi], d = h.s - s;
      if (d > c.v * c.v / (2 * BRK) + 5) return 1e9;
      if (d < -3 && !h.g) { c.hi++; continue; }
      if (this.canGo(c, m, c.hi, s)) { if (h.g) (m.J.act = m.J.act || {})[h.g.replace('>', '')] = this.t; c.hi++; c.halt = 0; c.wt = 0; if (c.v < 1) c.v = 1; continue; }
      if (c.v < 6) c.wt = (c.wt || 0) + DT;
      if (c.v < 1) { m.J.wait += DT; c.blk = 1; c.stuck -= h.g ? DT : DT * 0.75; } return Math.max(0, d);
    }
    return 1e9;
  }
  accel(c, vt, gap, dt) {
    const vs = gap > 1e8 ? 1e9 : Math.sqrt(2 * BRK * 0.8 * Math.max(0, gap)); const v = Math.min(vt, vs);
    c.v = v > c.v ? Math.min(v, c.v + ACC * (c.len ? 0.6 : 1) * dt) : Math.max(v, c.v - BRK * 1.8 * dt); if (gap <= 0.05) c.v = 0;
    c.stuck = c.v < 0.5 ? c.stuck + (c.m && !c.blk ? 0 : dt) : 0; c.t += dt; return c.v * dt;
  }
  drive(c, lead, dt) {
    if (c.wreck) return;
    const D = c.D, last = c.ri + 1 >= c.route.length, rem = D.len - c.s; let gap = 1e9;
    if (c.t > 260) { this.finish(c, false); return; }
    if (lead) gap = lead.s - LEN - GAP - c.s;
    const p = D.P[seek(c, D.P, c.s + c.v * 0.25)]; let vt = Math.min(p.v, CLS[D.cls].v * (c.len ? 0.82 : 1)) * D.vf; if (p.w) vt = Math.min(vt, Math.max(12, CLS[D.cls].v * 0.45));
    if (D.obs.length) { const q = HIN.check(c, D, lead); gap = Math.min(gap, q.gap); vt = Math.min(vt, q.v); } else c.lt = 0;
    /* einordnen */
    const nl = D.lanes.length;
    if (nl > 1) {
      let want = c.lane;
      if (last) want = 0;
      else {
        const b = c.route[c.ri + 1].fa; let bd = 99;
        for (const m of D.to.mv) if (m.a === D.ta && m.b === b) { const w = Math.abs(m.li - c.lane) * 6 + D.lanes[m.li].length * (rem < 60 ? 0 : 1) + (m.li === c.lane ? 0 : 3); if (w < bd) { bd = w; want = m.li; } }
      }
      if (D.obs.length) want = HIN.avoid(c, D, want, last);
      if (want !== c.lane && !(D.obs.length && HIN.noChange(c, D))) {
        const to = c.lane + Math.sign(want - c.lane), A = D.lanes[to]; let ok = true;
        for (const o of A) if (o.s > c.s - LEN - 3 - Math.max(0, o.v - c.v) * 0.5 && o.s < c.s + LEN + 3) { ok = false; break; }
        if (ok) { const B = D.lanes[c.lane]; B.splice(B.indexOf(c), 1); c.lane = to; this.insert(A, c); c.nm = null; }
        else if (rem < 70) vt = Math.min(vt, 9);
      }
    }
    if (last) {
      vt = Math.min(vt, c.to.gate ? 99 : Math.sqrt(49 + 2 * 14 * Math.max(0, c.gs - c.s)));
      if (c.s >= c.gs - 0.5) { this.finish(c, true); return; }
    } else {
      if (rem < 90) {
        const m = c.nm || (c.nm = this.pick(c)); if (!m) { if (!this.reroute(c) && !this.redirect(c) && !this.park(c)) this.finish(c, null); return; }
        vt = Math.min(vt, Math.sqrt(m.P[0].v ** 2 + 2 * 16 * rem));
        if (!lead) {
          const q = m.cars[m.cars.length - 1]; if (q) gap = Math.min(gap, rem + q.s - LEN - GAP);
          for (const z of m.zones) if (z.kind === 'div' && z.a0 < 2) for (const o of z.n.cars) if (o.s < z.b1) gap = Math.min(gap, rem + o.s - LEN - GAP);
        }
        const hg = lead && lead.s - LEN - c.s < 0 ? 1e9 : this.holdGap(c, m, -rem); gap = Math.min(gap, hg === 1e9 ? 1e9 : hg);
      }
    }
    c.s += this.accel(c, vt, gap, dt);
    if (c.s >= D.len && !last) {
      const m = c.nm; const A = D.lanes[c.lane]; A.splice(A.indexOf(c), 1); c.m = m; c.s -= D.len; m.cars.push(c); this.onEnter(c, m); m.J.cnt[m.a]++; m.J.served = (m.J.served || 0) + 1; if (m.J.place) m.J.place.served = (m.J.place.served || 0) + 1;
    }
  }
  cross(c, lead, dt) {
    if (c.wreck) return; if (c.crash && c.s >= c.crash) { this.onCrash(c); return; }
    const m = c.m; c.blk = 0; let gap = lead ? lead.s - LEN - GAP - c.s : 1e9; const ghost = c.stuck > 5 || c.gh > 0; if (c.stuck > 5) c.gh = 1.5; if (c.gh > 0) c.gh -= dt;
    const p = m.P[seek(c, m.P, c.s + c.v * 0.15)]; let vt = p.v * (c.len ? 0.88 : 1); if (m.J.wk) vt = Math.min(vt, 10);
    if (!ghost) for (const z of m.zones) {
      if (c.s > z.a1 + 1 || c.s < z.a0 - 26) continue;
      if (z.kind === 'cross') {
        if (c.s < z.a0 - 0.5) for (const o of z.n.cars) if (o.s > z.b0 - 0.5 && o.s - LEN < z.b1) { gap = Math.min(gap, z.a0 - 1.5 - c.s); c.blk = 1; break; }
      } else for (const o of z.n.cars) {
        if (o.s < z.b0 - 0.5 || o.s - LEN > z.b1) continue;
        const f = z.a0 + (o.s - z.b0) / Math.max(1, z.b1 - z.b0) * (z.a1 - z.a0);
        if (f > c.s + 0.2 || Math.abs(f - c.s) <= 0.2 && o.id < c.id) { gap = Math.min(gap, f - LEN - GAP - c.s); if (o.v < 0.5) c.blk = 1; }
      }
    }
    const O = m.J.out[m.b];
    if (!lead && O) { const q = O.lanes[Math.min(m.lo, O.lanes.length - 1)], e = q[q.length - 1]; if (e) gap = Math.min(gap, m.len - c.s + e.s - LEN - GAP); }
    if (!ghost) gap = Math.min(gap, this.holdGap(c, m, c.s)); else while (c.hi < m.holds.length && m.holds[c.hi].s < c.s + 3) c.hi++;
    c.s += this.accel(c, vt, gap, dt);
    if (c.t > 300) { this.finish(c, false); return; }
    if (c.s >= m.len) {
      m.cars.splice(m.cars.indexOf(c), 1); if (!O) { c.gone = true; return; }
      const s = c.s - m.len; c.ri++; if (c.route[c.ri] !== O) { c.D = O; c.route = [O]; c.ri = 0; c.m = null; c.s = s; if (!this.reroute(c) && !this.redirect(c) && !this.park(c)) { c.gone = true; return; } }
      c.m = null; c.nm = null; c.hi = 0; c.halt = 0; c.D = O; c.s = s; c.lane = Math.min(m.lo, O.lanes.length - 1); this.insert(O.lanes[c.lane], c); this.charge(c, O);
    }
  }
  finish(c, ok) { this.unlist(c); c.gone = true; this.onDone(c, ok); }
  pos(c, snap) {
    let x, y, h, z = 0; const P = c.m ? c.m.P : c.D.P, i = seek(c, P, c.s), a = P[i], b = P[i + 1], f = Math.max(0, Math.min(1, (c.s - a.s) / Math.max(0.001, b.s - a.s))); c.pp = P; c.pi = i;
    if (c.m) { x = a.x + (b.x - a.x) * f + c.m.J.x * CELL; y = a.y + (b.y - a.y) * f + c.m.J.y * CELL; h = a.h; z = c.m.J.sub ? -1 : a.z + (b.z - a.z) * f; }
    else { const o = off(c.D.cls, c.lane) - (c.lat += (c.lt - c.lat) * 0.1); h = a.h; let hb = b.h - h; if (hb > Math.PI) hb -= 2 * Math.PI; if (hb < -Math.PI) hb += 2 * Math.PI; h += hb * f; x = a.x + (b.x - a.x) * f - Math.sin(h) * o; y = a.y + (b.y - a.y) * f + Math.cos(h) * o; if (c.D.L.tu && inTunnel(c.D.L, c.s, c.D.side)) z = -1; }
    if (!snap) { const dx = c.x - c.ex - x, dy = c.y - c.ey - y, mv = c.v * DT; if (dx * dx + dy * dy > (mv + 0.9) ** 2) { const d = Math.hypot(dx, dy); if (d < 14) { const k = 1 - mv / Math.max(d, mv + 0.01); c.ex += dx * k; c.ey += dy * k; } } c.ex *= 0.93; c.ey *= 0.93; }
    const nx = x + c.ex, ny = y + c.ey; c.ox = snap ? nx : c.x; c.oy = snap ? ny : c.y; /* letzter Stand, dazwischen zeichnet die Karte weich */ c.x = nx; c.y = ny; c.h = h; c.z = z;
  }
}
/* Regierungshold je Konfliktfläche vorberechnen */
const _build = KP.build;
KP.build = function () { const J = _build.apply(null, arguments); for (const m of J.mv) for (const z of m.zones) { z.gh = -1; z.n.holds.forEach((h, i) => { if (h.s <= z.b0 + 0.5) z.gh = i; }); } return J; };

/* ---------- Stadt ---------- */
const LEVELS = [ /* need: eingenommene Maut in T€ */
  { name: 'Baustelle', need: 0, bonus: 0 }, { name: 'Bauhof', need: 80, bonus: 250 }, { name: 'Straßenamt', need: 350, bonus: 500 },
  { name: 'Autobahnamt', need: 1000, bonus: 700 }, { name: 'Mautkonzern', need: 3000, bonus: 1000 }, { name: 'Straßenimperium', need: 8000, bonus: 1500 },
  { name: 'Metropolverband', need: 18000, bonus: 2500 }, { name: 'Ministerium', need: 36000, bonus: 4000 },
];
const TOP = LEVELS.length - 1;
/* w: Größe des Orts, lvl: ab dieser Stufe wird er gegründet. Die ersten vier haben feste Straßen, die übrigen legen sich ihre selbst an. */
const TOWNS = [ /* Reihenfolge nicht ändern: Spielstände merken sich Orte über ihre Nummer */
  { name: 'Altenbrück', x: OX + 17, y: OY + 11, w: 1, lvl: 0 }, { name: 'Neustetten', x: OX + 19, y: OY + 34, w: 1, lvl: 0 },
  { name: 'Kirchwald', x: OX + 6, y: OY + 21, w: 0.4, lvl: 0 }, { name: 'Lindach', x: OX + 30, y: OY + 21, w: 0.4, lvl: 0 },
  { name: 'Rosenfeld', x: 80, y: 56, w: 0.6, lvl: 0 }, { name: 'Mühlheim', x: 42, y: 88, w: 0.6, lvl: 0 }, { name: 'Ziegelhain', x: 42, y: 54, w: 0.5, lvl: 0 },
  { name: 'Seewiesen', x: 80, y: 90, w: 0.6, lvl: 0 }, { name: 'Hochdorf', x: 56, y: 42, w: 0.6, lvl: 0 }, { name: 'Eichstetten', x: 54, y: 104, w: 0.6, lvl: 0 },
  { name: 'Falkenau', x: 86, y: 40, w: 0.7, lvl: 0 }, { name: 'Birkenried', x: 31, y: 63, w: 0.5, lvl: 0 }, { name: 'Sonnental', x: 80, y: 108, w: 0.7, lvl: 0 },
  { name: 'Tannrode', x: 34, y: 38, w: 0.5, lvl: 0 }, { name: 'Königsfeld', x: 92, y: 62, w: 0.6, lvl: 0 }, { name: 'Moorbach', x: 32, y: 106, w: 0.5, lvl: 0 },
  { name: 'Auental', x: 68, y: 97, w: 0.7, lvl: 0 }, { name: 'Krähwinkel', x: 66, y: 111, w: 0.5, lvl: 0 }, { name: 'Hohenried', x: 93, y: 94, w: 0.6, lvl: 0 },
  { name: 'Erlbach', x: 27, y: 50, w: 0.45, lvl: 0 }, { name: 'Wiesengrund', x: 44, y: 114, w: 0.7, lvl: 1 }, { name: 'Lichtenau', x: 64, y: 31, w: 0.5, lvl: 1 },
  { name: 'Finkenberg', x: 48, y: 31, w: 0.6, lvl: 1 }, { name: 'Tiefental', x: 97, y: 49, w: 0.45, lvl: 1 }, { name: 'Moosach', x: 17, y: 61, w: 0.7, lvl: 2 },
  { name: 'Kranichsee', x: 105, y: 86, w: 0.5, lvl: 2 }, { name: 'Bärenthal', x: 56, y: 121, w: 0.6, lvl: 2 }, { name: 'Schilfheim', x: 14, y: 86, w: 0.45, lvl: 3 },
  { name: 'Weidenau', x: 106, y: 61, w: 0.7, lvl: 3 }, { name: 'Grünfelden', x: 94, y: 108, w: 0.5, lvl: 3 }, { name: 'Rabenstein', x: 78, y: 29, w: 0.6, lvl: 4 },
  { name: 'Talheim', x: 19, y: 100, w: 0.45, lvl: 4 }, { name: 'Brunnweiler', x: 76, y: 121, w: 0.7, lvl: 4 }, { name: 'Dornfeld', x: 106, y: 100, w: 0.5, lvl: 4 },
  { name: 'Wolkenstein', x: 13, y: 48, w: 0.6, lvl: 5 }, { name: 'Kaltenbach', x: 56, y: 20, w: 0.45, lvl: 5 }, { name: 'Hasloh', x: 31, y: 120, w: 0.7, lvl: 5 },
  { name: 'Sternberg', x: 99, y: 35, w: 0.5, lvl: 6 }, { name: 'Fuchsbau', x: 20, y: 36, w: 0.6, lvl: 6 }, { name: 'Eulenried', x: 36, y: 24, w: 0.45, lvl: 6 },
  { name: 'Haselbach', x: 90, y: 121, w: 0.7, lvl: 7 }, { name: 'Mooshausen', x: 44, y: 128, w: 0.5, lvl: 7 }, { name: 'Südheim', x: 66, y: 131, w: 0.6, lvl: 7 },
];
const GATES = [{ name: 'Nord', x: OX + 24, y: 0, d: 1 }, { name: 'Süd', x: OX + 24, y: H - 1, d: 3 }, { name: 'West', x: 0, y: OY + 29, d: 0 }, { name: 'Ost', x: W - 1, y: OY + 28, d: 2 }];
const POP = [0, 7, 16, 34, 62, 100], MAXCARS = 800;

/* ---------- Uhr ---------- */
const DAY = 360, START = 3 * 24 + 5.25; /* Sekunden je Spieltag; Spielbeginn: Donnerstag, 5:15 Uhr */
const DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
/* Verkehrsstärke über den Tag: [Stunde, Faktor] */
const FLOW = {
  week: [[0, 0.22], [4.5, 0.25], [5.4, 0.9], [6, 2], [7, 2], [8, 1.2], [9.5, 0.85], [13.5, 0.95], [14.6, 1.7], [15, 2], [16, 1.9], [17.5, 1.15], [20, 0.7], [22, 0.35], [24, 0.22]],
  end: [[0, 0.35], [3, 0.2], [8, 0.3], [10, 0.9], [12, 1.3], [16, 1.3], [18, 1], [22, 0.6], [24, 0.35]],
};
function flowAt(h, weekend) { const F = weekend ? FLOW.end : FLOW.week; let i = 1; while (F[i][0] < h) i++; const [a, u] = F[i - 1], [b, v] = F[i]; return u + (v - u) * (h - a) / (b - a); }

class Game {
  constructor(sandbox) {
    this.net = new Net(); this.tr = new Traffic(this.net); this.b = new Map(); this.touched = []; /* Häuser, die neu zu zeichnen sind */ this.water = this.net.water; this.trees = [];
    this.rail = new HIN.Rail(W, OY + 18); this.blocks = new HIN.Blocks(); this.net.pre = () => this.rail.prune(this.net); this.net.post = () => this.rail.update(this.net);
    this.sandbox = !!sandbox; this.money = sandbox ? 99999 : 900; this.sat = 62; this.level = sandbox ? TOP : 0; this.time = 0; this.pop = 0;
    this.stamps = {}; this.income = 0; this.total = 0; this.inc = []; this.trips = 0; this.payers = 0; this.shareE = 0; this.low = 0; this.over = false; this.aid = 0; this.events = []; this.pend = []; this.tg = 0; this.ts = 0;
    this.towns = TOWNS.map((t, i) => ({ ...t, i, on: i < 4, pop: 0 })); this.cap = MAXCARS; this.auto = []; /* von Gemeinden gebaute Stücke, bleiben beim Rückgängigmachen stehen */
    this.gates = GATES.map(g => ({ ...g, node: () => this.net.nodes.get(g.y * W + g.x) }));
    this.tr.onToll = q => { if (!this.sandbox) this.money += q; this.income += q; this.total += q; };
    this.tr.onDone = (c, ok) => this.done(c, ok);
    this.tr.others = to => this.others(to);
    this.works = new Works(this); this.tr.onEnter = (c, m) => this.works.enter(c, m); this.tr.onCrash = c => this.works.hit(c);
  }
  key(x, y) { return y * W + x; }
  /* ---- Uhr: alles aus this.time abgeleitet ---- */
  hours() { return START + this.time / DAY * 24; }
  clock() { return this.hours() % 24; }
  weekday() { return Math.floor(this.hours() / 24) % 7; }
  isWeekend() { return this.weekday() >= 5; }
  isNight() { const h = this.clock(); return h >= 22 || h < 5; }
  rush() { const h = this.clock(); return this.isWeekend() ? null : h >= 5.5 && h < 8 ? 'frueh' : h >= 14.5 && h < 17 ? 'heim' : null; }
  demand() { return flowAt(this.clock(), this.isWeekend()); }
  town(pts) { this.line(pts, 1); for (let i = 1; i < pts.length; i++) { let [x, y] = pts[i - 1]; const [a, b] = pts[i]; while (x !== a || y !== b) { const d = a > x ? 0 : a < x ? 2 : b > y ? 1 : 3; this.auto.push(this.net.ek(x, y, d)); x += DX[d]; y += DY[d]; } } }
  line(pts, c) { for (let i = 1; i < pts.length; i++) { let [x, y] = pts[i - 1]; const [a, b] = pts[i]; while (x !== a || y !== b) { const d = a > x ? 0 : a < x ? 2 : b > y ? 1 : 3; this.net.setEdge(x, y, d, c); x += DX[d]; y += DY[d]; } } }
  lakes() { /* zwei Seen, jeder mit einem Bach: einer zum Fluss, einer zum Nordrand */
    const add = (x, y) => { if (this.net.inside(x, y)) this.water.add(this.key(x, y)); };
    for (const [cx, cy, rx, ry] of [[26, 90, 4.4, 4.2], [72, 42, 4.4, 4.6]]) for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const a = Math.atan2(y, x); if (Math.hypot(x / rx, y / ry) < 1 + 0.13 * Math.sin(a * 3 + cx)) add(cx + x, cy + y); }
    for (const pts of [[[26, 86], [26, 83], [28, 83], [28, 76]], [[72, 38], [72, 33], [74, 33], [74, 27], [73, 27], [73, 0]]]) for (let i = 1; i < pts.length; i++) { let [x, y] = pts[i - 1]; const [a, b] = pts[i]; add(x, y); while (x !== a || y !== b) { x += Math.sign(a - x); y += Math.sign(b - y); add(x, y); } }
  }
  start(bare) { /* bare: ohne nachgegründete Orte, für das Laden alter Stände */
    const old = (pts, c) => this.line(pts.map(([x, y]) => [x + OX, y + OY]), c);
    for (let x = 0; x < W; x++) { const y = OY + 25 + Math.round(Math.sin((x - OX) * 0.35) * 1.3); this.water.add(this.key(x, y)); this.water.add(this.key(x, y + 1)); }
    this.lakes();
    old([[17, 7], [17, 17], [13, 17], [13, 22], [16, 22], [16, 28], [19, 28], [19, 39]], 1);
    old([[14, 9], [20, 9]], 1); old([[14, 12], [20, 12]], 1); old([[16, 33], [22, 33]], 1); old([[16, 36], [22, 36]], 1);
    old([[6, 19], [6, 23]], 1); old([[4, 21], [13, 21]], 1);
    old([[30, 19], [30, 23]], 1); old([[32, 21], [22, 21], [22, 30], [19, 30]], 1);
    if (!bare) { /* Altenbrück und Neustetten sind inzwischen Städte */
      old([[14, 5], [14, 15]], 1); old([[20, 5], [20, 15]], 1); old([[14, 6], [17, 6], [17, 7]], 1); old([[17, 6], [20, 6]], 1); old([[14, 15], [20, 15]], 1); old([[11, 9], [14, 9]], 1); old([[20, 12], [23, 12]], 1);
      old([[16, 33], [16, 39]], 1); old([[22, 33], [22, 39]], 1); old([[16, 39], [22, 39]], 1); old([[13, 36], [16, 36]], 1); old([[22, 33], [25, 33]], 1);
    }
    for (const g of GATES) this.line([[g.x, g.y], [g.x + DX[g.d] * 2, g.y + DY[g.d] * 2]], 3);
    this.net.rebuild();
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    for (let i = 0; i < 3900; i++) { const x = rnd() * W * CELL, y = rnd() * H * CELL, f = Math.sin(x / 170) + Math.cos(y / 210 + x / 400); if (f > 0.25 || rnd() < 0.18) this.trees.push([x - 20, y - 20, 5 + rnd() * 5, rnd()]); }
    this.trees.sort((a, b) => a[1] - b[1]);
    if (bare) return;
    for (const t of this.towns) if (t.on) this.fill(t, rnd);
    this.foundDue(true, rnd);
    this.access(); this.count(); this.events.length = 0;
  }
  warm(sec) { const s = this.sat; this.works.warming = true; for (let i = 0; i < sec / DT; i++) this.tick(); this.time = 0; this.sat = s; this.trips = 0; this.works.warming = false; this.rail.next = 8; this.blocks.next = 55; }
  /* nach dem Laden sind die Straßen leer: Autos losschicken, ohne dass Zeit vergeht oder Geld fließt */
  refill(sec) {
    const K = ['money', 'total', 'income', 'sat', 'trips', 'payers', 'shareE', 'ts'], old = K.map(k => this[k]), n = Math.round(sec / DT), on = this.tr.onToll; this.tr.onToll = () => {}; this.works.warming = true;
    for (let i = 0; i < n; i++) { for (let k = Math.ceil((this.maxCars() * 0.8 - this.tr.cars.length) / (n - i)); k > 0; k--) this.spawnOne(); this.tr.step(); }
    K.forEach((k, i) => { this[k] = old[i]; }); this.tr.onToll = on; this.works.warming = false;
  }
  access(one) { /* one: nur dieses neue Haus anschließen, das Netz ist gleich geblieben */
    let map = one && this.accV === this.net.version && this.accM;
    if (!map) { map = this.accM = new Map(); this.accV = this.net.version; one = null;
      for (const L of this.net.links) if (L.cls <= 2) for (const p of L.P) { if (inTunnel(L, p.s, 0)) continue; const k = this.key(Math.round(p.x / CELL), Math.round(p.y / CELL)); if (!map.has(k)) map.set(k, []); map.get(k).push([L, p]); } }
    for (const b of one ? [one] : this.b.values()) {
      let bd = 52, best = null;
      for (let d = 0; d < 4; d++) for (const [L, p] of map.get(this.key(b.x + DX[d], b.y + DY[d])) || []) { const q = Math.hypot(p.x - b.x * CELL, p.y - b.y * CELL); if (q < bd) { bd = q; best = { L, s: Math.max(1, Math.min(L.len - 1, p.s)), d }; } }
      b.acc = best;
    }
  }
  free(x, y) { return this.net.inside(x, y) && x > 0 && y > 0 && x < W - 1 && y < H - 1 && !this.b.has(this.key(x, y)) && !this.net.road(x, y) && !this.net.owner.has(this.key(x, y)) && !this.water.has(this.key(x, y)) && !this.works.cells.has(this.key(x, y)) && !this.rail.has(x, y); }
  /* Einzugsbereich und Höchstzahl der Häuser wachsen mit der Stufe */
  reach(t) { return Math.round(5 + t.w * 5 + this.level * (0.6 + t.w * 0.7)); }
  limit(t) { return Math.round(30 + t.w * 80 + this.level * (8 + t.w * 20)); }
  /* Startgröße: Straßen und Häuser anlegen, in der Ortsmitte gleich etwas höher */
  fill(t, rnd = Math.random) {
    const aim = (8 + t.w * 32 + (t.w === 1 ? 50 : 0)) * (1 + this.level * 0.08), n = { home: 0, work: 0 }, fresh = [];
    for (const b of this.b.values()) if (b.t === t.i) n[b.k === 'home' ? 'home' : 'work']++;
    for (let k = 0; k < 20 && n.home + n.work < aim; k++) {
      for (const [, x, y] of this.lots(t, rnd)) { if (n.home + n.work >= aim) break; const b = this.settle(t, x, y, n.home, n.work, rnd); n[b.k === 'home' ? 'home' : 'work']++; fresh.push(b); }
      if (n.home + n.work < aim && !this.extend(t.i)) break;
    }
    for (const b of fresh) { const d = Math.hypot(b.x - t.x, b.y - t.y); if (rnd() < 0.75 - d * 0.1) b.lv = d < 3 && t.w === 1 && rnd() < 0.6 ? 3 : 2; if (this.sandbox && rnd() < 0.7) b.lv = Math.min(this.maxLv(b, t), b.lv + 1 + (rnd() * 2 | 0)); }
  }
  /* freie Bauplätze an Stadtstraßen, die Mitte zuerst */
  lots(t, rnd) {
    const C = [], R = this.reach(t), N = this.towns.filter(o => o.on && o !== t && Math.abs(o.x - t.x) < 2 * R && Math.abs(o.y - t.y) < 2 * R);
    for (let y = t.y - R; y <= t.y + R; y++) for (let x = t.x - R; x <= t.x + R; x++) {
      if (!this.free(x, y)) continue; let ok = false;
      for (let d = 0; d < 4 && !ok; d++) { const u = x + DX[d], v = y + DY[d]; if (!this.net.inside(u, v) || this.net.owner.has(this.key(u, v)) || this.net.tunnels(u, v)) continue; let n = 0, city = false; for (let e = 0; e < 4; e++) { const c = this.net.edge(u, v, e); if (c) n++; if (c && c < 3) city = true; } ok = city && n === 2; }
      if (!ok) continue; const d = Math.hypot(x - t.x, y - t.y); if (!N.some(o => Math.hypot(x - o.x, y - o.y) < d)) C.push([d + rnd() * 2.5, x, y]); /* kein Ort baut im Nachbarort */
    }
    return C.sort((a, b) => a[0] - b[0]);
  }
  settle(t, x, y, homes, work, rnd) { const k = work * 2.2 < homes ? ['shop', 'office', 'factory'][(rnd() * 3) | 0] : 'home', b = { x, y, k, t: t.i, lv: 1, seed: rnd(), age: 0, acc: null }; this.b.set(this.key(x, y), b); return b; }
  grow(ti, rnd = Math.random) {
    const t = this.towns[ti], homes = [], work = []; if (!t.on) return null;
    for (const b of this.b.values()) if (b.t === ti) (b.k === 'home' ? homes : work).push(b);
    const C = homes.length + work.length < this.limit(t) ? this.lots(t, rnd) : [];
    /* mal neu bauen, mal aufstocken: so entsteht eine Innenstadt mit Hochhäusern */
    const u = homes.concat(work).filter(b => b.lv < this.maxLv(b, t));
    if (C.length && !(u.length && homes.length + work.length > 20 && rnd() < 0.4)) { const b = this.settle(t, C[0][1], C[0][2], homes.length, work.length, rnd); this.access(b); return b; }
    if (u.length) { const b = u[(rnd() * u.length) | 0]; b.lv++; b.age = 0; return b; }
    return this.extend(ti);
  }
  maxLv(b, t) { if (b.k !== 'home' && b.k !== 'office') return 3; const d = Math.hypot(b.x - t.x, b.y - t.y), c = t.w * (1.5 + this.level * 0.7); return this.level >= 3 && d < c * 0.6 ? 5 : this.level >= 2 && d < c ? 4 : 3; }
  extend(ti) { /* Gemeinde verlängert eine Dorfstraße oder schließt einen Block */
    const t = this.towns[ti], R = this.reach(t) - 1;
    for (let i = 0; i < 40; i++) {
      const x = t.x - R + (Math.random() * (2 * R + 1) | 0), y = t.y - R + (Math.random() * (2 * R + 1) | 0), d = Math.random() * 4 | 0;
      if (!this.net.inside(x, y) || this.net.owner.has(this.key(x, y))) continue; const a = this.net.arms(x, y); if (a.filter(Boolean).length !== 2 || a.some(c => c > 2) || a[d] || [0, 1, 2, 3].some(q => this.net.level(x, y, q))) continue;
      let n = 0; while (n < 5 && this.free(x + DX[d] * (n + 1), y + DY[d] * (n + 1))) n++;
      if (n < 3) continue;
      const u = x + DX[d] * (n + 1), v = y + DY[d] * (n + 1); if (n < 5 && this.joinable(u, v, 1)) n++; else n = Math.min(n, 4);
      this.town([[x, y], [x + DX[d] * n, y + DY[d] * n]]); this.changed(); return true;
    }
    return null;
  }
  joinable(x, y, c) { if (!this.net.inside(x, y) || this.across(x, y) || this.net.owner.has(this.key(x, y))) return false; const a = this.net.arms(x, y), n = a.filter(Boolean).length; return n > 0 && n < 4 && a.every(q => q <= c) && ![0, 1, 2, 3].some(d => this.net.level(x, y, d)); }
  /* Wasser und Gleise lassen sich nur geradeaus überqueren */
  across(x, y) { return this.water.has(this.key(x, y)) || !!(this.rail && this.rail.has(x, y)); }
  /* ---- Neue Orte ---- */
  foundDue(init, rnd = Math.random) { let n = 0; for (const t of this.towns) if (!t.on && t.lvl <= this.level && this.found(t, rnd)) { n++; if (!init) this.events.push({ k: 'town', name: t.name, x: t.x, y: t.y }); } return n; }
  found(t, rnd) {
    const K = t.w > 0.55 ? 6 : 4, ok = (x, y) => { for (let v = y - K; v <= y + K; v++) for (let u = x - K; u <= x + K; u++) if (!this.free(u, v)) return false; return true; };
    let best = null, bd = 99; const T0 = TOWNS[t.i];
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const d = Math.hypot(dx, dy); if (d < bd && ok(T0.x + dx, T0.y + dy)) { bd = d; best = [T0.x + dx, T0.y + dy]; } }
    if (!best) return false; const [x, y] = best, ends = [[x - K, y], [x + K, y], [x, y - K], [x, y + K]], way = this.connect(ends, x, y, K); if (!way) return false;
    t.x = x; t.y = y; t.on = true;
    /* Hauptstraßenkreuz und ein Ring darum; größere Orte haben zwei Querstraßen mehr */
    const S = [[ends[0], ends[1]], [ends[2], ends[3]], [[x - 3, y - 3], [x + 3, y - 3], [x + 3, y + 3], [x - 3, y + 3], [x - 3, y - 3]], way];
    if (K > 4) S.push([[x - 6, y - 3], [x + 6, y - 3]], [[x - 6, y + 3], [x + 6, y + 3]]);
    for (const q of S) this.town(q); this.net.rebuild(); this.fill(t, rnd);
    this.changed(); return true;
  }
  /* günstigster Weg von einem Ortsrand zur nächsten Stadtstraße: wenige Kurven, Wasser nur wenn nötig */
  connect(ends, tx, ty, K) {
    const S = W * H * 4, cost = new Float32Array(S).fill(1e9), prev = new Int32Array(S).fill(-1), Q = [[]], put = (k, c, p) => { if (c < cost[k]) { cost[k] = c; prev[k] = p; (Q[c] = Q[c] || []).push(k); } };
    const self = (x, y) => Math.abs(x - tx) <= K && Math.abs(y - ty) <= K;
    ends.forEach(([x, y], i) => put(this.key(x, y) * 4 + [2, 0, 3, 1][i], 0, -1));
    for (let c = 0; c < Q.length; c++) for (const k of Q[c] || []) {
      if (cost[k] < c) continue; const x = (k >> 2) % W, y = ((k >> 2) / W) | 0, d0 = k & 3, wet = this.across(x, y);
      if (c && this.joinable(x, y, 2)) { const r = []; for (let i = k; i >= 0; i = prev[i]) r.push([(i >> 2) % W, ((i >> 2) / W) | 0]); return r.reverse(); }
      for (let d = 0; d < 4; d++) {
        if (d === (d0 + 2) % 4 || wet && d !== d0) continue; const u = x + DX[d], v = y + DY[d], q = this.key(u, v); if (!this.net.inside(u, v) || self(u, v)) continue;
        const w = this.across(u, v) && !this.net.road(u, v) && !this.net.owner.has(q); if (!w && !this.free(u, v) && !this.joinable(u, v, 2)) continue; if (w && d !== d0) continue;
        put(q * 4 + d, c + 1 + (w ? 9 : 0) + (d === d0 ? 0 : 3), k);
      }
    }
    return null;
  }
  count() { let p = 0; for (const t of this.towns) t.pop = 0; for (const b of this.b.values()) if (b.k === 'home' && b.acc) { p += POP[b.lv]; this.towns[b.t].pop += POP[b.lv]; } this.pop = p; }
  changed() { this.net.rebuild(); this.works.mark(); this.access(); this.tr.relink(); this.count(); }
  gatesOn() { const k = this.net.version * 10 + this.level; if (this.gk !== k) { this.gk = k; this.gn = this.gates.filter(g => this.gateOn(g)).length; } return this.gn; }
  gateOn(g) { if (this.level < 2) return false; const N = g.node(); if (!N) return false; const D = N.out.find(Boolean); return !!D && D.to.type !== 'ende'; }
  /* Ersatzziele für to: erst gleiche Art, dann der Rest, jeweils die nächsten zuerst */
  others(to) {
    const p = to.gate || to, d = o => Math.abs((o.gate || o).x - p.x) + Math.abs((o.gate || o).y - p.y), same = o => (to.gate ? !!o.gate : o.k === to.k);
    const A = [...this.b.values()].filter(b => b.acc && b !== to); for (const g of this.gates) if (g !== to.gate && this.gateOn(g)) A.push({ gate: g });
    return A.map(o => [o, d(o) + (same(o) ? 0 : 1e4)]).sort((a, b) => a[1] - b[1]).map(q => q[0]);
  }
  /* aus ein paar zufälligen Zielen gewinnt meist das nähere: bei vielen Orten fährt nicht jeder quer über die Karte */
  near(a, L) { let b = null, bd = 1e9; for (let i = 0; i < 4; i++) { const q = L[Math.random() * L.length | 0], d = Math.hypot(q.x - a.x, q.y - a.y) * (0.6 + Math.random() * 0.8); if (d < bd) { bd = d; b = q; } } return b; }
  spawnOne() {
    const homes = [], work = []; let sum = 0;
    for (const b of this.b.values()) if (b.acc) { if (b.k === 'home') { sum += POP[b.lv]; homes.push([sum, b]); } else work.push(b); }
    if (!homes.length || !work.length) return;
    const G = this.gates.filter(g => this.gateOn(g)), vot = 0.36 * Math.exp((Math.random() + Math.random() + Math.random() - 1.5) * 1.1);
    let a, z;
    if (G.length && Math.random() < 0.12 + 0.07 * G.length) {
      a = { gate: G[Math.random() * G.length | 0] };
      if (G.length > 1 && Math.random() < 0.6) { do z = { gate: G[Math.random() * G.length | 0] }; while (z.gate === a.gate); } else { z = homes[Math.random() * homes.length | 0][1]; if (Math.random() < 0.5) [a, z] = [z, a]; }
    } else {
      const r = Math.random() * sum; a = homes.find(h => h[0] >= r)[1];
      const far = Math.random() < 0.72, end = this.isWeekend(), rush = this.rush();
      /* am Wochenende einkaufen oder Besuche machen statt arbeiten */
      const aim = !end ? work : Math.random() < 0.6 ? work.filter(w => w.k === 'shop') : homes.map(h => h[1]).filter(h => h !== a), all = aim.length ? aim : work;
      const W2 = all.filter(w => (w.t !== a.t) === far); z = this.near(a, W2.length ? W2 : all);
      if (Math.random() < (rush === 'frueh' ? 0.08 : rush === 'heim' ? 0.92 : 0.5)) [a, z] = [z, a];
    }
    if (this.goWalk && this.goWalk(a, z)) return;
    const c = this.tr.spawn(a, z, vot, { a });
    if (c === null) { this.nopath = (this.nopath || 0) + 1; if (Math.random() < 0.3) this.sat += (20 - this.sat) * 0.01; }
    if (c) { const p = o => o.gate ? [o.gate.x, o.gate.y] : [o.x, o.y], A = p(a), Z = p(z); c.ideal = (Math.abs(A[0] - Z[0]) + Math.abs(A[1] - Z[1])) * CELL / 21 + 7; c.far = c.ideal > 25; }
  }
  done(c, ok) {
    if (ok === null) return; this.trips++;
    const q = ok ? Math.min(1, c.ideal * 1.25 / Math.max(1, c.t + 0.35 * c.paid / c.vot)) : 0, sc = 100 * Math.min(1, Math.max(0, (q - 0.25) / 0.6)); this.sat += (sc - this.sat) * 0.022 * Math.min(1, this.demand()) ** (sc < this.sat ? 2 : 1); /* wer nachts noch im Stau vom Tag steckt, zählt kaum */
    if (c.far) this.shareE += ((c.paid > 0 ? 1 : 0) - this.shareE) * 0.03;
    if (c.paid > 0) this.payers++;
  }
  maxCars() { return Math.min(this.cap, Math.max(0.3, Math.min(1.35, this.demand())) * (84 + 7.5 * Math.sqrt(this.pop) + this.gatesOn() * 14)); }
  tick() {
    if (this.over) return; this.time += DT; this.rail.tick(DT, this); { const b = this.blocks.tick(DT, this); if (b) this.events.push({ k: 'block', b }); } this.tr.step(); this.works.tick(DT);
    this.ts += DT * this.demand() * (1.1 + 0.16 * Math.sqrt(this.pop) + this.gatesOn() * 0.16); while (this.ts > 1) { this.ts -= 1; if (this.tr.cars.length < this.maxCars()) this.spawnOne(); }
    this.tg += DT;
    if (this.tg > 7) {
      this.tg = 0; if (!this.sandbox) this.money += 5;
      this.inc.push(this.income); this.income = 0; if (this.inc.length > 8) this.inc.shift();
      if (this.sat > 42 || this.sandbox) {
        const on = this.towns.filter(t => t.on), sum = on.reduce((a, t) => a + t.w, 0);
        for (let n = 1 + (this.level >> 1) + Math.round(on.length / 12); n > 0; n--) { let r = Math.random() * sum, i = 0; while (i < on.length - 1 && r > on[i].w) r -= on[i++].w; if (Math.random() < 0.35 + this.sat / 160) { const b = this.grow(on[i].i); if (b && b.k) this.touched.push(b); } }
        this.count();
      }
      while (this.level < TOP && this.total >= LEVELS[this.level + 1].need) { this.level++; const bonus = LEVELS[this.level].bonus; this.money += bonus; this.events.push({ k: 'level', level: this.level, bonus }); }
      if (this.towns.some(t => !t.on && t.lvl <= this.level)) this.foundDue();
      for (const p of this.net.placed.values()) if (!this.stamps[p.type] && (p.served || 0) >= 40) { const b = Math.round(T[p.type].cost * 0.12) + 10; this.stamps[p.type] = 1; if (!this.sandbox) this.money += b; this.events.push({ k: 'stamp', type: p.type, bonus: b }); }
      if (!this.sandbox) { this.low = this.sat < 14 ? this.low + 1 : 0; if (this.low > 12) { this.over = true; this.events.push({ k: 'over' }); } }
    }
  }
  perMin() { return this.inc.length ? this.inc.reduce((a, b) => a + b, 0) / this.inc.length * 60 / 7 : 0; }
  /* ---- Bauen ---- */
  /* mode: 1 = über querende Straßen hinweg, -1 = im Tunnel, sonst ebenerdig. Vorhandene Höhen bleiben erhalten. */
  planRoad(cells, cls, mode = 0) { /* cells: [[x,y],...] zusammenhängend */
    let cost = 0, n = 0, br = 0, tu = 0, extra = 0; const razed = new Set(), E = [], lift = new Set(), N = this.net, want = new Map(), last = cells.length - 1;
    /* Baustellen zählen für die Schichtung schon als fertige Straße */
    const has = (x, y, d) => N.edge(x, y, d) || this.works.edges.has(N.ek(x, y, d)), lvl = (x, y, d) => this.works.levels.has(N.ek(x, y, d)) ? this.works.levels.get(N.ek(x, y, d)) : N.level(x, y, d);
    if (mode > 0) for (let i = 1; i < last; i++) {
      const [x, y] = cells[i], [px, py] = cells[i - 1], [qx, qy] = cells[i + 1]; if (px !== qx && py !== qy || N.owner.has(this.key(x, y))) continue;
      const s = px === qx ? 0 : 1; if (has(x, y, s) && has(x, y, s + 2) && (lvl(x, y, s) >= 0 || lvl(x, y, s + 2) >= 0) || this.rail && this.rail.has(x, y)) { lift.add(i); lift.add(i + 1); }
    }
    const sur = (c, l, wet) => l < 0 ? CLS[c].tun : l > 0 || wet ? CLS[c].bri : 0;
    for (let i = 1; i < cells.length; i++) {
      const [x, y] = cells[i - 1], [a, b] = cells[i], d = a > x ? 0 : a < x ? 2 : b > y ? 1 : 3, p = this.holder(x, y), q = this.holder(a, b);
      if (p && p === q) continue;
      const bad = (o, cx, cy, dd) => { if (!o) return null; const R = T[o.type].R; if (cx !== o.x + DX[dd] * R || cy !== o.y + DY[dd] * R) return 'Knotenpunkte lassen sich nur an ihren Armen anschließen.'; if (T[o.type].arms === 3 && (dd - o.rot + 4) % 4 === 3) return 'Ein Dreieck hat nur drei Arme.'; if (cls >= 3 && T[o.type].group === 'grade' && [0, 1, 2, 3].some(k => k !== dd && this.net.edge(o.x + DX[k] * R, o.y + DY[k] * R, k) >= 3)) return 'Eine durchgehende Autobahn braucht hier eine Anschlussstelle.'; return null; };
      const e = bad(p, x, y, d) || bad(q, a, b, (d + 2) % 4); if (e) return { err: e };
      const old = N.edge(x, y, d), ol = N.level(x, y, d), lv = mode < 0 ? -1 : lift.has(i) ? 1 : ol; const wk = this.works.edges.get(N.ek(x, y, d)); want.set(N.ek(x, y, d), wk ? lvl(x, y, d) : lv);
      if (wk) { if (wk.pl.cls === cls && lvl(x, y, d) === lv) continue; return { err: 'Hier wird schon gebaut.' }; }
      if (old === cls && ol === lv) continue;
      const wet = this.water.has(this.key(a, b)) || this.water.has(this.key(x, y)); const s = sur(cls, lv, wet), up = Math.max(0, s - (old && ol === lv ? sur(old, ol, wet) * 0.5 : 0));
      cost += Math.max(5, CLS[cls].cost - (old ? CLS[old].cost * 0.5 : 0)) + up; extra += up; n++; if (lv < 0) tu++; else if (s) br++;
      /* Häuser über einem Tunnel bleiben stehen, nur am Portal nicht */
      E.push([x, y, d, lv]); for (const [u, v, j] of [[x, y, i - 1], [a, b, i]]) if (this.b.has(this.key(u, v)) && (lv >= 0 || j === 0 || j === last)) razed.add(this.key(u, v));
    }
    for (const [x, y] of cells) { /* passt die Schichtung an jedem Feld? */
      const l = [0, 1, 2, 3].map(d => { if (!N.inside(x + DX[d], y + DY[d])) return null; const w = want.get(N.ek(x, y, d)); return w !== undefined ? w : has(x, y, d) ? lvl(x, y, d) : null; }), q = v => l.filter(e => e === v).length, opp = v => l[0] === v && l[2] === v || l[1] === v && l[3] === v, all = l.filter(e => e !== null).length;
      if (N.owner.has(this.key(x, y))) continue;
      if (q(-1) > 2) return { err: 'Hier liegt schon ein Tunnel. Zwei Tunnel können sich nicht kreuzen.' };
      if (q(-1) === 2 && all > 2 && !opp(-1)) return { err: 'Unter einer Straße muss der Tunnel geradeaus gehen.' };
      if (mode > 0 && q(1) > 2) return { err: 'Hier ist schon eine Brücke. Mit „Drunter“ kommst du durch.' };
    }
    for (const k of razed) cost += 35 * this.b.get(k).lv;
    const rl = this.rail.plan(N, E, cls); if (rl.err) return { err: rl.err }; cost += rl.cost;
    return { cost: Math.round(cost), n, E, razed, cls, br, tu, extra: Math.round(extra), note: rl.note };
  }
  can(cost) { return this.sandbox || this.money >= cost; }
  pay(c) { if (!this.sandbox) this.money -= c; }
  /* gesetzter oder gerade entstehender Knoten auf einem Feld */
  holder(x, y) { const k = this.key(x, y); return this.works.owner.get(k) || this.net.owner.get(k); }
  /* Bauen heißt: bezahlen, Häuser räumen, Baustelle einrichten. Fertig wird es in apply… */
  buildRoad(pl) { for (const k of pl.razed) this.b.delete(k); this.pay(pl.cost); const j = this.works.add('road', pl); this.changed(); return j; }
  applyRoad(pl) { for (const [x, y, d, lv] of pl.E) this.net.setEdge(x, y, d, pl.cls, lv); for (const [x, y] of pl.E) if (this.net.stack(x, y)) this.net.placed.delete(this.key(x, y)); this.changed(); }
  planJunction(type, x, y, rot, mir) {
    const t = T[type], R = t.R, arms = this.net.inside(x, y) ? this.net.arms(x, y) : [0, 0, 0, 0], old = this.net.placed.get(this.key(x, y)), own = this.net.owner.get(this.key(x, y));
    if (this.net.inside(x, y) && this.works.blocks(x, y, R)) return { err: 'Hier wird noch gebaut. Warte, bis die Baustelle fertig ist.' };
    if (!R) {
      if (own) return { err: 'Hier liegt schon ein großer Knotenpunkt.' };
      if (arms.filter(Boolean).length > 2 && this.net.inside(x, y) && this.net.stack(x, y)) return { err: 'Hier liegen zwei Straßen übereinander. Reiß erst eine davon ab.' };
      if (arms.filter(Boolean).length < 3) return { err: 'Tippe auf eine Kreuzung oder Einmündung.' };
      if (type !== 'bruecke' && arms.filter(c => c >= 3).length > 1) return { err: 'Autobahnen brauchen eine Anschlussstelle, ein Kreuz oder ein Dreieck.' };
      return { cost: t.cost, type, x, y, rot, mir, razed: new Set(), kill: [], repl: [], arms };
    }
    if (x - R < 1 || y - R < 1 || x + R > W - 2 || y + R > H - 2) return { err: 'Zu nah am Kartenrand.' };
    const razed = new Set(), kill = [], repl = [], tun = this.rail.planArea(x, y, R); let cost = t.cost + tun;
    for (let v = y - R; v <= y + R; v++) for (let u = x - R; u <= x + R; u++) {
      const k = this.key(u, v), o = this.net.owner.get(k); if (o && !(o.x === x && o.y === y)) return { err: 'Überschneidet sich mit einem anderen Knotenpunkt.' };
      if (this.b.has(k)) razed.add(k); const p = this.net.placed.get(k); if (p) repl.push(k);
      for (let d = 0; d < 4; d++) if (this.net.level(u, v, d) < 0 && !(u === x + DX[d] * R && v === y + DY[d] * R)) return { err: 'Darunter liegt ein Tunnel.' };
    }
    const e = [0, 1, 2, 3].map(d => this.net.edge(x + DX[d] * R, y + DY[d] * R, d));
    for (let i = -R; i <= R; i++) for (let d = 0; d < 4; d++) { const u = d % 2 ? x + i : x + DX[d] * R, v = d % 2 ? y + DY[d] * R : y + i; if (this.net.edge(u, v, d) && (i !== 0 || t.arms === 3 && (d - rot + 4) % 4 === 3)) kill.push([u, v, d]); }
    if (t.group === 'grade' && e.filter(c => c >= 3).length > 1) return { err: 'Autobahnen brauchen eine Anschlussstelle, ein Kreuz oder ein Dreieck.' };
    for (const k of razed) cost += 35 * this.b.get(k).lv;
    if (old) cost = Math.max(20, cost - T[old.type].cost * 0.5);
    return { cost: Math.round(cost), type, x, y, rot, mir, razed, kill, repl, arms: e, tun };
  }
  bestRot(type, x, y) { /* passende Drehung zu vorhandenen Straßen */
    const t = T[type]; if (!t.rot) return 0; let best = 0, bs = -1;
    for (let r = 0; r < 4; r++) {
      const R = t.R; let s = 0;
      for (let d = 0; d < 4; d++) { const c = this.net.inside(x, y) ? this.net.edge(x + DX[d] * R, y + DY[d] * R, d) : 0, l = (d - r + 4) % 4; if (!c) continue; s += t.arms === 3 ? (l === 3 ? -9 : 2 + (l !== 1 ? c * 0.1 : 0)) : l % 2 ? 1 : 1 + c * 0.5; }
      s -= r * 0.001; if (s > bs) { bs = s; best = r; }
    }
    return best;
  }
  buildJunction(pl) { for (const b of pl.razed) this.b.delete(b); this.pay(pl.cost); const j = this.works.add('node', pl); this.changed(); return j; }
  applyJunction(pl) {
    const { type, x, y, rot, mir } = pl, R = T[type].R, k = this.key(x, y);
    if (R) {
      for (const q of pl.repl) this.net.placed.delete(q);
      for (const [u, v, d] of pl.kill) this.net.setEdge(u, v, d, 0);
      for (let v = y - R; v <= y + R; v++) for (let u = x - R; u <= x + R; u++) { if (u < x + R) this.net.setEdge(u, v, 0, 0); if (v < y + R) this.net.setEdge(u, v, 1, 0); }
    }
    const o = this.net.placed.get(k); this.net.placed.set(k, { type, x, y, rot, mir: !!mir, served: o && o.type === type ? o.served : 0 }); this.changed();
  }
  removeAt(x, y) {
    const site = this.works.at(x, y); if (site) { this.works.cancel(site); return 'w'; }
    const k = this.key(x, y), own = this.net.owner.get(k) || this.net.placed.get(k);
    if (own) { /* Knoten zurück zu einfacher Kreuzung */
      const R = T[own.type].R, a = this.net.placedArms(own), e = R ? [0, 1, 2, 3].map(d => this.net.edge(own.x + DX[d] * R, own.y + DY[d] * R, d)) : a;
      this.net.placed.delete(this.key(own.x, own.y)); if (R) for (let d = 0; d < 4; d++) if (e[d]) for (let i = 0; i < R; i++) this.net.setEdge(own.x + DX[d] * i, own.y + DY[d] * i, d, e[d]);
      if (!this.sandbox) this.money += Math.round(T[own.type].cost * 0.3); this.changed(); return 'k';
    }
    if (this.gates.some(g => [0, 1].some(i => g.x + DX[g.d] * i === x && g.y + DY[g.d] * i === y))) return null;
    const N = this.net, A = [0, 1, 2, 3]; let top = false; for (const d of A) if (N.edge(x, y, d) && N.level(x, y, d) >= 0) { N.setEdge(x, y, d, 0); top = true; }
    if (top) { this.pay(3); this.changed(); return 'r'; }
    if (this.b.has(k)) { const c = 35 * this.b.get(k).lv; if (!this.can(c)) return null; this.pay(c); this.touched.push(this.b.get(k)); this.b.delete(k); this.count(); return 'b'; }
    if (N.road(x, y)) { /* ein Tunnel verschwindet immer ganz */
      const Q = [[x, y]]; while (Q.length) { const [u, v] = Q.pop(); for (const d of A) if (N.level(u, v, d) < 0) { N.setEdge(u, v, d, 0); Q.push([u + DX[d], v + DY[d]]); } }
      this.pay(3); this.changed(); return 't';
    }
    return null;
  }
  /* ---- Speichern ---- */
  save() { return { v: 3, w: W, h: H, towns: this.towns.filter(t => t.on).map(t => [t.i, t.x, t.y]), sb: this.sandbox, money: this.money, sat: this.sat, level: this.level, time: this.time, stamps: this.stamps, total: this.total, trips: this.trips, payers: this.payers, shareE: this.shareE, aid: this.aid, toll: this.tr.toll, ru: [...this.rail.under], e: [...this.net.edges], lv: [...this.net.lev], p: [...this.net.placed.values()], b: [...this.b.values()].map(b => [b.x, b.y, b.k, b.t, b.lv, +b.seed.toFixed(3)]), wk: this.works.save() }; }
  /* Stände kleinerer Karten in die Mitte der heutigen versetzen, die vier Autobahnen bis zum neuen Rand verlängern */
  static migrate(o) {
    const M = OLDMAPS[o.v]; if (!M) return o;
    const { dx, dy } = M, L = (a, f) => (a || []).map(f), pt = ([x, y, ...r]) => [x + dx, y + dy, ...r], mv = p => ({ ...p, x: p.x + dx, y: p.y + dy }), all = q => Object.fromEntries(Object.entries(q || {}).map(([k, p]) => [k, mv(p)]));
    const cell = k => (((k / M.w) | 0) + dy) * W + k % M.w + dx, ed = ([k, c]) => [cell(k >> 1) * 2 + (k & 1), c], net = new Net(); net.edges = new Map(o.e.map(ed));
    GATES.forEach((g, i) => { let { x, y } = g; const tx = M.g[i][0] + dx, ty = M.g[i][1] + dy; while (x !== tx || y !== ty) { net.setEdge(x, y, g.d, 3); x += DX[g.d]; y += DY[g.d]; } });
    const r = { ...o, v: 3, w: W, h: H, grown: true, e: [...net.edges], lv: L(o.lv, ed), p: o.p.map(mv), b: o.b.map(pt), walks: L(o.walks, pt), parks: L(o.parks, pt), riots: L(o.riots, mv), ru: L(o.ru, x => x + dx), towns: o.towns ? o.towns.map(([i, x, y]) => [i, x + dx, y + dy]) : [0, 1, 2, 3].map(i => [i, TOWNS[i].x, TOWNS[i].y]) };
    if (o.market) r.market = { ...o.market, at: all(o.market.at) }; if (o.hubs) r.hubs = all(o.hubs);
    if (o.wk) { /* Baustellen: Baupläne enthalten Felder und Feldnummern */
      const J = JSON.parse(o.wk.j); for (const { pl } of J) { if (pl.x !== undefined) { pl.x += dx; pl.y += dy; } if (pl.E) pl.E = pl.E.map(pt); if (pl.kill) pl.kill = pl.kill.map(pt); if (pl.repl) pl.repl = pl.repl.map(cell); if (pl.razed) pl.razed = { $set: pl.razed.$set.map(cell) }; }
      r.wk = { j: JSON.stringify(J), h: L(o.wk.h, ([k, h]) => [cell(k), h]) };
    }
    return r;
  }
  load(o) {
    o = Game.migrate(o); this.start(true); for (const [i, x, y] of o.towns) if (this.towns[i]) Object.assign(this.towns[i], { x, y, on: true }); this.rail.under = new Set(o.ru || []); this.net.edges = new Map(o.e); this.net.lev = new Map(o.lv || []); this.net.placed = new Map(o.p.filter(p => T[p.type]).map(p => [this.key(p.x, p.y), p])); this.b = new Map(o.b.map(([x, y, k, t, lv, seed]) => [this.key(x, y), { x, y, k, t, lv, seed, age: 9 }]).filter(([, b]) => !this.rail.has(b.x, b.y))); for (const k of [...this.b.keys()]) if (this.water.has(k)) this.b.delete(k);
    Object.assign(this, { sandbox: o.sb, money: o.money, sat: o.sat, level: o.level, time: o.time, stamps: o.stamps || {}, trips: o.trips || 0, total: o.total || 0, payers: o.payers || 0, shareE: o.shareE || 0, aid: o.aid || 0 }); this.tr.toll = o.toll; this.works.load(o.wk); this.changed(); if (o.grown) for (const t of this.towns) if (t.on) this.fill(t); /* Orte aus kleineren Karten wachsen mit */
    this.foundDue(true); this.changed(); this.auto = []; return this;
  }
}
const api = { Net, Traffic, Game, W, H, OX, OY, TOP, MAXCARS, LEVELS, TOWNS, GATES, DT, DAY, DAYS, flowAt, at, LEN };
if (typeof module !== 'undefined') module.exports = api; else root.SIM = api;
})(this);
