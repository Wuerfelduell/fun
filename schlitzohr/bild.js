/* Zeichnen: Boden, Bahn, Autos, Katze. Der feste Teil wird einmal je Rennen gemalt. */
(() => {
  'use strict';
  const S = window.Schlitz, C = S.C, INK = '#231a35', T2 = Math.PI * 2;
  const COL = Bande.colors, SHADE = ['#b3202c', '#1746b8', '#dd9200', '#0a8250', '#d94f9f', '#3fb9c4'], LIGHT = ['#ff8d86', '#8db2ff', '#ffe27a', '#79e6b0', '#ffb3df', '#b8f6f9'];
  const FLOOR = { teppich: '#2f9a8c', achter: '#d99b5f', schanze: '#6fa8ec', nacht: '#5a5f96', zug: '#8fbf5c', herz: '#f3b3a4', bad: '#c5e6e4', flug: '#8d4f86' };
  let base = null, skid = null, sctx = null, dark = null, key = '', parts = [], texts = [], T = null;

  // ---- kleine Helfer ----
  function ell(c, x, y, rx, ry, f, r = 0) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, T2); c.fill(); }
  function box(c, x, y, w, h, r, f) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
  function seeded(n) { let a = n * 7919 + 1; return () => (a = (a * 16807) % 2147483647) / 2147483647; }

  // ---- Boden ----
  function floor(c, g) {
    const r = seeded(5), H = g.H, x0 = -90, x1 = 190, y0 = -90, y1 = H + 90, id = g.id;
    c.fillStyle = FLOOR[id]; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    if (id === 'teppich') {   // Flor in Streifen, dazu ein gewebtes Muster
      c.fillStyle = '#2a8d80'; for (let y = y0; y < y1; y += 14) c.fillRect(x0, y, x1 - x0, 7);
      c.lineWidth = 1.6; for (let y = y0 + 3.5, i = 0; y < y1; y += 14, i++) { c.strokeStyle = ['#f3c14b', '#ef7f5c', '#e9f3e4'][i % 3]; c.setLineDash([2.5, 4.5]); c.lineDashOffset = i * 3; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); } c.setLineDash([]);
    } else if (id === 'schanze') {   // Puzzlematte
      const q = 25, tone = ['#6fa8ec', '#83b7f3', '#5f99e0'];
      for (let y = y0, j = 0; y < y1; y += q, j++) for (let x = x0, i = 0; x < x1; x += q, i++) { c.fillStyle = tone[(i + j * 2) % 3]; c.fillRect(x, y, q + .1, q + .1); }
      for (let y = y0, j = 0; y < y1; y += q, j++) for (let x = x0, i = 0; x < x1; x += q, i++) { ell(c, x + q + 1.4, y + q / 2, 2.6, 2.6, tone[(i + j * 2) % 3]); ell(c, x + q / 2, y + q + 1.4, 2.6, 2.6, tone[(i + j * 2) % 3]); }
    } else if (id === 'zug') {   // Spielteppich mit Wiese
      for (let i = 0; i < 260; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (i % 5) { c.strokeStyle = '#7fae4d'; c.lineWidth = .9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 1, y - 1.6); c.lineTo(x, y); c.lineTo(x + 1.2, y - 1.8); c.stroke(); } else { for (let k = 0; k < 5; k++) ell(c, x + Math.cos(k * 1.257) * 1.2, y + Math.sin(k * 1.257) * 1.2, .8, .8, i % 2 ? '#fff' : '#ffd95e'); ell(c, x, y, .7, .7, '#ef7f5c'); } }
    } else if (id === 'herz') {   // Küchenfliesen im Schachbrett
      const q = 16; for (let y = y0, j = 0; y < y1; y += q, j++) for (let x = x0, i = 0; x < x1; x += q, i++) if ((i + j) % 2) { c.fillStyle = '#fbe3d6'; c.fillRect(x, y, q, q); }
    } else if (id === 'bad') {   // Badfliesen mit Fugen
      const q = 11; c.strokeStyle = '#a5d0cf'; c.lineWidth = .8; c.beginPath(); for (let x = x0; x < x1; x += q) { c.moveTo(x, y0); c.lineTo(x, y1); } for (let y = y0; y < y1; y += q) { c.moveTo(x0, y); c.lineTo(x1, y); } c.stroke();
      for (let y = y0, j = 0; y < y1; y += q, j++) for (let x = x0, i = 0; x < x1; x += q, i++) if (r() < .09) { c.fillStyle = r() < .5 ? '#9fd3e6' : '#f7fbf7'; c.fillRect(x + .4, y + .4, q - .8, q - .8); }
    } else if (id === 'flug') {   // Plüschteppich mit Sternen
      for (let y = y0, j = 0; y < y1; y += 17, j++) for (let x = x0 + (j % 2) * 10; x < x1; x += 20) star(c, x, y, 2.6 + r() * 1.6, r() * 2, ['#a765a0', '#f3c14b', '#a765a0', '#a765a0'][Math.floor(r() * 4)]);
    } else {   // Fischgrätparkett
      const tone = id === 'nacht' ? ['#5a5f96', '#535890', '#62679f', '#575c93'] : ['#d99b5f', '#d2925a', '#e0a56b', '#d5975c'], a = 6.5, b = 26;
      c.save(); c.translate(50, H / 2); c.rotate(Math.PI / 4);
      for (let i = -14; i < 14; i++) for (let j = -9; j < 9; j++) { const x = i * a + j * b, y = i * a - j * b; for (const [w, h, dx, dy] of [[b, a, 0, 0], [a, b, 0, a]]) { c.fillStyle = tone[Math.floor(r() * 4)]; c.fillRect(x + dx, y + dy, w - .35, h - .35); } }
      c.restore();
    }
  }

  // ---- Krimskrams ----
  function block(c, x, y, a, w, col, nx = 2, ny = 1) {   // Steckbaustein von oben
    c.save(); c.translate(x, y); c.rotate(a); const W = nx * w, H = ny * w; box(c, -W / 2 + .8, -H / 2 + 1.1, W, H, 1, 'rgba(35,26,53,.28)'); box(c, -W / 2, -H / 2, W, H, 1, col[0]);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { ell(c, -W / 2 + (i + .5) * w + .3, -H / 2 + (j + .5) * w + .4, w * .29, w * .29, col[1]); ell(c, -W / 2 + (i + .5) * w, -H / 2 + (j + .5) * w, w * .29, w * .29, col[2]); } c.restore();
  }
  const BL = [['#ef7f5c', '#c65c3d', '#ff9d7c'], ['#f3c14b', '#cf9a1e', '#ffd877'], ['#8b6fd6', '#6a4fb6', '#a78dea'], ['#f4efe2', '#cfc6b2', '#fffdf6']];
  function marble(c, x, y, r, col) { ell(c, x + .7, y + 1, r, r, 'rgba(35,26,53,.3)'); ell(c, x, y, r, r, col); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = r * .3; c.beginPath(); c.arc(x, y, r * .5, .4, 2.4); c.stroke(); ell(c, x - r * .35, y - r * .4, r * .22, r * .22, '#fff'); }
  function star(c, x, y, r, a, f) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a + i * Math.PI / 5) * q, y + Math.sin(a + i * Math.PI / 5) * q); } c.fill(); }
  function duck(c, x, y, k, a) { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); ell(c, .8, 1.2, 7, 5.6, 'rgba(35,26,53,.25)'); ell(c, 0, 0, 7, 5.6, '#ffd23c'); c.fillStyle = '#ffd23c'; c.beginPath(); c.moveTo(-5, -3); c.lineTo(-9.5, 0); c.lineTo(-5, 3); c.fill(); ell(c, -1, -3.4, 3.4, 1.8, '#eba900', .2); ell(c, -1, 3.4, 3.4, 1.8, '#eba900', -.2); ell(c, 7.6, 0, 2.2, 1.7, '#f2742c'); ell(c, 4, 0, 4, 3.9, '#ffdf6b'); ell(c, 5.2, -2, .8, .8, INK); ell(c, 5.2, 2, .8, .8, INK); c.restore(); }
  function sock(c, x, y, a, k, col) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k);
    const p = new Path2D('M-5-15H5V1C5 4 8 5 12 6c7 2 7 10 0 10H1c-5 0-6-4-6-9z');
    c.save(); c.translate(.9, 1.2); c.fillStyle = 'rgba(35,26,53,.28)'; c.fill(p); c.restore(); c.fillStyle = col[0]; c.fill(p); c.save(); c.clip(p);
    c.fillStyle = col[1]; for (let i = 0; i < 3; i++) c.fillRect(-6, -10 + i * 4.6, 12, 2.2); ell(c, 15, 11, 5, 7, col[1]); ell(c, -4, 14, 5, 5, col[1]); c.fillStyle = col[2]; c.fillRect(-6, -16, 12, 3.4); c.restore(); c.restore();
  }
  function book(c, x, y, a, w, h, col, line) { c.save(); c.translate(x, y); c.rotate(a); box(c, -w / 2 + 1, -h / 2 + 1.4, w, h, 1, 'rgba(35,26,53,.28)'); box(c, -w / 2 + .8, -h / 2 + .8, w, h, .8, '#fff7e3'); box(c, -w / 2, -h / 2, w, h, 1, col); c.fillStyle = line; c.fillRect(-w / 2 + 1.6, -h / 2, .9, h); box(c, -w * .2, -h * .3, w * .5, h * .16, .6, line); c.restore(); }

  // Wo Katze und Kram liegen; f ist die Stelle in der Höhe wie bei den Strecken
  const yAt = (g, f) => 13 + f * (g.H - 26);
  function catSpot(g) { return { teppich: [59, yAt(g, .5), .92], achter: [50, yAt(g, .2) + 2, .42], schanze: [81, yAt(g, .1) + 1, 1.02], nacht: [91, yAt(g, .5), .72], zug: [82, yAt(g, .07) + 1, .95], herz: [50, yAt(g, .25), .85], bad: [87, yAt(g, .1), .86], flug: [50, yAt(g, .19) + 2, .42] }[g.id]; }
  function props(c, g) {
    const id = g.id, y = (f) => yAt(g, f), H = g.H;
    if (id === 'teppich') { block(c, 60, y(.18), .4, 4, BL[1], 3, 2); block(c, 50, y(.23), -.5, 4, BL[0], 2, 1); marble(c, 67, y(.81), 2.6, '#ef7f5c'); marble(c, 59, y(.79), 1.9, '#f3c14b'); block(c, 7, y(.5), 1.2, 4, BL[2], 2, 2); sock(c, 8, H + 16, .5, .9, ['#f4efe2', '#ef7f5c', '#f3c14b']); }
    if (id === 'achter') { marble(c, 40, y(.83), 2.8, '#2f9a8c'); marble(c, 48, y(.86), 2, '#ef7f5c'); marble(c, 58, y(.82), 2.3, '#8b6fd6'); book(c, 6, y(.5), .12, 17, 23, '#2f9a8c', '#f3c14b'); block(c, 92, y(.47), .5, 4, BL[0], 3, 2); block(c, 94, y(.54), -.3, 4, BL[3], 2, 1); }
    if (id === 'schanze') { block(c, 34, y(.3), 1.3, 4, BL[1], 2, 1); block(c, 32, y(.62), .3, 4, BL[0], 3, 2); block(c, 41, y(.7), -.6, 4, BL[2], 2, 2); marble(c, 62, y(.72), 2.4, '#f3c14b'); marble(c, 55, y(.68), 1.8, '#ef7f5c'); }
    if (id === 'nacht') { block(c, 31, y(.2), .4, 4, BL[1], 2, 2); marble(c, 31, y(.8), 2.6, '#ef7f5c'); sock(c, 31, y(.5), .15, .72, ['#f4efe2', '#8b6fd6', '#f3c14b']); }
    if (id === 'zug') { block(c, 24, y(.88), -.4, 4, BL[1], 3, 2); block(c, 13, y(.94), .5, 4, BL[2], 2, 2); marble(c, 29, y(1), 2.4, '#ef7f5c'); block(c, 31.5, y(.24), 1.5, 4, BL[3], 2, 1); block(c, 68.5, y(.76), 1.6, 4, BL[2], 2, 1); }
    if (id === 'herz') { marble(c, 44, y(.72), 2.2, '#2f9a8c'); block(c, 50, y(1), .1, 4, BL[2], 3, 2); marble(c, 58, y(.68), 1.8, '#f3c14b'); marble(c, 95, y(.02), 2.6, '#8b6fd6'); block(c, 5, y(.02), .8, 4, BL[1], 2, 1); }
    if (id === 'bad') { duck(c, 37, y(.26), .95, .9); duck(c, 62, y(.72), .75, 2.6); duck(c, 11, y(.86), 1.25, -.4); for (const [a, b, q] of [[24, .97, 3], [16, .98, 2], [21, .9, 1.6], [90, .3, 1.8]]) { ell(c, a, y(b), q, q, 'rgba(255,255,255,.75)'); ell(c, a - q * .3, y(b) - q * .3, q * .3, q * .3, '#fff'); } }
    if (id === 'flug') { book(c, 5, y(.5), .1, 16, 22, '#f3c14b', '#8b6fd6'); block(c, 94, y(.48), .4, 4, BL[0], 2, 2); marble(c, 43, y(.83), 2.6, '#f3c14b'); marble(c, 55, y(.86), 2, '#2f9a8c'); }
    sock(c, 90, -26, 2.4, 1.1, ['#f3c14b', '#ef7f5c', '#f4efe2']); book(c, 20, -34, -.3, 24, 32, '#8b6fd6', '#f3c14b'); book(c, 74, H + 36, .24, 28, 36, '#ef7f5c', '#f4efe2'); block(c, 40, H + 24, .7, 5, BL[1], 4, 2);
  }

  // ---- Bahn ----
  function lane(g, off, a, b, close) {
    const p = new Path2D(), n = g.N, i0 = Math.round(a / g.L * n), i1 = Math.round(b / g.L * n);
    for (let i = i0; i <= i1; i += 1) { const j = ((i % n) + n) % n; p.lineTo(g.X[j] - Math.sin(g.A[j]) * off, g.Y[j] + Math.cos(g.A[j]) * off); }
    if (close) p.closePath(); return p;
  }
  function road(c, g) {
    const W = g.lanes * C.lane + 2.2, a = g.jump ? g.jump.b : 0, b = g.jump ? g.jump.a + g.L : g.L, whole = !g.jump, mid = lane(g, 0, a, b, whole);
    c.lineJoin = 'round'; c.lineCap = 'butt';
    c.save(); c.translate(1.3, 2); c.strokeStyle = 'rgba(35,26,53,.3)'; c.lineWidth = W + 1.5; c.stroke(mid); c.restore();
    // In Teilen, damit an der Kreuzung ein Stück sauber auf dem anderen liegt
    const seg = 11, n = Math.round((b - a) / seg);
    const edge = (o) => { c.strokeStyle = '#f7f3ea'; c.lineWidth = 1.5; c.stroke(lane(g, o, a, b, whole)); };
    edge(-W / 2); edge(W / 2);
    for (const side of [-1, 1]) for (let i = 0, m = Math.round(g.L / 3); i < m; i++) { const s = i * g.L / m, k = g.K[Math.floor((s + g.L / m / 2) / g.L * g.N) % g.N]; if (Math.abs(k) < .01 || i % 2 || (g.jump && s > g.jump.a - 4 && s < g.jump.b + 4)) continue; c.strokeStyle = '#e8412f'; c.lineWidth = 1.5; c.stroke(lane(g, side * W / 2, s, s + g.L / m)); }
    c.strokeStyle = '#3a3a4d'; c.lineWidth = W - 1.1; c.stroke(mid);
    c.strokeStyle = '#2e2e40'; c.lineWidth = .45;   // Stöße der Bahnteile
    for (let i = 0; i < n; i++) { const s = a + i * (b - a) / n; c.stroke(cross(g, s, W / 2 - .6)); }
    if (g.lanes > 1) { c.strokeStyle = '#4b4a63'; c.lineWidth = W - 1.1; c.stroke(lane(g, 0, g.cross.a, g.cross.b)); }
    for (const z of g.wet) {   // Pfützen quer über alle Spuren
      c.lineCap = 'round'; for (const [col, w, d, o] of [['#4aa9dd', W + 3, 0, 0], ['#7cc8ee', W - 3, 2, 0], ['#d5f1ff', 1.2, 4, -W * .3], ['#d5f1ff', 1, 6, W * .22]]) { c.strokeStyle = col; c.lineWidth = Math.min(w, 18); if (w > 4) for (const m of [-1, 1]) c.stroke(lane(g, m * (w - 18) / 2, z.a + d + 4, z.b - d - 4)); else c.stroke(lane(g, o, z.a + d, z.b - d)); } c.lineCap = 'butt';
    }
    if (g.track.rail) {   // Bahnübergang: Schwellen, Schienen, Haltelinien
      c.fillStyle = '#b98352'; for (let x = -90; x < 190; x += 4) if (!g.xing.some((s) => Math.abs(S.at(g, (g.lanes - 1) / 2, s).x - x) < W / 2)) box(c, x, g.line - 3.4, 1.9, 6.8, .4, '#b98352');
      for (const s of g.xing) { c.strokeStyle = '#8d7a63'; c.lineWidth = W - 1.1; c.stroke(lane(g, 0, s - 3.6, s + 3.6)); c.strokeStyle = '#fff'; c.lineWidth = 1; c.setLineDash([2, 1.4]); c.stroke(cross(g, s - 7.5, W / 2 - 1)); c.setLineDash([]); }
    }
    // Startlinie als Schachbrett
    const q = (W - 1.1) / (g.lanes * 4); for (let r = 0; r < 2; r++) for (let i = 0; i < g.lanes * 4; i++) { const h = g.A[0], o = -(W - 1.1) / 2 + (i + .5) * q, d = 3 + (r + .5) * q; c.save(); c.translate(g.X[0] + Math.cos(h) * d - Math.sin(h) * o, g.Y[0] + Math.sin(h) * d + Math.cos(h) * o); c.rotate(h); c.fillStyle = (i + r) % 2 ? '#f7f3ea' : '#231a35'; c.fillRect(-q / 2, -q / 2, q + .05, q + .05); c.restore(); }
    // Schlitze: zwei Schienen, dazwischen die Rille
    const slots = []; for (let l = 0; l < g.lanes; l++) { const p = new Path2D(); let pen = false; for (let i = 0; i <= g.N; i++) { const s = i * g.L / g.N; if (g.jump && s > g.jump.a && s < g.jump.b) { pen = false; continue; } if (g.lanes > 1 && s >= g.cross.b && s - g.L / g.N < g.cross.b) pen = false;   // hinter der Weiche liegt hier die Nachbarspur an
      const o = S.at(g, l, Math.min(s, g.L - .01)); if (pen) p.lineTo(o.x, o.y); else p.moveTo(o.x, o.y); pen = true; } slots.push(p); }
    for (const [col, w] of [['#a9adc4', 1.5], ['#3a3a4d', .85], ['#14101f', .5]]) { c.strokeStyle = col; c.lineWidth = w; for (const p of slots) c.stroke(p); }
    if (g.track.rail) for (const d of [-2, 2]) { c.fillStyle = '#dfe2ee'; c.fillRect(-90, g.line + d - .55, 280, 1.1); c.fillStyle = '#8f93ab'; c.fillRect(-90, g.line + d + .2, 280, .35); }
    if (g.jump) {
      if (g.id === 'schanze') sock(c, ...((o) => [o.x, o.y])(S.at(g, (g.lanes - 1) / 2, (g.jump.a + g.jump.b) / 2)), Math.PI / 2, .98, ['#f4efe2', '#e8412f', '#f3c14b']);
      for (const [s, d, col] of [[g.jump.a - 7, 6.6, '#ffc93c'], [g.jump.b, 4.5, '#6b6a86']]) { c.strokeStyle = col; c.lineWidth = W; c.globalAlpha = d > 5 ? 1 : .8; c.stroke(lane(g, 0, s, s + d)); c.globalAlpha = 1; }
      c.fillStyle = INK; for (let l = 0; l < g.lanes; l++) { const o = S.at(g, l, g.jump.a - 3.6); c.save(); c.translate(o.x, o.y); c.rotate(o.h); c.beginPath(); c.moveTo(-1.8, -1.9); c.lineTo(1.9, 0); c.lineTo(-1.8, 1.9); c.fill(); c.restore(); }
    }
  }
  function cross(g, s, r) { const i = Math.floor((((s % g.L) + g.L) % g.L) / g.L * g.N) % g.N, p = new Path2D(), h = g.A[i]; p.moveTo(g.X[i] + Math.sin(h) * r, g.Y[i] - Math.cos(h) * r); p.lineTo(g.X[i] - Math.sin(h) * r, g.Y[i] + Math.cos(h) * r); return p; }

  // ---- Schlitzohr, die Katze ----
  const FUR = '#f08a3c', DARK = '#c9622a', PALE = '#ffe3c2';
  /** look: Punkt, dem die Augen folgen; mood: 'schlaf', 'wach', 'lauer' */
  function cat(c, x, y, k, look, mood, t) {
    const up = T.turn ? Math.PI / 2 : 0;   // im Querformat ist die Welt gedreht, die Katze bleibt aufrecht
    c.save(); c.translate(x, y); c.rotate(up); c.scale(k, k);
    if (mood === 'schlaf') {   // zusammengerollt
      const b = 1 + Math.sin(t * 1.6) * .018; ell(c, 1, 2, 15.5, 13.5, 'rgba(35,26,53,.28)'); c.scale(b, b); ell(c, 0, 0, 15, 13, FUR);
      c.strokeStyle = DARK; c.lineWidth = 2.2; c.lineCap = 'round'; for (const a of [-2.5, -2, -1.5, -1]) { c.beginPath(); c.moveTo(Math.cos(a) * 14, Math.sin(a) * 12); c.lineTo(Math.cos(a) * 8.5, Math.sin(a) * 7); c.stroke(); }
      c.strokeStyle = DARK; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 12, 10.3, 0, .35, 2.3); c.stroke(); ell(c, -8.3, 7.4, 2.5, 2.5, PALE); c.translate(5, 1); c.scale(.62, .62);
    } else { ell(c, 1, 5, 13, 11, 'rgba(35,26,53,.28)'); }
    const ear = (m) => { c.fillStyle = FUR; c.beginPath(); c.moveTo(m * 11.5, -2); c.lineTo(m * 10.5, -14.5); if (m > 0) { c.lineTo(8.7, -12.6); c.lineTo(8.3, -8.8); c.lineTo(6.6, -10.8); } c.lineTo(m * 2, -8); c.fill(); c.fillStyle = '#ff9d9d'; c.beginPath(); c.moveTo(m * 10, -5); c.lineTo(m * 9.4, -10.5); c.lineTo(m * 6, -7.5); c.fill(); };
    ear(-1); ear(1); ell(c, 0, 0, 13, 10.6, FUR);
    c.strokeStyle = DARK; c.lineWidth = 1.9; c.lineCap = 'round'; for (const [a, b, d, e] of [[0, -9.4, 0, -5.4], [-3.8, -8.8, -3.2, -5.8], [3.8, -8.8, 3.2, -5.8], [-12, 1, -8.8, 1.6], [12, 1, 8.8, 1.6], [-11.2, 4.8, -8.4, 4.4], [11.2, 4.8, 8.4, 4.4]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
    ell(c, -2.6, 5, 3.8, 3.2, PALE); ell(c, 2.6, 5, 3.8, 3.2, PALE); c.fillStyle = '#e2566b'; c.beginPath(); c.moveTo(-1.6, 2.6); c.lineTo(1.6, 2.6); c.lineTo(0, 4.4); c.fill();
    const a = look ? Math.atan2(look.y - y, look.x - x) - up : 0, blink = mood === 'schlaf' || Math.sin(t * .9) > .985;
    for (const m of [-1, 1]) {
      if (blink) { c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(m * 5.2, -1.8, 2.4, .2, Math.PI - .2); c.stroke(); continue; }
      ell(c, m * 5.2, -1.4, 3.3, mood === 'lauer' ? 2.7 : 3.3, '#e9ff8a'); ell(c, m * 5.2 + Math.cos(a) * 1.5, -1.4 + Math.sin(a) * 1.2, mood === 'lauer' ? 1.9 : 1.1, 2, INK);
      if (mood === 'lauer') { c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(m * 8.4, -5); c.lineTo(m * 2.6, -3.6); c.stroke(); }
    }
    c.restore();
  }
  function paw(c, from, p) {   // erst schwebt sie, dann klatscht sie auf die Bahn
    const up = p.t < 1.15, q = up ? Math.min(1, p.t / .5) : 1, back = p.t > 1.6 ? (p.t - 1.6) / .4 : 0, e = q * (1 - back), x = from[0] + (p.x - from[0]) * e, y = from[1] + (p.y - from[1]) * e, k = up ? 1.35 - Math.max(0, p.t - 1) * 2 : 1, wag = up ? Math.sin(p.t * 22) * .5 : 0;
    ell(c, p.x + (up ? 1.5 : .5), p.y + (up ? 3 : 1), 6.5 * e, 5.6 * e, up ? 'rgba(20,12,34,.5)' : 'rgba(20,12,34,.35)');
    const Y = y - (up ? 3.5 : 0) + wag; c.lineCap = 'round'; c.strokeStyle = FUR; c.lineWidth = 8 * k; c.beginPath(); c.moveTo(from[0] + 5, from[1] + 4); c.lineTo(x, Y); c.stroke();
    c.strokeStyle = DARK; c.lineWidth = 1.8; const h = Math.atan2(Y - from[1] - 4, x - from[0] - 5), l = Math.hypot(Y - from[1] - 4, x - from[0] - 5); for (let d = 5; d < l - 8; d += 6) { const X = from[0] + 5 + Math.cos(h) * d, Z = from[1] + 4 + Math.sin(h) * d; c.beginPath(); c.moveTo(X - Math.sin(h) * 3.6 * k, Z + Math.cos(h) * 3.6 * k); c.lineTo(X + Math.sin(h) * 3.6 * k, Z - Math.cos(h) * 3.6 * k); c.stroke(); }
    ell(c, x, Y, 5.6 * k, 5.2 * k, PALE); for (const d of [-.7, 0, .7]) ell(c, x + Math.cos(h + d) * 4.4 * k, Y + Math.sin(h + d) * 4.4 * k, 1.9 * k, 1.9 * k, PALE);
    c.strokeStyle = '#d9a877'; c.lineWidth = .7; for (const d of [-.36, .36]) { c.beginPath(); c.moveTo(x + Math.cos(h + d) * 3.4 * k, Y + Math.sin(h + d) * 3.4 * k); c.lineTo(x + Math.cos(h + d) * 5.6 * k, Y + Math.sin(h + d) * 5.6 * k); c.stroke(); }
  }

  // ---- Spielzeugzug und Saugroboter ----
  function train(c, g, z) {
    if (z.t < 0) return; const [lo, hi] = S.span(z), y = g.line; c.save(); c.translate(z.dir > 0 ? hi : lo, y); c.scale(z.dir, 1);
    box(c, -42, -2.6, 43, 7.4, 2, 'rgba(20,12,34,.3)');
    for (const [i, col, top] of [[0, '#8b6fd6', '#a78dea'], [1, '#f3c14b', '#ffd877'], [2, '#2f9a8c', '#54bfb0']]) { const x = -23.2 - i * 9.6; box(c, x + 7.6, -.6, 2.6, 1.2, .3, INK); box(c, x - .8, -3.5, 8.6, 7, 1, col); box(c, x + .4, -2.3, 6.2, 4.6, .7, top); if (!i) for (const [a, b] of [[1.8, -1], [3.6, .9], [5.2, -.8]]) marble(c, x + a, b, 1, '#ef7f5c'); }
    box(c, -13.6, -3.7, 6, 7.4, 1, '#c23a2b'); box(c, -12.8, -2.8, 4.4, 5.6, .7, '#ef5a43'); box(c, -8.2, -2.9, 8, 5.8, 2.6, '#ef5a43'); box(c, -8.2, 1.2, 8, 1.7, .9, '#c23a2b'); ell(c, -2.6, 0, 1.5, 1.5, INK); ell(c, -2.6, 0, .8, .8, '#6b6a86'); ell(c, -.3, 0, .8, 1.2, '#ffe9a0'); c.restore();
  }
  function signals(c, g, z, t) {   // Blinklichter an beiden Übergängen
    const w = g.lanes * C.lane / 2 + 3.6; for (const s of g.xing) { const x = S.at(g, (g.lanes - 1) / 2, s).x, sx = x < 50 ? x + w : x - w, y = g.line - 6.6; box(c, sx - 3.3, y - 1.9, 6.6, 3.8, 1.9, INK); const on = z ? Math.floor(t * 6) % 2 : -1; for (const m of [0, 1]) { if (on === m) ell(c, sx - 1.5 + m * 3, y, 2.6, 2.6, 'rgba(255,74,54,.35)'); ell(c, sx - 1.5 + m * 3, y, 1.2, 1.2, on === m ? '#ff4a36' : '#5a4f72'); } }
  }
  function vac(c, g, z, t, up) {
    const x = z.x, y = g.line, r = C.vac.r; ell(c, x + 1, y + 1.6, r + .4, r + .4, 'rgba(20,12,34,.3)');
    c.strokeStyle = '#6b6a86'; c.lineWidth = .7; c.lineCap = 'round'; for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const a = z.a * 4 * m + i * 2.1, X = x + z.dir * 3.6, Y = y + m * 4.6; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * 3, Y + Math.sin(a) * 3); c.stroke(); }
    ell(c, x, y, r, r, '#f7f3ea'); ell(c, x, y, r - 1.2, r - 1.2, '#3a3a4d'); c.strokeStyle = z.hold ? '#ff4a36' : '#54e0c0'; c.lineWidth = .8; c.beginPath(); c.arc(x, y, r - .6, 0, T2); c.stroke();
    c.save(); c.translate(x, y); c.rotate(up); const a = z.dir > 0 ? 0 : Math.PI; for (const m of [-1, 1]) { ell(c, m * 2, -.6, 1.4, z.hold ? .5 : 1.6, '#fff'); if (!z.hold) ell(c, m * 2 + Math.cos(a - up) * .6, -.4 + Math.sin(a - up) * .6, .7, .7, INK); } c.strokeStyle = '#fff'; c.lineWidth = .7; c.beginPath(); c.arc(0, z.hold ? 3.4 : 1.4, 1.3, z.hold ? Math.PI + .3 : .3, z.hold ? T2 - .3 : Math.PI - .3); c.stroke(); c.restore();
  }

  // ---- Autos: vier Formen, Nase nach rechts, 8,6 lang ----
  const BODY = [
    { d: 'M-4.3-1.9C-4.3-2.3-3.6-2.4-2.6-2.4H1C3-2.4 4.4-1.5 4.4 0S3 2.4 1 2.4h-3.6c-1 0-1.7-.1-1.7-.5z', wing: true },          // Renner
    { d: 'M-4.2-1.7c0-.4.3-.7.8-.7H3.2c.7 0 1.1.4 1.1 1v2.8c0 .6-.4 1-1.1 1h-6.6c-.5 0-.8-.3-.8-.7z' },                         // Kombi
    { d: 'M-4-1.2C-4-2-3-2.3-2-2.3H.2C2.6-2.3 4.3-1.4 4.3 0S2.6 2.3.2 2.3H-2C-3 2.3-4 2-4 1.2z', bug: true },                   // Käfer
    { d: 'M-4.3-2.2h3.9l.6.5h2.5c1.1 0 1.6.6 1.6 1.7s-.5 1.7-1.6 1.7H.2l-.6.5h-3.9z', open: true },                              // Kleinlaster
    { d: 'M-4.3 0C-4.3-2-3.4-2.4-2.2-2.4H2.4C3.7-2.4 4.4-1.6 4.4 0S3.7 2.4 2.4 2.4h-4.600C-3.4 2.4-4.3 2-4.3 0z', heart: true },         // Cabrio
    { d: 'M-4.200-1.500L-1.600-2.300H1L4.400-.8V.8L1 2.300h-2.600L-4.200 1.500z', wing: true, jet: true },                               // Flitzer
  ].map((b) => ({ ...b, p: new Path2D(b.d) }));
  function car(c, seat, k = 1) {
    const b = BODY[seat]; c.save(); c.scale(k, k);
    for (const x of [-2.7, 2.4]) for (const m of [-1, 1]) box(c, x - 1, m * 2.25 - .6, 2, 1.2, .4, '#15101f');
    if (b.wing) { c.fillStyle = SHADE[seat]; c.fillRect(-4.9, -2.5, 1.2, 5); }
    c.fillStyle = COL[seat]; c.fill(b.p); c.save(); c.clip(b.p); c.fillStyle = SHADE[seat]; c.fillRect(-5, 1.35, 10, 2);
    if (seat === 0) { c.fillStyle = '#fff'; c.fillRect(-5, -.75, 10, .55); c.fillRect(-5, .2, 10, .55); }
    if (seat === 1) { c.fillStyle = '#fff'; c.fillRect(2.2, -3, .9, 6); }
    if (seat === 2) { c.fillStyle = INK; for (const [x, y] of [[-3, -1.2], [-3, 1.2], [2.9, -.9], [2.9, .9]]) ell(c, x, y, .5, .5, INK); }
    if (b.jet) { c.fillStyle = INK; c.beginPath(); c.moveTo(4.4, 0); c.lineTo(1.7, -1.2); c.lineTo(1.7, 1.2); c.fill(); }
    c.restore();
    if (b.heart) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(1.9, 0); c.bezierCurveTo(2.9, -1.700, 4.300, -.9, 3.300, 0); c.bezierCurveTo(4.300, .9, 2.900, 1.700, 1.900, 0); c.fill(); }
    if (b.open) { box(c, -3.9, -1.7, 3.2, 3.4, .3, '#075c39'); marble(c, -2.3, 0, 1.1, '#ffd84a'); }
    box(c, b.open ? -.2 : -.2, -1.65, 1.7, 3.3, .6, '#cfeaff'); if (!b.open) box(c, -2.7, -1.35, 1, 2.7, .4, '#cfeaff');
    ell(c, 4, -1.2, .4, .5, '#fff6c0'); ell(c, 4, 1.2, .4, .5, '#fff6c0'); c.restore();
  }
  /** Ein Auto als kleines Bild für Karten und Knöpfe. */
  function icon(seat, w) { const e = document.createElement('canvas'), d = Math.min(3, devicePixelRatio || 1); e.width = w * d; e.height = w * .62 * d; e.style.width = w + 'px'; e.style.height = w * .62 + 'px'; const c = e.getContext('2d'); c.scale(w * d / 10.4, w * d / 10.4); c.translate(5.3, 3.22); car(c, seat); return e; }

  // ---- Funken, Texte ----
  function burst(x, y, n, cols, v, life, size = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * T2, s = v * (.3 + Math.random() * .7); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: life * (.6 + Math.random() * .4), l: life, c: cols[i % cols.length], r: size * (.5 + Math.random() * .7) }); } if (parts.length > 260) parts.splice(0, parts.length - 260); }
  function text(x, y, s, col, a = 0) { const m = 20, H = T.H; texts.push({ x: T.turn ? x : Math.max(m, Math.min(100 - m, x)), y: T.turn ? Math.max(m, Math.min(H - m, y)) : y, s, col, a, t: 0 }); }
  function tick(dt) {
    for (let i = parts.length; i--;) { const p = parts[i]; p.t -= dt; if (p.t <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; const k = Math.exp(-3.4 * dt); p.vx *= k; p.vy *= k; }
    for (let i = texts.length; i--;) if ((texts[i].t += dt) > 1) texts.splice(i, 1);
  }

  /** Bereitet eine Strecke vor. view: { W, H, dpr, box, turn } */
  function prepare(view, g) {
    const [bx, by, bw, bh] = view.box, w = view.turn ? g.H : 100, h = view.turn ? 100 : g.H, k = Math.min(bw / (w + 1.5), bh / (h + 1.5));
    T = { k, x: bx + bw / 2, y: by + bh / 2, turn: view.turn, H: g.H };
    const id = [g.id, g.L.toFixed(2), g.lanes, view.W, view.H, view.dpr, view.box].join(); if (id === key) return; key = id;
    const mk = (d) => { const e = document.createElement('canvas'); e.width = Math.ceil(view.W * d); e.height = Math.ceil(view.H * d); return e; };
    base = mk(view.dpr); const c = base.getContext('2d', { alpha: false }); c.scale(view.dpr, view.dpr); place(c); floor(c, g); props(c, g); road(c, g);
    skid = mk(1); sctx = skid.getContext('2d'); place(sctx); dark = g.id === 'nacht' ? mk(.25) : null;
  }
  function place(c) { c.translate(T.x, T.y); if (T.turn) c.rotate(-Math.PI / 2); c.scale(T.k, T.k); c.translate(-50, -T.H / 2); }
  function wipe() { parts = []; texts = []; if (sctx) { sctx.save(); sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.clearRect(0, 0, skid.width, skid.height); sctx.restore(); } }

  /** Winkel, um den das Heck herausschwingt. */
  const tail = (c) => (c.fly || c.air ? 0 : Math.sign(c.k) * (Math.min(1, c.stress) * .14 + c.slip * .8));

  function draw(c, view, w, t, shake, ups) {
    const g = w.g; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(base, 0, 0); c.scale(view.dpr, view.dpr); c.drawImage(skid, 0, 0, view.W, view.H); c.translate(shake[0], shake[1]); c.save(); place(c);
    const lead = S.order(w).find((o) => !o.place) || w.cars[0], spot = catSpot(g), fear = w.cars.some((o) => o.fly > 1);
    if (g.id !== 'nacht') cat(c, ...spot, lead, g.id === 'teppich' && !fear ? 'schlaf' : 'wach', t);
    if (g.track.rail) signals(c, g, w.train, t);
    for (const i of w.items) {
      const p = Math.min(1, i.t * 5) * (i.t > 14 ? .75 + Math.sin(i.t * 16) * .25 : 1); c.save(); c.translate(i.x, i.y); c.scale(p, p);
      if (i.kind === 'glibber') { ell(c, 0, 0, 4.2, 2.7, '#5ed13c', i.h); ell(c, 2.4, 1.8, 1.5, 1.2, '#5ed13c'); ell(c, -2.7, -1.5, 1.4, 1.1, '#5ed13c'); ell(c, -.9, -.8, 1.3, .6, '#c9ff9f', -.4); }
      else { const b = 1 + Math.sin(t * 8) * .1; c.scale(b, b); ell(c, 0, 0, 3.1, 3.1, INK); if (view.turn) c.rotate(Math.PI / 2); c.fillStyle = '#ffe14a'; c.beginPath(); for (const [x, y] of [[.7, -2.5], [-1.7, .5], [-.1, .5], [-.7, 2.5], [1.7, -.5], [.1, -.5]]) c.lineTo(x, y); c.fill(); } c.restore();
    }
    for (const o of w.cars) {   // Bremsspuren und Windschatten
      if (!o.fly && !o.air && (o.slip > .12 || o.stress > 1.05)) { const h = o.h + tail(o), X = o.x - Math.cos(h) * 5, Y = o.y - Math.sin(h) * 5; sctx.fillStyle = 'rgba(12,8,20,.32)'; for (const m of [-1.9, 1.9]) { sctx.beginPath(); sctx.arc(X - Math.sin(h) * m, Y + Math.cos(h) * m, .55, 0, T2); sctx.fill(); } if (Math.random() < .35) parts.push({ x: X, y: Y, vx: (Math.random() - .5) * 8, vy: (Math.random() - .5) * 8, t: .4, l: .4, c: 'rgba(255,255,255,.55)', r: 1.4 }); }
      if (g.wet.length && !o.fly && o.v > 25 && Math.random() < .5) { const s = ((o.s % g.L) + g.L) % g.L; if (g.wet.some((z) => s > z.a && s < z.b)) burst(o.x - Math.cos(o.h) * 4, o.y - Math.sin(o.h) * 4, 2, ['#bfe9ff', '#fff'], 22, .3, .8); }
      if (o.draft > .4 && !o.fly) { c.strokeStyle = `rgba(255,255,255,${o.draft * .6})`; c.lineWidth = .5; c.lineCap = 'round'; for (const m of [-2.8, 2.8]) { const d = (t * 40 + m) % 5; c.beginPath(); c.moveTo(o.x - Math.cos(o.h) * (4 + d) - Math.sin(o.h) * m, o.y - Math.sin(o.h) * (4 + d) + Math.cos(o.h) * m); c.lineTo(o.x - Math.cos(o.h) * (9 + d) - Math.sin(o.h) * m, o.y - Math.sin(o.h) * (9 + d) + Math.cos(o.h) * m); c.stroke(); } }
    }
    for (const o of [...w.cars].sort((a, b) => !!(a.fly || a.air) - !!(b.fly || b.air))) {
      if (o.ghost && Math.floor(o.ghost * 12) % 2) continue;
      const lift = o.air ? Math.sin(o.air * Math.PI) : o.fly && o.why !== 'tief' ? Math.max(0, Math.sin((C.out - o.fly) * 5)) * (o.fly > C.out - .63 ? .8 : 0) : 0, deep = o.fly && o.why === 'tief', h = o.h + tail(o);
      c.save(); c.translate(o.x + .7 + lift * 3.5, o.y + 1 + lift * 5); c.rotate(h); box(c, -7.6, -2.4, 8.8, 4.8, 1.2, 'rgba(20,12,34,.35)'); c.restore();
      c.save(); c.translate(o.x, o.y - lift * 2); c.rotate(h); c.scale(1 + lift * .38, 1 + lift * .38); if (deep) c.scale(.86, .86); c.translate(-3.2, 0);
      if (o.turbo) { c.fillStyle = '#ffe14a'; c.beginPath(); c.moveTo(-4, -1.5); c.lineTo(-7.5 - Math.random() * 3.5, 0); c.lineTo(-4, 1.5); c.fill(); } if (o.jam) ell(c, 0, 0, 4.9, 3.2, '#5ed13c');
      car(c, o.seat, 1.02); c.restore();
      if (o.fly && !deep && o.fly < .9) for (let i = 0; i < 3; i++) { const a = t * 6 + i * T2 / 3; ell(c, o.x + Math.cos(a) * 4.2, o.y - 1 + Math.sin(a) * 2, .8, .8, '#ffe14a'); }
    }
    if (w.train) train(c, g, w.train); if (w.vac) vac(c, g, w.vac, t, view.turn ? Math.PI / 2 : 0);
    for (const o of w.cars) if (o.seat < view.humans && !o.fly && !o.place) {   // Hilfen nur für Menschen: Wo bin ich? Wie knapp ist es?
      const X = o.x - Math.cos(o.h) * 3, Y = o.y - Math.sin(o.h) * 3;
      if (view.mark || o.ghost) { const q = .5 + Math.sin(t * 9) * .5; c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.arc(X, Y, 6.4 + q * 1.4, 0, T2); c.stroke(); }
      if (o.slip > .15) { c.lineCap = 'round'; for (const [col, lw] of [[INK, 2.2], [o.slip > .6 ? '#ff4a36' : '#ffc93c', 1.2]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(X, Y, 7, -Math.PI / 2, -Math.PI / 2 + T2 * Math.min(1, o.slip)); c.stroke(); } }
    }
    if (g.id === 'nacht' && w.paw) paw(c, [spot[0], spot[1]], w.paw);
    for (const p of parts) { c.globalAlpha = Math.min(1, p.t / p.l * 1.5); ell(c, p.x, p.y, p.r, p.r, p.c); } c.globalAlpha = 1;
    if (dark) {
      const d = dark.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, dark.width, dark.height); d.fillStyle = 'rgba(12,10,40,.7)'; d.fillRect(0, 0, dark.width, dark.height); d.scale(.25, .25); place(d); d.globalCompositeOperation = 'destination-out';
      const glow = (x, y, r, a) => { const q = d.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = q; d.beginPath(); d.arc(x, y, r, 0, T2); d.fill(); };
      for (const o of w.cars) { glow(o.x, o.y, 11, .85); const h = o.h + tail(o), q = d.createRadialGradient(o.x, o.y, 2, o.x, o.y, 34); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = q; d.beginPath(); d.moveTo(o.x, o.y); d.arc(o.x, o.y, 34, h - .36, h + .36); d.fill(); }
      for (const i of w.items) glow(i.x, i.y, 8, .9); if (w.paw) { glow(w.paw.x, w.paw.y, 13, .9); glow(spot[0], spot[1], 14, .75); }
      c.restore(); c.imageSmoothingEnabled = true; c.drawImage(dark, 0, 0, view.W, view.H); c.save(); place(c);
      if (w.paw) cat(c, ...spot, w.paw, 'lauer', 0); else if (Math.sin(t * .9) < .97) {   // im Dunkeln leuchten nur die Augen
        const up = view.turn ? Math.PI / 2 : 0, a = Math.atan2(lead.y - spot[1], lead.x - spot[0]) - up; c.save(); c.translate(spot[0], spot[1]); c.rotate(up);
        for (const m of [-1, 1]) { ell(c, m * 3.7, -1, 2.3, 2.1, '#e9ff8a'); ell(c, m * 3.7 + Math.cos(a), -1 + Math.sin(a) * .8, .7, 1.5, INK); } c.restore();
      }
    }
    for (const x of texts) { c.save(); c.translate(x.x, x.y); c.rotate((view.turn ? Math.PI / 2 : 0) + x.a); c.translate(0, -6 - x.t * 5); const k = Math.min(1, x.t * 9); c.scale(k, k); c.globalAlpha = Math.min(1, (1 - x.t) * 4); c.font = '6px "Racing Sans One"'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 1.8; c.strokeText(x.s, 0, 0); c.fillStyle = x.col; c.fillText(x.s, 0, 0); c.restore(); }
    c.restore();
  }
  /** Kleiner Streckenplan für die Auswahl. */
  function plan(i) { const g = S.build(S.TRACKS[i], 1.3, 4); let d = ''; for (let k = 0; k < g.N; k += 6) d += (k ? 'L' : 'M') + g.X[k].toFixed(1) + ' ' + g.Y[k].toFixed(1); return `<svg viewBox="0 0 100 130" aria-hidden="true"><path d="${d}z"/></svg>`; }
  window.Bild = { COL, SHADE, LIGHT, FLOOR, prepare, wipe, draw, tick, burst, text, icon, plan, cat };
})();
