/* Alle Bilder: Straße im Querschnitt, Rauchfang groß, Besen, Rußwolke, Gesichter. */
(function () {
  'use strict';
  const R = Regeln, INK = '#17151a', RUSS = '#141216', SCHNEE = '#f4f0e6', GOLD = '#f6c33b', TON = '#d38a5e', TON2 = '#bb7147', ZIEGEL = '#8b3b29', FUGE = '#6b2a1d', KACHEL = '#2c7566', KACHEL2 = '#1f584d';
  const PUTZ = ['#dcb562', '#9db7a5', '#cf9384', '#c4c3b4', '#a9b9c9', '#e0a06c'], TAU = Math.PI * 2;
  const cv = document.getElementById('bild'), c = cv.getContext('2d'), B = { W: 360, H: 640, oben: 0, unten: 0, rechts: 0, dpr: 1, s: 1, farben: Bande.colors };
  B.groesse = () => { B.dpr = Math.min(2.5, devicePixelRatio || 1); B.W = innerWidth; B.H = innerHeight; cv.width = Math.round(B.W * B.dpr); cv.height = Math.round(B.H * B.dpr); cv.style.width = B.W + 'px'; cv.style.height = B.H + 'px'; B.s = Math.min(B.W / 360, B.H / 560); himmelBild = null; gross = null; };
  let himmelBild = null, gross = null;
  const kreis = (g, x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (f) { g.fillStyle = f; g.fill(); } }, kasten = (g, x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, r)); if (f) { g.fillStyle = f; g.fill(); } };
  const linie = (g, f, w, ...p) => { g.strokeStyle = f; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, viel = (g, f, ...p) => { g.fillStyle = f; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };

  // ---------- Himmel und Straße ----------
  function himmel() {
    if (!himmelBild) {
      himmelBild = document.createElement('canvas'); himmelBild.width = cv.width; himmelBild.height = cv.height; const g = himmelBild.getContext('2d'), z = R.wuerfel(5); g.scale(B.dpr, B.dpr); const { W, H } = B;
      ['#1d3a4a', '#28505c', '#3c6a6c', '#7d8a72', '#d79a5e'].forEach((f, i) => { g.fillStyle = f; g.beginPath(); const y = i ? H * (0.08 + i * 0.115) : 0; g.moveTo(0, y); for (let x = 0; x <= W; x += 12) g.lineTo(x, y + Math.sin(x / 38 + i * 2) * 5 * (i ? 1 : 0)); g.lineTo(W, H); g.lineTo(0, H); g.fill(); });
      for (let i = 0; i < 34; i++) kreis(g, z() * W, z() * H * 0.22, 0.6 + z() * 1.1, '#f4f0e6'); kreis(g, W * 0.82, H * 0.15, 17, '#f4e7bf'); kreis(g, W * 0.82 + 7, H * 0.15 - 4, 14, '#1d3a4a');
      g.fillStyle = '#2f5257'; let x = -10; while (x < W) { const b = 24 + z() * 34, h = H * (0.52 - z() * 0.07); g.beginPath(); g.moveTo(x, H); g.lineTo(x, h); g.lineTo(x + b / 2, h - 14 - z() * 10); g.lineTo(x + b, h); g.lineTo(x + b, H); g.fill(); g.fillRect(x + b * 0.7, h - 22, 6, 20); x += b - 1; }
      // Steffl
      const sx = W * 0.3, sy = H * 0.5; viel(g, '#2f5257', [sx - 9, sy + 40], [sx - 7, sy - 40], [sx, sy - 120], [sx + 7, sy - 40], [sx + 9, sy + 40]);
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(himmelBild, 0, 0); c.setTransform(B.dpr, 0, 0, B.dpr, 0, 0);
  }
  const flocken = Array.from({ length: 46 }, (_, i) => { const z = R.wuerfel(i + 90); return [z(), z(), 0.8 + z() * 1.7, z() * 6, 14 + z() * 22]; });
  function schneien(t, bis) { c.fillStyle = SCHNEE; for (const [x, y, r, p, v] of flocken) { const yy = (y * B.H + t * v) % B.H; if (yy > bis) continue; c.beginPath(); c.arc((x * B.W + Math.sin(t * 0.7 + p) * 9 + B.W) % B.W, yy, r, 0, TAU); c.fill(); } }

  /** Umriss einer Wandseite; versatz schiebt nach außen */
  function rand(g, F, sx, sy, s, versatz, von, bis) { for (let i = von; von <= bis ? i <= bis : i >= bis; i += von <= bis ? 1 : -1) g.lineTo((F.mitte[i] + (s ? 0.5 : -0.5) * F.breite[i]) * sx + (s ? versatz : -versatz), i * 10 * sy); }
  function rohr(g, F, sx, sy, mauer, f, a = 0, z = F.mitte.length - 1) { g.fillStyle = f; g.beginPath(); rand(g, F, sx, sy, 0, mauer, a, z); rand(g, F, sx, sy, 1, mauer, z, a); g.closePath(); g.fill(); }
  function russ(g, F, sx, sy, dick, a, z) {
    for (const s of [0, 1]) for (const hart of [false, true]) {
      g.fillStyle = hart ? '#2b3a4d' : RUSS; g.beginPath(); let offen = false; const v = s ? -1 : 1, w = i => (F.mitte[i] + (s ? 0.5 : -0.5) * F.breite[i]) * sx;
      for (let i = a; i <= z; i++) { const d = F.glanz[s][i] === hart ? F.ruß[s][i] : 0; if (d > 0 && !offen) { offen = i; g.moveTo(w(i), (i - 0.5) * 10 * sy); } if (offen !== false && d > 0) { const q = d * dick * (0.86 + 0.28 * Math.abs(Math.sin(i * 2.3 + s))); g.lineTo(w(i) + v * q, i * 10 * sy); } if (offen !== false && (d <= 0 || i === z)) { g.lineTo(w(i), (i - (d > 0 ? 0 : 0.5)) * 10 * sy); for (let j = i; j >= offen; j--) g.lineTo(w(j) - v, j * 10 * sy); g.closePath(); offen = false; } }
      g.fill(); if (hart) { g.strokeStyle = '#8fb2cf'; g.lineWidth = dick > 8 ? 2 : 1; g.lineCap = 'round'; g.beginPath(); for (let i = a; i <= z; i++) if (F.glanz[s][i] && F.ruß[s][i] > 0.25 && i % 4 < 2) { const q = F.ruß[s][i] * dick * 0.62; g.moveTo(w(i) + v * q, (i - 0.3) * 10 * sy); g.lineTo(w(i) + v * q, (i + 0.35) * 10 * sy); } g.stroke(); }
    }
  }
  function ding(g, F, d, sx, sy, k, t) {
    if (d.weg) return; const v = d.s ? -1 : 1, x = R.wand(F, d.y, d.s) * sx, y = d.y * sy; g.save(); g.translate(x, y); g.scale(v * k, k);
    if (d.art === 'nest') {
      viel(g, '#8a6636', [-2, 2], [18, 1], [14, 12], [2, 13], [-2, 15]); linie(g, '#c89d58', 1.6, [-1, 5], [17, 3]); linie(g, '#c89d58', 1.6, [0, 9], [14, 8]); linie(g, '#5f4420', 1.4, [3, 12], [19, -1]);
      const w = Math.sin(t * 3 + d.y) * 1.2; kreis(g, 8, -4 + w * 0.4, 7.5, '#26272e'); viel(g, '#e8b23a', [14, -6 + w], [21, -3 + w], [14, -1.500 + w]); kreis(g, 10.5, -6 + w * 0.4, 2.3, '#fff'); kreis(g, 11, -6 + w * 0.4, 1.1, INK);
    } else if (d.art === 'ziegel') { g.rotate(0.12); kasten(g, -4, -9, 19, 18, 2, '#e4683f'); g.fillStyle = '#ff9a6e'; g.fillRect(-2, -7, 15, 4); linie(g, INK, 1.6, [2, -9], [5, -2], [1, 2], [4, 9]); }
    else { const p = 1 + Math.sin(t * 4 + d.y) * 0.18; g.translate(9, 0); g.scale(p, p); g.fillStyle = GOLD; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 2.4 : 8, a = i / 8 * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
    g.restore();
  }
  /** Sichtfenster des Ofens: Rußhaufen und gelber Bereich */
  function ofenfenster(x, y, w, h, F, extra = 0, t = 0) {
    const max = F.band[1] * 1.08, yv = v => y + h - Math.min(1, v / max) * h; c.save(); kasten(c, x, y, w, h, Math.min(8, h * 0.15), '#ffe9c4'); c.clip(); c.fillStyle = GOLD; c.fillRect(x, yv(F.band[1]), w, yv(F.band[0]) - yv(F.band[1])); c.fillStyle = '#e8432e'; c.fillRect(x, y, w, yv(F.band[1]) - y);
    c.strokeStyle = '#c98b12'; c.lineWidth = 1.5; c.beginPath(); for (let i = -h; i < w; i += 9) { const a = yv(F.band[0]), b = yv(F.band[1]); c.moveTo(x + i, a); c.lineTo(x + i + (a - b), b); } c.stroke();
    if (F.ofen > 0.2) { const o = yv(F.ofen); c.fillStyle = RUSS; c.beginPath(); c.moveTo(x, y + h); const n = 14; for (let i = 0; i <= n; i++) c.lineTo(x + w * i / n, o + Math.sin(i * 2.1) * h * 0.02 + Math.pow(Math.abs(i / n - 0.5) * 2, 2) * h * 0.07 + (extra ? Math.sin(t * 40 + i) * extra : 0)); c.lineTo(x + w, y + h); c.fill(); }
    c.restore();
  }

  // Kaminkopf und Figur
  B.kehrer = (g, x, y, k, i, winkt = 0, blick = 1) => {
    g.save(); g.translate(x, y); g.scale(k * blick, k); linie(g, '#a97a45', 2.6, [-15, 4], [-9, -42]); linie(g, '#a97a45', 2.6, [-7, 5], [-1, -41]); for (let j = 0; j < 5; j++) linie(g, '#a97a45', 2, [-14 + j * 1.3, -4 - j * 8], [-6 + j * 1.3, -3 - j * 8]);
    linie(g, INK, 5.5, [-3, -12], [-4, 0]); linie(g, INK, 5.5, [4, -12], [5, 0]); kasten(g, -8, -31, 16, 21, 5, INK); g.fillStyle = GOLD; for (let j = 0; j < 3; j++) kreis(g, 2, -26 + j * 5.5, 1.3, GOLD);
    linie(g, INK, 4.6, [6, -27], [14, -22 - winkt * 9]); kreis(g, 14, -22 - winkt * 9, 2.8, '#e9b48c'); linie(g, B.farben[i], 4.4, [-6, -31], [6, -31]); linie(g, B.farben[i], 3.6, [-6, -30], [-12, -25 + Math.sin(winkt * 5) * 2]);
    kreis(g, 0, -39, 7.4, '#e9b48c'); g.fillStyle = SCHNEE; g.beginPath(); g.ellipse(0, -43.5, 8.2, 4.8, 0, Math.PI, 0); g.fill(); kasten(g, -8.2, -44.5, 16.4, 3, 1, '#d8d3c4'); kreis(g, 3.5, -38.5, 1.2, INK); kreis(g, -1.2, -38.5, 1.2, INK); g.restore();
  };
  function rauch(x, y, t, k = 1) { for (let i = 0; i < 4; i++) { const q = (t * 0.28 + i / 4) % 1; c.globalAlpha = (1 - q) * 0.55; kreis(c, x + Math.sin(q * 5 + i) * 6 * k, y - q * 46 * k, (4 + q * 9) * k, '#e8e2d6'); } c.globalAlpha = 1; }

  B.haus = i => { const n = B.n || 4, da = B.W - B.rechts, breit = Math.min(da, 560), w = breit / n; return { x: (da - breit) / 2 + i * w, w }; };
  /** Die Straße: vier Häuser aufgeschnitten, alles auf einen Blick */
  B.strasse = (S, t) => {
    himmel(); schneien(t, B.H); const H = B.H - B.unten, boden = H - 12, o = B.oben, platz = boden - o - 74; B.n = S.haeuser.length;
    c.fillStyle = SCHNEE; c.beginPath(); c.moveTo(0, B.H); for (let x = 0; x <= B.W; x += 20) c.lineTo(x, boden - 9 + Math.sin(x / 30) * 3); c.lineTo(B.W, B.H); c.fill();
    S.haeuser.forEach((F, i) => {
      const { x, w } = B.haus(i), an = S.wahl === i, m = x + w / 2, sx = Math.min(w / 215, 0.62), ofenH = Math.min(56, platz * 0.17), hoch = platz * (0.68 + 0.32 * (F.h - 700) / 500), oben = boden - hoch, sy = (hoch - ofenH) / F.h, y0 = oben, ruck = (F.neu || 0) * 30;
      c.save(); c.translate(0, ruck * ruck * 0.4);
      const l = x + 3, r = x + w - 3, dach = oben + 26, f = PUTZ[F.seed % PUTZ.length], kx = m + F.mitte[0] * sx, kb = F.breite[0] * sx / 2 + 6;
      c.fillStyle = f; c.fillRect(l, dach + 16, r - l, boden - dach - 16); viel(c, '#5a3a3a', [l - 2, dach + 18], [l + 9, dach - 8], [r - 9, dach - 8], [r + 2, dach + 18]); c.fillStyle = SCHNEE; c.beginPath(); c.moveTo(l - 3, dach + 12); c.lineTo(l + 8, dach - 13); c.lineTo(r - 8, dach - 13); c.lineTo(r + 3, dach + 12); for (let k = 0; k <= 6; k++) c.lineTo(r + 3 - (r - l + 6) * k / 6, dach + (k % 2 ? 4 : 11)); c.fill();
      // Fenster links und rechts, soweit neben dem Rauchfang Platz ist
      for (let y = dach + 32, k = 0; y < boden - ofenH - 24; y += 36, k++) for (const s of [0, 1]) { const q = m + R.wand(F, R.klemm((y + 9 - y0) / sy, 0, F.h), s) * sx + (s ? 9 : -9), frei = s ? r - q : q - l; if (frei > 13) { const b = Math.min(15, frei - 5), fx = s ? q + (frei - b) / 2 : q - (frei + b) / 2; kasten(c, fx, y, b, 20, 1.5, (F.seed + k * 3 + s) % 3 ? '#ffd98a' : '#3b4a57'); c.fillStyle = SCHNEE; c.fillRect(fx - 1.5, y + 19, b + 3, 3); linie(c, 'rgba(23,21,26,.45)', 1.2, [fx + b / 2, y], [fx + b / 2, y + 19]); } }
      c.save(); c.translate(m, y0); c.fillStyle = ZIEGEL; c.fillRect(kx - m - kb, -14, kb * 2, 44); rohr(c, F, sx, sy, 5, ZIEGEL); rohr(c, F, sx, sy, 0, TON); c.fillStyle = TON; c.fillRect(kx - m - kb + 6, -14, kb * 2 - 12, 16); russ(c, F, sx, sy, 11 * Math.max(sx, 0.42), 0, F.mitte.length - 1); for (const d of F.dinge) ding(c, F, d, sx, sy, 0.72, t);
      c.fillStyle = SCHNEE; kasten(c, kx - m - kb - 3, -19, 12, 7, 3, SCHNEE); kasten(c, kx - m + kb - 9, -19, 12, 7, 3, SCHNEE); c.restore();
      if (F.sauber) rauch(kx, y0 - 18, t + i, 0.8);
      // Ofen
      const ob = Math.min(w - 12, 74), ox = R.klemm(m + F.mitte[F.mitte.length - 1] * sx - ob / 2, l + 2, r - ob - 2), oy = boden - ofenH; kasten(c, ox, oy, ob, ofenH, 4, KACHEL); c.strokeStyle = KACHEL2; c.lineWidth = 1.5; for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(ox + ob * q / 4, oy); c.lineTo(ox + ob * q / 4, boden); c.stroke(); } kasten(c, ox - 2, oy - 2, ob + 4, 6, 2, '#3f927f'); kasten(c, ox + 5, oy + 8, ob - 10, ofenH - 13, 4, INK); ofenfenster(ox + 7, oy + 10, ob - 14, ofenH - 17, F);
      if (F.sauber) { c.save(); c.translate(l + 15, dach + 34); c.rotate(-0.12); kreis(c, 0, 0, 12, GOLD); linie(c, INK, 3, [-5, 0], [-1, 5], [6, -5]); c.restore(); }
      if (an) {
        const links = kx > m, p = Math.sin(t * 6) * 3; B.kehrer(c, kx + (links ? -kb - 12 : kb + 12), y0 + 14, 1.05, S.cur >= 0 ? S.cur : 0, Math.sin(t * 5) * 0.5 + 0.5, links ? 1 : -1);
        c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(x + 2, dach - 20, w - 4, boden - dach + 26, 8); c.stroke(); c.strokeStyle = B.farben[S.cur] || GOLD; c.lineWidth = 4; c.stroke(); viel(c, INK, [kx - 15, y0 - 48 + p], [kx + 15, y0 - 48 + p], [kx, y0 - 27 + p]); viel(c, B.farben[S.cur] || GOLD, [kx - 10, y0 - 45 + p], [kx + 10, y0 - 45 + p], [kx, y0 - 32 + p]);
      }
      c.restore();
      F.ort = { x, y: oben - 40, w, h: boden - oben + 40, kx, oy, ox, ob };
    });
  };

  // ---------- Rauchfang groß ----------
  /** Zimmer neben dem Rauchfang: k = Sachen zum Hinstellen, alle auf dem Boden (y = 0), Mitte x = 0 */
  const SACHEN = [
    g => { kasten(g, -22, -30, 44, 24, 6, '#a63f4a'); kasten(g, -27, -20, 54, 15, 6, '#c2525c'); linie(g, INK, 3, [-20, -5], [-20, 0]); linie(g, INK, 3, [20, -5], [20, 0]); kreis(g, 4, -36, 8, '#e9b48c'); linie(g, '#ded6c4', 4, [-4, -41], [12, -41]); linie(g, INK, 1.5, [1, -36], [4, -35]); linie(g, INK, 1.5, [7, -35], [10, -36]); },
    g => { viel(g, '#2f7a4d', [0, -86], [16, -56], [-16, -56]); viel(g, '#2f7a4d', [0, -68], [21, -32], [-21, -32]); viel(g, '#2f7a4d', [0, -48], [26, -8], [-26, -8]); g.fillStyle = '#7a4a2a'; g.fillRect(-3, -8, 6, 8); [[-6, -58, '#f23d3d'], [7, -40, GOLD], [-10, -30, '#7deaf0'], [12, -18, '#f23d3d'], [-14, -14, GOLD]].forEach(([x, y, f]) => kreis(g, x, y, 3.2, f)); kreis(g, 0, -87, 4, GOLD); },
    g => { kasten(g, -20, -62, 40, 62, 2, '#6d4529'); [-46, -28, -10].forEach((y, j) => { g.fillStyle = '#3f2616'; g.fillRect(-17, y - 13, 34, 15); [0, 1, 2, 3, 4].forEach(q => { g.fillStyle = ['#c2525c', '#dcb562', '#4a8f86', '#e8e2d6'][(q + j) % 4]; g.fillRect(-15 + q * 6, y - 11 + (q * 7 + j) % 4, 4.5, 13 - (q * 7 + j) % 4); }); }); g.fillStyle = INK; g.beginPath(); g.ellipse(2, -68, 11, 6, 0, 0, TAU); g.fill(); kreis(g, -9, -71, 5, INK); viel(g, INK, [-13, -73], [-12, -80], [-8, -75]); viel(g, INK, [-9, -75], [-5, -80], [-5, -73]); linie(g, INK, 3, [12, -68], [17, -56], [13, -50]); },
    g => { g.fillStyle = '#e8e2d6'; g.beginPath(); g.moveTo(-27, -26); g.lineTo(27, -26); g.quadraticCurveTo(26, -3, 14, -3); g.lineTo(-14, -3); g.quadraticCurveTo(-26, -3, -27, -26); g.fill(); [[-15, -29], [-6, -32], [4, -30], [13, -32]].forEach(([x, y]) => kreis(g, x, y, 6.5, '#fff')); kreis(g, -14, -42, 8, '#e9b48c'); linie(g, INK, 1.5, [-17, -42], [-14, -41]); linie(g, '#c2525c', 5, [-21, -47], [-8, -47]); viel(g, GOLD, [14, -36], [22, -38], [20, -32]); kreis(g, 14, -39, 4, GOLD); linie(g, INK, 3, [-16, -2], [-18, 0]); linie(g, INK, 3, [16, -2], [18, 0]); },
    g => { linie(g, INK, 2.6, [0, 0], [0, -56]); viel(g, '#e8a13a', [-15, -54], [15, -54], [8, -74], [-8, -74]); g.globalAlpha = 0.22; viel(g, '#fff2b8', [-15, -54], [15, -54], [30, 0], [-30, 0]); g.globalAlpha = 1; linie(g, INK, 4, [-7, 0], [7, 0]); },
    g => { kasten(g, -13, -80, 26, 80, 4, '#7a4a2a'); kreis(g, 0, -64, 10, '#f4f0e6'); linie(g, INK, 1.8, [0, -70], [0, -64], [4, -62]); kasten(g, -7, -48, 14, 36, 2, '#3f2616'); linie(g, GOLD, 2, [0, -48], [2, -24]); kreis(g, 2, -22, 4.5, GOLD); },
    g => { kasten(g, -10, -16, 20, 16, 2, '#cf6f45'); [[-14, -44], [-6, -54], [5, -52], [15, -42], [18, -30], [-18, -30]].forEach(([x, y]) => { g.strokeStyle = '#3c8a58'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -15); g.quadraticCurveTo(x * 0.3, y, x, y); g.stroke(); }); },
    g => { kasten(g, -24, -22, 48, 5, 2, '#7a4a2a'); linie(g, '#7a4a2a', 4, [-19, -18], [-19, 0]); linie(g, '#7a4a2a', 4, [19, -18], [19, 0]); kasten(g, -15, -29, 13, 7, 2, '#7deaf0'); kasten(g, 2, -34, 12, 12, 2, '#c2525c'); linie(g, '#e8e2d6', 1.6, [6, -37], [7, -43]); linie(g, '#e8e2d6', 1.6, [11, -37], [10, -44]); },
  ];
  const TAPETE = [['#7d9b8c', '#6d8b7c'], ['#c98d6c', '#b97d5c'], ['#8296ab', '#72869b'], ['#c9a95c', '#b99a4d'], ['#a5767c', '#95666c']];
  /** Hausschnitt einmal auf Vorrat zeichnen; nur Ruß, Dinge und Besen kommen jedes Bild neu */
  function hausbild(F) {
    if (gross && gross.F === F) return gross; const k = B.s * Math.min(B.dpr, 2), bw = B.W / B.s, hoch = F.h + 70, e = document.createElement('canvas'); e.width = Math.ceil(bw * k); e.height = Math.ceil(hoch * k); const g = e.getContext('2d'), z = R.wuerfel(F.seed + 1); g.scale(k, k); g.translate(bw / 2, 60);
    const l = -bw / 2, r = bw / 2, st = 200, versatz = 30; g.fillStyle = PUTZ[F.seed % PUTZ.length]; g.fillRect(l, 20, bw, hoch); let letzte = -1;
    for (let y = versatz, n = 0; y < F.h + 60; y += st, n++) {
      const [a, b] = TAPETE[(F.seed + n) % 5], unten = y + st - 12; g.fillStyle = a; g.fillRect(l, y, bw, st); g.fillStyle = b; const art = (F.seed + n) % 3; for (let x = l; x < r; x += art === 1 ? 18 : 14) { if (art === 0) g.fillRect(x, y, 6, st); else for (let q = y + 14; q < unten; q += 20) { if (art === 1) { kreis(g, x + (q / 20 % 2) * 6, q, 3, b); } else viel(g, b, [x, q - 5], [x + 4, q], [x, q + 5], [x - 4, q]); } }
      g.fillStyle = 'rgba(255,220,140,.16)'; g.fillRect(l, y, bw, st); g.fillStyle = '#4b2f22'; g.fillRect(l, unten, bw, 12); g.fillStyle = '#7b5136'; g.fillRect(l, unten, bw, 4);
      for (const s of [0, 1]) {
        let platz = 999; for (let q = unten - 85; q <= unten; q += 10) platz = Math.min(platz, (s ? r - R.wand(F, R.klemm(q, 0, F.h), 1) : R.wand(F, R.klemm(q, 0, F.h), 0) - l) - 16); let i = Math.floor(z() * SACHEN.length); if (i === letzte) i = (i + 1) % SACHEN.length; letzte = i; const m = R.klemm(platz / 62, 0, 1.15); if (m > 0.55) { g.save(); g.translate(s ? r - platz / 2 : l + platz / 2, unten); g.scale(m * (z() < 0.5 ? -1 : 1), m); SACHEN[i](g); g.restore(); }
        // Bild oder Fenster weiter oben
        const q = y + 42; platz = (s ? r - R.wand(F, R.klemm(q, 0, F.h), 1) : R.wand(F, R.klemm(q, 0, F.h), 0) - l) - 22; if (platz > 34) { const b = Math.min(44, platz - 8), x = s ? r - platz / 2 - b / 2 : l + platz / 2 - b / 2; if (z() < 0.55) { kasten(g, x - 3, q - 25, b + 6, 48, 2, '#f4f0e6'); g.fillStyle = '#1d3a4a'; g.fillRect(x, q - 22, b, 42); for (let j = 0; j < 6; j++) kreis(g, x + z() * b, q - 22 + z() * 42, 1.3, SCHNEE); linie(g, '#f4f0e6', 3, [x + b / 2, q - 22], [x + b / 2, q + 20]); } else { kasten(g, x, q - 20, b, 32, 1, GOLD); g.fillStyle = '#e8e2d6'; g.fillRect(x + 4, q - 16, b - 8, 24); viel(g, '#4a8f86', [x + 4, q + 8], [x + b * 0.4, q - 8], [x + b * 0.62, q + 2], [x + b * 0.75, q - 4], [x + b - 4, q + 8]); } }
      }
    }
    // Mauer mit Ziegeln, dann das Tonrohr
    g.save(); g.beginPath(); rand(g, F, 1, 1, 0, 15, 0, F.mitte.length - 1); g.lineTo(F.mitte[F.mitte.length - 1] - 60, F.h + 12); g.lineTo(F.mitte[F.mitte.length - 1] + 60, F.h + 12); rand(g, F, 1, 1, 1, 15, F.mitte.length - 1, 0); g.closePath(); g.fillStyle = ZIEGEL; g.fill(); g.clip(); g.strokeStyle = FUGE; g.lineWidth = 1.6; g.beginPath(); for (let y = 0; y < F.h + 12; y += 10) { g.moveTo(-170, y); g.lineTo(170, y); for (let x = -170 + (y / 10 % 2) * 11; x < 170; x += 22) { g.moveTo(x, y); g.lineTo(x, y + 10); } } g.stroke(); g.restore();
    const b0 = F.breite[0] / 2, m0 = F.mitte[0]; for (let y = -30, j = 0; y < 34; y += 10, j++) for (let x = 0; x < 2; x++) kasten(g, x ? m0 + b0 : m0 - b0 - 16, y, 16, 9, 1, j % 2 ? ZIEGEL : '#9d4833');
    rohr(g, F, 1, 1, 0, TON); g.fillStyle = TON; g.fillRect(m0 - b0, -30, b0 * 2, 32); g.save(); g.beginPath(); rand(g, F, 1, 1, 0, 0, 0, F.mitte.length - 1); rand(g, F, 1, 1, 1, 0, F.mitte.length - 1, 0); g.clip(); g.strokeStyle = TON2; g.lineWidth = 2; for (let y = 40; y < F.h; y += 62) { g.beginPath(); const i = y / 10 | 0; g.moveTo(F.mitte[i] - 60, y); g.quadraticCurveTo(F.mitte[i], y + 9, F.mitte[i] + 60, y); g.stroke(); } g.fillStyle = 'rgba(94,44,22,.16)'; g.beginPath(); rand(g, F, 1, 1, 1, 0, 0, F.mitte.length - 1); rand(g, F, 1, 1, 1, -14, F.mitte.length - 1, 0); g.fill(); g.restore();
    kasten(g, m0 - b0 - 21, -39, 24, 12, 6, SCHNEE); kasten(g, m0 + b0 - 3, -39, 24, 12, 6, SCHNEE); g.fillStyle = SCHNEE; g.beginPath(); g.moveTo(l, 34); g.lineTo(l, 14); g.quadraticCurveTo(m0 - b0 - 40, 6, m0 - b0 - 16, 13); g.lineTo(m0 - b0 - 16, 26); g.quadraticCurveTo(m0 - b0 - 60, 38, l, 34); g.moveTo(r, 34); g.lineTo(r, 14); g.quadraticCurveTo(m0 + b0 + 40, 6, m0 + b0 + 16, 13); g.lineTo(m0 + b0 + 16, 26); g.quadraticCurveTo(m0 + b0 + 60, 38, r, 34); g.fill();
    return gross = { F, e, bw, hoch };
  }
  /** Das Seil liegt straff an den Knicken an */
  function seil(F, x, y) { const n = Math.max(2, Math.ceil((y + 26) / 14)), p = Array.from({ length: n + 1 }, (_, i) => [F.mitte[0] + (x - F.mitte[0]) * i / n, -26 + (y + 26) * i / n]); for (let k = 0; k < 46; k++) for (let i = 1; i < n; i++) { const v = (p[i - 1][0] + p[i + 1][0]) / 2; p[i][0] = p[i][1] < 0 ? v : R.klemm(v, R.wand(F, p[i][1], 0) + 3, R.wand(F, p[i][1], 1) - 3); } return p; }
  function besen(g, G, t) {
    const { F, B: b, x, y } = G, weg = R.klemm(-G.vy / 700, -1, 1), stern = G.besen === 'stern'; const l = R.wand(F, Math.max(0, y), 0) + 1, r = R.wand(F, Math.max(0, y), 1) - 1, n = stern ? 18 : 34; g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (stern ? t * 0.4 : 0), q = b.r * (stern ? (i % 2 ? 0.8 : 1.05) : 0.88 + 0.16 * Math.sin(i * 7.7)); let ex = x + Math.cos(a) * q, ey = y + Math.sin(a) * q * 0.8 + weg * 7; if (y > 4) { const zu = ex < l ? l - ex : ex > r ? ex - r : 0; ex = R.klemm(ex, l, r); ey += zu * (weg || 0.3) * 1.2; } g.strokeStyle = stern ? (i % 2 ? '#dfe6ea' : '#8f9ba5') : (i % 3 ? '#e2b04c' : '#b98228'); g.lineWidth = stern ? 2.4 : 2.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * q * 0.6, y + Math.sin(a) * q * 0.5, ex, ey); g.stroke(); }
    kreis(g, x, y, 5.5, stern ? '#5b6670' : '#8f3324'); linie(g, INK, 2.5, [x, y + 4], [x, y + 17]); kreis(g, x, y + 24, 8.5, '#34343c'); kreis(g, x - 2.6, y + 21, 2.4, '#868692');
  }
  B.gang = (S, t) => {
    const G = S.gang, F = G.F, s = B.s, W = B.W, ph = B.feld, ho = B.H - ph, h = hausbild(F), fokus = B.oben + 26 + (ho - B.oben) * 0.4; let kam = Math.max(-150 * s - B.oben * 0.4, Math.min((G.y + (G.zy - G.y) * 0.25) * s - fokus, F.h * s + 10 - ho)); if (S.kam == null) S.kam = kam; S.kam += (kam - S.kam) * 0.22; if (S.beben > 0) S.kam += Math.sin(t * 70) * S.beben * 5; kam = S.kam;
    if (kam < 0) { himmel(); schneien(t, B.H); } c.save(); c.translate(W / 2, -kam); c.scale(s, s); const a = Math.max(0, Math.floor(kam / s / 10) - 1), z = Math.min(F.mitte.length - 1, Math.ceil((kam + ho) / s / 10) + 1), q0 = Math.max(-60, kam / s), q1 = Math.min(F.h + 10, (kam + ho) / s), kk = h.e.width / h.bw;
    if (kam < 60 * s) B.kehrer(c, F.mitte[0] - F.breite[0] / 2 - 24, 16, 2, S.modus === 'runde' ? S.cur : 0, 0.3 + Math.sin(t * 3) * 0.2, 1);
    c.drawImage(h.e, 0, (q0 + 60) * kk, h.e.width, (q1 - q0) * kk, -h.bw / 2, q0, h.bw, q1 - q0);
    if (kam < 60 * s) { linie(c, '#e9dcb4', 3, [F.mitte[0] - F.breite[0] / 2 + 4, -28], [F.mitte[0], -26]); }
    const p = seil(F, G.x, G.y); linie(c, '#4c2f1b', 5, ...p); linie(c, '#e9dcb4', 2.8, ...p); besen(c, G, t); russ(c, F, 1, 1, R.DICK, a, z); for (const d of F.dinge) if (d.y > q0 - 30 && d.y < q1 + 30) ding(c, F, d, 1, 1, 1, t);
    for (const f of G.fall) { if (f.y < q0 - 10 || f.y > q1 + 20) continue; const w = R.klemm(f.x, R.wand(F, Math.min(f.y, F.h), 0) + 4, R.wand(F, Math.min(f.y, F.h), 1) - 4); f.x += (R.an(F, F.mitte, Math.min(f.y, F.h)) + (f.s - 0.5) * 34 - f.x) * 0.04; if (f.ziegel) { c.save(); c.translate(w, f.y); c.rotate(f.y / 40); kasten(c, -9, -6, 18, 12, 2, '#e4683f'); c.restore(); } else { const r = f.g ? 5.2 : 3.4; c.save(); c.translate(w, f.y); c.rotate(f.s * 6 + f.y / 60); viel(c, f.g ? '#3b4f66' : RUSS, [-r, -r * 0.6], [r * 0.4, -r], [r, r * 0.3], [-r * 0.2, r]); c.restore(); } }
    for (const q of S.staub) { c.globalAlpha = q.a * 0.5; kreis(c, q.x, q.y, q.r, q.f || '#2a262c'); } c.globalAlpha = 1; for (const x of S.texte) { c.globalAlpha = Math.min(1, x.a * 2); c.font = '22px Kavoon'; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = INK; const tx = R.klemm(x.x, -h.bw / 2 + 62, h.bw / 2 - 62), ty = x.y - (1.6 - x.a) * 26; c.strokeText(x.t, tx, ty); c.fillStyle = x.f || GOLD; c.fillText(x.t, tx, ty); } c.globalAlpha = 1; c.restore();
    // Zeit als brennende Lunte
    const ty = B.oben + 12, rest = Math.max(0, 1 - G.t / G.zeit), tw = W - 32; linie(c, 'rgba(23,21,26,.75)', 12, [16, ty], [16 + tw, ty]); if (rest > 0) { linie(c, rest < 0.25 ? '#e8432e' : '#e9dcb4', 6, [16, ty], [16 + tw * rest, ty]); if (G.los) { const f = 5 + Math.sin(t * 30) * 1.5; kreis(c, 16 + tw * rest, ty, f + 3, '#ff7a1a'); kreis(c, 16 + tw * rest, ty, f - 1, '#ffe08a'); } }
    // Ofen unten
    const y = B.H - ph; c.fillStyle = KACHEL; c.fillRect(0, y, W, ph); c.strokeStyle = KACHEL2; c.lineWidth = 2; c.beginPath(); for (let x = W / 2 % 36; x < W; x += 36) { c.moveTo(x, y); c.lineTo(x, B.H); } for (let q = y + 36; q < B.H; q += 36) { c.moveTo(0, q); c.lineTo(W, q); } c.stroke(); c.fillStyle = '#3f927f'; c.fillRect(0, y - 4, W, 11);
    const mx = W / 2 + F.mitte[F.mitte.length - 1] * s; c.fillStyle = INK; c.fillRect(mx - 34 * s, y - 4, 68 * s, 11); const fw = W - B.knopf - 30, fh = ph - 32 - B.fuss; kasten(c, 10, y + 16, fw + 8, fh + 8, 11, INK); const voll = F.ofen / F.band[0]; ofenfenster(14, y + 20, fw, fh, F, voll > 1 ? 2 : 0, t);
    const max = F.band[1] * 1.08, ym = y + 20 + fh - F.band[0] / max * fh; c.font = '700 13px "Familjen Grotesk"'; c.textAlign = 'left'; c.fillStyle = INK; if (F.ofen < F.band[0] * 0.82) c.fillText('sicher bis hier', 22, ym + 15); c.fillText('kann puffen', 22, Math.min(ym - 5, (ym + y + 20 + fh - F.band[1] / max * fh) / 2 + 5));
    if (S.wolke) wolke(S.wolke, t);
  };
  const BALLEN = Array.from({ length: 40 }, (_, i) => { const z = R.wuerfel(i + 300); return [z(), z(), 0.13 + z() * 0.16, z()]; });
  function wolke(a, t) { const { W, H } = B, d = Math.max(W, H * 0.6); for (const [x, y, r, p] of BALLEN) { const q = R.klemm(a * 1.9 - (1 - y) * 0.55 - p * 0.15, 0, 1); if (q <= 0) continue; const k = 1 - Math.pow(1 - q, 3); kreis(c, W / 2 + (x - 0.5) * W * 1.25 * k + Math.sin(t * 2 + p * 9) * 4, H - (1 - y) * H * 1.05 * k, d * r * (0.4 + k), p < 0.3 ? '#2c282f' : p < 0.6 ? '#201d23' : RUSS); }
    if (a > 0.72) { const zu = t % 1.7 < 0.13 ? 0.12 : 1, y = H * 0.27; for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(W / 2 + s * 27, y, 17, 20 * zu, 0, 0, TAU); c.fill(); if (zu === 1) kreis(c, W / 2 + s * 27 + Math.sin(t * 1.6) * 6, y + 2, 7, INK); } } }

  // ---------- Gesichter und Zeichen für die Knöpfe ----------
  const EXTRA = ['<path d="M10 25q3-4 6 0 3-4 6 0-2 4-6 1-4 3-6-1z" fill="#5b3216"/>', '<g fill="none" stroke="#17151a" stroke-width="1.7"><circle cx="11.500" cy="19" r="4"/><circle cx="20.500" cy="19" r="4"/></g>', '<path d="M7 21q0 11 9 11t9-11q-3 4-9 4t-9-4z" fill="#d8722c"/>', '<path d="M5 17q-3 7 0 12l3-1V16zM27 17q3 7 0 12l-3-1V16z" fill="#7a4a1c"/>', '<g fill="#e0705a"><circle cx="8.500" cy="23" r="2.300"/><circle cx="23.500" cy="23" r="2.300"/></g><path d="M7 14l-3 5M25 14l3 5" stroke="#f1c232" stroke-width="3"/>', '<circle cx="20.500" cy="19" r="4" fill="none" stroke="#e6a800" stroke-width="1.700"/><path d="M24 21l1 8" stroke="#e6a800" stroke-width="1.200"/>'];
  B.gesicht = (i, ruß = 0) => `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="20" r="11" fill="#e9b48c"/>${ruß > 0 ? '<path d="M6 22q3-3 6 0t-2 5q-4 0-4-5z" fill="#17151a" opacity=".8"/>' : ''}${ruß > 1 ? '<path d="M18 23q5-4 8-1-1 7-6 7-4-2-2-6z" fill="#17151a" opacity=".8"/>' : ''}${ruß > 2 ? '<path d="M6 14h20v6q-10 4-20 0z" fill="#17151a" opacity=".8"/><circle cx="12" cy="19" r="2.600" fill="#fff"/><circle cx="20" cy="19" r="2.600" fill="#fff"/>' : ''}<circle cx="12" cy="19" r="1.500" fill="#17151a"/><circle cx="20" cy="19" r="1.500" fill="#17151a"/>${EXTRA[i]}<path d="M12.500 ${i === 0 ? 28 : 26.500}q3.500 2.500 7 0" fill="none" stroke="#17151a" stroke-width="1.600" stroke-linecap="round"/><path d="M5 14q0-10 11-10t11 10z" fill="#fff"/><path d="M4 12.500h24v3H4z" fill="#d5cfbf"/></svg>`;
  B.BESEN = {
    borste: '<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#c98f2c" stroke-width="2.600" stroke-linecap="round"><path d="M16 16L3 13M16 16L4 19M16 16L7 7M16 16L8 24M16 16L13 3M16 16L19 3M16 16L25 7M16 16L29 13M16 16L28 19M16 16L24 24M16 16L16 28"/></g><circle cx="16" cy="16" r="4" fill="#8f3324"/></svg>',
    stern: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2l3 9 8-5-5 8 9 2-9 3 5 8-8-5-3 9-3-9-8 5 5-8-9-3 9-2-5-8 8 5z" fill="#8795a1"/><circle cx="16" cy="16" r="4" fill="#3b444d"/></svg>',
  };
  B.KNOPF = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#d99a14"/><circle cx="16" cy="16" r="10" fill="#f6c33b"/><g fill="#8a5c05"><circle cx="13" cy="13" r="1.800"/><circle cx="19" cy="13" r="1.800"/><circle cx="13" cy="19" r="1.800"/><circle cx="19" cy="19" r="1.800"/></g></svg>';
  B.feld = 132; B.knopf = 116; B.fuss = 0; B.c = c; window.Bild = B;
})();
