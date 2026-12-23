/* Malt die Holztiere: Sperrholzkante, Farbe mit Maserung, Bemalung.
   Kante und Vorderseite werden einmal vorgezeichnet, die Augen leben. */
(function () {
  'use strict';
  const { FORMS, corners } = window.Stack;
  const DEPTH = 9;                      // Dicke des Holzes in Zeicheneinheiten
  const cache = new Map();

  function trace(g, pts) {
    const k = corners(pts);
    g.beginPath();
    g.moveTo(k[0].out[0], k[0].out[1]);
    for (let i = 1; i <= k.length; i++) { const c = k[i % k.length]; g.lineTo(c.in[0], c.in[1]); g.quadraticCurveTo(c.c[0], c.c[1], c.out[0], c.out[1]); }
    g.closePath();
  }
  function soft(g, pts) {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const last = i === pts.length - 2, p = pts[i], q = pts[i + 1];
      g.quadraticCurveTo(p[0], p[1], last ? q[0] : (p[0] + q[0]) / 2, last ? q[1] : (p[1] + q[1]) / 2);
    }
    if (pts.length === 2) g.lineTo(pts[1][0], pts[1][1]);
  }
  function shape(g, s) {
    if (s[0] === 'p') { g.fillStyle = s[1]; trace(g, s[2]); g.fill(); }
    else if (s[0] === 'e') { g.fillStyle = s[1]; g.beginPath(); g.ellipse(s[2], s[3], s[4], s[5], s[6] || 0, 0, 7); g.fill(); }
    else { g.strokeStyle = s[1]; g.lineWidth = s[2]; g.lineCap = g.lineJoin = 'round'; soft(g, s[3]); g.stroke(); }
  }

  // Vorderseite und Silhouette in Holzfarbe als Bilder, scale = Pixel je Meter
  function sprite(kind, flip, scale) {
    const key = kind * 2 + (flip ? 1 : 0);
    let s = cache.get(key);
    if (s && s.scale === scale) return s;
    const F = FORMS[kind], d = F.def, u = scale / 100;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of d.body) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const pad = 4, w = Math.ceil((x1 - x0 + pad * 2) * u), h = Math.ceil((y1 - y0 + pad * 2) * u);
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
      if (flip) { g.translate(w, 0); g.scale(-1, 1); } g.scale(u, u); g.translate(pad - x0, pad - y0); return [c, g]; };
    const [face, g] = mk(), [wood, e] = mk();
    trace(e, d.body); e.fillStyle = '#dcb27a'; e.fill();
    trace(g, d.body); g.fillStyle = d.color; g.fill();
    g.save(); g.clip();
    for (const s of d.paint) shape(g, s);
    // Maserung
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const y = y0 + (i + 0.5) * (y1 - y0) / 9, k = Math.sin(kind * 7 + i * 2.3) * 7;
      g.strokeStyle = i % 2 ? 'rgba(60,20,0,.055)' : 'rgba(255,255,255,.09)'; g.lineWidth = 2 + (i % 3);
      g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo(x0 + (x1 - x0) * 0.3, y + k, x0 + (x1 - x0) * 0.65, y - k, x1, y + k * 0.4); g.stroke();
    }
    // gefaste Kante: oben hell, unten dunkel
    trace(g, d.body); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.2)'; g.stroke();
    g.restore();
    const ox = flip ? w - (F.c[0] + pad - x0) * u : (F.c[0] + pad - x0) * u;
    s = { scale, face, wood, ox, oy: (F.c[1] + pad - y0) * u };
    cache.set(key, s);
    return s;
  }

  // g ist so eingestellt, dass 1 Einheit = 1 Meter ist und y nach unten zeigt.
  // mood: 0 ruhig, 1 erschrocken; look: Weltpunkt, zu dem die Augen schauen
  function animal(g, p, x, y, a, scale, opt) {
    const kind = p.kind, flip = p.flip, size = p.size || 1, s = sprite(kind, flip, scale), k = size / scale, d = FORMS[kind].def, c = FORMS[kind].c, o = opt || {};
    for (let i = 3; i > 0; i--) {
      g.save(); g.translate(x, y - DEPTH * 0.01 * i / 3); g.rotate(a); g.scale(k, k); g.drawImage(s.wood, -s.ox, -s.oy); g.restore();
    }
    g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.drawImage(s.face, -s.ox, -s.oy); g.restore();
    g.save(); g.translate(x, y); g.rotate(a); g.scale(size, size);
    const mood = o.mood || 0, ca = Math.cos(-a), sa = Math.sin(-a);
    for (const e of d.eyes) {
      const ex = (e[0] - c[0]) * 0.01 * (flip ? -1 : 1), ey = (e[1] - c[1]) * 0.01, r = e[2] * 0.01 * (1 + mood * 0.35);
      if (o.blink && mood < 0.3) {
        g.strokeStyle = '#1c2747'; g.lineWidth = 0.035; g.lineCap = 'round';
        g.beginPath(); g.moveTo(ex - r * 0.8, ey); g.quadraticCurveTo(ex, ey + r * 0.5, ex + r * 0.8, ey); g.stroke();
        continue;
      }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, r, 0, 7); g.fill();
      let dx = flip ? -0.4 : 0.4, dy = 0;
      if (o.look) {
        const wx = (o.look[0] - x) / size, wy = (o.look[1] - y) / size;
        dx = wx * ca - wy * sa - ex; dy = wx * sa + wy * ca - ey;
        const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      }
      const pr = r * (0.62 - mood * 0.27);
      g.fillStyle = '#1c2747'; g.beginPath(); g.arc(ex + dx * (r - pr) * 0.85, ey + dy * (r - pr) * 0.85, pr, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(ex + dx * (r - pr) * 0.85 - pr * 0.3, ey + dy * (r - pr) * 0.85 - pr * 0.35, pr * 0.3, 0, 7); g.fill();
    }
    g.restore();
  }

  window.Paint = { animal, sprite, trace, shape, clear: () => cache.clear() };
})();
