/* Tapetenmuster und Musterwalzen, gezeichnet in Zentimetern. Eine Tapetenbahn ist 106 cm breit, r ist der Rapport.
   Motive am Rand laufen auf der Nachbarbahn weiter, bei versetztem Ansatz um den halben Rapport tiefer. */
(() => {
  const BR = 106, PX = 3;
  const el = (c, x, y, a, b, w, f) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, 7); c.fillStyle = f; c.fill(); };
  function blatt(c, l, b, f, ader) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(b, -l * 0.45, 0, -l); c.quadraticCurveTo(-b, -l * 0.45, 0, 0); c.fillStyle = f; c.fill(); if (ader) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -l * 0.9); c.strokeStyle = ader; c.lineWidth = 0.5; c.stroke(); } }
  function farn(c, l, f, g) {
    c.strokeStyle = g; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, -l * 0.5, 0, -l); c.stroke();
    for (let i = 1; i < 9; i++) { const t = i / 9, y = -l * t, b = 17 * Math.sin(Math.PI * (0.18 + t * 0.8)) + 3, x = 8 * t * (1 - t) ; [-1, 1].forEach((s) => { c.save(); c.translate(x, y); c.rotate(s * (1.15 - t * 0.35)); blatt(c, b, 4.4, i % 2 ? f : g, null); c.restore(); }); }
    c.save(); c.translate(0, -l); blatt(c, 8, 3, f); c.restore();
  }
  function kranich(c, f, s) {
    c.save(); c.scale(s, 1);
    c.fillStyle = f; c.beginPath(); c.moveTo(-3, 2); c.bezierCurveTo(-16, -4, -24, -20, -20, -31); c.bezierCurveTo(-12, -24, -6, -18, 3, -9); c.bezierCurveTo(8, -22, 18, -30, 28, -31); c.bezierCurveTo(27, -18, 20, -4, 10, 1); c.bezierCurveTo(4, 6, -1, 5, -3, 2); c.fill();
    c.strokeStyle = f; c.lineCap = 'round'; c.lineWidth = 2; c.beginPath(); c.moveTo(8, 1); c.bezierCurveTo(16, 6, 20, 0, 29, 5); c.stroke();
    c.lineWidth = 0.9; c.beginPath(); c.moveTo(-3, 3); c.lineTo(-24, 11); c.moveTo(-3, 4); c.lineTo(-21, 14); c.stroke();
    c.beginPath(); c.moveTo(29, 4.4); c.lineTo(38, 8); c.strokeStyle = '#f0b24a'; c.lineWidth = 1.2; c.stroke(); el(c, 29, 4, 2, 1.7, 0, '#e8492f');
    c.strokeStyle = 'rgba(38,50,95,.55)'; c.lineWidth = 0.8; [[-18, -27, -7, -8], [-19, -21, -8, -5], [25, -28, 9, -8], [24, -21, 11, -5]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); });
    c.restore();
  }
  function zitrone(c, w) { c.save(); c.rotate(w); c.save(); c.translate(-4, -7); c.rotate(-1.1); blatt(c, 13, 6, '#3f8f63', '#2a6b48'); c.restore(); c.save(); c.translate(2, -8); c.rotate(0.9); blatt(c, 11, 5, '#5aa878', '#2a6b48'); c.restore(); el(c, 0, 0, 7.2, 9.2, 0, '#ffd23f'); el(c, 0, 9, 2.2, 2.4, 0, '#ffd23f'); el(c, -2.2, -2.6, 2, 3.6, 0.4, '#fff0a3'); c.restore(); }
  const TAPETE = {
    farn: { name: 'Palmenhaus', r: 64, versetzt: false, ansatz: 'gerader Ansatz', grund: '#1f4a43', preis: 58, mal: (c, z) => { z(0, 58, () => farn(c, 50, '#8fc7a0', '#5f9f80')); z(53, 30, () => { c.rotate(0.35); farn(c, 44, '#e9b48c', '#c98a68'); }); z(28, 66, () => { c.rotate(-0.45); farn(c, 34, '#3f7f6d', '#356d5e'); }); z(80, 64, () => { c.rotate(0.3); farn(c, 34, '#3f7f6d', '#356d5e'); }); } },
    kranich: { name: 'Kranichzug', r: 64, versetzt: true, ansatz: 'versetzter Ansatz', grund: '#34477d', preis: 74, mal: (c, z) => { z(0, 40, () => { el(c, 0, -12, 23, 23, 0, '#f2a48f'); kranich(c, '#fff6ea', 1); }); z(53, 34, () => kranich(c, '#c9d8f5', -1)); z(28, 62, () => { [0, 1, 2].forEach((i) => { c.strokeStyle = '#6c82bf'; c.lineWidth = 1.5; c.beginPath(); c.arc(-9 + i * 9, 0, 8, Math.PI, 0); c.stroke(); }); }); z(80, 10, () => { [0, 1, 2].forEach((i) => { c.strokeStyle = '#6c82bf'; c.lineWidth = 1.5; c.beginPath(); c.arc(-9 + i * 9, 0, 8, Math.PI, 0); c.stroke(); }); }); } },
    kreise: { name: 'Tante Traude 1974', r: 53, versetzt: false, ansatz: 'gerader Ansatz', grund: '#f3dcae', preis: 42, mal: (c, z) => { [[0, 0], [53, 0], [0, 26.5], [53, 26.5]].forEach(([x, y], i) => z(x + (y ? 26.5 : 0), y, () => { [[25, '#8a4326'], [19, '#e2762f'], [13, '#f7c04a'], [7, '#8a4326'], [3, '#f3dcae']].forEach(([r, f]) => { c.beginPath(); c.roundRect(-r, -r * 0.96, 2 * r, 2 * r * 0.96, r * 0.8); c.fillStyle = i % 2 && f === '#e2762f' ? '#5f8f7a' : f; c.fill(); }); })); } },
    zitrone: { name: 'Limoncello', r: 32, versetzt: true, ansatz: 'versetzter Ansatz', grund: '#cfe6ea', preis: 49, mal: (c, z) => { z(0, 16, () => zitrone(c, 0.4)); z(26.5, 2, () => zitrone(c, -0.6)); z(53, 18, () => zitrone(c, 2.5)); z(79.5, 6, () => zitrone(c, 0.9)); } },
    strich: { name: 'Kaffeehausstreif', r: 0, versetzt: false, ansatz: 'ansatzfrei', grund: '#f1e7d3', preis: 36, mal: (c) => { for (let i = 0; i < 10; i++) { c.fillStyle = '#a9584d'; c.fillRect(i * 10.6 + 1.6, -40, 4.2, 200); c.fillStyle = '#d8b26a'; c.fillRect(i * 10.6 + 7.6, -40, 0.9, 200); } } },
    terrazzo: { name: 'Stiegenhaus', r: 0, versetzt: false, ansatz: 'ansatzfrei', grund: '#eee9e2', preis: 39, mal: (c, z, r) => { let s = 11; const q = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 90; i++) { const x = q() * BR, y = q() * r, g = 1.6 + q() * 3.4, w = q() * 6, f = ['#c4604a', '#33507a', '#d9a441', '#7fa38c', '#4a4550'][i % 5], e = [q(), q(), q(), q(), q()]; z(x, y, () => { c.rotate(w); c.beginPath(); for (let k = 0; k < 5; k++) c[k ? 'lineTo' : 'moveTo'](Math.cos(k * 1.257) * g * (0.6 + e[k] * 0.6), Math.sin(k * 1.257) * g * (0.6 + e[k] * 0.6)); c.fillStyle = f; c.fill(); }); } } },
  };
  const kachel = {};
  function hole(id) {
    if (kachel[id]) return kachel[id];
    const t = TAPETE[id], r = t.r || 40, cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.width = BR * PX; cv.height = r * PX; c.scale(PX, PX); c.fillStyle = t.grund; c.fillRect(0, 0, BR, r);
    const z = (x, y, f) => { for (let i = -1; i < 2; i++) for (let j = -2; j < 3; j++) { c.save(); c.translate(x + i * BR, y + j * r + (t.versetzt ? i * r / 2 : 0)); f(); c.restore(); } };
    t.mal(c, z, r);
    return (kachel[id] = { cv, r });
  }
  /** Bahn zeichnen: linke obere Ecke bei 0, 0, ab Musterstelle phase (cm), lang cm, k Einheiten je cm. */
  function bahn(c, id, phase, lang, k, breit = BR) {
    const { cv, r } = hole(id); let y = 0, p = ((phase % r) + r) % r;
    while (y < lang - 0.01) { const h = Math.min(r - p, lang - y); c.drawImage(cv, 0, p * PX, breit * PX, h * PX, 0, y * k, breit * k, h * k + 0.3); y += h; p = 0; }
  }

  // Musterwalzen: einfarbig, 50 cm breit (das Doppelte einer echten), 60 cm Umfang
  const WALZE = {
    ranke: { name: 'Ranke', mal: (c) => { c.lineWidth = 1.6; c.beginPath(); c.moveTo(25, -2); c.bezierCurveTo(4, 12, 46, 22, 25, 31); c.bezierCurveTo(4, 40, 46, 50, 25, 62); c.stroke(); [[14, 9, -1.9], [36, 14, 0.9], [36, 24, 2.1], [13, 37, -1.9], [37, 44, 0.9], [36, 53, 2.1]].forEach(([x, y, w]) => { c.save(); c.translate(x + (25 - x) * 0.4, y); c.rotate(w); blatt(c, 14, 6.4, c.fillStyle); c.restore(); }); [[0, 15], [50, 15], [0, 45], [50, 45]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) el(c, x + Math.cos(i * 1.257) * 4, y + Math.sin(i * 1.257) * 4, 2.5, 2.5, 0, c.fillStyle); }); } },
    raute: { name: 'Raute', mal: (c) => { c.lineWidth = 1.5; for (let j = -1; j < 3; j++) for (let i = 0; i < 2; i++) { const x = i * 25 + 12.5, y = j * 30 + 15; c.beginPath(); c.moveTo(x, y - 15); c.lineTo(x + 12.5, y); c.lineTo(x, y + 15); c.lineTo(x - 12.5, y); c.closePath(); c.stroke(); el(c, x, y, 3, 4.6, 0, c.fillStyle); [[0, -8], [0, 8], [-6, 0], [6, 0]].forEach(([a, b]) => el(c, x + a, y + b, 1.1, 1.1, 0, c.fillStyle)); } } },
    faecher: { name: 'Fächer', mal: (c) => { c.lineWidth = 1.5; [[25, 28], [0, 58], [50, 58], [0, -2], [50, -2]].forEach(([x, y]) => { for (let r = 6; r <= 24; r += 6) { c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.stroke(); } el(c, x, y, 2.2, 2.2, 0, c.fillStyle); }); } },
  };
  function walzbild(id, farbe) {
    const n = id + farbe; if (kachel[n]) return kachel[n];
    const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 50 * PX; cv.height = 60 * PX; c.scale(PX, PX); c.fillStyle = c.strokeStyle = farbe; c.lineCap = 'round'; WALZE[id].mal(c); return (kachel[n] = cv);
  }
  /** Spur einer Musterwalze: s.p = [[x, alpha]] je 5 Zellen Höhe, s.phase in Zellen. x, y Ecke der Wand, k Einheiten je Zelle. */
  function spur(c, id, farbe, s, x, y, k) {
    const cv = walzbild(id, farbe), U = 30;
    c.save();
    s.p.forEach((q, j) => { if (!q) return; const y0 = j * 5, ph = (((y0 - s.phase) % U) + U) % U, sz = PX * 2; c.globalAlpha = q[1]; const h1 = Math.min(5, U - ph); c.drawImage(cv, 0, ph * sz, 50 * PX, h1 * sz, x + (q[0] - 12.5) * k, y + y0 * k, 25 * k, h1 * k + 0.25); if (h1 < 5) c.drawImage(cv, 0, 0, 50 * PX, (5 - h1) * sz, x + (q[0] - 12.5) * k, y + (y0 + h1) * k, 25 * k, (5 - h1) * k + 0.25); });
    c.restore();
  }
  window.Muster = { TAPETE, WALZE, bahn, spur, BR };
})();
