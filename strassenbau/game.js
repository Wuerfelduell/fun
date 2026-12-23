/* Darstellung, Touch-Bedienung und Oberfläche */
(function () {
'use strict';
const { CELL, LW, CLS, DX, DY, T, off, half } = KP, { Game, W, H, OX, OY, LEVELS, MAXCARS, DT, DAYS, flowAt } = SIM, { MAT, YARDS } = MARKT, { Works } = WORKS;
const GR = GRUEN.draw, { CARE, EXTRAS, ART } = BETRIEB;
const $ = id => document.getElementById(id), cv = $('map'), g2 = cv.getContext('2d', { alpha: false });
const SAVE = 'mautmeister-1', SANDBOX = 'mautmeister-sb', APP = window.Bande; /* Kampagne und Sandkasten haben je einen Spielstand */
let G, cam = { x: (OX + 18) * CELL, y: (OY + 22) * CELL, z: 0.6 }, tool = 'hand', cls = 2, mode = 0, speed = 1, vw = 0, vh = 0, dpr = 1;
let draft = null, ghost = null, sel = null, cat = 'grade', undo = [], pops = [], running = false, held = false, hint = 0, acc = 0, last = 0, jams = false, extra = 'tafel', guide = null;
const fmt = n => { n = Math.round(n); return Math.abs(n) >= 10000 ? (n / 1000).toFixed(1).replace('.', ',') + ' Mio.' : n.toLocaleString('de-DE') + ' T€'; };
const price = n => fmt(n) + (Math.abs(n) >= 10000 ? ' €' : '');

/* ---------- Grafik: Formen je Bauteil ---------- */
const COL = { edge: '#ece8da', asp: ['#4b5159', '#565d66', '#626a74', '#6f7883', '#7c8692'], aut: '#3f464f', line: '#f3f1e8', dirt: '#e2dcc4', bridge: '#d8d4c6' };
function poly(P, o = 0, a = 0, b = P.length - 1) {
  const p = new Path2D(); for (let i = a; i <= b; i++) { const q = P[i], x = q.x - Math.sin(q.h) * o, y = q.y + Math.cos(q.h) * o; i === a ? p.moveTo(x, y) : p.lineTo(x, y); } return p;
}
function linkGfx(L) {
  if (L.g) return L.g; const n = CLS[L.cls].n, m = CLS[L.cls].med, g = { base: new Path2D(), dash: new Path2D(), solid: new Path2D(), all: poly(L.P) }, R = [];
  /* nur die Stücke außerhalb von Tunneln */
  const ix = s => { let i = 0; while (i < L.P.length - 1 && L.P[i].s < s) i++; return i; }; let i0 = 0; for (const t of L.tu || []) { const e = ix(t.a); if (e > i0 && t.a > 1) R.push([i0, e]); i0 = ix(t.b); } if (i0 < L.P.length - 1 && !(L.tu && L.tu[L.tu.length - 1].b > L.len - 1)) R.push([i0, L.P.length - 1]);
  const lay = (p, o = 0) => { for (const [a, b] of R) p.addPath(poly(L.P, o, a, b)); }; lay(g.base);
  if (L.cls === 1) g.dash.addPath(g.base);
  for (const s of [1, -1]) {
    for (let l = 0; l < n - 1; l++) lay(g.dash, s * (off(L.cls, l) - LW / 2));
    if (L.cls === 2) lay(g.solid, s * 0.5);
    if (L.cls >= 3) { lay(g.solid, s * (m + LW * n - 0.1)); lay(g.solid, s * m); }
  }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of L.P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  g.box = [x0 - 20, y0 - 20, x1 + 20, y1 + 20]; return L.g = g;
}
/* Brücken und Tunnel einer Strecke */
function spanGfx(L) {
  if (L.bg) return L.bg; const g = { deck: new Path2D(), pier: [], ends: [], tun: new Path2D(), port: [] }, P = L.P, ix = s => { let i = 0; while (i < P.length - 1 && P[i].s < s) i++; return i; };
  const pt = s => { const [a, b, f] = SIM.at(P, s); return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, h: a.h }; };
  for (const r of L.br || []) { const a = ix(r.a), b = ix(r.b); if (b > a) g.deck.addPath(poly(P, 0, a, b)); const n = Math.max(1, Math.round((r.b - r.a) / 26)); for (let i = 0; i < n; i++) g.pier.push(pt(r.a + (i + 0.5) * (r.b - r.a) / n)); g.ends.push(pt(r.a), pt(r.b)); }
  for (const r of L.tu || []) { const a = ix(r.a), b = ix(r.b); if (b > a) g.tun.addPath(poly(P, 0, a, b)); if (r.pa) g.port.push(pt(r.a)); if (r.pb) { const p = pt(r.b); p.h += Math.PI; g.port.push(p); } }
  return L.bg = g;
}
function drawTunnels(g, Ls, Us, cars, z) {
  const st = (p, c) => { g.strokeStyle = 'rgba(46,54,60,.2)'; g.lineWidth = half(c) * 2; g.stroke(p); g.strokeStyle = 'rgba(46,54,60,.55)'; g.lineWidth = 1; g.setLineDash([5, 5]); g.stroke(p); g.setLineDash([]); };
  for (const L of Ls) if (L.tu) st(spanGfx(L).tun, L.cls);
  for (const J of Us) for (let a = 0; a < 4; a++) if (J.arms[a] && (J.sub || (a - J.rot) % 2 === 0)) { const p = new Path2D(); p.moveTo(J.x * CELL, J.y * CELL); p.lineTo(J.x * CELL + DX[a] * J.H, J.y * CELL + DY[a] * J.H); st(p, J.arms[a]); }
  g.fillStyle = 'rgba(255,244,196,.75)'; for (const c of cars) { g.beginPath(); g.arc(c.x, c.y, 1.5, 0, 7); g.fill(); }
}
function drawDecks(g, Ls) { /* unter dem Asphalt */
  for (const L of Ls) if (L.br) {
    const q = spanGfx(L), w = half(L.cls); g.translate(5, 7); g.strokeStyle = 'rgba(25,35,45,.24)'; g.lineWidth = w * 2 + 4; g.stroke(q.deck); g.translate(-5, -7);
    for (const p of q.pier) { g.save(); g.translate(p.x, p.y); g.rotate(p.h); g.fillStyle = '#7f7c70'; g.fillRect(-2.4, -w - 5, 4.8, w * 2 + 10); g.fillStyle = '#a9a596'; g.fillRect(-1.6, -w - 4.2, 3.2, w * 2 + 8.4); g.restore(); }
    g.strokeStyle = '#85816f'; g.lineWidth = w * 2 + 6; g.stroke(q.deck); g.strokeStyle = COL.bridge; g.lineWidth = w * 2 + 4.8; g.stroke(q.deck);
  }
}
function drawEnds(g, Ls) { /* auf dem Asphalt: Fahrbahnübergänge und Portale */
  for (const L of Ls) if (L.br || L.tu) {
    const w = half(L.cls), q = spanGfx(L);
    for (const p of q.ends) { g.save(); g.translate(p.x, p.y); g.rotate(p.h); g.fillStyle = COL.bridge; g.fillRect(-0.5, -w, 1, w * 2); g.restore(); }
    for (const p of q.port) { g.save(); g.translate(p.x, p.y); g.rotate(p.h); g.fillStyle = '#8f8b7e'; g.fillRect(-13, -w - 2.4, 14, 2.6); g.fillRect(-13, w - 0.2, 14, 2.6); for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(12,15,20,${0.16 + i * 0.13})`; g.fillRect(-9 + i * 1.8, -w, 1.9, w * 2); } g.fillStyle = '#12161b'; g.fillRect(0, -w, 5, w * 2); g.fillStyle = 'rgba(25,30,30,.25)'; g.fillRect(8, -w - 2, 3, w * 2 + 6); g.fillStyle = '#d8d4c6'; g.fillRect(4, -w - 3.4, 5, w * 2 + 6.8); g.fillStyle = '#a19c8b'; g.fillRect(4, -w - 3.4, 1.2, w * 2 + 6.8); g.restore(); }
  }
}
function nodeGfx(J) {
  if (J.g) return J.g; const g = { band: [], top: 0 }, grade = T[J.type].group === 'grade';
  for (const m of J.mv) {
    const P = m.P; let a = 0;
    for (let i = 1; i <= P.length; i++) {
      const z = Math.round((P[Math.min(i, P.length) - 1]).z), zn = i < P.length ? Math.round(P[i].z) : -1;
      if (z !== zn) { const b = g.band[z] || (g.band[z] = { p: new Path2D(), d: new Path2D() }); g.top = Math.max(g.top, z); b.p.addPath(poly(P, 0, Math.max(0, a - 1), Math.min(P.length - 1, i)));
        if (!grade && m.turn === 'S' && m.li > 0) b.d.addPath(poly(P, LW / 2, Math.max(0, a - 1), Math.min(P.length - 1, i))); a = i; }
    }
  }
  g.stops = [];
  for (const m of J.mv) for (const h of m.holds) if (h.g) { const [p] = SIM.at(m.P, h.s); g.stops.push({ x: p.x, y: p.y, h: p.h, g: h.g.replace('>', ''), z: Math.round(p.z) }); }
  return J.g = g;
}
/* Gebäude als vorgezeichnete Bildchen */
const SPR = {}, SK = 4, SH = 62;
function sprite(b) {
  const v = (b.seed * 4) | 0, id = b.k + b.lv + v; if (SPR[id]) return SPR[id];
  const c = document.createElement('canvas'); c.width = 40 * SK; c.height = (SH + 20) * SK; const g = c.getContext('2d'); g.scale(SK, SK); g.translate(20, SH);
  const roof = ['#b5472f', '#a33d2b', '#c2583a', '#8c4a3a'][v], wall = ['#f6efdc', '#f0e0c0', '#fbf6ea', '#e8ddc8'][v];
  const shade = (x, y, w, h, e) => { g.fillStyle = 'rgba(40,50,30,.2)'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + e * 0.7, y + h + e * 0.35); g.lineTo(x + w + e * 0.7, y + h + e * 0.35); g.lineTo(x + w + e * 0.7, y + e * 0.35); g.lineTo(x + w, y); g.fill(); };
  const house = (x, y, w, h, e, r) => { shade(x, y, w, h, e + 3); g.fillStyle = wall; g.fillRect(x, y + h - e, w, e); g.fillStyle = r; g.fillRect(x, y - e, w, h); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, y - e, w, h / 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y - e + h / 2 - 0.3, w, 0.6); g.fillStyle = '#6d7f8c'; for (let i = 1.5; i < w - 2; i += 3.4) g.fillRect(x + i, y + h - e + 1, 1.7, 1.8); };
  const block = (x, y, w, h, e, top, face, win) => { shade(x, y, w, h, e * 0.7 + 3); g.fillStyle = face; g.fillRect(x, y + h - e, w, e); g.fillStyle = win; for (let j = 1.4; j < e - 1.4; j += 3) for (let i = 1.4; i < w - 1.6; i += 3) g.fillRect(x + i, y + h - e + j, 1.8, 1.5); g.fillStyle = top; g.fillRect(x, y - e, w, h); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 0.6; g.strokeRect(x + 0.8, y - e + 0.8, w - 1.6, h - 1.6); };
  g.fillStyle = b.k === 'home' ? '#c9dcae' : '#d9d5c6'; g.beginPath(); g.roundRect(-16, -16, 32, 32, 3); g.fill();
  if (b.k === 'home') {
    if (b.lv === 1) { house(-12, -10, 11, 9, 3, roof); house(2, 1, 11, 9, 3, v % 2 ? '#7a7f86' : roof); g.fillStyle = '#7fa35c'; for (const [x, y] of [[7, -9], [-9, 9]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }
    else if (b.lv === 2) { for (let i = 0; i < 4; i++) house(-14 + i * 7.1, -11, 6.6, 10, 5, i % 2 ? roof : '#94503f'); for (let i = 0; i < 3; i++) house(-11 + i * 8, 5, 7, 9, 5, i % 2 ? '#7a7f86' : roof); }
    else if (b.lv > 3) { const e = b.lv === 4 ? 25 : 34; block(-14, -8, 13, 19, e - 7, '#c4c0b2', wall, '#7d90a0'); block(1, -5, 13, 16, e, '#b4b0a2', v % 2 ? '#d9c3a4' : '#dfe3e2', '#6b8296'); }
    else { block(-13, -9, 12, 20, 15, '#c9c4b5', wall, '#7d90a0'); block(2, -3, 12, 15, 21, '#bdb8a8', '#e7d9bf', '#7d90a0'); }
  } else if (b.k === 'shop') { const s = 8 + b.lv * 3; block(-13, -11, 26, 17, 4 + b.lv * 2, '#e8e3d4', '#e8e3d4', '#9cc0d6'); g.fillStyle = ['#d23c30', '#2c6fb3', '#2f8a55', '#e09a1c'][v]; g.fillRect(-13, 4, 26, 2.6); g.fillRect(-8, -17, s, 3); g.fillStyle = '#9aa0a4'; for (let i = 0; i < 5; i++) g.fillRect(-12 + i * 5.4, 9.5, 0.5, 5); }
  else if (b.k === 'office' && b.lv > 3) { const e = b.lv === 4 ? 36 : 46; block(-13, -4, 14, 15, e, '#93a9b7', ['#4a7294', '#3f6f86', '#5b7f9c', '#54708f'][v], '#d5e8f2'); block(3, 0, 11, 12, e * 0.55, '#b0bec7', '#6f91aa', '#d9e8f0'); g.fillStyle = '#7d8a92'; g.fillRect(-7, -4 - e - 7, 0.9, 8); }
  else if (b.k === 'office') { block(-12, -7, 15, 19, 10 + b.lv * 7, '#a9b8c2', '#5f84a3', '#cfe3ef'); block(5, 0, 9, 12, 6 + b.lv * 3, '#b9c4cb', '#7394ac', '#d9e8f0'); }
  else { block(-14, -9, 28, 17, 6 + b.lv, '#a9a6a0', '#c5c0b4', '#8896a0'); g.fillStyle = '#8b8882'; for (let i = 0; i < 4; i++) g.fillRect(-13 + i * 7, -15 - b.lv, 3, 15); g.fillStyle = '#8f5a48'; g.fillRect(8, -25 - b.lv * 2, 3.6, 17); g.fillStyle = '#f0ece0'; g.fillRect(8, -25 - b.lv * 2, 3.6, 2.4); }
  return SPR[id] = c;
}
/* kleine Fassungen für die Übersicht, damit das Handy nicht hunderte große Bilder verkleinert */
const SML = new Map();
function small(b) { const q = sprite(b); let c = SML.get(q); if (!c) { c = document.createElement('canvas'); c.width = 40; c.height = SH + 20; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(q, 0, 0, 40, SH + 20); SML.set(q, c); } return c; }
const TREE = ['#7d9f58', '#6f9450', '#8aa862'].map(f => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.scale(4, 4); g.translate(10, 10); g.fillStyle = 'rgba(40,60,30,.18)'; g.beginPath(); g.arc(1.8, 2.2, 8, 0, 7); g.fill(); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,220,.16)'; g.beginPath(); g.arc(-2, -2.4, 4.4, 0, 7); g.fill(); return c; });
/* Gelände einmal vorzeichnen */
let ground = null; const GS = 0.5; /* iPhones erlauben höchstens 16 Megapixel je Bild */
function drawGround() {
  ground = document.createElement('canvas'); ground.width = W * CELL * GS; ground.height = H * CELL * GS; const g = ground.getContext('2d'); g.scale(GS, GS);
  g.fillStyle = '#b9cf9a'; g.fillRect(0, 0, W * CELL, H * CELL);
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 760; i++) { g.fillStyle = ['#c3d6a6', '#afc78e', '#cdd8a4', '#d8d9a0'][(r() * 4) | 0]; g.save(); g.translate(r() * W * CELL, r() * H * CELL); g.rotate((r() - 0.5) * 0.5); g.globalAlpha = 0.65; g.fillRect(-50 - r() * 50, -30 - r() * 40, 70 + r() * 90, 50 + r() * 70); g.restore(); }
  /* Ufer weich um die Wasserfelder legen: Feld auf halbem Raster glätten, Höhenlinie füllen */
  const w = W * 2 + 4, h = H * 2 + 4; let F = new Float32Array(w * h); const wet = (x, y) => G.water.has(Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))) ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) F[y * w + x] = wet((x - 2) >> 1, (y - 2) >> 1);
  for (let n = 0; n < 3; n++) { const E = F.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; E[i] = F[i] * 0.25 + (F[i - 1] + F[i + 1] + F[i - w] + F[i + w]) * 0.125 + (F[i - w - 1] + F[i - w + 1] + F[i + w - 1] + F[i + w + 1]) * 0.0625; } F = E; }
  const area = v => { const p = new Path2D(), Q = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const f = Q.map(([a, b]) => F[(y + b) * w + x + a] - v); if (f.every(e => e <= 0)) continue; let n = 0; const to = (a, b) => { const X = (x + a - 1.5) * CELL / 2, Y = (y + b - 1.5) * CELL / 2; n++ ? p.lineTo(X, Y) : p.moveTo(X, Y); }; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, a = f[i], b = f[j]; if (a > 0) to(...Q[i]); if (a > 0 !== b > 0) { const t = a / (a - b); to(Q[i][0] + (Q[j][0] - Q[i][0]) * t, Q[i][1] + (Q[j][1] - Q[i][1]) * t); } } p.closePath(); } return p; };
  g.lineJoin = 'round'; for (const [v, c, l] of [[0.42, '#d6d3ab', 11], [0.42, '#86b7cf', 1], [0.8, '#92c1d7', 1]]) { const p = area(v); g.fillStyle = g.strokeStyle = c; g.lineWidth = l; g.stroke(p); g.fill(p); }
}
const vis = (b, v) => b[2] > v[0] && b[0] < v[2] && b[3] > v[1] && b[1] < v[3];

/* Unbewegtes liegt auf drei vorgezeichneten Ebenen: Boden, Straßen, Häuser. Dazwischen kommen in jedem Bild nur Züge, Autos und Baustellen dazu.
 * Eine Ebene wird neu gezeichnet, wenn sich ihr Schlüssel oder der Zoom ändert. Beim Verschieben kommen nur die frei werdenden Streifen dazu, bei einem Haus nur dessen Fleck.
 * LAY.off zeichnet alles direkt, zum Vergleichen. */
const MARGIN = 0.12, LAY = { c: [], key: [], z: 0, s: 1, x: 0, y: 0, G: null, young: [], off: false };
function look(V) {
  const Ls = G.net.links.filter(L => vis(linkGfx(L).box, V)), Na = [...G.net.nodes.values()].filter(J => vis([J.x * CELL - J.H, J.y * CELL - J.H, J.x * CELL + J.H, J.y * CELL + J.H], V));
  return { V, Ls, Na, Ns: Na.filter(J => !J.sub) };
}
const onNode = (g, J, f) => { g.translate(J.x * CELL, J.y * CELL); f(nodeGfx(J), J); g.translate(-J.x * CELL, -J.y * CELL); };
const gridOn = () => tool === 'road' || tool === 'node' || tool === 'raze';
function layGround(g, { V }, z) {
  g.drawImage(ground, -CELL / 2, -CELL / 2, W * CELL, H * CELL);
  if (gridOn()) {
    g.strokeStyle = 'rgba(40,60,30,.13)'; g.lineWidth = 1 / z; g.beginPath();
    for (let x = Math.max(0, Math.floor(V[0] / CELL)); x <= Math.min(W, V[2] / CELL + 1); x++) { g.moveTo((x - 0.5) * CELL, Math.max(V[1], -20)); g.lineTo((x - 0.5) * CELL, Math.min(V[3], H * CELL - 20)); }
    for (let y = Math.max(0, Math.floor(V[1] / CELL)); y <= Math.min(H, V[3] / CELL + 1); y++) { g.moveTo(Math.max(V[0], -20), (y - 0.5) * CELL); g.lineTo(Math.min(V[2], W * CELL - 20), (y - 0.5) * CELL); } g.stroke();
  }
  g.lineCap = 'butt'; g.lineJoin = 'round'; HIN.drawBed(g, G.rail, z > 0.5);
}
function layRoads(g, { V, Ls, Ns }, z) {
  const N = (J, f) => onNode(g, J, f), fine = z > 0.5; g.lineCap = 'butt'; g.lineJoin = 'round';
  drawDecks(g, Ls); GR.parks(g, G, V); GR.walks(g, G, Ls, Ns, nodeGfx); g.lineCap = 'butt'; g.lineJoin = 'round';
  g.strokeStyle = COL.edge; for (const L of Ls) { g.lineWidth = half(L.cls) * 2 + 1.6; g.stroke(L.g.base); }
  for (const J of Ns) N(J, (q) => {
    if (T[J.type].R > 1) { g.fillStyle = 'rgba(226,220,196,.35)'; g.beginPath(); g.roundRect(-J.H + 3, -J.H + 3, J.H * 2 - 6, J.H * 2 - 6, 26); g.fill(); }
    if (q.band[0]) { g.strokeStyle = COL.edge; g.lineWidth = LW + 2.8; g.stroke(q.band[0].p); }
    if (J.type === 'ende') { const d = J.arms.findIndex(Boolean), h = half(J.arms[d]); g.fillStyle = COL.edge; g.beginPath(); g.arc(0, 0, h + 0.8, 0, 7); g.fill(); g.lineWidth = h * 2 + 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(DX[d] * J.H, DY[d] * J.H); g.stroke(); g.strokeStyle = g.fillStyle = J.arms[d] >= 3 ? COL.aut : COL.asp[0]; g.beginPath(); g.arc(0, 0, h, 0, 7); g.fill(); g.lineWidth = h * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(DX[d] * (J.H + 0.5), DY[d] * (J.H + 0.5)); g.stroke(); }
  });
  for (const L of Ls) { g.strokeStyle = L.cls >= 3 ? COL.aut : COL.asp[0]; g.lineWidth = half(L.cls) * 2; g.stroke(L.g.base); }
  for (const J of Ns) N(J, q => {
    if (q.band[0]) { g.strokeStyle = J.arms.some(c => c >= 3) ? COL.aut : COL.asp[0]; g.lineWidth = LW + 0.9; g.stroke(q.band[0].p); }
    if (!T[J.type].R && !['mini', 'bruecke', 'ende', 'tunnelx'].includes(J.type)) { const w = Math.max(...J.arms.map(c => c ? half(c) : 0)) - 1; g.fillStyle = COL.asp[0]; const a = J.arms; if (a[0] && a[2]) g.fillRect(-J.H, -Math.min(w, half(a[0])), J.H * 2, 2 * Math.min(w, half(a[0]))); if (a[1] && a[3]) g.fillRect(-Math.min(w, half(a[1])), -J.H, 2 * Math.min(w, half(a[1])), J.H * 2); }
  });
  drawEnds(g, Ls); if (z > 0.3) BVIEW.holes(g, G, Ls);
  for (const L of Ls) { if (L.cls >= 3) { g.strokeStyle = '#93ab75'; g.lineWidth = 2.2; g.stroke(L.g.base); } if (fine) { g.strokeStyle = COL.line; g.lineWidth = 0.55; g.setLineDash([5, 6]); g.stroke(L.g.dash); g.setLineDash([]); g.stroke(L.g.solid); } }
  if (fine) for (const J of Ns) N(J, q => { if (q.band[0]) { g.strokeStyle = COL.line; g.lineWidth = 0.55; g.setLineDash([5, 6]); g.stroke(q.band[0].d); g.setLineDash([]); } });
  for (const J of Ns) if (J.islands.length) N(J, () => { for (const i of J.islands) if (!i.over && !i.z) isle(g, i); });
  if (z > 0.4) for (const J of Ns) stops(g, J, 0);
  if (fine) for (const J of Ns) N(J, () => signs(g, J));
  HIN.drawRailing(g, G.rail, G.net); HIN.drawCross(g, G.rail); HUBUI.ground(g, G, V);
}
/* Bäume und Häuser. Frisch gebaute wachsen noch und werden in jedem Bild einzeln gezeichnet. */
function house(g, b, z) {
  const k = Math.min(1, b.age), x = b.x * CELL, y = b.y * CELL; if (k < 1) { const e = 0.5 + 0.5 * k; g.drawImage(sprite(b), x - 20 * e, y - SH * e, 40 * e, (SH + 20) * e); } else g.drawImage(z < 0.5 ? small(b) : sprite(b), x - 20, y - SH, 40, SH + 20);
}
function layHouses(g, { V, Ls, Ns }, z) {
  if (z > 0.5) GR.trees(g, G, Ls);
  const A = []; for (const b of G.b.values()) if (b.x * CELL > V[0] - 30 && b.x * CELL < V[2] + 30 && b.y * CELL > V[1] - 30 && b.y * CELL < V[3] + SH) A.push(b);
  if (z > 0.14) { const ver = G.net.version + G.b.size * 1e5; for (const t of G.trees) { if (t[0] < V[0] - 10 || t[0] > V[2] + 10 || t[1] < V[1] - 10 || t[1] > V[3] + 10) continue; const k = Math.round(t[1] / CELL) * W + Math.round(t[0] / CELL); if (t.v !== ver) { t.v = ver; t.off = !!G.hubAt(k % W, (k / W) | 0) || G.b.has(k) || G.net.owner.has(k) || G.works.cells.has(k) || G.water.has(k) || G.water.has(k + W) || G.net.surf(k % W, (k / W) | 0) || Math.abs(t[1] - G.rail.y * CELL) < 21; } if (t.off) continue; const q = t[2] / 8; g.drawImage(TREE[t[3] > 0.6 ? 0 : t[3] > 0.3 ? 1 : 2], t[0] - 10 * q, t[1] - 10 * q, 24 * q, 24 * q); } }
  if (z < 0.16) { /* ganze Karte: Häuser nur als Farbflecken */
    const F = { home: '#a5523c', shop: '#e8e3d4', office: '#5f84a3', factory: '#9b978f' }; for (const k in F) { g.fillStyle = F[k]; g.beginPath(); for (const b of A) if (b.k === k) g.rect(b.x * CELL - 13, b.y * CELL - 13 - b.lv * 2, 26, 22 + b.lv * 2); g.fill(); } return;
  }
  A.sort((a, b) => a.y - b.y); for (const b of A) if (b.age >= 1 || LAY.off) house(g, b, z); for (const J of Ns) BVIEW.art(g, J);
}
const LAYERS = [layGround, layRoads, layHouses];
/* Rechteck einer Ebene (in Pixeln der Ebene) neu zeichnen */
function paint(i, x0, y0, x1, y1) {
  const c = LAY.c[i], g = c.g, { s, x, y } = LAY, w = c.width / 2, h = c.height / 2; if (x1 <= x0 || y1 <= y0) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); if (i) g.clearRect(x0, y0, x1 - x0, y1 - y0); else { g.fillStyle = '#9fb981'; g.fillRect(x0, y0, x1 - x0, y1 - y0); }
  g.setTransform(s, 0, 0, s, w - x * s, h - y * s); LAYERS[i](g, look([(x0 - w) / s + x - 24, (y0 - h) / s + y - 24, (x1 - w) / s + x + 24, (y1 - h) / s + y + 24]), LAY.z); g.restore();
}
function layers(z) {
  const w = cv.width + 2 * Math.round(cv.width * MARGIN), h = cv.height + 2 * Math.round(cv.height * MARGIN), v = G.net.version, wv = G.net.walkVer;
  const key = [[gridOn(), G.rail.under.size, v].join(), [v, wv, G.rail.under.size, G.biz.ver].join(), [v, wv, G.biz.ver, G.works.jobs.map(j => j.id)].join()], r = z / LAY.z, same = LAY.G === G && LAY.c[0].width === w && LAY.c[0].height === h;
  const over = (a, b, n, m) => Math.abs(a - b) * LAY.s > (n - m / r) / 2 + 0.5, out = () => over(cam.x, LAY.x, w, cv.width) || over(cam.y, LAY.y, h, cv.height);
  /* beim Zoomen kurz das alte Bild dehnen und erst scharf nachzeichnen, wenn der Finger ruht */
  const wait = same && r !== 1 && r < 1.3 && r > 0.8 && performance.now() - zoomAt < 110 && !out();
  if (!same || r !== 1 && !wait) {
    Object.assign(LAY, { G, key, z, s: z * dpr, x: cam.x, y: cam.y }); G.touched.length = 0; fresh();
    LAYERS.forEach((_, i) => { const c = LAY.c[i] || (LAY.c[i] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.g = c.g || c.getContext('2d', { alpha: i > 0 }); paint(i, 0, 0, w, h); }); return;
  }
  if (!wait && out()) {
    const dx = Math.round((LAY.x - cam.x) * LAY.s), dy = Math.round((LAY.y - cam.y) * LAY.s); LAY.x -= dx / LAY.s; LAY.y -= dy / LAY.s; fresh();
    if (Math.abs(dx) >= w || Math.abs(dy) >= h) key.forEach((_, i) => { LAY.key[i] = null; });
    else LAYERS.forEach((_, i) => {
      if (LAY.key[i] !== key[i]) return; const c = LAY.c[i], g = c.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.drawImage(c, dx, dy); g.globalCompositeOperation = 'source-over';
      paint(i, 0, dy > 0 ? 0 : h + dy, w, dy > 0 ? dy : h); paint(i, dx > 0 ? 0 : w + dx, Math.max(0, dy), dx > 0 ? dx : w, h + Math.min(0, dy));
    });
  }
  key.forEach((k, i) => { if (LAY.key[i] !== k) { paint(i, 0, 0, w, h); LAY.key[i] = k; if (i === 2) { G.touched.length = 0; fresh(); } } });
  if (G.touched.length) { for (const b of G.touched.splice(0)) spot(b); fresh(); }
}
const spot = b => { const c = LAY.c[2], X = Math.round((b.x * CELL - LAY.x) * LAY.s + c.width / 2), Y = Math.round((b.y * CELL - LAY.y) * LAY.s + c.height / 2), e = LAY.s; paint(2, Math.max(0, Math.floor(X - 24 * e)), Math.max(0, Math.floor(Y - (SH + 4) * e)), Math.min(c.width, Math.ceil(X + 24 * e)), Math.min(c.height, Math.ceil(Y + 24 * e))); };
/* Häuser, die im Bild gerade wachsen */
const fresh = () => { const { s, x, y } = LAY, w = cv.width * (0.5 + MARGIN) / s + 30, h = cv.height * (0.5 + MARGIN) / s + SH; LAY.young = LAY.z < 0.16 ? [] : [...G.b.values()].filter(b => b.age < 1 && Math.abs(b.x * CELL - x) < w && Math.abs(b.y * CELL - y) < h).sort((a, b) => a.y - b.y); };
let zoomAt = 0, zoomWas = 0;
function render() {
  const g = g2, z = cam.z, s = z * dpr; if (z !== zoomWas) { zoomWas = z; zoomAt = performance.now(); }
  const V = [cam.x - vw / 2 / z, cam.y - vh / 2 / z, cam.x + vw / 2 / z, cam.y + vh / 2 / z], Q = look(V), { Ls, Na, Ns } = Q, N = (J, f) => onNode(g, J, f);
  if (!LAY.off) layers(z);
  /* beim Verschieben auf ganze Pixel rasten, damit Ebenen und Autos scharf bleiben und nicht gegeneinander zittern */
  const k = LAY.off ? 1 : s / LAY.s, at = (c, l, n) => { const o = (l - c) * s + n / 2; return k === 1 && !LAY.off ? Math.round(o - n / 2) + n / 2 : o; }, ox = at(cam.x, LAY.off ? 0 : LAY.x, cv.width), oy = at(cam.y, LAY.off ? 0 : LAY.y, cv.height);
  const wx = LAY.off ? 0 : LAY.x, wy = LAY.off ? 0 : LAY.y, world2 = () => g.setTransform(s, 0, 0, s, ox - wx * s, oy - wy * s);
  const lay = i => {
    if (LAY.off) { world2(); LAYERS[i](g, Q, z); return; } const c = LAY.c[i], w = c.width * k, h = c.height * k; g.setTransform(1, 0, 0, 1, 0, 0);
    if (k === 1) g.drawImage(c, ox - w / 2, oy - h / 2); else g.drawImage(c, ox - w / 2, oy - h / 2, w, h); world2();
  };
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#9fb981'; g.fillRect(0, 0, cv.width, cv.height); lay(0);
  g.lineCap = 'butt'; g.lineJoin = 'round'; HIN.drawTrains(g, G.rail, false);
  drawTunnels(g, Ls, Na.filter(J => J.sub || J.type === 'tunnelx'), G.tr.cars.filter(c => c.z < -0.5), z);
  WVIEW.under(g, G); lay(1);
  const fine = z > 0.5, lit = z > 0.4; if (lit) for (const J of Ns) WVIEW.lights(g, J, 0, z);
  WVIEW.over(g, G, last / 1000, drawNode);
  if (jams) jamView(g, Ls, z);
  if (sel && sel.L && !sel.L.dead) { g.strokeStyle = 'rgba(255,207,31,.65)'; g.lineWidth = half(sel.L.cls) * 2 + 5; g.stroke(linkGfx(sel.L).all); }
  const cars = [], back = 1 - Math.min(1, acc / DT); let top = 0; for (const c of G.tr.cars) { const dx = c.x - c.ox, dy = c.y - c.oy, k = dx * dx + dy * dy < 200 ? back : 0; c.vx = c.x - dx * k; c.vy = c.y - dy * k; }
  for (const c of G.tr.cars) if (c.z > -0.5 && c.x > V[0] - 10 && c.x < V[2] + 10 && c.y > V[1] - 10 && c.y < V[3] + 10) { const b = Math.max(0, Math.round(c.z)); (cars[b] = cars[b] || []).push(c); }
  drawCars(g, cars[0], z); HUBUI.marks(g, G, cars[0], z); for (const b of G.blocks.list) HIN.drawBlock(g, G.blocks, b, G.time); HIN.drawTrains(g, G.rail, true); HIN.drawGates(g, G.rail, G.time); GR.peds(g, G, V, z); GR.riots(g, G, G.time);
  lay(2); for (const b of LAY.young) if ((b.age += 0.03) >= 1) G.touched.push(b); if (!LAY.off) for (const b of LAY.young) house(g, b, z); BVIEW.extras(g, G, V, z, last / 1000);
  /* höhere Ebenen */
  for (const J of Ns) top = Math.max(top, nodeGfx(J).top);
  for (let b = 1; b <= Math.max(top, cars.length - 1); b++) {
    for (const J of Ns) if (J.g.band[b]) { g.translate(3.2, 4.2); N(J, q => { g.strokeStyle = 'rgba(25,30,30,.2)'; g.lineWidth = LW + 1.6; g.stroke(q.band[b].p); }); g.translate(-3.2, -4.2); }
    for (const J of Ns) if (J.g.band[b]) N(J, q => { g.strokeStyle = '#8f8b7e'; g.lineWidth = LW + 3; g.stroke(q.band[b].p); g.strokeStyle = COL.bridge; g.lineWidth = LW + 2.2; g.stroke(q.band[b].p); g.strokeStyle = COL.asp[Math.min(4, b)]; g.lineWidth = LW + 0.7; g.stroke(q.band[b].p); if (fine) { g.strokeStyle = COL.line; g.lineWidth = 0.55; g.setLineDash([5, 6]); g.stroke(q.band[b].d); g.setLineDash([]); } for (const i of J.islands) if (!i.over && i.z === b) isle(g, i); });
    if (fine) for (const J of Ns) signals(g, J, b);
    drawCars(g, cars[b], z); HUBUI.marks(g, G, cars[b], z);
  }
  if (tool === 'green') GR.zones(g, G, z, V);
  yards(g, z, V);
  HUBUI.sky(g, G);
  nightfall(g, z, V);
  if (lit && dark() > 0.1) for (const J of Ns) if (J.phases) for (let b = 0; b <= J.g.top; b++) WVIEW.lights(g, J, b, z); /* Ampeln leuchten auch nachts */
  WVIEW.wrecks(g, G, last / 1000, z);
  overlay(g, z, V, Ns);
}
/* Stauansicht: jede Fahrtrichtung nach dem Verhältnis von freiem zu tatsächlichem Tempo eingefärbt */
function jamView(g, Ls, z) {
  g.fillStyle = 'rgba(250,250,245,.42)'; g.fillRect(cam.x - vw / z, cam.y - vh / z, 2 * vw / z, 2 * vh / z); g.lineCap = 'butt';
  for (const L of Ls) for (const D of L.d) {
    const q = flowOf(D), w = Math.max(half(L.cls), 2.4 / z); g.strokeStyle = q > 0.62 ? '#3f9a5f' : q > 0.36 ? '#e59a1a' : '#cf2418'; g.lineWidth = w;
    const i = D.side; L.jg = L.jg && L.jw === w ? L.jg : []; L.jw = w; if (!L.jg[i]) L.jg[i] = poly(D.P, w / 2); g.stroke(L.jg[i]);
  }
}
/* Meistereien: Salzkuppel, Schüttgut und Schild auf dem Betriebsgelände */
function yards(g, z, V) {
  for (const y of YARDS) {
    const p = G.market.at[y.id]; if (!p) continue; const x = p.x * CELL, w = p.y * CELL; if (x < V[0] - 40 || x > V[2] + 40 || w < V[1] - 40 || w > V[3] + 40) continue;
    g.save(); g.translate(x, w); g.fillStyle = '#d9d5c6'; g.beginPath(); g.roundRect(-17, -17, 34, 34, 3); g.fill(); g.strokeStyle = '#e8690b'; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = 'rgba(40,50,30,.2)'; g.beginPath(); g.ellipse(-4, -2, 10.5, 9, 0, 0, 7); g.fill();
    g.fillStyle = '#8a5a35'; g.beginPath(); g.arc(-6, -5, 9, 0, 7); g.fill(); g.fillStyle = '#a87145'; g.beginPath(); g.arc(-7.5, -7, 5.5, 0, 7); g.fill(); g.fillStyle = '#f0ece0'; g.beginPath(); g.arc(-6, -5, 1.4, 0, 7); g.fill();
    for (const [a, b, c, q] of [[9, -9, 4.6, '#8f9295'], [10, 1, 3.8, '#3f464f'], [-9, 11, 3.8, '#c9b98a']]) { g.fillStyle = q; g.beginPath(); g.moveTo(a - c, b + c * 0.7); g.lineTo(a, b - c); g.lineTo(a + c, b + c * 0.7); g.closePath(); g.fill(); }
    g.fillStyle = '#e8690b'; g.fillRect(-1, 9, 12, 4.4); g.fillStyle = '#1d2329'; g.fillRect(8.4, 9.4, 1.8, 3.6); g.restore();
  }
}
/* Dämmerung und Nacht: abdunkeln, dann Scheinwerfer und Fenster darüber */
function dark() { const h = G.clock(), up = Math.min(1, Math.max(0, (5.9 - h) / 1.5)), dn = Math.min(1, Math.max(0, (h - 18.5) / 2.5)); return Math.max(up, dn); }
function nightfall(g, z, V) {
  const d = dark(); if (d < 0.02) return; const wide = V[2] - V[0], high = V[3] - V[1];
  g.fillStyle = `rgba(16,26,66,${(0.52 * d).toFixed(3)})`; g.fillRect(V[0] - 2, V[1] - 2, wide + 4, high + 4);
  g.globalAlpha = d; HUBUI.lights(g, G, V); g.fillStyle = '#ffd98a';
  for (const b of G.b.values()) { const x = b.x * CELL, y = b.y * CELL; if (x < V[0] - 20 || x > V[2] + 20 || y < V[1] - 20 || y > V[3] + 20) continue; for (let i = 0; i < 2 + b.lv; i++) if ((b.seed * 97 * (i + 1)) % 1 > 0.35) g.fillRect(x - 11 + ((b.seed * 41 * (i + 3)) % 1) * 20, y - 6 + ((b.seed * 23 * (i + 2)) % 1) * 14, 1.9, 1.9); }
  const C = G.tr.cars.filter(c => c.x > V[0] - 24 && c.x < V[2] + 24 && c.y > V[1] - 24 && c.y < V[3] + 24);
  g.fillStyle = 'rgba(255,236,170,.34)'; g.beginPath();
  for (const c of C) { const cs = Math.cos(c.h), sn = Math.sin(c.h), p = (a, b) => [c.x + a * cs - b * sn, c.y + a * sn + b * cs]; g.moveTo(...p(3, -1)); g.lineTo(...p(18, -4.5)); g.lineTo(...p(18, 4.5)); g.lineTo(...p(3, 1)); g.closePath(); } g.fill();
  const r = Math.max(0.6, 1 / z); g.fillStyle = '#fff6d2'; for (const c of C) g.fillRect(c.x + Math.cos(c.h) * 3.2 - r, c.y + Math.sin(c.h) * 3.2 - r, r * 2, r * 2);
  g.fillStyle = '#ff5140'; for (const c of C) g.fillRect(c.x - Math.cos(c.h) * 3.2 - r * 0.7, c.y - Math.sin(c.h) * 3.2 - r * 0.7, r * 1.4, r * 1.4);
  g.globalAlpha = 1;
}
/* Uhrzeile: Uhrzeit, Verkehrskurve des Tages, was gerade los ist */
let clockKey = '';
function clockNow() {
  const h = G.clock(), m = Math.floor(h * 60 / 5) * 5, key = G.weekday() + '|' + m; if (key === clockKey) return; clockKey = key;
  const we = G.isWeekend(), ru = G.rush();
  $('ctime').textContent = DAYS[G.weekday()].slice(0, 2) + ' ' + String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  $('cwhat').textContent = ru === 'frueh' ? 'Frühverkehr' : ru === 'heim' ? 'Heimverkehr' : G.isNight() ? 'Nacht, wenig los' : we ? 'Wochenende' : 'Tagverkehr';
  const c = $('cday'), w = c.clientWidth, t = c.clientHeight, q = Math.min(3, devicePixelRatio || 1); if (!w) return; c.width = w * q; c.height = t * q; const g = c.getContext('2d'); g.scale(q, q);
  const n = 48, bw = w / n; for (let i = 0; i < n; i++) { const f = flowAt((i + 0.5) / 2, we), k = Math.max(2, f / 2 * (t - 3)); g.fillStyle = f > 1.4 ? '#d98a14' : i < 10 || i >= 44 ? '#5d6f9c' : '#a9bdd6'; g.fillRect(i * bw, t - k, bw - 0.8, k); }
  g.fillStyle = '#c1261c'; g.fillRect(h / 24 * w - 1, 0, 2, t);
}
function isle(g, i) { g.fillStyle = COL.edge; g.beginPath(); g.arc(i.x, i.y, i.r + 0.6, 0, 7); g.fill(); g.fillStyle = i.mini ? '#d9d2bd' : '#a5c083'; g.beginPath(); g.arc(i.x, i.y, i.r - 0.6, 0, 7); g.fill(); if (!i.mini && i.r > 6) { g.fillStyle = '#7d9f58'; for (let k = 0; k < (i.r > 20 ? 7 : 1); k++) { const a = k * 2.4, d = k ? i.r * 0.55 : 0; g.beginPath(); g.arc(i.x + Math.cos(a) * d, i.y + Math.sin(a) * d, Math.min(5.5, i.r * 0.4), 0, 7); g.fill(); } } }
function signals(g, J, b) { stops(g, J, b); if (J.phases) WVIEW.lights(g, J, b, J.thumb ? 1 : cam.z); }
function stops(g, J, b) { /* Haltelinien */
  if (!J.phases) return; const x0 = J.x * CELL, y0 = J.y * CELL;
  for (const s of nodeGfx(J).stops) { if (s.z !== b) continue; g.save(); g.translate(x0 + s.x, y0 + s.y); g.rotate(s.h); g.fillStyle = COL.line; g.fillRect(-0.4, -LW / 2 + 0.3, 0.9, LW - 0.6); g.restore(); }
}
function drawCars(g, L, z) {
  if (!L) return;
  if (z < 0.45) { /* Übersicht: ein Strich je Auto, nach Farbe gebündelt */
    const by = new Map(); for (const c of L) { let p = by.get(c.col); if (!p) by.set(c.col, p = new Path2D()); const l = c.len ? 5 : 3.6, x = Math.cos(c.h) * l, y = Math.sin(c.h) * l; p.moveTo(c.vx - x, c.vy - y); p.lineTo(c.vx + x, c.vy + y); }
    g.lineCap = 'butt'; g.lineWidth = 3.8; for (const [k, p] of by) { g.strokeStyle = k; g.stroke(p); } return;
  }
  for (const c of L) {
    const cs = Math.cos(c.h), sn = Math.sin(c.h), l = c.len ? 9 : 6.4, w = c.len ? 3.3 : 3;
    g.save(); g.transform(cs, sn, -sn, cs, c.vx, c.vy); if (c.tilt) g.rotate(c.tilt); if (c.len) g.translate(-1.3, 0);
    if (z > 1) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-l / 2 + 0.5, -w / 2 + 0.7, l, w); }
    g.fillStyle = c.len ? '#e9e6dc' : c.col; g.fillRect(-l / 2, -w / 2, l, w);
    if (c.len) { g.fillStyle = c.col; g.fillRect(l / 2 - 2.2, -w / 2, 2.2, w); }
    else if (z > 0.9) { g.fillStyle = 'rgba(20,30,40,.75)'; g.fillRect(0.5, -w / 2 + 0.4, 1.3, w - 0.8); g.fillRect(-2.5, -w / 2 + 0.4, 0.9, w - 0.8); }
    g.restore();
  }
}
function tag(g, x, y, z, txt, bg, fg, border, size = 12) {
  g.save(); g.translate(x, y); g.scale(1 / z, 1 / z); g.font = `700 ${size}px "DIN Alternate","Bahnschrift","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif`; const w = g.measureText(txt).width + 14, h = size + 9;
  g.fillStyle = border; g.beginPath(); g.roundRect(-w / 2 - 1.5, -h / 2 - 1.5, w + 3, h + 3, 5); g.fill(); g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 4); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 1); g.restore();
}
function overlay(g, z, V, Ns) {
  /* Ortsschilder: die größten zuerst, was sich überdecken würde, bleibt in der Übersicht weg */
  const fs = z < 0.13 ? 8 : z < 0.3 ? 9 : 12, seen = [];
  for (const t of G.towns.filter(t => t.on).sort((a, b) => b.pop - a.pop)) { const x = t.x * CELL + 20, y = (t.y - (t.w === 1 ? 6.2 : 4.6)) * CELL, w = (t.name.length * fs * 0.62 + 18) / z, h = (fs + 13) / z; if (seen.some(q => Math.abs(q[0] - x) < (q[2] + w) / 2 && Math.abs(q[1] - y) < h)) continue; seen.push([x, y, w]); if (x > V[0] - w && x < V[2] + w && y > V[1] - h && y < V[3] + h) tag(g, x, y, z, t.name, '#ffcf1f', '#111', '#111', fs); }
  if (z > 0.45) for (const y of YARDS) { const p = G.market.at[y.id]; if (p) tag(g, p.x * CELL, p.y * CELL - 24, z, y.short, '#e8690b', '#fff', '#fff', 11); }
  if (tool === 'green') G.towns.forEach((t, i) => t.on && tag(g, t.x * CELL + 20, (t.y - (t.w === 1 ? 6.2 : 4.6)) * CELL + 24 / z, z, `Grün ${G.green[i]} %`, GRUEN.color(G.green[i]), '#fff', '#fff', 13));
  for (const q of G.riots) tag(g, q.x * CELL, q.y * CELL - 26 / z, z, `Aufstand · ${Math.ceil(q.left)} s`, '#c1261c', '#fff', '#fff', 13);
  HUBUI.over(g, G, z, V, sel, tag);
  for (const q of G.gates) { const on = G.level >= 2; tag(g, (q.x + DX[q.d] * 0.6) * CELL, (q.y + DY[q.d] * 0.6) * CELL, z, on ? (G.gateOn(q) ? 'Fernverkehr ' : 'Anschließen: ') + q.name : 'Autobahn ' + q.name + ' ab ' + LEVELS[2].name, on ? '#1a4f96' : '#7f8a94', '#fff', '#fff', 11); }
  WVIEW.labels(g, G, z, tag); BVIEW.flashes(g, G, z, tag); if (guide) { if (last > guide.end) guide = null; else BVIEW.guide(g, guide, z, last / 1000, tag); }
  /* Stellen ohne Anschluss */
  for (const J of Ns) if ((J.type === 'bruecke' && !J.place || J.type === 'tunnelx') && J.arms.filter(Boolean).length === 3) tag(g, J.x * CELL, J.y * CELL, z, G.net.stack(J.x, J.y) ? 'Kein Anschluss: Straße endet hier' : 'Kein Anschluss: Dreieck oder Raute nötig', '#c1261c', '#fff', '#fff', 11);
  if (z > 0.35) for (const b of G.b.values()) if (!b.acc && b.x * CELL > V[0] && b.x * CELL < V[2] && b.y * CELL > V[1] && b.y * CELL < V[3]) tag(g, b.x * CELL, b.y * CELL - 12, z, '!', '#c1261c', '#fff', '#fff', 12);
  for (const p of pops) { p.t += 0.016; g.globalAlpha = Math.max(0, 1 - p.t); tag(g, p.x, p.y - p.t * 26 / z, z, '+' + p.q.toFixed(1).replace('.', ','), '#2f7d4a', '#fff', '#fff', 11); } g.globalAlpha = 1; pops = pops.filter(p => p.t < 1);
  if (draft && draft.cells.length) {
    const ok = !draft.pl.err && G.can(draft.pl.cost); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = ok ? 'rgba(26,79,150,.72)' : 'rgba(193,38,28,.72)'; g.lineWidth = half(cls) * 2; if (mode < 0) { g.lineCap = 'butt'; g.setLineDash([9, 6]); } g.beginPath(); draft.cells.forEach(([x, y], i) => i ? g.lineTo(x * CELL, y * CELL) : g.moveTo(x * CELL, y * CELL)); if (draft.cells.length === 1) g.lineTo(draft.cells[0][0] * CELL + 0.1, draft.cells[0][1] * CELL); g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
    const e = draft.cells[draft.cells.length - 1], m = 62 / z; if (draft.cells.length > 1 && (draft.pl.err || draft.pl.n)) tag(g, Math.max(V[0] + m, Math.min(V[2] - m, e[0] * CELL)), Math.max(V[1] + 140 / z, e[1] * CELL - 58 / z), z, draft.pl.err ? 'Geht hier nicht' : price(draft.pl.cost), ok ? '#1a4f96' : '#c1261c', '#fff', '#fff', 14);
  }
  if (ghost) {
    const R = T[ghost.type].R, hh = (R + 0.5) * CELL, x = ghost.x * CELL, y = ghost.y * CELL, ok = !ghost.pl.err && G.can(ghost.pl.cost);
    g.save(); g.translate(x, y); g.fillStyle = ok ? 'rgba(255,255,255,.55)' : 'rgba(193,38,28,.28)'; g.strokeStyle = ok ? '#1a4f96' : '#c1261c'; g.lineWidth = 2.5 / z; g.beginPath(); g.roundRect(-hh, -hh, hh * 2, hh * 2, 6); g.fill(); g.stroke(); drawNode(g, ghost.J); g.restore();
  }
  for (const b of G.blocks.list) { const p = G.blocks.point(b), q = HIN.BLOCKS[b.kind]; tag(g, p.x, p.y - 12 - 16 / z, z, z > 0.45 ? q.name : '!', '#d98a14', '#fff', '#fff', 12); }
  if (sel && sel.X) { g.strokeStyle = '#ffcf1f'; g.lineWidth = 3 / z; g.strokeRect(sel.X.px - 20, G.rail.y * CELL - 20, 40, 40); }
  if (sel && sel.J && !sel.J.dead) { const J = sel.J; g.strokeStyle = '#ffcf1f'; g.lineWidth = 3 / z; g.beginPath(); g.roundRect(J.x * CELL - J.H, J.y * CELL - J.H, J.H * 2, J.H * 2, 6); g.stroke(); }
}
/* Verkehrszeichen an den Zufahrten */
function signs(g, J) {
  if (T[J.type].group !== 'grade' || J.phases) return;
  for (let a = 0; a < 4; a++) {
    if (!J.arms[a]) continue; const l = (a - J.rot + 4) % 4, ring = T[J.type].sign === '215';
    let k = null; if (['vorfahrt', 'versatz'].includes(J.type)) k = l % 2 ? 'tri' : 'dia'; else if (J.type === 'stopp') k = l % 2 ? 'stop' : 'dia'; else if (J.type === 'abknick') k = l === 1 || l === 2 ? 'dia' : 'tri'; else if (ring) k = 'tri'; else if (J.type === 'rvl' && J.thumb) k = 'x'; if (!k) continue;
    const d = Math.min(J.H, ring && T[J.type].R ? 48 : T[J.type].R ? 34 : 99) + 1.5, o = half(J.arms[a]) + 4, x = DX[a] * d + DY[a] * o, y = DY[a] * d - DX[a] * o;
    g.save(); g.translate(x, y); g.lineWidth = 1; g.lineJoin = 'round';
    if (k === 'dia') { g.rotate(Math.PI / 4); g.fillStyle = '#fff'; g.fillRect(-2.7, -2.7, 5.4, 5.4); g.fillStyle = '#ffc61a'; g.fillRect(-1.8, -1.8, 3.6, 3.6); }
    else if (k === 'stop') { g.fillStyle = '#c1261c'; g.strokeStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = (i + 0.5) * Math.PI / 4; g.lineTo(3.4 * Math.cos(q), 3.4 * Math.sin(q)); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-2, -0.7, 4, 1.4); }
    else { const f = k === 'x' ? -1 : 1; g.fillStyle = '#fff'; g.strokeStyle = '#c1261c'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-3.4, -2.6 * f); g.lineTo(3.4, -2.6 * f); g.lineTo(0, 3.2 * f); g.closePath(); g.fill(); g.stroke(); if (k === 'x') { g.strokeStyle = '#111'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-0.9, -0.2); g.lineTo(0.9, 1.7); g.moveTo(0.9, -0.2); g.lineTo(-0.9, 1.7); g.stroke(); } }
    g.restore();
    if (k === 'tri' && !ring || k === 'stop') { const w = half(J.arms[a]) - 0.6, e = Math.min(J.H, T[J.type].R ? 18 : 99) - 1; if (!T[J.type].R) { g.strokeStyle = COL.line; g.lineWidth = k === 'stop' ? 1.1 : 0.9; if (k === 'tri') g.setLineDash([1.4, 1]); g.beginPath(); g.moveTo(DX[a] * e, DY[a] * e); g.lineTo(DX[a] * e + DY[a] * w, DY[a] * e - DX[a] * w); g.stroke(); g.setLineDash([]); } }
  }
}
function drawThumb(g, J) {
  const R = T[J.type].R; J.thumb = true;
  if (!R) for (let a = 0; a < 4; a++) if (J.arms[a]) { const L = 60, w = half(J.arms[a]) * 2; for (const [c, k] of [[COL.edge, w + 1.6], [COL.asp[0], w]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(DX[a] * (J.H - 1), DY[a] * (J.H - 1)); g.lineTo(DX[a] * L, DY[a] * L); g.stroke(); } g.strokeStyle = COL.line; g.lineWidth = 0.6; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(DX[a] * J.H, DY[a] * J.H); g.lineTo(DX[a] * L, DY[a] * L); g.stroke(); g.setLineDash([]); }
  drawNode(g, J);
  if (J.type === 'abknick') { g.strokeStyle = '#ffc61a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-24, 0); g.quadraticCurveTo(0, 0, 0, 24); g.stroke(); }
  signs(g, J); if (J.phases) for (let b = 0; b < 5; b++) signals(g, J, b);
}
function drawNode(g, J) {
  const q = nodeGfx(J); g.lineCap = 'butt'; g.lineJoin = 'round';
  for (let b = 0; b <= q.top; b++) if (q.band[b]) { if (b) { g.save(); g.translate(3, 4); g.strokeStyle = 'rgba(25,30,30,.2)'; g.lineWidth = LW + 1.6; g.stroke(q.band[b].p); g.restore(); } g.strokeStyle = b ? COL.bridge : COL.edge; g.lineWidth = LW + 2.6; g.stroke(q.band[b].p); g.strokeStyle = COL.asp[Math.min(4, b)]; g.lineWidth = LW + 0.8; g.stroke(q.band[b].p); }
  for (const i of J.islands) if (!i.over) isle(g, i);
}
const thumbs = {};
function thumb(id) {
  if (thumbs[id]) return thumbs[id]; const t = T[id], a = t.group === 'grade' ? (['kreisel2', 'turbo', 'ampelkreisel', 'ampelspur'].includes(id) ? [2, 2, 2, 2] : [1, 1, 1, 1]) : t.group === 'exit' ? [3, 1, 3, 1] : id === 'quadrant' ? [2, 1, 2, 1] : t.arms === 3 ? [3, 3, 3, 0] : id === 'bruecke' ? [2, 1, 2, 1] : [3, 3, 3, 3];
  const J = KP.build(id, a, 0, false); J.x = J.y = 0; J.ph = 0; J.clear = 0; return thumbs[id] = J;
}

/* ---------- Kamera und Eingabe ---------- */
let maxDpr = 2.5, lag = 16;
function resize() { dpr = Math.min(maxDpr, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = vw * dpr; cv.height = vh * dpr; clockKey = ''; clamp(); }
const minZ = () => Math.max(0.04, Math.min(vw / (W * CELL), vh / (H * CELL)) * 0.95);
function clamp() { cam.z = Math.max(minZ(), Math.min(5, cam.z)); cam.x = Math.max(0, Math.min(W * CELL, cam.x)); cam.y = Math.max(0, Math.min(H * CELL, cam.y)); }
const world = (x, y) => [(x - vw / 2) / cam.z + cam.x, (y - vh / 2) / cam.z + cam.y];
const cell = (x, y) => { const [a, b] = world(x, y); return [Math.round(a / CELL), Math.round(b / CELL)]; };
const ptr = new Map(); let pinch = null, moved = 0, down = null;
cv.addEventListener('pointerdown', e => {
  try { cv.setPointerCapture(e.pointerId); } catch (_) {} ptr.set(e.pointerId, [e.clientX, e.clientY]); closeSheet();
  if (ptr.size === 2) { draft = null; draftInfo(); const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z, w: world((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; down = null; return; }
  if (ptr.size > 2) return;
  moved = 0; guide = null; down = { x: e.clientX, y: e.clientY, t: performance.now(), pan: tool === 'hand' || tool === 'toll' || tool === 'mat' || tool === 'raze' || tool === 'green' || tool === 'extra' || tool === 'buero' || e.button === 1 || e.button === 2 };
  if (tool === 'road' && !down.pan) { const c = snap(cell(e.clientX, e.clientY)); draft = { cells: [c], pl: { cost: 0, n: 0, E: [], razed: new Set() } }; $('toast').className = ''; draftInfo(); }
  if (tool === 'node' && ghost) { const [x, y] = cell(e.clientX, e.clientY), R = Math.max(0.6, T[ghost.type].R + 0.5); down.pan = !(Math.abs(x - ghost.x) <= R && Math.abs(y - ghost.y) <= R); down.off = [x - ghost.x, y - ghost.y]; }
});
/* Beginn einer Straße in einem großen Knoten auf dessen nächsten Arm ziehen */
function snap([x, y]) {
  x = Math.max(0, Math.min(W - 1, x)); y = Math.max(0, Math.min(H - 1, y)); const p = G.net.owner.get(y * W + x); if (!p) return [x, y];
  const R = T[p.type].R, dx = x - p.x, dy = y - p.y; return Math.abs(dx) >= Math.abs(dy) ? [p.x + Math.sign(dx || 1) * R, p.y] : [p.x, p.y + Math.sign(dy) * R];
}
cv.addEventListener('pointermove', e => {
  if (!ptr.has(e.pointerId)) return; const o = ptr.get(e.pointerId), n = [e.clientX, e.clientY]; ptr.set(e.pointerId, n);
  if (pinch && ptr.size >= 2) { const [a, b] = [...ptr.values()], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; cam.z = pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d; clamp(); cam.x = pinch.w[0] - (mx - vw / 2) / cam.z; cam.y = pinch.w[1] - (my - vh / 2) / cam.z; clamp(); return; }
  if (!down) return; moved += Math.hypot(n[0] - o[0], n[1] - o[1]);
  if (draft) { extend(cell(n[0], n[1])); return; }
  if (tool === 'node' && ghost && !down.pan) { const [x, y] = cell(n[0], n[1]); if (moved > 8) moveGhost(x - down.off[0], y - down.off[1]); return; }
  if (moved > 6) { cam.x -= (n[0] - o[0]) / cam.z; cam.y -= (n[1] - o[1]) / cam.z; clamp(); }
});
/* Straße oder Kreuzung am Bildrand: die Karte läuft mit */
function edgePan(dt) {
  if (!down || down.pan || pinch || moved < 30 || !(draft || tool === 'node' && ghost)) return; const [x, y] = ptr.values().next().value, m = 40, hi = 124, lo = $('tools').getBoundingClientRect().top - 24;
  const vx = x < m ? x - m : x > vw - m ? x - vw + m : 0, vy = y < hi ? Math.max(-m, y - hi) : y > lo ? Math.min(m, y - lo) : 0; if (!vx && !vy) return;
  cam.x += vx * 7 * dt / cam.z; cam.y += vy * 7 * dt / cam.z; clamp(); const [a, b] = cell(x, y); if (draft) extend([a, b]); else moveGhost(a - down.off[0], b - down.off[1]);
}
function extend(to) {
  to = [Math.max(0, Math.min(W - 1, to[0])), Math.max(0, Math.min(H - 1, to[1]))]; const C = draft.cells; let [x, y] = C[C.length - 1]; if (x === to[0] && y === to[1]) return;
  const i = C.findIndex(c => c[0] === to[0] && c[1] === to[1]); if (i >= 0) C.length = i + 1;
  else for (let k = 0; k < 90 && (x !== to[0] || y !== to[1]); k++) { const dx = to[0] - x, dy = to[1] - y; if (Math.abs(dx) >= Math.abs(dy)) x += Math.sign(dx); else y += Math.sign(dy); const j = C.findIndex(c => c[0] === x && c[1] === y); if (j >= 0) C.length = j + 1; else C.push([x, y]); }
  draft.pl = G.planRoad(C, cls, mode); draftInfo();
}
function up(e) {
  if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if (pinch) { if (!ptr.size) pinch = null; down = null; return; }
  if (!down) return; const tap = moved < 10 && e.type === 'pointerup';
  if (draft) { const d = draft; draft = null; draftInfo(); if (e.type === 'pointerup') { if (d.cells.length > 1) commitRoad(d.pl); else if (tap) toast('Zieh mit dem Finger von Feld zu Feld.'); } }
  else if (tap) onTap(e.clientX, e.clientY); down = null;
}
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); const w = world(e.clientX, e.clientY); cam.z *= Math.exp(-e.deltaY * 0.0015); clamp(); cam.x = w[0] - (e.clientX - vw / 2) / cam.z; cam.y = w[1] - (e.clientY - vh / 2) / cam.z; clamp(); }, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());

const snapS = () => undo.push({ e: new Map(G.net.edges), l: new Map(G.net.lev), p: new Map([...G.net.placed].map(([k, v]) => [k, { ...v }])), b: new Map(G.b), w: new Map(G.walks), r: new Set(G.rail.under), k: new Set(G.parks), x: new Map(G.biz.ex), m: G.money, a: G.auto.length, j: G.works.snap() }) > 12 && undo.shift();
function doUndo() { const u = undo.pop(); if (!u) return; const cost = u.paid || 0; G.net.edges = u.e; for (const k of G.auto.slice(u.a)) if (!u.e.has(k)) u.e.set(k, 1); G.net.lev = u.l; G.net.placed = u.p; G.works.restore(u.j); G.rail.under = u.r; G.walks = u.w; G.parks = u.k; for (const [k, b] of u.b) if (!G.b.has(k)) G.b.set(k, b); for (const k of [...G.b.keys()]) if (G.net.surf(k % W, (k / W) | 0)) G.b.delete(k); G.biz.ex = u.x; G.biz.ver++; if (!G.sandbox) { G.money += cost; G.biz.book('bau', cost); } for (const [k, n] of u.used || []) G.market.stock[k] += n; G.changed(); for (const k of [...G.b.keys()]) if (G.net.owner.has(k)) G.b.delete(k); G.count(); sel = null; ghost = null; ctx(); toast('Rückgängig gemacht'); }
function spend(f) { snapS(); const m = G.money, st = { ...G.market.stock }; f(); undo[undo.length - 1].paid = m - G.money; undo[undo.length - 1].used = Object.keys(st).map(k => [k, st[k] - G.market.stock[k]]); hudNow(); store(); }
function commitRoad(pl) {
  if (pl.err) return toast(pl.err, 1); if (!pl.n) return; if (!G.can(pl.cost)) return toast(`Dafür fehlen ${price(pl.cost - G.money)}.`, 1);
  spend(() => started(G.buildRoad(pl))); if (cls > 1) { if (hint === 1) setHint(2); } buzz();
}
const started = j => TON.play('bau') || toast(`Baustelle eingerichtet, fertig in ${Math.ceil(j.left / G.works.pace(j))} s`);
const buzz = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (_) {} };
function moveGhost(x, y) { if (ghost.x === x && ghost.y === y) return; ghost.x = x; ghost.y = y; if (!ghost.turned) ghost.rot = G.bestRot(ghost.type, x, y); planGhost(); }
function planGhost() {
  const q = ghost, t = T[q.type]; q.pl = G.planJunction(q.type, q.x, q.y, q.rot, q.mir);
  let arms = G.net.inside(q.x, q.y) ? G.net.placedArms({ type: q.type, x: q.x, y: q.y, rot: q.rot }) : [1, 1, 1, 1]; if (!t.R && arms.filter(Boolean).length < 3) arms = [1, 1, 1, 1];
  q.J = KP.build(q.type, arms, q.rot, q.mir); ctx();
}
function onTap(px, py) {
  const [x, y] = cell(px, py), k = y * W + x; if (!G.net.inside(x, y)) return;
  if (tool === 'raze') { if (!G.works.at(x, y) && !G.net.road(x, y) && !G.net.owner.has(k) && !G.b.has(k) && !G.parks.has(k)) return; let r; spend(() => { r = G.removeAt(x, y); }); if (!r) { undo.pop(); toast('Das bleibt stehen.', 1); } else { buzz(); TON.play('weg'); } return; }
  if (tool === 'node') { if (!ghost) return openCatalog(); return moveGhost(x, y); }
  { const [wx, wy] = world(px, py), q = G.riots.find(r => Math.hypot(r.x * CELL - wx, r.y * CELL - wy) < 30 + 14 / cam.z); if (q) { sel = { riot: q }; return ctx(); } }
  { const [wx, wy] = world(px, py), r = Math.max(20, 26 / cam.z), b = G.blocks.list.find(b => { const p = G.blocks.point(b); return Math.hypot(p.x - wx, p.y - wy) < r || Math.hypot(p.x - wx, p.y - 12 - 16 / cam.z - wy) < r; }); if (b) { sel = { B: b }; return ctx(); } if (tool !== 'green' && y === G.rail.y && G.rail.X.has(x)) { sel = { X: G.rail.X.get(x) }; return ctx(); } }
  if (tool === 'green') return greenTap(px, py, x, y);
  { const [wx, wy] = world(px, py), r = Math.max(15, 20 / cam.z); let q = null, bd = r; for (const o of G.biz.at) { const d = Math.hypot(o.X - wx, o.Y - 6 - wy); if (d < bd) { bd = d; q = o; } } if (q) { sel = { E: q.e }; return ctx(); } }
  if (tool === 'extra') return extraTap(px, py);
  if (tool === 'hand' && G.market.yardAt(x, y)) return buero('mat');
  sel = null; { const [wx, wy] = world(px, py), r = Math.max(20, 26 / cam.z), b = G.blocks.list.find(b => { const p = G.blocks.point(b); return Math.hypot(p.x - wx, p.y - wy) < r || Math.hypot(p.x - wx, p.y - 12 - 16 / cam.z - wy) < r; }); if (b) { sel = { B: b }; return ctx(); } if (y === G.rail.y && G.rail.X.has(x)) { sel = { X: G.rail.X.get(x) }; return ctx(); } }
  const site = G.works.at(x, y); if (site) { sel = { W: site.id }; return ctx(); }
  const wp = world(px, py), car = cam.z > 1.1 && HUBUI.carAt(G, wp[0], wp[1], 13 / cam.z), hub = G.hubAt(x, y);
  if (car || hub) { sel = car ? { C: car } : { H: hub }; return ctx(); }
  const own = G.net.owner.get(k), J = own ? [...G.net.nodes.values()].find(n => n.place === own) : G.net.nodes.get(k);
  if (J && !T[J.type].hidden) sel = { J };
  else { const L = linkAt(px, py); if (L) sel = { L }; }
  ctx();
}
function linkAt(px, py) { const [wx, wy] = world(px, py); let bd = 22, r = null; for (const L of G.net.links) for (const p of L.P) { const d = Math.hypot(p.x - wx, p.y - wy); if (d < bd) { bd = d; r = L; } } return r; }
let gmode = 1; /* 1 Gehweg, 2 Allee, 'park' */
function greenTap(px, py, x, y) {
  sel = null; let pl; if (gmode === 'park') pl = G.planPark(x, y); else { const L = linkAt(px, py); pl = L ? G.planWalk(L, gmode) : { err: 'Tippe auf eine Straße.' }; }
  if (pl.err) { ctx(); return toast(pl.err, 1); } if (!G.can(pl.cost)) { ctx(); return toast(`Dafür fehlen ${price(pl.cost - G.money)}.`, 1); }
  spend(() => pl.E ? G.buildWalk(pl) : G.buildPark(pl)); buzz(); ctx(); toast(pl.E ? `${GRUEN.WALK[pl.lv]} gebaut, ${price(pl.cost)}` : `Park angelegt. ${G.towns[pl.t].name}: Grün ${G.green[pl.t]} %`);
}

function extraTap(px, py) {
  sel = null; const [wx, wy] = world(px, py), pl = G.biz.planExtra(extra, linkAt(px, py), wx, wy); ctx(); if (pl.err) return toast(pl.err, 1); if (!G.can(pl.cost)) return toast(`Dafür fehlen ${price(pl.cost - G.money)}.`, 1);
  spend(() => G.biz.addExtra(pl)); buzz(); TON.play('bau'); ctx(); toast(`${EXTRAS[extra].name} steht`); if (hint === 4) setHint(5);
}

/* ---------- Oberfläche ---------- */
let tt, shown = 0; const wait = [];
/* Meldungen aus dem Spielverlauf warten, bis die vorige gelesen ist; Antworten auf einen Fingertipp kommen sofort */
function say(t, bad, go, snd) { if (wait.length < 4) wait.push([t, bad, go, snd]); }
function nextSay() { if (!wait.length || performance.now() < shown || draft || !$('modal').hidden) return; const [t, bad, go, snd] = wait.shift(); if (snd) TON.play(snd); toast(t, bad, go, 1); }
function toast(t, bad, go, news) { const e = $('toast'), top = sheetOn || !$('modal').hidden; (top ? document.body : $('bar')).prepend(e); if (!$('plan').hidden) draftInfo(); e.textContent = t; e.className = 'on' + (top ? ' top' : '') + (bad ? ' bad' : '') + (go ? ' go' : ''); e.onclick = go ? () => { e.className = ''; go(); } : null; if (bad && !news) TON.play('nein'); const ms = go ? 5000 : 2000 + t.length * 28; shown = performance.now() + ms * 0.8; clearTimeout(tt); tt = setTimeout(() => { e.className = ''; }, ms); }
/* beim Ziehen: Preis und alles, was dranhängt, in einer festen Zeile unten */
function draftInfo() {
  const e = $('plan'), d = draft, on = d && d.cells.length > 1; e.hidden = !on; document.body.classList.toggle('busy', !!(d || ghost)); if (!on) return; const p = d.pl, miss = !p.err && !G.can(p.cost), h = p.razed ? p.razed.size : 0;
  e.className = p.err || miss ? 'bad' : ''; e.textContent = p.err || (!p.n ? 'Diese Straße gibt es hier schon.' : [`${p.n} km ${CLS[cls].name}`, price(p.cost), p.tu && `${p.tu} km Tunnel`, p.br && `Brücke für ${price(p.extra)}`, h && `${h} ${h > 1 ? 'Häuser' : 'Haus'} weg`, p.note, miss && `es fehlen ${price(p.cost - G.money)}`].filter(Boolean).join(' · '));
}
const el = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
function setTool(t) { tool = t; draft = null; draftInfo(); sel = null; if (t !== 'node') ghost = null; document.querySelectorAll('#tools [data-t]').forEach(b => { b.classList.toggle('on', b.dataset.t === t); b.setAttribute('aria-pressed', b.dataset.t === t); }); closeSheet(); ctx(); if (t === 'node' && !ghost) openCatalog(); if (t === 'buero') { BU.open(); if (hint === 3) setHint(4); } }
function buero(t) { setTool('buero'); BU.open(t); }
function ctx() {
  const c = $('ctx'); c.innerHTML = ''; draftInfo();
  if (tool === 'road') {
    const s = el('<div class="strip"></div>'); for (const i of [1, 2, 3, 4]) { const b = el(`<button class="${i === cls ? 'on' : ''}">${['', 'Straße', 'Hauptstraße', 'Autobahn', 'Autobahn 6‑spurig'][i]}<small>${G.roadPrice(i, CLS[i].cost)} T€/km</small></button>`); b.onclick = () => { cls = i; ctx(); }; s.append(b); }
    const h = el('<div class="strip lev"></div>'); for (const [m, n, t, p] of [[0, 'Ebenerdig', 'mit Kreuzung', 'M2 12h20M12 4v16'], [1, 'Drüber', 'Brücke, ' + G.roadPrice(cls, CLS[cls].bri) + ' T€/km', 'M2 16c5 0 5-8 10-8s5 8 10 8M12 13v7'], [-1, 'Drunter', 'Tunnel, ' + G.roadPrice(cls, CLS[cls].tun) + ' T€/km', 'M2 19h20M6 19v-5a6 6 0 0 1 12 0v5']]) { const b = el(`<button class="${m === mode ? 'on' : ''}" aria-pressed="${m === mode}"><svg viewBox="0 0 24 24"><path d="${p}"/></svg><span>${n}<small>${t}</small></span></button>`); b.onclick = () => { mode = m; ctx(); }; h.append(b); }
    c.append(h, s);
  } else if (sel && sel.riot && G.riots.includes(sel.riot)) {
    const q = sel.riot, cost = G.riotCost(), d = el(`<div class="card"><h3>Aufstand in ${G.towns[q.t].name}</h3><p>Zu viel Grün ist unter Asphalt verschwunden, jetzt sitzen die Leute auf der Straße. Ab ${GRUEN.RIOT} % Grün gehen sie sofort heim, gerade sind es ${G.green[q.t]} %.</p><div class="btns"></div></div>`), B = d.querySelector('.btns');
    const p = el(`<button class="btn go">Verhandeln${cost ? ' · ' + price(cost) : ''}</button>`), k = el('<button class="btn">Parks anlegen</button>'); p.disabled = !G.can(cost); p.onclick = () => { G.riotPay(q); undo = []; sel = null; ctx(); hudNow(); store(); }; k.onclick = () => { gmode = 'park'; setTool('green'); }; B.append(p, k); c.append(d);
  } else if (tool === 'green') {
    const s = el('<div class="strip"></div>'); for (const [m, n, t] of [[1, 'Gehweg', `${GRUEN.COST[1]} T€/km`], [2, 'Allee', `${GRUEN.COST[2]} T€/km`], ['park', 'Park', `${GRUEN.COST.park} T€`]]) { const b = el(`<button class="${m === gmode ? 'on' : ''}">${n}<small>${t}</small></button>`); b.onclick = () => { gmode = m; ctx(); }; s.append(b); }
    const i = el('<button>Übersicht<small>alle Orte</small></button>'); i.onclick = openGreen; s.append(i);
    c.append(el(`<div class="card" style="margin-bottom:6px"><p style="margin:0">${gmode === 'park' ? 'Tippe auf ein freies grünes Feld im Ort.' : gmode === 2 ? 'Tippe auf eine Straße. Gehweg mit Bäumen, bringt etwas Grün zurück.' : 'Tippe auf eine Straße. Wo Gehwege durchgehen, laufen die Leute kurze Wege.'}</p></div>`), s);
  } else if (sel && sel.E !== undefined && G.biz.ex.has(sel.E)) {
    const x = G.biz.ex.get(sel.E), q = EXTRAS[x.k], d = el(`<div class="card"><h3>${q.name}</h3><p>${q.text}</p><p>${x.k === 'pannen' ? `${x.n} Mal ausgerückt. Kostet` : `Hat ${price(x.got)} eingebracht und kostet`} ${price(q.day)} am Tag.${x.k === 'blitzer' && G.biz.habit(x) < 0.7 ? ' Inzwischen kennt ihn hier jeder. An einer neuen Stelle brächte er mehr.' : ''}</p><div class="btns"></div></div>`), B = d.querySelector('.btns');
    if (x.k === 'tafel') { const b = el('<button class="btn">Neuer Spruch</button>'); b.onclick = () => { x.ad++; if (cam.z < 1.6) { cam.z = 2; const o = G.biz.at.find(o => o.e === sel.E); cam.x = o.X; cam.y = o.Y; clamp(); } }; B.append(b); }
    const b = el('<button class="btn">Abbauen</button>'); b.onclick = () => { spend(() => G.biz.dropExtra(sel.E)); sel = null; ctx(); TON.play('weg'); }; B.append(b); c.append(d);
  } else if (tool === 'extra') {
    const s = el('<div class="strip pics"></div>'), t = EXTRAS[extra], n = G.biz.countOf(extra), lock = k => !G.sandbox && EXTRAS[k].lvl > G.level;
    for (const k in EXTRAS) { const b = el(`<button class="${k === extra ? 'on' : ''} ${lock(k) ? 'lock' : ''}"><span>${EXTRAS[k].name}<small>${lock(k) ? LEVELS[EXTRAS[k].lvl].name : EXTRAS[k].cost + ' T€'}</small></span></button>`); b.prepend(BVIEW.icon(k, 34)); b.onclick = () => { extra = k; ctx(); }; s.append(b); }
    c.append(el(`<div class="card" style="margin-bottom:6px"><p style="margin:0">${t.text} ${lock(extra) ? `Gibt es ab Stufe „${LEVELS[t.lvl].name}“.` : `<b>${G.sandbox ? 'Tippe auf eine Straße.' : `Tippe auf eine Straße. ${n} von ${t.max(G.level)} stehen.`}</b>`}</p></div>`), s);
  } else if (tool === 'raze') c.append(el('<div class="card"><p style="margin:0">Tippe auf Straßen, Kreuzungen oder Häuser, um sie abzureißen.</p></div>'));
  else if (tool === 'node' && ghost) {
    const t = T[ghost.type], pl = ghost.pl, no = pl.err || (!G.can(pl.cost) ? `Dafür fehlen ${price(pl.cost - G.money)}.` : '');
    const d = el(`<div class="card"><h3>${t.name}</h3><p class="${no ? 'err' : ''}">${no || (pl.kill.length ? `Achtung: Das kappt ${pl.kill.length} ${pl.kill.length > 1 ? 'Straßen' : 'Straße'}. ` : '') + (pl.razed.size ? `Ziehen zum Verschieben. ${pl.razed.size} ${pl.razed.size > 1 ? 'Häuser müssen' : 'Haus muss'} weichen.` : 'Antippen oder ziehen zum Verschieben.') + (pl.tun ? ` Bahntunnel ${price(pl.tun)} inklusive.` : '')}</p>${matLine(pl)}<div class="btns"></div></div>`), B = d.querySelector('.btns');
    const add = (n, f, k = '', dis) => { const b = el(`<button class="btn ${k}">${n}</button>`); b.disabled = !!dis; b.onclick = f; B.append(b); };
    add('✕', () => { ghost = null; openCatalog(); ctx(); }); if (t.rot) add('Drehen', () => { ghost.turned = true; ghost.rot = (ghost.rot + (t.rot === 2 ? 1 : 1)) % 4; planGhost(); }); if (t.mir) add('Spiegeln', () => { ghost.mir = !ghost.mir; planGhost(); });
    add(pl.err ? 'Bauen' : 'Bauen · ' + price(pl.cost), () => { const p = ghost.pl; spend(() => started(G.buildJunction(p))); buzz(); ghost = null; setTool('hand'); if (hint === 2) setHint(3); }, 'go', no); c.append(d);
  } else if (sel && sel.B && !sel.B.gone) {
    const b = sel.B, q = HIN.BLOCKS[b.kind], d = el(`<div class="card"><h3>${q.name}</h3><p>${{ herd: 'Die Schafe ziehen gleich von allein weiter.', tree: 'Der Baum liegt quer. Irgendwann räumt ihn die Feuerwehr weg, mit Geld geht es sofort.', car: 'Hier geht nichts mehr. Der Abschleppwagen kommt, wenn du ihn bezahlst, sofort.', van: '„Bin gleich wieder weg.“ Ein Strafzettel hilft.' }[b.kind]}</p><div class="btns"></div></div>`), a = el(`<button class="btn go">${q.act}${q.cost ? ' · ' + price(q.cost) : ''}</button>`);
    a.disabled = !G.can(q.cost); a.onclick = () => { if (!b.gone) { G.pay(q.cost); G.blocks.clear(b); buzz(); } sel = null; hudNow(); ctx(); }; d.querySelector('.btns').append(a); c.append(d);
  } else if (sel && sel.X && G.rail.X.get(sel.X.x) === sel.X) {
    const X = sel.X, d = el(`<div class="card"><h3>Bahnübergang</h3><p>Die Schranken sind ${Math.round(100 * X.ts / Math.max(1, X.t))} % der Zeit zu. Legst du die Bahn tiefer, fahren die Autos ohne Halt darüber.</p><div class="btns"></div></div>`), n = HIN.COST[HIN.BRIDGE], a = el(`<button class="btn go">Bahn tieferlegen · ${price(n)}</button>`);
    a.disabled = !G.can(n); a.onclick = () => { spend(() => { G.pay(n); G.rail.lower(X.x, G.net); }); sel = null; ctx(); buzz(); toast('Freie Fahrt über die Bahn'); }; d.querySelector('.btns').append(a); c.append(d);
  } else if (sel && sel.W) {
    const j = G.works.jobs.find(q => q.id === sel.W); if (!j) return;
    const d = el(`<div class="card"><h3>Baustelle: ${j.kind === 'road' ? `${CLS[j.pl.cls].name}, ${j.pl.E.length} km` : T[j.pl.type].name}</h3><p id="sitet"></p><div class="btns"></div></div>`), B = d.querySelector('.btns');
    if (j.rate === 1) { const p = G.works.rushCost(j), b = el(`<button class="btn go">Sonderschicht · ${price(p)}</button>`); b.disabled = !G.can(p); b.onclick = () => { if (!G.works.jobs.includes(j)) return; G.works.rush(j); hudNow(); ctx(); buzz(); }; B.append(b); }
    const b = el('<button class="btn">Abbrechen</button>'); b.onclick = () => { if (!G.works.jobs.includes(j)) return; spend(() => G.works.cancel(j)); sel = null; ctx(); toast('Abgebrochen, die Hälfte gibt es zurück'); }; B.append(b); c.append(d); siteNow();
  } else if (sel && sel.H) c.append(el(`<div class="card"><h3>${sel.H.name}</h3><p>${HUBUI.hubText(G, sel.H)}</p></div>`));
  else if (sel && sel.C && !sel.C.gone) {
    const q = sel.C, L = q.D.L, d = el(`<div class="card"><h3>${G.carTitle(q)}</h3><p>Von: ${G.placeName(q.info.a)}<br>Nach: ${G.placeName(q.to)}<br>${q.paid > 0.05 ? `Hat schon ${Math.round(q.paid * 100) / 100} T€ Maut gezahlt.`.replace('.', ',') : 'Fährt bisher mautfrei.'}</p><div class="btns"></div></div>`);
    const b = el('<button class="btn">Zur Straße</button>'); b.onclick = () => { sel = L.dead ? null : { L }; ctx(); }; d.querySelector('.btns').append(b); c.append(d);
  } else if (sel && sel.J && !sel.J.dead) {
    const J = sel.J, t = T[J.type], w = J.wait / Math.max(1, J.served || 0), d = el(`<div class="card"><h3>${t.name}</h3><p>${t.text}</p><p>${J.served || 0} Fahrzeuge durchgefahren, im Schnitt ${w.toFixed(1).replace('.', ',')} s gewartet.</p><p>${dangerText(J)}</p><div class="btns"></div></div>`), B = d.querySelector('.btns');
    const b = el('<button class="btn go">Umbauen</button>'); b.onclick = () => { const at = [J.x, J.y]; setTool('node'); openCatalog(at); }; B.append(b);
    if (J.phases && J.place) { const r = el('<button class="btn">Ampel einstellen</button>'); r.onclick = () => openSignal(J); B.append(r); }
    if (J.place && t.rot && !t.R) { const r = el('<button class="btn">Vorfahrt drehen</button>'); r.onclick = () => { spend(() => { J.place.rot = (J.place.rot + 1) % 4; G.changed(); }); sel = { J: [...G.net.nodes.values()].find(n => n.place === J.place) }; ctx(); }; B.append(r); }
    if (J.place && BVIEW.isle(J)) { const r = el(`<button class="btn">${J.place.art ? 'Andere Kunst' : 'Kunst aufstellen'}</button>`); r.onclick = () => openArt(J.place); B.append(r); }
    c.append(d);
  } else if (sel && sel.L && !sel.L.dead) {
    const L = sel.L, km = L.seq.length - 1, kb = L.lv.filter(l => l < 0).length, d = el(`<div class="card"><h3>${CLS[L.cls].name}, ${km} km${kb ? `, davon ${kb} km Tunnel` : L.br ? ', mit Brücke' : ''}</h3><p>${L.cls > 1 ? `Bisher ${fmt(L.d[0].paid + L.d[1].paid)} Maut eingenommen.` : 'Mautfrei. Baust du sie aus, zahlen alle, die hier fahren.'} Gerade ${L.d.reduce((a, q) => a + q.lanes.reduce((x, l) => x + l.length, 0), 0)} Fahrzeuge${HUBUI.goals(G, L) ? ', Ziele: ' + HUBUI.goals(G, L) : ''}. ${flows(L)}${G.biz.mine(L) ? ` Zustand ${Math.round(L.cond * 100)} %.` : ''}</p><div class="btns"></div></div>`), B = d.querySelector('.btns');
    if (G.biz.mine(L) && G.biz.fixCost(L) >= 2) { const n = G.biz.fixCost(L), b = el(`<button class="btn">Neue Decke · ${price(n)}</button>`); b.disabled = !G.can(n); b.onclick = () => { spend(() => G.biz.fix(L)); TON.play('bau'); ctx(); toast('Frisch asphaltiert'); }; B.append(b); }
    for (const n of [L.cls + 1, L.cls + 2]) if (n <= 4 && n - L.cls <= 2) { const pl = G.planRoad(L.seq, n); if (pl.err || !pl.n) continue; const b = el(`<button class="btn ${n === L.cls + 1 ? 'go' : ''}">${CLS[n].name} · ${price(pl.cost)}</button>`); b.disabled = !G.can(pl.cost); b.onclick = () => { spend(() => started(G.buildRoad(pl))); sel = null; ctx(); buzz(); if (hint === 1) setHint(2); }; B.append(b); }
    c.append(d);
  }
}
const flowOf = D => Math.min(1, D.fr / D.tt), flows = L => { const q = Math.min(...L.d.map(flowOf)); return q > 0.62 ? 'Der Verkehr fließt.' : `${q > 0.36 ? 'Zäh' : '<b class="g2">Stau</b>'}: nur ${Math.round(q * 100)} % vom möglichen Tempo.`; };
function siteNow() {
  if (!sel || !sel.W) return; const j = G.works.jobs.find(q => q.id === sel.W), e = $('sitet'); if (!j) { sel = null; ctx(); return; }
  if (e) e.textContent = `Noch ${Math.ceil(j.left / G.works.pace(j))} s. ` + (G.isNight() ? 'Nachts ist wenig los, da wird doppelt so schnell gebaut.' : 'Nachts geht es doppelt so schnell.') + (j.rate > 1 ? ' Sonderschicht läuft.' : '');
}
function dangerText(J) {
  const l = G.works.level(J), n = G.works.count(J);
  return `Unfallgefahr <b class="g${l}">${Works.LEVEL[l]}</b>. ${n ? `Bisher ${n} ${n > 1 ? 'Unfälle' : 'Unfall'}.` : 'Bisher kein Unfall.'}` + (l === 2 ? ' Eine Ampel oder ein Kreisel entschärft das.' : '');
}
/* Grünzeiten je Phase */
function openSignal(J) {
  const s = openSheet('signal'), p = J.place; s.append(el('<h2>Ampel einstellen</h2>'), el('<p class="sub">So lange bleibt es höchstens grün, wenn die anderen schon warten. Gib der vollen Straße mehr Zeit.</p>'));
  J.phases.forEach((_, i) => {
    const r = el(`<div class="sl"><label><span>${WVIEW.phaseName(J, i)}</span><output></output></label><input type="range" min="4" max="40" step="1" value="${p.green && p.green[i] || 13}" aria-label="Grünzeit ${WVIEW.phaseName(J, i)}"></div>`), o = r.querySelector('output'), q = r.querySelector('input'), f = () => { o.textContent = q.value + ' s'; };
    f(); q.oninput = () => { p.green = p.green || J.phases.map(() => 13); p.green[i] = +q.value; f(); }; s.append(r);
  });
}
let sheetOn = null;
function openSheet(k) { sheetOn = k; $('sheet').hidden = false; $('sheetc').innerHTML = ''; $('sheetc').scrollTop = 0; return $('sheetc'); }
function closeSheet() { if (sheetOn) { sheetOn = null; $('sheet').hidden = true; if ($('toast').classList.contains('top')) $('toast').className = ''; } }
const CATS = [['grade', 'Stadt'], ['half', 'Brücken'], ['exit', 'Anschlussstellen'], ['tri', 'Dreiecke'], ['cross', 'Kreuze']];
function openCatalog(at, want) { /* want: diesen Typ gleich zeigen */
  if (want) cat = T[want].group; const s = openSheet('cat'), n = Object.keys(T).filter(i => !T[i].hidden), tabs = el('<div class="tabs"></div>');
  s.append(el(`<h2>Knotenpunkte</h2>`), el(`<p class="sub">${Object.keys(G.stamps).length} von ${n.length} erprobt. Für jeden neuen Typ gibt es nach 40 Fahrzeugen eine Prämie.</p>`), tabs); const grid = el('<div class="grid"></div>'); s.append(grid);
  for (const [k, t] of CATS) { const b = el(`<button class="${k === cat ? 'on' : ''}">${t} (${n.filter(i => T[i].group === k).length})</button>`); b.onclick = () => { cat = k; openCatalog(at); }; tabs.append(b); }
  for (const id of n) {
    const t = T[id]; if (t.group !== cat) continue; const lock = !G.sandbox && t.lvl > G.level;
    const b = el(`<button class="kn ${lock ? 'lock' : ''}"><canvas width="360" height="288"></canvas>${G.stamps[id] ? '<em>erprobt</em>' : ''}${t.exot ? '<em class="x">Exot</em>' : ''}<div><b>${t.name}</b><span>${lock ? 'Ab ' + LEVELS[t.lvl].name : t.cost ? price(G.nodePrice(id)) : 'kostenlos'}</span><br>${t.text}${t.group === 'tri' || t.group === 'cross' ? '' : ` <span>Unfallgefahr <b class="g${G.works.level(thumb(id))}">${Works.LEVEL[G.works.level(thumb(id))]}</b></span>`}</div></button>`);
    const g = b.querySelector('canvas').getContext('2d'), J = thumb(id), sc = T[id].R ? 144 / J.H * 0.98 : 144 / 27; g.translate(180, 144); g.scale(sc, sc); drawThumb(g, J);
    b.onclick = () => { if (lock) return toast(`Freigeschaltet ab Stufe „${LEVELS[t.lvl].name}“. Im Sandkasten ist alles offen.`); const c = at || focus(t); ghost = { type: id, x: c[0], y: c[1], rot: 0, mir: false }; ghost.rot = G.bestRot(id, c[0], c[1]); if (tool !== 'node') { const q = ghost; setTool('node'); ghost = q; } closeSheet(); if (t.R > 1) cam.z = Math.min(cam.z, vw / 300); else if (cam.z < 1) cam.z = 1; clamp(); cam.x = c[0] * CELL; cam.y = c[1] * CELL + 40 / cam.z; clamp(); planGhost(); };
    grid.append(b); if (id === want) { b.classList.add('on'); setTimeout(() => b.scrollIntoView({ block: 'center' }), 0); }
  }
}
function focus(t) { /* sinnvoller Startplatz in der Bildmitte */
  const c = [Math.round(cam.x / CELL), Math.round(cam.y / CELL)]; let b = c, bd = t.R ? 4 : 99; for (const J of G.net.nodes.values()) { if (J.type === 'ende' || J.type === 'pass' || J.arms.filter(Boolean).length < 3) continue; if (!t.R && T[J.type].R) continue; const d = Math.hypot(J.x - c[0], J.y - c[1]); if (d < bd) { bd = d; b = [J.x, J.y]; } } return b;
}
function openToll(s) {
  s.append(el('<p class="sub">Normale Straßen sind frei. Jeder Fahrer rechnet selbst: Spart die Mautstraße genug Zeit, zahlt er. Ist sie zu teuer, bleibt er im Stau auf der alten Straße.</p>'));
  for (const [k, n] of [[2, 'Hauptstraße'], [3, 'Autobahn']]) { const r = el(`<div class="sl"><label><span>${n}</span><output></output></label><input type="range" min="0" max="1.5" step="0.05" value="${G.tr.toll[k]}" aria-label="Maut ${n}"></div>`), o = r.querySelector('output'), i = r.querySelector('input'), f = () => { o.textContent = Math.round(i.value * 100) + ' ct/km'; }; f(); i.oninput = () => { G.tr.toll[k] = +i.value; if (k === 3) G.tr.toll[4] = +i.value; f(); }; s.append(r); }
  s.append(el(`<dl><dt>Einnahmen pro Minute</dt><dd id="t1"></dd><dt>Fernfahrten mit Maut</dt><dd id="t2"></dd><dt>Maut insgesamt</dt><dd id="t3"></dd></dl>`)); tollNow();
}
/* Material: Preise vergleichen, Meisterei wählen, auf Vorrat kaufen */
const matLine = pl => !pl.mat ? '' : `<p>Material ${price(pl.mat.mat)}${pl.mat.saved >= 1 ? `, dazu Vorrat im Wert von ${price(pl.mat.saved)} aus dem Lager` : ''}.</p>`;
const dez = n => n.toFixed(1).replace('.', ',');
let matUp = null;
function openMat(s) {
  const M = G.market, up = [];
  s.append(el('<p class="sub">Preise in T€ je Ladung. Fehlt beim Bauen etwas im Lager, liefert die blau markierte Meisterei zum Tagespreis. Tippe auf eine andere, um zu wechseln.</p>'));
  const news = el('<p class="news"></p>'), all = el('<button class="btn go wide">Überall die billigste nehmen</button>'); s.append(news, all); all.onclick = () => { M.pickBest(); matNow(); store(); };
  up.push(() => { news.textContent = [M.news, M.sale].filter(Boolean).map(n => n.text).join(' '); all.disabled = Object.keys(MAT).every(m => M.best(m) === M.pick[m]); });
  for (const m in MAT) {
    const c = el(`<section class="mat"><h3><span>${MAT[m].name}</span><small></small></h3><div class="yards"></div><div class="btns"></div></section>`), lager = c.querySelector('small'), Y = c.querySelector('.yards'), B = c.querySelector('.btns');
    for (const y of M.sellers(m)) {
      const b = el(`<button><span>${y.short}</span><b></b><small></small></button>`), [, p, d] = b.children; b.onclick = () => { M.pick[m] = y.id; matNow(); store(); }; Y.append(b);
      up.push(() => { const v = M.price(m, y.id), q = Math.round((v / MAT[m].price - 1) * 100), r = M.dir[y.id][m]; p.textContent = dez(v) + (r > 0.03 ? ' ▲' : r < -0.03 ? ' ▼' : ''); d.textContent = q ? `${q > 0 ? '+' : '−'}${Math.abs(q)} %` : 'normal'; b.className = (M.pick[m] === y.id ? 'on ' : '') + (M.best(m) === y.id ? 'best' : ''); b.setAttribute('aria-pressed', M.pick[m] === y.id); });
    }
    for (const n of [10, 1e9]) {
      const b = el('<button class="btn"></button>'); b.onclick = () => { const k = M.order(m, n); if (!k) return; buzz(); toast(`${k} Ladungen ${MAT[m].name} eingelagert`); hudNow(); matNow(); store(); }; B.append(b);
      up.push(() => { const k = Math.min(n, M.room(m)), v = k * M.price(m); b.textContent = !k ? 'Lager voll' : (n > 10 ? 'Voll: ' : '') + `${k} für ${price(v)}`; b.disabled = !k || !G.can(v); b.hidden = n > 10 && k <= 10; });
    }
    up.push(() => { lager.textContent = `Lager ${dez(M.stock[m])} von ${M.cap()}`; }); s.append(c);
  }
  matUp = () => up.forEach(f => f()); matNow();
}
function matNow() { if (sheetOn === 'mat') matUp(); }
function openGreen() {
  const s = openSheet('green'); s.append(el('<h2>Grünflächen</h2>'), el(`<p class="sub">Jede neue Straße frisst Grün, breite und große Knoten am meisten. Unter ${GRUEN.WARN} % wird gemurrt, unter ${GRUEN.RIOT} % gibt es Aufstände, die Straßen sperren. Tunnel kosten keins, vorhandene Straßen auszubauen kaum etwas. Parks und Alleen bringen welches zurück.</p>`));
  G.towns.forEach((t, i) => { if (!t.on) return; const v = G.green[i], r = el(`<div class="gr"><label><span>${t.name}</span><b style="color:${GRUEN.color(v)}">${v} %</b></label><div class="bar"><i style="width:${v}%;background:${GRUEN.color(v)}"></i><u style="left:${GRUEN.RIOT}%"></u></div>${G.riots.some(q => q.t === i) ? '<small>Aufstand läuft</small>' : v < GRUEN.RIOT ? `<small>Wut ${Math.min(100, Math.round(G.anger[i]))} %, bei 100 % wird gesperrt</small>` : ''}</div>`); s.append(r); });
  s.append(el(`<dl><dt>Parks</dt><dd>${G.parks.size}</dd><dt>Straßen mit Gehweg</dt><dd>${G.walks.size} km</dd><dt>Wege zu Fuß statt im Auto</dt><dd>${G.walked.toLocaleString('de-DE')}</dd></dl>`));
}
/* Kunst für den Kreisel */
function openArt(p) {
  const s = openSheet('art'), g = el('<div class="grid"></div>'); s.append(el('<h2>Kreiselkunst</h2>'), el('<p class="sub">Jeder Kreisel ab einer gewissen Größe braucht etwas in der Mitte, das keiner versteht. Die Leute gewöhnen sich daran und werden zufriedener.</p>'), g);
  for (const k in ART) { const a = ART[k], lock = a.proj && !G.biz.has(a.proj), b = el(`<button class="kn ${lock ? 'lock' : ''} ${p.art === k ? 'on' : ''}"><div><b>${a.name}</b><span>${lock ? 'Erst als Großprojekt bauen' : a.cost ? price(a.cost) : 'gehört dir schon'}</span><br>${a.text}</div></button>`); const c = BVIEW.icon(k, 92); b.prepend(c); b.disabled = lock;
    b.onclick = () => { if (p.art === k) return closeSheet(); if (!G.can(a.cost)) return toast(`Dafür fehlen ${price(a.cost - G.money)}.`, 1); spend(() => { G.pay(a.cost); p.art = k; }); G.biz.ver++; closeSheet(); ctx(); TON.play(k === 'gold' ? 'tusch' : 'fertig'); cam.x = p.x * CELL; cam.y = p.y * CELL; cam.z = Math.max(cam.z, 1.6); clamp(); if (k === 'gold' && !G.sandbox && !G.biz.proj.gold.seen) { G.biz.proj.gold.seen = 1; finale(); } else toast(`${a.name} steht`); }; g.append(b); }
}
function finale() { modal(`<div class="sign" style="font-size:25px">Straßenlegende</div><p>Da stehst du nun, in Gold, und alle fahren um dich herum. Mehr kann ein Mautmeister nicht erreichen.</p><p>${G.total.toLocaleString('de-DE', { maximumFractionDigits: 0 })} T€ Maut, ${G.trips.toLocaleString('de-DE')} Fahrten, ${G.biz.done} erledigte Aufträge und ${Object.keys(G.stamps).length} erprobte Knotenpunkte. So steht es an Tag ${G.biz.date() - 2} deiner Amtszeit.</p>`, [['Weiter regieren', null, 'go']]); }
/* Ausschnitt so wählen, dass alle Punkte zwischen Kopf- und Fußleiste passen */
function showAt(P) {
  closeSheet(); setTool('hand'); const xs = P.map(p => p.x * CELL), ys = P.map(p => p.y * CELL), w = Math.max(...xs) - Math.min(...xs) + 200, h = Math.max(...ys) - Math.min(...ys) + 200; cam.z = Math.max(minZ(), Math.min(1.1, vw / w, (vh - Math.min(300, vh * 0.4)) / h)); cam.x = (Math.max(...xs) + Math.min(...xs)) / 2; cam.y = (Math.max(...ys) + Math.min(...ys)) / 2; clamp(); guide = { pts: P, end: performance.now() + 9000 };
}
const BU = BUERO.make({
  G: () => G, el, price, toast, store, sheet: openSheet, spend, sound: n => TON.play(n), toll: openToll, mat: openMat, show: showAt,
  link: r => { showAt([r]); cam.z = Math.max(cam.z, 0.7); clamp(); if (!jams) $('jam').click(); if (!r.L.dead) { sel = { L: r.L }; ctx(); } },
  build: id => { setTool('node'); openCatalog(null, id); }, gold: () => { closeSheet(); setTool('hand'); toast('Tippe einen Kreisel mit Insel an und wähle „Kunst aufstellen“.'); },
});
$('green').onclick = e => { e.stopPropagation(); /* liegt in der Tafel, die sonst die Orte öffnet */ setTool('green'); openGreen(); };
function jump(t) { closeSheet(); setTool('hand'); cam.x = t.x * CELL; cam.y = t.y * CELL; cam.z = Math.max(vw / (17 * CELL), minZ()); clamp(); }
function openTowns() {
  const s = openSheet('towns'), L = G.towns.filter(t => t.on).sort((a, b) => b.pop - a.pop); s.append(el('<h2>Orte</h2>'), el(`<p class="sub">${G.pop.toLocaleString('de-DE')} Einwohner, ${G.tr.cars.length} Fahrzeuge unterwegs. ${L.length < G.towns.length ? 'Mit jeder Stufe kommen neue Orte dazu.' : 'Mehr Orte passen nicht auf die Karte.'} Antippen springt hin.</p>`)); const n = LEVELS[G.level + 1]; if (n) s.append(el(`<p class="news">Nächste Stufe ${n.name}: noch ${price(Math.max(0, n.need - G.total))} Maut</p>`));
  const d = el('<div class="towns"></div>'); s.append(d); const add = (n, i, f) => { const b = el(`<button><b>${n}</b><span>${i}</span></button>`); b.onclick = f; d.append(b); };
  add('Ganze Karte', 'Übersicht', () => { closeSheet(); setTool('hand'); cam = { x: W * CELL / 2, y: H * CELL / 2, z: minZ() }; clamp(); }); for (const t of L) add(t.name, t.pop.toLocaleString('de-DE') + ' Einw.', () => jump(t));
}
$('plate').onclick = () => sheetOn === 'bilanz' ? closeSheet() : buero('bilanz');
$('stats').onclick = () => sheetOn === 'towns' ? closeSheet() : openTowns();
function tollNow() { if (sheetOn !== 'toll') return; $('t1').textContent = price(G.perMin()); $('t2').textContent = Math.round(G.shareE * 100) + ' %'; $('t3').textContent = price(G.total); }
function hudNow() {
  $('money').textContent = G.sandbox ? '∞ T€' : price(G.money); { const n = G.sandbox ? 0 : G.biz.perMin(); $('flow').textContent = G.sandbox ? 'Sandkasten' : (n < 0 ? '−' : '+') + price(Math.abs(n)) + ' / min'; $('flow').classList.toggle('neg', n < 0); } $('lvl').textContent = LEVELS[G.level].name; $('pop').innerHTML = G.pop.toLocaleString('de-DE') + '<i> Einw.</i> ›';
  const n = LEVELS[G.level + 1]; $('xp').style.width = (n ? 100 * Math.min(1, (G.total - LEVELS[G.level].need) / (n.need - LEVELS[G.level].need)) : 100) + '%'; $('mood').style.width = G.sat + '%'; $('mood').style.background = G.sat < 25 ? '#c1261c' : G.sat < 50 ? '#d98a14' : ''; $('moodt').textContent = G.sat > 75 ? 'Zufrieden' : G.sat > 50 ? 'Geht so' : G.sat > 25 ? 'Viel Stau' : 'Volkszorn'; $('share').textContent = Math.round(G.shareE * 100) + ' % Maut';
  const gw = G.greenWorst(), gv = G.green[gw]; $('greent').textContent = G.riots.length ? 'Aufstand!' : `Grün ${gv} %`; $('greent').style.color = gv < GRUEN.WARN ? GRUEN.color(gv) : ''; $('greenb').style.width = gv + '%'; $('greenb').style.background = GRUEN.color(gv);
  $('undo').disabled = !undo.length; tollNow(); matNow(); BU.now(sheetOn); clockNow(); nextSay(); document.querySelector('[data-t=buero]').classList.toggle('tip', BU.tip());
}
const HINTS = ['', 'Die Landstraße zwischen Altenbrück und Neustetten schlängelt sich. Tippe unten auf „Straße“ und zieh mit dem Finger eine Hauptstraße als Abkürzung daneben.', 'Fahrer zahlen jetzt Maut, wenn sie Zeit sparen. An vollen Einmündungen hilft eine bessere Kreuzung: Tippe auf „Kreuzung“.', 'Im „Büro“ warten die Bürgermeister mit Aufträgen. Dort stellst du auch Maut, Material und Unterhalt ein.', 'Unter „Extras“ gibt es Werbetafeln: Stell eine an die vollste Straße. Sie verdient am Stau.', ''];
function setHint(i) { hint = i; $('goal').textContent = HINTS[i] || ''; }
$('goal').onclick = () => { $('goal').textContent = ''; };
function modal(h, btns) { const m = $('modalc'); m.innerHTML = h; for (const [n, f, k] of btns) { const b = el(`<button class="btn ${k || ''}">${n}</button>`); b.onclick = () => { $('modal').hidden = true; f && f(); }; m.append(b); } $('modal').hidden = false; }
const SP = [1, 2, 4, 0], SPN = { 1: '1×', 2: '2×', 4: '4×', 0: 'II' };
$('speed').onclick = () => { speed = SP[(SP.indexOf(speed) + 1) % 4]; $('speed').textContent = SPN[speed]; };
$('jam').onclick = () => { jams = !jams; $('jam').classList.toggle('on', jams); $('jam').setAttribute('aria-pressed', jams); if (jams) toast('Grün fließt, Orange ist zäh, Rot ist Stau.'); };
$('undo').onclick = doUndo; document.querySelectorAll('#tools [data-t]').forEach(b => { b.onclick = () => setTool(b.dataset.t); });
{ let y0 = null; const g = document.querySelector('.grab'); g.addEventListener('pointerdown', e => { y0 = e.clientY; g.setPointerCapture(e.pointerId); }); g.addEventListener('pointerup', e => { if (y0 !== null && e.clientY - y0 > -8) { closeSheet(); if (tool === 'node' && !ghost || tool === 'buero') setTool('hand'); } y0 = null; }); }
$('menu').onclick = () => {
  const full = document.fullscreenElement, d = document.documentElement, b = [['Weiterspielen', null, 'go']];
  if (!(APP && APP.inApp)) b.push([full ? 'Vollbild beenden' : 'Vollbild', () => { if (full) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(() => toast('Vollbild geht hier nicht.')); else toast('Auf dem iPhone: Teilen, dann „Zum Home-Bildschirm“.'); }]);
  b.push([TON.mute ? 'Ton einschalten' : 'Ton ausschalten', () => TON.toggle()], ['Tipps', tips], ['Spielstände und Neuanfang', () => intro(true)]); if (APP) b.push(['Zur Spieleauswahl', () => { store(); APP.home(); }]);
  modal('<h2>Mautmeister</h2><p>Der Spielstand wird automatisch auf diesem Gerät gespeichert.</p>', b);
};
if (APP) APP.onPause(p => { held = p; TON.sleep(p); if (p) store(); });
addEventListener('pointerdown', () => TON.on(), true);
const tips = () => modal(`<h2>Tipps</h2><ul class="tips">${['<b>Stau finden:</b> Der Knopf „Stau“ färbt alle Straßen. Rot heißt, dort lohnt sich eine zweite oder bessere Straße.', '<b>Abkürzung statt Umbau:</b> Maut zahlt nur, wer Zeit spart. Eine gerade Hauptstraße neben einer kurvigen Landstraße bringt am meisten.', '<b>Aufträge:</b> Im Büro sagen dir die Bürgermeister, wo es klemmt, und zahlen dafür.', '<b>Unterhalt:</b> Wer beim Asphalt spart, hat bald Löcher, und durch Löcher fährt keiner für Geld.', '<b>Kreuzungen:</b> Tippe eine volle Kreuzung an. Dort stehen Wartezeit, Unfallgefahr und der Umbau. Auf Kreisel mit Insel passt Kunst.', '<b>Nachts bauen:</b> Von 22 bis 5 Uhr wird doppelt so schnell gebaut, und kaum jemand steht im Weg.', '<b>Karte bewegen:</b> Zwei Finger verschieben und zoomen auch beim Bauen. Ziehst du eine Straße an den Bildrand, läuft die Karte mit.', '<b>Geld:</b> Tippe oben auf dein Geld, dann siehst du, woher es kommt und wohin es geht.'].map(t => `<li>${t}</li>`).join('')}</ul>`, [['Alles klar', null, 'go']]);
/* einmalig für Spielstände von vor dem Büro */
const fresh2 = () => modal('<h2>Neu im Betrieb</h2><ul class="tips"><li><b>Büro:</b> Aufträge der Bürgermeister, Tagesbilanz, Maut, Material und Großprojekte.</li><li><b>Unterhalt:</b> Haupt- und Autostraßen kosten jetzt jeden Tag etwas, sonst bekommen sie Schlaglöcher.</li><li><b>Extras:</b> Blitzer, Werbetafeln, Pannenhilfe und Raststätten.</li><li><b>Kunst:</b> Tippe einen Kreisel mit Insel an.</li></ul>', [['Ab ins Büro', () => buero('jobs'), 'go'], ['Später', null]]);
function store() { if (!running) return; try { localStorage.setItem(G.sandbox ? SANDBOX : SAVE, JSON.stringify({ ...G.save(), hint })); } catch (_) {} }
function saved(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } }
/* früher teilten sich beide Spielarten einen Platz */
{ const s = saved(SAVE); if (s && s.sb) { if (!saved(SANDBOX)) localStorage.setItem(SANDBOX, JSON.stringify(s)); localStorage.removeItem(SAVE); } }
const about = s => `${s.sb ? '' : LEVELS[s.level].name + ', '}Tag ${Math.floor((s.time / SIM.DAY * 24 + 5.25) / 24) + 1}`;
let boot = null; /* das Spiel hinter dem Startbild; ein neues Spiel übernimmt es, damit das Handy nicht zweimal rechnet */
function begin(sb) { if (boot && !sb) { G = boot; G.warm(18); } else { G = new Game(sb); G.start(); G.warm(sb ? 20 : 30); } boot = null; go(); setHint(sb ? 0 : 1); if (sb) toast('Alles freigeschaltet, Geld spielt keine Rolle.'); store(); }
function resume(s) {
  try { G = new Game(s.sb).load(s); G.refill(12); boot = null; go(); setHint(s.hint || 0); if (!s.biz) fresh2(); }
  catch (e) { console.error(e); try { localStorage.setItem('mautmeister-defekt', JSON.stringify(s)); } catch (_) {} begin(s.sb); toast('Der Spielstand ließ sich nicht laden, es geht neu los.', 1); }
}
function go() {
  const f = G.tr.onToll; G.tr.onToll = (q, D) => { f(q, D); const p = D.P[(D.P.length / 2) | 0]; if (pops.length < 9 && cam.z > 0.4 && q > 0.3 && Math.random() < 0.4) { pops.push({ x: p.x, y: p.y, q, t: 0 }); TON.play('kasse'); } };
  undo = []; pops = []; wait.length = 0; guide = null; BU.reset(); sel = null; ghost = null; running = true; speed = 1; $('speed').textContent = '1×'; cam = { x: (OX + 18) * CELL, y: (OY + 22.5) * CELL, z: Math.max(vw / (27 * CELL), minZ()) }; clamp(); setTool('hand'); hudNow();
}
/* Startbild und „Spielstände“ im Menü (back: Rückweg ins laufende Spiel) */
function intro(back) {
  if (running) store(); const a = saved(SAVE), sb = saved(SANDBOX), b = [], fresh = (s, f, n) => () => s ? modal(`<h2>${n} neu anfangen?</h2><p>Dein bisheriger Spielstand (${about(s)}) wird dabei überschrieben.</p>`, [['Lieber nicht', () => intro(back), 'go'], ['Neu anfangen', f]]) : f();
  if (back) b.push(['Zurück ins Spiel', null, 'go']);
  if (a && !(back && !G.sandbox)) b.push([`Weiterspielen<small>${about(a)}</small>`, () => resume(a), back ? '' : 'go']);
  if (sb && !(back && G.sandbox)) b.push([`Sandkasten weiterspielen<small>${about(sb)}</small>`, () => resume(sb), back || a ? '' : 'go']);
  b.push(['Neues Spiel', fresh(a, () => begin(false), 'Spiel'), b.length ? '' : 'go'], [`${sb ? 'Neuer ' : ''}Sandkasten${sb ? '' : '<small>alles offen, Geld ohne Ende</small>'}`, fresh(sb, () => begin(true), 'Sandkasten')]);
  if (APP && !back) b.push(['Zur Spieleauswahl', () => APP.home()]);
  modal(back ? '<h2>Spielstände</h2>' : '<div class="sign">Mautmeister</div><p>Zwanzig Orte, schmale Landstraßen, zu viele Autos. Du bist der Chef vom Straßenbau.</p><p>Bau daneben etwas Besseres, kassier Maut und steck das Geld in größere Straßen, Kreisel und Autobahnkreuze.</p>', b);
}
function events() {
  const ev = G.events.splice(0), neu = ev.filter(e => e.k === 'town');
  const names = L => L.map(e => e.name).slice(0, L.length > 4 ? 3 : 4).join(', ').replace(/, ([^,]*)$/, L.length > 4 ? ', $1' : ' und $1') + (L.length > 4 ? ` und ${L.length - 3} weitere` : '');
  if (neu.length && !ev.some(e => e.k === 'level')) say((neu.length > 1 ? 'Neue Orte: ' : 'Neuer Ort: ') + names(neu));
  for (const e of ev) {
    if (e.k === 'level') { TON.play('tusch'); const n = [...Object.values(T).filter(t => !t.hidden), ...Object.values(EXTRAS), ...Object.values(BETRIEB.PROJECTS).filter(p => p.lvl)].filter(t => t.lvl === e.level).map(t => t.name); modal(`<div class="sign" style="font-size:25px">${LEVELS[e.level].name}</div><p>Neue Stufe erreicht. ${price(e.bonus)} Fördergeld sind auf dem Konto.</p>${e.level === 2 ? '<p>Am Kartenrand warten vier Autobahnen. Schließ sie an, dann kommt zahlender Fernverkehr.</p>' : ''}${neu.length ? `<p><b>Neue Orte:</b> ${names(neu)}. Ihre Leute wollen auch irgendwohin.</p>` : ''}${n.length ? `<p><b>Neu:</b> ${n.join(', ')}.</p>` : ''}`, [['Weiter', null, 'go'], ...neu.slice(0, 1).map(q => [q.name + ' zeigen', () => jump(q)])]); }
    if (e.k === 'market') say(e.text);
    if (e.k === 'block') { const p = G.blocks.point(e.b), t = G.towns.filter(q => q.on).reduce((a, q) => Math.hypot(q.x * CELL - p.x, q.y * CELL - p.y) < Math.hypot(a.x * CELL - p.x, a.y * CELL - p.y) ? q : a); say(`${HIN.BLOCKS[e.b.kind].at} bei ${t.name}. Zeigen`, 0, () => { if (e.b.gone) return; setTool('hand'); cam.x = p.x; cam.y = p.y; cam.z = Math.max(cam.z, 1.1); clamp(); sel = { B: e.b }; ctx(); }); }
    if (e.k === 'stamp') say(`${T[e.type].name} erprobt` + (G.sandbox ? '' : `: ${price(e.bonus)} Prämie`));
    if (e.k === 'murmur') say(`${G.towns[e.t].name} murrt: zu wenig Grün. Leg Parks an.`, 1);
    if (e.k === 'riot' && G.riots.includes(e.q)) { TON.play('oje'); toast(`Aufstand in ${G.towns[e.t].name}! Eine Straße ist gesperrt.`, 1, null, 1); if (!sel && !ghost && !draft && (tool === 'hand' || tool === 'green')) { sel = { riot: e.q }; ctx(); } }
    if (e.k === 'riotend') { say({ paid: 'Einigung erzielt', green: 'Genug Grün, die Leute gehen heim', time: 'Der Aufstand löst sich auf' }[e.why] + `. ${G.towns[e.t].name} ist wieder frei.`); if (sel && sel.riot) { sel = null; ctx(); } }
    if (e.k === 'built') say(e.name + ' fertig', 0, null, 'fertig');
    if (e.k === 'crash') { const x = e.J.x * CELL, y = e.J.y * CELL; if (cam.z > 0.3 && Math.abs(x - cam.x) < vw / 2 / cam.z && Math.abs(y - cam.y) < vh / 2 / cam.z) TON.play('blech'); if (e.spot || e.n <= 3) say(e.spot ? 'Unfallschwerpunkt! Hier kracht es ständig, bau die Kreuzung um.' : `Unfall: ${T[e.J.type].name}. ` + (G.sandbox ? 'Die Kreuzung ist blockiert.' : `Räumung kostet ${price(e.fee)}.`), 1); if (sel && sel.J === e.J) ctx(); }
    if (e.k === 'job') {
      const pay = price(e.j.pay); if (e.what === 'neu') say(`Neuer Auftrag, ${pay} Lohn. Ansehen`, 0, () => buero('jobs'), 'brief'); else if (e.what === 'fertig') say(`Auftrag erledigt! ${pay} sind auf dem Konto.`, 0, null, 'tusch'); else say('Ein Auftrag ist verfallen. Der Bürgermeister ist beleidigt.');
    }
    if (e.k === 'day') say(`${DAYS[e.s.d % 7]}: ${e.s.net < 0 ? '−' : '+'}${price(Math.abs(e.s.net))}. Zur Bilanz`, 0, () => buero('bilanz'));
    if (e.k === 'poor') say('Kein Geld für den Unterhalt. Es wird nur noch geflickt.', 1);
    if (e.k === 'gone') say(`${EXTRAS[e.x.k].name} musste der neuen Straße weichen.`);
    if (e.k === 'radio' && !wait.length && performance.now() > shown && !sheetOn) say('Radio Maut: ' + e.text, 0, null, 'radio');
    if (e.k === 'mishap') { const p = G.biz.proj[e.id], q = BETRIEB.PROJECTS[e.id]; TON.play('oje'); if (p.ask && $('modal').hidden) modal(`<h2>${q.name}</h2><p>${p.ask.text}</p><p>Das kostet ${price(p.ask.cost)} extra. Oder du sitzt es aus, dann dauert es eben länger.</p>`, [[`Zahlen<small>${price(p.ask.cost)}</small>`, () => { if (G.can(p.ask.cost)) G.biz.answer(e.id, true); else { G.biz.answer(e.id, false); toast('So viel ist nicht da. Also aussitzen.'); } }, 'go'], ['Aussitzen', () => G.biz.answer(e.id, false)]]); }
    if (e.k === 'proj') { const q = BETRIEB.PROJECTS[e.id], p = G.biz.proj[e.id]; TON.play('tusch'); modal(`<div class="sign" style="font-size:25px">${q.name}</div><p>Feierlich eröffnet, das Band wurde mit einer Flex durchgeschnitten.${p.paid > q.cost ? ` Aus ${price(q.cost)} wurden ${price(p.paid)}, aber wer zählt da schon mit.` : ''}</p><p>${q.gain}</p>`, [['Sehr gut', null, 'go']]); }
    if (e.k === 'over') { const again = () => { G.over = false; G.low = 0; G.sat = 45; G.money += 600; G.aid++; }; modal('<div class="sign" style="font-size:25px">Abgewählt</div><p>Die Leute standen zu lange im Stau. Die Stadt gibt dir noch eine Chance und schießt 600 T€ zu.</p>', [['Nochmal ran', again, 'go'], ['Andere Spielstände', () => { again(); intro(true); }]]); }
  }
}
/* wer im Bild steht, hupt ab und zu */
function honk() { if (cam.z < 0.55 || !speed || held || !$('modal').hidden) return; let n = 0; for (const c of G.tr.cars) if (c.v < 0.5 && Math.abs(c.x - cam.x) < vw / 2 / cam.z && Math.abs(c.y - cam.y) < vh / 2 / cam.z) n++; if (Math.random() < Math.min(0.12, n * 0.004)) TON.play('hupe'); }
let hud = 0, sv = 0, slow = 0, capT = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (t - last) / 1000); last = t; if (!G) return;
  if (running && speed && !held && $('modal').hidden) { acc += dt * speed; const lim = performance.now() + 22; let n = 0; while (acc >= DT && n < 12) { G.tick(); acc -= DT; n++; if (performance.now() > lim) { acc = 0; slow++; break; } } if (n >= 12) acc = 0; }
  if (!document.hidden) lag += (Math.min(100, dt * 1000) - lag) * 0.03;
  if (t - capT > 2000) { capT = t; if (lag > 36 && maxDpr > 1.5) { maxDpr -= 0.5; lag = 16; resize(); } /* ruckelt es, lieber etwas gröber zeichnen */ G.cap = slow > 6 ? Math.max(260, Math.min(G.cap, G.tr.cars.length) * 0.92) : Math.min(MAXCARS, G.cap + 6); slow = 0; } /* langsame Handys bekommen weniger Autos */
  edgePan(dt); render(); if (running) { hud += dt; sv += dt; if (hud > 0.4) { hud = 0; hudNow(); events(); siteNow(); if (sel && (sel.J && sel.J.dead || sel.L && sel.L.dead || sel.C && sel.C.gone || sel.riot && !G.riots.includes(sel.riot) || sel.B && sel.B.gone || sel.X && G.rail.X.get(sel.X.x) !== sel.X || sel.E !== undefined && !G.biz.ex.has(sel.E))) { sel = null; ctx(); } honk(); } if (sv > 8) { sv = 0; store(); } }
}
addEventListener('resize', resize); addEventListener('pagehide', store); document.addEventListener('visibilitychange', () => { if (document.hidden) store(); });
resize(); G = new Game(false); G.start(); drawGround(); G.warm(12); boot = G; cam = { x: (OX + 18) * CELL, y: (OY + 22) * CELL, z: Math.max(minZ(), vw / (27 * CELL)) }; $('speed').textContent = '1×'; hudNow(); intro(false); requestAnimationFrame(frame);
window.MM = { LAY, store, intro, get G() { return G; }, get cam() { return cam; }, setTool, render, step(n) { for (let i = 0; i < n; i++) G.tick(); }, screen: (x, y) => [(x * CELL - cam.x) * cam.z + vw / 2, (y * CELL - cam.y) * cam.z + vh / 2] };
})();
