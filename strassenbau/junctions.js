/* Knotenpunkte: Geometrie und Katalog.
 *
 * Jeder Typ beschreibt seine Fahrwege als Knotenliste [u, v, Richtung°, Höhe, Rang, Signalgruppe].
 * u zeigt in Fahrtrichtung der Zufahrt, v nach rechts. Aus den Fahrwegen entstehen Asphalt,
 * Brücken, Konfliktpunkte und Haltelinien. Die Kapazität ergibt sich also aus der Bauform.
 *
 * Arme: 0 = Osten, 1 = Süden, 2 = Westen, 3 = Norden (y zeigt nach unten).
 */
(function (root) {
'use strict';
const CELL = 40, LW = 4.6;
const CLS = {
  1: { name: 'Straße', n: 1, med: 0, v: 22, cost: 10, bri: 30, tun: 50 },
  2: { name: 'Hauptstraße', n: 2, med: 0.6, v: 29, cost: 25, bri: 60, tun: 95 },
  3: { name: 'Autobahn', n: 2, med: 1.6, v: 50, cost: 60, bri: 130, tun: 190 },
  4: { name: 'Autobahn 6-streifig', n: 3, med: 1.6, v: 50, cost: 95, bri: 190, tun: 280 },
};
const off = (c, l) => CLS[c].med + LW * (CLS[c].n - 1 - l + 0.5);
const half = c => CLS[c].med + LW * CLS[c].n + 0.6;
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
const turnOf = (a, b) => ((b - a + 4) % 4 === 2 ? 'S' : (b - a + 4) % 4 === 3 ? 'R' : 'L');
const armOf = (a, t) => (a + (t === 'S' ? 2 : t === 'R' ? 3 : 1)) % 4;

/* ---------- Pfade ---------- */
function sample(knots, step = 2) {
  const P = [];
  for (let i = 0; i + 1 < knots.length; i++) {
    const a = knots[i], b = knots[i + 1];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d < 0.05) continue;
    const ha = a[2] * Math.PI / 180, hb = b[2] * Math.PI / 180;
    let dh = Math.abs(ha - hb) % (2 * Math.PI); if (dh > Math.PI) dh = 2 * Math.PI - dh;
    const k = d * (dh > 2.4 ? 0.62 : 0.34 + 0.05 * Math.min(1, dh / 1.57));
    const x1 = a[0] + Math.cos(ha) * k, y1 = a[1] + Math.sin(ha) * k;
    const x2 = b[0] - Math.cos(hb) * k, y2 = b[1] - Math.sin(hb) * k;
    const n = Math.max(2, Math.ceil(d * (1 + dh * 0.12) / step));
    for (let j = P.length ? 1 : 0; j <= n; j++) {
      const t = j / n, q = 1 - t, e = t * t * (3 - 2 * t);
      P.push({
        x: q * q * q * a[0] + 3 * q * q * t * x1 + 3 * q * t * t * x2 + t * t * t * b[0],
        y: q * q * q * a[1] + 3 * q * q * t * y1 + 3 * q * t * t * y2 + t * t * t * b[1],
        z: a[3] + (b[3] - a[3]) * e, r: a[4], k: i,
      });
    }
  }
  return P;
}
function finish(P, vmax) {
  let s = 0;
  P.forEach((p, i) => { if (i) s += Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y); p.s = s; });
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
    P[i].h = Math.atan2(b.y - a.y, b.x - a.x);
  }
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 3)], b = P[Math.min(P.length - 1, i + 3)];
    let dh = Math.abs(b.h - a.h); if (dh > Math.PI) dh = 2 * Math.PI - dh;
    const rad = (b.s - a.s) / Math.max(dh, 0.001);
    P[i].v = Math.min(vmax, Math.max(8, Math.sqrt(16 * rad)));
  }
  for (let i = P.length - 2; i >= 0; i--) P[i].v = Math.min(P[i].v, Math.sqrt(P[i + 1].v ** 2 + 2 * 16 * (P[i + 1].s - P[i].s)));
  return s;
}

/* ---------- Bauhelfer ---------- */
class Ctx {
  constructor(arms, H, opt) {
    this.arms = arms; this.H = H; this.opt = opt || {}; this.mv = []; this.islands = []; this.phases = null; this.stop = false;
  }
  has(a) { return !!this.arms[a]; }
  I(a, l = 0) { return off(this.arms[a], Math.min(l, this.n(a) - 1)); }
  O(b, l = 0) { return off(this.arms[b], Math.min(l, this.n(b) - 1)); }
  n(a) { return CLS[this.arms[a]].n; }
  top(a) { return this.n(a) - 1; }
  w(a) { return Math.max(this.arms[a] ? half(this.arms[a]) : 0, this.arms[(a + 2) % 4] ? half(this.arms[(a + 2) % 4]) : 0); }
  add(a, b, li, lo, knots, tag) {
    if (!this.has(a) || !this.has(b)) return;
    this.mv.push({ a, b, li, lo, k: knots.map(k => [k[0], k[1], k[2] || 0, k[3] || 0, k[4] === undefined ? 1 : k[4], k[5]]), tag });
  }
  /* Punkt auf der Ausfahrt für Abbiegerichtung t */
  E(t, d, o, z = 0, r = 1) { return t === 'R' ? [-o, d, 90, z, r] : t === 'S' ? [d, o, 0, z, r] : [o, -d, -90, z, r]; }
  each(f) { for (let a = 0; a < 4; a++) if (this.has(a)) for (const t of ['S', 'R', 'L']) { const b = armOf(a, t); if (this.has(b)) f(a, b, t); } }
  straight(a, z = 0, r = 4, B = 20, ramp = 26, g) {
    const b = (a + 2) % 4; if (!this.has(a) || !this.has(b)) return;
    const H = this.H, m = Math.max(this.n(a), this.n(b));
    for (let l = 0; l < m; l++) {
      if (l >= this.n(a)) continue;
      const i = this.I(a, l), o = this.O(b, l), q = Math.min(H, B + ramp), k = [[-H, i, 0, 0, r]];
      if (z && q > B) { if (q < H) k.push([-q, i, 0, 0, r]); k.push([-B, i, 0, z, r], [B, o, 0, z, r]); if (q < H) k.push([q, o, 0, 0, r]); }
      else if (z) { k[0][3] = z; }
      if (g) k.splice(1, 0, [-Math.min(H - 0.5, B), i, 0, 0, r, g]);
      k.push([H, o, 0, z && q <= B ? z : 0, r]);
      this.add(a, b, l, Math.min(l, this.n(b) - 1), k);
    }
  }
}
function mirrored(ctx, gen, byX) {
  /* byX: links/rechts spiegeln (für Dreiecke mit Stamm im Süden), sonst oben/unten */
  const M = byX ? [2, 1, 0, 3] : [0, 3, 2, 1];
  const c = new Ctx(M.map(i => ctx.arms[i]), ctx.H, ctx.opt);
  gen(c);
  for (const m of c.mv) {
    /* spiegeln und Fahrtrichtung umkehren: ergibt wieder Rechtsverkehr */
    const abs = (m.abs ? m.k : m.k.map(k => toAbs(m.a, k))).slice().reverse();
    const n = abs.map((k, i) => { const src = abs[Math.min(i + 1, abs.length - 1)]; return byX ? [-k[0], k[1], -k[2], k[3], src[4], k[5]] : [k[0], -k[1], 180 - k[2], k[3], src[4], k[5]]; });
    ctx.mv.push({ a: M[m.b], b: M[m.a], li: m.lo, lo: m.li, k: n, abs: true, tag: m.tag });
  }
  c.islands.forEach(i => ctx.islands.push(byX ? { ...i, x: -i.x } : { ...i, y: -i.y }));
  if (c.phases) ctx.phases = c.phases;
}
function toAbs(a, k) {
  const fx = -DX[a], fy = -DY[a], rx = -fy, ry = fx;
  return [fx * k[0] + rx * k[1], fy * k[0] + ry * k[1], k[2] + Math.atan2(fy, fx) * 180 / Math.PI, k[3], k[4], k[5]];
}

/* ---------- Plangleich ---------- */
function crossing(c, o) {
  const H = c.H;
  c.each((a, b, t) => {
    const g = o.group ? o.group(a, t) : undefined, r = o.rank ? o.rank(a, b, t) : 1;
    const wx = c.w((a + 1) % 4) + 2.5;
    const sl = Math.min(H - 0.4, wx + 1.5), sh = o.pocket ? LW : 0;
    const app = (i, sft) => {
      const k = [[-H, i, 0, 0, r]];
      if (o.pocket) k.push([-H + 16, i + sft, 0, 0, r]);
      if (g || o.pocket) k.push([-sl, i + sft, 0, 0, r, g]);
      return k;
    };
    if (t === 'S') {
      for (let l = 0; l < c.n(a); l++) {
        const k = app(c.I(a, l), sh);
        if (o.pocket) k.push([wx, c.I(a, l) + sh * 0.7, 0, 0, r]);
        k.push([H, c.O(b, l), 0, 0, r]);
        c.add(a, b, l, Math.min(l, c.n(b) - 1), k);
      }
    } else if (t === 'R') {
      const i = c.I(a) + sh, ou = c.O(b);
      if (o.slip) {
        const e = Math.min(H - 6, Math.max(i, ou) + 27);
        c.add(a, b, 0, 0, [[-H, c.I(a), 0, 0, 0.5], [-e, c.I(a) + (o.pocket ? sh : 1), 4, 0, 0.5], [-ou - 1, e, 86, 0, 0.5], [-ou, H, 90, 0, 0.5]]);
        return;
      }
      const rr = Math.min(H - Math.max(i, ou), 9), k = app(c.I(a), sh);
      if (o.arrow && g) k[k.length - 1][5] = g + '>';
      k.push([-ou - rr, i, 0, 0, r], [-ou, i + rr, 90, 0, r]);
      k.push([-ou, H, 90, 0, r]);
      c.add(a, b, 0, 0, k);
    } else {
      const l = c.top(a), i = c.I(a, l), lo = c.top(b), ou = c.O(b, lo);
      const wy = Math.min(H, c.w(a) + 3), wu = Math.min(H, wx);
      const k = app(i, 0); k.push([-wu + 1, i, 0, 0, r - 0.2]);
      if (wu < 11) k.push([-1.9, -1.9, -45, 0, r]); /* knapp vor der Mitte: Linksabbieger aus Gegenrichtungen fahren voreinander vorbei */
      k.push([ou, -wy, -90, 0, r], [ou, -H, -90, 0, r]);
      c.add(a, b, l, lo, k);
    }
  });
}
const axis = a => a % 2;
function twoPhase(c) { c.phases = [['0'], ['1']]; }
const sigRank = (a, b, t) => t === 'S' ? 3 : t === 'R' ? 2.5 : 2;

/* ---------- Kreisverkehr ---------- */
function arc(cx, cy, rho, from, to, z, r) { /* gegen den Uhrzeigersinn, Winkel fallend */
  const n = Math.max(1, Math.ceil((from - to) / 45)), K = [];
  for (let i = 0; i <= n; i++) { const al = from + (to - from) * i / n, q = al * Math.PI / 180; K.push([cx + rho * Math.cos(q), cy + rho * Math.sin(q), al - 90, z, r]); }
  return K;
}
function ring(c, o) {
  const H = c.H, z = o.z || 0;
  c.each((a, b, t) => {
    if (o.skip && o.skip(a, t)) return;
    const lanes = o.two ? c.n(a) : c.n(a);
    for (let l = 0; l < lanes; l++) {
      if (o.ramps && l > 0) continue;
      if (lanes > 1 && !o.ramps) {
        if (t === 'R' && l !== 0) continue;
        if (t === 'L' && l !== c.top(a)) continue;
        if (o.turbo && t === 'S' && axis(a) === 1 && l === 0) continue;
      }
      const lo = Math.min(l, c.n(b) - 1), i = c.I(a, l), ou = c.O(b, lo);
      if (o.bypass && t === 'R') {
        const m = (o.rho + 20) * 0.707;
        c.add(a, b, 0, lo, [[-H, i, 0, 0, 0.5], [-m, m, 45, 0, 0.5], [-ou, H, 90, 0, 0.5]]); continue;
      }
      const inner = o.two && l > 0 ? LW : 0, rho = o.rho - inner;
      const deg = x => x * 180 / Math.PI, clampA = x => Math.max(16, Math.min(50, x));
      const de = clampA(deg(Math.asin(Math.min(0.75, (i + 5 + rho * 0.12) / rho)))), dx = clampA(deg(Math.asin(Math.min(0.75, (ou + 5 + rho * 0.12) / rho))));
      const span = t === 'R' ? 90 : t === 'S' ? 180 : 270;
      const d1 = Math.min(H - 0.3, o.rho + (o.ramps ? 26 : 7)), k = [[-H, i, 0, 0, 1]];
      if (d1 < H - 1) k.push([-d1, i + (o.ramps ? 6 : 0), o.ramps ? 10 : 0, o.ramps && axis(a) === 0 ? z * 0.55 : z, 1, o.group ? o.group(a) : undefined]);
      let A = arc(0, 0, rho, 180 - de, 180 - span + dx, z, 5);
      if (180 - de < 180 - span + dx + 4) A = arc(0, 0, rho, 180 - span / 2, 180 - span / 2, z, 5).slice(0, 1);
      k.push(...A);
      if (d1 < H - 1) k.push(c.E(t, d1, ou + (o.ramps ? 6 : 0), o.ramps && axis(b) === 0 ? z * 0.55 : z, 5));
      k.push(c.E(t, H, ou, 0, 5));
      if (z && !(o.ramps)) { k[0][3] = 0; }
      c.add(a, b, l, lo, k);
    }
  });
  c.islands.push({ x: 0, y: 0, r: o.rho - LW * (o.two ? 1.5 : 0.5) - 1.2, z, mini: o.mini, over: o.ramps });
}

/* ---------- Planfrei: Bausteine ---------- */
const Z = a => axis(a);              /* Achse 0 unten, Achse 1 oben */
const outerRight = (c, a, m = 0.54, z = 0) => {
  const b = armOf(a, 'R'); if (!c.has(a) || !c.has(b)) return;
  c.add(a, b, 0, 0, [[-c.H, c.I(a), 0, 0, 1], [-c.H * m, c.H * m, 45, z, 1], [-c.O(b), c.H, 90, 0, 1]]);
};
const loop = (c, a, r) => {
  const b = armOf(a, 'L'); if (!c.has(a) || !c.has(b)) return;
  const i = c.I(a), o = c.O(b), za = Z(a), zb = Z(b);
  c.add(a, b, 0, 0, [[-c.H, i, 0, 0, 2], [-46, i, 0, 0, 2], [-20, i, 0, za, 2], [o + r - 3, i, 0, za, 2], [o + 2 * r, i + r, 90, 0.5, 1], [o + r, i + 2 * r, 180, 0.5, 1], [o, i + r - 3, 270, zb, 1], [o, -20, 270, zb, 1], [o, -46, 270, 0, 1], [o, -c.H, 270, 0, 1]]);
};
const windLeft = (c, a) => {
  const b = armOf(a, 'L'); if (!c.has(a) || !c.has(b)) return;
  const i = c.I(a), o = c.O(b), za = Z(a), H = c.H, p = i + 9;
  c.add(a, b, 0, 0, [[-H, i, 0, 0, 1], [-H + 24, p, 4, za * 0.5, 1], [-60, p, 0, za, 1], [15, p, -1, za, 1], [35, p - 1.5, -20, 1 - za, 1], [57, -12, -92, 1 - za, 1], [38, -48, -122, 1 - za, 1], [o + 2, -H + 22, -96, 0, 1], [o, -H, -90, 0, 1]]);
};
const turbLeft = (c, a) => {
  const b = armOf(a, 'L'); if (!c.has(a) || !c.has(b)) return;
  const i = c.I(a), o = c.O(b), H = c.H, za = Z(a);
  c.add(a, b, 0, 0, [[-H, i, 0, 0, 1], [-H + 16, i + 3, 14, 0, 1], [-62, 66, 42, za, 1], [0, 90, -12, za, 1], [54, 52, -62, 0.5, 1], [64, 0, -108, 1 - za, 1], [o + 8, -46, -112, 1 - za, 1], [o, -62, -90, za === 0 ? 1 : 0, 1], [o, -H, -90, 0, 1]]);
};
const maltLeft = (c, a, z) => {
  const b = armOf(a, 'L'); if (!c.has(a) || !c.has(b)) return;
  const i = c.I(a), o = c.O(b), H = c.H;
  c.add(a, b, 0, 0, [[-H, i, 0, 0, 1], [-H + 20, i + 7, 2, 0.45, 1], [-46, i + 3, -10, z, 1], [-9, -9, -45, z, 1], [o + 3, -46, -80, z, 1], [o + 7, -H + 20, -92, 0.45, 1], [o, -H, -90, 0, 1]]);
};

/* ---------- Anschlussstellen: Bausteine (Achse 0 = Hauptrichtung) ---------- */
function minorStraight(c, k, o = {}) {
  for (const a of [1, 3]) {
    const b = (a + 2) % 4; if (!c.has(a) || !c.has(b)) continue;
    for (let l = 0; l < c.n(a); l++) {
      const i = c.I(a, l), ou = c.O(b, l), H = c.H, K = [[-H, i, 0, 0, 4]];
      if (o.rho) {
        K.push([-k - o.rho - 9, i, 0, 1, 1], ...arc(-k, 0, o.rho, 128, 52, 1, 5), [-k + o.rho + 9, i, 0, 1, 1], [k - o.rho - 9, i, 0, 1, 1], ...arc(k, 0, o.rho, 128, 52, 1, 5), [k + o.rho + 9, ou, 0, 1, 5]);
      } else {
        K.push([-k - 15, i, 0, 1, 4, o.g], [k + 15, ou, 0, 1, 4]);
      }
      K.push([H, ou, 0, 0, 4]);
      c.add(a, b, l, Math.min(l, c.n(b) - 1), K);
    }
  }
}
function diamond(c, o) {
  const H = c.H, k = o.k, rho = o.rho;
  for (const a of [0, 2]) {
    if (o.only && !o.only(a)) continue;
    for (const t of ['R', 'L']) {
      const b = armOf(a, t); if (!c.has(a) || !c.has(b)) continue;
      const i = c.I(a), lo = t === 'L' ? c.top(b) : 0, ou = c.O(b, lo);
      const K = [[-H, i, 0, 0, 1], [-H + 20, i + 4, 12, 0, 1]];
      if (rho) {
        K.push([-rho - 8, k - 2, 14, 1, 1]);
        if (t === 'R') K.push(...arc(0, k, rho, 145, 125, 1, 5), [-ou, k + rho + 8, 90, 1, 5], [-ou, H, 90, 0, 5]);
        else K.push(...arc(0, k, rho, 145, -38, 1, 5), [ou, k - rho - 9, -90, 1, 1], [ou, -k + rho + 9, -90, 1, 1], ...arc(0, -k, rho, 38, -38, 1, 5), [ou, -k - rho - 9, -90, 1, 5], [ou, -H, -90, 0, 5]);
      } else {
        K.push([-c.w(1) - 7, k, 8, 1, 1, o.gx]);
        if (t === 'R') K.push([-ou, k + 13, 90, 1, 1], [-ou, H, 90, 0, 1]);
        else K.push([ou, k - 13, -90, 1, 1], [ou, -k - 15, -90, 1, 4], [ou, -H, -90, 0, 4]);
      }
      c.add(a, b, 0, lo, K);
    }
  }
  for (const a of [1, 3]) for (const t of ['R', 'L']) {
    const b = armOf(a, t); if (!c.has(a) || !c.has(b)) continue;
    if (o.only && !o.only(b)) continue;
    const l = t === 'L' ? c.top(a) : 0, i = c.I(a, l), ou = c.O(b), K = [[-H, i, 0, 0, 4]];
    if (rho) {
      K.push([-k - rho - 9, i, 0, 1, 1]);
      if (t === 'R') K.push(...arc(-k, 0, rho, 130, 112, 1, 5), [-k + 3, rho + 11, 76, 1, 5], [-ou - 4, H - 20, 78, 0, 1], [-ou, H, 90, 0, 1]);
      else K.push(...arc(-k, 0, rho, 128, 52, 1, 5), [-k + rho + 9, i, 0, 1, 1], [k - rho - 9, i, 0, 1, 1], ...arc(k, 0, rho, 128, -62, 1, 5), [k - 3, -rho - 11, -104, 1, 5], [ou + 4, -H + 20, -102, 0, 1], [ou, -H, -90, 0, 1]);
    } else {
      const w = c.w(1) + 7;
      if (t === 'R') K.push([-k - 13, i, 0, 1, 3, o.g], [-k, w, 80, 1, 3], [-ou - 4, H - 20, 78, 0, 1], [-ou, H, 90, 0, 1]);
      else K.push([-k - 15, i, 0, 1, 4, o.g], [k - 13, i, 0, 1, 3], [k, -w, -98, 1, 3], [ou + 4, -H + 20, -102, 0, 1], [ou, -H, -90, 0, 1]);
    }
    c.add(a, b, l, 0, K);
  }
}
/* halbes Kleeblatt, ein Quadrant (rechts vorn aus Sicht von Arm a) */
function parcloQuad(c, a) {
  const H = c.H, r = 15, S = armOf(a, 'R'), N = armOf(a, 'L'), Eo = armOf(a, 'S'), w = c.w(S);
  if (!c.has(S) && !c.has(N)) return;
  const i = c.has(a) ? c.I(a) : 8, k = i + 2 * r + 2, cx = w + 8 + r;
  for (const t of ['R', 'L']) {
    const b = armOf(a, t); if (!c.has(a) || !c.has(b)) continue;
    const lo = t === 'R' ? c.top(b) : 0, o = c.O(b, lo), K = [[-H, i, 0, 0, 1], [cx - 4, i, 0, 0, 1], [cx + r, i + r, 90, 0.3, 1], [cx, k, 180, 1, 1], [w + 5, k, 180, 1, 1]];
    if (t === 'L') K.push([o, k - 11, 270, 1, 1], [o, -k - 15, 270, 1, 4], [o, -H, 270, 0, 4]);
    else K.push([-o, k + 13, 90, 1, 1], [-o, H, 90, 0, 1]);
    if (t === 'R') { K[K.length - 1][2] = K[K.length - 2][2] = 90; }
    c.add(a, b, 0, lo, K);
  }
  if (c.has(Eo) && c.has(S)) {
    const l = 0, q = c.I(S, l), o = c.O(Eo);
    c.add(S, Eo, l, 0, [[-H, q, 0, 0, 4], [-k - 18, q, 0, 1, 4], [-k - 5.4, q + 11, 88, 1, 3], [-k + 6, cx + 14, 62, 0.4, 1], [-o - 3, H - 18, 74, 0, 1], [-o, H, 90, 0, 1]]);
  }
  if (c.has(Eo) && c.has(N)) {
    const l = c.top(N), q = c.I(N, l), o = c.O(Eo);
    c.add(N, Eo, l, 0, [[-H, q, 0, 0, 4], [-k - 15, q, 0, 1, 4], [k - 9, q, 0, 1, 3], [k + 5.4, -w - 5, -88, 1, 3], [k - 6, -cx - 14, -118, 0.4, 1], [o + 3, -H + 18, -106, 0, 1], [o, -H, -90, 0, 1]]);
  }
}
/* Verbindungsrampe in einem Quadranten, Zweirichtungsverkehr */
function quadrant(c) {
  const T = 36, q = 2.3, H = c.H, f = 2;
  const inn = {
    2: () => { const i = c.I(2); return [[-H, i, 0, 0, 4], [T - q - 9, i, 0, 0, 3], [T - q, i + 8, 90, 0, 3]]; },
    0: () => { const l = c.top(0), i = c.I(0, l); return [[H, -i, 180, 0, 4], [T + 10, -i, 180, 0, 3], [T - q, c.w(0) + 4, 90, 0, 3]]; },
    3: () => { const l = c.top(3), i = c.I(3, l); return [[-i, -H, 90, 0, 4], [-i, -18, 90, 1, 4], [-i, 14, 90, 1, 4], [-i, T - 9, 90, 0.3, 3], [c.w(1) + 4, T + q, 0, 0, 3]]; },
    1: () => { const i = c.I(1); return [[i, H, -90, 0, 4], [i, T + q + 9, -90, 0, 3], [i + 8, T + q, 0, 0, 3]]; },
  };
  const out = {
    3: () => { const o = c.O(3); return [[o + 8, T - q, 180, 0, 0.8], [o, T - q - 8, 270, 0.4, 1], [o, 14, 270, 1, 4], [o, -18, 270, 1, 4], [o, -H, 270, 0, 4]]; },
    1: () => { const o = c.O(1, c.top(1)); return [[c.w(1) + 4, T - q, 180, 0, 0.7], [-o, T + 11, 90, 0, 1], [-o, H, 90, 0, 1]]; },
    0: () => { const o = c.O(0); return [[T + q, o + 8, -90, 0, 0.8], [T + q + 8, o, 0, 0, 1], [H, o, 0, 0, 1]]; },
    2: () => { const o = c.O(2, c.top(2)); return [[T + q, c.w(0) + 4, -90, 0, 0.7], [T - 10, -o, -180, 0, 1], [-H, -o, -180, 0, 4]]; },
  };
  const top = { 1: 1, 2: 1 };
  for (const a of [0, 2]) for (const b of [1, 3]) {
    if (!c.has(a) || !c.has(b)) continue;
    c.mv.push({ a, b, li: a === 0 ? c.top(0) : 0, lo: b === 1 ? c.top(1) : 0, k: [...inn[a](), ...out[b]()], abs: true });
    c.mv.push({ a: b, b: a, li: b === 3 ? c.top(3) : 0, lo: a === 2 ? c.top(2) : 0, k: [...inn[b](), ...out[a]()], abs: true });
  }
  for (const a of [0, 2]) c.straight(a, 0, 4);
  for (const a of [1, 3]) c.straight(a, 1, 4, 14, 16);
}

/* ---------- Dreiarmig (Stamm = Süden) ---------- */
const ABS = 2; /* im System von Arm 2 (West) sind lokale und absolute Koordinaten gleich */
const addAbs = (c, a, b, k, li = 0, lo = 0) => { if (c.has(a) && c.has(b)) c.mv.push({ a, b, li, lo, k: k.map(q => [q[0], q[1], q[2], q[3] || 0, q[4] === undefined ? 1 : q[4]]), abs: true }); };
const triBase = c => { c.straight(0, 0, 4); c.straight(2, 0, 4); outerRight(c, 2); outerRight(c, 1); };

/* ---------- Katalog ---------- */
const T = {};
const def = (id, o) => { T[id] = Object.assign({ id, R: 0, arms: 'flex', lvl: 0, cost: 0, group: 'grade' }, o); };
const mainRank = main => (a, b, t) => main(a) ? (t === 'S' ? 4 : t === 'R' ? 3.8 : 3.2) : 1;

def('rvl', { name: 'Rechts vor links', cost: 0, sign: '102', text: 'Keine Schilder, keine Kosten. Reicht im Wohngebiet, bricht bei viel Verkehr zusammen.', gen: c => crossing(c, {}) });
def('vorfahrt', { name: 'Vorfahrtstraße', cost: 8, rot: 2, sign: '306', text: 'Eine Achse fährt durch, die andere wartet. Drehen wechselt die Achse.', gen: c => crossing(c, { rank: mainRank(a => axis(a) === 0) }) });
def('stopp', { name: 'Vorfahrt mit Stoppschild', cost: 8, rot: 2, sign: '206', text: 'Wie die Vorfahrtstraße, aber die Nebenstraße muss immer anhalten.', gen: c => { c.stop = true; crossing(c, { rank: mainRank(a => axis(a) === 0) }); } });
def('abknick', { name: 'Abknickende Vorfahrt', cost: 10, rot: 4, sign: '306', text: 'Die Hauptstraße biegt ab. Der Klassiker jeder Fahrprüfung.', gen: c => crossing(c, { rank: (a, b) => { const m = x => x === 1 || x === 2; return m(a) && m(b) ? 4 : m(a) ? 3 : 1; } }) });
def('ampel', { name: 'Ampelkreuzung', cost: 45, lvl: 0, sign: '131', text: 'Zwei Phasen. Linksabbieger müssen den Gegenverkehr durchlassen.', gen: c => { twoPhase(c); crossing(c, { group: a => '' + axis(a), rank: sigRank }); } });
def('pfeil', { name: 'Ampel mit Grünpfeil', cost: 50, lvl: 1, sign: '720', text: 'Rechtsabbiegen bei Rot erlaubt, nach dem Anhalten.', gen: c => { twoPhase(c); crossing(c, { arrow: true, group: a => '' + axis(a), rank: sigRank }); } });
def('mini', { name: 'Minikreisverkehr', cost: 30, lvl: 0, H: 17.5, sign: '215', text: 'Die Insel ist überfahrbar und passt auf eine normale Kreuzung.', gen: c => ring(c, { rho: 9, mini: true }) });
def('versatz', { name: 'Versetzte Kreuzung', R: 1, cost: 40, lvl: 1, mir: true, rot: 2, sign: '306', text: 'Zwei Einmündungen statt einer Kreuzung. Die Nebenstraße knickt über die Hauptstraße.', gen: c => {
  const H = c.H, D = 17;
  c.each((a, b, t) => {
    const main = axis(a) === 0;
    if (main) {
      if (t === 'S') { for (let l = 0; l < c.n(a); l++) c.add(a, b, l, Math.min(l, c.n(b) - 1), [[-H, c.I(a, l), 0, 0, 4], [H, c.O(b, l), 0, 0, 4]]); return; }
      const l = t === 'L' ? c.top(a) : 0, i = c.I(a, l), o = c.O(b, l);
      if (t === 'R') c.add(a, b, l, 0, [[-H, i, 0, 0, 3.8], [D - c.O(b) - 8, i, 0, 0, 3.8], [D - c.O(b), i + 8, 90, 0, 3.8], [-c.O(b), H, 90, 0, 3.8]]);
      else { const lo = c.top(b), oo = c.O(b, lo); c.add(a, b, l, lo, [[-H, i, 0, 0, 3.2], [-D - 9, i, 0, 0, 3.2], [-D + oo, -c.w(a) - 3, -90, 0, 3.2], [oo, -H, -90, 0, 3.2]]); }
    } else {
      const i = c.I(a), mo = c.O((a + 1) % 4 in c.arms && c.has((a + 1) % 4) ? (a + 1) % 4 : (a + 3) % 4), w = c.w((a + 1) % 4);
      if (t === 'S') c.add(a, b, 0, 0, [[-H, i, 0, 0, 1], [-w - 4, D + i, 0, 0, 1], [mo, D - 8, -90, 0, 1], [mo, -D + c.O(b) + 8, -90, 0, 1], [mo + 8, -D + c.O(b), 0, 0, 1], [H, c.O(b), 0, 0, 1]]);
      else if (t === 'R') c.add(a, b, 0, 0, [[-H, i, 0, 0, 1], [-c.O(b) - 9, D + i, 0, 0, 1], [-c.O(b), D + i + 9, 90, 0, 1], [-c.O(b), H, 90, 0, 1]]);
      else c.add(a, b, 0, 0, [[-H, i, 0, 0, 1], [-w - 4, D + i, 0, 0, 1], [c.O(b), D - 8, -90, 0, 1], [c.O(b), -H, -90, 0, 1]]);
    }
  });
} });
def('inseln', { name: 'Kreuzung mit Dreiecksinseln', R: 1, cost: 90, lvl: 1, sign: '131', text: 'Ampel, aber Rechtsabbieger fahren frei an der Insel vorbei.', gen: c => { twoPhase(c); crossing(c, { slip: true, group: a => '' + axis(a), rank: sigRank }); } });
def('ampelspur', { name: 'Ampel mit Abbiegespuren', R: 1, cost: 130, lvl: 2, sign: '131', text: 'Eigene Spuren und eigene Grünphase für Linksabbieger.', gen: c => { c.phases = [['s0'], ['l0'], ['s1'], ['l1']]; crossing(c, { pocket: true, slip: true, group: (a, t) => (t === 'L' ? 'l' : 's') + axis(a), rank: sigRank }); } });
def('indirekt', { name: 'Indirektes Linksabbiegen', R: 1, cost: 110, lvl: 2, sign: '131', text: 'Geradeaus fahren, wenden, rechts abbiegen. Die Kreuzung braucht dadurch nur zwei Phasen.', gen: c => {
  twoPhase(c); crossing(c, { group: a => '' + axis(a), rank: sigRank });
  c.mv = c.mv.filter(m => turnOf(m.a, m.b) !== 'L');
  c.each((a, b, t) => {
    if (t !== 'L') return;
    const f = (a + 2) % 4, l = c.top(a), i = c.I(a, l), o = c.O(b), back = c.has(f) ? c.I(f) : i, w = c.w(b), g = '' + axis(a);
    c.add(a, b, l, 0, [[-c.H, i, 0, 0, 2], [-w - 4, i, 0, 0, 2, g], [w + 4, i, 0, 0, 2], [40, i + 2, 14, 0, 2], [51, -1, -90, 0, 1], [40, -back - 2, -194, 0, 1], [o + 11, -back, -180, 0, 1], [o, -back - 9, -90, 0, 1], [o, -c.H, -90, 0, 1]]);
  });
} });
def('kreisel', { name: 'Kleiner Kreisverkehr', R: 1, cost: 85, lvl: 1, sign: '215', text: 'Der deutsche Standardkreisel. Flüssig, solange nicht alles aus einer Richtung kommt.', gen: c => ring(c, { rho: 20 }) });
def('bypass', { name: 'Kreisverkehr mit Bypass', R: 1, cost: 125, lvl: 2, sign: '215', text: 'Rechtsabbieger fahren außen am Kreisel vorbei.', gen: c => ring(c, { rho: 19, bypass: true }) });
def('kreisel2', { name: 'Zweistreifiger Kreisverkehr', R: 1, cost: 170, lvl: 3, sign: '215', text: 'Zwei Spuren im Kreis. Lohnt sich mit Hauptstraßen.', gen: c => ring(c, { rho: 31, two: true }) });
def('turbo', { name: 'Turbokreisverkehr', R: 1, cost: 220, lvl: 3, rot: 2, sign: '215', text: 'Vor der Einfahrt einordnen, im Kreis nicht mehr wechseln. Die Spuren führen dich hinaus.', gen: c => ring(c, { rho: 31, two: true, turbo: true }) });
def('ampelkreisel', { name: 'Großer Ampelkreisel', R: 2, cost: 320, lvl: 3, sign: '215', text: 'Verteilerkreis mit Ampeln an den Zufahrten, wie man ihn aus alten Großstädten kennt.', gen: c => { twoPhase(c); ring(c, { rho: 56, two: true, group: a => '' + axis(a) }); } });

def('bruecke', { name: 'Überführung', H: 19, cost: 40, lvl: 0, rot: 2, group: 'half', sign: 'B', text: 'Zwei Straßen kreuzen sich ohne Verbindung. Entsteht automatisch, wenn du über eine Autobahn baust.', gen: c => { for (let a = 0; a < 4; a++) c.straight(a, axis(a), 4, 13, 6); } });
def('quadrant', { name: 'Brücke mit Verbindungsrampe', R: 1, arms: 4, cost: 190, lvl: 2, rot: 4, group: 'half', sign: 'B', text: 'Teilplangleich: Alle Abbieger nutzen eine einzige Rampe in einer Ecke.', gen: quadrant });
const mains = c => { c.straight(0, 0, 4); c.straight(2, 0, 4); };
const ASS = { R: 2, arms: 4, group: 'exit', sign: '448', main: true, rot: 2 };
def('raute', { ...ASS, name: 'Raute', cost: 420, lvl: 2, text: 'Die einfachste Anschlussstelle. Vier Rampen, zwei Einmündungen mit Vorfahrt.', gen: c => { mains(c); minorStraight(c, 40); diamond(c, { k: 40 }); } });
def('rauteampel', { ...ASS, name: 'Raute mit Ampeln', cost: 500, lvl: 3, text: 'Ampeln verhindern, dass sich der Rückstau bis auf die Autobahn zieht.', gen: c => { c.phases = [['m'], ['x']]; mains(c); minorStraight(c, 40, { g: 'm' }); diamond(c, { k: 40, g: 'm', gx: 'x' }); } });
def('hantel', { ...ASS, name: 'Raute mit zwei Kreiseln', cost: 540, lvl: 3, text: 'Die „Hantel“: An beiden Rampenenden sitzt ein Kreisverkehr.', gen: c => { mains(c); minorStraight(c, 48, { rho: 13 }); diamond(c, { k: 48, rho: 13 }); for (const y of [-48, 48]) c.islands.push({ x: 0, y, r: 9.4, z: 1 }); } });
def('halbas', { ...ASS, name: 'Halbanschlussstelle', cost: 240, lvl: 2, text: 'Ab- und Auffahrt nur in eine Richtung. Billig und für alle anderen ein Umweg.', gen: c => { mains(c); minorStraight(c, 40); diamond(c, { k: 40, only: x => x === 2 }); } });
def('halbklee', { ...ASS, name: 'Halbes Kleeblatt, diagonal', cost: 480, lvl: 2, mir: true, text: 'Rampen nur in zwei gegenüberliegenden Ecken. Regellösung neben der Raute.', gen: c => { mains(c); minorStraight(c, 40); parcloQuad(c, 2); parcloQuad(c, 0); } });
def('halbklee2', { ...ASS, name: 'Halbes Kleeblatt, einseitig', cost: 480, lvl: 2, text: 'Beide Schleifen auf derselben Seite, wenn auf der anderen ein Fluss oder eine Bahnlinie liegt.', gen: c => { mains(c); minorStraight(c, 40); parcloQuad(c, 2); mirrored(c, q => parcloQuad(q, 2)); } });
def('kreiselas', { ...ASS, name: 'Kreisel über der Autobahn', cost: 620, lvl: 3, text: 'Ein großer Verteilerkreis liegt über der durchgehenden Autobahn.', gen: c => { mains(c); ring(c, { rho: 44, z: 1, ramps: true, skip: (a, t) => axis(a) === 0 && t === 'S' }); } });
def('spui', { ...ASS, name: 'Raute mit Zentralknoten', cost: 700, lvl: 4, exot: true, text: 'Alle Linksabbieger treffen sich an einer einzigen Ampel über der Autobahn.', gen: c => {
  c.phases = [['m'], ['l'], ['x']]; mains(c); minorStraight(c, 26, { g: 'm' });
  const H = c.H; diamond(c, { k: 42 }); c.mv = c.mv.filter(m => turnOf(m.a, m.b) !== 'L');
  for (const m of c.mv) if (turnOf(m.a, m.b) === 'R') m.k.forEach(k => { k[4] = Math.min(k[4], 1); });
  for (const a of [0, 2]) { const b = armOf(a, 'L'); if (!c.has(a) || !c.has(b)) continue; const lo = c.top(b), i = c.I(a), o = c.O(b, lo);
    c.add(a, b, 0, lo, [[-H, i, 0, 0, 1], [-H + 20, i + 5, 6, 0.2, 1], [-32, 18, -4, 1, 1, 'x'], [o, -34, -90, 1, 2], [o, -46, -90, 1, 4], [o, -H, -90, 0, 4]]); }
  for (const a of [1, 3]) { const b = armOf(a, 'L'); if (!c.has(a) || !c.has(b)) continue; const l = c.top(a), i = c.I(a, l), o = c.O(b);
    c.add(a, b, l, 0, [[-H, i, 0, 0, 4], [-41, i, 0, 1, 2, 'l'], [18, -32, -90, 1, 2], [o + 5, -H + 20, -96, 0.2, 1], [o, -H, -90, 0, 1]]); }
} });
def('ddi', { ...ASS, name: 'Divergierende Raute', cost: 740, lvl: 4, exot: true, text: 'Auf der Brücke fährst du kurz links! Dadurch biegen alle ohne Gegenverkehr ab.', gen: c => {
  c.phases = [['n'], ['s']]; mains(c); const H = c.H;
  for (const a of [1, 3]) {
    const g = a === 1 ? 'n' : 's', s = (a + 2) % 4, L = armOf(a, 'L'), R = armOf(a, 'R');
    const app = l => { const i = c.I(a, l); return [[-H, i, 0, 0, 4], [-72, i, 0, 0.6, 4, g], [-44, -i, 0, 1, 4]]; };
    if (c.has(s)) for (let l = 0; l < c.n(a); l++) c.add(a, s, l, Math.min(l, c.n(s) - 1), [...app(l), [43, -c.I(a, l), 0, 1, 4, g], [72, c.O(s, l), 0, 0.6, 4], [H, c.O(s, l), 0, 0, 4]]);
    if (c.has(L)) { const l = c.top(a), o = c.O(L); const K = app(0); c.add(a, L, 0, 0, [...K, [18, -c.I(a, 0), 0, 1, 3], [30, -c.I(a, 0) - 12, -92, 1, 3], [o + 4, -H + 20, -104, 0, 1], [o, -H, -90, 0, 1]]); }
    if (c.has(R)) { const o = c.O(R); c.add(a, R, 0, 0, [[-H, c.I(a), 0, 0, 3], [-86, c.I(a) + 1, 6, 0.3, 3], [-52, 36, 60, 0.6, 1], [-o - 4, H - 14, 66, 0, 1], [-o, H, 90, 0, 1]]); }
  }
  for (const a of [0, 2]) {
    const R = armOf(a, 'R'), L = armOf(a, 'L'), i = c.I(a);
    if (c.has(R)) c.add(a, R, 0, 0, [[-H, i, 0, 0, 1], [-H + 14, i + 4, 24, 0, 1], [-36, 52, 30, 0.6, 1], [-c.O(R) - 1, 86, 84, 0.3, 1], [-c.O(R), H, 90, 0, 1]]);
    if (c.has(L)) { const n = armOf(a, 'L'), x = c.O(n, 0); c.add(a, L, 0, 0, [[-H, i, 0, 0, 1], [-H + 14, i + 4, 24, 0, 1], [-x - 14, 34, -8, 1, 1], [-x, 20, -90, 1, 1], [-x, -43, -90, 1, 4, a === 2 ? 'n' : 's'], [x, -72, -90, 0.6, 4], [x, -H, -90, 0, 4]]); }
  }
} });

const TRI = { R: 2, arms: 3, group: 'tri', sign: '330', rot: 4 };
const stemIn = (c, z = 1) => [[c.I(1), c.H, -90, 0, 1], [c.I(1), 48, -90, 0, 1], [c.I(1), 20, -90, z, 1], [c.I(1), -18, -90, z, 1]];
const stemOut = (c, z = 1) => [[-c.O(1), -18, 90, z, 1], [-c.O(1), 20, 90, z, 1], [-c.O(1), 48, 90, 0, 1], [-c.O(1), c.H, 90, 0, 1]];
def('trompete', { ...TRI, name: 'Trompete', cost: 520, lvl: 2, mir: true, text: 'Eine Schleife, eine Brücke. Das sparsamste Autobahndreieck. Spiegeln dreht die Schleife um.', gen: c => {
  triBase(c); const H = c.H, r = 17, i = c.has(0) ? c.I(0) : 8, o = c.O(1), ow = c.has(2) ? c.O(2) : 8, x = -o - r;
  addAbs(c, 0, 1, [[H, -i, 180, 0, 2], [x + 3, -i, 180, 0, 2], [x - r, -i - r, 270, 0.3, 1], [x, -i - 2 * r, 360, 0.7, 1], [-o, -i - r + 1, 450, 1, 1], [-o, 20, 450, 1, 1], [-o, 48, 450, 0, 1], [-o, H, 450, 0, 1]]);
  addAbs(c, 1, 2, [...stemIn(c), [-18, -60, -180, 0.8, 1], [-58, -32, -236, 0.2, 1], [-H + 14, -ow - 2, -190, 0, 1], [-H, -ow, -180, 0, 1]]);
} });
def('birne', { ...TRI, name: 'Birne', cost: 640, lvl: 3, mir: true, text: 'Keine enge Schleife, dafür zwei Brücken. Von oben sieht das Dreieck wie eine Birne aus.', gen: c => {
  triBase(c); const H = c.H, i = c.has(0) ? c.I(0) : 8, ow = c.has(2) ? c.O(2) : 8;
  addAbs(c, 0, 1, [[H, -i, 180, 0, 1], [H - 18, -i - 4, 194, 0, 1], [22, -60, 190, 0.6, 1], [-22, -60, 138, 1, 1], [-32, -40, 78, 1, 1], ...stemOut(c)]);
  addAbs(c, 1, 2, [...stemIn(c), [-8, -36, -160, 0.5, 1], [-34, -35, -186, 0, 1], [-H + 18, -ow - 4, -194, 0, 1], [-H, -ow, -180, 0, 1]]);
} });
def('dreieck', { ...TRI, name: 'Dreieck mit Direktrampen', cost: 900, lvl: 3, text: 'Drei Brücken und nur weite Kurven. Braucht Platz, schluckt aber fast alles.', gen: c => {
  triBase(c); const H = c.H, i = c.has(0) ? c.I(0) : 8, ow = c.has(2) ? c.O(2) : 8;
  addAbs(c, 0, 1, [[H, -i, 180, 0, 1], [H - 22, -i - 6, 182, 0.4, 1], [38, -9, 164, 2, 1], [4, 14, 126, 2, 1], [-c.O(1) - 5, 60, 92, 0.6, 1], [-c.O(1), H, 90, 0, 1]]);
  addAbs(c, 1, 2, [[c.I(1), H, -90, 0, 1], [c.I(1) + 5, 60, -92, 0.3, 1], [-4, 14, -126, 1, 1], [-38, -9, -164, 1, 1], [-H + 22, -ow - 6, -182, 0.4, 1], [-H, -ow, -180, 0, 1]]);
} });
def('gabelung', { ...TRI, name: 'Autobahngabelung', cost: 460, lvl: 3, mir: true, text: 'Eine Autobahn teilt sich in zwei. Zwischen den beiden Ästen gibt es keine Verbindung.', gen: c => {
  mains(c); outerRight(c, 2); const H = c.H, ow = c.has(2) ? c.O(2) : 8;
  addAbs(c, 1, 2, [[c.I(1), H, -90, 0, 1], [c.I(1) + 3, 58, -94, 0.2, 1], [-6, 16, -128, 1, 1], [-38, -9, -162, 1, 1], [-H + 22, -ow - 6, -182, 0.4, 1], [-H, -ow, -180, 0, 1]]);
} });

const KRZ = { R: 2, arms: 4, group: 'cross', sign: '330', main: true, rot: 2 };
const crossMains = (c, B = 24) => { for (let a = 0; a < 4; a++) c.straight(a, Z(a), 4, B, 26); };
def('klee', { ...KRZ, name: 'Kleeblatt', cost: 900, lvl: 3, text: 'Der Klassiker. Links abbiegen heißt: dreimal rechts im Kreis. Nur eine Brücke, aber die Schleifen kommen sich in die Quere.', gen: c => { crossMains(c); for (let a = 0; a < 4; a++) { outerRight(c, a); loop(c, a, 21); } } });
def('kleevert', { ...KRZ, name: 'Kleeblatt mit Verteilerspuren', cost: 1250, lvl: 4, text: 'Das Gedrängel der Schleifen findet auf Nebenspuren statt. Die Hauptfahrbahn bleibt frei.', gen: c => {
  crossMains(c, 30); const H = c.H, r = 17;
  for (let a = 0; a < 4; a++) {
    outerRight(c, a, 0.56); const b = armOf(a, 'L'); if (!c.has(a) || !c.has(b)) continue;
    const p = c.I(a) + 9.5, q = c.O(b) + 9.5, za = Z(a), zb = Z(b);
    c.add(a, b, 0, 0, [[-H, c.I(a), 0, 0, 1], [-H + 26, p, 0, 0, 2], [-54, p, 0, 0, 2], [-29, p, 0, za, 2], [q + r - 3, p, 0, za, 2], [q + 2 * r, p + r, 90, 0.5, 1], [q + r, p + 2 * r, 180, 0.5, 1], [q, p + r - 3, 270, zb, 1], [q, -29, 270, zb, 1], [q, -54, 270, 0, 1], [q, -H + 26, 270, 0, 1], [c.O(b), -H, 270, 0, 1]]);
  }
} });
def('kleeover', { ...KRZ, name: 'Kleeblatt mit Überflieger', cost: 1300, lvl: 4, rot: 4, text: 'Drei Schleifen und eine Direktrampe für den stärksten Linksabbieger. So werden alte Kreuze ausgebaut.', gen: c => { crossMains(c); for (let a = 0; a < 4; a++) { outerRight(c, a); if (a === 2) maltLeft(c, a, 2); else loop(c, a, 21); } } });
def('windmuehle', { ...KRZ, name: 'Windmühle', cost: 1700, lvl: 4, text: 'Halbdirekte Linksrampen wie Windmühlenflügel. Fünf Brücken und keine enge Schleife.', gen: c => { crossMains(c, 62 - 26 + 20); for (let a = 0; a < 4; a++) { outerRight(c, a, 0.6); windLeft(c, a); } } });
def('kreuzkreisel', { ...KRZ, name: 'Kreisverkehrskreuz', cost: 1500, lvl: 4, text: 'Drei Ebenen: Autobahn unten, Autobahn oben, dazwischen ein Kreisel für alle Abbieger. Wenig Platz, wenig Tempo.', gen: c => { for (let a = 0; a < 4; a++) c.straight(a, axis(a) ? 2 : 0, 4, 50, 38); ring(c, { rho: 44, z: 1, ramps: true, skip: (a, t) => t === 'S' }); } });
def('turbine', { ...KRZ, R: 3, name: 'Turbine', cost: 2400, lvl: 5, text: 'Die Linksabbieger wirbeln im Bogen um die Mitte. Neun Brücken. In Deutschland gibt es nur Mischformen.', gen: c => { crossMains(c, 100); for (let a = 0; a < 4; a++) { outerRight(c, a, 0.64); turbLeft(c, a); } } });
def('malteser', { ...KRZ, name: 'Malteserkreuz', cost: 3000, lvl: 5, text: 'Vier Ebenen übereinander, niemand muss kreisen. Reinform in Deutschland nur am Wetzlarer Kreuz.', gen: c => { crossMains(c, 30); for (let a = 0; a < 4; a++) { outerRight(c, a, 0.56); maltLeft(c, a, 2 + axis(a)); } } });
def('spaghetti', { ...KRZ, R: 3, name: 'Spaghettiknoten', cost: 3300, lvl: 5, rot: 4, text: 'Jede Rampe macht, was sie will. Vorbild ist das Kreuz Kaiserberg bei Duisburg.', gen: c => {
  crossMains(c, 40); const H = c.H;
  for (let a = 0; a < 4; a++) outerRight(c, a, a % 2 ? 0.66 : 0.58);
  loop(c, 2, 24); maltLeft(c, 0, 2);
  const o0 = c.has(0) ? c.O(0) : 8;
  /* Süd nach West: weiter Bogen */
  if (c.has(1) && c.has(2)) c.add(1, 2, 0, 0, [[-H, c.I(1), 0, 0, 1], [-H + 26, c.I(1) + 9, 4, 0.5, 1], [-52, 30, 8, 3, 1], [6, 34, -14, 3, 1], [58, 4, -76, 3, 1], [40, -62, -122, 3, 1], [c.O(2) + 8, -H + 24, -106, 0.5, 1], [c.O(2), -H, -90, 0, 1]]);
  /* Nord nach Ost: S-Kurve ganz oben */
  if (c.has(3) && c.has(0)) c.add(3, 0, 0, 0, [[-H, c.I(3), 0, 0, 1], [-H + 24, c.I(3) + 7, 3, 0.5, 1], [-60, c.I(3) + 4, -14, 4, 1], [-26, -14, -34, 4, 1], [22, -30, -6, 4, 1], [42, -58, -84, 4, 1], [o0 + 8, -H + 24, -110, 0.5, 1], [o0, -H, -90, 0, 1]]);
} });

/* interne Typen */
def('pass', { name: 'Übergang', hidden: true, H: 9, gen: c => c.each((a, b, t) => {
  for (let l = 0; l < c.n(a); l++) { const lo = Math.min(l, c.n(b) - 1); c.add(a, b, l, lo, [[-c.H, c.I(a, l), 0, 0, 1], c.E(t, c.H, c.O(b, lo))]); }
}) });
def('tunnelx', { name: 'Tunnel', hidden: true, H: 12, gen: c => { for (let a = 0; a < 4; a++) c.straight(a, axis(a) - 1, 4, 99, 0); } }); /* Achse 0 im Tunnel, Achse 1 oben drüber */
def('ende', { name: 'Sackgasse', hidden: true, H: 6, gen: () => {} });

/* ---------- Bau eines Knotens ---------- */
const angDiff = (a, b) => { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };

function halfSize(t, arms) {
  if (T[t].R) return T[t].R * CELL + CELL / 2;
  if (T[t].H) return Math.max(T[t].H, Math.min(19, Math.max(...arms.map(c => c ? half(c) : 0)) + 1));
  return Math.min(19, Math.max(...arms.map(c => c ? half(c) : 0)) + 4.6);
}
/* arms: Klassen in Weltausrichtung. rot dreht den Typ im Uhrzeigersinn. */
function build(type, arms, rot = 0, mir = false) {
  const t = T[type], H = halfSize(type, arms);
  const loc = [0, 1, 2, 3].map(i => arms[(i + rot) % 4]);
  const c = new Ctx(loc, H);
  if (mir) mirrored(c, t.gen, t.arms === 3); else t.gen(c);
  const J = { type, H, arms, rot, mir, mv: [], islands: [], phases: c.phases, stop: c.stop };
  const ca = Math.round(Math.cos(rot * Math.PI / 2)), sa = Math.round(Math.sin(rot * Math.PI / 2));
  for (const m of c.mv) {
    const k = (m.abs ? m.k : m.k.map(q => toAbs(m.a, q))).map(q => [q[0] * ca - q[1] * sa, q[0] * sa + q[1] * ca, q[2] + rot * 90, q[3], q[4], q[5]]);
    const P = sample(k), a = (m.a + rot) % 4, b = (m.b + rot) % 4;
    const len = finish(P, Math.min(CLS[arms[a]].v, Math.max(CLS[arms[b]].v, 22)));
    const sig = [];
    k.forEach((q, i) => { if (q[5]) { const p = P.find(p => p.k === i) || P[0]; const j = Math.max(0, P.indexOf(p) - (i ? 1 : 0)); sig.push({ s: P[j].s, g: q[5] }); } });
    J.mv.push({ a, b, li: m.li, lo: m.lo, P, len, sig, zones: [], holds: [], cars: [], app: [], idx: J.mv.length, turn: turnOf(a, b) });
  }
  J.islands = c.islands.map(i => ({ ...i, x: i.x * ca - i.y * sa, y: i.x * sa + i.y * ca }));
  zones(J); holds(J);
  J.ok = {};
  for (const m of J.mv) J.ok[m.a + '' + m.b] = 1;
  return J;
}
function yields(m, n, ra, rb) { /* muss m auf n warten? */
  if (Math.abs(ra - rb) > 0.05) return ra < rb;
  if (m.a === n.a) return m.li > n.li;
  if ((m.a + 3) % 4 === n.a) return true;
  if ((n.a + 3) % 4 === m.a) return false;
  const q = { S: 3, R: 2, L: 1 };
  if (q[m.turn] !== q[n.turn]) return q[m.turn] < q[n.turn];
  return m.idx > n.idx;
}
function zones(J) {
  const M = J.mv, TH = 3.7;
  for (let x = 0; x < M.length; x++) for (let y = x + 1; y < M.length; y++) {
    const m = M[x], n = M[y], A = m.P, B = n.P;
    let run = null; const runs = [];
    for (let i = 0; i < A.length; i++) {
      let bd = TH, bj = -1;
      for (let j = 0; j < B.length; j++) {
        const dx = A[i].x - B[j].x; if (dx > TH || dx < -TH) continue;
        const dy = A[i].y - B[j].y; if (dy > TH || dy < -TH) continue;
        if (Math.abs(A[i].z - B[j].z) > 0.62) continue;
        const d = Math.hypot(dx, dy); if (d < bd) { bd = d; bj = j; }
      }
      if (bj >= 0 && run && Math.abs(bj - run.jl) < 14) { run.i1 = i; run.jl = bj; run.j0 = Math.min(run.j0, bj); run.j1 = Math.max(run.j1, bj); }
      else if (bj >= 0) { run = { i0: i, i1: i, j0: bj, j1: bj, jl: bj, js: bj }; runs.push(run); }
      else run = null;
    }
    for (const r of runs) {
      const same = m.a === n.a && m.li === n.li && r.i0 === 0;
      const dEnd = angDiff(A[r.i1].h, B[r.jl].h);
      let al = 0; for (let i = r.i0; i <= r.i1; i++) { const j = Math.round(r.js + (r.jl - r.js) * (i - r.i0) / Math.max(1, r.i1 - r.i0)); if (angDiff(A[i].h, B[j].h) < 0.5) al++; }
      const kind = same ? 'div' : r.jl >= r.js && (al / (r.i1 - r.i0 + 1) > 0.5 && A[r.i1].s - A[r.i0].s > 9 || al > 2 && dEnd < 0.35) ? 'merge' : 'cross';
      const ia = Math.min(r.i0 + 1, r.i1), jb = Math.min(r.j0 + 1, r.j1);
      const ym = kind === 'div' ? false : yields(m, n, A[Math.max(0, ia - 1)].r, B[Math.max(0, jb - 1)].r);
      const z1 = { n, kind, a0: A[r.i0].s, a1: A[r.i1].s, b0: B[r.j0].s, b1: B[r.j1].s, y: kind !== 'div' && ym };
      const z2 = { n: m, kind, a0: z1.b0, a1: z1.b1, b0: z1.a0, b1: z1.a1, y: kind !== 'div' && !ym };
      m.zones.push(z1); n.zones.push(z2);
    }
  }
  for (const m of M) m.zones.sort((p, q) => p.a0 - q.a0);
}
function holds(J) {
  const grade = !T[J.type].hidden && ['grade'].includes(T[J.type].group);
  for (const m of J.mv) {
    const H = m.sig.map(q => ({ s: Math.max(0, q.s), g: q.g }));
    const conf = m.zones.filter(z => z.kind !== 'div');
    if (grade && !H.length && conf.length) H.push({ s: Math.max(0, Math.min(...conf.map(z => z.a0)) - 4) });
    for (const z of conf) {
      if (!z.y) continue;
      let s = z.a0 - 4;
      for (let it = 0; it < 12; it++) { /* nicht mitten in einer anderen Konfliktfläche halten */
        const q = conf.find(o => o !== z && s > o.a0 - 3 && s < o.a1 + 8 && !(o.kind === 'merge' && o.a1 > m.len - 3 && o.a0 > z.a0)); if (!q) break;
        s = q.a0 - 4;
      }
      s = Math.max(0, s);
      if (!H.some(h => h.s <= s + 0.5 && h.s > s - 11 || Math.abs(h.s - s) < 11)) H.push({ s });
    }
    H.sort((a, b) => a.s - b.s);
    H.forEach((h, i) => { h.end = i + 1 < H.length ? H[i + 1].s : m.len; h.z = conf.filter(z => z.a0 >= h.s - 0.5 - (i ? 0 : 9) && z.a0 < h.end - 0.5); h.stop = J.stop && !h.g && h.z.some(z => z.y) && m.a % 2 !== J.rot % 2; });
    m.holds = H;
  }
}
const api = { CELL, LW, CLS, off, half, DX, DY, T, build, halfSize, turnOf, armOf, finish, angDiff };
if (typeof module !== 'undefined') module.exports = api; else root.KP = api;
})(this);
