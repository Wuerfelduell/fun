/* Zeichnet, was betrieb.js ins Spiel bringt: Schlaglöcher, Extras am Straßenrand, Kreiselkunst, Blitze und Wegweiser zu Aufträgen */
(function (root) {
'use strict';
const { CELL, T, half } = root.KP, { W } = root.SIM, { EXTRAS, ADS } = root.BETRIEB;
const FONT = '"DIN Alternate","Bahnschrift","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif', TAU = Math.PI * 2;
const rnd = s => { s = (s * 7919 + 13) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, dot = (g, c, x, y, r, q = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, q, 0, 0, TAU); g.fill(); };
const shade = (g, x, y, w, h) => { g.fillStyle = 'rgba(35,45,30,.22)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w + h * 0.6, y + h * 0.35); g.lineTo(x + h * 0.6, y + h * 0.35); g.fill(); };

/* Flicken und Löcher, je Kilometer immer an derselben Stelle */
function holes(g, G, Ls) {
  const B = G.biz; if (!B || !B.cond.size) return;
  for (const L of Ls) if (B.mine(L) && L.cond < 0.77) for (const e of B.edges(L)) {
    const c = B.cond.get(e) ?? 1; if (c > 0.72 || G.net.lev.get(e) < 0) continue; const r = rnd(e + 5), q = e >> 1, x = (q % W + (e & 1 ? 0 : 0.5)) * CELL, y = (((q / W) | 0) + (e & 1 ? 0.5 : 0)) * CELL, w = half(L.cls) - 1.6;
    for (let i = 0; i < 8; i++) {
      const a = (r() - 0.5) * 24, b = (r() - 0.5) * 2 * w, k = r(), z = r(); if (k > (0.8 - c) * 1.5) continue; const X = x + (e & 1 ? b : a), Y = y + (e & 1 ? a : b);
      if (c > 0.5 || z > 0.55) { box(g, z > 0.5 ? '#6d757f' : '#3a4047', X - 2, Y - 1.4, 3 + z * 2, 2.4 + k); continue; }
      dot(g, '#8b8576', X, Y, 1.9 + z * 1.6, 1.4 + z); dot(g, '#23262a', X + 0.2, Y + 0.3, 1.4 + z * 1.4, 1 + z * 0.8);
    }
  }
}

/* ---- Kunst im Kreisel: Fuß bei 0,0, nach oben negativ, etwa 20 hoch ---- */
const STATUE = {
  zwerg(g) { shade(g, -4, 0, 8, 17); box(g, '#3a4a8c', -4, -9, 8, 8); box(g, '#2b2f36', -4, -2, 3.4, 2); box(g, '#2b2f36', 0.6, -2, 3.4, 2); dot(g, '#f0c6a0', 0, -11, 3); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-3.2, -11); g.quadraticCurveTo(0, -2, 3.2, -11); g.fill(); dot(g, '#e79a7a', 0, -11, 1); g.fillStyle = '#c8372d'; g.beginPath(); g.moveTo(-3.8, -12.4); g.lineTo(0.8, -21); g.lineTo(3.8, -12.4); g.fill(); box(g, '#e0a526', -4, -6.4, 8, 1.2); },
  spargel(g) { shade(g, -2.6, 0, 5.2, 20); box(g, '#efe9cf', -2.6, -17, 5.2, 17); box(g, 'rgba(0,0,0,.12)', 0.9, -17, 1.7, 17); g.fillStyle = '#b9a7c9'; g.beginPath(); g.moveTo(-2.9, -16); g.quadraticCurveTo(0, -26, 2.9, -16); g.fill(); for (const [x, y] of [[-1.6, -13], [1.4, -9], [-1.4, -5]]) { g.fillStyle = '#d2c39a'; g.beginPath(); g.moveTo(x - 1.2, y); g.lineTo(x, y - 2.6); g.lineTo(x + 1.2, y); g.fill(); } },
  kuh(g) { shade(g, -7, 0, 13, 10); for (const x of [-6, -3.4, 2.6, 5]) box(g, '#b9b5aa', x, -4, 1.6, 4); g.fillStyle = '#dcd8cc'; g.beginPath(); g.roundRect(-7, -11, 14, 7.6, 3); g.fill(); dot(g, '#4b4f55', -3, -8.6, 2.6, 1.8); dot(g, '#4b4f55', 2.6, -6.4, 2, 1.5); g.fillStyle = '#dcd8cc'; g.beginPath(); g.roundRect(5, -14, 5.4, 5.4, 1.6); g.fill(); box(g, '#d9a5a0', 8.6, -10.8, 2.2, 2.2); dot(g, '#23262a', 7.4, -12, 0.6); box(g, '#8b8576', 5.2, -15.6, 0.9, 1.8); box(g, '#8b8576', 8.8, -15.6, 0.9, 1.8); },
  rohr(g) { shade(g, -5, 0, 11, 15); g.lineCap = 'round'; for (const [c, w] of [['#6e3b22', 4.4], ['#a55c34', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-5, -1); g.lineTo(-5, -10); g.bezierCurveTo(-5, -20, 6, -19, 4, -11); g.bezierCurveTo(2, -4, -2, -8, 7, -16); g.stroke(); } g.lineCap = 'butt'; },
  ufo(g) { dot(g, 'rgba(35,45,30,.25)', 5, 3, 10, 4); box(g, '#7d8a92', -5, -4, 1, 4); box(g, '#7d8a92', 4, -4, 1, 4); dot(g, '#9fb0ba', 0, -6, 11, 3.8); dot(g, '#c8d4da', 0, -7.2, 9, 2.4); g.fillStyle = '#8fe0c0'; g.beginPath(); g.ellipse(0, -8, 4.6, 5, 0, Math.PI, 0); g.fill(); for (const x of [-7.6, -3, 3, 7.6]) dot(g, '#ffcf1f', x, -5.2 + Math.abs(x) * -0.08, 1); },
  gold(g) { shade(g, -5, 0, 10, 22); box(g, '#8f8b7e', -6, -5, 12, 5); box(g, '#b4b0a2', -6, -6, 12, 1.4); const q = '#e3b322', d = '#b88a12'; box(g, d, -2.8, -13, 2.4, 7.4); box(g, q, 0.4, -13, 2.4, 7.4); box(g, q, -3.6, -20, 7.2, 7.6); box(g, d, 1.6, -20, 2, 7.6); dot(g, q, 0, -22.6, 2.5); g.fillStyle = '#ffd84a'; g.beginPath(); g.ellipse(0, -23.6, 3, 2, 0, Math.PI, 0); g.fill(); box(g, '#ffd84a', -3.6, -23.7, 7.2, 0.8); g.strokeStyle = q; g.lineWidth = 1.7; g.beginPath(); g.moveTo(3.2, -19); g.lineTo(7.6, -24); g.moveTo(-3.2, -19); g.lineTo(-5.4, -14); g.stroke(); box(g, '#fff6c8', -2.4, -19, 1, 4); },
};
function isle(J) { let b = null; for (const i of J.islands || []) if (!i.mini && !i.over && i.r > 5 && (!b || i.r > b.r)) b = i; return b; }
function art(g, J) { const k = J.place && J.place.art, i = k && STATUE[k] && isle(J); if (!i) return; const s = Math.max(0.6, Math.min(2.2, i.r / 11.5)); g.save(); g.translate(J.x * CELL + i.x, J.y * CELL + i.y + i.r * 0.25); g.scale(s, s); STATUE[k](g); g.restore(); }

/* ---- Extras ---- */
const SIGN = {
  tafel(g, q, z) { shade(g, -11, 1, 22, 12); box(g, '#6d6a60', -7, -5, 1.4, 7); box(g, '#6d6a60', 5.6, -5, 1.4, 7); box(g, '#3b3f45', -12, -17, 24, 12.6); box(g, ['#ffcf1f', '#f5f2e6', '#8fd0e8', '#f0a7a0'][q.x.ad % 4], -11, -16, 22, 10.6);
    g.fillStyle = '#1d2329'; if (z > 1.1) { const W2 = ADS[q.x.ad % ADS.length].split(' '), L = ['']; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 2.6px ${FONT}`; for (const w of W2) { const n = L.length - 1, t = L[n] ? L[n] + ' ' + w : w; if (g.measureText(t).width > 20 && L[n]) L.push(w); else L[n] = t; } L.forEach((t, i) => g.fillText(t, 0, -10.7 + (i - (L.length - 1) / 2) * 3)); } else for (const [y, w] of [[-14, 16], [-11.4, 12], [-8.8, 14]]) g.fillRect(-w / 2, y, w, 1.2); },
  blitzer(g) { shade(g, -1.6, 1, 4, 9); box(g, '#5b626a', -0.7, -4, 1.4, 5); g.fillStyle = '#8d969e'; g.beginPath(); g.roundRect(-3, -12, 6, 8.4, 1); g.fill(); box(g, '#c9d1d6', -3, -12, 6, 1.2); dot(g, '#1d2329', 0, -9.2, 1.5); dot(g, '#c1261c', 0, -6, 1.1); },
  pannen(g, q) { shade(g, -8, 2, 12, 7); box(g, '#ffcf1f', -8, -7, 11, 9); box(g, '#d9a90f', -8, -9.6, 11, 3); box(g, '#1d2329', -5.6, -3.6, 5, 5.6); const b = q.busy && q.busy.t > 0; if (!b) { g.fillStyle = '#ffcf1f'; g.beginPath(); g.roundRect(5, -3.6, 9.6, 4.8, 1); g.fill(); box(g, '#1d2329', 11, -3, 1.6, 3.6); box(g, '#f08a1c', 7, -4.4, 3, 1); } },
  rast(g) { box(g, '#c9c5b6', -18, -18, 36, 36); box(g, '#e9e5d8', -17, -17, 34, 34); shade(g, -14, 2, 18, 9); box(g, '#b5472f', -14, -14, 18, 10); box(g, '#f3eedf', -14, -4, 18, 6); for (let i = 0; i < 5; i++) box(g, '#6d8ea3', -12.6 + i * 3.4, -2.8, 2, 2.4); box(g, '#1a4f96', 8, -15, 8, 8); box(g, '#fff', 9.4, -10.4, 5.2, 1); box(g, '#fff', 11.4, -13.4, 1.2, 3); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(-15 + i * 6, 7, 0.7, 8); [['#c8372d', 0], ['#2f6db5', 2], ['#f4f4f0', 3]].forEach(([c, i]) => box(g, c, -13.6 + i * 6, 8, 3.2, 6)); },
};
function extras(g, G, V, z, now) {
  const B = G.biz; if (!B) return;
  for (const q of B.at) {
    if (q.X < V[0] - 40 || q.X > V[2] + 40 || q.Y < V[1] - 40 || q.Y > V[3] + 40) continue;
    if (z < 0.4) { if (z > 0.14) { const r = 5 / z; dot(g, '#fff', q.X, q.Y, r * 1.25); dot(g, { tafel: '#7a4b8c', blitzer: '#c1261c', pannen: '#d9a90f', rast: '#1a4f96' }[q.x.k], q.X, q.Y, r); } continue; }
    g.save(); g.translate(q.X, q.Y); SIGN[q.x.k](g, q, z); g.restore();
    if (q.busy && q.busy.t > 0) { q.busy.t -= 0.016; g.save(); g.translate(q.busy.x + 9, q.busy.y + 8); g.fillStyle = '#ffcf1f'; g.beginPath(); g.roundRect(-4.8, -2.4, 9.6, 4.8, 1); g.fill(); box(g, '#1d2329', 1.4, -1.8, 1.6, 3.6); if ((now * 4 | 0) % 2) box(g, '#f08a1c', -2, -3.4, 3, 1.2); g.restore(); }
  }
}
/* Blitze und Kassenzettel, über allem anderen */
function flashes(g, G, z, tag) {
  const B = G.biz; if (!B || !B.flash.length) return;
  for (const f of B.flash) { f.t += 0.016; if (z < 0.3) continue; if (f.k === 'blitzer' && f.t < 0.22) { const r = 46 * (1 - f.t), q = g.createRadialGradient(f.x, f.y - 9, 1, f.x, f.y - 9, r); q.addColorStop(0, `rgba(255,255,255,${0.95 - f.t * 3})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(f.x - r, f.y - 9 - r, 2 * r, 2 * r); } g.globalAlpha = Math.max(0, 1 - f.t); tag(g, f.x, f.y - 20 - f.t * 26 / z, z, '+' + f.n.toFixed(1).replace('.', ','), f.k === 'blitzer' ? '#c1261c' : '#1a4f96', '#fff', '#fff', 11); g.globalAlpha = 1; }
  B.flash = B.flash.filter(f => f.t < 1);
}
/* Strecke oder Ort, um den es in einem Auftrag geht */
function guide(g, m, z, now, tag) {
  const P = m.pts.map(p => [p.x * CELL, p.y * CELL]); g.lineCap = 'round';
  if (P.length > 1) { for (const [c, w, d] of [['#fff', 7, 0], ['#e8690b', 4, 1]]) { g.strokeStyle = c; g.lineWidth = w / z; g.setLineDash(d ? [10 / z, 9 / z] : []); g.lineDashOffset = -now * 26 / z; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } g.setLineDash([]); }
  for (const [x, y] of P) { const r = (16 + 5 * Math.sin(now * 5)) / z; g.strokeStyle = '#fff'; g.lineWidth = 6 / z; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.strokeStyle = '#e8690b'; g.lineWidth = 3.4 / z; g.stroke(); }
  g.lineCap = 'butt';
}
/* kleine Vorschau für Knöpfe */
function icon(k, S = 46) {
  const c = document.createElement('canvas'), q = 2.5; c.width = c.height = S * q; c.style.width = c.style.height = S + 'px'; const g = c.getContext('2d'); g.scale(q, q);
  if (STATUE[k]) { g.translate(S / 2 - 1, S * 0.86); g.scale(S / 31, S / 31); STATUE[k](g); } else { const s = k === 'rast' ? S / 40 : S / 30; g.translate(S / 2, S * (k === 'rast' ? 0.5 : 0.66)); g.scale(s, s); SIGN[k](g, { x: { ad: 2, k } }, 1); } return c;
}
root.BVIEW = { holes, art, isle, extras, flashes, guide, icon };
})(window);
