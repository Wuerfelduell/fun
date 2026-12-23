/* Gehwege, Grünflächen und Aufstände. Hängt sich an Game aus sim.js; die Zeichenfunktionen unten brauchen nur einen Canvas-Kontext. */
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && typeof require !== 'undefined';
const KP = node ? require('./junctions.js') : root.KP, SIM = node ? require('./sim.js') : root.SIM;
const { CELL, CLS, DX, DY, T, half } = KP, { Game, W, H, TOWNS, DT, at, LEN } = SIM;

const R = 7;               /* Umkreis eines Orts in Feldern */
const BUDGET = 65;        /* so viele versiegelte Felder verträgt ein Ort, bis sein Grün bei 0 % steht */
const WARN = 55, RIOT = 35; /* Grünanteil in %, ab dem gemurrt bzw. protestiert wird */
const SEAL = [0, 0.6, 0.8, 1, 1.2], SEALJ = 0.7, PARK = 4, TREES = 0.5;
const COST = { 1: 6, 2: 12, park: 25 };
const HOLD = 60, CROWD = 11, MAXPED = 140;
const WALK = { 1: 'Gehweg', 2: 'Allee' };

const wrap = (name, f) => { const o = Game.prototype[name]; Game.prototype[name] = function (...a) { return f.call(this, o, a); }; };
/* Ortsgebiete: Orte werden im Lauf des Spiels gegründet, deshalb richtet sich die Karte nach G.towns */
const ZONE = new Array(W * H).fill(-1);
const rezone = G => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let b = -1, bd = R + 0.5; for (const t of G.towns) { if (!t.on) continue; const d = Math.max(Math.abs(t.x - x), Math.abs(t.y - y)); if (d < bd) { bd = d; b = t.i; } } ZONE[y * W + x] = b; } };

/* ---------- Spielstand ---------- */
Game.prototype.greenInit = function () {
  this.walks = new Map(); this.parks = new Set(); this.peds = []; this.riots = []; this.anger = TOWNS.map(() => 0); this.murmur = TOWNS.map(() => false);
  rezone(this); this.walked = 0; this.greenShift = TOWNS.map(() => 0); this.greenBase = this.sealed(); this.greenNow();
};
wrap('start', function (o, a) { this.walks = new Map(); this.parks = new Set(); const r = o.apply(this, a); this.greenInit(); return r; });
wrap('save', function (o, a) {
  return Object.assign(o.apply(this, a), {
    walks: [...this.walks].map(([k, v]) => [(k >> 1) % W, ((k >> 1) / W) | 0, k & 1, v]), parks: [...this.parks].map(k => [k % W, (k / W) | 0]),
    anger: this.anger, greenShift: this.greenShift, greenBase: this.greenBase, walked: this.walked, riots: this.riots.map(q => ({ t: q.t, x: q.x, y: q.y, left: q.left })),
  });
});
wrap('load', function (o, a) {
  const s = Game.migrate(a[0]), r = o.apply(this, a);
  for (const [x, y, d, v] of s.walks || []) if (this.net.edge(x, y, d)) this.walks.set(this.net.ek(x, y, d), v);
  for (const [x, y] of s.parks || []) this.parks.add(this.key(x, y));
  /* Ortslisten dürfen kürzer sein als heute: später dazugekommene Orte behalten ihre frischen Werte */
  (s.anger || []).forEach((v, i) => { this.anger[i] = v; });
  (s.greenShift || []).forEach((v, i) => { if (!s.greenBase) this.greenShift[i] += v; else if (s.towns.some(t => t[0] === i)) { this.greenShift[i] = v; this.greenBase[i] = s.greenBase[i]; } });
  rezone(this); this.walked = s.walked || 0;
  this.riots = (s.riots || []).filter(q => TOWNS[q.t]).map(q => ({ ...q, riot: true })); this.greenChanged(); return r;
});
wrap('changed', function (o, a) { const r = o.apply(this, a); if (this.greenBase) this.greenChanged(); return r; });
wrap('free', function (o, a) { return !this.parks.has(this.key(a[0], a[1])) && o.apply(this, a); });
/* Was die Gemeinde selbst baut, geht nicht auf das Konto des Spielers. */
let nested = false; /* eine Gründung ruft selbst extend auf und darf nur einmal zählen */
for (const f of ['extend', 'found']) wrap(f, function (o, a) {
  if (nested || !this.greenBase) return o.apply(this, a);
  nested = true; try {
    if (f === 'found') rezone(this); const v = this.sealed(), r = o.apply(this, a); if (!r) return r;
    if (f === 'found') rezone(this); this.sealed().forEach((n, i) => { this.greenShift[i] += n - v[i]; }); this.greenNow(); return r;
  } finally { nested = false; }
});
wrap('removeAt', function (o, a) { const k = this.key(a[0], a[1]); if (this.parks.delete(k)) { this.greenChanged(); return 'p'; } return o.apply(this, a); });

/* nach jedem Umbau aufräumen und neu rechnen */
Game.prototype.greenChanged = function () {
  for (const k of [...this.walks.keys()]) { const c = this.net.edges.get(k); if (!c || c > 2 || this.net.lev.get(k) < 0) this.walks.delete(k); }
  for (const k of [...this.parks]) if (this.b.has(k) || this.net.owner.has(k) || this.net.surf(k % W, (k / W) | 0)) this.parks.delete(k);
  this.net.walkVer = (this.net.walkVer || 0) + 1; this.walkGraph(); this.greenNow();
  for (const q of this.riots) this.riotPlace(q); this.riots = this.riots.filter(q => q.L); this.riotBlock();
  this.peds = this.peds.filter(p => p.cells.every((c, i) => !i || this.wayOpen(p.cells[i - 1], c)));
};

/* ---------- Grünflächen ---------- */
Game.prototype.sealAt = function (x, y) {
  const k = this.key(x, y); if (this.parks.has(k)) return -PARK; if (this.net.owner.has(k)) return SEALJ;
  const a = this.net.arms(x, y).map((c, d) => this.net.level(x, y, d) < 0 ? 0 : c), c = Math.max(...a); if (!c) return 0; /* Tunnel kosten kein Grün */
  return SEAL[c] - (a.some((q, d) => q && this.walks.get(this.net.ek(x, y, d)) === 2) ? TREES : 0);
};
Game.prototype.sealed = function () { const s = TOWNS.map(() => 0); ZONE.forEach((t, k) => { if (t >= 0) s[t] += this.sealAt(k % W, (k / W) | 0); }); return s; };
Game.prototype.greenNow = function () { this.green = this.sealed().map((v, i) => Math.round(Math.max(0, Math.min(100, 100 - (v - this.greenBase[i] - this.greenShift[i]) / BUDGET * 100)))); };
Game.prototype.greenWorst = function () { let b = 0; this.green.forEach((v, i) => { if (v < this.green[b]) b = i; }); return b; };
Game.prototype.planPark = function (x, y) {
  if (this.parks.has(this.key(x, y))) return { err: 'Hier ist schon ein Park.' };
  if (!this.free(x, y)) return { err: 'Parks brauchen ein freies Feld.' };
  if (ZONE[this.key(x, y)] < 0) return { err: 'Zu weit draußen. Parks helfen nur in der Nähe eines Orts.' };
  return { cost: COST.park, x, y, t: ZONE[this.key(x, y)] };
};
Game.prototype.buildPark = function (pl) { this.parks.add(this.key(pl.x, pl.y)); this.pay(pl.cost); this.greenChanged(); this.dirty = true; };

/* ---------- Gehwege ---------- */
Game.prototype.planWalk = function (L, lv) {
  if (L.cls > 2) return { err: 'An der Autobahn gibt es keine Gehwege.' };
  let cost = 0; const E = [];
  for (let i = 1; i < L.seq.length; i++) {
    const [x, y] = L.seq[i - 1], [a, b] = L.seq[i], k = this.net.ek(x, y, a > x ? 0 : a < x ? 2 : b > y ? 1 : 3), v = this.walks.get(k) || 0;
    if (L.lv[i - 1] >= 0 && v < lv) { cost += COST[lv] - (v ? COST[v] : 0); E.push(k); }
  }
  return E.length ? { cost, E, lv } : { err: `Hier gibt es schon ${lv === 2 ? 'eine Allee' : 'einen Gehweg'}.` };
};
Game.prototype.buildWalk = function (pl) { for (const k of pl.E) this.walks.set(k, pl.lv); this.pay(pl.cost); this.greenChanged(); this.dirty = true; };
Game.prototype.walkGraph = function () { /* Stadtknoten dürfen zu Fuß überquert werden, Autobahnknoten nicht */
  /* wo zwei Straßen übereinander liegen, kommt man zu Fuß nur geradeaus weiter: eigene Nummer für die zweite Achse */
  const st = (c, axis) => axis && this.net.stack(c % W, (c / W) | 0) ? c + W * H : c;
  const g = this.walkG = new Map(), add = (a, b) => { for (const [p, q] of [[a, b], [b, a]]) { if (!g.has(p)) g.set(p, []); g.get(p).push(q); } };
  for (const k of this.walks.keys()) { const c = k >> 1; add(st(c, k & 1), st(k & 1 ? c + W : c + 1, k & 1)); }
  for (const p of this.net.placed.values()) { const r = T[p.type].R; if (!r || T[p.type].group !== 'grade') continue; const c = this.key(p.x, p.y); for (let d = 0; d < 4; d++) { const e = this.key(p.x + DX[d] * r, p.y + DY[d] * r); if (g.has(e)) add(e, c); } }
};
Game.prototype.wayOpen = function (a, b) { return (this.walkG.get(a) || []).includes(b); };
Game.prototype.walkPath = function (a, z, max = 16) {
  const c = b => b.acc ? this.key(b.x + DX[b.acc.d], b.y + DY[b.acc.d]) : -1, s = c(a), e = c(z); if (s === e || !this.walkG.has(s) || !this.walkG.has(e)) return null;
  const prev = new Map([[s, -1]]); let F = [s];
  for (let n = 0; n < max && F.length; n++) {
    const N = []; for (const k of F) for (const q of this.walkG.get(k)) if (!prev.has(q)) { prev.set(q, k); if (q === e) { const r = [q]; let p = k; while (p >= 0) { r.push(p); p = prev.get(p); } return r.reverse(); } N.push(q); } F = N;
  }
  return null;
};
/* Kurze Wege innerhalb eines Orts: Wer einen durchgehenden Gehweg hat, lässt das Auto stehen. */
Game.prototype.goWalk = function (a, z) {
  if (!this.walks || a.gate || z.gate || !this.walks.size || this.peds.length >= MAXPED) return false;
  if (a.t !== z.t) { /* gute Gehwege: manches wird gleich im Ort erledigt statt drüben */
    if (Math.random() > 0.15) return false; const h = a.k === 'home' ? a : z, L = [...this.b.values()].filter(b => b.t === h.t && b.acc && b.k !== 'home'); if (!L.length) return false; a = h; z = L[(Math.random() * L.length) | 0];
  }
  const cells = this.walkPath(a, z); if (!cells || Math.random() > 0.8) return false;
  const pts = [], xy = k => [k % W, ((k % (W * H)) / W) | 0]; let c = 1;
  cells.forEach((k, i) => {
    const [x, y] = xy(k), p = i && xy(cells[i - 1]), n = i < cells.length - 1 && xy(cells[i + 1]); c = Math.max(c, ...this.net.arms(x, y).filter(v => v < 3));
    if (!p || !n || Math.sign(x - p[0]) !== Math.sign(n[0] - x) || Math.sign(y - p[1]) !== Math.sign(n[1] - y)) pts.push([x * CELL, y * CELL]);
  });
  const L = this.net.makeLink(pts, 1, 'fuss'), n = 1 + (Math.random() < 0.35 ? 1 : 0);
  for (let i = 0; i < n; i++) this.peds.push({ P: L.P, len: L.len, s: -i * 3, v: 5.5 + Math.random() * 2, o: half(c) + 1.7 + i * 0.9, cells, col: PCOL[(Math.random() * PCOL.length) | 0], main: !i });
  return true;
};
const PCOL = ['#c8372d', '#2f6db5', '#e0a526', '#3f7d4f', '#7a4b8c', '#2b2f36', '#f4f4f0'];

/* ---------- Aufstände ---------- */
Game.prototype.riotCost = function () { return this.sandbox ? 0 : 80 + 50 * this.level; };
Game.prototype.riotPlace = function (q) { /* Stelle auf der Straße suchen; ist sie weg, zieht der Protest weiter */
  const mid = (L, k) => { let s = 0, bd = 1e9; for (const p of L.P) { const d = Math.hypot(p.x - (k % W) * CELL, p.y - ((k / W) | 0) * CELL); if (d < bd) { bd = d; s = p.s; } } return s; };
  const set = (L, k) => { q.L = L; q.x = k % W; q.y = (k / W) | 0; q.s = mid(L, k); };
  if (q.x !== undefined) { const k = this.key(q.x, q.y), L = this.net.links.find(l => l.cells.includes(k)); if (L) return set(L, k); }
  let bs = -1, bL = null, bk = 0; const used = new Set(this.riots.filter(o => o !== q).map(o => o.L));
  for (const L of this.net.links) {
    const C = L.cells.filter(k => ZONE[k] === q.t && !this.net.tunnels(k % W, (k / W) | 0)); if (!C.length || used.has(L)) continue;
    const s = L.d.reduce((a, d) => a + d.lanes.reduce((n, l) => n + l.length, 0), 0) + L.cls * 4 + Math.min(4, C.length); if (s > bs) { bs = s; bL = L; bk = C[C.length >> 1]; }
  }
  q.L = null; if (bL) set(bL, bk);
};
Game.prototype.riotBlock = function () {
  for (const D of this.net.dirs) D.obs = D.obs.filter(o => !o.b || !o.b.riot);
  for (const q of this.riots) q.L.d.forEach((D, i) => { const s = i ? q.L.len - q.s : q.s; D.obs.push({ k: 'herd', s: s - CROWD, e: s + CROWD + LEN, pen: 90, b: q }); });
};
Game.prototype.riotStart = function (t) {
  const q = { riot: true, t, left: HOLD }; this.riotPlace(q); if (!q.L) return null; this.riots.push(q); this.riotBlock(); this.anger[t] = 30; this.events.push({ k: 'riot', t, q }); return q;
};
Game.prototype.riotEnd = function (q, why) { const i = this.riots.indexOf(q); if (i < 0) return; this.riots.splice(i, 1); this.riotBlock(); this.anger[q.t] = why === 'paid' ? 0 : 30; this.events.push({ k: 'riotend', t: q.t, why }); };
Game.prototype.riotPay = function (q) { const c = this.riotCost(); if (!this.can(c)) return false; this.pay(c); this.riotEnd(q, 'paid'); return true; };
wrap('tick', function (o, a) {
  const r = o.apply(this, a); if (this.over || !this.green) return r;
  let gone = false; for (const p of this.peds) { p.s += p.v * DT; if (p.s >= p.len) { p.s = 1e9; gone = true; if (p.main) { this.walked++; this.sat += (100 - this.sat) * 0.012; } } } if (gone) this.peds = this.peds.filter(p => p.s < 1e9);
  for (const q of [...this.riots]) { q.left -= DT; if (this.green[q.t] >= RIOT) this.riotEnd(q, 'green'); else if (q.left <= 0) this.riotEnd(q, 'time'); }
  this.greenT = (this.greenT || 0) + DT; if (this.greenT < 1) return r; this.greenT = 0;
  this.green.forEach((v, i) => {
    if (v < WARN && !this.murmur[i]) { this.murmur[i] = true; this.events.push({ k: 'murmur', t: i }); } else if (v > WARN + 5) this.murmur[i] = false;
    if (this.riots.some(q => q.t === i)) return;
    this.anger[i] = v < RIOT ? this.anger[i] + 0.8 + (RIOT - v) / RIOT * 1.6 : Math.max(0, this.anger[i] - 1.5);
    if (this.anger[i] >= 100) this.riotStart(i);
  });
  return r;
});

/* ---------- Zeichnen ---------- */
const draw = {
  /* Gehwegstücke einer Verbindung als Pfade, je Ausbaustufe */
  spans(G, L) {
    if (L.wg && L.wv === G.net.walkVer) return L.wg; L.wv = G.net.walkVer; const S = L.seq, lv = [], out = [];
    for (let i = 1; i < S.length; i++) { const [x, y] = S[i - 1], [a, b] = S[i]; lv.push(G.walks.get(G.net.ek(x, y, a > x ? 0 : a < x ? 2 : b > y ? 1 : 3)) || 0); }
    if (lv.some(Boolean)) {
      const n = lv.length, seg = p => { let bi = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = Math.hypot(p.x - (S[i][0] + S[i + 1][0]) / 2 * CELL, p.y - (S[i][1] + S[i + 1][1]) / 2 * CELL); if (d < bd) { bd = d; bi = i; } } return lv[bi]; };
      let cur = 0, q = null, next = 0;
      L.P.forEach((p, i) => { const v = seg(p); if (v !== cur || !q) { if (q) q.p.lineTo(p.x, p.y); cur = v; q = v ? { lv: v, p: new Path2D(), t: [] } : null; if (q) { out.push(q); q.p.moveTo(p.x, p.y); } } else q.p.lineTo(p.x, p.y);
        if (q && v === 2 && p.s >= next && p.s > 6 && p.s < L.len - 6) { next = p.s + 15; const o = half(L.cls) + 3.6; for (const s of [1, -1]) q.t.push([p.x - Math.sin(p.h) * o * s, p.y + Math.cos(p.h) * o * s]); } });
    }
    return L.wg = out;
  },
  walks(g, G, Ls, Ns, gfx) { /* unter dem Asphalt */
    if (!G.walks.size) return; g.lineCap = 'butt'; g.lineJoin = 'round'; const w = 6.4;
    for (const [col, e] of [['#a9a593', w + 1.2], ['#cfcabb', w]]) {
      g.strokeStyle = g.fillStyle = col;
      for (const J of Ns) {
        if (T[J.type].R || J.type === 'bruecke') continue; const a = [0, 1, 2, 3].filter(d => J.arms[d] && G.walks.has(G.net.ek(J.x, J.y, d))); if (!a.length) continue;
        g.save(); g.translate(J.x * CELL, J.y * CELL);
        if (J.type === 'ende') { g.beginPath(); g.arc(0, 0, half(J.arms[a[0]]) + e / 2, 0, 7); g.fill(); }
        for (const d of a) { g.lineWidth = half(J.arms[d]) * 2 + e; g.beginPath(); g.moveTo(0, 0); g.lineTo(DX[d] * (J.H + 0.5), DY[d] * (J.H + 0.5)); g.stroke(); }
        const q = gfx(J); if (q.band[0] && a.length === J.arms.filter(Boolean).length) { g.lineWidth = 4.6 + 2 + e; g.stroke(q.band[0].p); } g.restore();
      }
      for (const L of Ls) for (const q of draw.spans(G, L)) { g.lineWidth = half(L.cls) * 2 + e; g.stroke(q.p); }
    }
  },
  trees(g, G, Ls) { for (const L of Ls) for (const q of draw.spans(G, L)) for (const [x, y] of q.t) { g.fillStyle = 'rgba(40,60,30,.2)'; g.beginPath(); g.arc(x + 1, y + 1.3, 2.7, 0, 7); g.fill(); g.fillStyle = '#6f9450'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,220,.22)'; g.beginPath(); g.arc(x - 0.7, y - 0.8, 1.4, 0, 7); g.fill(); } },
  parks(g, G, V) {
    for (const k of G.parks) {
      const x = (k % W) * CELL, y = ((k / W) | 0) * CELL; if (x < V[0] - 24 || x > V[2] + 24 || y < V[1] - 24 || y > V[3] + 24) continue; const v = (k * 7) % 4;
      g.save(); g.translate(x, y); g.fillStyle = '#8fbf69'; g.beginPath(); g.roundRect(-18, -18, 36, 36, 6); g.fill(); g.strokeStyle = '#eadfbd'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-18, 6); g.quadraticCurveTo(-2, 10, 2, -2); g.quadraticCurveTo(5, -13, 18, -9); g.stroke();
      g.fillStyle = '#86b7cf'; g.beginPath(); g.ellipse(8, 8, 6.5, 4.6, 0.3, 0, 7); g.fill();
      for (const [a, b, r] of [[-11, -10, 5], [-3, -13, 3.6], [-12, 13, 3.8], [-2, 14, 3], [13, -2, 3.4], [12, -14, 3.2]]) { g.fillStyle = 'rgba(40,60,30,.2)'; g.beginPath(); g.arc(a + 1.4, b + 1.8, r, 0, 7); g.fill(); g.fillStyle = (a + v) % 2 ? '#5f8a45' : '#6f9c4e'; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); }
      g.restore();
    }
  },
  peds(g, G, V, z) {
    if (z < 0.6) return;
    for (const p of G.peds) { if (p.s < 0) continue; const [a, b, f] = at(p.P, p.s), x = a.x + (b.x - a.x) * f - Math.sin(a.h) * p.o, y = a.y + (b.y - a.y) * f + Math.cos(a.h) * p.o; if (x < V[0] || x > V[2] || y < V[1] || y > V[3]) continue; g.fillStyle = p.col; g.beginPath(); g.arc(x, y, 1.15, 0, 7); g.fill(); g.fillStyle = '#e8c39e'; g.beginPath(); g.arc(x, y, 0.55, 0, 7); g.fill(); }
  },
  riots(g, G, t) {
    for (const q of G.riots) {
      const [a] = at(q.L.P, q.s), w = half(q.L.cls) + 1; g.save(); g.translate(a.x, a.y); g.rotate(a.h);
      for (const s of [-1, 1]) for (let i = -w; i < w; i += 3) { g.fillStyle = Math.round((i + w) / 3) % 2 ? '#fff' : '#c1261c'; g.fillRect(s * (CROWD - 1) - 0.8, i, 1.6, Math.min(3, w - i)); }
      for (let i = 0; i < 30; i++) { const x = ((i * 37) % 17) - 8, y = ((i * 53) % 100) / 100 * (w * 2 - 2) - w + 1, j = Math.sin(t * 5 + i * 1.7) * 0.5; g.fillStyle = PCOL[i % PCOL.length]; g.beginPath(); g.arc(x + j * 0.4, y + j, 1.3, 0, 7); g.fill(); g.fillStyle = '#e8c39e'; g.beginPath(); g.arc(x + j * 0.4, y + j, 0.6, 0, 7); g.fill(); if (i % 5 === 0) { g.fillStyle = '#fff'; g.fillRect(x - 2.2, y + j - 3.6, 4.4, 2.4); g.fillStyle = '#2f7d4a'; g.fillRect(x - 1.5, y + j - 2.8, 3, 0.8); } }
      g.restore();
    }
  },
  zones(g, G, z, V) { /* Übersicht, solange das Grün-Werkzeug offen ist */
    ZONE.forEach((t, k) => { if (t < 0) return; const x = k % W, y = (k / W) | 0; if (x * CELL < V[0] - 20 || x * CELL > V[2] + 20 || y * CELL < V[1] - 20 || y * CELL > V[3] + 20) return; const v = G.sealAt(x, y); if (G.water.has(k) && !v) return; g.fillStyle = v > 0 ? 'rgba(193,38,28,.2)' : G.b.has(k) ? 'rgba(0,0,0,0)' : v < 0 ? 'rgba(47,125,74,.4)' : 'rgba(47,125,74,.17)'; g.fillRect((x - 0.5) * CELL, (y - 0.5) * CELL, CELL, CELL); });
    g.strokeStyle = '#2f7d4a'; g.lineWidth = 2 / z; g.setLineDash([8 / z, 6 / z]); g.beginPath();
    ZONE.forEach((t, k) => { const x = k % W, y = (k / W) | 0; if (x < W - 1 && ZONE[k + 1] !== t) { g.moveTo((x + 0.5) * CELL, (y - 0.5) * CELL); g.lineTo((x + 0.5) * CELL, (y + 0.5) * CELL); } if (y < H - 1 && ZONE[k + W] !== t) { g.moveTo((x - 0.5) * CELL, (y + 0.5) * CELL); g.lineTo((x + 0.5) * CELL, (y + 0.5) * CELL); } }); g.stroke(); g.setLineDash([]);
  },
};
const api = { draw, COST, WALK, WARN, RIOT, ZONE, color: v => v < RIOT ? '#c1261c' : v < WARN ? '#b8730c' : '#2f7d4a' };
if (typeof module !== 'undefined') module.exports = api; else root.GRUEN = api;
})(this);
