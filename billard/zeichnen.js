/* Alles Gemalte: Boden, Tisch, Löcher, Kugeln, Queue. Tuch und Holz werden einmal vorgezeichnet, nur Bewegtes jedes Bild neu. */
(function (root) {
  'use strict';
  const K = root.Kugel, TAU = Math.PI * 2, INK = '#2b1145', CREME = '#fff6e6', NACHT = '#150a24';
  const FARBEN = ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a'];

  const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
  const scheibe = (c, x, y, r, f) => { kreis(c, x, y, r); c.fillStyle = f; c.fill(); };
  const ring = (c, x, y, r, w, f) => { kreis(c, x, y, r); c.lineWidth = w; c.strokeStyle = f; c.stroke(); };
  function misch(a, b, t) { const p = (h, i) => parseInt(h.slice(i, i + 2), 16); return '#' + [1, 3, 5].map(i => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0')).join(''); }
  function pfad(c, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }

  /** Fester Teil des Tischs. v: { w, h, s, ox, oy } in Gerätepixeln, ohne Boden wenn nurTisch. */
  function backe(def, v) {
    const k = document.createElement('canvas'); k.width = v.w; k.height = v.h; const c = k.getContext('2d'), [b1, b2] = def.boden;
    c.fillStyle = b1; c.fillRect(0, 0, v.w, v.h); c.setTransform(v.s, 0, 0, v.s, v.ox, v.oy);
    const x0 = -v.ox / v.s, y0 = -v.oy / v.s, x1 = x0 + v.w / v.s, y1 = y0 + v.h / v.s; // Dielen
    c.fillStyle = b2; for (let i = Math.floor(x0 / 60) - 1; i * 60 < x1; i++) { c.fillRect(i * 60, y0, 30, y1 - y0); }
    c.fillStyle = b1; for (let i = Math.floor(x0 / 30) - 1; i * 30 < x1; i++) for (let y = Math.floor(y0 / 170) * 170 + (i * 67) % 170; y < y1; y += 170) c.fillRect(i * 30, y, 30, 2.5);
    c.lineJoin = 'round'; const rand = (w, f, dy) => { c.save(); c.translate(0, dy || 0); pfad(c, def.umriss); c.lineWidth = w; c.strokeStyle = f; c.stroke(); c.restore(); };
    rand(48, '#1a0a3355', 9); rand(48, misch(def.holz, NACHT, 0.4), 4); rand(48, def.holz); rand(40, misch(def.holz, '#ffffff', 0.14)); rand(33, def.holz);
    rand(16, misch(def.tuch, NACHT, 0.42)); rand(12, misch(def.tuch, NACHT, 0.22));
    pfad(c, def.umriss); c.fillStyle = def.tuch; c.fill();
    c.save(); pfad(c, def.umriss); c.clip(); c.translate(0, 0); pfad(c, def.umriss); c.lineWidth = 14; c.strokeStyle = misch(def.tuch, NACHT, 0.16); c.stroke();
    if (def.sog) spirale(c, def);
    if (def.eis) eisflaeche(c, def.eis);
    if (!def.sog && !def.scheibe && !def.balken && !def.eis) { c.fillStyle = misch(def.tuch, '#ffffff', 0.22); c.fillRect(26, 448, 308, 2); scheibe(c, ...def.weiss, 3.5, misch(def.tuch, '#ffffff', 0.4)); }
    c.restore();
    // Visierpunkte auf dem Holz
    const mitte = def.umriss.reduce((a, p) => [a[0] + p[0] / def.umriss.length, a[1] + p[1] / def.umriss.length], [0, 0]);
    if (!def.oval) for (let i = 0; i < def.umriss.length; i++) {
      const a = def.umriss[i], b = def.umriss[(i + 1) % def.umriss.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let nx = dy / l, ny = -dx / l; if (K.drin(def.umriss, (a[0] + b[0]) / 2 + nx * 4, (a[1] + b[1]) / 2 + ny * 4)) { nx = -nx; ny = -ny; }
      const n = Math.max(2, Math.round(l / 72)); for (let j = 1; j < n; j++) scheibe(c, a[0] + dx * j / n + nx * 16, a[1] + dy * j / n + ny * 16, 2.3, CREME);
    } else for (let i = 0; i < 28; i++) { const a = (i + 0.5) / 28 * TAU; scheibe(c, mitte[0] + Math.cos(a) * 170, mitte[1] + Math.sin(a) * 290, 2.3, CREME); }
    c.setTransform(1, 0, 0, 1, 0, 0); return k;
  }
  function spirale(c, def) {
    c.lineCap = 'round';
    for (let arm = 0; arm < 5; arm++) { c.beginPath(); for (let t = 0; t <= 60; t++) { const f = t / 60, r = 20 + f * 270, a = arm / 5 * TAU + (1 - f) * (1 - f) * 5; c.lineTo(180 + Math.cos(a) * r * 0.62, 300 + Math.sin(a) * r); } c.lineWidth = 11; c.strokeStyle = misch(def.tuch, NACHT, 0.17); c.stroke(); }
  }
  function eisflaeche(c, e) {
    c.beginPath(); c.roundRect(e.x, e.y, e.w, e.h, 34); c.fillStyle = '#e3f6fb'; c.fill(); c.save(); c.clip(); c.lineCap = 'round';
    c.strokeStyle = '#bfe4ef'; c.lineWidth = 2.5; for (const [x, y, r, a, b] of [[120, 160, 60, 0, 2], [240, 260, 80, 2, 4], [130, 380, 70, 4.4, 6], [230, 470, 50, 1, 3], [200, 120, 40, 3, 5]]) { c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); c.beginPath(); c.arc(x + 5, y + 3, r, a + 0.1, b - 0.2); c.stroke(); }
    ring(c, 180, 300, 44, 4, '#ff9db4'); c.fillStyle = '#ff9db4'; c.fillRect(58, 298, 78, 4); c.fillRect(224, 298, 78, 4); c.restore();
  }

  function loch(c, x, y, g, def) { if (g <= 0) return; scheibe(c, x, y, 21.5 * g, misch(def.holz, NACHT, 0.55)); scheibe(c, x, y, 18.5 * g, NACHT); scheibe(c, x, y + 2.5 * g, 14.5 * g, '#000'); }

  /** Bewegliches auf dem Tuch, unter den Kugeln. */
  function boden(c, w, zeit, knall) {
    const d = w.def;
    if (d.scheibe) {
      const s = d.scheibe; c.save(); c.translate(s.x, s.y); c.rotate(w.scheibe); scheibe(c, 0, 0, s.r + 4, misch(d.tuch, NACHT, 0.35));
      for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s.r, i / 10 * TAU, (i + 1) / 10 * TAU); c.fillStyle = i & 1 ? '#f0b64d' : '#ffd98a'; c.fill(); }
      scheibe(c, 0, 0, 15, '#c9842a'); scheibe(c, 0, 0, 8, '#ffe9bd'); c.restore();
      c.strokeStyle = misch(d.tuch, '#ffffff', 0.55); c.lineWidth = 4; c.lineCap = 'round'; // Pfeile zeigen die Drehrichtung
      for (const a of [-0.6, Math.PI - 0.6]) { const q = s.r + 15, e = a + 0.75, x = s.x + Math.cos(e) * q, y = s.y + Math.sin(e) * q; c.beginPath(); c.arc(s.x, s.y, q, a, e); c.stroke(); c.beginPath(); c.moveTo(x + Math.cos(e - 2.2) * 9, y + Math.sin(e - 2.2) * 9); c.lineTo(x, y); c.lineTo(x + Math.cos(e - 0.9) * 9, y + Math.sin(e - 0.9) * 9); c.stroke(); }
    }
    if (w.naechste && !w.umzug) { c.setLineDash([5, 5]); for (const p of w.naechste) ring(c, p[0], p[1], 17, 2.5, '#fff6e6b0'); c.setLineDash([]); }
    for (const p of w.loecher) loch(c, p[0], p[1], w.lochGroesse, d);
    for (const t of d.tore || []) for (const p of [t.a, t.b]) {
      scheibe(c, p[0], p[1], t.r + 4, misch(d.tuch, NACHT, 0.4)); scheibe(c, p[0], p[1], t.r, '#120a2e'); c.strokeStyle = t.farbe; c.lineWidth = 3.5; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const a = zeit * 2.2 + i / 3 * TAU; c.beginPath(); for (let j = 0; j <= 12; j++) { const q = 3 + j / 12 * (t.r - 3), b = a + j * 0.17; c.lineTo(p[0] + Math.cos(b) * q, p[1] + Math.sin(b) * q); } c.stroke(); }
      ring(c, p[0], p[1], t.r + 1, 3, t.farbe);
    }
    (d.pilze || []).forEach((p, i) => {
      const k = knall[i] || 0, r = p.r * (1 + k * 0.22), f = ['#ff4d8d', '#ffc23d', '#38d6c4', '#ff8a3d', '#8f7bff'][i % 5];
      scheibe(c, p.x + 2, p.y + 5, r, '#0a041866'); scheibe(c, p.x, p.y, r, k > 0.2 ? '#fff' : misch(f, NACHT, 0.35)); scheibe(c, p.x, p.y - 2, r - 2.5, f); scheibe(c, p.x, p.y - 2, r * 0.55, CREME);
      c.beginPath(); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU - Math.PI / 2, q = r * (j & 1 ? 0.2 : 0.44); c.lineTo(p.x + Math.cos(a) * q, p.y - 2 + Math.sin(a) * q); } c.fillStyle = f; c.fill();
    });
  }
  function balken(c, w) {
    const k = w.def.balken; if (!k) return; const s = w.balkenSeg(); c.lineCap = 'round';
    const zug = (w_, f, dy) => { c.beginPath(); c.moveTo(s.ax, s.ay + dy); c.lineTo(s.ax + s.dx, s.ay + s.dy + dy); c.lineWidth = w_; c.strokeStyle = f; c.stroke(); };
    zug(14, '#1a0a3340', 5); zug(14, '#c9842a', 0); zug(9, '#ffc84f', -1); scheibe(c, k.x, k.y, 12, '#8a4a16'); scheibe(c, k.x, k.y - 1, 8, '#ffe3a0');
  }

  /* ---------- Kugeln: gemalte Punkte und Streifen drehen sich mit ---------- */
  const eins = () => [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function zufall() { let m = eins(); for (let i = 0; i < 4; i++) m = drehe(m, Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 6 - 3, 1); return m; }
  /** Matrix m um die Drehung (wx, wy, wz) · dt weiterdrehen. */
  function drehe(m, wx, wy, wz, dt) {
    const w = Math.hypot(wx, wy, wz), a = w * dt; if (a < 1e-5) return m; const x = wx / w, y = wy / w, z = wz / w, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
    const r = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c], o = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j]); return o;
  }
  const an = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  /** Runder Fleck auf der Kugel um die Achse a, Halbmesser g in Bogenmaß. */
  function fleck(c, r, m, a, g, f) {
    const p = an(m, a); if (p[2] < -0.1) return; const d = Math.hypot(p[0], p[1]), q = Math.sin(g) * r, k = Math.cos(g) * r;
    c.beginPath(); c.ellipse(p[0] * k, p[1] * k, Math.max(0.1, q * Math.max(0.05, p[2])), q, d ? Math.atan2(p[1], p[0]) : 0, 0, TAU); c.fillStyle = f; c.fill();
  }
  const ACHSEN = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  function kugel(c, x, y, r, wer, m) {
    c.save(); c.translate(x, y);
    const f = wer === K.WEISS ? '#ffffff' : wer === K.SCHWARZ ? '#1b1026' : FARBEN[wer]; scheibe(c, 0, 0, r, f); c.save(); kreis(c, 0, 0, r); c.clip();
    if (wer === K.WEISS) for (const a of ACHSEN) fleck(c, r, m, a, 0.2, '#e8336d');
    else if (wer === K.SCHWARZ) {
      for (const a of [ACHSEN[4], ACHSEN[5]]) { fleck(c, r, m, a, 0.62, '#fff'); const p = an(m, a); if (p[2] > 0.35) { c.save(); c.translate(p[0] * r * 0.85, p[1] * r * 0.85); c.scale(Math.max(0.5, p[2]), 1); c.fillStyle = '#1b1026'; c.font = `400 ${r * 0.95}px "Bagel Fat One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('8', 0, r * 0.05); c.restore(); } }
    } else if (wer === 0 || wer === 1) for (const a of ACHSEN) fleck(c, r, m, a, wer ? 0.3 : 0.44, '#fff');
    else { // Gelb und Grün haben einen Streifen
      c.beginPath(); let auf = false; const n = 28; c.lineWidth = r * 0.62; c.strokeStyle = '#fff'; c.lineCap = 'butt';
      for (let i = 0; i <= n * 2; i++) { const a = i / n * TAU, p = an(m, [Math.cos(a), Math.sin(a), 0]); if (p[2] > -0.05) { auf ? c.lineTo(p[0] * r, p[1] * r) : c.moveTo(p[0] * r, p[1] * r); auf = true; } else auf = false; } c.stroke();
    }
    ring(c, -r * 0.28, -r * 0.34, r * 1.28, r * 0.6, wer === K.SCHWARZ ? '#00000070' : '#2b114533'); c.restore();
    c.beginPath(); c.ellipse(-r * 0.36, -r * 0.44, r * 0.26, r * 0.17, -0.7, 0, TAU); c.fillStyle = wer === K.SCHWARZ ? '#ffffff90' : '#ffffffd8'; c.fill();
    c.restore();
  }
  const schatten = (c, x, y, r) => { c.beginPath(); c.ellipse(x + r * 0.22, y + r * 0.42, r * 1.02, r * 0.95, 0, 0, TAU); c.fillStyle = '#1a0a3350'; c.fill(); };

  /** Queue: Spitze liegt weg Einheiten hinter der Kugelmitte. */
  function queue(c, x, y, winkel, weg, farbe, sicht) {
    c.save(); c.globalAlpha = sicht === undefined ? 1 : sicht; c.translate(x, y); c.rotate(winkel); c.translate(-weg, 0);
    const teil = (a, b, f, dy) => { const w = t => 2.3 + -t / 330 * 3; c.beginPath(); c.moveTo(a, -w(a) + dy); c.lineTo(b, -w(b) + dy); c.lineTo(b, w(b) + dy); c.lineTo(a, w(a) + dy); c.closePath(); c.fillStyle = f; c.fill(); };
    c.save(); c.rotate(-winkel); c.translate(3, 8); c.rotate(winkel); teil(0, -330, '#1a0a3340', 0); c.restore();
    teil(0, -330, '#e9b872', 0); teil(0, -4, '#3d7fd6', 0); teil(-4, -13, CREME, 0); teil(-200, -330, farbe, 0); teil(-194, -200, CREME, 0); c.restore();
  }

  /** Ziellinie aus Kugel.ziel(). */
  function linie(c, z, farbe, x, y) {
    const zug = (w, f) => { c.beginPath(); c.moveTo(x, y); let neu = false; for (const p of z.pts) { if (!p) { neu = true; continue; } neu ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); neu = false; } c.lineWidth = w; c.strokeStyle = f; c.stroke(); };
    c.lineJoin = 'round'; c.lineCap = 'round'; zug(4.5, '#2b114566'); zug(2, '#ffffff');
    const t = z.treffer; if (!t) { if (z.loch) ring(c, z.loch[0], z.loch[1], 12, 3, '#ff5a5a'); return; }
    ring(c, t.x, t.y, K.R, 4, '#2b114566'); ring(c, t.x, t.y, K.R, 2, '#fff');
    const pfeil = (x0, y0, dx, dy, l, f) => { for (const [w, s] of [[5, '#2b114566'], [2.6, f]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + dx * l, y0 + dy * l); c.lineWidth = w; c.strokeStyle = s; c.stroke(); } };
    const v = Math.hypot(t.vx, t.vy), b = t.ziel; if (v > 25) pfeil(t.x, t.y, t.vx / v, t.vy / v, Math.min(34, 8 + v / 14), '#ffffff'); pfeil(b.x + t.nx * K.R, b.y + t.ny * K.R, t.nx, t.ny, 52, farbe(b.wer));
  }

  root.Mal = { FARBEN, INK, CREME, kreis, scheibe, ring, misch, backe, boden, balken, kugel, schatten, queue, linie, drehe, zufall, eins };
})(window);
