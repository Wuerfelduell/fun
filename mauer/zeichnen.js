/* Alles, was auf die Leinwand kommt: Garten, Mauer, Blümchen, Hammer. Kennt keine Spielregeln. */
(function () {
  'use strict';
  const INK = '#12291d', MOERTEL = '#ddd8c9';
  const cv = document.getElementById('bild'), c = cv.getContext('2d');
  const B = { vw: 0, vh: 0, oben: 60, unten: 180, U: 20, RH: 31, ox: 0, oy: 0, cam: { x: 0, y: 0, z: 1 }, ziel: { x: 0, y: 0, z: 1 } };
  let grund = null, wand = null, dpr = 1;
  const zufall = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

  /* Zeichen der Spieler und Werkzeuge, alle in einem Feld von 24 × 24 */
  B.MARKEN = ['M12 20.500C5 15.500 2.500 12 2.500 8.500a4.700 4.700 0 0 1 9.500-1.500 4.700 4.700 0 0 1 9.500 1.500c0 3.500-2.500 7-9.500 12z', 'M12 2l3 6.700 7.300.8-5.400 5 1.500 7.200L12 18l-6.400 3.700 1.500-7.200-5.400-5 7.300-.8z', 'M3 19V6.500l5 4.500 4-7.500 4 7.500 5-4.500V19z', 'M4 20C3 9 9 3 21 3c0 12-6 18-14.500 15.500L14 11l-9 9z', 'M14 1.500L4 13.500h6.500L9 22.500l11-13h-7z', 'M2 5.500l5 4C9 7 11.500 6 14 6c4 0 7 3.500 8.500 6-1.500 2.500-4.500 6-8.500 6-2.500 0-5-1-7-3.500l-5 4 2-6.500z'];
  B.ZEUG = { samen: 'M12 21v-9M12 13C12 8 8.500 6 4 6c0 5 3 7 8 7zM12 11c0-4 3-7 8-7 0 5-3 7.500-8 7.500', rupfen: 'M8.500 8L20 19M8.500 16L20 5M6 9.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 20.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', kelle: 'M3.500 20.500L14 17 7 10zM11 13.500l3-3 .5-3 5-5M17 5l3 3', schnur: 'M4 5h16M4 19h16M7 5v14M17 5v14M7 9l10 3M7 13l10 3M17 16c3 0 4 2 4 5' };
  const MP = B.MARKEN.map(p => new Path2D(p)), ZP = Object.fromEntries(Object.entries(B.ZEUG).map(([k, p]) => [k, new Path2D(p)]));
  const TON = ['#c65b3c', '#b94f33', '#d06a46', '#bd5638'];

  // ---------- Größe und Kamera ----------
  B.groesse = (w) => {
    wand = w || wand; dpr = Math.min(3, devicePixelRatio || 1); B.vw = innerWidth; B.vh = innerHeight; cv.width = Math.round(B.vw * dpr); cv.height = Math.round(B.vh * dpr);
    if (wand) {
      const hoch = B.vh - B.oben - B.unten, boden = 34;
      B.U = Math.min((B.vw - 20) / wand.W, (hoch - boden - 8) / (wand.H * 1.5), 34); B.RH = B.U * Math.min(1.62, (hoch - boden - 8) / (wand.H * B.U)); B.ox = (B.vw - wand.W * B.U) / 2;
      B.oy = B.vh - B.unten - boden - Math.max(0, (hoch - boden - wand.H * B.RH) * 0.3);
    }
    garten(); B.heim(true);
  };
  B.heim = (sofort) => { B.ziel = { x: B.vw / 2, y: B.vh / 2, z: 1 }; if (sofort) B.cam = { ...B.ziel }; };
  B.nah = (b) => { const [x, y] = B.ort(b.x + b.n / 2, b.y + 0.5), z = Math.max(1.6, Math.min(3.4, B.vw * 0.6 / (b.n * B.U))), m = (B.oben + B.vh - B.unten) / 2 + 58; B.ziel = { x: x, y: y - (m - B.vh / 2) / z, z }; };
  B.ort = (x, y) => [B.ox + x * B.U, B.oy - y * B.RH];
  /** Bildschirm nach Mauer: [x in Viertelsteinen, y in Schichten] */
  B.zurueck = (sx, sy) => { const k = B.cam, x = (sx - B.vw / 2) / k.z + k.x, y = (sy - B.vh / 2) / k.z + k.y; return [(x - B.ox) / B.U, (B.oy - y) / B.RH]; };
  B.hin = (x, y) => { const k = B.cam, p = B.ort(x, y); return [(p[0] - k.x) * k.z + B.vw / 2, (p[1] - k.y) * k.z + B.vh / 2]; };

  // ---------- Hintergrund, einmal gemalt ----------
  function garten() {
    grund = document.createElement('canvas'); const s = Math.min(2, dpr), W = B.vw + 80, H = B.vh + 80; grund.width = W * s; grund.height = H * s; const g = grund.getContext('2d'), r = zufall(5); g.scale(s, s);
    const boden = B.oy + 40, himmel = B.oben + 64; g.fillStyle = '#c9e9e4'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff'; for (const [x, y, b] of [[W * 0.2, himmel * 0.62, 38], [W * 0.78, himmel * 0.45, 52]]) for (let i = -2; i < 3; i++) { g.beginPath(); g.ellipse(x + i * b * 0.36, y - (2 - Math.abs(i)) * 5, b * 0.34, 10 + (2 - Math.abs(i)) * 4, 0, 0, 7); g.fill(); }
    g.fillStyle = '#184a35'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 26; x += 26) g.arc(x, himmel + (r() - 0.5) * 9, 19, Math.PI, 0); g.lineTo(W, H); g.fill();
    const gruen = ['#1d5640', '#22624a', '#164330', '#2a7052', '#1a4d39'];
    for (let i = 0; i < W * (boden - himmel) / 95; i++) { const x = r() * W, y = himmel - 8 + r() * (boden - himmel + 20), a = r() * 6.28, l = 6 + r() * 6; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = gruen[i % 5]; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * 0.7, l, 0); g.quadraticCurveTo(0, l * 0.7, -l, 0); g.fill(); g.restore(); }
    g.fillStyle = '#76b04e'; g.fillRect(0, boden - 6, W, H); g.fillStyle = '#8bc25c'; for (let x = 0; x < W; x += 7) { const h = 6 + r() * 9; g.beginPath(); g.moveTo(x - 4, boden - 4); g.lineTo(x + (r() - 0.5) * 6, boden - 4 - h); g.lineTo(x + 4, boden - 4); g.fill(); }
    g.fillStyle = '#609a3e'; for (let i = 0; i < 90; i++) { const x = r() * W, y = boden + 6 + r() * (H - boden); g.fillRect(x, y, 2, 5); }
  }

  // ---------- Bausteine ----------
  function rund(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }
  B.farbe = (b) => b.art === 'S' ? '#aeb2ad' : b.p >= 0 ? B.farben[b.p] : TON[(b.x * 7 + b.y * 3 + b.n) % 4];
  function ziegel(b, x, y, w, h, u) {
    const f = B.farbe(b), r = u * 0.14, d = Math.max(1.2, u * 0.08);
    c.fillStyle = mix(f, '#12291d', 0.3); rund(x, y, w, h, r); c.fill(); c.fillStyle = f; rund(x, y, w, h - d * 1.3, r); c.fill();
    c.fillStyle = mix(f, '#ffffff', 0.38); rund(x + u * 0.16, y + u * 0.13, w - u * 0.32, d, d); c.fill();
    if (b.art === 'S') { c.fillStyle = '#969b96'; const q = zufall(b.x + 3); for (let i = 0; i < b.n * 3; i++) { c.beginPath(); c.arc(x + u * 0.3 + q() * (w - u * 0.6), y + h * (0.3 + q() * 0.5), u * 0.05, 0, 7); c.fill(); } return; }
    if (b.p >= 0 && b.p < 6 && b.n > 1) { const s = h * 0.5 / 24; c.save(); c.translate(x + w / 2 - 12 * s, y + h * 0.5 - 12 * s); c.scale(s, s); c.fillStyle = mix(f, '#12291d', 0.42); c.fill(MP[b.p]); c.restore(); }
    else if (b.p < 0 || b.p > 5) { const q = zufall(b.x * 13 + b.y * 71 + 1); c.fillStyle = mix(f, '#12291d', 0.16); for (let i = 0; i < b.n * 2; i++) { c.beginPath(); c.ellipse(x + u * 0.3 + q() * (w - u * 0.6), y + h * (0.32 + q() * 0.42), u * 0.09, u * 0.05, 0, 0, 7); c.fill(); } }
  }
  function kasten(x, y, w, h, u, t) {
    c.fillStyle = '#8a5a2e'; rund(x, y, w, h, u * 0.1); c.fill(); c.fillStyle = '#b57c44'; rund(x + u * 0.1, y + u * 0.08, w - u * 0.2, h - u * 0.22, u * 0.08); c.fill();
    const X = x + w / 2, Y = y + h * 0.48, r = h * 0.33; c.fillStyle = '#2c1a0c'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill();
    const k = Math.sin(t * 0.9) > -0.3 ? 0 : 0.5; c.save(); c.beginPath(); c.arc(X, Y, r, 0, 7); c.clip(); c.fillStyle = '#4aa3d8'; c.beginPath(); c.arc(X, Y + r * (0.35 + k * 3), r * 0.8, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(X - r * 0.3, Y + r * (0.2 + k * 3), r * 0.2, 0, 7); c.arc(X + r * 0.3, Y + r * (0.2 + k * 3), r * 0.2, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(X - r * 0.28, Y + r * (0.22 + k * 3), r * 0.1, 0, 7); c.arc(X + r * 0.28, Y + r * (0.22 + k * 3), r * 0.1, 0, 7); c.fill(); c.fillStyle = '#ffb52e'; c.beginPath(); c.moveTo(X - r * 0.2, Y + r * (0.42 + k * 3)); c.lineTo(X + r * 0.2, Y + r * (0.42 + k * 3)); c.lineTo(X, Y + r * (0.78 + k * 3)); c.fill(); c.restore();
  }
  const BLATT = ['#ffffff', '#ffd9ea', '#fff1b8', '#e3d6ff'];
  /** Ein Mauerblümchen. (x, y): Fuß in der Fuge, s: Höhe, g: 0 bis 1 gewachsen, laune: 'scheu', 'froh' oder 'frech' */
  B.blume = (x, y, s, g, t, nr, laune = 'scheu', k = c) => {
    if (g <= 0) return; const w = Math.sin(t * 1.4 + nr * 2.1) * 0.13, e = g < 1 ? g * (1 + 0.5 * Math.sin(g * Math.PI)) : 1, r = zufall(nr * 31 + 7), neig = (r() - 0.5) * 0.7 + w; k.save(); k.translate(x, y); k.scale(e, e); k.lineCap = 'round';
    const hx = Math.sin(neig) * s * 0.7, hy = -Math.cos(neig) * s * 0.7; k.strokeStyle = '#2f8f45'; k.lineWidth = s * 0.085; k.beginPath(); k.moveTo(0, 0); k.quadraticCurveTo(-hx * 0.4, hy * 0.5, hx, hy); k.stroke();
    k.fillStyle = '#46ad58'; for (const q of [-1, 1]) { k.save(); k.translate(0, -s * 0.12); k.rotate(q * 1.1 + w); k.beginPath(); k.moveTo(0, 0); k.quadraticCurveTo(-s * 0.13, -s * 0.2, 0, -s * 0.36); k.quadraticCurveTo(s * 0.13, -s * 0.2, 0, 0); k.fill(); k.restore(); }
    k.translate(hx, hy); k.rotate(neig * 0.8); const R = s * 0.2, f = BLATT[nr % 4]; k.fillStyle = mix(f, '#12291d', 0.16); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; k.beginPath(); k.ellipse(Math.cos(a) * R * 1.32, Math.sin(a) * R * 1.32 + R * 0.12, R * 0.72, R * 0.46, a, 0, 7); k.fill(); }
    k.fillStyle = f; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; k.beginPath(); k.ellipse(Math.cos(a) * R * 1.3, Math.sin(a) * R * 1.3, R * 0.72, R * 0.44, a, 0, 7); k.fill(); }
    k.fillStyle = '#ffbe2e'; k.beginPath(); k.arc(0, 0, R, 0, 7); k.fill(); k.strokeStyle = k.fillStyle = INK; k.lineWidth = R * 0.16;
    if (laune === 'scheu') { for (const q of [-1, 1]) { k.beginPath(); k.arc(q * R * 0.4, -R * 0.12, R * 0.2, 0.2, Math.PI - 0.2); k.stroke(); } k.fillStyle = '#f58a5b'; k.beginPath(); k.arc(-R * 0.6, R * 0.3, R * 0.17, 0, 7); k.arc(R * 0.6, R * 0.3, R * 0.17, 0, 7); k.fill(); k.beginPath(); k.arc(0, R * 0.32, R * 0.18, 0.2, Math.PI - 0.2); k.stroke(); }
    else { for (const q of [-1, 1]) { k.beginPath(); k.arc(q * R * 0.38, -R * 0.16, R * 0.14, 0, 7); k.fill(); } k.beginPath(); k.arc(0, R * 0.12, R * 0.42, 0.25, Math.PI - 0.25); k.stroke(); if (laune === 'frech') { k.fillStyle = '#e8476a'; k.beginPath(); k.ellipse(R * 0.1, R * 0.62, R * 0.15, R * 0.22, 0, 0, 7); k.fill(); } }
    k.restore();
  };
  function schild(x, y, text, f, auf, s) { c.font = `600 ${s}px "Instrument Sans", system-ui, sans-serif`; const w = c.measureText(text).width + s; c.fillStyle = f; rund(x - w / 2, y - s * 0.8, w, s * 1.6, s * 0.8); c.fill(); c.fillStyle = auf; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + s * 0.05); }
  function hammer(x, y, hub, u) {
    c.save(); c.translate(x, y - hub); c.rotate(-hub / (u * 9)); c.fillStyle = '#a8703c'; rund(u * 0.2, -u * 1.02, u * 3.4, u * 0.34, u * 0.15); c.fill(); c.fillStyle = '#2c2f33'; rund(-u * 0.5, -u * 1.5, u, u * 1.5, u * 0.2); c.fill(); c.fillStyle = '#4b5157'; rund(-u * 0.38, -u * 1.42, u * 0.24, u * 1.3, u * 0.1); c.fill(); c.restore();
  }

  // ---------- Ein Bild ----------
  /* z: { t, dt, steine, blumen, plaetze, geist, klopf, zettel, texte, staub, schnur, markiere, frech } */
  B.bild = (z) => {
    const k = B.cam, q = Math.min(1, z.dt * 9), U = B.U, RH = B.RH; for (const a of ['x', 'y', 'z']) k[a] += (B.ziel[a] - k[a]) * q; const nah = Math.max(0, Math.min(1, (k.z - 1) / 0.6));
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const p = 0.35 * (k.z - 1) + 1; c.save(); c.translate(B.vw / 2, B.vh / 2); c.scale(p, p); c.translate(-B.vw / 2 - (k.x - B.vw / 2) * 0.8, -B.vh / 2 - (k.y - B.vh / 2) * 0.9); c.drawImage(grund, -40, 0, B.vw + 80, B.vh + 80); c.restore();
    c.translate(B.vw / 2, B.vh / 2); c.scale(k.z, k.z); c.translate(-k.x, -k.y); if (!wand) return;
    const w = wand, mm = U * (0.034 + 0.066 * nah);
    // Fundament und Schatten
    c.fillStyle = 'rgba(8,30,20,.3)'; rund(B.ox - U * 0.2, B.oy - 2, w.W * U + U * 0.9, U * 0.75, U * 0.3); c.fill(); c.fillStyle = '#b9b6a9'; rund(B.ox - U * 0.35, B.oy, w.W * U + U * 0.7, U * 0.5, U * 0.1); c.fill(); c.fillStyle = '#d3d0c3'; rund(B.ox - U * 0.35, B.oy, w.W * U + U * 0.7, U * 0.2, U * 0.1); c.fill();
    for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (w.fest(x, y)) { const [X, Y] = B.ort(x, y + 1), v = w.c[y][x] >= 0; c.fillStyle = v ? MOERTEL : 'rgba(214,240,224,.17)'; c.fillRect(X - (v ? 0.4 : 0), Y - (v ? 0.4 : 0), U + (v ? 0.8 : 0), RH + (v ? 0.8 : 0)); }
    // Plan: die Viertel als feine Striche, Sturz und Kasten als Umriss
    c.lineWidth = 1; for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (w.frei(x, y)) { const [X, Y] = B.ort(x, y + 1); c.fillStyle = 'rgba(255,255,255,.3)'; if (w.g[y][x] === '#') { c.fillRect(X, Y + RH * 0.8, 1, RH * 0.2); c.fillRect(X, Y, U, 1); } else { if (w.g[y][x - 1] !== w.g[y][x]) { let n = 1; while (w.g[y][x + n] === w.g[y][x]) n++; c.strokeStyle = 'rgba(255,255,255,.5)'; c.setLineDash([4, 4]); rund(X + 2, Y + 2, n * U - 4, RH - 4, 3); c.stroke(); c.setLineDash([]); } } }
    if (z.plaetze) { c.fillStyle = `rgba(255,255,255,${0.34 + 0.1 * Math.sin(z.t * 5)})`; const da = new Set(); for (const [x, y, n] of z.plaetze) for (let i = 0; i < n; i++) da.add((x + i) + ',' + y); for (const s of da) { const [x, y] = s.split(',').map(Number), [X, Y] = B.ort(x, y + 1); c.fillRect(X, Y + 1, U + 0.5, RH - 1); } }
    for (const n of z.zettel || []) if (n.art) { const [X, Y] = B.ort(n.x + 0.5, n.y + 0.5), s = U * 0.94; c.save(); c.translate(X, Y); c.rotate(-0.08); c.fillStyle = '#fff3a8'; c.fillRect(-s / 2, -s * 0.58, s, s * 1.16); c.fillStyle = '#e8d56a'; c.fillRect(-s / 2, -s * 0.58, s, s * 0.16); const m = s * 0.8 / 24; c.translate(-12 * m, -9.5 * m); c.scale(m, m); c.strokeStyle = INK; c.lineWidth = 2.6; c.lineCap = c.lineJoin = 'round'; c.stroke(ZP[n.art]); c.restore(); }
    // Schnur über der untersten offenen Schicht oder am Stein, der gerade geklopft wird
    const linie = (y, dick) => { const [, Y] = B.ort(0, y); c.strokeStyle = '#ff3f86'; c.lineWidth = dick; c.beginPath(); c.moveTo(B.ox - U * 0.7, Y); c.lineTo(B.ox + (w.W + 0.7) * U, Y); c.stroke(); };
    if (!z.klopf && z.schnur != null) linie(z.schnur + 1, 1.4);
    // Steine
    const F = U * 0.075; const mal = (b) => {
      if (b.ab) return; b.vl += (b.l - b.vl) * Math.min(1, z.dt * 26); b.vr += (b.r - b.vr) * Math.min(1, z.dt * 26); if (b.fall > 0) b.fall = Math.max(0, b.fall - z.dt * (b.art === '#' ? 5 : 1.6));
      const [X, Y] = B.ort(b.x, b.y + 1), W = b.n * U, f = b.fall ? b.fall * b.fall * (b.art === '#' ? U : Y + RH) : 0;
      if (b.art === 'N') { kasten(X + F, Y + F - f, W - 2 * F, RH - 2 * F, U, z.t + b.x); return; }
      const l = b.vl * mm, r = b.vr * mm; c.save(); if (b.vl > 0.5 || b.vr > 0.5) { c.fillStyle = MOERTEL; c.beginPath(); c.moveTo(X, Y + RH); c.lineTo(X, Y + RH - l - F); c.lineTo(X + W, Y + RH - r - F); c.lineTo(X + W, Y + RH); c.fill(); }
      c.translate(X + W / 2, Y + RH / 2 - (l + r) / 2 - f); c.rotate(Math.atan2(l - r, W)); ziegel(b, -W / 2 + F, -RH / 2 + F, W - 2 * F, RH - 2 * F, U); c.restore();
    };
    const vorn = z.klopf ? z.klopf.b : null; for (const b of w.st) if (b !== vorn && b.y < (vorn ? vorn.y : 99)) mal(b); if (vorn) { mal(vorn); for (const b of w.st) if (b !== vorn && b.y >= vorn.y) mal(b); }
    if (z.markiere) for (const b of w.st) if (!b.ab && z.markiere(b)) { const [X, Y] = B.ort(b.x, b.y + 1); c.strokeStyle = '#fff'; c.lineWidth = 2.5; rund(X + 1.5, Y + 1.5, b.n * U - 3, RH - 3, 4); c.stroke(); }
    // Der Stein, der noch in der Hand ist
    if (z.geist) {
      const g = z.geist, [X, Y] = B.ort(g.x, g.y + 1), W = g.n * U, h = Math.sin(z.t * 4) * 1.5 - U * 0.22; c.fillStyle = 'rgba(0,0,0,.3)'; rund(X + F, Y + F, W - 2 * F, RH - 2 * F, 3); c.fill(); ziegel({ ...g, art: '#' }, X + F, Y + F + h, W - 2 * F, RH - 2 * F, U); c.strokeStyle = '#fff'; c.lineWidth = 2; rund(X + F, Y + F + h, W - 2 * F, RH - 2 * F, U * 0.14); c.stroke();
      if (g.pr) { for (const e of g.pr.boese) { const [ex, ey] = B.ort(e[0], g.y); c.globalAlpha = 0.92; B.blume(ex, ey, U * 1.7, 1, z.t, e[0], 'frech'); c.globalAlpha = 1; }
        for (const e of g.pr.gut) { const [ex, ey] = B.ort(e, g.y); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex, ey, U * 0.4, 0, 7); c.fill(); c.strokeStyle = '#138a4e'; c.lineWidth = U * 0.13; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(ex - U * 0.18, ey); c.lineTo(ex - U * 0.04, ey + U * 0.15); c.lineTo(ex + U * 0.2, ey - U * 0.14); c.stroke(); } }
    }
    if (z.klopf && nah > 0) c.globalAlpha = 1 - 0.78 * nah; for (const f of z.blumen) { f.g = Math.min(1, f.g + z.dt * 1.8 * (f.tempo || 1)); const [X, Y] = B.ort(f.x, f.y); B.blume(X, Y + U * 0.1, U * 1.75, f.g, z.t, f.nr, z.frech ? 'froh' : 'scheu'); } c.globalAlpha = 1;
    // Klopfen: Schnur, Höhen, Hammer
    if (z.klopf) {
      const K = z.klopf, b = K.b, [X, Y] = B.ort(b.x, b.y + 1), W = b.n * U, s = 14 / k.z; linie(b.y + 1, 2.4 / k.z);
      if (K.zeigen) for (const [x, v] of [[X, b.l], [X + W, b.r]]) { const r = Math.round(v), ok = Math.abs(v) <= 1.05; schild(x + (x === X ? -1 : 1) * U * 0.62, Y + RH * 0.42, ok ? '✓' : r < 0 ? '−' + -r : '' + r, ok ? '#138a4e' : v < 0 ? '#b3261e' : '#fff', ok || v < 0 ? '#fff' : INK, s); if (b.n === 1) break; }
      if (K.hub != null) { const x = X + W * (K.s + 1) / 2, top = Y - (b.vl * (1 - K.s) + b.vr * (1 + K.s)) / 2 * mm; hammer(x, top - 1, K.hub * U * 0.1, U * 0.62); if (K.zahl) schild(x, top - U * 1.5 - K.hub * U * 0.1, `${Math.round(K.hub)} mm`, INK, '#fff', s * 1.15); }
    }
    for (const p of z.staub) { p.v += z.dt * 9; p.x += p.u * z.dt; p.y -= p.v * z.dt; p.a -= z.dt * 1.5; if (p.a > 0) { const [X, Y] = B.ort(p.x, p.y); c.globalAlpha = Math.min(1, p.a * 2); c.fillStyle = p.f; c.beginPath(); c.arc(X, Y, p.r * U, 0, 7); c.fill(); } } c.globalAlpha = 1;
    // Taler, die aufsteigen: immer in Bildschirmgröße
    c.setTransform(dpr, 0, 0, dpr, 0, 0); for (const n of z.texte) { n.a += z.dt; if (n.a < 0) continue; const [X, Y] = B.hin(n.x, n.y), e = Math.min(1, n.a * 6); c.globalAlpha = Math.max(0, Math.min(1, (1.7 - n.a) * 3)); c.save(); c.translate(Math.max(40, Math.min(B.vw - 40, X)), Math.max(B.oben + 20, Y - 14 - 26 * (1 - Math.exp(-n.a * 2)))); c.scale(e * (1.25 - 0.25 * e), e); c.font = '26px Caprasimo, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = n.boese ? '#8c1d18' : '#0d3a26'; c.strokeText(n.text, 0, 0); c.fillStyle = '#fff'; c.fillText(n.text, 0, 0); c.restore(); } c.globalAlpha = 1;
  };

  /** Titelbild: eine hohe Mauer, aus der ein großes Blümchen schaut */
  B.titel = (t, dt, unten) => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const W = B.vw, H = B.vh - unten + 40, u = Math.max(22, Math.min(38, W / 13)), h = u * 1.75, r = zufall(3), top = 0; c.fillStyle = MOERTEL; c.fillRect(0, 0, W, H);
    for (let y = 0; y * h < H; y++) for (let x = -1; x * 4 * u < W + 4 * u; x++) { const b = { x: x + 9, y: y * 3 + (r() > 0.5), n: 4, p: -1, art: '#' }; ziegel(b, x * 4 * u + (y % 2) * 2 * u + 2, top + y * h + 2, 4 * u - 4, h - 4, u); }
    const cx = W / 2, fy = H - 44, s = Math.min((H - 190) * 1.08, W * 0.78); if (s < 60) return;
    c.fillStyle = '#4a2015'; c.beginPath(); c.moveTo(cx - u * 2.6, fy + 4); for (const [a, b] of [[-1.7, -8], [-0.9, 2], [-0.2, -14], [0.6, 0], [1.4, -10], [2.7, 5], [1.5, 12], [0.4, 9], [-0.8, 15], [-1.7, 9]]) c.lineTo(cx + a * u, fy + b); c.fill();
    B.blume(cx, fy, s, 1, t * 0.8, 8, 'scheu');
    B.blume(cx - W * 0.34, fy - h * 0.1, s * 0.34, 1, t, 5, 'froh'); B.blume(cx + W * 0.36, fy - h * 0.9, s * 0.3, 1, t + 2, 3, 'froh');
  };
  window.Bild = B;
})();
