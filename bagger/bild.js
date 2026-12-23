/* Zeichnet alles auf die Leinwand. Gerechnet wird in Metern, Bild.lage() legt den Ausschnitt fest. */
(function () {
  'use strict';
  const R = Regeln, F = Figuren, { T, mix } = F, N = R.N, DX = R.DX, cv = document.getElementById('bild'), c = cv.getContext('2d');
  const FARBE = { humus: '#543341', sand: '#f0b352', kies: '#a3a0c4', lehm: '#cf6240', fels: '#4c5580', lose: '#9a6148' };
  let W = 0, H = 0, D = 1, S = 30, oben = 60, unten = 120, y0 = 300, zeit = 0;
  const K = { x: 6, y: 0, z: 1, zx: 6, zy: 0, zz: 1 };
  const muster = {}, teil = [], pop = [];

  /* ---- Bodenmuster: 128 Pixel sind 2,2 Meter ---- */
  function kachel(art) {
    const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), f = FARBE[art], r = R.zufall(art.length * 77 + art.charCodeAt(0)), hell = mix(f, '#ffffff', 0.17), dunkel = mix(f, T, 0.2); g.fillStyle = f; g.fillRect(0, 0, 128, 128);
    const um = (x, y, m, fn) => { for (const a of [-128, 0, 128]) for (const b of [-128, 0, 128]) if (x + a > -m && x + a < 128 + m && y + b > -m && y + b < 128 + m) { g.save(); g.translate(x + a, y + b); fn(); g.restore(); } };
    if (art === 'sand') for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? hell : dunkel; um(r() * 128, r() * 128, 4, () => { g.beginPath(); g.arc(0, 0, 1.3, 0, 7); g.fill(); }); }
    if (art === 'humus') for (let i = 0; i < 22; i++) { const l = 4 + r() * 6, w = r() * 6; g.strokeStyle = i % 3 ? hell : dunkel; g.lineWidth = 2; g.lineCap = 'round'; um(r() * 128, r() * 128, 14, () => { g.rotate(w); g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, 5, l, 0); g.stroke(); }); }
    if (art === 'lehm') for (let i = 0; i < 15; i++) { const l = 9 + r() * 14; g.strokeStyle = i % 2 ? hell : dunkel; g.lineWidth = 3; g.lineCap = 'round'; um(r() * 128, r() * 128, 30, () => { g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); }); }
    if (art === 'kies' || art === 'lose') for (let i = 0; i < (art === 'kies' ? 34 : 24); i++) { const a = 3 + r() * (art === 'kies' ? 6 : 4), w = r() * 3; g.fillStyle = [hell, dunkel, mix(f, '#ffffff', 0.32)][i % 3]; um(r() * 128, r() * 128, 12, () => { g.rotate(w); g.beginPath(); g.ellipse(0, 0, a, a * 0.7, 0, 0, 7); g.fill(); }); }
    if (art === 'fels') for (let i = 0; i < 9; i++) { const a = 12 + r() * 14, w = r() * 6; g.fillStyle = i % 2 ? mix(f, '#ffffff', 0.1) : mix(f, T, 0.16); um(r() * 128, r() * 128, 32, () => { g.rotate(w); g.beginPath(); g.moveTo(-a, a * 0.3); g.lineTo(-a * 0.2, -a * 0.7); g.lineTo(a, -a * 0.1); g.lineTo(a * 0.3, a * 0.6); g.fill(); }); }
    return k;
  }
  function stoff(art) { if (!muster[art]) { muster[art] = c.createPattern(kachel(art), 'repeat'); muster[art].setTransform(new DOMMatrix().scale(2.2 / 128)); } return muster[art]; }

  function mass() { D = Math.min(3, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  function lage(o, u, breite) { if (cv.width !== Math.round(innerWidth * D) || cv.height !== Math.round(innerHeight * D)) mass(); oben = o; unten = u; const h = H - o - u; S = Math.min(W / breite, h / 7.6); y0 = o + Math.max(4.7 * S, h * 0.54); }
  const X = x => W / 2 + (x - K.x) * S * K.z, Y = y => y0 + (y - K.y) * S * K.z;
  const hin = (x, y) => [X(x), Y(y)], her = (px, py) => [(px - W / 2) / S / K.z + K.x, (py - y0) / S / K.z + K.y];
  function kamera(x, y, z, sofort) { K.zx = x; K.zy = y; K.zz = z; if (sofort) { K.x = x; K.y = y; K.z = z; } }
  /* Beim Graben rückt das Bild näher heran, die Kante der Welt bleibt draußen. */
  function nahe(tx, ty) { const z = 1.42, hw = W / 2 / S / z, mitte = (oben + H - unten) / 2; const x = Math.max(Math.min(hw, 6), Math.min(Math.max(12 - hw, 6), tx)); kamera(x, Math.max(-0.4, ty * 0.75 - (mitte - y0) / S / z * 0.15), z); }

  const pfad = (o, u) => { c.beginPath(); c.moveTo(0, o(0)); for (let i = 0; i < N; i++) c.lineTo((i + 0.5) * DX, o(i)); c.lineTo(R.B, o(N - 1)); c.lineTo(R.B, u(N - 1)); for (let i = N - 1; i >= 0; i--) c.lineTo((i + 0.5) * DX, u(i)); c.lineTo(0, u(0)); c.closePath(); };
  function schichten(g, s, dunkel) {
    g.u.forEach((q, k) => { const vor = k ? g.u[k - 1].a : null, letzte = k === g.u.length - 1; pfad(i => Math.max(s[i], vor ? vor[i] : -9), i => Math.max(s[i], letzte ? 30 : q.a[i]) + (letzte ? 0 : 0.02)); c.fillStyle = stoff(q.art); c.fill(); if (dunkel) { c.fillStyle = 'rgba(42,20,52,.52)'; c.fill(); } });
    /* die Welt nach links und rechts weiterführen, falls das Bild breiter ist */
    for (const [a, b, i] of [[-20, 0.01, 0], [R.B - 0.01, 40, N - 1]]) g.u.forEach((q, k) => { const y = Math.max(s[i], k ? g.u[k - 1].a[i] : -9), z = k === g.u.length - 1 ? 30 : Math.max(s[i], q.a[i]); c.fillStyle = stoff(q.art); c.fillRect(a, y, b - a, z - y + 0.02); });
  }

  /* ---- Hintergrund ---- */
  function himmel(g, ansicht) {
    const nass = g.nass, a = nass ? '#8d97b8' : '#ffd2bd', b = nass ? '#c3c8d8' : '#fff0d8', v = c.createLinearGradient(0, 0, 0, y0); v.addColorStop(0, a); v.addColorStop(1, b); c.fillStyle = v; c.fillRect(0, 0, W, H);
    if (!nass) { c.fillStyle = '#fff7e6'; c.beginPath(); c.arc(W * 0.8, oben + 64, 25, 0, 7); c.fill(); }
    const huegel = (f, h, l, p) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, Y(-0.2) - h * (0.6 + 0.4 * Math.sin((x - (K.x - 6) * -6) / l + p))); c.lineTo(W, H); c.fill(); };
    huegel(nass ? '#a3abc4' : '#f7b9a2', S * 2.3, 71, 1); huegel(nass ? '#8890ae' : '#e8977f', S * 1.25, 47, 3.2);
    if (ansicht && !nass) { c.fillStyle = '#fff7e6'; c.globalAlpha = 0.75; for (let i = 0; i < 3; i++) { const x = ((zeit * (4 + i * 2) + i * 170) % (W + 140)) - 70, y = oben + 40 + i * 31; c.beginPath(); c.ellipse(x, y, 30, 9, 0, 0, 7); c.ellipse(x + 13, y - 7, 15, 10, 0, 0, 7); c.fill(); } c.globalAlpha = 1; }
  }
  /* Der hintere Rand der Grube: dort stehen Bagger, Kipper und Zuschauer. */
  const RAND = -0.42;
  function rand(nass) { c.fillStyle = nass ? '#5d7a55' : '#8fae54'; c.fillRect(-20, RAND, 60, 0.46); c.fillStyle = nass ? '#4d6848' : '#7a9a45'; c.fillRect(-20, RAND, 60, 0.07); }
  function zuschauer(l, cur) { l.forEach((i, k) => { const x = 6 + (k - (l.length - 1) / 2) * Math.min(1.7, 9.6 / l.length), h = Math.abs(Math.sin(zeit * 1.6 + i * 1.9)) * 0.08; if (i === cur) return; c.drawImage(F.b.maul[i], x - 0.42, RAND - 0.72 - h, 0.84, 0.84); c.fillStyle = '#6b4350'; c.beginPath(); c.ellipse(x, RAND + 0.05, 0.62, 0.17, 0, Math.PI, 0); c.fill(); }); }

  /* ---- Bagger: Spitze (x, y) in der Welt, seite 1 = er schaut nach rechts, rolle = wie weit der Löffel eingedreht ist ---- */
  const L1 = 3, L2 = 2.45;
  const glied = (ax, ay, bx, by, a, b) => { const w = Math.atan2(by - ay, bx - ax), nx = -Math.sin(w), ny = Math.cos(w); c.beginPath(); c.moveTo(ax + nx * a, ay + ny * a); c.lineTo(bx + nx * b, by + ny * b); c.lineTo(bx - nx * b, by - ny * b); c.lineTo(ax - nx * a, ay - ny * a); c.closePath(); c.fill(); };
  const LOEFFEL = { tief: [[-0.1, 0], [0.24, -0.02], [0.6, 0.2], [0.68, 0.52], [0.42, 0.74], [0.04, 0.74], [0.02, 0.62], [0.24, 0.5]], glatt: [[-0.1, 0], [0.24, -0.02], [0.56, 0.3], [0.86, 0.66], [0.8, 0.78], [0.0, 0.76], [0, 0.68], [0.34, 0.54]] };
  function bagger(b) {
    const f = F.C[b.i], d2 = mix(f, T, 0.32), h2 = mix(f, '#ffffff', 0.35), u = b.dreh, sp = b.seite, by = RAND + 0.2; c.lineJoin = 'round';
    c.save(); c.translate(b.mx, by);
    c.fillStyle = 'rgba(42,20,52,.25)'; c.beginPath(); c.ellipse(0, 0.02, 1.7, 0.13, 0, 0, 7); c.fill();
    c.fillStyle = T; c.beginPath(); c.roundRect(-1.45, -0.62, 2.9, 0.62, 0.31); c.fill(); c.fillStyle = '#6d6378'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(-1.08 + k * 0.54, -0.31, 0.17, 0, 7); c.fill(); }
    c.strokeStyle = '#6d6378'; c.lineWidth = 0.05; c.setLineDash([0.13, 0.13]); c.lineDashOffset = -b.mx; c.beginPath(); c.moveTo(-1.1, -0.59); c.lineTo(1.1, -0.59); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#6d6378'; c.fillRect(-0.5, -0.76, 1, 0.16);
    c.translate(0, -0.72 + Math.sin(zeit * 40) * 0.008); c.scale(u || 0.01, 1);
    c.fillStyle = d2; c.beginPath(); c.roundRect(-1.62, -1, 0.7, 1, [0.3, 0.05, 0.05, 0.2]); c.fill();
    c.fillStyle = f; c.beginPath(); c.moveTo(-1.2, 0); c.lineTo(-1.2, -1.05); c.lineTo(-0.1, -1.05); c.lineTo(0.1, -0.7); c.lineTo(1.1, -0.7); c.lineTo(1.1, 0); c.fill();
    c.fillStyle = d2; for (let k = 0; k < 3; k++) c.fillRect(-1.02, -0.86 + k * 0.17, 0.5, 0.08); c.fillStyle = T; c.fillRect(-0.95, -1.42, 0.14, 0.4);
    c.fillStyle = f; c.beginPath(); c.roundRect(-0.28, -1.95, 1.28, 1.95, [0.18, 0.34, 0.05, 0.05]); c.fill(); c.fillStyle = '#e9f6ff'; c.beginPath(); c.roundRect(-0.15, -1.8, 1.02, 1.12, [0.1, 0.24, 0.05, 0.05]); c.fill();
    c.save(); c.beginPath(); c.roundRect(-0.15, -1.8, 1.02, 1.12, [0.1, 0.24, 0.05, 0.05]); c.clip(); if (u < 0) { c.translate(0.36, 0); c.scale(-1, 1); c.translate(-0.36, 0); } c.drawImage(F.b.maul[b.i], -0.13, -1.7 + Math.abs(Math.sin(zeit * 9)) * 0.03 * (b.last || 0), 1, 1); c.restore();
    c.fillStyle = h2; c.fillRect(-0.22, -0.58, 1.16, 0.09); c.restore();
    /* Arm */
    const fx = b.mx + 0.72 * u, fy = by - 1.55, w = (b.rolle || 0) * 1.9 * -sp, lo = b.ger === 'hammer' ? [0, 1.02] : [0.04 * sp, 0.74], px = b.x - (lo[0] * Math.cos(w) - lo[1] * Math.sin(w)), py = b.y - (lo[0] * Math.sin(w) + lo[1] * Math.cos(w));
    let dx = px - fx, dy = py - fy, e = Math.hypot(dx, dy); const l = Math.max(1, e / (L1 + L2 - 0.05)), a1 = L1 * l, a2 = L2 * l; e = Math.max(e, 0.75); const k = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + e * e - a2 * a2) / (2 * a1 * e)))), g = Math.atan2(dy, dx) - k * Math.sign(dx || sp), ex = fx + Math.cos(g) * a1, ey = fy + Math.sin(g) * a1;
    const mxx = fx + (ex - fx) * 0.48 + (ey - fy) * 0.13 * Math.sign(dx || sp), myy = fy + (ey - fy) * 0.48 - Math.abs(ex - fx) * 0.13;
    c.strokeStyle = '#d9dbe6'; c.lineWidth = 0.09; c.beginPath(); c.moveTo(fx + 0.15 * u, fy + 0.5); c.lineTo(mxx, myy); c.moveTo(mxx, myy - 0.2); c.lineTo(ex, ey - 0.12); c.stroke();
    c.fillStyle = d2; glied(ex, ey, px, py, 0.19, 0.11); c.fillStyle = f; glied(fx, fy, mxx, myy, 0.17, 0.25); glied(mxx, myy, ex, ey, 0.25, 0.16); c.beginPath(); c.arc(mxx, myy, 0.25, 0, 7); c.fill(); c.fillStyle = T; for (const [x, y, r] of [[fx, fy, 0.15], [ex, ey, 0.14], [px, py, 0.12]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    /* Löffel oder Meißel */
    c.save(); c.translate(px, py); c.rotate(w); c.scale(sp, 1);
    if (b.ger === 'hammer') { const s = b.schlag ? Math.sin(zeit * 90) * 0.05 : 0; c.fillStyle = '#6d6378'; c.beginPath(); c.roundRect(-0.19, -0.05, 0.38, 0.6, 0.06); c.fill(); c.fillStyle = f; c.fillRect(-0.19, 0.12, 0.38, 0.12); c.fillStyle = T; c.beginPath(); c.moveTo(-0.08, 0.5 + s); c.lineTo(0.08, 0.5 + s); c.lineTo(0.08, 0.86 + s); c.lineTo(0, 1.02 + s); c.lineTo(-0.08, 0.86 + s); c.fill(); }
    else {
      const p = LOEFFEL[b.ger]; if (b.fuell > 0.02) { const q = b.fuell; c.fillStyle = FARBE[b.stoff] || FARBE.lose; c.beginPath(); c.moveTo(0.05, 0.7); c.quadraticCurveTo(0.12 - 0.34 * q, 0.42, 0.06, 0.08); c.lineTo(0.4, 0.2); c.lineTo(0.45, 0.6); c.fill(); }
      c.fillStyle = '#6d6378'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); c.fillStyle = '#8f879c'; c.beginPath(); p.slice(1, 5).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineTo(0.36, 0.5); c.fill();
      if (b.ger === 'tief') { c.fillStyle = T; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0.03 + k * 0.13, 0.64); c.lineTo(-0.02 + k * 0.13, 0.82); c.lineTo(0.14 + k * 0.13, 0.72); c.fill(); } } else { c.fillStyle = h2; c.fillRect(0, 0.7, 0.8, 0.07); }
      (b.gef || []).forEach((t, i) => c.drawImage(F.b.fund[t], -0.05 - 0.2 * i, -0.02, 0.62, 0.62));
    }
    c.restore();
  }
  function kipper(k) {
    const f = F.C[k.i], d2 = mix(f, T, 0.3); c.save(); c.translate(k.x, RAND + 0.12); c.scale(0.9, 0.9); c.fillStyle = T; c.fillRect(-1.7, -0.62, 3.6, 0.2);
    c.save(); c.translate(-1.6, -0.62); if (k.stoff) { c.fillStyle = FARBE[k.stoff] || FARBE.lose; c.beginPath(); c.moveTo(0.1, -0.7); c.quadraticCurveTo(1.1, -0.8 - 0.75 * k.fuell, 2.1, -0.7); c.fill(); } c.fillStyle = f; c.beginPath(); c.moveTo(-0.2, -0.85); c.lineTo(2.35, -0.85); c.lineTo(2.2, 0); c.lineTo(0.1, 0); c.fill(); c.fillStyle = d2; for (let i = 0; i < 4; i++) c.fillRect(0.3 + i * 0.5, -0.78, 0.09, 0.72); c.restore();
    c.fillStyle = f; c.beginPath(); c.roundRect(0.85, -1.75, 1.05, 1.32, [0.12, 0.3, 0.08, 0.08]); c.fill(); c.fillStyle = '#e9f6ff'; c.beginPath(); c.roundRect(1.2, -1.6, 0.6, 0.55, [0.05, 0.2, 0.05, 0.05]); c.fill(); for (const x of [-1.15, -0.45, 1.35]) { c.fillStyle = T; c.beginPath(); c.arc(x, -0.36, 0.37, 0, 7); c.fill(); c.fillStyle = '#b9b2c4'; c.beginPath(); c.arc(x, -0.36, 0.16, 0, 7); c.fill(); } c.restore();
  }

  /* ---- Plan: grünes Band, Feldwerte, Fahnen ---- */
  const text = (s, x, y, g, f, rand) => { c.save(); c.translate(x, y); c.scale(0.01, 0.01); c.font = `400 ${g * 100}px Bungee, Impact, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (rand) { c.strokeStyle = rand; c.lineWidth = g * 26; c.lineJoin = 'round'; c.strokeText(s, 0, 0); } c.fillStyle = f; c.fillText(s, 0, 0); c.restore(); };
  function planung(g) {
    const P = g.plan; for (let k = 0; k < P.felder; k++) { const [a, b] = g.spalten(k), w = g.fl[k]; c.beginPath(); for (let i = a; i <= b; i++) { const q = Math.min(b - 1, i); c.lineTo(i * DX + (i === a ? 0.025 : i === b ? -0.025 : 0), g.p[q] - R.TOL); } for (let i = b; i >= a; i--) { const q = Math.min(b - 1, i); c.lineTo(i * DX + (i === a ? 0.025 : i === b ? -0.025 : 0), g.p[q] + R.TOL); } c.closePath(); c.fillStyle = w >= 0 ? F.C[w] : '#4dff9a'; c.globalAlpha = w >= 0 ? 1 : 0.82; c.fill(); c.globalAlpha = 1; if (w >= 0) { c.lineWidth = 0.035; c.strokeStyle = T; c.stroke(); } }
    c.strokeStyle = '#fff'; c.lineWidth = 0.05; c.setLineDash([0.16, 0.12]); c.beginPath(); for (let i = R.sp(P.von + 0.01); i < R.sp(P.von + P.felder - 0.01); i++) c.lineTo((i + 0.5) * DX, g.p[i]); c.stroke(); c.setLineDash([]);
  }
  function werte(g) { for (let k = 0; k < g.plan.felder; k++) { const [a, b] = g.spalten(k); let y = 0; for (let i = a; i < b; i++) y = Math.max(y, g.p[i]); const x = g.plan.von + k + 0.5, w = g.fl[k], n = g.rohre.some(q => Math.abs(q.x - x) < 0.42 && Math.abs(q.y - y - 0.45) < 0.4); y += n ? 0.92 : 0.45; c.fillStyle = w >= 0 ? F.C[w] : 'rgba(42,26,46,.82)'; c.beginPath(); c.arc(x, y, 0.25, 0, 7); c.fill(); text(String(g.wert[k]), x, y + 0.02, 0.28, w >= 0 ? F.schrift(w) : '#fff'); if (w >= 0 && g.fl[k + 1] === w) text('+1', x + 0.5, y - 0.02, 0.2, '#fff', T); } }
  function fahnen(g, frisch) { g.fl.forEach((w, k) => { if (w < 0) return; const x = g.plan.von + k + 0.5, y = g.oben(R.sp(x)), h = frisch && frisch[k] != null ? Math.min(1, (zeit - frisch[k]) * 3) : 1; c.strokeStyle = T; c.lineWidth = 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 0.1); c.lineTo(x, y - 1.05 * h); c.stroke(); const wi = Math.sin(zeit * 5 + k) * 0.05; c.fillStyle = F.C[w]; c.beginPath(); c.moveTo(x, y - 1.05 * h); c.quadraticCurveTo(x + 0.3, y - 1.1 * h + wi, x + 0.66, y - 0.82 * h + wi); c.lineTo(x, y - 0.55 * h); c.fill(); }); }

  /* ---- Teilchen und aufsteigende Zahlen ---- */
  function brocken(x, y, art, n, w) { for (let i = 0; i < n && teil.length < 220; i++) teil.push({ x, y, vx: (Math.random() - 0.5) * (w || 2), vy: -Math.random() * (w || 2), r: 0.03 + Math.random() * 0.06, f: art[0] === '#' ? art : FARBE[art] || FARBE.lose, t: 0.8 + Math.random() * 0.4 }); }
  function zahl(x, y, s, gut, ab, hoch) { pop.push({ x, y, s, h: (hoch || 0) * 23, f: gut === 1 ? '#fff' : gut ? '#fff' : '#ff5a4d', t: -(ab || 0) }); }
  function teilchen(dt, g) { for (let i = teil.length - 1; i >= 0; i--) { const p = teil[i]; p.t -= dt; p.vy += 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const o = g.oben(R.sp(p.x)); if (p.t < 0 || (p.vy > 0 && p.y > o && p.y < o + 0.4)) { teil.splice(i, 1); continue; } c.fillStyle = p.f; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } }
  function zahlen(dt) { for (let i = pop.length - 1; i >= 0; i--) { const p = pop[i]; p.t += dt; if (p.t > 1.7) { pop.splice(i, 1); continue; } if (p.t < 0) continue; const a = Math.min(1, p.t * 7), [x, y] = hin(p.x, p.y); c.save(); c.translate(Math.max(90, Math.min(W - 90, x)), y - p.h - p.t * 14); c.scale(a, a); c.globalAlpha = Math.min(1, (1.7 - p.t) * 3); c.font = '400 19px Bungee, Impact, sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = T; c.strokeText(p.s, 0, 0); c.fillStyle = p.f; c.fillText(p.s, 0, 0); c.restore(); } }

  /* ---- Was tief unten wohnt. Reine Zierde, immer unter dem Plan ---- */
  function unten2(g) {
    let t = 0; for (let i = 0; i < N; i++) t = Math.max(t, g.p[i]); const y = Math.max(t + 1.75, 3.9), l = g.plan.seed % 2 ? 1 : -1, x = 6 + l * 1.9, rr = (a, b, w, h, q, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(a, b, w, h, q); c.fill(); };
    c.save(); c.translate(x, y); rr(-1.55, -0.95, 3.1, 1.75, 0.8, '#2f1d35'); rr(-1.42, -0.83, 2.84, 1.5, 0.68, '#6b4350'); c.fillStyle = '#ffdf9a'; c.globalAlpha = 0.28; c.beginPath(); c.moveTo(0.62, -0.4); c.lineTo(1.12, 0.66); c.lineTo(0.1, 0.66); c.fill(); c.globalAlpha = 1; rr(-1.2, 0.56, 2.4, 0.11, 0.05, '#d8452f');
    rr(0.59, -0.35, 0.06, 0.92, 0.02, '#2f1d35'); c.fillStyle = '#ffc93c'; c.beginPath(); c.moveTo(0.4, -0.3); c.lineTo(0.84, -0.3); c.lineTo(0.72, -0.58); c.lineTo(0.52, -0.58); c.fill(); rr(-0.95, -0.12, 1, 0.68, 0.2, '#35508f'); c.save(); c.translate(-0.45, 0.42); c.scale(1, 1 + Math.sin(zeit * 1.7) * 0.02); c.drawImage(F.b.oma, -0.42, -0.85, 0.84, 0.88); c.restore(); rr(-1.06, 0.12, 0.24, 0.46, 0.1, '#4967b0'); rr(-0.08, 0.12, 0.24, 0.46, 0.1, '#4967b0');
    rr(-0.78, 0.1, 0.66, 0.36, 0.03, '#fff6ec'); c.fillStyle = '#b9a59a'; for (let i = 0; i < 3; i++) c.fillRect(-0.7, 0.18 + i * 0.08, 0.22, 0.03), c.fillRect(-0.41, 0.18 + i * 0.08, 0.22, 0.03); rr(-0.3, -0.7, 0.42, 0.34, 0.03, '#ffc93c'); rr(-0.26, -0.66, 0.34, 0.26, 0.02, '#8fae54'); c.restore();
    /* ein Ammonit und ein Fischgerippe, für immer unerreicht */
    c.save(); c.translate(6 - l * 2.5, y - 0.35); c.strokeStyle = 'rgba(255,246,236,.6)'; c.lineCap = 'round'; c.lineWidth = 0.1; c.beginPath(); for (let a = 0; a < 15; a += 0.3) c.lineTo(Math.cos(a) * a * 0.034, Math.sin(a) * a * 0.034); c.stroke(); c.restore();
    c.save(); c.translate(6 - l * 3.3, y + 1.15); c.rotate(-0.25); c.strokeStyle = 'rgba(255,246,236,.55)'; c.lineCap = 'round'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.5, 0); c.lineTo(0.7, 0); for (let i = 0; i < 5; i++) { const h = 0.27 - Math.abs(i - 1.5) * 0.05; c.moveTo(-0.3 + i * 0.2, -h); c.lineTo(-0.22 + i * 0.2, h); } c.moveTo(0.9, -0.22); c.lineTo(0.7, 0); c.lineTo(0.9, 0.22); c.stroke(); c.fillStyle = 'rgba(255,246,236,.6)'; c.beginPath(); c.arc(-0.6, 0, 0.2, 0, 7); c.fill(); c.restore();
  }

  /* z: { g, b(agger), k(ipper), leute, cur, frisch, dunkel, ansicht, wahl, fontaene } */
  function male(z, dt) {
    zeit += dt; const g = z.g, q = 1 - Math.exp(-dt * 7); K.x += (K.zx - K.x) * q; K.y += (K.zy - K.y) * q; K.z += (K.zz - K.z) * q;
    c.setTransform(D, 0, 0, D, 0, 0); himmel(g, true); const wa = z.wackel ? Math.sin(zeit * 70) * 3 : 0; const welt = () => c.setTransform(D * S * K.z, 0, 0, D * S * K.z, D * (X(0) + wa), D * Y(0)); welt();
    rand(g.nass); zuschauer(z.leute || [], z.cur); if (z.k) kipper(z.k);
    schichten(g, g.g, true); if (z.hinten) bagger(z.b);
    for (const f of g.funde) if (f.da) { const r = R.FUND[f.t].r * 1.15; c.save(); c.translate(f.x, f.y); c.rotate(Math.sin(f.x * 7) * 0.5); c.drawImage(F.b.fund[f.t], -r, -r, 2 * r, 2 * r); c.restore(); }
    if (g.wasser != null) { pfad(i => Math.min(Math.max(g.wasser + Math.sin(i * 0.12 + zeit * 2) * 0.02, g.g[i]), g.oben(i)), i => g.oben(i) + 0.01); c.fillStyle = 'rgba(72,132,150,.55)'; c.fill(); }
    pfad(i => g.oben(i), i => g.s[i] + 0.02); c.fillStyle = stoff('lose'); c.fill(); schichten(g, g.s, false); unten2(g);
    /* Grasnarbe, wo noch niemand war */
    c.strokeStyle = g.nass ? '#5d7a55' : '#9dbd5c'; c.lineWidth = 0.13; c.lineCap = 'butt'; c.beginPath(); let an = false; for (let i = 0; i < N; i++) { if (g.s[i] < g.g[i] + 0.01 && g.l[i] < 0.02) { an ? c.lineTo((i + 1) * DX, g.g[i] + 0.04) : c.moveTo(i * DX, g.g[i] + 0.04); an = true; } else an = false; } c.stroke(); c.beginPath(); c.moveTo(-20, g.g[0] + 0.04); c.lineTo(0, g.g[0] + 0.04); c.moveTo(R.B, 0.04); c.lineTo(40, 0.04); c.stroke();
    /* Verfärbungen verraten, wo etwas liegt */
    for (const f of g.funde) if (f.da && g.oben(R.sp(f.x)) < f.y) { c.save(); pfad(i => g.s[i], () => 9); c.clip(); c.fillStyle = 'rgba(42,20,52,.2)'; const r = R.FUND.moped.r * 1.05; c.beginPath(); c.ellipse(f.x, f.y, r * 1.2, r, 0.3, 0, 7); c.fill(); c.fillStyle = 'rgba(42,20,52,.16)'; c.beginPath(); c.ellipse(f.x, f.y, r * 0.7, r * 0.55, 0.3, 0, 7); c.fill(); c.restore(); }
    planung(g); if (g.wasser != null) { pfad(i => Math.min(Math.max(g.wasser + Math.sin(i * 0.12 + zeit * 2) * 0.02, g.g[i]), g.oben(i)), i => g.oben(i)); c.fillStyle = 'rgba(72,132,150,.9)'; c.fill(); }
    if (!z.ohneWerte) werte(g); for (const r of g.rohre) { c.drawImage(F.b.rohr[r.t], r.x - 0.21, r.y - 0.21, 0.42, 0.42); if (r.kaputt) { c.strokeStyle = '#fff'; c.lineWidth = 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(r.x - 0.2, r.y - 0.2); c.lineTo(r.x + 0.2, r.y + 0.2); c.moveTo(r.x + 0.2, r.y - 0.2); c.lineTo(r.x - 0.2, r.y + 0.2); c.stroke(); } }
    if (g.band) { const x = g.plan.von + g.band.k, y = g.g[R.sp(x + 0.5)] - 0.55; for (const a of [0.04, 0.96]) { c.fillStyle = T; c.fillRect(x + a - 0.035, y - 0.1, 0.07, 0.75); } for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#e8392f'; c.fillRect(x + 0.04 + i * 0.1533, y, 0.1533, 0.2); } c.drawImage(F.b.maul[g.band.wer], x + 0.2, y - 0.62, 0.6, 0.6); }
    if (z.feldwahl) for (let k = 0; k < g.plan.felder; k++) if (g.fl[k] < 0) { const x = g.plan.von + k; c.fillStyle = `rgba(255,255,255,${0.2 + 0.12 * Math.sin(zeit * 6)})`; c.fillRect(x + 0.05, -1.2, 0.9, 5); }
    fahnen(g, z.frisch); if (z.b && !z.hinten) bagger(z.b); teilchen(dt, g);
    if (z.fontaene) { const q = z.fontaene; for (let i = 0; i < 3; i++) teil.push({ x: q.x, y: q.y - 0.1, vx: (Math.random() - 0.5) * 2.5, vy: -5 - Math.random() * 3, r: 0.06, f: q.f, t: 1.3 }); }
    c.setTransform(D, 0, 0, D, 0, 0);
    if (g.nass) { c.strokeStyle = 'rgba(255,255,255,.42)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * 97 + zeit * 90) % (W + 60) - 30, y = (i * 61 + zeit * 720) % (H - unten - oben + 30) + oben - 30; c.moveTo(x, y); c.lineTo(x - 3, y + 15); } c.stroke(); }
    if (z.dunkel) { const [x, y] = hin(z.b.x, z.b.y), v = c.createRadialGradient(x, y, 20, x, y, 105); v.addColorStop(0, 'rgba(22,10,34,0)'); v.addColorStop(0.65, 'rgba(22,10,34,.5)'); v.addColorStop(1, 'rgba(22,10,34,.95)'); c.fillStyle = v; c.fillRect(0, 0, W, H); }
    /* Tiefenanzeige neben dem Löffel */
    if (z.tiefe != null) { const [x, y] = hin(z.b.x, z.b.y), gut = Math.abs(z.tiefe) <= R.TOL, s = gut ? 'passt' : Math.abs(Math.round(z.tiefe * 100)) + ' cm', b = 74, l = Math.max(6, Math.min(W - b - 6, x + (x > W / 2 ? -b - 30 : 30))), o = y - 14; c.fillStyle = gut ? '#4dff9a' : z.tiefe < 0 ? '#ff5a4d' : T; c.beginPath(); c.roundRect(l, o, b, 28, 8); c.fill(); c.fillStyle = gut || z.tiefe < 0 ? T : '#fff'; c.font = '400 15px Bungee, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, l + b / 2, o + 15); c.textBaseline = 'alphabetic'; }
    zahlen(dt);
  }
  addEventListener('resize', mass); mass();
  window.Bild = { male, lage, kamera, nahe, hin, her, brocken, zahl, FARBE, RAND, get S() { return S * K.z; }, get zeit() { return zeit; }, leer() { teil.length = pop.length = 0; } };
})();
