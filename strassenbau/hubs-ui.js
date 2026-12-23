/* Zeichnung der großen Ziele, Flugzeuge, Routen und die Karten dazu */
(function () {
'use strict';
const { CELL, DX, DY } = KP, K = 4, img = {};
const rr = (g, x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const block = (g, x, y, w, h, e, top, face, win) => { /* Quader von schräg oben, wie die übrigen Häuser */
  g.fillStyle = 'rgba(40,50,30,.2)'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + e * 0.7, y + h + e * 0.35); g.lineTo(x + w + e * 0.7, y + h + e * 0.35); g.lineTo(x + w + e * 0.7, y + e * 0.35); g.lineTo(x + w, y); g.fill();
  g.fillStyle = face; g.fillRect(x, y + h - e, w, e); g.fillStyle = win; for (let j = 1.4; j < e - 1.4; j += 3.2) for (let i = 1.6; i < w - 2; i += 3.4) g.fillRect(x + i, y + h - e + j, 2.2, 1.8);
  g.fillStyle = top; g.fillRect(x, y - e, w, h); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 0.6; g.strokeRect(x + 0.8, y - e + 0.8, w - 1.6, h - 1.6);
};
const lot = (g, x, y, n, rows) => { /* Parkplatz */
  const C = ['#f4f4f0', '#2b2f36', '#8d99a5', '#c8372d', '#2f6db5', '#e8e2d0']; g.fillStyle = '#6a7079'; g.fillRect(x, y, n * 4.4 + 2, rows * 13); g.strokeStyle = '#e9e6da'; g.lineWidth = 0.35;
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const u = x + 1 + i * 4.4, v = y + 1.5 + r * 13; g.strokeRect(u, v, 4.4, 8); if ((i * 7 + r * 5) % 9 < 6) { g.fillStyle = C[(i * 3 + r) % 6]; g.fillRect(u + 0.8, v + 0.8, 2.8, 6.2); g.fillStyle = 'rgba(20,30,40,.7)'; g.fillRect(u + 1.1, v + 2.3, 2.2, 1.2); } }
};
function plane(g, k, col) { /* Nase zeigt nach rechts */
  g.save(); g.scale(k, k); g.fillStyle = '#f7f7f4'; g.strokeStyle = 'rgba(60,70,80,.5)'; g.lineWidth = 0.4;
  g.beginPath(); g.moveTo(3, 0); g.lineTo(-4, -13); g.lineTo(-7, -13); g.lineTo(-3, 0); g.lineTo(-7, 13); g.lineTo(-4, 13); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, 0, 13, 2.2, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = col; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-13, -5); g.lineTo(-15, -5); g.lineTo(-13, 0); g.lineTo(-15, 5); g.lineTo(-13, 5); g.closePath(); g.fill();
  g.fillStyle = '#3b4652'; g.fillRect(9, -1, 1.6, 2); g.fillStyle = '#8b949c'; g.fillRect(-1, -6.6, 3.4, 1.7); g.fillRect(-1, 4.9, 3.4, 1.7); g.restore();
}
const draw = {
  flughafen(g, w, h) {
    rr(g, 1, 1, w - 2, h - 2, 5, '#a9c088'); rr(g, 6, 56, w - 12, 46, 3, '#c3c4bf'); /* Vorfeld */
    g.fillStyle = '#4b5159'; g.fillRect(4, 118, w - 8, 30); g.fillStyle = '#6a7079'; for (const x of [22, w - 36]) g.fillRect(x, 100, 13, 20);
    g.fillStyle = '#f3f1e8'; for (let x = 44; x < w - 48; x += 16) g.fillRect(x, 132.2, 9, 1.4); for (const x of [10, w - 24]) for (let i = 0; i < 6; i++) g.fillRect(x, 121.5 + i * 4, 14, 2);
    g.strokeStyle = '#e8b923'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(28, 118); g.lineTo(28, 90); g.lineTo(w - 29, 90); g.lineTo(w - 29, 118); g.stroke();
    lot(g, 10, 8, 16, 2); lot(g, w - 84, 8, 16, 2); g.fillStyle = '#7b828a'; g.fillRect(84, 26, w - 168, 6);
    block(g, 58, 40, w - 116, 20, 13, '#dfe5e8', '#6f9dbb', '#dff0f8'); g.fillStyle = '#b8c6cf'; for (let x = 66; x < w - 66; x += 13) g.fillRect(x, 29, 7, 15);
    for (const x of [74, w / 2 - 5, w - 84]) { g.fillStyle = '#cfd6d9'; g.fillRect(x, 58, 10, 14); g.fillStyle = '#8b98a1'; g.fillRect(x + 3, 70, 4, 7); }
    block(g, 24, 62, 9, 9, 26, '#e9e6dc', '#d8d4c6', '#aab5bb'); rr(g, 20.5, 31, 16, 7, 2, '#3f5f76'); rr(g, 20.5, 29, 16, 3, 1.5, '#e9e6dc');
    [[79, '#2f6db5'], [w / 2, '#c1261c'], [w - 79, '#e0a526']].forEach(([x, c]) => { g.save(); g.translate(x, 88); g.rotate(-Math.PI / 2); g.save(); g.translate(-2, 2); g.globalAlpha = 0.18; g.fillStyle = '#1d2329'; g.beginPath(); g.ellipse(0, 0, 13, 3, 0, 0, 7); g.fill(); g.restore(); plane(g, 0.95, c); g.restore(); });
  },
  bahnhof(g, w, h) {
    rr(g, 1, 1, w - 2, h - 2, 3, '#d9d5c6'); g.fillStyle = 'rgba(0,0,0,.06)'; for (let x = 6; x < w; x += 8) g.fillRect(x, 2, 0.6, 28);
    for (let i = 0; i < 6; i++) { g.fillStyle = '#ecdfae'; g.fillRect(8 + i * 9, 6, 6.4, 3); g.fillStyle = '#e0a526'; g.fillRect(10.6 + i * 9, 6.8, 1.3, 1.3); } rr(g, 72, 4, 17, 5, 1, '#a3352c'); g.fillStyle = '#dbe7ee'; g.fillRect(74, 5, 13, 1.2);
    for (const x of [12, 34, 86, 108]) { g.fillStyle = '#7d9f58'; g.beginPath(); g.arc(x, 19, 4, 0, 7); g.fill(); }
    block(g, 8, 38, 104, 17, 11, '#8c4a3a', '#c98d68', '#f3e3bd'); block(g, 46, 33, 28, 23, 17, '#a3573f', '#d39a74', '#f3e3bd');
    g.fillStyle = '#6d8594'; g.beginPath(); g.arc(60, 53, 8.5, Math.PI, 0); g.fill(); g.strokeStyle = '#efe6d2'; g.lineWidth = 0.8; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(60 + i * 3.2, 53); g.lineTo(60 + i * 3.2, 46); g.stroke(); }
    block(g, 90, 36, 9, 10, 27, '#5d7a6b', '#c98d68', '#c98d68'); g.fillStyle = '#fffdf3'; g.beginPath(); g.arc(94.5, 25, 3.3, 0, 7); g.fill(); g.strokeStyle = '#1d2329'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(94.5, 25); g.lineTo(94.5, 22.7); g.moveTo(94.5, 25); g.lineTo(96, 25.8); g.stroke();
    g.fillStyle = '#b9bbb5'; g.fillRect(3, 60, w - 6, 18); g.fillStyle = '#f3f1e8'; g.fillRect(3, 75.4, w - 6, 0.8); g.fillStyle = 'rgba(95,120,135,.9)'; g.fillRect(12, 61, w - 24, 9); g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 16; x < w - 16; x += 7) g.fillRect(x, 61, 0.8, 9);
  },
};
const UP = 22; /* Platz über dem Gelände für hohe Bauten */
function sprite(h) { if (img[h.id]) return img[h.id]; const c = document.createElement('canvas'), w = h.w * CELL, t = h.h * CELL; c.width = (w + 20) * K; c.height = (t + UP + 12) * K; const g = c.getContext('2d'); g.scale(K, K); g.translate(0, UP); draw[h.id](g, w, t); return img[h.id] = c; }
const org = h => [(h.x - 0.5) * CELL, (h.y - 0.5) * CELL];
const seen = (h, V) => { const [x, y] = org(h); return x < V[2] + 20 && x + h.w * CELL > V[0] - 20 && y < V[3] + 30 && y + h.h * CELL > V[1] - 20; };

function ground(g, G, V) { for (const h of G.hubs) if (seen(h, V)) {
  const [x, y] = org(h), w = h.w * CELL, t = h.h * CELL;
  for (const a of h.accs) { if (a.L.dead) continue; const p = SIM.at(a.L.P, a.s)[0]; g.lineCap = 'butt'; for (const [c, k] of [['#ece8da', 12], ['#6a7079', 9.5]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(Math.max(x + 6, Math.min(x + w - 6, p.x)), Math.max(y + 6, Math.min(y + t - 6, p.y))); g.stroke(); } }
  g.drawImage(sprite(h), x, y - UP, h.w * CELL + 20, h.h * CELL + UP + 12); } }
/* Landebahn liegt auf 133 unter der Oberkante; Landung von links, Start nach rechts */
function sky(g, G) {
  const F = G.hub('flughafen'); if (!F) return; const [ox, oy] = org(F), w = F.w * CELL;
  for (const p of G.air.planes) {
    let x, alt = 0; const t = p.t;
    if (p.land) { if (t < 6) { x = 20 - (6 - t) * 95; alt = (6 - t) * 14; } else { const q = Math.min(1, (t - 6) / 5); x = 20 + (w - 60) * (1 - (1 - q) ** 2); } }
    else { const q = Math.max(0, t - 3); x = 26 + q * q * 9; alt = Math.max(0, q - 4.4) * 15; }
    const a = p.land ? Math.min(1, t, (14 - t) / 1.5) : Math.min(1, t, (13 - t)); if (a <= 0) continue; const k = (p.big ? 1.35 : 1) * (1 + alt / 160);
    g.save(); g.globalAlpha = 0.2 * a; g.translate(ox + x + alt * 0.5, oy + 133 + alt * 0.8); g.fillStyle = '#1d2329'; g.beginPath(); g.ellipse(0, 0, 13 * k, 3 * k, 0, 0, 7); g.ellipse(-1, 0, 3 * k, 12 * k, 0, 0, 7); g.fill(); g.restore();
    g.save(); g.globalAlpha = a; g.translate(ox + x, oy + 133 - alt * 0.4); plane(g, k, p.col); g.restore();
  }
}
/* nachts: Fenster, Bahnhofsuhr und Landebahnfeuer; wird nach dem Abdunkeln gezeichnet */
function lights(g, G, V) {
  for (const h of G.hubs) { if (!seen(h, V)) continue; const [x, y] = org(h), w = h.w * CELL; g.fillStyle = '#ffd98a';
    if (h.id === 'flughafen') { for (let i = 60; i < w - 60; i += 6.8) if ((i * 7 | 0) % 5) g.fillRect(x + i, y + 51, 3.4, 5); g.fillStyle = '#fff6d2'; for (let i = 8; i < w - 4; i += 11) { g.fillRect(x + i, y + 117, 1.8, 1.8); g.fillRect(x + i, y + 147, 1.8, 1.8); } g.fillStyle = '#ff5140'; g.fillRect(x + 27.5, y + 27, 2, 2); }
    else { for (let i = 10; i < 108; i += 6.8) if ((i * 3 | 0) % 4) g.fillRect(x + i, y + 46, 3, 5); g.beginPath(); g.arc(x + 94.5, y + 25, 3, 0, 7); g.fill(); for (let i = 14; i < 108; i += 14) g.fillRect(x + i, y + 71.5, 5, 1.2); }
  }
}
/* Dachpunkt in der Farbe des Ziels, damit man sieht, wer wohin will */
function marks(g, G, L, z) {
  if (!L || z < 0.75) return;
  for (const c of L) { const taxi = c.info && c.info.kind === 'taxi', col = G.goalCol(c.to); if (!col && !taxi) continue; const x = c.vx - Math.cos(c.h) * 0.6, y = c.vy - Math.sin(c.h) * 0.6; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 1.15, 0, 7); g.fill(); g.fillStyle = col || '#e0a526'; g.beginPath(); g.arc(x, y, 0.85, 0, 7); g.fill(); }
}
const center = o => o.gate ? [(o.gate.x + 0) * CELL, o.gate.y * CELL] : [(o.x + ((o.w || 1) - 1) / 2) * CELL, (o.y + ((o.h || 1) - 1) / 2) * CELL];
const trace = (g, P, a, b) => { for (const p of P) if (p.s >= a && p.s <= b) g.lineTo(p.x, p.y); };
function route(g, G, z, c, tag) {
  g.save(); g.lineJoin = g.lineCap = 'round'; const [ex, ey] = center(c.to);
  for (const [col, w] of [['#fff', 7], [G.goalCol(c.to) || '#2f7d4a', 4]]) {
    g.strokeStyle = col; g.globalAlpha = 0.85; g.lineWidth = Math.max(w * 0.7, w / z); g.beginPath(); g.moveTo(c.x, c.y);
    for (let i = c.ri; i < c.route.length; i++) trace(g, c.route[i].P, i === c.ri ? (c.m ? 1e9 : c.s) : 0, i === c.route.length - 1 ? c.gs : 1e9); g.lineTo(ex, ey); g.stroke();
  }
  g.globalAlpha = 1; g.strokeStyle = '#ffcf1f'; g.lineWidth = Math.max(1.4, 3 / z); g.beginPath(); g.arc(c.x, c.y, Math.max(7, 13 / z), 0, 7); g.stroke(); g.restore();
  if (!c.to.accs) tag(g, ex, ey - 20 / z, z, G.placeName(c.to), G.goalCol(c.to) || '#2f7d4a', '#fff', '#fff', 12);
}
/* alle Wege zu und von einem Ziel, dicker heißt mehr Autos */
function streams(g, G, z, h) {
  const n = new Map(); for (const c of G.tr.cars) if (c.to === h || c.info && c.info.a === h) for (const D of c.route) n.set(D.L, (n.get(D.L) || 0) + 1);
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = h.col; g.globalAlpha = 0.5; for (const [L, k] of n) if (!L.dead) { g.lineWidth = (3 + Math.min(13, k * 0.7)) * Math.max(1, 0.55 / z); g.beginPath(); trace(g, L.P, 0, 1e9); g.stroke(); } g.restore();
}
function over(g, G, z, V, sel, tag) {
  if (sel && sel.H) streams(g, G, z, sel.H); if (sel && sel.C && !sel.C.gone) route(g, G, z, sel.C, tag);
  for (const h of G.hubs) { const [x, y] = org(h), on = h.accs.length; tag(g, x + h.w * CELL / 2, y - 14 / z, z, on ? h.name : h.name + ': Straße fehlt', on ? h.col : '#7f8a94', '#fff', '#fff', 12); }
}
const carAt = (G, x, y, r) => { let b = null, bd = r; for (const c of G.tr.cars) { const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; b = c; } } return b; };
/* Wohin wollen die Autos auf dieser Straße? */
function goals(G, L) {
  const n = new Map(); for (const D of L.d) for (const l of D.lanes) for (const c of l) { const k = c.to.accs || c.to.gate ? G.placeName(c.to) : G.goalCol(c.to) ? 'Meisterei' : SIM.TOWNS[c.to.t] ? SIM.TOWNS[c.to.t].name : 'Stadt'; n.set(k, (n.get(k) || 0) + 1); }
  return [...n].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${v}× ${k}`).join(', ');
}
function hubText(G, h) {
  if (!h.accs.length) return `Der ${h.name} hat keine Zufahrt. Bau eine Straße oder Hauptstraße bis ans Gelände.`;
  const to = G.tr.cars.filter(c => c.to === h).length, lag = h.lag > 2.2 ? 'Die Anfahrt ist eine Katastrophe, viele stehen im Stau.' : h.lag > 1.5 ? 'Die Anfahrt zieht sich.' : 'Man kommt gut durch.';
  return `Heute ${h.in} Autos angekommen und ${h.out} losgefahren, ${to} sind gerade auf dem Weg hierher. ${lag}` + (h.id === 'flughafen' && (G.clock() >= 23 || G.clock() < 6) ? ' Bis 6 Uhr gilt Nachtflugverbot.' : '');
}
window.HUBUI = { ground, sky, lights, marks, over, carAt, goals, hubText };
})();
