/* Alles Gezeichnete: Salonwand, Kundschaft, Haare, Werkzeug. Gerechnet wird in Kopfkoordinaten (siehe haar.js). */
(() => {
  const H = Haar, TINTE = '#2b1145', PI2 = Math.PI * 2;
  const misch = (a, b, t) => { const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const hell = (c, t) => misch(c, '#ffffff', t), dunkel = (c, t) => misch(c, '#1a0a26', t);

  /* Wie sich der Kopf bewegt: { x, y, r } zur Zeit t (Sekunden) */
  function regung(art, t) {
    const weich = (x) => x * x * (3 - 2 * x), o = { x: 0, y: 0, r: 0, laut: '' };
    if (art === 'nickt') { const u = t % 3.4; if (u < 2.1) { const q = weich(u / 2.1); o.y = 17 * q; o.r = 0.17 * q; if (u > 0.8) o.laut = 'chrrr'; } else if (u < 2.3) { const q = 1 - (u - 2.1) / 0.2; o.y = 17 * q; o.r = 0.17 * q; } }
    if (art === 'brummt') { o.y = 5 * Math.sin(t * 5.2); o.x = 4 * Math.sin(t * 2.6); }
    if (art === 'zappelt') { o.x = 13 * Math.sin(t * 2) + 5 * Math.sin(t * 3.7); o.y = 3 * Math.sin(t * 5); o.r = 0.05 * Math.sin(t * 2.6); }
    if (art === 'schluckauf') { const u = (t + 0.5 * Math.sin(Math.floor(t / 1.7) * 2.3)) % 1.7; if (u > 1.35) { o.y = -22 * Math.sin((u - 1.35) / 0.35 * Math.PI); o.laut = 'hicks!'; } }
    if (art === 'niest') { const u = t % 4; if (u > 1.7 && u < 2.8) { const q = weich((u - 1.7) / 1.1); o.y = -9 * q; o.r = -0.1 * q; o.laut = 'ha … ha …'; } else if (u >= 2.8 && u < 3.3) { const q = Math.sin((u - 2.8) / 0.5 * Math.PI); o.y = -9 * (1 - (u - 2.8) / 0.5) + 30 * q; o.r = 0.12 * q; o.laut = 'hatschi!'; } }
    return o;
  }

  const bogen = (c, x, y, rx, ry, von = 0, bis = PI2) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, von, bis); };
  const fuell = (c, f) => { c.fillStyle = f; c.fill(); };
  const strich = (c, f, w) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const vieleck = (c, pts, zu = true) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (zu) c.closePath(); };
  const sternchen = (c, x, y, r, dreh = 0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = dreh - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };

  function wand(c, w, h, s, cx, cy) {
    c.fillStyle = '#cfe0a6'; c.fillRect(0, 0, w, h);
    const f = 46 * s, x0 = cx % f - f, y0 = cy % f - f; c.strokeStyle = '#bdd191'; c.lineWidth = 2; c.beginPath();
    for (let x = x0; x < w + f; x += f) { c.moveTo(x, 0); c.lineTo(x, h); } for (let y = y0; y < h + f; y += f) { c.moveTo(0, y); c.lineTo(w, y); } c.stroke();
    /* Sessel */
    c.save(); c.translate(cx, cy); c.scale(s, s);
    c.beginPath(); c.roundRect(-104, 62, 208, 260, 46); fuell(c, '#8f2436'); c.beginPath(); c.roundRect(-92, 74, 184, 240, 38); fuell(c, '#b3364a');
    c.beginPath(); c.roundRect(-178, 196, 58, 110, 26); fuell(c, '#8f2436'); c.beginPath(); c.roundRect(120, 196, 58, 110, 26); fuell(c, '#8f2436'); c.restore();
  }

  function umhang(c, farbe) {
    c.beginPath(); c.moveTo(-26, 70); c.bezierCurveTo(-70, 90, -122, 96, -132, 150); c.bezierCurveTo(-140, 200, -150, 260, -156, 330); c.lineTo(156, 330); c.bezierCurveTo(150, 260, 140, 200, 132, 150); c.bezierCurveTo(122, 96, 70, 90, 26, 70); c.closePath(); fuell(c, farbe);
    c.strokeStyle = dunkel(farbe, 0.2); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (const x of [-78, -38, 38, 78]) { c.moveTo(x * 0.8, 128); c.quadraticCurveTo(x, 200, x * 1.15, 330); } c.stroke();
    c.beginPath(); c.roundRect(-34, 64, 68, 17, 8); fuell(c, hell(farbe, 0.55));
  }

  /* Eine Strähne als Band. e = gezeichnete Länge, w = Nässe 0..1 */
  function band(c, pts, von, e, breit, k, w, ph, farbe, glanz) {
    const S = H.SCHRITT, n = Math.max(2, Math.ceil((e - von) / S) + 1), li = [], re = [], mi = [], amp = (0.35 + Math.min(1, k * 7) * 1.4 + k * 11) * (1 - w) + k * 5 * w, lam = (30 - 34 * k) * (1 - w) + 34 * w;
    for (let i = 0; i < n; i++) {
      const d = Math.min(e, von + i * S), j = Math.min(pts.length - 2, Math.floor(d / S)), f = d / S - j, a = pts[j], b = pts[j + 1]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const q = Math.min(1, d / 26), o = Math.sin(d / lam * PI2 + ph) * amp * q, x = a[0] + (b[0] - a[0]) * f - dy * o, y = a[1] + (b[1] - a[1]) * f + dx * o, rest = Math.min(1, (e - d) / 16), br = breit / 2 * (0.35 + 0.65 * Math.sqrt(rest)) * (1 - 0.18 * w);
      li.push([x - dy * br, y + dx * br]); re.push([x + dy * br, y - dx * br]); mi.push([x - dy * br * 0.3, y + dx * br * 0.3]);
    }
    vieleck(c, li.concat(re.reverse())); fuell(c, farbe); strich(c, dunkel(farbe, 0.28), 0.9);
    if (glanz && n > 5) { vieleck(c, mi.slice(1, Math.ceil(n * 0.8)), false); strich(c, glanz, 1.5); }
  }

  function straehne(c, kopf, s, o) {
    const w = s.wl === undefined ? kopf.w : s.wl, e = H.sichtbar(s, w); if (s.s < 3) return;
    const g = o.farbe && o.farbe(s), basis = g || kopf.kunde.farbe, f = s.ton < 0.33 ? dunkel(basis, 0.16) : s.ton < 0.66 ? basis : hell(basis, 0.14), nass = dunkel(f, 0.16 * w);
    band(c, s.pts, 0, e, s.b, s.k, w, s.ph, nass, w > 0.5 ? hell(nass, 0.42) : hell(nass, 0.2));
  }

  function gesicht(c, ku, o) {
    const z = ku.zug, h = ku.haut, st = o.stimmung || 'ruhig', bl = o.blick || [0, 0], sch = dunkel(h, 0.18);
    /* Ohren */
    if (!z.loewe && !z.pudel) for (const m of [-1, 1]) { if (z.hexe || z.zipfel || z.hoerner) { vieleck(c, [[m * 44, -8], [m * 76, -16], [m * 48, 18]]); fuell(c, h); strich(c, h, 5); } else { bogen(c, m * 51, 4, 10, 14); fuell(c, h); bogen(c, m * 53, 4, 5, 8); fuell(c, sch); } }
    if (z.ohrringe) for (const m of [-1, 1]) { bogen(c, m * 55, 25, 5, 5); fuell(c, '#ffc400'); }
    if (z.muschel) { bogen(c, 55, 20, 6, 6); fuell(c, '#ffb3a0'); }
    bogen(c, 0, 0, H.RX, H.RY); fuell(c, h);
    if (z.loewe) { bogen(c, 0, 24, 30, 22); fuell(c, hell(h, 0.6)); }
    if (z.pudel) { bogen(c, 0, 26, 24, 20); fuell(c, '#ffffff'); }
    if (z.yeti) { bogen(c, 0, 12, 38, 40); fuell(c, hell(h, 0.35)); }
    if (z.stern) { sternchen(c, 20, -8, 24); fuell(c, '#f23d7a'); }
    bogen(c, -29, 20, 9, 7); fuell(c, misch(h, '#ff5a5a', 0.28)); bogen(c, 29, 20, 9, 7); c.fill();
    if (z.sommer) { c.fillStyle = dunkel(h, 0.35); for (const [x, y] of [[-32, 15], [-26, 19], [-31, 23], [32, 15], [26, 19], [31, 23]]) { bogen(c, x, y, 1.6, 1.6); c.fill(); } }
    /* Augen */
    const zu = o.blinzelt || (ku.unruhe === 'nickt' && st === 'ruhig'), gr = st === 'schreck' ? 13 : 10;
    for (const m of [-1, 1]) {
      const x = m * 20, y = -6;
      if (zu) { c.beginPath(); c.moveTo(x - 9, y); c.quadraticCurveTo(x, y + 7, x + 9, y); strich(c, TINTE, 3.6); }
      else if (st === 'froh') { c.beginPath(); c.moveTo(x - 9, y + 4); c.quadraticCurveTo(x, y - 10, x + 9, y + 4); strich(c, TINTE, 4); }
      else { bogen(c, x, y, gr, gr + 1); fuell(c, '#fff'); bogen(c, x + bl[0] * 4.5, y + bl[1] * 4.5, st === 'schreck' ? 3.6 : 5.2, st === 'schreck' ? 3.6 : 5.6); fuell(c, TINTE); }
      const bh = st === 'schreck' ? -26 : st === 'sorge' ? -21 : -20, nei = st === 'sauer' ? 5 : st === 'sorge' || st === 'schreck' ? -4 : 0;
      c.beginPath(); c.moveTo(x - m * 10, y + bh + 6 + nei); c.quadraticCurveTo(x, y + bh, x + m * 10, y + bh + 6 - nei); strich(c, z.augenbrauen ? dunkel(ku.farbe, 0.3) : TINTE, z.augenbrauen ? 7 : 3.2);
    }
    if (z.brille) { for (const m of [-1, 1]) { bogen(c, m * 20, -5, 16, 14); strich(c, '#b3364a', 3.4); } c.beginPath(); c.moveTo(-5, -7); c.quadraticCurveTo(0, -11, 5, -7); strich(c, '#b3364a', 3.4); }
    if (z.sonnenbrille && st !== 'schreck') { for (const m of [-1, 1]) { c.beginPath(); c.roundRect(m * 21 - 17, -18, 34, 25, [6, 6, 13, 13]); fuell(c, '#1d1626'); c.beginPath(); c.moveTo(m * 21 - 9, -12); c.lineTo(m * 21 - 2, -3); strich(c, '#8d7fb0', 3); } c.beginPath(); c.moveTo(-6, -13); c.lineTo(6, -13); strich(c, '#1d1626', 4); }
    /* Nase */
    if (z.loewe || z.pudel) { vieleck(c, [[-9, 10], [9, 10], [0, 19]]); fuell(c, TINTE); strich(c, TINTE, 4); }
    else if (z.hexe) { c.beginPath(); c.moveTo(-5, 2); c.quadraticCurveTo(6, 26, 22, 22); c.quadraticCurveTo(14, 12, 5, 2); fuell(c, dunkel(h, 0.14)); bogen(c, 13, 17, 2.6, 2.6); fuell(c, '#5d7a3e'); }
    else if (z.knollnase) { bogen(c, 0, 12, 12, 10); fuell(c, misch(h, '#f0504a', 0.4)); bogen(c, -4, 8, 3, 2.4); fuell(c, hell(h, 0.5)); }
    else { c.beginPath(); c.moveTo(-6, 12); c.quadraticCurveTo(0, 18, 6, 12); strich(c, dunkel(h, 0.42), 3.4); }
    if (z.piercing) { bogen(c, 0, 18, 4, 4); strich(c, '#e9edf2', 2.4); }
    if (z.narbe) { c.beginPath(); c.moveTo(30, -26); c.lineTo(38, 4); strich(c, misch(h, '#a02040', 0.45), 3); }
    if (o.pflaster) for (const p of o.pflaster) { c.save(); c.translate(p[1], p[2]); c.rotate(0.6); c.beginPath(); c.roundRect(-13, -5, 26, 10, 5); fuell(c, '#f7d9b6'); c.beginPath(); c.rect(-4, -5, 8, 10); fuell(c, '#e0ab7c'); c.restore(); }
  }
  /* Mund und Schnauzer liegen über dem Bart */
  function mund(c, ku, o) {
    const z = ku.zug, st = o.stimmung || 'ruhig', y = z.loewe || z.pudel ? 32 : 34; c.beginPath();
    if (ku.bartHaar) { bogen(c, 0, y + 1, 17, 11); fuell(c, ku.haut); c.beginPath(); }
    if (st === 'froh') { c.moveTo(-15, y - 5); c.quadraticCurveTo(0, y + 21, 15, y - 5); c.closePath(); fuell(c, '#7c1630'); strich(c, TINTE, 3); if (z.zahnluecke) { c.beginPath(); c.rect(-9, y - 3, 7, 6); c.rect(3, y - 3, 7, 6); fuell(c, '#fff'); } }
    else if (st === 'schreck') { bogen(c, 0, y + 3, 9, 12); fuell(c, '#7c1630'); strich(c, TINTE, 3); }
    else if (st === 'sauer') { c.moveTo(-13, y + 6); c.quadraticCurveTo(0, y - 9, 13, y + 6); strich(c, TINTE, 4); }
    else if (st === 'sorge') { c.moveTo(-12, y + 2); c.quadraticCurveTo(-6, y - 5, 0, y + 1); c.quadraticCurveTo(6, y + 7, 12, y); strich(c, TINTE, 4); }
    else { c.moveTo(-11, y - 1); c.quadraticCurveTo(0, y + 8, 11, y - 1); strich(c, z.lippen ? '#c3264b' : TINTE, z.lippen ? 6 : 4); }
    if (z.yeti) { vieleck(c, [[-11, y], [-5, y + 1], [-8, y + 11]]); fuell(c, '#fff'); vieleck(c, [[11, y], [5, y + 1], [8, y + 11]]); fuell(c, '#fff'); }
    if (z.schnauzer) { c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(12, 14, 26, 22, 31, 32); c.bezierCurveTo(18, 34, 8, 32, 0, 26); c.bezierCurveTo(-8, 32, -18, 34, -31, 32); c.bezierCurveTo(-26, 22, -12, 14, 0, 20); fuell(c, dunkel(ku.farbe, 0.18)); }
  }
  function drauf(c, ku) {
    const z = ku.zug;
    if (z.zipfel) { c.beginPath(); c.moveTo(-56, -22); c.bezierCurveTo(-58, -90, -10, -130, 34, -160); c.bezierCurveTo(28, -110, 58, -80, 56, -22); c.closePath(); fuell(c, '#d8322f'); c.beginPath(); c.roundRect(-61, -36, 122, 21, 10); fuell(c, '#a82225'); bogen(c, 34, -160, 11, 11); fuell(c, '#fff3d8'); }
    if (z.hoerner) for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 18, -46); c.bezierCurveTo(m * 28, -92, m * 62, -92, m * 66, -138); c.bezierCurveTo(m * 88, -100, m * 72, -58, m * 40, -40); c.closePath(); fuell(c, '#e8d9b8'); c.beginPath(); c.moveTo(m * 34, -66); c.lineTo(m * 56, -56); c.moveTo(m * 50, -84); c.lineTo(m * 72, -76); strich(c, '#b9a479', 3.5); }
    if (z.masche) { c.save(); c.translate(-30, -58); c.rotate(-0.4); vieleck(c, [[0, 0], [-20, -12], [-20, 12]]); fuell(c, '#f23d7a'); vieleck(c, [[0, 0], [20, -12], [20, 12]]); fuell(c, '#f23d7a'); bogen(c, 0, 0, 6, 6); fuell(c, '#b51d52'); c.restore(); }
    if (z.loewe) for (const m of [-1, 1]) { bogen(c, m * 40, -46, 15, 15); fuell(c, ku.haut); bogen(c, m * 40, -45, 8, 8); fuell(c, dunkel(ku.haut, 0.3)); }
    if (z.pudel) for (const m of [-1, 1]) { bogen(c, m * 53, 16, 13, 27); fuell(c, dunkel(ku.farbe, 0.2)); }
    if (z.blaetter) for (const [x, y, r] of [[-30, -52, 0.6], [34, -50, -0.5]]) { c.save(); c.translate(x, y); c.rotate(r); bogen(c, 0, 0, 6, 13); fuell(c, '#5f9a3a'); c.restore(); }
  }
  function brust(c, ku) {
    if (ku.zug.rosen) { c.beginPath(); c.moveTo(0, 170); c.lineTo(8, 214); strich(c, '#2f7a3d', 5); for (const [x, y] of [[-12, 158], [10, 152], [2, 172]]) { bogen(c, x, y, 13, 12); fuell(c, '#d3213f'); c.beginPath(); c.arc(x, y, 6, 0, 4.4); strich(c, '#8a0f2a', 2.5); } }
  }

  /* Ganze Person. o: { umhang, stimmung, blick, blinzelt, farbe(s), pose, pflaster } */
  function person(c, kopf, o) {
    const ku = kopf.kunde, p = o.pose || { x: 0, y: 0, r: 0 };
    c.save(); c.translate(p.x * 0.35, 0); umhang(c, o.umhang || '#f4f1e6'); brust(c, ku); c.restore();
    c.save(); c.translate(p.x, 80 + p.y); c.rotate(p.r); c.translate(0, -80);
    c.beginPath(); c.roundRect(-20, 40, 40, 40, 8); fuell(c, dunkel(ku.haut, 0.16));
    /* außen hängende Haare zuerst, damit die kurzen vorne liegen */
    const ks = kopf.st.filter((s) => s.art === 'kopf').sort((a, b) => Math.abs(a.t - 0.5) - Math.abs(b.t - 0.5)); for (const s of ks) straehne(c, kopf, s, o);
    gesicht(c, ku, o);
    if (ks.length) {
      /* Ansatz auf der Kopfhaut: Wo die Strähne ganz weg ist, schimmert die Glatze durch */
      c.save(); bogen(c, 0, 0, H.RX + 0.5, H.RY + 0.5); c.clip(); c.lineCap = 'butt';
      for (const s of ks) { const r = s.pts[0], g = o.farbe && o.farbe(s), zx = r[0] * 0.62, zy = -37 + r[0] * r[0] * 0.009; if (r[1] > -16) continue; c.beginPath(); c.moveTo(r[0] * 1.06, r[1] * 1.06); c.lineTo(zx, zy); c.strokeStyle = s.s < 3 ? hell(ku.haut, 0.25) : dunkel(g || ku.farbe, 0.24 + 0.1 * s.ton); c.lineWidth = 7; c.stroke(); }
      c.restore();
    }
    for (const s of kopf.st) if (s.art === 'bart') straehne(c, kopf, s, o);
    mund(c, ku, o); drauf(c, ku);
    for (const s of kopf.st) if (s.art === 'pony') straehne(c, kopf, s, o);
    if (o.darauf) o.darauf(c); c.restore();
  }

  /* gestrichelte Wunschlinien */
  function wunschlinie(c, kopf, t) {
    const zieh = () => { c.setLineDash([9, 7]); c.lineDashOffset = -(t || 0) * 8; strich(c, '#fff', 5.5); c.lineDashOffset = -(t || 0) * 8; strich(c, '#d3213f', 2.8); c.setLineDash([]); };
    if (kopf.formen.kopf) {
      const f = kopf.formen.kopf;
      /* Bei hängendem Haar zählt nur die Unterkante, der Rest des Umrisses würde verwirren. */
      if (f.some((p) => p[1] < -130 && Math.abs(p[0]) > 80) && !kopf.kunde.haar.steif) { let zug = []; const ab = () => { if (zug.length > 1) { vieleck(c, zug, false); zieh(); } zug = []; }; for (const p of f) { if (zug.length && zug[0][0] * p[0] < 0) ab(); if (p[1] < -30) ab(); else zug.push(p); } ab(); } else { vieleck(c, f); zieh(); }
    }
    if (kopf.formen.bart) { vieleck(c, kopf.formen.bart.filter((p) => p[1] > 24), false); zieh(); }
    if (kopf.formen.pony) { c.beginPath(); for (let x = -42; x <= 42; x += 6) { const y = kopf.formen.pony(x); if (x === -42) c.moveTo(x, y); else c.lineTo(x, y); } zieh(); }
  }

  function griffpunkt(c, p, s) { bogen(c, p[0], p[1], 9 / s, 9 / s); fuell(c, '#fff'); strich(c, TINTE, 3 / s); }
  function schere(c, a, b, auf, farbe) {
    const r = Math.atan2(a[1] - b[1], a[0] - b[0]), l = Math.hypot(a[0] - b[0], a[1] - b[1]);
    c.save(); c.translate(b[0], b[1]); c.rotate(r);
    for (const m of [-1, 1]) { c.save(); c.rotate(m * auf); c.beginPath(); c.moveTo(-6, m * 3); c.lineTo(l * 0.55, m * -4); c.lineTo(l + 3, 0); c.lineTo(l * 0.5, m * 2); c.closePath(); fuell(c, m < 0 ? '#e3e8ee' : '#c3cbd6'); strich(c, TINTE, 1.6); c.beginPath(); c.moveTo(-4, 0); c.quadraticCurveTo(-16, m * -2, -22, m * -10); strich(c, TINTE, 8); strich(c, farbe, 5); bogen(c, -34, m * -14, 11, 9); strich(c, TINTE, 8); strich(c, farbe, 5); c.restore(); }
    bogen(c, 0, 0, 3.4, 3.4); fuell(c, TINTE); c.restore();
  }
  function schermaschine(c, a, b, t, farbe) {
    const r = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.lineCap = 'round'; c.globalAlpha = 0.32; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = '#fff'; c.lineWidth = H.BREIT * 2; c.stroke(); c.globalAlpha = 1;
    c.translate(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); c.rotate(r); c.beginPath(); c.roundRect(-64, -12, 54, 24, 10); fuell(c, farbe); strich(c, TINTE, 3); c.beginPath(); c.roundRect(-12, -15, 12, 30, 3); fuell(c, '#e3e8ee'); strich(c, TINTE, 2.4); c.beginPath(); for (let y = -11; y <= 11; y += 5.5) { c.moveTo(0, y); c.lineTo(7, y); } strich(c, TINTE, 2.6); c.restore();
  }
  function foehn(c, x, y, r, farbe, t) {
    c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.roundRect(-14, 6, 20, 52, 9); fuell(c, dunkel(farbe, 0.3)); strich(c, TINTE, 3); c.beginPath(); c.roundRect(-36, -22, 66, 42, 20); fuell(c, farbe); strich(c, TINTE, 3); c.beginPath(); c.roundRect(28, -15, 16, 28, 4); fuell(c, '#e3e8ee'); strich(c, TINTE, 3); c.globalAlpha = 0.75;
    for (let i = -1; i <= 1; i++) { c.beginPath(); for (let q = 0; q < 50; q += 5) c.lineTo(52 + q, i * 11 + Math.sin(q * 0.18 + t * 22 + i) * 4); strich(c, '#fff', 3.4); } c.restore();
  }
  /* Wunschfoto: derselbe Kopf, perfekt geschnitten und trocken */
  function foto(kunde, seed, px) {
    const k = H.kopf(kunde, seed); for (const s of k.st) s.s = Math.min(s.s, s.ziel / (1 - s.k)); k.w = 0;
    const cv = document.createElement('canvas'); cv.width = cv.height = px; const c = cv.getContext('2d'), s = px / 344; c.fillStyle = '#9fd0d8'; c.fillRect(0, 0, px, px); c.translate(px / 2, 172 * s); c.scale(s, s); person(c, k, { stimmung: 'froh', umhang: '#f4f1e6' }); return cv;
  }
  window.Malen = { TINTE, misch, hell, dunkel, regung, wand, person, wunschlinie, griffpunkt, schere, schermaschine, foehn, foto, band, bogen, fuell, strich, vieleck, sternchen };
})();
