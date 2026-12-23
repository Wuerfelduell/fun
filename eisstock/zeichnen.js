/* Alles Gemalte: Teich bei Nacht, Stöcke, Daube. Die Kamera ist eine echte Lochkamera über dem Eis (Cam),
   aber gemalt wird flach in 2D: der Boden als Vieleck, Kreise als Ellipsen, Bäume und Hütte als fertige Bilder. */
(function (root) {
  'use strict';
  const G = root.Eis, TAU = Math.PI * 2, INK = '#2b1145', COLORS = ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a'];
  const DARK = ['#b01f35', '#1746c4', '#d18f00', '#0b8550'], LIGHT = ['#ff7a70', '#74a4ff', '#ffe071', '#5bdc9b'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const oval = (c, x, y, rx, ry, f, a) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a || 0, 0, TAU); c.fillStyle = f; c.fill(); };
  function dice(seed) { let s = seed * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  /* ---------- Kamera ---------- */
  /** ty: angeschauter Punkt auf der Mittellinie, D: Abstand, th: Neigung, s: Pixel je Einheit dort, oy: Bildhöhe dieses Punkts */
  class Cam {
    constructor(q) { Object.assign(this, q); this.sn = Math.sin(q.th); this.cs = Math.cos(q.th); this.f = q.s * q.D; this.cy = q.ty - this.cs * q.D; this.cz = this.sn * q.D; }
    /** Weltpunkt zu [x, y, Pixel je Einheit]. */
    at(x, y, z) {
      const dy = y - this.cy, dz = (z || 0) - this.cz, dep = Math.max(1, dy * this.cs - dz * this.sn), up = dy * this.sn + dz * this.cs;
      return [this.ox + this.f * x / dep, this.oy - this.f * up / dep, this.f / dep];
    }
    /** Bildpunkt zurück aufs Eis. */
    ground(sx, sy) {
      const u = (this.oy - sy) / this.f, t = this.cz / (this.sn - u * this.cs); // dep = t
      return [(sx - this.ox) / this.f * t, this.cy + t * (this.cs + u * this.sn)];
    }
    /** Wie flach Kreise hier liegen (1 = von oben). */
    flat(y) { return this.cz / Math.hypot(y - this.cy, this.cz); }
    static mix(a, b, t) { const q = {}; for (const k of ['ty', 'D', 'th', 's', 'ox', 'oy']) q[k] = mix(a[k], b[k], t); return new Cam(q); }
  }

  /* ---------- vorgezeichnete Bilder ---------- */
  const S = {};
  function sprite(w, h, k, fn) { const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const c = cv.getContext('2d'); c.scale(k, k); fn(c); cv.uw = w; cv.uh = h; return cv; }
  function glow(r, g, b) { return sprite(64, 64, 1, c => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${r},${g},${b},1)`); q.addColorStop(0.35, `rgba(${r},${g},${b},.42)`); q.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }); }
  function tree(seed, a, b) {
    return sprite(80, 120, 2, c => {
      const r = dice(seed); c.fillStyle = '#3a1d4d'; c.fillRect(35, 96, 10, 22);
      for (let i = 0; i < 4; i++) {
        const y = 100 - i * 24, w = 37 - i * 7.5, top = y - 40; c.beginPath(); c.moveTo(40, top);
        c.lineTo(40 + w, y - 5); for (let k = 0; k < 5; k++) { const x = 40 + w - (k + 1) * w * 0.4; c.quadraticCurveTo(x + w * 0.2, y + 6 + r() * 3, x, y - 2); } c.closePath(); c.fillStyle = a; c.fill();
        c.save(); c.clip(); c.fillStyle = b; c.beginPath(); c.moveTo(40, top); c.lineTo(40 + w + 6, y + 8); c.lineTo(40 + w * 0.15, y + 8); c.closePath(); c.fill();
        c.fillStyle = '#dfe8ff'; c.beginPath(); c.moveTo(40, top - 2); c.lineTo(40 + w * 0.52, top + 21); c.quadraticCurveTo(44, top + 13, 40, top + 20); c.quadraticCurveTo(34, top + 12, 40 - w * 0.52, top + 21); c.closePath(); c.fill(); c.restore();
      }
    });
  }
  function hut() {
    return sprite(200, 150, 2, c => {
      c.fillStyle = '#5a2b3f'; c.fillRect(28, 62, 144, 84); c.fillStyle = '#6d3547'; for (let y = 62; y < 146; y += 14) c.fillRect(28, y, 144, 11);
      c.fillStyle = '#ffcf6b'; c.fillRect(46, 74, 108, 38); c.fillStyle = '#ffe9ad'; c.fillRect(46, 74, 108, 14);
      // die Wirtin mit Haube
      c.fillStyle = '#ffd0b0'; c.beginPath(); c.arc(100, 95, 12, 0, TAU); c.fill(); c.fillStyle = '#9a5cf0'; c.beginPath(); c.arc(100, 92, 13, Math.PI, 0); c.fill(); c.beginPath(); c.arc(100, 79, 5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(86, 90, 28, 5);
      c.fillStyle = INK; for (const x of [95, 105]) { c.beginPath(); c.arc(x, 98, 1.9, 0, TAU); c.fill(); }
      c.fillStyle = '#fff6e6'; for (const x of [58, 70, 130, 142]) { c.fillRect(x - 4, 103, 8, 9); }
      c.fillStyle = '#8a4757'; c.fillRect(38, 110, 124, 9);
      c.beginPath(); c.moveTo(8, 68); c.lineTo(100, 14); c.lineTo(192, 68); c.lineTo(180, 76); c.lineTo(20, 76); c.closePath(); c.fillStyle = '#eef3ff'; c.fill();
      c.beginPath(); c.moveTo(8, 68); c.lineTo(192, 68); c.lineTo(180, 76); c.lineTo(20, 76); c.closePath(); c.fillStyle = '#b9c6ee'; c.fill();
      c.fillStyle = '#ff8a3c'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(46 + i * 18, 72); c.lineTo(64 + i * 18, 72); c.lineTo(55 + i * 18, 82); c.fillStyle = i % 2 ? '#fff6e6' : '#ff8a3c'; c.fill(); }
    });
  }
  function snowman() {
    return sprite(70, 110, 2, c => {
      c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = '#6d3547'; c.beginPath(); c.moveTo(18, 58); c.lineTo(3, 40); c.moveTo(52, 58); c.lineTo(67, 44); c.stroke();
      for (const [y, r] of [[85, 24], [54, 18], [29, 14]]) { c.beginPath(); c.arc(35, y, r, 0, TAU); c.fillStyle = '#b9c6ee'; c.fill(); c.save(); c.clip(); c.beginPath(); c.arc(31, y - 3, r, 0, TAU); c.fillStyle = '#f7faff'; c.fill(); c.restore(); }
      c.fillStyle = '#ff8fb8'; c.beginPath(); c.roundRect(20, 38, 30, 8, 4); c.fill(); c.fillRect(42, 42, 7, 20);
      c.fillStyle = INK; for (const x of [30, 41]) { c.beginPath(); c.arc(x, 26, 2.3, 0, TAU); c.fill(); } c.beginPath(); c.arc(35, 56, 2.4, 0, TAU); c.arc(35, 66, 2.4, 0, TAU); c.fill();
      c.fillStyle = '#ff8a3c'; c.beginPath(); c.moveTo(35, 28); c.lineTo(49, 33); c.lineTo(35, 34); c.fill(); c.fillStyle = INK; c.fillRect(19, 14, 32, 4); c.fillRect(25, 1, 20, 14);
    });
  }
  function init() {
    if (S.tree) return; S.tree = [tree(3, '#1f5a63', '#174651'), tree(8, '#27506e', '#1c3d58')]; S.hut = hut(); S.man = snowman();
    S.warm = glow(255, 206, 110); S.white = glow(255, 246, 214); S.hole = glow(0, 0, 0); S.cold = glow(214, 240, 255);
  }
  const bill = (c, cam, im, x, y, h) => { const [sx, sy, s] = cam.at(x, y, 0), H = h * s * 0.92, W = H * im.uw / im.uh; if (sy - H < cam.H && sx + W > 0 && sx - W < cam.W) c.drawImage(im, sx - W / 2, sy - H, W, H); };
  const light = (c, im, x, y, rx, ry, a) => { c.globalAlpha = a; c.drawImage(im, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1; };

  /* ---------- der Platz ---------- */
  const POSTS = [-6, 9, 24, 39, 54], SIDE = G.HALF + 1.9, scratches = [], lumps = [], trees = [];
  { const r = dice(5);
    for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 15, y = -6 + r() * 62, a = (r() - 0.5) * 0.7, l = 1.5 + r() * 5; scratches.push([x, y, x + Math.sin(a) * l, y + Math.cos(a) * l, 0.03 + r() * 0.06]); }
    for (let y = -14; y < 60; y += 1.35) for (const s of [-1, 1]) lumps.push([s * (G.HALF + 0.85 + r() * 0.3), y, 0.85 + r() * 0.45]);
    for (let x = -9; x <= 9; x += 1.4) lumps.push([x, G.BACK + 1.1 + r() * 0.3, 0.9 + r() * 0.5]);
    lumps.sort((a, b) => b[1] - a[1]);
    for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, y = -10 + i * 1.55 + r() * 2; trees.push([s * (14.5 + r() * 12), y, 9 + r() * 5, r() < 0.5 ? 0 : 1]); }
    for (let i = 0; i < 12; i++) trees.push([-27 + i * 5 + r() * 2, 71 + r() * 7, 10 + r() * 5, i % 2]);
  }
  const PROPS = [...trees.map(([x, y, h, k]) => ({ y, draw: (c, cam) => bill(c, cam, S.tree[k], x, y, h) })),
    { y: 64, hut: true, draw: (c, cam) => bill(c, cam, S.hut, 0, 64, 10) }, { y: 50, draw: (c, cam) => bill(c, cam, S.man, 12, 50, 5) }, { y: 20, draw: (c, cam) => bill(c, cam, S.man, -12.2, 20, 5) },
    ...POSTS.flatMap(y => [-1, 1].map(s => ({ y, post: s })))].sort((a, b) => b.y - a.y);

  const poly = (c, cam, pts, f) => { c.beginPath(); pts.forEach(([x, y], i) => { const p = cam.at(x, y); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = f; c.fill(); };
  /** Kreis auf dem Eis; durch Punkte statt Ellipse, damit große Ringe auch schräg stimmen. */
  function ring(c, cam, x, y, r) { c.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, p = cam.at(x + Math.cos(a) * r, y + Math.sin(a) * r); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.closePath(); }
  const band = (c, cam, y, w, f) => poly(c, cam, [[-G.HALF, y - w], [G.HALF, y - w], [G.HALF, y + w], [-G.HALF, y + w]], f);

  /** Boden, Eis, Haus und Schneewände. q: { dark, ice, glide } */
  function place(c, cam, q) {
    c.fillStyle = q.dark ? '#262456' : '#474a94'; c.fillRect(0, 0, cam.W, cam.H);
    if (!q.dark) for (const y of [2, 24, 46, 64]) for (const s of [-1, 1]) { const p = cam.at(s * 12, y); light(c, S.warm, p[0], p[1], p[2] * 11, p[2] * 7, 0.34); }
    const H = G.HALF, B = G.BACK, slick = q.ice && q.ice.glide > 1;
    poly(c, cam, [[-H - 0.3, -16], [H + 0.3, -16], [H + 0.3, B + 0.8], [-H - 0.3, B + 0.8]], slick ? '#9adcf2' : '#b4dcf0');
    for (const y of [1, 17, 32, 46]) { const p = cam.at(0, y); light(c, S.cold, p[0], p[1], p[2] * 9, p[2] * 6.5, 0.85); }
    const { x, y, r } = G.HOUSE;
    for (const [k, f] of [[1, '#6fb0dc'], [0.7, '#e4f5fc'], [0.4, '#6fb0dc'], [0.12, '#fff']]) { ring(c, cam, x, y, r * k); c.fillStyle = f; c.fill(); }
    band(c, cam, G.LINE, 0.17, '#e0567f'); band(c, cam, 2.6, 0.1, '#7fb6da');
    poly(c, cam, [[-0.06, G.LINE], [0.06, G.LINE], [0.06, y + r], [-0.06, y + r]], '#ffffffa0');
    c.fillStyle = '#ffffff8c'; for (const [x1, y1, x2, y2, w] of scratches) { const a = cam.at(x1, y1), b = cam.at(x2, y2); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] + w * b[2], b[1]); c.lineTo(b[0] - w * b[2], b[1]); c.fill(); }
    if (slick) { c.fillStyle = '#ffffff70'; for (const y0 of [4, 15, 27, 38, 51]) poly(c, cam, [[-7, y0], [-5.6, y0], [-1.6, y0 + 6], [-3, y0 + 6]], '#ffffff70'), poly(c, cam, [[-4.8, y0], [-4.3, y0], [-0.3, y0 + 6], [-0.8, y0 + 6]], '#ffffff70'); }
    if (q.ice && q.ice.snow) for (const z of q.ice.snow) { blob(c, cam, z, 1.02, '#93b4dc', -0.18); blob(c, cam, z, 1, '#ffffff', 0); blob(c, cam, z, 0.62, '#e9f1fd', 0.1); }
    if (q.ice && q.ice.holes) for (const z of q.ice.holes) {
      ring(c, cam, z.x, z.y, z.r + 0.32); c.fillStyle = '#f4fbff'; c.fill(); ring(c, cam, z.x, z.y, z.r); c.fillStyle = '#5b8fc4'; c.fill();
      c.save(); c.clip(); ring(c, cam, z.x, z.y - 0.28, z.r); c.fillStyle = '#152a63'; c.fill(); const p = cam.at(z.x, z.y - 0.1), k = (q.t * 0.35 + z.x) % 1; c.lineWidth = p[2] * 0.09; c.strokeStyle = `rgba(150,200,255,${0.8 * (1 - k)})`; c.beginPath(); c.ellipse(p[0], p[1], p[2] * z.r * k, p[2] * z.r * k * cam.flat(z.y), 0, 0, TAU); c.stroke(); c.restore();
    }
    for (const [lx, ly, lr] of lumps) { const p = cam.at(lx, ly); if (p[1] > cam.H + 90 || p[1] < -40) continue; oval(c, p[0], p[1], lr * p[2] * 1.08, lr * p[2] * 0.8, q.dark ? '#5d63ab' : '#8d9bd8'); oval(c, p[0], p[1] - lr * p[2] * 0.26, lr * p[2], lr * p[2] * 0.68, q.dark ? '#7f88c8' : '#eef3ff'); }
  }
  function blob(c, cam, z, k, f, off) { c.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, d = z.r * k * (1 + 0.05 * Math.sin(a * 5 + z.x) + 0.035 * Math.sin(a * 8 + z.y)), p = cam.at(z.x + Math.cos(a) * d, z.y + off + Math.sin(a) * d); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.closePath(); c.fillStyle = f; c.fill(); }

  /** Bäume, Hütte, Masten. Die Lichterketten kommen in lamps() darüber. */
  function props(c, cam, q) {
    for (const o of PROPS) {
      if (o.hut && q.title) continue; // dort steht der Schriftzug
      if (o.draw) { o.draw(c, cam); continue; }
      const a = cam.at(o.post * SIDE, o.y), b = cam.at(o.post * SIDE, o.y, 6.2), w = a[2] * 0.17;
      c.fillStyle = '#4a2a5e'; c.beginPath(); c.moveTo(a[0] - w, a[1]); c.lineTo(b[0] - w * 0.7, b[1]); c.lineTo(b[0] + w * 0.7, b[1]); c.lineTo(a[0] + w, a[1]); c.fill();
      if (q.ice && q.ice.wind) { // Fähnchen zeigen den Wind
        const d = Math.sign(q.ice.wind), s = b[2]; c.beginPath(); c.moveTo(b[0], b[1]); for (let i = 0; i <= 6; i++) c.lineTo(b[0] + d * i * 0.42 * s, b[1] + Math.sin(q.t * 11 - i) * 0.14 * s * i / 3); for (let i = 6; i >= 0; i--) c.lineTo(b[0] + d * i * 0.42 * s, b[1] + (1.1 - i * 0.12) * s + Math.sin(q.t * 11 - i) * 0.14 * s * i / 3); c.fillStyle = '#ff8a3c'; c.fill();
      }
    }
  }
  function lamps(c, cam, q) {
    for (const s of [-1, 1]) for (let i = 0; i < POSTS.length - 1; i++) {
      const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(cam.at(s * SIDE, mix(POSTS[i], POSTS[i + 1], u), 6 - 5.2 * u * (1 - u))); }
      c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = Math.max(1, pts[4][2] * 0.06); c.strokeStyle = '#2b1145'; c.stroke();
      pts.slice(0, 8).forEach((p, k) => {
        if (p[1] < -30 || p[1] > cam.H + 30) return; const r = p[2] * 0.24, y = p[1] + r;
        if (q.dark) { oval(c, p[0], y, r, r * 1.2, '#6c6496'); return; }
        c.globalCompositeOperation = 'lighter'; light(c, S.warm, p[0], y, r * 5.5, r * 5.5, 0.5 + 0.08 * Math.sin(q.t * 2 + k * 2 + i)); c.globalCompositeOperation = 'source-over'; oval(c, p[0], y, r, r * 1.2, '#fff3c4');
      });
    }
  }
  /** Stromausfall: alles schwarz bis auf Lichtkreise. spots: [x, y, Radius] auf dem Eis */
  let night = null;
  function blackout(c, cam, spots, a) {
    const k = 6, w = Math.ceil(cam.W / k), h = Math.ceil(cam.H / k); if (!night || night.width !== w || night.height !== h) { night = document.createElement('canvas'); night.width = w; night.height = h; }
    const n = night.getContext('2d'); n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, w, h); n.fillStyle = `rgba(16,8,44,${a})`; n.fillRect(0, 0, w, h); n.globalCompositeOperation = 'destination-out';
    for (const [x, y, r] of spots) { const p = cam.at(x, y, 0.6), R = r * p[2] / k; for (let i = 0; i < 2; i++) n.drawImage(S.hole, p[0] / k - R, p[1] / k - R * 0.8, R * 2, R * 1.6); }
    c.imageSmoothingEnabled = true; c.drawImage(night, 0, 0, w * k, h * k);
    c.globalCompositeOperation = 'lighter'; for (const [x, y, r] of spots) { const p = cam.at(x, y, 0.6); light(c, S.warm, p[0], p[1], r * p[2], r * p[2] * 0.8, 0.07); } c.globalCompositeOperation = 'source-over';
  }

  /* ---------- Stock ---------- */
  function tin(c, x, y, r, k, h, side, top) { // Scheibe mit Höhe h (Pixel)
    c.beginPath(); c.ellipse(x, y, r, r * k, 0, 0, Math.PI); c.lineTo(x - r, y - h); c.ellipse(x, y - h, r, r * k, 0, Math.PI, 0, true); c.closePath(); c.fillStyle = side; c.fill(); oval(c, x, y - h, r, r * k, top);
  }
  /** o: { lift, alpha, glow, sink } */
  function stock(c, cam, s, o = {}) {
    const [px, py, u] = cam.at(s.x, s.y), k = cam.flat(s.y), v = Math.sqrt(1 - k * k), i = s.p, r = s.r * u, H = z => z * u * v;
    c.save(); if (o.alpha !== undefined) c.globalAlpha = o.alpha;
    if (o.sink) { c.beginPath(); c.rect(px - r * 3, py - r * 9, r * 6, r * 9 + r * k * 0.8); c.clip(); c.translate(0, o.sink * u * 2.4); }
    oval(c, px + r * 0.22, py + r * 0.16, r * 1.1, r * k * 1.1, '#1c2a6a47');
    if (o.glow) { c.lineWidth = u * 0.16; c.strokeStyle = o.glow; c.beginPath(); c.ellipse(px, py, r * 1.32, r * k * 1.32, 0, 0, TAU); c.stroke(); }
    if (s.type === 'pick') { c.fillStyle = '#ff7ac8'; c.beginPath(); for (let n = 0; n <= 30; n++) { const a = n / 30 * TAU, d = r * (1.17 + 0.13 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 9)); c.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d * k); } c.fill(); }
    const fat = s.type === 'dick' ? 1.45 : 1, h1 = H(0.24 * fat), h2 = H(0.42 * fat);
    tin(c, px, py, r, k, h1, '#170a2b', INK);
    tin(c, px, py - h1, r * 0.95, k, h2, DARK[i], COLORS[i]);
    c.beginPath(); c.ellipse(px, py - h1 - h2, r * 0.95, r * k * 0.95, 0, Math.PI * 0.95, Math.PI * 1.6); c.lineWidth = u * 0.1; c.strokeStyle = LIGHT[i]; c.stroke();
    const y1 = py - h1 - h2; oval(c, px, y1, r * 0.7, r * k * 0.7, '#fff6e6'); oval(c, px, y1, r * 0.52, r * k * 0.52, COLORS[i]);
    if (s.type === 'dick') { c.lineWidth = u * 0.11; c.strokeStyle = '#fff6e6'; c.beginPath(); c.ellipse(px, py - h1 - h2 * 0.45, r * 0.95, r * k * 0.95, 0, 0.05, Math.PI - 0.05); c.stroke(); }
    // Stiel: leicht geneigt, dreht mit
    const lean = 0.34, tx = px + Math.sin(s.a) * lean * u, ty = y1 - H(1.45) + Math.cos(s.a) * lean * u * k; c.lineCap = 'round';
    c.lineWidth = u * 0.34; c.strokeStyle = '#5c2f1d'; c.beginPath(); c.moveTo(px, y1); c.lineTo(tx, ty); c.stroke(); c.lineWidth = u * 0.14; c.strokeStyle = '#a8653b'; c.beginPath(); c.moveTo(px - u * 0.06, y1); c.lineTo(tx - u * 0.06, ty); c.stroke();
    oval(c, tx, ty, u * 0.3, u * 0.27, DARK[i]); oval(c, tx - u * 0.04, ty - u * 0.05, u * 0.24, u * 0.2, LIGHT[i]);
    c.restore(); return [tx, ty, u];
  }
  /** Fäustling am Stiel, solange gezielt wird. */
  function mitten(c, x, y, u, p) {
    c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineWidth = u * 0.95; c.strokeStyle = DARK[p]; c.beginPath(); c.moveTo(u * 0.5, u * 0.35); c.lineTo(u * 2.6, u * 2.3); c.stroke();
    c.lineWidth = u * 0.98; c.strokeStyle = '#fff6e6'; c.beginPath(); c.moveTo(u * 0.68, u * 0.52); c.lineTo(u * 0.95, u * 0.76); c.stroke();
    oval(c, 0, 0, u * 0.64, u * 0.54, COLORS[p], 0.7); oval(c, -u * 0.36, u * 0.3, u * 0.24, u * 0.38, COLORS[p], 0.8); oval(c, -u * 0.14, -u * 0.2, u * 0.3, u * 0.14, LIGHT[p], 0.6); c.restore();
  }

  /* ---------- Daube: eine Taube mit Haube ---------- */
  /** q: { look: [x, y], fear 0..1, z, flap, dizzy, t, lamp } */
  function daube(c, cam, d, q) {
    const g = cam.at(d.x, d.y), p = cam.at(d.x, d.y, q.z || 0), u = p[2] * 1.12, k = cam.flat(d.y), f = q.fear || 0, x = p[0] + (f > 0.6 ? Math.sin(q.t * 60) * u * 0.05 : 0), y = p[1];
    oval(c, g[0] + u * 0.1, g[1] + u * 0.05, u * 0.85, u * 0.85 * k * 0.8, '#1c2a6a55');
    c.save(); c.translate(x, y); if (q.dizzy) c.rotate(Math.sin(q.t * 14) * 0.25 * q.dizzy); c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = '#ff8a3c'; c.lineWidth = u * 0.14; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * u * 0.26, -u * 0.2); c.lineTo(s * u * 0.3, u * 0.05); c.lineTo(s * u * 0.46, u * 0.12); } c.stroke();
    const flap = q.flap ? Math.sin(q.t * 38) : 0, up = q.flap ? 1 : clamp(f * 1.4 - 0.4, 0, 1);
    for (const s of [-1, 1]) { c.save(); c.translate(s * u * 0.62, -u * 0.85); c.rotate(s * (0.25 - up * 1.75 + flap * 0.75)); oval(c, s * u * (0.02 + up * 0.36), u * 0.2 * (1 - up), u * (0.26 + up * 0.38), u * (0.56 - up * 0.3), '#7f86b3'); oval(c, s * u * (0.12 + up * 0.52), u * 0.4 * (1 - up), u * (0.15 + up * 0.2), u * (0.3 - up * 0.12), '#5a5f92'); c.restore(); }
    oval(c, 0, -u * 0.68, u * 0.78, u * 0.68, '#a9b0d6'); oval(c, 0, -u * 0.52, u * 0.52, u * 0.46, '#d5daf0');
    oval(c, 0, -u * 1.12, u * 0.5, u * 0.3, '#5cc3a4'); oval(c, 0, -u * 1.2, u * 0.52, u * 0.24, '#b98ad8');
    oval(c, 0, -u * 1.55, u * 0.53, u * 0.5, '#a9b0d6');
    const [lx, ly] = q.look || [0, 1], er = u * (0.21 + f * 0.05);
    for (const s of [-1, 1]) { oval(c, s * u * 0.22, -u * 1.6, er, er * 1.08, '#fff'); oval(c, s * u * 0.22 + lx * er * 0.45, -u * 1.6 + ly * er * 0.42, er * (0.56 - f * 0.18), er * (0.56 - f * 0.18), INK); }
    if (f < 0.4 && !q.dizzy) { c.fillStyle = '#8e95c0'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * u * 0.22, -u * 1.66, er * 1.08, er * 0.95, 0, Math.PI, 0); c.fill(); } }
    c.fillStyle = '#ff8a3c'; c.beginPath(); c.moveTo(-u * 0.13, -u * 1.42); c.lineTo(u * 0.13, -u * 1.42); c.lineTo(0, -u * (1.2 - f * 0.05)); c.fill(); if (f > 0.4) { c.fillStyle = INK; c.beginPath(); c.ellipse(0, -u * 1.2, u * 0.09, u * 0.1 * f, 0, 0, TAU); c.fill(); }
    // Pudelhaube
    c.fillStyle = '#ff8fb8'; c.beginPath(); c.ellipse(0, -u * 1.82, u * 0.5, u * 0.46, 0, Math.PI, 0); c.fill(); c.fillStyle = '#fff6e6'; c.beginPath(); c.roundRect(-u * 0.54, -u * 1.92, u * 1.08, u * 0.2, u * 0.1); c.fill(); oval(c, 0, -u * 2.3, u * 0.18, u * 0.17, '#fff6e6');
    c.restore();
  }

  /** Tupfenlinie auf dem Eis. */
  function dots(c, cam, x, y, angle, from, to, f, t) {
    for (let d = from + (t * 6 % 1.6); d < to; d += 1.6) { const p = cam.at(x + Math.sin(angle) * d, y + Math.cos(angle) * d), k = cam.flat(y + d), r = p[2] * 0.3 * clamp((to - d) / 3, 0.35, 1); oval(c, p[0], p[1], r * 1.4, r * 1.4 * k, '#2b1145a0'); oval(c, p[0], p[1], r, r * k, f); }
  }
  function chain(c, cam, x1, y1, x2, y2, f) { const a = cam.at(x1, y1), b = cam.at(x2, y2); c.lineCap = 'round'; c.setLineDash([a[2] * 0.02, a[2] * 0.42]); for (const [w, col] of [[0.3, INK], [0.19, f]]) { c.lineWidth = a[2] * w; c.strokeStyle = col; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } c.setLineDash([]); }

  root.Mal = { Cam, init, place, props, lamps, blackout, stock, mitten, daube, dots, chain, ring, oval, clamp, mix, INK, COLORS, DARK, LIGHT };
})(window);
