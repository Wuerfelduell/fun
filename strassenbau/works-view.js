/* Zeichnet Baustellen, Unfälle und Signalgeber */
(function (root) {
'use strict';
const { CELL, LW, CLS, DX, DY, T, half } = KP;
const DIRT = '#c8a873', ASP = '#565d66';

/* Verlauf der Straßenbaustelle bis zum Anteil f, getrennt nach Oberfläche und Tunnel */
function path(j, f = 1) {
  const n = j.pl.E.length * f, top = new Path2D(), deep = new Path2D(), at = [-1, -1]; let p = null;
  for (let i = 0; i < n; i++) {
    const [x, y, d, lv] = j.pl.E[i], q = lv < 0 ? deep : top, k = Math.min(1, n - i), a = x + DX[d] * k, b = y + DY[d] * k;
    if (q !== p || x !== at[0] || y !== at[1]) q.moveTo(x * CELL, y * CELL); q.lineTo(a * CELL, b * CELL); p = q; at[0] = a; at[1] = b;
  }
  return { top, deep };
}
function digger(g, x, y, h, t) {
  g.save(); g.translate(x, y); g.rotate(h); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-5, -3, 11, 8);
  g.fillStyle = '#2b2f36'; g.fillRect(-5, -4, 10, 2); g.fillRect(-5, 2, 10, 2); g.fillStyle = '#f2b51d'; g.fillRect(-4.4, -2.8, 8, 5.6); g.fillStyle = '#3c4c5a'; g.fillRect(-1, -2.2, 3, 3);
  g.rotate(Math.sin(t * 1.6) * 0.5); g.strokeStyle = '#d99a10'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(1, 1); g.lineTo(9, 1); g.stroke(); g.fillStyle = '#6b6f73'; g.fillRect(8.4, -0.8, 2.6, 3.6); g.restore();
}
function fence(g, draw, w) { /* rot-weiße Absperrung */
  g.lineWidth = w; g.strokeStyle = '#fff'; g.stroke(draw); g.strokeStyle = '#d0342a'; g.setLineDash([4, 4]); g.stroke(draw); g.setLineDash([]);
}
/* unter den bestehenden Straßen */
function under(g, G) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const j of G.works.jobs) if (j.kind === 'road') {
    const w = half(j.pl.cls) * 2, q = path(j), done = path(j, 1 - j.left / j.time); g.lineCap = 'butt';
    g.lineWidth = w + 7; g.strokeStyle = '#fff'; g.stroke(q.top); g.strokeStyle = '#d0342a'; g.setLineDash([5, 5]); g.stroke(q.top); g.setLineDash([]);
    g.lineWidth = w + 4; g.lineCap = 'round'; g.strokeStyle = DIRT; g.stroke(q.top);
    g.lineCap = 'butt'; g.lineWidth = w; g.strokeStyle = ASP; g.stroke(done.top); /* der Asphalt wächst entlang der Strecke */
    g.strokeStyle = DIRT; g.lineWidth = 2; g.setLineDash([6, 5]); g.stroke(q.deep); g.setLineDash([]); g.globalAlpha = 0.35; g.strokeStyle = '#2e363c'; g.lineWidth = w; g.stroke(done.deep); g.globalAlpha = 1;
  }
  g.lineCap = 'butt';
}
/* über den Straßen, unter den Autos */
function over(g, G, t, drawNode) {
  for (const j of G.works.jobs) {
    const f = 1 - j.left / j.time;
    if (j.kind === 'road') {
      const seg = j.pl.E, n = Math.min(seg.length - 1, Math.floor(f * seg.length)), [x, y, d, lv] = seg[n], s = [x, y, x + DX[d], y + DY[d]], k = f * seg.length % 1, h = Math.atan2(DY[d], DX[d]), o = half(j.pl.cls) + 1; if (lv < 0) continue; /* gräbt unter der Erde */
      digger(g, (s[0] + (s[2] - s[0]) * k) * CELL - Math.sin(h) * o, (s[1] + (s[3] - s[1]) * k) * CELL + Math.cos(h) * o, h, t); continue;
    }
    const R = T[j.pl.type].R, hh = R ? (R + 0.5) * CELL - 3 : 21; g.save(); g.translate(j.pl.x * CELL, j.pl.y * CELL);
    if (R) {
      if (!j.J) Object.defineProperty(j, 'J', { value: KP.build(j.pl.type, G.net.placedArms(j.pl), j.pl.rot || 0, j.pl.mir), configurable: true });
      g.globalAlpha = 0.5; g.fillStyle = DIRT; g.fillRect(-hh, -hh, hh * 2, hh * 2); g.globalAlpha = 0.15 + 0.6 * f; drawNode(g, j.J); g.globalAlpha = 1;
    }
    const b = new Path2D(); b.rect(-hh, -hh, hh * 2, hh * 2); fence(g, b, R ? 2.4 : 1.8); g.restore();
    digger(g, j.pl.x * CELL + hh - 6, j.pl.y * CELL + hh - 6, 3.6, t); if (R > 1) digger(g, j.pl.x * CELL - hh + 16, j.pl.y * CELL - hh + 14, 0.6, t + 2);
  }
}
/* Blaulicht und Rauch an Unfallstellen */
function wrecks(g, G, t, z) {
  for (const w of G.works.wrecks) {
    const age = w.time - w.left;
    g.fillStyle = 'rgba(70,70,70,.28)'; for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i / 4) % 1; g.globalAlpha = (1 - q) * Math.min(1, w.left / 4); g.beginPath(); g.arc(w.x + q * 9 + i, w.y - q * 16, 2 + q * 5, 0, 7); g.fill(); } g.globalAlpha = 1;
    if (age < 2.5) continue; /* der Rettungswagen braucht einen Moment */
    const x = w.x - Math.sin(w.h) * 9, y = w.y + Math.cos(w.h) * 9, on = Math.floor(t * 5) % 2;
    g.save(); g.translate(x, y); g.rotate(w.h); g.fillStyle = 'rgba(60,120,255,.22)'; g.beginPath(); g.arc(on ? 2 : -2, 0, Math.max(12, 9 / z), 0, 7); g.fill();
    g.fillStyle = '#fff'; g.fillRect(-5, -2, 10, 4); g.fillStyle = '#e0452f'; g.fillRect(-5, -0.6, 10, 1.2); g.fillStyle = on ? '#2f7bff' : '#a9c8ff'; g.fillRect(1.6, -2, 1.4, 1.9); g.fillStyle = on ? '#a9c8ff' : '#2f7bff'; g.fillRect(1.6, 0.1, 1.4, 1.9); g.restore();
  }
}
function labels(g, G, z, tag) {
  for (const j of G.works.jobs) {
    let x, y; if (j.kind === 'road') { [x, y] = j.pl.E[j.pl.E.length >> 1]; } else { x = j.pl.x; y = j.pl.y; }
    tag(g, x * CELL, y * CELL - 24 / z, z, `Baustelle ${Math.ceil(j.left / G.works.pace(j))} s`, '#ffcf1f', '#111', '#111', 11);
  }
  for (const w of G.works.wrecks) tag(g, w.x, w.y - 28 / z, z, 'Unfall', '#c1261c', '#fff', '#fff', 12);
  if (z > 0.35) for (const J of G.net.nodes.values()) if (G.works.spot(J) && !G.works.wrecks.some(w => w.J === J)) tag(g, J.x * CELL, J.y * CELL - 26 / z, z, 'Unfallschwerpunkt', '#fff', '#c1261c', '#c1261c', 11);
}
/* Signalgeber: je Zufahrt und Signalgruppe ein Kasten mit drei Lichtern */
function heads(J) {
  const by = new Map();
  for (const m of J.mv) for (const h of m.holds) if (h.g) {
    const p = m.P.find(p => p.s >= h.s) || m.P[m.P.length - 1], s = { x: p.x, y: p.y, h: p.h, z: Math.round(p.z), g: h.g.replace('>', ''), r: -p.x * Math.sin(p.h) + p.y * Math.cos(p.h) };
    const k = [m.a, s.g, s.z, Math.round(h.s / 30)].join(); if (!by.has(k) || by.get(k).r < s.r) by.set(k, { ...s, a: m.a });
  }
  const L = [...by.values()];
  for (const s of L) s.side = !L.some(o => o !== s && o.a === s.a && o.z === s.z && o.r > s.r + 1 && Math.hypot(o.x - s.x, o.y - s.y) < 25);
  return L;
}
function lights(g, J, b, z) {
  if (!J.phases) return; if (!J.heads) J.heads = heads(J); const k = Math.max(1, Math.min(2.3, 1.15 / z));
  for (const s of J.heads) {
    if (s.z !== b) continue; const next = J.phases[J.ph].includes(s.g), on = next && !J.clear, old = J.clear > 0.7 && J.was !== undefined && J.phases[J.was].includes(s.g);
    g.save(); g.translate(J.x * CELL + s.x, J.y * CELL + s.y); g.rotate(s.h); g.translate(2.5, s.side ? LW / 2 + 2.6 * k : 0); g.scale(k, k);
    g.fillStyle = '#15181b'; g.beginPath(); g.roundRect(-1.6, -1.6, 8.6, 3.2, 1.3); g.fill();
    const lamp = (x, c, l) => { g.fillStyle = l ? c : '#3c4146'; g.beginPath(); g.arc(x, 0, 1.15, 0, 7); g.fill(); };
    lamp(5.4, '#ff4334', !on && !old); lamp(2.7, '#ffc21f', old || next && J.clear > 0); lamp(0, '#35d06a', on); g.restore();
  }
}
/* verständliche Namen der Grünphasen */
const PH = { m: 'Querstraße', x: 'Abfahrten', l: 'Linksabbieger', n: 'Richtung 1', s: 'Richtung 2' };
function phaseName(J, i) {
  const g = J.phases[i][0], d = g.match(/[01]$/); if (!d) return PH[g] || 'Phase ' + (i + 1);
  return ((+d[0] + J.rot) % 2 ? 'Senkrecht' : 'Waagerecht') + (g[0] === 'l' ? ', links ab' : '');
}
root.WVIEW = { under, over, wrecks, labels, lights, phaseName };
})(this);
