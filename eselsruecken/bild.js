/* Eselsrücken, die Zeichnung: Gleise, Wagen, Loks und der Esel. Welt: 360 breit, 584 hoch. */
(() => {
  'use strict';
  const { C, ort } = window.Esel, W = 360, H = 584, INK = '#2b1145', TAU = Math.PI * 2;
  const FARBE = { W: ['#f23d3d', '#b3261e'], N: ['#3f7bff', '#1f4fc4'], O: ['#ffc400', '#cf9400'], S: ['#2cc97f', '#13935a'] };
  let cv, x, k = 1, ox = 0, bw = 0, bh = 0, fest = null, festFuer = null, funken = [], esel = { froh: 0, schreck: 0 };
  const FLOCKEN = Array.from({ length: 46 }, (_, i) => [(i * 97) % 361, (i * 53) % 590, 0.9 + (i % 4) * 0.45, 16 + (i % 5) * 7]), ADVENT = new Date().getMonth() === 11 && new Date().getDate() <= 26;

  function groesse(canvas) {
    cv = canvas; x = cv.getContext('2d'); const r = cv.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1);
    bw = r.width; bh = r.height; cv.width = Math.round(bw * d); cv.height = Math.round(bh * d); k = Math.min(bw / W, bh / H) * d; ox = (cv.width - W * k) / 2; fest = null;
  }
  const welt = (px, py) => { const d = cv.width / bw; return [(px * d - ox) / k, (py * d) / k]; };

  function linie(c, pts, breite, farbe, ab = 0) { c.beginPath(); pts.forEach((p, i) => { if (i >= ab) i === ab ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); }); c.lineWidth = breite; c.strokeStyle = farbe; c.stroke(); }
  function schienen(c, pts, farbe) { linie(c, pts, 11, farbe); linie(c, pts, 7.4, '#4d5c6e'); }
  function rund(c, a, b, w, h, r) { c.beginPath(); c.roundRect(a, b, w, h, r); }

  function festes(g) {
    fest = document.createElement('canvas'); fest.width = cv.width; fest.height = cv.height; festFuer = g; const c = fest.getContext('2d');
    const schnee = g.plan.wetter === 'schnee', nacht = g.plan.nacht, boden = schnee ? (nacht ? '#4b5a74' : '#8296ad') : nacht ? '#1f2836' : '#2f3b4a', bett = schnee ? (nacht ? '#3a4760' : '#66798f') : nacht ? '#2c3747' : '#435163';
    c.fillStyle = boden; c.fillRect(0, 0, fest.width, fest.height); c.setTransform(k, 0, 0, k, ox, 0); c.lineJoin = 'round'; umgebung(c, g, schnee, nacht);
    // Rücken des Esels
    c.fillStyle = '#a89a90'; c.beginPath(); c.moveTo(52, 160); c.bezierCurveTo(84, 92, 130, 62, 180, 62); c.bezierCurveTo(214, 62, 234, 74, 262, 80); c.lineTo(300, 90); c.bezierCurveTo(318, 120, 312, 150, 296, 172); c.closePath(); c.fill();
    c.fillStyle = '#93857c'; c.beginPath(); c.moveTo(52, 160); c.bezierCurveTo(66, 134, 80, 116, 96, 102); c.bezierCurveTo(110, 130, 220, 140, 312, 124); c.bezierCurveTo(314, 146, 308, 160, 296, 172); c.closePath(); c.fill();
    c.fillStyle = boden; c.beginPath(); c.moveTo(40, 170); c.bezierCurveTo(90, 142, 250, 142, 300, 176); c.closePath(); c.fill();
    const Y = g.yard, alle = [Y.zufahrt, Y.rampe, ...Y.kanten];
    alle.forEach((e) => linie(c, e.pts, 21, bett));
    alle.forEach((e) => { for (let d = 3; d < e.len; d += 7) { let i = 1; while (e.cum[i] < d) i++; const [a, b] = [e.pts[i - 1], e.pts[i]], t = (d - e.cum[i - 1]) / (e.cum[i] - e.cum[i - 1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * 8, ny = (b[0] - a[0]) / l * 8, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t; linie(c, [[px - nx, py - ny], [px + nx, py + ny]], 2, '#2a3442'); } });
    alle.forEach((e) => schienen(c, e.pts, '#8fa0b3'));
    // Gleisbremse
    c.fillStyle = '#e8b93a'; c.fillRect(167, 90, 4, 48); c.fillRect(189, 90, 4, 48);
    Y.xs.forEach((q, i) => { linie(c, [[q, C.ENDE], [q, H]], 11, '#8fa0b3'); linie(c, [[q, C.ENDE], [q, H]], 7.4, '#4d5c6e'); c.fillStyle = schnee ? '#e6eef7' : '#8fa0b3'; c.font = '600 12px Barlow'; c.textAlign = 'center'; c.fillText(i + 1, q + (i < Y.xs.length - 1 ? 20 : -20), 300); });
  }

  /** Was zwischen und neben den Gleisen steht. */
  function umgebung(c, g, schnee, nacht) {
    const xs = g.yard.xs, licht = [], mast = (a, b) => { c.fillStyle = '#10161f'; c.beginPath(); c.arc(a, b, 3.2, 0, TAU); c.fill(); c.fillStyle = nacht ? '#fff1b8' : '#8794a5'; c.fillRect(a - 7, b - 1.5, 14, 3); licht.push([a, b]); };
    const busch = (a, b, r) => { c.fillStyle = schnee ? '#dfe8f2' : nacht ? '#25493f' : '#3f7a57'; for (const [u, v, w] of [[-0.6, 0.1, 0.7], [0.5, 0.2, 0.75], [0, -0.4, 0.8]]) { c.beginPath(); c.arc(a + u * r, b + v * r, w * r, 0, TAU); c.fill(); } if (!schnee) { c.fillStyle = nacht ? '#2f5b4d' : '#549a6d'; c.beginPath(); c.arc(a - r * 0.2, b - r * 0.5, r * 0.45, 0, TAU); c.fill(); } };
    const haus = (a, b) => { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(a + 3, b + 3, 40, 54); c.fillStyle = '#b5533c'; c.fillRect(a, b, 40, 54); c.fillStyle = schnee ? '#eef3f8' : '#8f3d2a'; c.fillRect(a, b, 40, 25); c.fillStyle = schnee ? '#cfdbe8' : '#a4482f'; c.fillRect(a, b + 25, 40, 3); c.fillStyle = nacht ? '#ffdf7a' : '#bfe6ff'; for (let i = 0; i < 3; i++) c.fillRect(a + 4 + i * 12, b + 33, 8, 9); };
    for (let i = 0; i < xs.length - 1; i++) { const m = (xs[i] + xs[i + 1]) / 2, breit = xs[i + 1] - xs[i]; if (breit > 100) { if (i % 2) { busch(m - 22, 470, 11); busch(m + 14, 392, 14); busch(m + 24, 505, 9); } else { haus(m - 20, 372); busch(m - 16, 470, 12); busch(m + 19, 500, 9); } mast(m, 345); } else { mast(m, i % 2 ? 350 : 430); if (breit > 64) { busch(m, i % 2 ? 470 : 360, 9); } } }
    busch(18, 178, 13); busch(37, 196, 9); busch(338, 190, 12); if (xs[0] > 44) { busch(16, 420, 11); busch(344, 470, 12); }
    if (nacht) for (const [a, b] of licht) { const v = c.createRadialGradient(a, b, 2, a, b, 48); v.addColorStop(0, 'rgba(255,225,140,.34)'); v.addColorStop(1, 'rgba(255,225,140,0)'); c.fillStyle = v; c.fillRect(a - 48, b - 48, 96, 96); }
  }

  /* ---------- Fahrzeuge ---------- */
  const raute = (px, py, r, farbe, text) => { x.save(); x.translate(px, py); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -r - 1); x.lineTo(r + 1, 0); x.lineTo(0, r + 1); x.lineTo(-r - 1, 0); x.fill(); x.fillStyle = farbe; x.beginPath(); x.moveTo(0, -r); x.lineTo(r, 0); x.lineTo(0, r); x.lineTo(-r, 0); x.fill(); x.fillStyle = farbe === '#ff8a1f' ? '#111' : '#fff'; x.font = '800 8.5px Barlow'; x.textAlign = 'center'; x.fillText(text, 0, 3); x.restore(); };
  function wagen(c, p, w, gewaehlt) {
    const [hell, dunkel] = FARBE[c.linie], L = C.L, B = 20;
    x.save(); x.translate(p[0], p[1]); x.rotate(w); // +x zeigt nach vorn
    x.fillStyle = INK; x.fillRect(-L / 2 - 1.5, -1.5, L + 3, 3); // Kupplung
    if (gewaehlt) { x.fillStyle = '#fff'; rund(x, -L / 2 - 2.5, -B / 2 - 2.5, L + 5, B + 5, 4); x.fill(); }
    x.fillStyle = dunkel; rund(x, -L / 2, -B / 2, L, B, c.art === 'kessel' ? 8 : 2.5); x.fill();
    if (c.art === 'kessel') { x.fillStyle = hell; rund(x, -L / 2 + 1, -B / 2 + 3, L - 2, B - 6, 7); x.fill(); } else if (c.art === 'dach') { x.fillStyle = hell; x.fillRect(-L / 2 + 1.5, -B / 2 + 3, L - 3, B - 6); } else {
      x.fillStyle = hell; x.fillRect(-L / 2 + 1, -B / 2 + 1, L - 2, B - 2); x.fillStyle = c.leer ? '#1a2029' : { kohle: '#20202a', schotter: '#b9b1a2', stahl: '#a9bccb', kiste: '#a8713a' }[c.art]; x.fillRect(-L / 2 + 3.5, -B / 2 + 3.5, L - 7, B - 7);
      if (c.art === 'kohle') { x.fillStyle = '#4a4a5c'; for (const [a, b] of [[-9, -3], [-10, 4], [9, 3], [8, -4]]) { x.beginPath(); x.arc(a, b, 2.4, 0, TAU); x.fill(); } } else if (c.art === 'schotter') { x.fillStyle = '#8c8375'; for (const [a, b] of [[-9, -3], [-8, 4], [9, 3], [10, -3]]) { x.beginPath(); x.arc(a, b, 1.8, 0, TAU); x.fill(); } } else if (c.art === 'stahl') { x.fillStyle = '#6f8597'; for (const b of [-4, 0, 4]) x.fillRect(-L / 2 + 3.5, b - 0.7, L - 7, 1.4); } else if (c.art === 'kiste') { x.fillStyle = '#7d5026'; x.fillRect(-9.5, -6.5, 1.4, 13); x.fillRect(8, -6.5, 1.4, 13); }
    }
    if (c.ohneBremse) { x.fillStyle = '#fff'; x.fillRect(-L / 2 + 1, -B / 2 + 1, 5.4, B - 2); x.strokeStyle = '#e01b1b'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(-L / 2 + 3.7, -B / 2 + 2); x.lineTo(-L / 2 + 3.7, B / 2 - 2); x.stroke(); }
    const vx = Math.cos(w), vy = Math.sin(w); x.rotate(-w);
    // Schild
    const dr = (qx, qy, r) => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(qx, qy - r); x.lineTo(qx + r, qy + r * 0.8); x.lineTo(qx - r, qy + r * 0.8); x.closePath(); x.fill(); x.strokeStyle = '#e01b1b'; x.lineWidth = 1.3; x.stroke(); };
    const sx = c.rid || c.verbot ? -vx * 5.5 : 0, sy = c.rid || c.verbot ? -vy * 5.5 : 0;
    x.fillStyle = '#fff'; rund(x, sx - 8, sy - 6.5, 16, 13, 2); x.fill(); x.fillStyle = INK; x.font = '800 13px Barlow'; x.textAlign = 'center'; x.fillText(c.linie + c.halt, sx, sy + 4.6);
    if (c.rid) raute(vx * 8.5, vy * 8.5, 5.6, c.rid === 1 ? '#ff8a1f' : '#e01b1b', c.rid);
    if (c.verbot) { x.fillStyle = '#fff'; rund(x, vx * 9 - 10, vy * 9 - 4.5, 20, 9, 2); x.fill(); for (const q of [-6, 0, 6]) dr(vx * 9 + q, vy * 9 + 0.4, 2.9); } else if (c.sacht) dr(vx * 8.5 + Math.abs(vy) * 9, vy * 8.5 + Math.abs(vx) * 8, 5);
    if (c.kaputt) { x.strokeStyle = INK; x.lineWidth = 1.8; x.beginPath(); x.moveTo(-9, -9); x.lineTo(-4, -4); x.lineTo(-7, 0); x.lineTo(-3, 4); x.stroke(); }
    x.restore();
  }
  function lok(p, w, farbe, vorn) {
    x.save(); x.translate(p[0], p[1]); x.rotate(w); x.fillStyle = INK; x.fillRect(-19, -1.5, 38, 3); x.fillStyle = farbe; rund(x, -17, -10, 34, 20, 4); x.fill();
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(-15, -5, 14, 10); x.fillStyle = INK; rund(x, 1, -8, 9, 16, 2); x.fill(); x.fillStyle = '#bfe6ff'; x.fillRect(3, -6.5, 5, 13); x.fillStyle = '#fff6c8'; const e = vorn ? 15 : -16.5; x.fillRect(e, -8, 2, 4); x.fillRect(e, 4, 2, 4); x.restore();
  }
  const lage = (g, weg, s, l = C.L) => { const a = ort(g.yard, weg, s - 4), b = ort(g.yard, weg, s - l + 4); return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], Math.atan2(a[1] - b[1], a[0] - b[0])]; };

  /* ---------- Der Esel ---------- */
  function kopf(t, muetze) {
    const s = esel.schreck > 0, f = esel.froh > 0, zu = !s && t % 4.3 > 4.15, ohr = s ? -0.5 : f ? Math.sin(t * 9) * 0.16 : Math.sin(t * 1.3) * 0.05;
    x.save(); x.translate(286, 100 + (f ? -Math.abs(Math.sin(t * 9)) * 4 : 0)); x.scale(0.92, 0.92);
    for (const q of [-1, 1]) { x.save(); x.translate(q * 13, -22); x.rotate(q * (0.32 - ohr)); x.fillStyle = q < 0 ? '#93857c' : '#a89a90'; x.beginPath(); x.ellipse(0, -14, 8, 21, 0, 0, TAU); x.fill(); x.fillStyle = '#f0b7b0'; x.beginPath(); x.ellipse(0, -13, 4, 15, 0, 0, TAU); x.fill(); x.restore(); }
    x.fillStyle = '#a89a90'; rund(x, -27, -28, 54, 62, 25); x.fill(); x.fillStyle = '#5a4b46'; x.beginPath(); x.moveTo(-10, -27); x.quadraticCurveTo(0, -44, 9, -28); x.quadraticCurveTo(2, -10, -3, -17); x.closePath(); x.fill();
    if (ADVENT || muetze) { x.fillStyle = '#e2322d'; x.beginPath(); x.moveTo(-19, -24); x.quadraticCurveTo(-8, -58, 24, -50); x.quadraticCurveTo(14, -42, 19, -24); x.closePath(); x.fill(); x.fillStyle = '#fff'; rund(x, -22, -29, 44, 9, 4.5); x.fill(); x.beginPath(); x.arc(25, -49, 5.5, 0, TAU); x.fill(); }
    x.fillStyle = '#eee3d6'; x.beginPath(); x.ellipse(0, 24, 25, 17, 0, 0, TAU); x.fill();
    x.fillStyle = '#fff'; for (const q of [-13, 13]) { x.beginPath(); x.arc(q, -5, s ? 10 : 8.5, 0, TAU); x.fill(); } x.fillStyle = INK;
    if (zu || f) { x.strokeStyle = INK; x.lineWidth = 3; x.lineCap = 'round'; for (const q of [-13, 13]) { x.beginPath(); x.arc(q, -2, 6, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } } else for (const q of [-13, 13]) { x.beginPath(); x.arc(q - (s ? 0 : 2.5), -4, s ? 3.4 : 4.6, 0, TAU); x.fill(); }
    for (const q of [-9, 9]) { x.beginPath(); x.ellipse(q, 18, 2.4, 3.4, 0, 0, TAU); x.fill(); }
    if (s) { x.beginPath(); x.ellipse(0, 31, 9, 7, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.fillRect(-5, 25, 10, 4); } else { x.strokeStyle = INK; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); f ? x.arc(0, 25, 8, 0.2, Math.PI - 0.2) : x.arc(-1, 22, 9, 0.6, Math.PI - 0.6); x.stroke(); }
    x.restore();
  }

  function windsack(an, t) {
    x.fillStyle = '#d8dee6'; x.fillRect(10, 130, 3, 38); x.save(); x.translate(12, 137); x.rotate(an ? -0.05 + Math.sin(t * 11) * 0.09 : 1.32 + Math.sin(t * 1.5) * 0.05);
    for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#fff' : '#ff6a3c'; const a = 7 - i, b = 6 - i; x.beginPath(); x.moveTo(i * 8, -a); x.lineTo(i * 8 + 8, -b); x.lineTo(i * 8 + 8, b); x.lineTo(i * 8, a); x.fill(); } x.restore();
    if (an) { x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.6; for (let i = 0; i < 7; i++) { const y = H - ((t * 210 + i * 97) % (H + 60)), q = 22 + i * 52; x.beginPath(); x.moveTo(q, y); x.lineTo(q, y + 34); x.stroke(); } }
  }
  function baustelle(g, t) {
    const i = g.plan.sperre.gleis, q = g.yard.xs[i]; if (!g.gesperrt(i)) return;
    x.fillStyle = 'rgba(16,22,31,.45)'; x.fillRect(q - 14, 340, 28, 205); for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? '#fff' : '#e01b1b'; x.fillRect(q - 21 + k * 7, 337, 7, 9); }
    for (const [a, b] of [[-15, 378], [15, 424], [-15, 470], [15, 516]]) { x.fillStyle = '#ff7a1a'; x.beginPath(); x.moveTo(q + a, b - 9); x.lineTo(q + a + 6, b + 4); x.lineTo(q + a - 6, b + 4); x.fill(); x.fillStyle = '#fff'; x.fillRect(q + a - 3, b - 3, 6, 2.5); }
    for (const [d, y] of [[0, 400], [1.6, 452]]) { const s = Math.sin(t * 5 + d) * 0.5; x.save(); x.translate(q + 1, y); x.fillStyle = '#ff7a1a'; rund(x, -7, -5, 14, 11, 4); x.fill(); x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(0, 0, 4.6, 0, TAU); x.fill(); x.rotate(s); x.strokeStyle = '#d8dee6'; x.lineWidth = 2; x.beginPath(); x.moveTo(5, 0); x.lineTo(13, 6); x.stroke(); x.fillStyle = '#8fa0b3'; x.fillRect(10, 4, 6, 5); x.restore(); }
    const m = 360 + Math.ceil(g.plan.sperre.bis / C.MINUTE); x.fillStyle = '#fff'; rund(x, q - 19, 350, 38, 16, 3); x.fill(); x.fillStyle = INK; x.font = '800 12.5px Barlow'; x.textAlign = 'center'; x.fillText(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, q, 362.5);
  }

  function signal(g, i, zustand, t) {
    const q = g.yard.xs[i]; x.fillStyle = INK; rund(x, q - 21, 553, 42, 27, 8); x.fill();
    const an = zustand === 'bereit' ? '#43e08a' : zustand === 'weg' ? '#43e08a' : '#f23d3d';
    if (zustand === 'waehlen' && t % 0.8 < 0.4) { x.strokeStyle = '#ffcf3f'; x.lineWidth = 3; rund(x, q - 21, 553, 42, 27, 8); x.stroke(); }
    x.fillStyle = zustand === 'leer' ? '#5b4a72' : an; x.beginPath(); x.arc(q - 9, 566.5, 6.5, 0, TAU); x.fill();
    x.fillStyle = zustand === 'leer' ? '#5b4a72' : '#fff'; x.beginPath(); x.moveTo(q + 3, 561); x.lineTo(q + 15, 561); x.lineTo(q + 9, 573); x.fill();
  }

  function male(g, ui) {
    if (!fest || festFuer !== g) festes(g);
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(fest, 0, 0); x.setTransform(k, 0, 0, k, ox, 0); x.lineJoin = 'round'; x.lineCap = 'butt'; x.textBaseline = 'alphabetic';
    const t = ui.t, weg = g.fuehrt();
    weg.forEach((e) => linie(x, e.pts, 11, '#fff3c4')); weg.forEach((e) => linie(x, e.pts, 7.4, '#5f6f82'));
    // Bremsanzeige
    const cb = g.inBremse(); x.fillStyle = '#e8b93a'; if (cb && cb.bremst) { x.fillStyle = '#ff6a3c'; x.fillRect(166, 88, 5, 52); x.fillRect(189, 88, 5, 52); }
    x.fillStyle = '#10161f'; rund(x, 8, 72, 74, 46, 6); x.fill(); x.textAlign = 'center'; x.fillStyle = '#ffcf3f'; x.font = '800 25px Barlow'; x.fillText(cb ? Math.round(cb.v / C.KMH) : '–', 45, 97); x.fillStyle = '#b8c4d2'; x.font = '600 11.5px Barlow'; x.fillText(cb ? (cb.leer ? 'km/h, leer' : 'km/h, beladen') : 'km/h', 45, 111);
    // Weichen
    g.yard.weichen.forEach((w) => {
      const e = w.kids[w.stell], p = e.pts[5], zu = g.besetzt(w), blitz = ui.blitz && ui.blitz.w === w && ui.t - ui.blitz.t < 0.35;
      x.fillStyle = blitz ? '#f23d3d' : zu ? '#7b8798' : '#fff3c4'; x.beginPath(); x.arc(w.x, w.y, 15, 0, TAU); x.fill();
      x.save(); x.translate(w.x, w.y); x.rotate(Math.atan2(p[1] - w.y + 6, (p[0] - w.x) * 2)); x.fillStyle = INK; x.beginPath(); x.moveTo(11, 0); x.lineTo(1, -8); x.lineTo(1, -3); x.lineTo(-9, -3); x.lineTo(-9, 3); x.lineTo(1, 3); x.lineTo(1, 8); x.fill(); x.restore();
      if (w.eis) { x.fillStyle = `rgba(196,236,255,${0.45 + w.eis * 0.12})`; x.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = i % 2 ? 14 : 20; x.lineTo(w.x + Math.cos(a) * r, w.y + Math.sin(a) * r); } x.closePath(); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1.8; x.stroke(); for (let i = 0; i < C.EIS - w.eis; i++) { const a = 0.6 + i * 2.1; x.strokeStyle = '#4b7fa6'; x.beginPath(); x.moveTo(w.x, w.y); x.lineTo(w.x + Math.cos(a) * 9, w.y + Math.sin(a) * 7); x.lineTo(w.x + Math.cos(a + 0.4) * 16, w.y + Math.sin(a + 0.4) * 16); x.stroke(); } }
    });
    kopf(t, g.plan.wetter && g.plan.nacht);
    if (g.plan.wind) windsack(g.windig(), t); if (g.plan.sperre) baustelle(g, t);
    // Berglok und Wagen am Berg
    const B = g.berg, zeig = (c, w, s) => { const [p, a] = lage(g, w, s); if (p[0] < 390) wagen(c, p, a, ui.wahl && ui.wahl.set.includes(c)); };
    B.cars.forEach((c, i) => zeig(c, B.weg, B.f - i * C.P)); { const [p, a] = lage(g, B.weg, B.f - B.cars.length * C.P, 34); if (p[0] < 400) lok(p, a, '#ff7a1a', false); }
    g.frei.forEach((c) => zeig(c, c.weg, c.s));
    g.abfahrt.forEach((a, i) => { if (!a) return; const q = g.yard.xs[i], hin = Math.min(1, a.t / 0.9), ly = C.ENDE + 22 + (1 - hin) * 60 + a.d; a.cars.forEach((c, j) => wagen(c, [q, C.ENDE - j * C.P - C.L / 2 + a.d], Math.PI / 2, false)); lok([q, ly], Math.PI / 2, '#d8dee6', true); });
    g.yard.xs.forEach((_, i) => { const r = g.gleis[i]; signal(g, i, g.abfahrt[i] ? 'weg' : !r.length ? 'leer' : ui.zug ? 'waehlen' : 'steht', t); });
    // Funken und Zahlen
    funken = funken.filter((f) => f.t0 + 1.1 > t); for (const f of funken) { const a = t - f.t0; if (f.boese || f.eis) { x.fillStyle = f.eis ? '#e3f6ff' : '#ffd84a'; for (let i = 0; i < 8; i++) { const w = i * 0.785; x.beginPath(); x.arc(f.x + Math.cos(w) * a * 60, f.y + Math.sin(w) * a * 60, Math.max(0, 3 - a * 4), 0, TAU); x.fill(); } }
      x.font = '800 15px Barlow'; x.textAlign = f.x > 300 ? 'right' : 'left'; const s = f.x > 300 ? -14 : 14; x.lineWidth = 4; x.strokeStyle = '#10161f'; x.strokeText(f.text, f.x + s, f.y - a * 12); x.fillStyle = f.boese ? '#ff8f80' : '#d8f5e4'; x.fillText(f.text, f.x + s, f.y - a * 12); }
    if (g.plan.wetter === 'schnee') { x.fillStyle = 'rgba(255,255,255,.8)'; const wind = g.windig() ? 1 : 0; for (const [a, b, r, v] of FLOCKEN) { const y = wind ? H - ((b + t * v * 5) % H) : (b + t * v) % H; x.beginPath(); x.arc((a + Math.sin(t + b) * 6 + 360) % 360, y, r, 0, TAU); x.fill(); } }
  }
  window.Bild = {
    groesse, welt, male, lage, neu() { fest = null; funken = []; esel = { froh: 0, schreck: 0 }; },
    stoss(g, o, t) { const p = lage(g, o.c.weg, o.c.s)[0]; funken.push({ x: p[0], y: p[1], text: (Math.round(o.kmh * 10) / 10).toLocaleString('de') + ' km/h', boese: o.boese, t0: t }); },
    splitter(w, t) { funken.push({ x: w.x, y: w.y, text: '', eis: true, t0: t }); },
    esel(was) { esel.froh = esel.schreck = 0; esel[was] = 1.6; }, takt(dt) { esel.froh -= dt; esel.schreck -= dt; },
  };
})();
