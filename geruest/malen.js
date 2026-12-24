/* Alle Bilder: Häuser, Gerüst, Leute oben, Kran, Laster. Alles gezeichnet, keine Bilddateien. */
const Malen = (() => {
  const T = '#1f2a44', HOLZ = '#f3b64c', ROHR = '#eef3f7', GEL = '#ff7d33', DIA = '#1fa39a', TAU = Math.PI * 2;
  const HAUS = {
    zinshaus: { himmel: '#cfe6ee', wand: '#d98f86', saum: '#f6e3d3', dach: '#7c4a54', form: 'gesims' },
    wirtshaus: { himmel: '#d9ead0', wand: '#7ea26b', saum: '#f3ecd2', dach: '#9c4a34', form: 'giebel', schild: 'WIRT' },
    kirche: { himmel: '#f1d9c6', wand: '#b8a4c4', saum: '#fbf3e6', dach: '#4f7f78', form: 'turm' },
    einfahrt: { himmel: '#cfe0f3', wand: '#7f93cc', saum: '#eef0fa', dach: '#4a4f7d', form: 'gesims' },
    theater: { himmel: '#f6dcd9', wand: '#c2647c', saum: '#fae7d8', dach: '#6d3350', form: 'kuppel' },
    speicher: { himmel: '#dbe7d9', wand: '#6fa394', saum: '#e9f2e4', dach: '#3f5d5b', form: 'pult' },
  };
  const ARTEN = Object.keys(HAUS);
  const eck = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const linie = (c, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const fuell = (c, f) => { c.fillStyle = f; c.fill(); };

  /** Fassade samt Himmel und Straße, einmal gezeichnet und dann nur noch kopiert */
  function haus(W, H, dpr, m, art, hoch, boden) {
    const cv = document.createElement('canvas'); cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const h = HAUS[art], X = (s) => m.x + s * 2.5 * m.s, Y = (e) => m.y - e * 2 * m.s, F = hoch.length, s = m.s;
    c.fillStyle = h.himmel; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; c.globalAlpha = 0.65; for (const [a, b, g] of [[0.16, 0.12, 1], [0.8, 0.2, 1.3]]) { c.beginPath(); c.ellipse(W * a, H * b, 34 * g, 10 * g, 0, 0, TAU); c.ellipse(W * a + 14 * g, H * b - 8 * g, 18 * g, 12 * g, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
    /* Nachbarhäuser als Schatten */
    c.fillStyle = T; c.globalAlpha = 0.1; c.fillRect(0, Y(2.1), W, m.y - Y(2.1)); c.fillRect(W * 0.62, Y(3), W, m.y - Y(3)); c.globalAlpha = 1;
    const max = Math.max(...hoch), rand = 0.28 * s;
    for (let x = 0; x < F;) {
      let n = x + 1; while (n < F && hoch[n] === hoch[x]) n++;
      const l = X(x) - (x ? 0 : rand), r = X(n) + (n === F ? rand : 0), o = Y(hoch[x] - 0.28), turm = h.form === 'turm' && hoch[x] === max;
      /* Dach */
      c.fillStyle = h.dach;
      if (turm || (h.form === 'giebel')) { const sp = turm ? 2.2 * s : 1.5 * s; c.beginPath(); c.moveTo(l - 6, o + 1); c.lineTo((l + r) / 2, o - sp); c.lineTo(r + 6, o + 1); c.fill(); if (turm) { c.strokeStyle = T; c.lineWidth = 2.5; linie(c, (l + r) / 2, o - sp, (l + r) / 2, o - sp - 16); linie(c, (l + r) / 2 - 5, o - sp - 11, (l + r) / 2 + 5, o - sp - 11); } }
      else if (h.form === 'kuppel' && hoch[x] === max) { c.beginPath(); c.ellipse((l + r) / 2, o, (r - l) * 0.42, 1.3 * s, 0, Math.PI, 0); c.fill(); }
      else if (h.form === 'pult') { c.beginPath(); c.moveTo(l - 5, o + 1); c.lineTo(l - 5, o - 0.35 * s); c.lineTo(r + 5, o - 0.7 * s); c.lineTo(r + 5, o + 1); c.fill(); }
      else c.fillRect(l - 5, o - 0.4 * s, r - l + 10, 0.42 * s);
      c.fillStyle = h.wand; c.fillRect(l, o, r - l, m.y - o);
      c.fillStyle = h.saum; c.fillRect(l - 4, o - 3, r - l + 8, 7);
      c.globalAlpha = 0.16; c.fillStyle = T; c.fillRect(r - 6, o + 4, 6, m.y - o - 4);
      for (let e = 1; e < hoch[x]; e++) c.fillRect(l, Y(e) + 2, r - l, 2); c.globalAlpha = 1;
      x = n;
    }
    /* Tor über fehlenden Füßen */
    const tore = []; for (let x = 0; x <= F; x++) if (!boden.includes(x)) { let n = x; while (n < F && !boden.includes(n + 1)) n++; tore.push([x, n]); x = n; }
    const imTor = (x) => tore.some(([a, b]) => x >= a - 1 && x < b + 1);
    hoch.forEach((n, x) => {
      for (let e = 0; e < n; e++) {
        if (e === 0 && imTor(x)) continue;
        const mx = X(x + 0.5), b = 0.86 * s, y = Y(e) - 1.62 * s, hh = e ? 1.12 * s : 1.62 * s, rund = h.form === 'turm' || (h.form === 'kuppel' && e === n - 1) ? b / 2 : 3;
        c.fillStyle = h.saum; eck(c, mx - b / 2 - 4, y - 4, b + 8, hh + 8, [rund + 3, rund + 3, 2, 2]); c.fill();
        c.fillStyle = e ? '#34456b' : h.dach; eck(c, mx - b / 2, y, b, hh, [rund, rund, 0, 0]); c.fill();
        if (e) { c.fillStyle = '#fff'; c.globalAlpha = 0.18; c.beginPath(); c.moveTo(mx - b / 2, y + hh * 0.7); c.lineTo(mx + b / 2, y + hh * 0.1); c.lineTo(mx + b / 2, y + hh * 0.42); c.lineTo(mx - b / 2, y + hh); c.fill(); c.globalAlpha = 1; c.strokeStyle = h.saum; c.lineWidth = 2.5; linie(c, mx, y, mx, y + hh); }
        else { c.fillStyle = HOLZ; c.beginPath(); c.arc(mx + b * 0.28, y + hh * 0.55, 2.4, 0, TAU); c.fill(); }
      }
    });
    c.fillStyle = '#5b6379'; c.fillRect(0, m.y, W, H); c.fillStyle = '#c3c8d3'; c.fillRect(0, m.y, W, 7); c.fillStyle = '#8a91a5'; c.fillRect(0, m.y + 7, W, 3);
    for (const [a, b] of tore) {
      const l = X(a === 0 ? -0.1 : a - 0.72), r = X(b === F ? F + 0.1 : b + 0.72), o = Y(0.86);
      c.fillStyle = h.saum; eck(c, l - 4, o - 4, r - l + 8, m.y - o + 4, [16, 16, 0, 0]); c.fill(); c.fillStyle = '#2c3350'; eck(c, l, o, r - l, m.y - o, [13, 13, 0, 0]); c.fill();
      c.fillStyle = '#e8c65a'; for (let x = a; x <= b; x++) { /* Kegel: hier darf kein Fuß hin */ const q = X(x); c.fillStyle = GEL; c.beginPath(); c.moveTo(q - 7, m.y + 1); c.lineTo(q - 2, m.y - 17); c.lineTo(q + 2, m.y - 17); c.lineTo(q + 7, m.y + 1); c.fill(); c.fillStyle = '#fff'; c.fillRect(q - 4.4, m.y - 10, 8.8, 4); }
    }
    return cv;
  }

  function rohr(c, a, b, dick, farbe, band) {
    c.lineCap = 'round'; c.strokeStyle = T; c.lineWidth = dick + 3; linie(c, a[0], a[1], b[0], b[1]); c.strokeStyle = farbe; c.lineWidth = dick; linie(c, a[0], a[1], b[0], b[1]);
    if (band) { const q = [a[0] + (b[0] - a[0]) * 0.5, a[1] + (b[1] - a[1]) * 0.5], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l * 4, (b[1] - a[1]) / l * 4]; c.lineCap = 'butt'; c.strokeStyle = band; linie(c, q[0] - d[0], q[1] - d[1], q[0] + d[0], q[1] + d[1]); }
  }
  /** Ein Teil zwischen Bildpunkten. p: [Anfang, (Mitte), Ende] */
  function teil(c, t, p, o = {}) {
    const a = p[0], b = p[p.length - 1];
    if (t === 'S') {
      c.lineCap = 'butt'; c.lineJoin = 'round';
      const weg = () => { c.beginPath(); c.moveTo(a[0], a[1]); if (p.length > 2) c.quadraticCurveTo(2 * p[1][0] - (a[0] + b[0]) / 2, 2 * p[1][1] - (a[1] + b[1]) / 2, b[0], b[1]); else c.lineTo(b[0], b[1]); c.stroke(); };
      c.strokeStyle = T; c.lineWidth = 9; weg(); c.strokeStyle = o.farbe || ROHR; c.lineWidth = 6; weg(); c.strokeStyle = '#b9c5d3'; c.lineWidth = 2; c.save(); c.translate(1.8, 0); weg(); c.restore();
      if (o.band) { const q = [a[0] * 0.7 + b[0] * 0.3, a[1] * 0.7 + b[1] * 0.3], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l * 4, dy = (b[1] - a[1]) / l * 4; c.strokeStyle = o.band; c.lineWidth = 6; linie(c, q[0] - dx, q[1] - dy, q[0] + dx, q[1] + dy); }
    } else if (t === 'B') {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]); c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
      c.fillStyle = T; eck(c, 2, -5.5, l - 4, 10, 2); c.fill(); c.fillStyle = HOLZ; c.fillRect(4, -4, l - 8, 4); c.fillStyle = '#cf8a2b'; c.fillRect(4, 0, l - 8, 3); if (o.band) { c.fillStyle = o.band; c.fillRect(l / 2 - 5, -4, 10, 7); } c.restore();
    } else if (t === 'G') rohr(c, a, b, 3.4, GEL, o.band);
    else if (t === 'D') rohr(c, a, b, 4, DIA, o.band);
    else if (t === 'A') { c.fillStyle = T; c.beginPath(); c.arc(a[0], a[1], 8.5, 0, TAU); c.fill(); c.fillStyle = o.band || '#ffd23f'; c.beginPath(); c.arc(a[0], a[1], 6, 0, TAU); c.fill(); c.fillStyle = T; c.beginPath(); c.arc(a[0], a[1], 2.4, 0, TAU); c.fill(); }
  }

  const gesicht = (c, x, y, g, l) => { /* g: 0 vergnügt, 1 besorgt, 2 entsetzt */
    c.fillStyle = '#fff'; c.strokeStyle = T; c.lineWidth = 1.6; const auge = g === 2 ? 2.9 : 0;
    for (const d of [-3.1, 3.1]) { if (auge) { c.beginPath(); c.arc(x + d, y, auge, 0, TAU); c.fill(); c.stroke(); } c.fillStyle = T; c.beginPath(); c.arc(x + d + (l || 0), y, auge ? 1 : 1.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; }
    c.beginPath(); if (g === 0) c.arc(x, y + 2.6, 2.8, 0.2, Math.PI - 0.2); else if (g === 1) { c.moveTo(x - 3, y + 5); c.quadraticCurveTo(x - 1.5, y + 3.4, x, y + 5); c.quadraticCurveTo(x + 1.5, y + 6.4, x + 3, y + 5); } c.stroke(); if (g === 2) { c.fillStyle = T; c.beginPath(); c.ellipse(x, y + 6, 2, 2.6, 0, 0, TAU); c.fill(); }
  };
  const helm = (c, y, f) => { c.fillStyle = f; c.beginPath(); c.arc(0, y, 7.4, Math.PI, 0); c.fill(); c.fillRect(-9, y - 1.4, 18, 2.8); };
  const MENSCH = { maler: ['#f7f4ea', '#fff', 1], lehrling: ['#5aa9e6', '#ffd23f', 0.82], maurer: ['#c94f3d', '#ff9f1c', 1.42], chefin: ['#ff7d33', '#fff', 1], kapelle: ['#3d7a52', '#8a2f3b', 1.32] };
  /** Mensch oder Ding, Ursprung ist die Standfläche. o: { angst, geh, arme, zeit } */
  function last(c, wer, o = {}) {
    const z = o.zeit || 0; c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    if (MENSCH[wer]) {
      const [rock, hut, br] = MENSCH[wer], w = 6.5 * br, sch = o.geh ? Math.sin(z * 14) * 4 : 0, arm = o.arme ? -10 + Math.sin(z * 26) * 3 : 0;
      c.strokeStyle = T; c.lineWidth = 5; linie(c, -w * 0.45, -10, -w * 0.45 + sch, -1.5); linie(c, w * 0.45, -10, w * 0.45 - sch, -1.5);
      if (wer === 'kapelle') { c.strokeStyle = '#a66a00'; c.lineWidth = 8; c.beginPath(); c.arc(9, -17, 6, 0, TAU); c.stroke(); c.strokeStyle = '#ffc83d'; c.lineWidth = 5; c.beginPath(); c.arc(9, -17, 6, 0, TAU); c.stroke(); }
      c.fillStyle = rock; c.strokeStyle = T; c.lineWidth = 1.8; eck(c, -w, -24, 2 * w, 15, 5); c.fill(); c.stroke();
      if (wer === 'chefin') { c.fillStyle = '#ffe14d'; c.fillRect(-w + 1, -18, 2 * w - 2, 3); }
      c.strokeStyle = T; c.lineWidth = 4.6; linie(c, -w, -20, -w - 4, -12 + arm); linie(c, w, -20, w + 4, -12 + arm); c.strokeStyle = rock; c.lineWidth = 2.6; linie(c, -w, -20, -w - 4, -12 + arm); linie(c, w, -20, w + 4, -12 + arm);
      if (!o.arme) {
        if (wer === 'maler') { c.strokeStyle = T; c.lineWidth = 2; const q = Math.sin(z * 2.2) * 4; linie(c, w + 4, -12, w + 7, -26 + q); c.fillStyle = '#ff6fa8'; eck(c, w + 2.5, -32 + q, 9, 6, 2); c.fill(); }
        if (wer === 'chefin') { c.fillStyle = '#fff'; c.strokeStyle = T; c.lineWidth = 1.4; c.beginPath(); c.rect(-w - 9, -17, 8, 10); c.fill(); c.stroke(); }
        if (wer === 'maurer') { c.fillStyle = '#8d95a8'; c.beginPath(); c.moveTo(-w - 4, -12); c.lineTo(-w - 13, -9); c.lineTo(-w - 7, -4); c.fill(); }
        if (wer === 'lehrling') { c.fillStyle = '#6b4a2f'; eck(c, w + 1, -13, 7, 8, 2); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; linie(c, w + 4, -16 - Math.sin(z * 3) * 1.5, w + 5, -20); }
      }
      c.fillStyle = '#f2c09a'; c.strokeStyle = T; c.lineWidth = 1.8; c.beginPath(); c.arc(0, -31, 7.4, 0, TAU); c.fill(); c.stroke(); gesicht(c, 0, -31, o.angst || 0, Math.sin(z * 0.7) * 0.7); c.save(); if (wer === 'lehrling') c.scale(1.2, 1.05); helm(c, wer === 'lehrling' ? -32.5 : -34.5, hut); c.restore();
      if (wer === 'kapelle') { c.fillStyle = '#ffc83d'; c.strokeStyle = '#a66a00'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(13, -22); c.lineTo(11, -34); c.lineTo(25, -34); c.lineTo(18, -22); c.closePath(); c.fill(); c.stroke(); }
    } else {
      c.strokeStyle = T; c.lineWidth = 2;
      if (wer === 'ziegel') { c.fillStyle = '#a97c46'; c.fillRect(-19, -5, 38, 5); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { c.fillStyle = (r + i) % 2 ? '#c8553a' : '#dd6f4b'; c.fillRect(-18 + i * 9, -12 - r * 6.5, 8.4, 6); } c.strokeRect(-18.5, -32, 37, 27); }
      if (wer === 'fass') { c.fillStyle = '#b5712f'; c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(-17, -15, -11, -30); c.lineTo(11, -30); c.quadraticCurveTo(17, -15, 11, 0); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#e9edf2'; c.lineWidth = 3; linie(c, -13, -8, 13, -8); linie(c, -13, -22, 13, -22); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -15, 5, 0, TAU); c.fill(); }
      if (wer === 'klavier') { c.fillStyle = '#2d2036'; eck(c, -20, -31, 40, 29, 3); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(-20, -17, 40, 5); c.fillStyle = '#111'; for (let i = 0; i < 8; i++) c.fillRect(-17 + i * 4.8, -17, 2, 3); c.fillStyle = '#5a4270'; c.fillRect(-16, -27, 14, 7); c.fillRect(2, -27, 14, 7); c.fillStyle = T; c.beginPath(); c.arc(-14, -1.5, 2, 0, TAU); c.arc(14, -1.5, 2, 0, TAU); c.fill(); }
      if (wer === 'wanne') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-20, -20); c.lineTo(20, -20); c.quadraticCurveTo(19, -3, 9, -3); c.lineTo(-9, -3); c.quadraticCurveTo(-19, -3, -20, -20); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(7, -24, 4, 0, TAU); c.ellipse(4, -20.5, 7, 3.4, 0, Math.PI, 0); c.fill(); c.fillStyle = T; c.beginPath(); c.arc(8.4, -25, 0.9, 0, TAU); c.fill(); c.fillStyle = GEL; c.fillRect(10.5, -24.6, 3.4, 1.8); c.fillStyle = T; c.fillRect(-11, -3, 4, 3); c.fillRect(7, -3, 4, 3); }
    }
    c.restore();
  }

  /** Pritschenwagen mit der Beute, rechte untere Ecke bei (x, y) */
  function laster(c, x, y, farbe, beute, wackel = 0) {
    c.save(); c.translate(x, y + Math.sin(wackel * 30) * Math.max(0, wackel) * 3); c.lineJoin = 'round';
    c.strokeStyle = T; c.lineWidth = 2; const n = Math.min(beute.length, 30), F = { S: ROHR, B: HOLZ, G: GEL, D: DIA, A: '#ffd23f' };
    beute.slice(-n).forEach((b, i) => { const r = Math.floor(i / 6), l = b.t === 'A' ? 7 : b.k || b.t === 'G' ? 58 : 70; c.fillStyle = T; eck(c, -110 + (70 - l) * ((i * 7) % 3) / 2, -20 - r * 5.4 - (i % 6) * 0.9, l, 5, 2); c.fill(); c.fillStyle = F[b.t]; eck(c, -109 + (70 - l) * ((i * 7) % 3) / 2, -19 - r * 5.4 - (i % 6) * 0.9, l - 2, 3, 1.5); c.fill(); });
    c.fillStyle = farbe; eck(c, -114, -17, 78, 9, 2); c.fill(); c.stroke(); eck(c, -36, -31, 30, 23, [6, 9, 3, 3]); c.fill(); c.stroke(); c.fillStyle = '#dff1f7'; eck(c, -26, -27, 16, 10, 3); c.fill(); c.stroke();
    for (const r of [-96, -78, -20]) { c.fillStyle = T; c.beginPath(); c.arc(r, -6, 7, 0, TAU); c.fill(); c.fillStyle = '#c9d1dc'; c.beginPath(); c.arc(r, -6, 2.8, 0, TAU); c.fill(); } c.restore();
  }
  function pfeil(c, x1, y1, x2, y2, f) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; const a = Math.atan2(y2 - y1, x2 - x1), z = () => { linie(c, x1, y1, x2, y2); linie(c, x2, y2, x2 - 9 * Math.cos(a - 0.65), y2 - 9 * Math.sin(a - 0.65)); linie(c, x2, y2, x2 - 9 * Math.cos(a + 0.65), y2 - 9 * Math.sin(a + 0.65)); }; z(); c.strokeStyle = f; c.lineWidth = 4; z(); }
  return { HAUS, ARTEN, haus, teil, last, laster, pfeil, linie, eck, T, HOLZ, ROHR, GEL, DIA, MENSCH };
})();
