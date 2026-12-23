/* Alle Bilder: Emailletopf, Suppe, Erde, Gemüse, Geschosse. Flach, ohne Umriss, Tinte nur für Gesichter. */
(function () {
  'use strict';
  const { W, H, FR, WAFFE } = Gemuese, INK = '#2b1145', TAU = Math.PI * 2;
  const FARBE = Bande.colors, DUNKEL = ['#b81f33', '#1b47b8', '#d18f00', '#0b7f49', '#b82a7e', '#0c8291'], HELL = ['#ff8b86', '#86adff', '#ffe27a', '#6fdca6', '#ffc4e6', '#d6fbff'];

  // ---- Erde: einmal in doppelter Größe gerechnet, danach nur noch Löcher ausgestanzt
  const Q = 2;
  const hex = h => { const n = parseInt(h.slice(1), 16); return ((n & 255) << 16) | (n & 0xff00) | (n >> 16); };
  // oben: Belag und sein Schatten, innen: drei Schichten nach Tiefe, streifen: Schichten wiederholen sich, suppe: vorn, hinten, Fettaugen, Kräuter
  const LAND = {
    beet: { oben: ['#7cc93e', '#4ea03a'], innen: ['#744252', '#65374a', '#562d42'], rand: '#3a1838', suppe: ['#f7951d', '#d9720f', '#ffc04d', '#5fb548'], topf: '#22408f' },
    inseln: { oben: ['#a8602b', '#c98242'], innen: ['#f4d6a0', '#ecc88b', '#e2b974'], rand: '#7a431c', suppe: ['#8fbf3f', '#6d9c2b', '#c3e07a', '#f7f3dc'], topf: '#a8281f' },
    hoehlen: { oben: ['#e2632c', '#f08a3c'], innen: ['#ffd65c', '#f9c746', '#f0b62f'], rand: '#c07a12', suppe: ['#e0483a', '#b8322c', '#ff8a6b', '#7cc93e'], topf: '#1d6b57' },
    tuerme: { oben: ['#ff9dbd', '#f2769f'], innen: ['#6b3a2a', '#6b3a2a', '#ffeccd'], streifen: 34, rand: '#3b1a16', suppe: ['#ffd98a', '#f0bd5e', '#fff2cc', '#ff9dbd'], topf: '#5b3aa0' },
  };
  function erde(welt) {
    const T = LAND[welt.karte];
    const c = document.createElement('canvas'); c.width = W * Q; c.height = H * Q; const g = c.getContext('2d'), im = g.createImageData(W * Q, H * Q), px = new Uint32Array(im.data.buffer);
    const A = T.innen.map(hex), KRAUT = hex(T.oben[0]), KRAUT2 = hex(T.oben[1]), F = welt.feld;
    for (let i = 0; i < W * Q; i++) {
      let tief = 0; const x = i / Q, zack = 11 + 4 * Math.sin(x / 7.3) + 3 * Math.sin(x / 3.1 + 2), welle = 14 * Math.sin(x / 83) + 8 * Math.sin(x / 37 + 1);
      for (let j = 0; j < H * Q; j++) {
        const v = F.an(Math.min(W - 0.01, x), j / Q); if (v <= -0.7) { tief = 0; continue; } tief += 1 / Q;
        const a = Math.min(1, (v + 0.7) / 1.4), y = j / Q + welle, col = tief < zack * 0.55 ? KRAUT : tief < zack ? KRAUT2 : T.streifen ? A[(y + 400) % T.streifen < 9 ? 2 : 0] : A[Math.min(2, Math.max(0, (y - 330) / 120 | 0))];
        px[j * W * Q + i] = ((a * 255 | 0) << 24) | col;
      }
    }
    g.putImageData(im, 0, 0); g.scale(Q, Q); g.globalCompositeOperation = 'source-atop';
    const r = Gemuese.zufall(welt.figs.length * 77 + (welt.figs[0] ? welt.figs[0].x | 0 : 3));
    for (let i = 0; i < 150; i++) { const x = r() * W, y = 200 + r() * 560, s = 2 + r() * 6; if (!welt.fest(x, y - 26)) continue; g.fillStyle = welt.karte === 'hoehlen' ? '#c9860f55' : welt.karte === 'inseln' ? '#b8803a50' : r() < 0.5 ? '#ffffff1c' : '#2b114530'; g.beginPath(); g.ellipse(x, y, s * 1.4, s, r() * 3, 0, TAU); g.fill(); }
    g.lineCap = 'round'; g.strokeStyle = '#e9b58f55'; if (welt.karte === 'beet') for (let i = 0; i < 26; i++) { const x = r() * W, y = 300 + r() * 330; if (!welt.fest(x, y - 30)) continue; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10 * r(), y + 12, x - 8 + 16 * r(), y + 26); g.stroke(); }
    return { c, g, brett(x, y, w) { g.globalCompositeOperation = 'source-over'; g.save(); g.translate(x, y); g.rotate(w); brett(g); g.restore(); }, loch(x, y, rad) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = T.rand; g.globalAlpha = 0.75; g.beginPath(); g.arc(x, y, rad + 5, 0, TAU); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); } };
  }

  function brett(g) { const { l, d } = Gemuese.BRETT; g.fillStyle = '#b06f35'; g.fillRect(-l / 2, -d / 2, l, d); g.fillStyle = '#dba05f'; g.fillRect(-l / 2, -d / 2, l, d * 0.68); g.fillStyle = '#b06f35'; g.fillRect(-l / 2 + 14, -1.5, 34, 1.6); g.fillRect(8, -3.4, 42, 1.6); }
  function glas(g, zeit, lunte) { // Gärglas unter Druck
    const p = lunte ? 1.25 : 1 + Math.sin(zeit * 5) * 0.025; g.scale(p * 1.2, p * 1.2); pfad(g, '#9ccfc8', q => q.roundRect(-9, -9, 18, 21, 5)); pfad(g, '#c8dc6c', q => q.roundRect(-7.4, -4, 14.8, 14.4, 4)); pfad(g, '#5fa53a', q => { q.ellipse(-3, 4, 2.2, 5, 0.2, 0, TAU); q.closePath(); q.ellipse(3, 3, 2.2, 5, -0.2, 0, TAU); });
    pfad(g, '#e8402c', q => q.roundRect(-9.5, -13, 19, 5, 2)); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const t = (zeit * 0.8 + i / 3) % 1; g.beginPath(); g.arc(-4 + i * 4, 9 - t * 12, 1.2, 0, TAU); g.fill(); }
  }

  // ---- Gemüse
  const pfad = (g, f, fn) => { g.fillStyle = f; g.beginPath(); fn(g); g.fill(); };
  const KOERPER = [
    (g, c, d, h) => { // Radieschen
      pfad(g, '#5fb548', q => { q.ellipse(-6, -18, 4, 9, -0.6, 0, TAU); q.ellipse(6, -18, 4, 9, 0.6, 0, TAU); }); pfad(g, '#86cf5c', q => q.ellipse(0, -20, 4, 9, 0, 0, TAU));
      pfad(g, c, q => q.arc(0, 0, 14, 0, TAU)); pfad(g, '#fff', q => { q.moveTo(-10, 9.5); q.quadraticCurveTo(0, 5, 10, 9.5); q.quadraticCurveTo(4, 15, 0, 19); q.quadraticCurveTo(-4, 15, -10, 9.5); }); pfad(g, h, q => q.ellipse(-8, -7, 2.6, 4, 0.7, 0, TAU));
    },
    (g, c, d, h) => { // Blaukraut
      pfad(g, d, q => { q.ellipse(-9, 3, 9, 12, -0.35, 0, TAU); q.ellipse(9, 3, 9, 12, 0.35, 0, TAU); }); pfad(g, c, q => q.arc(0, -1, 14, 0, TAU));
      g.strokeStyle = h; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(-2, -11, 0, -8); g.moveTo(-3, -13); g.quadraticCurveTo(-10, -11, -12, -4); g.moveTo(3, -13); g.quadraticCurveTo(10, -11, 12, -4); g.stroke();
    },
    (g, c, d, h) => { // Paprika
      pfad(g, '#4f9e3a', q => { q.roundRect(-2.5, -22, 5, 9, 2.5); q.ellipse(0, -13, 8, 3.4, 0, 0, TAU); });
      pfad(g, d, q => q.roundRect(-14, -12, 28, 26, 11)); pfad(g, c, q => { q.roundRect(-14, -13, 13, 26, 7); q.roundRect(1, -13, 13, 26, 7); q.roundRect(-7, -13.5, 14, 28, 7); }); pfad(g, h, q => q.ellipse(-9.5, -7, 2, 4, 0.2, 0, TAU));
    },
    (g, c, d, h) => { // Gurke
      pfad(g, '#ffd84d', q => { for (let i = 0; i < 5; i++) q.ellipse(4 + Math.cos(i * 1.257) * 4, -21 + Math.sin(i * 1.257) * 4, 3, 3, 0, 0, TAU); });
      pfad(g, c, q => q.roundRect(-11, -20, 22, 34, 11)); g.fillStyle = d; for (const [x, y] of [[-7, -13], [6, -14], [0, -17], [-8, 9], [7, 8], [0, 11]]) { g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); } pfad(g, h, q => q.ellipse(-7, -8, 1.6, 4, 0, 0, TAU));
    },
    (g, c, d, h) => { // Rübe: breit, unten weiß, oben zerzaustes Blatt
      pfad(g, '#4f9e3a', q => { q.ellipse(-4, -18, 3, 8, -0.35, 0, TAU); q.closePath(); q.ellipse(5, -17, 3, 8, 0.7, 0, TAU); }); pfad(g, d, q => q.ellipse(0, -9, 10, 4, 0, 0, TAU));
      pfad(g, '#fff', q => { q.moveTo(-15.5, 0); q.quadraticCurveTo(-13, 12, -3, 14); q.lineTo(3, 18); q.lineTo(5, 13.6); q.quadraticCurveTo(14, 11, 15.5, 0); }); pfad(g, c, q => { q.moveTo(-15.5, 2); q.bezierCurveTo(-17, -15, 17, -15, 15.5, 2); q.quadraticCurveTo(8, 6, 0, 3); q.quadraticCurveTo(-8, 0, -15.5, 2); }); pfad(g, h, q => q.ellipse(-10, -5, 2, 3.6, 0.7, 0, TAU));
    },
    (g, c, d, h) => { // Brokkoli: dunkle Röschen, heller Strunk mit Gesicht
      pfad(g, d, q => { for (const [x, y, r] of [[-11, -10, 7], [11, -10, 7], [-5, -17, 7.5], [6, -17, 7.5], [0, -11, 9]]) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } });
      g.fillStyle = h; for (const [x, y] of [[-10, -13], [-4, -20], [4, -18], [10, -12], [0, -14]]) { g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); } pfad(g, c, q => q.roundRect(-11, -9, 22, 23, 8)); pfad(g, d, q => q.roundRect(-11, 9, 22, 5, 2.5));
    },
  ];
  /** Ein Gemüse um (0,0), Bodenkontakt bei y = 13. blickw: Winkel, in den die Augen schauen */
  function gemuese(g, team, o = {}) {
    const { blick = 1, aua = false, schritt = 0, luft = false, winkel = null, zeit = 0, id = 0, schwach = false } = o;
    const s = Math.sin(schritt) * 4; pfad(g, INK, q => { q.ellipse(-5 + s, 13 + (luft ? 3 : 0), 4, 2.6, 0, 0, TAU); q.ellipse(5 - s, 13 + (luft ? 3 : 0), 4, 2.6, 0, 0, TAU); });
    g.save(); const atem = 1 + Math.sin(zeit * 3 + id * 1.7) * 0.018; g.translate(0, 12); g.scale(2 - atem, atem); g.translate(0, -13); KOERPER[team](g, FARBE[team], DUNKEL[team], HELL[team]);
    const wx = winkel === null ? blick * 1.7 : Math.cos(winkel) * 2, wy = winkel === null ? 0.4 : Math.sin(winkel) * 2, bx = blick * 2, zu = !aua && (zeit * 0.7 + id * 1.37) % 4 < 0.09;
    g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 1.8;
    if (aua) { g.beginPath(); for (const x of [-5 + bx, 5 + bx]) { g.moveTo(x - 2.4, -5.5); g.lineTo(x + 2.4, -1); g.moveTo(x + 2.4, -5.5); g.lineTo(x - 2.4, -1); } g.stroke(); pfad(g, INK, q => q.ellipse(bx, 5, 3, 3.6, 0, 0, TAU)); }
    else {
      if (zu) { g.beginPath(); g.moveTo(-8 + bx, -3); g.lineTo(-2.5 + bx, -3); g.moveTo(2.5 + bx, -3); g.lineTo(8 + bx, -3); g.stroke(); }
      else { pfad(g, '#fff', q => { q.arc(-5 + bx, -3.4, 4.6, 0, TAU); q.closePath(); q.moveTo(9.6 + bx, -3.4); q.arc(5 + bx, -3.4, 4.6, 0, TAU); }); pfad(g, INK, q => { q.arc(-5 + bx + wx, -3.4 + wy, 2.3, 0, TAU); q.closePath(); q.arc(5 + bx + wx, -3.4 + wy, 2.3, 0, TAU); }); }
      g.beginPath(); if (winkel !== null) { g.moveTo(-9 + bx, -9.6); g.lineTo(-2.5 + bx, -7.6); g.moveTo(9 + bx, -9.6); g.lineTo(2.5 + bx, -7.6); } if (schwach) g.arc(bx, 7.6, 3, Math.PI * 1.15, Math.PI * 1.85); else g.arc(bx, 3.6, 3.4, 0.25, Math.PI - 0.25); g.stroke();
    }
    g.restore();
  }

  // ---- Geschosse und Waffen, auch als Knopfbilder. Radius rund 7
  const DING = {
    tomate(g) { pfad(g, '#e8402c', q => q.ellipse(0, 0, 7.5, 6.8, 0, 0, TAU)); pfad(g, '#4f9e3a', q => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.257; q.moveTo(0, -5); q.lineTo(Math.cos(a - 0.3) * 3, -5 + Math.sin(a - 0.3) * 2); q.lineTo(Math.cos(a) * 6, -5 + Math.sin(a) * 3.4); q.lineTo(Math.cos(a + 0.3) * 3, -5 + Math.sin(a + 0.3) * 2); } }); pfad(g, '#ffa28e', q => q.ellipse(-3.6, -0.5, 1.2, 2.2, 0.5, 0, TAU)); },
    zwiebel(g) { pfad(g, '#c77b2e', q => { q.moveTo(0, -11); q.quadraticCurveTo(1, -6, 6, -3.5); q.bezierCurveTo(11, 2, 6, 8, 0, 8); q.bezierCurveTo(-6, 8, -11, 2, -6, -3.5); q.quadraticCurveTo(-1, -6, 0, -11); }); g.strokeStyle = '#f0b45c'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -7); g.quadraticCurveTo(-7, 0, -2.5, 7); g.moveTo(0, -7); g.quadraticCurveTo(7, 0, 2.5, 7); g.stroke(); },
    nudelholz(g) { pfad(g, '#8b4a2c', q => q.roundRect(-13, -1.7, 26, 3.4, 1.7)); pfad(g, '#e2a869', q => q.roundRect(-8, -4, 16, 8, 2.5)); pfad(g, '#f6cd98', q => q.roundRect(-6, -2.8, 12, 2, 1)); },
    popcorn(g) { pfad(g, '#5fb548', q => { q.ellipse(-4, 4, 3, 8, 0.4, 0, TAU); q.ellipse(4, 4, 3, 8, -0.4, 0, TAU); }); pfad(g, '#ffc93d', q => q.roundRect(-4.5, -10, 9, 17, 4.5)); g.fillStyle = '#e09a10'; for (let y = -7; y < 5; y += 3) for (const x of [-2.4, 0.2, 2.6]) g.fillRect(x - 0.6, y, 1.3, 1.6); },
    moehre(g) { pfad(g, '#5fb548', q => { q.ellipse(-9, -2.6, 5, 1.8, 0.5, 0, TAU); q.ellipse(-9, 2.6, 5, 1.8, -0.5, 0, TAU); }); pfad(g, '#ff8420', q => { q.moveTo(-6, -4.6); q.quadraticCurveTo(4, -4, 12, 0); q.quadraticCurveTo(4, 4, -6, 4.6); q.quadraticCurveTo(-8.5, 0, -6, -4.6); }); g.strokeStyle = '#c95a08'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-2, -3.6); g.lineTo(-2, -0.5); g.moveTo(2, 3); g.lineTo(2, 0.4); g.moveTo(5, -2.2); g.lineTo(5, 0); g.stroke(); },
    bohne(g) { g.strokeStyle = '#7d3fd1'; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.arc(0, 5, 6, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.strokeStyle = '#c9a4ff'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 5, 7.4, Math.PI * 1.2, Math.PI * 1.5); g.stroke(); },
    melone(g) { pfad(g, '#23844a', q => q.ellipse(0, 0, 13, 11.5, 0, 0, TAU)); g.strokeStyle = '#8ad66e'; g.lineWidth = 2.2; g.beginPath(); for (const x of [-7, 0, 7]) { g.moveTo(x * 0.5, -10.4); g.quadraticCurveTo(x * 1.7, 0, x * 0.5, 10.4); } g.stroke(); },
    regen(g) { pfad(g, '#c79257', q => q.ellipse(0, 0, 9.5, 7.5, 0.3, 0, TAU)); g.fillStyle = '#8f5f31'; for (const [x, y] of [[-4, -2], [3, -3], [1, 3], [-3, 3.5], [6, 1]]) { g.beginPath(); g.arc(x, y, 0.9, 0, TAU); g.fill(); } },
    erbse(g) { pfad(g, '#8fd14a', q => q.arc(0, 0, 4.6, 0, TAU)); pfad(g, '#d3f59a', q => q.arc(-1.4, -1.5, 1.2, 0, TAU)); },
    erbsen(g) { pfad(g, '#4f9e3a', q => { q.moveTo(-12, 4); q.quadraticCurveTo(0, 14, 12, 0); q.quadraticCurveTo(6, -5, -12, 4); }); for (const [x, y] of [[-6, 3], [-1, 2.6], [4, 1]]) { g.save(); g.translate(x, y - 2); g.scale(0.8, 0.8); DING.erbse(g); g.restore(); } },
    chili(g) { pfad(g, '#4f9e3a', q => { q.roundRect(-1.2, -12, 2.6, 5, 1.2); q.ellipse(0, -7, 4, 2, 0, 0, TAU); }); pfad(g, '#e01f3d', q => { q.moveTo(-4, -7); q.bezierCurveTo(-5, 2, 0, 9, 8, 10); q.bezierCurveTo(5, 5, 5, 0, 4, -7); }); g.strokeStyle = '#ff8b86'; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-1.6, -4); g.quadraticCurveTo(-1.4, 2, 1.6, 5); g.stroke(); },
    eieruhr(g) { pfad(g, '#2b1145', q => { q.ellipse(-5, 9, 2.4, 1.6, 0, 0, TAU); q.ellipse(5, 9, 2.4, 1.6, 0, 0, TAU); }); pfad(g, '#fff', q => q.ellipse(0, 0, 8.5, 9.5, 0, 0, TAU)); pfad(g, '#7d3fd1', q => { q.arc(0, 1, 8.6, 0.05, Math.PI - 0.05); }); g.strokeStyle = '#2b1145'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -6); g.moveTo(0, 0); g.lineTo(3.6, -2.2); g.stroke(); },
    brett(g) { g.save(); g.scale(0.19, 0.5); brett(g); g.restore(); },
    korn(g) { pfad(g, '#fff3c9', q => { q.arc(-3, 0, 3.6, 0, TAU); q.arc(3, -1, 3.6, 0, TAU); q.arc(0, -3.4, 3.4, 0, TAU); q.arc(0, 2.6, 3.4, 0, TAU); }); pfad(g, '#ffc93d', q => q.arc(0, 0, 1.8, 0, TAU)); },
    brotzeit(g) { pfad(g, '#b8702f', q => q.roundRect(-11, -8, 22, 16, 6)); pfad(g, '#ffe0ab', q => q.roundRect(-8.6, -5.8, 17.2, 11.6, 4)); pfad(g, INK, q => { q.roundRect(-1.4, -4, 2.8, 8, 1); q.roundRect(-4, -1.4, 8, 2.8, 1); }); },
  };
  function bild(id, gr = 60) { const c = document.createElement('canvas'), d = 3; c.width = c.height = gr * d; const g = c.getContext('2d'); g.scale(d, d); g.translate(gr / 2, gr / 2); const z = gr / (id === 'melone' ? 31 : id === 'nudelholz' || id === 'moehre' ? 31 : 25); g.scale(z, z); if (id === 'nudelholz' || id === 'moehre') g.rotate(-0.7); if (id === 'bohne') g.translate(0, -1); (id === 'erbse' ? DING.erbsen : DING[id])(g); return c; }
  function kopf(team, gr = 60) { const c = document.createElement('canvas'), d = 3; c.width = c.height = gr * d; const g = c.getContext('2d'); g.scale(d, d); g.translate(gr / 2, gr * 0.58); g.scale(gr / 46, gr / 46); gemuese(g, team, { zeit: 2 }); return c; }

  // ---- Szene
  const punkte = (() => { const r = Gemuese.zufall(4); return Array.from({ length: 170 }, () => [r() * 2600 - 500, r() * 1500 - 700, 0.8 + r() * 2]); })();
  function hintergrund(g, k, vw, vh, zeit, suppe, karte) {
    g.fillStyle = '#dcebf0'; g.fillRect(0, 0, vw, vh);
    const z = k.z * 0.6, X = x => vw / 2 + (x - W / 2 - (k.x - W / 2) * 0.55) * z, Y = y => vh / 2 + (suppe - k.y) * k.z + (y - suppe) * z;
    g.fillStyle = '#b4cdd9'; for (const [x, y, r] of punkte) { const a = X(x), b = Y(y); if (a > -5 && a < vw + 5 && b > -5 && b < vh + 5) { g.beginPath(); g.arc(a, b, r * z * 1.6, 0, TAU); g.fill(); } }
    g.fillStyle = '#c6dbe4'; g.save(); g.translate(X(300), Y(suppe + 80)); g.rotate(-0.24); g.scale(z, z); g.beginPath(); g.roundRect(-22, -1100, 44, 1150, 20); g.fill(); g.restore(); // Kochlöffel
    g.save(); g.translate(X(1290), Y(suppe + 80)); g.rotate(0.3); g.scale(z, z); g.beginPath(); g.roundRect(-17, -1200, 34, 1250, 14); g.fill(); g.restore();
    const rand = Y(-560); if (rand > -60) { g.fillStyle = '#ffe3b8'; g.fillRect(0, 0, vw, rand); g.fillStyle = LAND[karte].topf; g.fillRect(0, rand - 26 * z, vw, 46 * z); }
    g.fillStyle = '#ffffff70'; for (let i = 0; i < 7; i++) { const t = (zeit * 0.05 + i / 7) % 1, r = (40 + 70 * t) * z; g.globalAlpha = Math.sin(t * Math.PI) * 0.7; g.beginPath(); g.arc(X(i * 270 - 60 + Math.sin(zeit * 0.4 + i) * 40), Y(suppe - t * 700), r, 0, TAU); g.fill(); } g.globalAlpha = 1;
  }
  function suppe(g, k, vw, vh, zeit, y0, vorne, karte) {
    const S = LAND[karte].suppe;
    const Y = vh / 2 + (y0 - k.y) * k.z, z = k.z; if (Y > vh + 20) return; const ph = zeit * (vorne ? 1 : -0.7), off = k.x;
    g.fillStyle = vorne ? S[0] : S[1]; g.beginPath(); g.moveTo(0, vh + 5); for (let x = 0; x <= vw + 12; x += 12) { const wx = (x - vw / 2) / z + off; g.lineTo(x, Y + (vorne ? 5 : -5) * z + Math.sin(wx / 38 + ph) * 3.4 * z + Math.sin(wx / 91 - ph * 0.6) * 3 * z); } g.lineTo(vw + 12, vh + 5); g.fill();
    if (vorne) for (let i = 0; i < 26; i++) { const wx = i * 97 - 460 + Math.sin(zeit * 0.3 + i) * 12, x = vw / 2 + (wx - off) * z, y = Y + (24 + (i * 53 % 90)) * z; if (x < -30 || x > vw + 30) continue; g.fillStyle = i % 4 ? S[2] : S[3]; g.beginPath(); g.ellipse(x, y, (i % 4 ? 9 + i % 5 * 2 : 5) * z, (i % 4 ? 3.6 : 2.4) * z, 0, 0, TAU); g.fill(); }
  }
  window.Bild = { LAND, glas, brett, INK, FARBE, DUNKEL, HELL, erde, gemuese, DING, bild, kopf, hintergrund, suppe, pfad };
})();
