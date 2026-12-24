/* Stutzig: alles Gemalte. Gezeichnet wird in Zellen (die Hecke ist 100 × 110), Bild.maß rechnet auf Bildpunkte um. */
(() => {
  const { FIGUREN, W, H, raster, umriss } = window.Figuren, R = window.Regeln;
  const TINTE = '#14331f';
  const pfad = (ringe) => ringe.map((r) => 'M' + r.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z').join('');
  const wuerfel = R.wuerfler(77);

  /* ---------- Figuren als Umriss und kleines Zeichen ---------- */
  const formen = {};
  const form = (f) => { const k = f.id + (f.sp ? '<' : ''); return (formen[k] = formen[k] || pfad(umriss(raster(f.id, f.sp), 2))); };
  const zeichen = (f, klasse = '') => `<svg class="fig ${klasse}" viewBox="0 0 100 110" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${form(f)}"/></svg>`;

  /* ---------- Gesichter: was der Hecke am Ende aufgesetzt wird ---------- */
  const auge = (c, x, y, r = 4.5, dx = 0.3) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = TINTE; c.beginPath(); c.arc(x + r * dx, y + r * 0.1, r * 0.55, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + r * dx + r * 0.18, y - r * 0.14, r * 0.18, 0, 7); c.fill(); };
  const viel = (c, farbe, ...p) => { c.fillStyle = farbe; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 2; c.strokeStyle = farbe; c.stroke(); c.fill(); };
  const rund = (c, farbe, x, y, rx, ry = rx, w = 0) => { c.fillStyle = farbe; c.beginPath(); c.ellipse(x, y, rx, ry, w, 0, 7); c.fill(); };
  const mund = (c, x, y, b, t = 3, farbe = TINTE) => { c.strokeStyle = farbe; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - b, y); c.quadraticCurveTo(x, y + t * 2, x + b, y); c.stroke(); };
  const strich = (c, farbe, d, ...p) => { c.strokeStyle = farbe; c.lineWidth = d; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const wangen = (c, x1, x2, y, r = 4) => { c.globalAlpha = 0.8; rund(c, '#ff8f8a', x1, y, r, r * 0.75); rund(c, '#ff8f8a', x2, y, r, r * 0.75); c.globalAlpha = 1; };
  const ROT = '#e8392f', GELB = '#ffb81c';
  const GESICHT = {
    huhn: (c) => { rund(c, ROT, 63, 18, 5, 6); rund(c, ROT, 72, 14, 5.5, 7); rund(c, ROT, 81, 19, 4.5, 6); viel(c, GELB, 84, 28, 97, 34, 84, 40); rund(c, ROT, 83, 46, 3.5, 6); auge(c, 75, 31, 5); strich(c, '#fff', 2.4, 34, 66, 40, 74, 48, 70, 54, 77, 62, 70); },
    schwan: (c) => { viel(c, '#ff8a1f', 20, 18, 2, 27, 20, 30); rund(c, TINTE, 20, 21, 3, 4); auge(c, 29, 21, 4.3, -0.3); strich(c, '#fff', 2.4, 50, 74, 60, 82, 74, 78, 84, 68); strich(c, '#fff', 2.4, 54, 84, 64, 90, 76, 87); },
    ente: (c) => { viel(c, '#ff8a1f', 80, 33, 97, 38, 96, 46, 80, 48); strich(c, '#c25a00', 1.4, 82, 41, 95, 42); auge(c, 68, 33, 5.5); strich(c, '#fff', 2.4, 30, 76, 38, 88, 52, 86, 58, 76); },
    katze: (c) => { viel(c, '#ff9db0', 28, 24, 28, 15, 36, 22); viel(c, '#ff9db0', 68, 24, 68, 15, 60, 22); auge(c, 39, 38, 5); auge(c, 57, 38, 5, -0.3); viel(c, '#ff9db0', 45, 45, 51, 45, 48, 48); mund(c, 44.5, 49, 3.5, 2); mund(c, 51.5, 49, 3.5, 2); for (const s of [-1, 1]) for (const y of [44, 48, 52]) strich(c, '#fff', 1.1, 48 + s * 14, 46 + (y - 48) * 0.4, 48 + s * 32, y); },
    hase: (c) => { strich(c, '#ffb3c1', 6, 40, 34, 34, 16); strich(c, '#ffb3c1', 6, 60, 34, 68, 19); auge(c, 42, 48, 4.8); auge(c, 58, 48, 4.8, -0.3); rund(c, '#ff8fa3', 50, 54, 3, 2.2); c.fillStyle = '#fff'; c.fillRect(46.6, 58, 3, 6); c.fillRect(50.4, 58, 3, 6); wangen(c, 35, 65, 57); rund(c, '#fff', 82, 92, 6.5); },
    elefant: (c) => { c.globalAlpha = 0.25; rund(c, TINTE, 46, 52, 13, 17, 0.2); c.globalAlpha = 1; auge(c, 24, 43, 4.6, -0.3); viel(c, '#fff', 21, 66, 26, 64, 20, 78); for (const x of [40, 46.5, 53, 74, 80.5, 87]) rund(c, '#fff', x, 107, 2.6, 2); strich(c, TINTE, 2, 93, 60, 98, 70); },
    schnecke: (c) => { c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); for (let t = 0; t < 15; t += 0.2) c.lineTo(61 + Math.cos(t) * (2 + t * 1.55), 62 + Math.sin(t) * (2 + t * 1.55)); c.stroke(); auge(c, 6, 41, 5, -0.2); auge(c, 23, 41, 5, -0.2); mund(c, 14, 72, 4, 2.4); },
    wal: (c) => { auge(c, 22, 72, 4.6, -0.3); mund(c, 20, 84, 9, 3); c.globalAlpha = 0.6; for (const y of [90, 95, 100]) strich(c, '#fff', 1.6, 32, y, 62, y); c.globalAlpha = 1; for (const [x, y] of [[14, 14], [24, 10], [34, 16], [44, 10], [54, 14]]) rund(c, '#59b9ea', x, y, 2.6, 3.6); },
    eule: (c) => { rund(c, '#fff3c9', 38, 44, 11.5); rund(c, '#fff3c9', 62, 44, 11.5); auge(c, 39, 44, 7.5, 0.1); auge(c, 61, 44, 7.5, -0.1); viel(c, GELB, 46, 51, 54, 51, 50, 60); for (let y = 0; y < 3; y++) for (let x = -1; x <= 1; x++) mund(c, 50 + x * 11 + (y % 2) * 5 - 2, 70 + y * 9, 4, 2.4, '#fff'); },
    kaktus: (c) => { auge(c, 43, 34, 5); auge(c, 57, 34, 5, -0.3); mund(c, 50, 44, 5, 2.6); for (let i = 0; i < 5; i++) rund(c, '#ff5fa2', 50 + Math.cos(i * 1.257) * 5, 9 + Math.sin(i * 1.257) * 5, 3.8); rund(c, GELB, 50, 9, 3.4); for (const [x, y] of [[40, 58], [60, 62], [50, 74], [42, 90], [58, 94], [19, 56], [19, 72], [82, 44], [82, 58]]) { strich(c, '#fff', 1.2, x - 2.4, y - 2, x, y, x + 2.4, y - 2); } },
    pilz: (c) => { for (const [x, y, r] of [[28, 40, 7], [50, 26, 8], [73, 42, 7.5], [48, 47, 5], [16, 54, 4], [86, 54, 3.4]]) rund(c, '#fff', x, y, r, r * 0.85); auge(c, 43, 72, 4.6); auge(c, 57, 72, 4.6, -0.3); mund(c, 50, 80, 4.5, 2.6); wangen(c, 37, 63, 80, 3.4); },
    kanne: (c) => { auge(c, 52, 72, 5.4, -0.3); auge(c, 68, 72, 5.4, -0.3); mund(c, 60, 82, 5, 3); for (const [x, y] of [[4, 58], [0, 66], [8, 68], [3, 78]]) rund(c, '#59b9ea', x, y, 2.2, 3.4); strich(c, '#fff', 2.4, 37, 96, 83, 96); },
    teekanne: (c) => { auge(c, 40, 70, 5.4, -0.2); auge(c, 57, 70, 5.4, -0.2); mund(c, 48, 81, 5, 3); wangen(c, 31, 66, 79); strich(c, '#fff', 2.2, 33, 51, 63, 51); c.globalAlpha = 0.75; c.lineWidth = 2.6; c.strokeStyle = '#fff'; for (const x of [5, 12]) { c.beginPath(); c.moveTo(x, 42); c.bezierCurveTo(x - 7, 34, x + 7, 30, x, 21); c.stroke(); } c.globalAlpha = 1; },
    herz: (c) => { auge(c, 37, 46, 6); auge(c, 63, 46, 6, -0.3); mund(c, 50, 58, 7, 4); wangen(c, 26, 74, 57, 5.5); c.globalAlpha = 0.8; strich(c, '#fff', 3.4, 14, 38, 17, 30, 23, 25); c.globalAlpha = 1; },
    zwerg: (c) => { viel(c, ROT, 62, 6, 29, 49, 73, 49); auge(c, 42, 55, 4.4); auge(c, 58, 55, 4.4, -0.3); viel(c, '#fff', 30, 62, 41, 66, 50, 63, 59, 66, 70, 62, 62, 82, 50, 94, 38, 82); rund(c, '#ffb09a', 50, 61, 5, 4.4); mund(c, 50, 71, 4, 2); },
    krug: (c) => { for (const [x, y, rx, ry] of [[24, 34, 12, 11], [42, 26, 15, 14], [60, 33, 13, 11], [42, 38, 24, 7]]) rund(c, '#fff', x, y, rx, ry); auge(c, 34, 62, 6); auge(c, 52, 62, 6, -0.3); mund(c, 43, 74, 6, 4); wangen(c, 24, 62, 73); },
    dino: (c) => { auge(c, 82, 23, 4.2); mund(c, 89, 30, 4, 1.8); for (const [x, y] of [[69, 40], [62, 52], [50, 56], [38, 55], [26, 60], [17, 70]]) viel(c, GELB, x - 4, y + 2, x + 4, y + 1, x - 1, y - 7); for (const [x, y, r] of [[36, 72, 4], [50, 70, 5], [44, 82, 3], [66, 68, 3.4]]) { c.globalAlpha = 0.5; rund(c, '#fff', x, y, r); c.globalAlpha = 1; } },
    krone: (c) => { rund(c, ROT, 12, 30, 5); rund(c, '#3f7bff', 50, 20, 6); rund(c, ROT, 88, 30, 5); strich(c, GELB, 5, 18, 98, 82, 98); auge(c, 39, 72, 6); auge(c, 61, 72, 6, -0.3); mund(c, 50, 84, 6, 3.4); for (const x of [26, 38, 50, 62, 74]) rund(c, '#fff', x, 98, 1.9); },
  };

  /* ---------- Hecke ---------- */
  /* Ein Vorrat an Blättern, einmal gestreut */
  const BLAETTER = Array.from({ length: 5200 }, () => ({ x: wuerfel() * 106 - 3, y: wuerfel() * 116 - 3, w: wuerfel() * 6.3, r: 1.1 + wuerfel() * 1.1, t: wuerfel() }));
  const TON = ['#1d6a3b', '#27804a', '#2f9152', '#3da45c', '#58b867', '#7fcb6d'];
  function blatt(c, x, y, w, r) { c.beginPath(); c.ellipse(x, y, r, r * 0.55, w, 0, 7); c.fill(); }
  const leinwand = (b, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b)); c.height = Math.max(1, Math.round(h)); return c; };
  let stoff = null, stoffMass = 0;
  /* Laubtextur in der Größe der Hecke, Licht von links oben */
  function laubstoff(m) {
    if (stoff && stoffMass === m) return stoff;
    stoffMass = m; stoff = leinwand(106 * m, 116 * m); const c = stoff.getContext('2d'); c.scale(m, m); c.translate(3, 3);
    c.fillStyle = '#23744a'; c.fillRect(-3, -3, 106, 116);
    for (const b of BLAETTER) { const buckel = Math.sin(b.x / 7.5) * Math.cos(b.y / 8.5) * 0.9, licht = 2.4 + buckel + (50 - b.x) / 60 + (55 - b.y) / 60 + (b.t - 0.5) * 2.2; c.fillStyle = TON[Math.max(0, Math.min(5, Math.round(licht)))]; blatt(c, b.x, b.y, b.w, b.r); }
    return stoff;
  }
  /** Malt die Hecke auf ein eigenes Blatt mit Rand (6 Zellen rundum). m: Bildpunkte je Zelle */
  function hecke(S, m, holz) {
    const RAND = 6, k = leinwand((W + RAND * 2) * m, (H + RAND * 2) * m), c = k.getContext('2d'); c.scale(m, m); c.translate(RAND, RAND);
    const p = new Path2D(pfad(umriss(S.h, 1)));
    /* Tiefe: die Seitenwand nach rechts unten */
    c.save(); c.fillStyle = '#0f4a2b'; for (let i = 5; i >= 0; i--) { c.save(); c.translate(i * 0.62, i * 0.42); if (i === 2) c.fillStyle = '#155a35'; c.fill(p, 'evenodd'); c.restore(); } c.restore();
    c.save(); c.clip(p, 'evenodd'); c.drawImage(laubstoff(m), -3, -3, 106, 116);
    if (holz) { /* altes Holz: dunkler, mit Ästen, da kommt keine Schere durch */
      c.save(); c.clip(new Path2D(pfad(umriss(holz, 2))), 'evenodd'); c.fillStyle = 'rgba(16, 50, 28, .4)'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a5a34'; c.lineCap = 'round';
      const w = R.wuerfler(5), ast = (x, y, a, l, d) => { if (d < 0.8) return; const zx = x + Math.cos(a) * l, zy = y + Math.sin(a) * l; c.lineWidth = d; c.beginPath(); c.moveTo(x, y); c.lineTo(zx, zy); c.stroke(); ast(zx, zy, a - 0.35 - w() * 0.35, l * 0.8, d * 0.68); ast(zx, zy, a + 0.35 + w() * 0.35, l * 0.8, d * 0.68); };
      c.globalAlpha = 0.85; ast(50, 112, -1.57, 32, 4.4); c.restore();
    }
    /* Kanten: hell oben links, dunkel unten rechts */
    c.lineJoin = 'round'; c.save(); c.translate(0.9, 0.9); c.strokeStyle = 'rgba(190, 240, 130, .55)'; c.lineWidth = 1.6; c.stroke(p); c.restore();
    c.save(); c.translate(-0.9, -0.9); c.strokeStyle = 'rgba(8, 46, 26, .38)'; c.lineWidth = 2; c.stroke(p); c.restore(); c.restore();
    /* frische Triebe */
    const w = R.wuerfler(9); for (let i = 0; i < S.jung.length; i++) { const z = w(); if (S.jung[i] === 2 && S.h[i] && z < 0.42) { c.fillStyle = z < 0.2 ? '#b9e86a' : '#93d95c'; blatt(c, (i % W) + 0.5 + (z - 0.2) * 3, ((i / W) | 0) + 0.5 - z * 2, z * 14, 1.7); } }
    return { k, rand: RAND, p };
  }
  /** Zellenliste als Fläche, für die Vorschau */
  function flaeche(l) { const p = new Path2D(), a = Uint8Array.from({ length: W * H }, () => 0); for (const i of l) a[i] = 1; p.addPath(new Path2D(pfad(umriss(a, 1)))); return p; }
  /** Zerlegt gefallene Zellen in Stücke, jedes mit seinem Bild */
  function stuecke(liste, bild, m) {
    const da = new Uint8Array(W * H), aus = []; for (const i of liste) da[i] = 1;
    for (const s of liste) {
      if (!da[s]) continue; const st = [s], teil = new Uint8Array(W * H); let n = 0, sx = 0, sy = 0, x0 = 999, x1 = 0, y0 = 999, y1 = 0; da[s] = 0;
      while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; teil[i] = 1; n++; sx += x; sy += y; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const q of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (q >= 0 && q < W * H && da[q]) { da[q] = 0; st.push(q); } }
      if (n < 6) continue; const k = leinwand((x1 - x0 + 7) * m, (y1 - y0 + 7) * m), c = k.getContext('2d'); c.scale(m, m); c.translate(3 - x0, 3 - y0); c.clip(new Path2D(pfad(umriss(teil, 1)))); c.drawImage(bild.k, -bild.rand, -bild.rand, W + bild.rand * 2, H + bild.rand * 2);
      aus.push({ k, n, x: sx / n, y: sy / n, ax: sx / n - x0 + 3, ay: sy / n - y0 + 3, b: x1 - x0 + 7, h: y1 - y0 + 7 });
    }
    return aus.sort((a, b) => b.n - a.n).slice(0, 14);
  }

  /* ---------- Garten dahinter ---------- */
  /** Schlossgarten in Abendfarben. ox, oy: Ecke der Hecke, f: Punkte je Zelle */
  function garten(c, b, h, ox, oy, f) {
    const boden = oy + 121 * f, mitte = ox + 50 * f, B = (farbe, x, y, w, hh) => { c.fillStyle = farbe; c.fillRect(x, y, w, hh); };
    B('#ffcf9c', 0, 0, b, h); c.fillStyle = '#ffdcb3'; c.beginPath(); c.arc(mitte, boden - 40 * f, 62 * f, 0, 7); c.fill();
    /* Schloss */
    const s = f * 1.02, by = boden - 13 * f; c.fillStyle = '#f2b27e';
    const haus = (x, w, hh) => c.fillRect(mitte + x * s, by - hh * s, w * s, hh * s);
    haus(-90, 180, 30); haus(-16, 32, 40); haus(-90, 16, 38); haus(74, 16, 38);
    for (const [x, w, y, d] of [[-19, 38, 40, 12], [-92, 20, 38, 9], [72, 20, 38, 9]]) { c.beginPath(); c.moveTo(mitte + x * s, by - y * s); c.lineTo(mitte + (x + w / 2) * s, by - (y + d) * s); c.lineTo(mitte + (x + w) * s, by - y * s); c.fill(); }
    c.fillStyle = '#ffdcb3'; for (let x = -84; x < 84; x += 9.5) for (const y of [24, 12]) c.fillRect(mitte + x * s, by - y * s, 4 * s, 7 * s);
    /* gestutzte Kegel und niedrige Hecke */
    for (const x of [-78, -60, 60, 78]) { c.fillStyle = '#7fae6d'; c.beginPath(); c.moveTo(mitte + (x - 6) * f, boden - 8 * f); c.lineTo(mitte + x * f, boden - 30 * f); c.lineTo(mitte + (x + 6) * f, boden - 8 * f); c.fill(); }
    B('#6fa365', 0, boden - 11 * f, b, 7 * f); B('#8abb73', 0, boden - 11 * f, b, 1.6 * f);
    B('#f4e2c4', 0, boden - 4.5 * f, b, h); c.fillStyle = '#e4cba3'; const w = R.wuerfler(3); for (let i = 0; i < 90; i++) { const y = boden - 3 * f + w() * (h - boden + 3 * f); c.fillRect(w() * b, y, 3, 1.6); }
    /* Kübel */
    c.save(); c.translate(ox, oy); c.scale(f, f); c.fillStyle = 'rgba(120, 70, 30, .22)'; c.beginPath(); c.ellipse(53, 125, 26, 3.6, 0, 0, 7); c.fill();
    c.fillStyle = '#8a5a34'; c.fillRect(47.6, 107, 5, 8); c.fillStyle = '#c4532d'; c.beginPath(); c.moveTo(32, 115); c.lineTo(68, 115); c.lineTo(63, 125.5); c.lineTo(37, 125.5); c.fill(); c.fillStyle = '#a63f1f'; c.beginPath(); c.moveTo(58, 115); c.lineTo(68, 115); c.lineTo(63, 125.5); c.lineTo(56, 125.5); c.fill(); c.fillStyle = '#e06a3e'; c.beginPath(); c.roundRect(29.5, 111.5, 41, 5, 1.4); c.fill(); c.restore();
  }

  /* ---------- Werkzeuge an der Spitze ---------- */
  /** Schere: Spitze bei 0, 0, Griffe unten, wo der Finger ist. auf: 0 zu, 1 offen. l: Länge bis zum Finger */
  function schere(c, l, auf) {
    c.save(); c.lineCap = 'round'; const g = l * 0.44;
    for (const s of [-1, 1]) { c.save(); c.translate(0, g); c.rotate(s * (0.05 + auf * 0.3)); c.fillStyle = s < 0 ? '#dfe7ec' : '#b9c6cf'; c.strokeStyle = TINTE; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-1.6, 1); c.lineTo(0, -g); c.lineTo(2.4 * s + 0.2, -g * 0.35); c.lineTo(1.6, 1); c.closePath(); c.fill(); c.stroke(); c.restore();
      c.save(); c.translate(0, g); c.rotate(s * (0.12 + auf * 0.3)); c.strokeStyle = TINTE; c.lineWidth = 4.4; c.beginPath(); c.moveTo(0, 1); c.lineTo(s * 1.6, l - g); c.stroke(); c.strokeStyle = '#ff7a2f'; c.lineWidth = 3; c.stroke(); c.restore(); }
    rund(c, TINTE, 0, g, 1.5); c.restore();
  }
  function saege(c) { c.save(); c.fillStyle = '#cfd8de'; c.strokeStyle = TINTE; c.lineWidth = 0.8; c.beginPath(); c.roundRect(-3, -24, 6, 26, 3); c.fill(); c.stroke(); c.strokeStyle = TINTE; c.setLineDash([1.6, 1.6]); c.lineWidth = 1.6; c.beginPath(); c.roundRect(-3, -24, 6, 26, 3); c.stroke(); c.setLineDash([]); c.fillStyle = '#ff7a2f'; c.beginPath(); c.roundRect(-7, 1, 14, 14, 3); c.fill(); c.stroke(); c.restore(); }
  /** Ziegenkopf, Maul bei 0, 0, schaut nach links. kau: 0 bis 1 */
  function ziege(c, kau) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#f6efe2'; c.beginPath(); c.moveTo(14, 4); c.lineTo(58, 14); c.lineTo(58, 40); c.lineTo(22, 16); c.fill();
    strich(c, '#b99a6a', 4, 19, -9, 25, -21, 34, -25); strich(c, '#d8bd8c', 4, 15, -9, 20, -22, 29, -28);
    c.fillStyle = '#e2d6c1'; c.beginPath(); c.ellipse(27, -3, 8, 3.4, 0.5, 0, 7); c.fill();
    c.fillStyle = '#e8ddca'; c.beginPath(); c.ellipse(6, 5 + kau * 2.4, 7.5, 3.6, 0.1, 0, 7); c.fill(); viel(c, '#e8ddca', 7, 7 + kau * 2, 13, 7 + kau * 2, 9, 18 + kau * 2);
    c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-2, 0); c.quadraticCurveTo(-3, -5, 6, -7); c.quadraticCurveTo(14, -15, 22, -9); c.quadraticCurveTo(26, 2, 19, 7); c.quadraticCurveTo(8, 8, 0, 5); c.closePath(); c.fill();
    rund(c, '#ff9db0', 0, -0.5, 1.6, 1.2); auge(c, 14, -5, 3.8, -0.3); c.restore();
  }
  function nest(c, wackel = 0) {
    c.save(); c.rotate(wackel * 0.12);
    rund(c, '#5a3a20', 0, 5, 9, 4); rund(c, '#ff5f4c', 0, -1, 6.4, 6); rund(c, '#ffd9b8', 0, 1.6, 4.4, 3.8); viel(c, GELB, -1.6, -2, 1.6, -2, 0, 1.4); auge(c, -2.8, -3.6, 1.9); auge(c, 2.8, -3.6, 1.9, -0.3); strich(c, '#ff5f4c', 1.6, 0, -6, 1.6, -9.4);
    c.fillStyle = '#8a5a34'; c.beginPath(); c.ellipse(0, 6, 9.6, 4.6, 0, 0, 3.15); c.fill(); for (let i = -4; i <= 4; i++) strich(c, i % 2 ? '#b98a56' : '#6b4526', 1, i * 2.2 - 1.4, 6, i * 2 + 1.6, 9.2 - Math.abs(i) * 0.5); c.restore();
  }

  /* ---------- Zeichen der Spieler und Knöpfe ---------- */
  const MARKEN = ['<circle cx="12" cy="12" r="8.5"/>', '<rect x="4.2" y="4.2" width="15.6" height="15.6" rx="2"/>', '<path d="M12 2.2 21.8 12 12 21.8 2.2 12z"/>', '<path d="M7 3.4h10l5 8.6-5 8.6H7L2 12z"/>', '<path d="M12 21C4 15 2.4 11.500 2.400 8.600 2.400 3 9.600 2.200 12 7c2.400-4.800 9.600-4 9.600 1.600 0 2.900-1.600 6.400-9.600 12.400z"/>', '<path d="M12 1.800l2.900 4.200 5.100-.6-.6 5.100 4 2.900-4.200 2.900.6 5.100-5.100-.6L12 23l-2.700-2.200-5.100.6.6-5.100L.6 13.400l4-2.900L4 5.400l5.100.6z"/>'];
  const marke = (i, klasse = '') => `<svg class="marke ${klasse}" viewBox="0 0 24 24" style="--m:${Bande.colors[i]}" aria-hidden="true">${MARKEN[i]}</svg>`;
  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    zurueck: I('<path d="M15 5l-7 7 7 7"/>'),
    schere: I('<path d="M8.500 15.500L19 3M15.500 15.500L5 3"/><circle cx="6.500" cy="18" r="3"/><circle cx="17.500" cy="18" r="3"/>'),
    giessen: I('<path d="M8 10h9v10H8zM8 17L3 9M1.500 10L4.500 7.500M10 10V8a3.500 3.500 0 017 0"/>'),
    schablone: I('<circle cx="12" cy="12" r="9" stroke-dasharray="3 3.300"/><path d="M8 15c0-5 2-7 4-7s4 2 4 7z" fill="currentColor"/>'),
    saege: I('<path d="M2 14h12l1.500 1.500-1.500 1.500H2l-.5-1.500zM3.500 14v-1.800M7 14v-1.800M10.500 14v-1.800"/><path d="M14 9h8v10h-8z" fill="currentColor"/>'),
    ziege: I('<path d="M5 13c-2 0-3 1-3 2.500S4 18 6 18h4l1 4 2-5c4-1 6-3 6-6s-2-5-5-5c-4 0-5 5-9 7zM15 6c0-2 1-4 4-4M18 9l4-1"/><circle cx="13.500" cy="11" r=".6" fill="currentColor"/>'),
    nest: I('<path d="M3 14h18c0 4-4 6.500-9 6.500S3 18 3 14z" fill="currentColor"/><path d="M7.500 13.500a4.500 4.500 0 119 0M12 9V9.100M12 5.500l1-2.500"/>'),
    stern: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300L12 18.100l-6.500 3.500 1.300-7.300L1.500 9.200l7.300-1z"/></svg>',
    fahne: I('<path d="M6 22V3" /><path d="M6 3.500h13l-3.500 4.300L19 12H6z" fill="currentColor"/>'),
  };

  /** Der Titel, aus der Hecke geschnitten */
  function titel(k, text) {
    const b = k.clientWidth, d = Math.min(3, devicePixelRatio || 1); if (!b) return; const c = k.getContext('2d'); let g = 60; c.font = `${g}px Chango`; g = Math.min(118, (60 * (b - 14)) / c.measureText(text).width); const h = Math.round(g * 1.12);
    k.width = b * d; k.height = h * d; k.style.height = h + 'px'; c.scale(d, d); c.font = `${g}px Chango`; c.textBaseline = 'alphabetic'; const y = g * 0.86, x = 3;
    c.lineJoin = 'round'; for (let i = 6; i >= 1; i--) { c.fillStyle = c.strokeStyle = i > 3 ? '#0f4a2b' : '#155a35'; c.lineWidth = 3; c.strokeText(text, x + i, y + i * 0.7); c.fillText(text, x + i, y + i * 0.7); }
    const t = leinwand(k.width, k.height), q = t.getContext('2d'); q.scale(d, d); q.font = c.font; q.lineJoin = 'round'; q.lineWidth = 3; q.strokeText(text, x, y); q.fillText(text, x, y); q.globalCompositeOperation = 'source-in';
    const w = R.wuerfler(4); q.fillStyle = '#23744a'; q.globalCompositeOperation = 'source-atop'; q.fillRect(0, 0, b, h); for (let i = 0; i < b * h * 0.09; i++) { const lx = w() * b, ly = w() * h; q.fillStyle = TON[Math.max(0, Math.min(5, Math.round(3.6 - (ly / h) * 2.4 + (w() - 0.5) * 2.6)))]; blatt(q, lx, ly, w() * 6.3, 2.2 + w() * 2.2); }
    c.drawImage(t, 0, 0, b, h); const v = R.wuerfler(8); /* ein paar Triebe stehen noch heraus */
    for (let i = 0; i < 26; i++) { const lx = v() * (b - 20) + 6, ly = v() * h * 0.8 + 6, a = c.getImageData(lx * d, ly * d, 1, 1).data[3], o = c.getImageData(lx * d, Math.max(0, ly - 5) * d, 1, 1).data[3]; if (a && !o) { c.fillStyle = '#93d95c'; blatt(c, lx, ly - 3, -1.2 + v(), 4); blatt(c, lx + 3, ly - 2, -0.5, 3.4); } }
  }

  window.Bild = { TINTE, form, zeichen, GESICHT, hecke, flaeche, stuecke, garten, schere, saege, ziege, nest, marke, ICON, titel, leinwand };
})();
