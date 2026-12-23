/* Alles Gemalte: Tischtuch, Tablett, Hindernisse, der Mund, Bälle. Fester Teil wird einmal vorgezeichnet
   (Ebene "boden" unter den Bällen, Ebene "wand" darüber), nur Bewegtes jedes Bild neu. */
(function (root) {
  'use strict';
  const G = root.Golf, TAU = Math.PI * 2, RISE = 7, INK = '#2b1145', CREAM = '#fff6e6';

  const circle = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
  const disc = (c, x, y, r, f) => { circle(c, x, y, r); c.fillStyle = f; c.fill(); };
  const oval = (c, x, y, rx, ry, f, a) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a || 0, 0, TAU); c.fillStyle = f; c.fill(); };
  const trace = (c, pts, closed) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (closed) c.closePath(); };
  const line = (c, x1, y1, x2, y2, w, col) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  function mix(a, b, t) {
    const p = (h, i) => parseInt(h.slice(i, i + 2), 16);
    return '#' + [1, 3, 5].map(i => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0')).join('');
  }
  /** Zufall mit festem Startwert, damit Streusel beim Neuzeichnen liegen bleiben. */
  function dice(seed) { let s = seed * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  /* ---------- Tischtuch und Deko ---------- */
  function cloth(c, [kind, a, b], x0, y0, x1, y1) {
    c.fillStyle = a; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = b;
    const S = kind === 'karo' ? 48 : kind === 'streifen' ? 40 : 36;
    const gx = Math.floor(x0 / S) - 1, gy = Math.floor(y0 / S) - 1;
    if (kind === 'streifen') { for (let x = gx * S; x < x1; x += S) c.fillRect(x, y0, S / 2, y1 - y0); return; }
    if (kind === 'punkte') { for (let j = gy; j * S < y1 + S; j++) for (let i = gx; i * S < x1 + S; i++) disc(c, i * S + (j & 1 ? S / 2 : 0), j * S * 0.8, 6, b); return; }
    c.globalAlpha = 0.62;
    for (let x = gx * S; x < x1; x += S) c.fillRect(x, y0, S / 2, y1 - y0);
    for (let y = gy * S; y < y1; y += S) c.fillRect(x0, y, x1 - x0, S / 2);
    c.globalAlpha = 1;
  }
  const PROPS = {
    teller(c) { disc(c, 0, 0, 40, '#fff'); disc(c, 0, 0, 27, '#ece4f2'); disc(c, 1, 2, 25, '#fbf8ff'); disc(c, -6, 4, 9, '#e8483f'); disc(c, 9, -3, 7, '#58b368'); disc(c, 4, 10, 6, '#ffc23d'); },
    gabel(c) { c.lineCap = 'round'; for (const x of [-6, 0, 6]) line(c, x, -38, x, -20, 3.4, '#f1ecf7'); c.beginPath(); c.moveTo(-7.700, -22); c.quadraticCurveTo(0, 2, 7.700, -22); c.fillStyle = '#f1ecf7'; c.fill(); line(c, 0, -14, 0, 40, 5, '#f1ecf7'); },
    messer(c) { c.beginPath(); c.moveTo(-3, 6); c.lineTo(-3, -40); c.quadraticCurveTo(8, -30, 6, 6); c.fillStyle = '#f1ecf7'; c.fill(); c.lineCap = 'round'; line(c, 1, 10, 1, 40, 7, '#6b3a22'); },
    löffel(c) { c.lineCap = 'round'; line(c, 0, -10, 0, 48, 5.5, '#f1ecf7'); oval(c, 0, -26, 12, 17, '#f1ecf7'); oval(c, 1, -25, 8, 12.500, '#d9d0e6'); },
    mehlfleck(c) { const r = dice(4); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * 26; disc(c, Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 6 * (1 - d / 34), '#ffffffb0'); } },
    petersilie(c) { line(c, 0, 0, 4, 22, 3, '#2f8a43'); for (const [x, y] of [[-8, -2], [8, -4], [0, -11], [-3, 4]]) disc(c, x, y, 7.500, '#3fa957'); for (const [x, y] of [[-8, -4], [7, -6], [0, -13]]) disc(c, x, y, 3, '#6fcf7f'); },
    zimt(c) { c.lineCap = 'butt'; line(c, -26, 0, 26, 0, 12, '#9a5426'); line(c, -26, -3, 26, -3, 3, '#c47a43'); disc(c, 26, 0, 6, '#6e3817'); disc(c, 26, 0, 2.500, '#b96e38'); },
    speck(c) { for (const [o, w, col] of [[0, 17, '#c93a34'], [-3, 5, '#ffd9c4'], [4, 3, '#ffd9c4']]) { c.beginPath(); for (let i = 0; i <= 24; i++) { const x = -42 + i * 3.500, y = Math.sin(i * 0.9) * 4 + o; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); } },
    traube(c) { line(c, 0, -20, 3, -32, 3, '#7a5230'); for (const [x, y] of [[-12, -14], [0, -16], [12, -13], [-7, -4], [6, -3], [0, 8]]) { disc(c, x, y, 8, '#6a3fa0'); disc(c, x - 2.500, y - 3, 2.200, '#a98be0'); } },
  };

  /* ---------- feste Ebenen ---------- */
  function floorPath(c, L) { c.beginPath(); for (const o of L.outlines) { o.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); } }

  function mehl(c, z) {
    const r = dice(z.x + z.y); c.fillStyle = '#fbf3df'; c.beginPath();
    for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, d = z.r * (1 + 0.05 * Math.sin(a * 5 + z.x) + 0.04 * Math.sin(a * 9)); c.lineTo(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d); }
    c.fill();
    for (let i = 0; i < 16; i++) { const a = r() * TAU, d = z.r * (1.02 + r() * 0.22); disc(c, z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, 0.8 + r() * 1.500, '#fbf3df'); }
    for (let i = 0; i < 22; i++) { const a = r() * TAU, d = z.r * Math.sqrt(r()) * 0.86; disc(c, z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, 1 + r() * 1.400, r() < 0.5 ? '#e4d5b4' : '#fff'); }
  }

  function zoneStatic(c, z, L) {
    if (z.type === 'mehl') return mehl(c, z);
    if (z.type === 'eis') {
      c.fillStyle = '#ffd3e1'; c.fillRect(z.x, z.y, z.w, z.h); c.lineCap = 'round';
      const r = dice(5); for (let i = 0; i < 26; i++) { const x = z.x + r() * z.w, y = z.y + r() * z.h, l = 14 + r() * 40; line(c, x, y, x + l, y - l * 1.300, 2 + r() * 5, '#ffffff6e'); }
      for (let i = 0; i < 34; i++) disc(c, z.x + r() * z.w, z.y + r() * z.h, 1.500 + r() * 1.500, '#ff86ab');
    }
    if (z.type === 'gras') { disc(c, z.x, z.y, z.r + 4, '#fff6e6'); disc(c, z.x, z.y, z.r, '#4fb766'); }
    if (z.type === 'suppe') {
      c.fillStyle = '#c63a1c'; c.fillRect(z.x, z.y, z.w, z.h); c.fillStyle = '#ff7433'; c.fillRect(z.x, z.y + 9, z.w, z.h - 9);
      c.fillStyle = '#ff8c4d'; const r = dice(9);
      for (let i = 0; i < 16; i++) oval(c, z.x + r() * z.w, z.y + 18 + r() * (z.h - 26), 7 + r() * 15, 3 + r() * 5, '#ff9257');
    }
    if (z.type === 'brett') {
      c.fillStyle = '#7a3a1660'; c.fillRect(z.x + 4, z.y + 7, z.w, z.h - 8); c.fillStyle = '#e0a458'; c.fillRect(z.x, z.y, z.w, z.h);
      c.fillStyle = '#f0bb74'; for (let y = z.y + 2; y < z.y + z.h - 6; y += 19) c.fillRect(z.x + 2, y, z.w - 4, 16);
      for (let y = z.y + 10; y < z.y + z.h - 4; y += 19) { disc(c, z.x + 6, y, 1.600, '#a86c2c'); disc(c, z.x + z.w - 6, y, 1.600, '#a86c2c'); }
    }
    if (z.type === 'rampe') {
      const { x, y, w, h } = z; c.fillStyle = '#1b5a3966'; c.fillRect(x + 5, y + 2, w, h + 3);
      const crust = (px, py, pw, ph, col) => { c.beginPath(); c.roundRect(px, py, pw, ph, 7); c.fillStyle = col; c.fill(); };
      crust(x - 3, y - 6, w + 6, h + 8, '#a9602a'); crust(x, y - 6, w, h + 5, '#d98d45');
      const g = c.createLinearGradient(0, y - 4, 0, y + h); g.addColorStop(0, '#ffe7b0'); g.addColorStop(1, '#efb566'); crust(x + 4, y - 3, w - 8, h - 2, g);
      c.lineCap = c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#c67b36';
      for (const o of [8, 20]) { c.beginPath(); c.moveTo(x + w / 2 - 11, y + o + 8); c.lineTo(x + w / 2, y + o); c.lineTo(x + w / 2 + 11, y + o + 8); c.stroke(); }
    }
    if (z.type === 'band') { c.beginPath(); c.roundRect(z.x - 3, z.y - 3, z.w + 6, z.h + 6, 9); c.fillStyle = '#c9c4d6'; c.fill(); c.beginPath(); c.roundRect(z.x, z.y, z.w, z.h, 6); c.fillStyle = '#4a4560'; c.fill(); }
  }

  /** Hügel: Licht von links oben, aus dem Gefälle gerechnet, dazu Höhenringe. */
  function hills(c, L) {
    const w = 180, h = 300, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d'), im = x.createImageData(w, h), o = {};
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      G.slope(L, i * 2 + 1, j * 2 + 1, o); const l = (-o.x - o.y * 1.300) * -1.500, k = (j * w + i) * 4;
      const v = Math.max(-1, Math.min(1, l)); if (Math.abs(v) < 0.01) continue;
      const light = v < 0; im.data[k] = light ? 40 : 255; im.data[k + 1] = light ? 25 : 255; im.data[k + 2] = light ? 90 : 235; im.data[k + 3] = Math.abs(v) * (light ? 105 : 170);
    }
    x.putImageData(im, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(cv, 0, 0, 360, 600);
  }

  function postStatic(c, p, top) {
    const { x, y, r, kind } = p;
    if (!top) { oval(c, x + 6, y + 6, r + 1, r, '#1a0a3340'); return; }
    if (kind === 'knödel' || kind === 'fleisch') return ball3(c, x, y, r, kind);
    if (kind === 'zucker') { disc(c, x, y, r, '#d9c7ea'); disc(c, x, y - 5, r, '#fff'); const s = dice(3); for (let i = 0; i < 12; i++) { const a = s() * TAU, d = s() * (r - 5); disc(c, x + Math.cos(a) * d, y - 5 + Math.sin(a) * d, 1.800, ['#ff7aa8', '#ffc23d', '#6cc3e8'][i % 3]); } return; }
    if (kind === 'salz' || kind === 'pfeffer') {
      const body = kind === 'salz' ? ['#cfe3ee', '#f4fbff', '#8fa3b5'] : ['#6e3a20', '#96522f', '#3f1f10'];
      disc(c, x, y, r, body[0]); disc(c, x, y - 5, r, body[1]); disc(c, x, y - 9, r * 0.74, '#b9b3c9'); disc(c, x, y - 12, r * 0.74, '#e9e5f2');
      for (const [a, b] of [[0, 0], [-4, 0], [4, 0], [0, -4], [0, 4]]) disc(c, x + a, y - 12 + b, 1.300, INK);
    }
  }
  function ball3(c, x, y, r, kind, turn) {
    const [d, m, l] = kind === 'fleisch' ? ['#6b2f1c', '#94482a', '#b9683f'] : ['#cfa765', '#f2dba6', '#fff3d2'];
    disc(c, x, y, r, d); c.save(); circle(c, x, y - 2, r); c.clip(); disc(c, x - r * 0.12, y - 2 - r * 0.16, r * 0.98, m); oval(c, x - r * 0.36, y - 2 - r * 0.44, r * 0.42, r * 0.28, l, -0.6);
    const s = dice((x * 3 + y) | 0), sp = turn === undefined ? null : dice(77);
    for (let i = 0; i < 11; i++) {
      const q = sp || s, a = q() * TAU, u = q() * 2 - 1, col = kind === 'fleisch' ? (i & 1 ? '#5a2616' : '#d8925f') : (i % 3 ? '#4d9e52' : '#d9b775');
      if (!sp) { const e = Math.sqrt(Math.abs(u)) * r * 0.8; oval(c, x + Math.cos(a) * e, y - 2 + Math.sin(a) * e, 2, 1.300, col, a); continue; }
      const phi = a + turn, z = Math.cos(phi) * Math.sqrt(1 - u * u); if (z > 0) oval(c, x + Math.sin(phi) * Math.sqrt(1 - u * u) * r, y - 2 + u * r, 2.100 * z + 0.4, 1.400, col);
    }
    c.restore();
  }

  function nudel(c, p) {
    const [x1, y1] = p.in, [x2, y2] = p.out, path = () => { c.beginPath(); c.moveTo(x1, y1 - 8); c.bezierCurveTo(x1, y1 - 95, x2, y2 + 95, x2, y2 + 6); };
    c.lineCap = 'butt';
    c.save(); c.translate(5, 8); path(); c.lineWidth = 27; c.strokeStyle = '#1a0a3338'; c.stroke(); c.restore();
    for (const [w, col, o] of [[29, '#c98412', 0], [25, '#ffc93f', 0], [7, '#ffe48f', -5]]) { c.save(); c.translate(o, 0); path(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.restore(); }
    for (const [x, y] of [[x1, y1 - 4], [x2, y2 + 3]]) { oval(c, x, y, 16.500, 11.500, '#c98412'); oval(c, x, y, 14.500, 9.800, '#ffdf7e'); oval(c, x, y + 0.5, 10.500, 6.800, '#6e3a08'); }
  }

  function bake(L, view) {
    const { def } = L, mk = () => { const cv = document.createElement('canvas'); cv.width = view.w; cv.height = view.h; const c = cv.getContext('2d'); c.setTransform(view.s, 0, 0, view.s, view.ox, view.oy); return [cv, c]; };
    const [boden, c] = mk(), [wand, w] = mk();
    const x0 = -view.ox / view.s, y0 = -view.oy / view.s, x1 = x0 + view.w / view.s, y1 = y0 + view.h / view.s;
    cloth(c, def.cloth, x0, y0, x1, y1);
    for (const [kind, x, y, rot, k] of def.props) {
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k);
      c.save(); c.shadowColor = '#1a0a3355'; c.shadowOffsetX = 3 * view.s; c.shadowOffsetY = 5 * view.s; PROPS[kind](c); c.restore(); PROPS[kind](c); c.restore();
    }
    // Tablett mit Schatten auf dem Tuch
    c.lineJoin = c.lineCap = 'round';
    c.save(); c.translate(7, 13); floorPath(c, L); c.fillStyle = c.strokeStyle = '#1a0a3345'; c.lineWidth = 12; c.stroke(); c.fill(); c.restore();
    c.save(); floorPath(c, L); c.clip();
    const cheese = def.floor === 'käse';
    c.fillStyle = cheese ? '#ffcf4a' : '#4fb766'; c.fillRect(0, 0, 360, 600);
    if (cheese) { const r = dice(21); for (let i = 0; i < 30; i++) { const s = 2 + r() * 6; disc(c, 30 + r() * 300, 40 + r() * 540, s, '#f5bb2c'); } }
    else { c.fillStyle = '#5bc173'; for (let y = 0; y < 600; y += 60) c.fillRect(0, y, 360, 30); }
    if (def.id === 'spiegelei') { // Eiweiß und Dotter
      c.fillStyle = '#e9e2f0'; const egg = (k, dy) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, d = (116 + 9 * Math.sin(a * 3 + 1) + 7 * Math.sin(a * 5)) * k; c.lineTo(180 + Math.cos(a) * d, 215 + dy + Math.sin(a) * d); } c.fill(); };
      egg(1, 5); c.fillStyle = '#fffdf8'; egg(1, 0); disc(c, 180, 217, 62, '#e99710'); disc(c, 180, 215, 61, '#ffb81f');
    }
    for (const z of L.zones) zoneStatic(c, z, L);
    if (L.bumps.length) hills(c, L);
    if (def.hole.spots) for (const [x, y] of def.hole.spots) { disc(c, x + 3, y + 5, 33, '#1a0a3330'); disc(c, x, y, 33, '#fff'); disc(c, x, y, 25, '#e6dcf0'); disc(c, x, y + 1.500, 24, '#f7f2fc'); }
    for (const p of L.pipes) if (p.look === 'käse') {
      disc(c, p.in[0], p.in[1], 15.500, '#e09a14'); disc(c, p.in[0], p.in[1] + 1.500, 13.500, '#8a4b06'); c.save(); circle(c, p.in[0], p.in[1] + 1.500, 13.500); c.clip(); disc(c, p.in[0], p.in[1] + 7, 13.500, '#6b3703'); c.restore();
      const [x, y] = p.out; c.save(); c.translate(x, y); c.rotate(p.dir); disc(c, 0, 0, 10, '#f0ac1c'); c.lineWidth = 3; c.strokeStyle = '#fff6d8'; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-3, -5); c.lineTo(3, 0); c.lineTo(-3, 5); c.stroke(); c.restore();
    }
    // Abschlag
    const [tx, ty] = L.tee; disc(c, tx, ty, 15, '#ffffff38'); c.lineWidth = 2; c.strokeStyle = '#ffffffb0'; circle(c, tx, ty, 15); c.stroke();
    // Schatten der Wände auf dem Boden
    c.strokeStyle = '#12304a38'; c.lineWidth = 11; c.save(); c.translate(5, 7); for (const o of L.outlines) { trace(c, o, true); c.stroke(); } for (const o of L.walls) { trace(c, o); c.stroke(); } c.fillStyle = '#12304a38'; for (const b of L.blocks) { trace(c, b, true); c.fill(); c.stroke(); } c.restore();
    for (const p of L.posts) postStatic(c, p, false);
    c.restore();

    // Ebene über den Bällen: Bande, Blöcke, Pfosten
    w.lineJoin = w.lineCap = 'round';
    const side = mix(def.rim, INK, 0.38), lid = mix(def.rim, '#ffffff', 0.45);
    const wall = (pts, closed) => {
      w.lineWidth = 10; w.strokeStyle = side; for (let k = 1; k >= -RISE + 1; k -= 1) { w.save(); w.translate(0, k); trace(w, pts, closed); w.stroke(); w.restore(); }
      w.save(); w.translate(0, -RISE); trace(w, pts, closed); w.strokeStyle = def.rim; w.stroke(); w.translate(-0.8, -1.500); trace(w, pts, closed); w.lineWidth = 2.200; w.strokeStyle = lid; w.stroke(); w.restore();
    };
    L.blocks.forEach((b, i) => {
      for (let k = 1; k >= -RISE + 1; k--) { w.save(); w.translate(0, k); trace(w, b, true); w.lineWidth = 10; w.fillStyle = w.strokeStyle = '#3f1d0e'; w.fill(); w.stroke(); w.restore(); }
      w.save(); w.translate(0, -RISE); trace(w, b, true); w.fillStyle = w.strokeStyle = '#74401f'; w.fill(); w.stroke(); w.clip();
      if (def.blocks[i].look === 'stieleis') {
        w.fillStyle = '#ffd9a0'; w.fillRect(100, 398, 160, 60); w.fillStyle = '#fff1d2'; w.fillRect(100, 398, 160, 9); w.fillStyle = '#74401f'; for (let x = 120; x < 250; x += 26) disc(w, x + 6, 396, 13, '#74401f');
        w.lineWidth = 7; w.strokeStyle = '#9a5b34'; for (const x of [158, 202]) { w.beginPath(); w.moveTo(x, 215); w.lineTo(x, 345); w.stroke(); }
        const r = dice(8); for (let i = 0; i < 26; i++) { const x = 134 + r() * 92, y = 200 + r() * 180, a = r() * TAU; line(w, x, y, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 2.600, ['#ff7aa8', '#ffc93f', '#6cc3e8', '#fff'][i % 4]); }
      }
      w.restore();
    });
    // Von hinten nach vorn, damit sich Pfosten und Wände richtig verdecken
    for (const o of L.walls) wall(o, false);
    for (const p of [...L.posts].sort((a, b) => a.y - b.y)) if (!p.kick) postStatic(w, p, true);
    for (const o of L.outlines) wall(o, true);
    for (const p of L.pipes) if (p.look === 'nudel') nudel(w, p);
    return { boden, wand };
  }

  /* ---------- Bewegtes ---------- */
  function belts(c, L, t) {
    for (const z of L.zones) {
      if (z.type === 'band') {
        c.save(); c.beginPath(); c.roundRect(z.x, z.y, z.w, z.h, 6); c.clip(); c.lineCap = c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#6d6788';
        const hor = z.vx !== 0, v = hor ? z.vx : z.vy, s = Math.sign(v), len = hor ? z.w : z.h, G2 = 28, off = ((v * t) % G2 + G2) % G2, mid = hor ? z.y + z.h / 2 : z.x + z.w / 2, half = (hor ? z.h : z.w) / 2 - 12;
        for (let k = -1; k * G2 < len + G2; k++) { const a = (hor ? z.x : z.y) + k * G2 + off; c.beginPath(); for (const [u, q] of [[-s * 7, -half], [s * 7, 0], [-s * 7, half]]) hor ? c.lineTo(a + u, mid + q) : c.lineTo(mid + q, a + u); c.stroke(); }
        c.restore();
      } else if (z.type === 'scheibe') {
        c.save(); c.translate(z.x, z.y); disc(c, 3, 6, z.r + 1, '#12304a40'); disc(c, 0, 0, z.r, '#b86f2e'); c.rotate(z.spin * t); disc(c, 0, 0, z.r - 4, '#eeb068');
        c.lineCap = 'round'; for (const [wd, col] of [[13, '#a8561f'], [5, '#7f3c12']]) { c.beginPath(); for (let i = 0; i <= 150; i++) { const a = i * 0.13, d = 18 + (z.r - 30) * i / 150; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.lineWidth = wd; c.strokeStyle = col; c.stroke(); }
        c.lineWidth = 7; c.strokeStyle = '#fffaf0e8'; c.lineJoin = 'round'; for (const o of [0.4, 2.500, 4.600]) { c.beginPath(); for (let k = 0; k < 7; k++) { const d = 30 + k * 11, a = o + (k & 1 ? 0.2 : -0.12); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.stroke(); }
        c.restore();
      } else if (z.type === 'suppe') {
        c.save(); floorPath(c, L); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle';
        'LOCHFRASS'.split('').forEach((ch, i) => {
          const x = z.x + 24 + (i * 47) % 176, y = z.y + 30 + (i * 53) % (z.h - 48), a = Math.sin(t * 0.8 + i * 2) * 0.3 + i;
          c.save(); c.translate(x + Math.sin(t * 0.6 + i) * 3, y + Math.sin(t * 1.500 + i * 1.700) * 2); c.rotate(a * 0.5); c.font = '19px "Bagel Fat One"'; c.fillStyle = '#c24a16'; c.fillText(ch, 1.500, 2.500); c.fillStyle = '#ffe9a8'; c.fillText(ch, 0, 0); c.restore();
        });
        c.restore();
      }
    }
  }

  function movers(c, L, t, shadow) {
    for (const m of L.movers) {
      const p = G.moverAt(m, t);
      if (m.kind === 'roll') { if (shadow) oval(c, p.cx + 6, p.cy + 7, m.r, m.r * 0.95, '#12304a45'); else ball3(c, p.cx, p.cy - 1, m.r, 'knödel', (p.cx - m.x) / m.r); continue; }
      c.lineCap = 'round'; const ux = Math.cos(p.a), uy = Math.sin(p.a), end = (k, dy, w, col) => { for (const s of [-1, 1]) line(c, p.cx + ux * s * (m.len + m.r - 6), p.cy + uy * s * (m.len + m.r - 6) + dy, p.cx + ux * s * (m.len + k), p.cy + uy * s * (m.len + k) + dy, w, col); };
      if (shadow) { c.save(); c.translate(6, 9); line(c, p.ax, p.ay, p.bx, p.by, m.r * 2, '#12304a45'); c.restore(); continue; }
      end(7, 1, 10, '#8c2f28'); c.lineCap = 'round';
      line(c, p.ax, p.ay, p.bx, p.by, m.r * 2, '#a86a2c'); end(7, -5, 10, '#e8483f');
      c.lineCap = 'butt'; line(c, p.ax - ux * 6, p.ay - uy * 6 - 5, p.bx + ux * 6, p.by + uy * 6 - 5, m.r * 2, '#e9b06a'); line(c, p.ax, p.ay - 9, p.bx, p.by - 9, 4, '#f8d09a');
      disc(c, p.cx, p.cy - 6, 5, '#a86a2c'); disc(c, p.cx, p.cy - 7, 3, '#ffe2b8');
    }
  }

  const JELLY = [['#b3123f', '#ef3d62', '#ff8ea3'], ['#3c8a12', '#78c832', '#b9ec7f'], ['#b36a00', '#ffab1f', '#ffd67f']];
  /** wob: Restzeit und Richtung des Wackelns je Pfosten. */
  function puddings(c, L, wob, t) {
    for (const p of L.posts) {
      if (!p.kick) continue;
      const w = wob[p.i], k = w ? Math.max(0, w.t) : 0, a = Math.sin(k * 34) * k * 0.5, [d, m, l] = JELLY[p.hue], idle = Math.sin(t * 2.200 + p.i) * 0.015;
      c.save(); c.translate(p.x, p.y);
      if (w) { const q = Math.atan2(w.ny, w.nx); c.rotate(q); c.scale(1 - a, 1 + a); c.rotate(-q); }
      c.scale(1 + idle, 1 - idle);
      const flower = (r, n) => { c.beginPath(); for (let i = 0; i <= 48; i++) { const b = i / 48 * TAU, e = r * (1 + 0.05 * Math.cos(b * n)); c.lineTo(Math.cos(b) * e, Math.sin(b) * e); } c.closePath(); };
      c.fillStyle = d; flower(p.r, 10); c.fill(); c.translate(k * 3 * Math.sin(k * 30), -4 - k * 2); c.fillStyle = m; flower(p.r - 2, 10); c.fill();
      c.strokeStyle = d; c.lineWidth = 1.600; c.globalAlpha = 0.45; c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const b = (i + 0.5) / 10 * TAU; c.beginPath(); c.moveTo(Math.cos(b) * p.r * 0.62, Math.sin(b) * p.r * 0.62); c.lineTo(Math.cos(b) * p.r * 0.86, Math.sin(b) * p.r * 0.86); c.stroke(); } c.globalAlpha = 1;
      disc(c, 0, -2, p.r * 0.56, l); disc(c, 0, -1, p.r * 0.5, m); disc(c, 0, -6, 6, '#fff'); disc(c, 0, -8, 4, '#d6123c'); disc(c, -1.300, -9.300, 1.200, '#ffb3c1');
      c.restore();
    }
  }

  /** Der Mund. m: { open 0..1, chew 0..1, look [x, y], mood: 'gier'|'froh'|'sauer', color, warn } ; k = Größe, 1 passt auf die Bahn */
  function mouth(c, x, y, m, k, t) {
    const lip = m.color, dark = mix(lip, INK, 0.35), light = mix(lip, '#ffffff', 0.4), chew = m.chew ? Math.abs(Math.sin(t * 11)) * 0.8 : 0;
    c.save(); c.translate(x, y); c.scale(k, k);
    if (m.warn) c.translate(Math.sin(t * 50) * 1.200 * m.warn, 0);
    const sy = m.chew ? 0.22 + chew * 0.3 : 0.86 + 0.14 * m.open, sx = m.chew ? 1.080 - chew * 0.12 : 0.97 + 0.05 * m.open;
    oval(c, 0, 1.500, 21 * sx, 20.500 * Math.max(0.42, sy), dark); oval(c, 0, 0, 20.500 * sx, 20 * Math.max(0.42, sy), lip);
    c.save(); c.scale(sx, sy); circle(c, 0, 0, 14.500); c.fillStyle = '#3a0a2c'; c.fill(); c.clip();
    if (!m.chew) { oval(c, 1, 11.500 - m.open * 1.500, 9, 6.500, '#ff6f91'); line(c, 1, 8, 1, 13, 1, '#c9365e'); c.fillStyle = '#fff'; for (const q of [-5.200, 0.4]) { c.beginPath(); c.roundRect(q, -16, 5, 7.500, 1.600); c.fill(); } }
    c.restore();
    c.lineCap = 'round'; c.lineWidth = 2.400; c.strokeStyle = light; c.beginPath(); c.ellipse(0, 0, 17.700 * sx, 17.400 * Math.max(0.42, sy), 0, 3.650, 4.500); c.stroke();
    // Augen schauen dem Ball nach
    const ey = -25 + (m.chew ? 7 : 0) - m.open * 1.500, blink = !m.chew && (t * 0.31 + x * 0.01) % 1 > 0.965;
    for (const s of [-1, 1]) {
      const ex = s * 8.200; disc(c, ex, ey + 1, 8.200, dark);
      if (blink) { disc(c, ex, ey, 7.600, lip); line(c, ex - 4.500, ey + 1, ex + 4.500, ey + 1, 1.800, INK); continue; }
      disc(c, ex, ey, 7.600, '#fff');
      if (m.mood === 'froh') { c.beginPath(); c.arc(ex, ey + 2, 3.800, Math.PI * 1.100, Math.PI * 1.900); c.lineWidth = 2.400; c.strokeStyle = INK; c.stroke(); }
      else { disc(c, ex + m.look[0] * 3, ey + m.look[1] * 3, 4, INK); disc(c, ex + m.look[0] * 3 - 1.200, ey + m.look[1] * 3 - 1.400, 1.200, '#fff'); }
      const b = m.mood === 'sauer' ? 3 : m.mood === 'froh' ? -1.500 : -0.6 + m.open * -1.500; line(c, ex - 5.500, ey - 10.500 - s * b, ex + 5.500, ey - 10.500 + s * b, 2.800, INK);
    }
    c.restore();
  }

  /** Ball mit rollenden Punkten. rot ist eine 3×3-Matrix, hält die Drehung fest. */
  const DOTS = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
  function spin(rot, dx, dy, r) {
    const d = Math.hypot(dx, dy); if (d < 1e-4) return;
    const a = d / r, ax = -dy / d, ay = dx / d, c = Math.cos(a), s = Math.sin(a), q = 1 - c;
    const m = [c + ax * ax * q, ax * ay * q, ay * s, ax * ay * q, c + ay * ay * q, -ax * s, -ay * s, ax * s, c], o = rot.slice();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) rot[i * 3 + j] = m[i * 3] * o[j] + m[i * 3 + 1] * o[3 + j] + m[i * 3 + 2] * o[6 + j];
  }
  function ball(c, x, y, r, col, rot, lift) {
    const yy = y - 1.500 - (lift || 0), dark = mix(col, INK, 0.42);
    disc(c, x, yy, r + 0.9, '#ffffff'); c.save(); circle(c, x, yy, r); c.clip(); c.fillStyle = dark; c.fillRect(x - r, yy - r, 2 * r, 2 * r); disc(c, x - r * 0.14, yy - r * 0.2, r, col);
    if (rot) for (const [a, b, e] of DOTS) { const z = rot[6] * a + rot[7] * b + rot[8] * e; if (z > 0.05) { const px = rot[0] * a + rot[1] * b + rot[2] * e, py = rot[3] * a + rot[4] * b + rot[5] * e; oval(c, x + px * r * 0.9, yy + py * r * 0.9, r * 0.27 * (0.35 + 0.65 * z), r * 0.27, '#ffffffd8', Math.atan2(py, px)); } }
    oval(c, x - r * 0.35, yy - r * 0.48, r * 0.26, r * 0.17, '#ffffffd0', -0.6); c.restore();
  }
  const ballShadow = (c, x, y, r, z) => oval(c, x + 3 + z * 0.35, y + 4 + z * 0.5, r * (1 + z * 0.004), r * 0.85, z ? '#12304a40' : '#12304a66');

  /** Der Kochlöffel ist der Schläger. */
  function club(c, x, y, ang, back) {
    c.save(); c.translate(x, y); c.rotate(ang); c.translate(-back, 0); c.lineCap = 'round';
    c.save(); c.translate(-2, 7); line(c, -17, 0, -78, 0, 5, '#12304a40'); oval(c, -9, 0, 10, 13, '#12304a40'); c.restore();
    line(c, -17, 0, -78, 0, 6, '#a86a2c'); line(c, -17, -1, -78, -1, 3, '#e9b06a'); oval(c, -9, 0, 10, 13, '#a86a2c'); oval(c, -9.500, -1, 8.700, 11.800, '#e9b06a'); oval(c, -10, 0, 5.500, 8, '#c98a45');
    c.restore();
  }

  root.Mal = { bake, cloth, belts, movers, puddings, mouth, ball, ballShadow, spin, club, disc, oval, line, mix, floorPath, INK, CREAM, TAU };
})(window);
