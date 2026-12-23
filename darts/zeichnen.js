/* Bild: Wand, die fünfzehn Scheiben, Pfeile, Hand und Effekte. Gemalt wird auf zwei Leinwände, die Wand nur bei Bedarf. */
(function () {
  'use strict';
  const T = '#2b1145', CREME = '#fff1d6', PI2 = Math.PI * 2, { sin, cos, hypot, min, max, abs, floor } = Math, S = Scheiben.S;
  const FARBE = Bande.colors, DUNKEL = ['#c92636', '#1a4fd0', '#eba100', '#0b9456', '#dd4fa3', '#45c4d0'];
  const WAND = [['#ff9d92', '#ff8f84', '#e8695f'], ['#a9c8ff', '#9bbcf8', '#6c94e0'], ['#ffdf70', '#fbd55a', '#e0ac2c'], ['#8fe0b6', '#80d5aa', '#4bae80'], ['#ffb8e2', '#ffa8da', '#e67fbf'], ['#b9f2f5', '#a6eaee', '#66c3cb']];
  let g = null; const wege = new Map();
  const weg = (d) => { let p = wege.get(d); if (!p) wege.set(d, p = new Path2D(d)); return p; };
  const K = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, max(0, r), 0, PI2); g.fill(); };
  const E = (x, y, rx, ry, f, a = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, max(0, rx), max(0, ry), a, 0, PI2); g.fill(); };
  const P = (d, f) => { g.fillStyle = f; g.fill(weg(d)); };
  const L = (d, f, w) => { g.strokeStyle = f; g.lineWidth = w; g.stroke(weg(d)); };
  const ring = (x, y, r, f, w) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, PI2); g.stroke(); };
  const Z = (t, x, y, s, f, font = 'Shrikhand') => { g.fillStyle = f; g.font = `${font === 'Rubik' ? '800 ' : ''}${s}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + s * 0.05); };
  const bei = (x, y, a, s, fn) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); fn(); g.restore(); };
  /** Schattensichel am Rand unten rechts, wie bei allen Figuren der App. */
  const sichel = (x, y, r, a = 0.16, d = 0.13) => { g.save(); g.globalAlpha *= a; g.fillStyle = T; g.beginPath(); g.arc(x, y, r, 0, PI2); g.arc(x - r * d, y - r * d, r * 1.03, 0, PI2, true); g.fill('evenodd'); g.restore(); };
  function auge(x, y, r, offen, bx, by, haut) {
    K(x, y, r, '#fff'); K(x + bx * r * 0.36, y + by * r * 0.36, r * 0.5, T); K(x + bx * r * 0.36 - r * 0.17, y + by * r * 0.36 - r * 0.17, r * 0.15, '#fff');
    if (offen < 0.98) { g.save(); g.beginPath(); g.arc(x, y, r + 0.8, 0, PI2); g.clip(); g.fillStyle = haut; g.fillRect(x - r - 1, y - r - 1, r * 2 + 2, (r * 2 + 2) * (1 - offen)); g.restore(); if (offen < 0.1) { g.strokeStyle = T; g.lineWidth = 3; g.beginPath(); g.arc(x, y - r * 0.3, r * 0.95, 0.5, 2.64); g.stroke(); } }
  }

  const WERT = { 20: '#2b6cff', 30: '#12b76a', 40: '#ff8a3c', 50: '#b63bd6', 60: '#f23d3d' };
  // ---- Scheiben, gezeichnet in Scheibeneinheiten. blick: wohin die Figuren schauen, in Scheibeneinheiten
  const MALEN = {
    klassik(z, t) {
      K(0, 0, 121, T); const R = Scheiben.RING, b = Math.PI / 20;
      const feld = (i, r0, r1, f) => { const m = i * b * 2 - Math.PI / 2; g.fillStyle = f; g.beginPath(); g.arc(0, 0, r1, m - b, m + b); g.arc(0, 0, r0, m + b, m - b, true); g.fill(); };
      for (let i = 0; i < 20; i++) { const u = i % 2; feld(i, 0, R.d1, u ? CREME : '#4a2470'); feld(i, R.t0, R.t1, u ? '#18a88f' : '#f23d3d'); feld(i, R.d0, R.d1, u ? '#18a88f' : '#f23d3d'); Z(Scheiben.FELDER[i], sin(i * b * 2) * 110.5, -cos(i * b * 2) * 110.5, 15, CREME); }
      g.strokeStyle = '#e2b354'; g.lineWidth = 0.9; for (const r of [R.t0, R.t1, R.d0, R.d1]) ring(0, 0, r, '#e2b354', 0.9);
      K(0, 0, R.bull, '#18a88f'); ring(0, 0, R.bull, '#e2b354', 0.9); K(0, 0, R.voll, '#f23d3d'); sichel(0, 0, 121, 0.3, 0.06);
    },
    pizza(z) {
      K(0, 0, 102, '#c9752e'); K(-1.5, -1.5, 99, '#eba04c'); for (let i = 0; i < 9; i++) E(cos(i * 0.7 + 0.2) * 94, sin(i * 0.7 + 0.2) * 94, 7, 3, '#c9752e', i * 0.7 + 1.8);
      K(0, 0, 88, '#d63a22'); g.fillStyle = '#ffd257'; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * PI2, r = 82 + 2.6 * sin(a * 9) + 2 * sin(a * 5 + 1); g.lineTo(cos(a) * r, sin(a) * r); } g.fill();
      for (let i = 0; i < 16; i++) E(cos(i * 2.4) * (18 + i * 3.7), sin(i * 2.4) * (18 + i * 3.7), 8, 4.5, '#ffe28a', i);
      g.strokeStyle = '#e0982f'; g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cos(i * 0.785) * 82, sin(i * 0.785) * 82); g.lineTo(-cos(i * 0.785) * 82, -sin(i * 0.785) * 82); g.stroke(); }
      for (const k of z.b) bei(k.x, k.y, k.a, 1, () => {
        if (k.art === 'salami') { K(0.8, 1.2, 14, '#a81f24'); K(0, 0, 13.4, '#e2383a'); K(-1, -1, 10.5, '#f0544d'); for (const [x, y] of [[-4, -4], [4, 0], [-2, 5], [5, -6], [-7, 2]]) K(x, y, 1.6, '#ffc1a6'); }
        else if (k.art === 'olive') { K(0.5, 0.8, 7.5, '#27380f'); K(0, 0, 7, '#5f7d22'); K(0, 0, 3.4, '#27380f'); K(-3.4, -3.8, 1.3, '#b8cf6a'); }
        else if (k.art === 'pilz') { P('M-11 1C-11-9-5-11 0-11S11-9 11 1C11 5 5 4 4 3L5 9C3 12-3 12-5 9L-4 3C-5 4-11 5-11 1z', '#a98a68'); P('M-9 0C-9-8-4-9.500 0-9.500S9-8 9 0C7 2 5 1 3 0L3.500 8C2 10-2 10-3.500 8L-3 0C-5 1-7 2-9 0z', '#f6e6cc'); }
        else { P('M-10-5C-4-7 4-4 10 5 11 7 9 8 8 7 0 6-8 3-11-1-12-3-12-4-10-5z', '#8c1220'); P('M-10-5C-4-7 4-4 10 5 2 1-5 0-11-3-11.500-4-11-5-10-5z', '#ff3b30'); L('M-10-4L-14-7', '#2f8f3a', 3); }
      });
      sichel(0, 0, 102);
    },
    kuckuck(z, t) {
      g.lineCap = 'butt'; g.fillStyle = '#5b2c1a'; g.fillRect(-6, -150, 12, 84); g.fillStyle = '#7d4126'; g.fillRect(-6, -150, 5, 84); K(0, -150, 7, T);
      P('M0-108L-88-40-74-28 0-84 74-28 88-40z', '#5b2c1a'); P('M0-108L-88-40-82-35 0-98 82-35 88-40z', '#8a4a2c');
      for (const m of [-1, 1]) { bei(m * 50, 56, 0, 1, () => { g.scale(m, 1); P('M-8 4C6-16 26-14 32-2 22 12 6 16-8 4z', '#2e8f55'); P('M-8 4C6-16 26-14 32-2 20-4 6-2-8 4z', '#45b371'); }); }
      K(0, 0, 76, '#5b2c1a'); K(0, 0, 73, '#ffb84d'); K(0, 0, 53, CREME); K(0, 0, 33, '#f0663c'); sichel(0, 0, 73, 0.14);
      for (let i = 0; i < 12; i++) bei(sin(i * PI2 / 12) * 63, -cos(i * PI2 / 12) * 63, i * PI2 / 12, 1, () => { g.fillStyle = '#5b2c1a'; g.fillRect(-1.6, i % 3 ? -3 : -6, 3.2, i % 3 ? 6 : 12); });
      const o = S.kuckuck.offen(t); K(0, 0, 18.5, '#5b2c1a'); K(0, 0, 16, '#2a0f12');
      if (o > 0.02) bei(0, 14 * (1 - o), 0, o, () => { E(0, 3, 14, 14, '#2b8fd6'); E(0, 8, 9, 8, '#e8f6ff'); P('M-4-10L-7-19 0-14 3-21 5-11z', '#1c6dab'); auge(-5.500, -2, 5, 1, 0.3, 0.2); auge(5.500, -2, 5, 1, -0.3, 0.2); P('M-5 4L5 4 0 13z', '#ffc400'); });
      if (o < 0.98) for (const m of [-1, 1]) { g.save(); g.scale(m, 1); g.translate(16, 0); g.scale(max(0.05, 1 - o * 1.5), 1); if (o < 0.62) { g.fillStyle = m < 0 ? '#a9603a' : '#8a4a2c'; g.beginPath(); g.moveTo(-16, -16); g.arc(-16, 0, 16, -Math.PI / 2, Math.PI / 2); g.fill(); K(-13, 1, 1.8, '#ffc400'); } g.restore(); }
    },
    kaese(z, t) {
      K(0, 0, 103, '#c9362f'); K(-1, -1, 100, '#ec5548'); K(0, 0, 95, '#ffcf3f'); g.save(); g.beginPath(); g.arc(0, 0, 95, 0, PI2); g.clip(); K(-14, -16, 88, '#ffdc66'); g.restore();
      const m = S.kaese.maus(z, t);
      z.l.forEach((k, i) => {
        K(k.x, k.y, k.r, '#ff8a1f'); K(k.x, k.y, k.r - 5.5, '#8a3d10'); g.save(); g.beginPath(); g.arc(k.x, k.y, k.r - 5.5, 0, PI2); g.clip(); K(k.x + 3, k.y + 4, k.r - 5.5, '#b4591a');
        if (m.i === i && m.h > 0.01) bei(k.x, k.y + (1 - m.h) * k.r * 1.9, 0, (k.r - 5) / 15, () => { K(-9, -8, 6.5, '#8f8aa8'); K(9, -8, 6.5, '#8f8aa8'); K(-9, -8, 3.8, '#ffb3c4'); K(9, -8, 3.8, '#ffb3c4'); E(0, 4, 12, 13, '#b5b0cc'); auge(-4.500, 0, 3.8, 1, 0, 0.4); auge(4.500, 0, 3.8, 1, 0, 0.4); K(0, 6.5, 2.4, '#ff6f91'); L('M-4 10Q0 13 4 10M-5 7L-13 5M5 7L13 5', T, 1.2); });
        g.restore();
      }); sichel(0, 0, 103);
    },
    maul(z, t, blick) {
      const o = S.maul.auf(t), haut = '#8d5bff', q = blick || { x: 0, y: 40 };
      for (let i = 0; i < 5; i++) bei(0, 0, -0.62 + i * 0.31, 1, () => { P('M-9-88C-7-108-2-118 3-120 6-112 9-100 9-88z', i % 2 ? '#ff8a3c' : '#ffb13c'); });
      K(0, 0, 97, '#6a3bd6'); g.save(); g.beginPath(); g.arc(0, 0, 97, 0, PI2); g.clip(); K(-10, -11, 96, haut); g.restore();
      E(-66, 14, 14, 9, '#ff7eb6'); E(66, 14, 14, 9, '#ff7eb6'); for (const [x, y, r] of [[-60, -58, 5], [-70, -42, 3.5], [58, 62, 5], [66, 48, 3], [-48, 74, 4]]) K(x, y, r, '#6a3bd6');
      for (const i of [0, 1]) { const x = i ? 34 : -34, d = hypot(q.x - x, q.y + 30) || 1, f = min(1, d / 40); K(x + 1.5, -28, 21, '#6a3bd6'); auge(x, -30, 20, S.maul.auge(t, i), (q.x - x) / d * f, (q.y + 30) / d * f, '#a982ff'); }
      g.lineWidth = 7; L('M-56-62L-18-50M56-62L18-50', T, 7);
      const ry = 6 + 21 * o; E(0, 42, 46, ry, '#ff5a7d'); E(0, 42, 40, max(1.6, ry - 6), '#3a0a2c');
      if (o > 0.1) { g.save(); g.beginPath(); g.ellipse(0, 42, 40, max(1, ry - 6), 0, 0, PI2); g.clip(); E(0, 42 + ry, 24, ry * 0.8, '#ff7d8c'); g.fillStyle = '#fff'; for (const x of [-26, -9, 8, 25]) { g.beginPath(); g.roundRect(x - 7, 36 - ry, 14, 9 + 6 * o, 3); g.fill(); } g.restore(); }
      K(1, 3, 11, '#c22c62'); K(0, 1, 10.500, '#ff5a7d'); K(-4, -3, 2.8, '#ffb3c4');
    },
    karussell(z, t) {
      for (const k of S.karussell.teller) { g.strokeStyle = '#8a4a2c'; g.lineWidth = 11; g.beginPath(); g.moveTo(0, 0); g.lineTo(k.x, k.y); g.stroke(); g.strokeStyle = '#b5683f'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(k.x, k.y); g.stroke(); }
      const a = S.karussell.lage(t).a;
      for (const k of S.karussell.teller) bei(k.x, k.y, -a, 1, () => { K(0, 0, k.r, T); K(0, 0, k.r - 1.6, WERT[k.pkt]); K(0, 0, k.r * 0.7, CREME); sichel(0, 0, k.r - 1.6, 0.2); Z(k.pkt, 0, 0, k.r * 0.78, WERT[k.pkt]); });
      K(0, 0, 25, T); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? CREME : '#ffc400'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 23, i * 0.785, i * 0.785 + 0.7854); g.fill(); } bei(0, 0, -a, 1, () => { K(0, 0, 11, T); Z(10, 0, 0, 13, '#fff'); });
    },
    ballons(z, t) {
      g.fillStyle = '#5b2c1a'; g.beginPath(); g.roundRect(-124, -124, 248, 248, 16); g.fill(); g.fillStyle = '#35206e'; g.beginPath(); g.roundRect(-115, -115, 230, 230, 10); g.fill(); g.save(); g.clip(); g.fillStyle = '#41298a'; for (let i = -5; i < 6; i++) { g.beginPath(); g.moveTo(i * 40, 160); g.lineTo(i * 40 + 20, 160); g.lineTo(i * 40 + 90, -160); g.lineTo(i * 40 + 70, -160); g.fill(); } g.restore();
      const F = [['#2b6cff', '#1a4fd0'], ['#12b76a', '#0b9456'], ['#ff8a3c', '#d8621a'], ['#f23d3d', '#c92636'], ['#ff5fa8', '#cf3a80']];
      for (const k of z.b) { if (k.leer) { ring(k.x, k.y, 2.5, '#8f7bd0', 1.5); continue; } const o = S.ballons.ort(k, t), f = k.pkt === 50 ? ['#ffc400', '#d99400'] : F[k.f];
        bei(o.x, o.y, 0.1 * sin(t + k.x), k.r / 20, () => { P('M-4 24L0 17 4 24z', f[1]); E(0, 0, 19, 20, f[1]); g.save(); g.beginPath(); g.ellipse(0, 0, 19, 20, 0, 0, PI2); g.clip(); E(-3, -3, 18.500, 19.500, f[0]); g.restore(); E(-8, -10, 3.2, 5.5, 'rgba(255,255,255,.75)', 0.6); Z(k.pkt, 0.5, 1, 17, k.pkt === 50 ? T : '#fff'); }); }
    },
    magnet(z, t) {
      const m = S.magnet.ort(z, t);
      K(0, 0, 103, T); K(0, 0, 100, '#5b7fa6'); K(0, 0, 74, '#dfe9f2'); K(0, 0, 48, '#5b7fa6'); K(0, 0, 26, '#dfe9f2'); K(0, 0, 10, '#f23d3d'); sichel(0, 0, 100, 0.15);
      g.save(); g.beginPath(); g.arc(0, 0, 100, 0, PI2); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const r = 34 + ((3 - i) * 30 + 30 - (t * 26) % 30); g.globalAlpha = 0.5 * (1 - r / 175); g.strokeStyle = '#f23d3d'; g.lineWidth = 4; g.beginPath(); g.arc(m.x, m.y, r, m.a + Math.PI - 0.55, m.a + Math.PI + 0.55); g.stroke(); } g.restore();
      Z('50', 0, 0, 10, '#fff'); Z('35', 0, -18.5, 10, T); Z('20', 0, -37, 10, '#fff'); Z('10', 0, -61, 10, T); Z('5', 0, -87, 10, '#fff');
      bei(m.x, m.y, m.a + Math.PI / 2, 1, () => { g.lineCap = 'butt'; g.lineJoin = 'round'; L('M-15 24V0A15 15 0 0 1 15 0V24', T, 17); L('M-15 22V0A15 15 0 0 1 15 0V22', '#f23d3d', 13); L('M-15 22V12M15 22V12', '#fff', 13); auge(-6, -14, 5.5, 1, 0, 0.8); auge(6, -14, 5.5, 1, 0, 0.8); });
    },
    wolle(z, t) {
      const F = [['#ff7fae', '#f0629a'], ['#fff1d6', '#f0dcb8'], ['#ff7fae', '#f0629a'], ['#fff1d6', '#f0dcb8']], R = [100, 68, 38, 13];
      for (let i = 0; i < 26; i++) { const a = i / 26 * PI2; L(`M${(cos(a) * 98).toFixed(1)} ${(sin(a) * 98).toFixed(1)}L${(cos(a + 0.03) * 108).toFixed(1)} ${(sin(a + 0.03) * 108).toFixed(1)}`, '#f0629a', 4); }
      R.forEach((r, i) => { K(0, 0, r, F[i][0]); const b = R[i + 1] || 0; g.strokeStyle = F[i][1]; g.lineWidth = 2; g.lineCap = 'round'; for (let q = r - 5; q > b + 2; q -= 9) { const n = Math.round(q * 0.62) || 1; g.beginPath(); for (let j = 0; j < n; j++) { const a = j / n * PI2, d = 0.3 * PI2 / n; g.moveTo(cos(a - d) * (q + 3), sin(a - d) * (q + 3)); g.lineTo(cos(a) * (q - 2.5), sin(a) * (q - 2.5)); g.lineTo(cos(a + d) * (q + 3), sin(a + d) * (q + 3)); } g.stroke(); } });
      K(0, 0, 13, '#f23d3d'); sichel(0, 0, 100); [0, 25, 53, 84].forEach((y, i) => { const s = i ? 15 : 13; if (i) E(0, -y, 15, 10, F[3 - i][0]); Z(S.wolle.wert(z, i), 0, -y, s, i ? T : '#fff'); });
    },
    dunkel(z) {
      K(0, 0, 103, '#5b2c1a'); K(0, 0, 99, '#b5683f'); g.save(); g.beginPath(); g.arc(0, 0, 99, 0, PI2); g.clip(); g.fillStyle = '#a65c36'; for (const y of [-70, -14, 40]) g.fillRect(-100, y, 200, 26); L('M-90-30Q-40-38 10-30T100-34M-80 24Q-20 14 30 24T95 20M-60 78Q0 70 60 80', '#8a4a2c', 1.6); g.restore();
      for (const k of z.b) { K(k.x + 1, k.y + 1.5, k.r, '#5b2c1a'); K(k.x, k.y, k.r, WERT[k.pkt]); K(k.x, k.y, k.r * 0.72, CREME); Z(k.pkt, k.x, k.y, k.r * 0.85, WERT[k.pkt]); } sichel(0, 0, 99);
    },
    enten(z, t) {
      g.fillStyle = '#8a4a2c'; g.beginPath(); g.roundRect(-124, -118, 248, 234, 14); g.fill(); g.save(); g.beginPath(); g.roundRect(-116, -110, 232, 218, 8); g.clip(); g.fillStyle = '#ffd9a0'; g.fillRect(-116, -110, 232, 218); K(74, -84, 13, '#fff1d6'); P('M-116-66Q-80-96-40-70T40-72T116-66V0H-116z', '#8fcf8a');
      S.enten.reihen.forEach((q, j) => {
        for (let i = 0; i < z.leer[j].length; i++) { const o = S.enten.ort(j, i, t), um = z.leer[j][i]; if (abs(o.x) > 150) continue;
          bei(o.x, o.y + (um ? o.r * 1.5 : 0), 0, o.r / 17, () => { g.scale(q.v > 0 ? 1 : -1, 1); if (um) { g.rotate(-1.4); } const f = ['#ff7eb6', '#ff9a3c', '#ffd23e'][j], d = ['#d9528d', '#d9741a', '#e0a912'][j]; P('M-17-2C-22-8-20-12-17-13-13-7-6-6 0-6L16-2C17 8 10 15-1 15-12 15-17 8-17-2z', d); P('M-17-2C-22-8-20-12-17-13-13-7-6-6 0-6L14-3C14 6 7 12-3 12-12 12-17 6-17-2z', f); K(8, -8, 9.5, f); P('M15-9L25-6 15-3z', '#f23d3d'); auge(10, -10, 3.6, 1, 0.4, 0); if (!um) { g.scale(q.v > 0 ? 1 : -1, 1); Z(q.pkt, q.v > 0 ? -5 : 5, 4.500, 11, T); } }); }
        const y = q.y + q.r * 0.75, h = [36, 42, 60][j]; for (const [f, v] of [['#4fa3e3', 0], ['#2f7fc4', 6]]) { g.fillStyle = f; g.beginPath(); g.moveTo(-116, y + v + h); for (let x = -116; x <= 116; x += 4) g.lineTo(x, y + v + 3 * sin(x * 0.16 + t * (q.v > 0 ? 2 : -2) + v)); g.lineTo(116, y + v + h); g.fill(); }
      }); g.restore();
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : '#f23d3d'; g.beginPath(); g.moveTo(-124 + i * 31, -120); g.lineTo(-93 + i * 31, -120); g.lineTo(-93 + i * 31, -104); g.arc(-108.5 + i * 31, -104, 15.5, 0, Math.PI); g.fill(); }
    },
    rad(z, t) {
      K(0, 0, 108, T); K(0, 0, 104, '#e2a52e'); const F = { '-20': '#2b1145', 5: '#a9c8ff', 10: '#fff1d6', 15: '#a9c8ff', 20: '#2b6cff', 25: '#18a88f', 30: '#12b76a', 35: '#18a88f', 40: '#ff8a3c', 50: '#b63bd6', 60: '#f23d3d' }; let w = 0; const G = Math.PI / 180;
      for (const [pkt, b] of S.rad.felder) { g.fillStyle = F[pkt]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 97, (w - 90) * G, (w + b - 90) * G); g.fill(); bei(0, 0, (w + b / 2) * G, 1, () => Z(pkt < 0 ? '−20' : pkt, 0, -80, b < 12 ? 11 : b < 20 ? 14 : 19, [5, 10, 15].includes(pkt) ? T : '#fff')); w += b; }
      w = 0; for (const [, b] of S.rad.felder) { bei(sin(w * G) * 100.5, -cos(w * G) * 100.5, 0, 1, () => { K(0, 0, 3, '#fff1d6'); }); w += b; }
      K(0, 0, 17, T); K(0, 0, 13, '#ffc400'); bei(0, 0, -S.rad.lage(t, z).a, 1, () => { auge(-4.500, -1, 3.8, 1, sin(t * 2), 0); auge(4.500, -1, 3.8, 1, sin(t * 2), 0); L('M-4 6Q0 9 4 6', T, 1.8); }); sichel(0, 0, 104, 0.14);
    },
    torte(z, t) {
      K(0, 0, 108, '#cfd9ea'); K(0, 0, 105, '#fff'); K(0, 0, 97, '#e4ebf6'); const G = Math.PI / 180; let w = 0;
      S.torte.stuecke.forEach(([pkt, b], i) => { const m = (w + b / 2) * G, a = (w + 1.2 - 90) * G, e = (w + b - 1.2 - 90) * G; w += b;
        if (z.leer[i]) { for (const [d, v, r] of [[40, -0.1, 2.4], [62, 0.14, 1.8], [76, -0.12, 2.8]]) K(sin(m + v) * d, -cos(m + v) * d, r, '#c98a5a'); return; }
        const sek = (r, f, dy = 0) => { g.fillStyle = f; g.beginPath(); g.moveTo(sin(m) * 3, -cos(m) * 3 + dy); g.arc(0, dy, r, a, e); g.fill(); }; const f = [['#ff9ec4', '#e0709c'], ['#fff1d6', '#e6cfa0'], ['#8a4a2c', '#5b2c1a']][i % 3]; sek(95, f[1]); sek(89, f[0]);
        g.fillStyle = i % 3 === 1 ? '#ff7fae' : '#fff'; for (let k = a + 0.09; k < e - 0.04; k += 0.17) { g.beginPath(); g.arc(cos(k) * 83, sin(k) * 83, 5.4, 0, PI2); g.fill(); }
        bei(0, 0, m, 1, () => Z(pkt, 0, -57, b < 30 ? 15 : 21, i % 3 === 2 ? '#fff' : T)); });
      if (!z.kirsche) { K(1.5, 3, 13, 'rgba(43,17,69,.2)'); K(0, 0, 14.5, '#fff'); K(0, 0, 11.5, '#c9152c'); K(-1, -1, 10, '#f23d3d'); L('M0-6Q4-18 14-22', '#2e8f55', 2.4); K(-4, -4, 2.4, '#ffb3b3'); }
    },
    spiegel(z, t) {
      for (let i = 0; i < 16; i++) bei(0, 0, i * PI2 / 16, 1, () => P('M-13-98Q0-122 13-98z', i % 2 ? '#e2a52e' : '#ffc94d'));
      K(0, 0, 106, '#b57a14'); K(0, 0, 103, '#ffc94d'); K(0, 0, 100, '#9adbe8'); K(0, 0, 54, '#e6fbff'); K(0, 0, 30, '#9adbe8'); K(0, 0, 12, '#f23d3d');
      g.save(); g.beginPath(); g.arc(0, 0, 100, 0, PI2); g.clip(); g.globalAlpha = 0.4; P('M-110 20L20-110H52L-110 52zM-110 74L74-110H84L-110 84z', '#fff'); g.restore();
      g.save(); g.scale(-1, 1); Z('50', 0, 0, 12, '#fff'); Z('35', 0, -21, 13, T); Z('20', 0, -42, 14, T); Z('10', 0, -76, 17, T); g.restore();
      for (const m of [-1, 1]) L(`M${m * 62} 6H${m * 88}M${m * 80}-2L${m * 88} 6 ${m * 80} 14`, '#2f7fa8', 5); sichel(0, 0, 100, 0.12);
    },
    bombe(z, t) {
      const n = S.bombe.stufe(t), k = n / 10, w = S.bombe.wert(t), u = (t % 7.2) / 6.2, knall = n >= 10;
      P('M-18-80H18V-102H-18z', '#8f95ad'); P('M-18-80H-4V-102H-18z', '#c9cfe0'); g.lineCap = 'round';
      if (!knall) { const rest = 1 - u, p = [[0, -102], [4, -126], [44, -130], [62, -108]], q = (v) => { const e = 1 - v; return [0, 1].map((i) => e ** 3 * p[0][i] + 3 * e * e * v * p[1][i] + 3 * e * v * v * p[2][i] + v ** 3 * p[3][i]); }; g.strokeStyle = '#d9a878'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 12; i++) { const [x, y] = q(rest * i / 12); g.lineTo(x, y); } g.stroke(); const [x, y] = q(rest); for (let i = 0; i < 7; i++) bei(x, y, i * 0.9 + t * 7, 1, () => P('M-2.500-4L0-14 2.500-4z', i % 2 ? '#ff8a3c' : '#ffe14d')); K(x, y, 5, '#fff'); }
      K(0, 6, 92, '#2b1145'); g.save(); g.beginPath(); g.arc(0, 6, 92, 0, PI2); g.clip(); K(-10, -6, 90, knall ? '#ff8a3c' : k > 0.7 && sin(t * 22) > 0 ? '#c92636' : '#4a3a8c'); g.restore(); E(-50, -44, 15, 9, 'rgba(255,255,255,.35)', -0.8);
      K(0, 6, 39, T); K(0, 6, 36, knall ? T : k > 0.7 ? '#ff5a4a' : k > 0.4 ? '#ffc400' : CREME); if (knall) { for (let i = 0; i < 11; i++) bei(0, 6, i * PI2 / 11 + 0.2, 1 + 0.1 * sin(t * 30), () => P('M-15-34L0-116 15-34z', i % 2 ? '#ffe14d' : '#f23d3d')); K(0, 6, 40, '#fff'); }
      Z(w < 0 ? '−20' : w, 0, 6, 33, knall ? '#f23d3d' : T); auge(-30, -48, 13, 1, 0.2, 0.6); auge(30, -48, 13, 1, -0.2, 0.6); L(k > 0.5 ? 'M-46-66L-22-60M46-66L22-60' : 'M-44-62L-22-66M44-62L22-66', T, 6); L(k > 0.6 ? 'M-20 66Q-10 56 0 66T20 66' : 'M-18 62Q0 72 18 62', '#fff', 5); Z('10', 0, 84, 12, '#fff');
    },
  };

  // ---- Leinwände und Maße
  const wandEl = document.getElementById('wand'), el = document.getElementById('bild'), gw = wandEl.getContext('2d'), gb = el.getContext('2d');
  const M = { w: 0, h: 0, cx: 0, cy: 0, u: 1, d: 1 }; let wandFarbe = -1;
  function messen(platz) {
    const w = innerWidth, h = innerHeight, d = min(2.5, devicePixelRatio || 1);
    if (w !== M.w || h !== M.h || d !== M.d) { for (const c of [wandEl, el]) { c.width = Math.round(w * d); c.height = Math.round(h * d); } wandFarbe = -1; }
    const b = platz.getBoundingClientRect(), u = min(b.width / 252, b.height / 262, 3.2), cx = b.left + b.width / 2, cy = b.top + b.height / 2 + 4 * u;
    if (cy !== M.cy || cx !== M.cx || u !== M.u) wandFarbe = -1; Object.assign(M, { w, h, d, u, cx, cy });
  }
  function wand(i) {
    if (wandFarbe === i) return; wandFarbe = i; g = gw; const { w, h, d } = M, [a, b, c] = WAND[i]; g.setTransform(d, 0, 0, d, 0, 0);
    g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let x = M.cx % 56 - 56; x < w; x += 56) g.fillRect(x, 0, 28, h);
    g.save(); g.globalAlpha = 0.35; K(M.cx, M.cy, M.u * 152, '#fff'); g.restore();
    const y = min(h - 60, M.cy + M.u * 131); g.fillStyle = c; g.fillRect(0, y, w, h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, y, w, 7); g.fillStyle = 'rgba(43,17,69,.18)'; g.fillRect(0, y + 12, w, 5);
    g.fillStyle = 'rgba(43,17,69,.1)'; for (let x = M.cx % 84 - 84; x < w; x += 84) { g.beginPath(); g.roundRect(x + 9, y + 32, 66, h, 8); g.fill(); }
  }
  const pix = (x, y) => ({ x: M.cx + x * M.u, y: M.cy + y * M.u }), einheit = (px, py) => ({ x: (px - M.cx) / M.u, y: (py - M.cy) / M.u });

  // ---- Pfeile
  function steckt(p, x, y, art) { // Spitze in 0/0, das Heck hängt leicht herunter
    const rand = art === 'gold' ? '#ffb000' : '#fff', k = art === 'gold' ? 1.22 : 1.1;
    bei(x, y, 0, art === 'dick' ? 1.55 : 1, () => { g.lineCap = 'round'; g.globalAlpha = 0.25; L('M0 0L9 11', T, 4); E(9, 14, 7, 6, T); g.globalAlpha = 1; L('M0 0L2.500 5', '#e9edf5', 2); L('M2.500 5L4.500 10', T, 4.4);
      bei(5.2, 11.5, -0.35, 1, () => {
        if (p > 3) { for (const [f, r] of [[T, 5.6 * k], [art === 'gold' ? '#ffb000' : FARBE[p], 4.7]]) for (const [x, y] of [[-5, -3.5], [5, -3.5], [-4.5, 4.5], [4.5, 4.5]]) K(x, y, r, f); K(0, 0, 2.2, T); return; } // Pink und Türkis: runde Flügel mit dunklem Rand
        g.save(); g.scale(k, k); P('M0-1.500L-8-8.500-9.500-1 0 1.500 9.500-1 8-8.500zM0-1.500L-8 7-5 9.500 0 1.500 5 9.500 8 7z', rand); g.restore(); P('M0-1L-7.200-6.800-8.200-1.300 0 1 8.200-1.300 7.200-6.800z', FARBE[p]); P('M0-1L-6.800 6.500-5 8 0 1 5 8 6.800 6.500z', DUNKEL[p]); K(0, 0, 1.7, T); }); });
  }
  function pfeil(p, art) { // von hinten unten gesehen, Spitze in 0/0, 100 lang
    if (art === 'dick') { g.scale(1.7, 1.15); } const gold = art === 'gold', hell = gold ? '#ffe27a' : '#c9cfe0', dunkel = gold ? '#e29a00' : '#8f95ad';
    g.lineCap = 'round'; L('M0 1V24', '#dfe5f0', 3.4); P('M-3.500 22H3.500L5.500 32V50L3.500 58H-3.500L-5.500 50V32z', dunkel); P('M-3.500 22H0V58H-3.500L-5.500 50V32z', hell); L('M-4.500 34H4.500M-4.500 40H4.500M-4.500 46H4.500', T, 1.6); L('M0 58V78', T, 4);
    P('M0 62L17 78 15 102 0 93-15 102-17 78z', T); P('M0 65L14.500 79 13 98 0 90-13 98-14.500 79z', gold ? '#ffd23e' : '#fff'); P('M0 65L14.500 79 13 98 0 90z', gold ? '#eca81c' : '#d9d3ea'); P('M0 65L7.200 72V94L0 90-7.200 94V72z', FARBE[p]); L('M0 66V90', T, 1.6);
  }
  const finger = FARBE.map((_, i) => i).map((i) => { const b = new Image(), roh = window.finger(i).replace('viewBox="0 0 100 240"', 'xmlns="http://www.w3.org/2000/svg" viewBox="0 -24 100 724" width="200" height="1448"').replace('<g class="asleep">', '<g display="none">'); b.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(roh); return b; });
  /** Die Hand: Zeigefinger mit Gesicht und Daumen klemmen den Pfeil ein. weg 0..1 schiebt sie nach unten hinaus. */
  function hand(p, x, y, { ohne, runter = 0, schweiss = 0, joker = null, t = 0 }) {
    const q = pix(x, y), s = max(0.8, M.u * 0.62); bei(q.x, q.y + runter * M.h * 0.8, 0, s, () => {
      g.lineCap = 'round'; const b = finger[p];
      bei(16, 26, -0.1, 0.62, () => { if (b.complete && b.naturalWidth) g.drawImage(b, 0, -24, 100, 724); });
      L('M-16 62L30 560', DUNKEL[p], 44); L('M-19 62L24 560', FARBE[p], 38); P('M-30 58C-31 44-8 42-7 56L-6 66C-12 70-24 71-29 67z', '#ffffff66');
      if (!ohne) { g.save(); pfeil(p, joker); g.restore(); }
      if (schweiss > 0) for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i * 0.37) % 1; g.globalAlpha = min(1, schweiss) * (1 - u); bei([78, 88, 12][i] + u * [14, 20, -12][i], 30 + i * 9 - 24 * u + 44 * u * u, 0, 1, () => P('M0-7C5 0 5 5 0 5S-5 0 0-7z', '#d8f3ff')); }
    });
  }
  function kreuz(x, y, w, zustand) { // Ring zeigt, wie weit die Hand gerade ausschlägt
    const f = zustand === 'ruhig' ? '#12b76a' : zustand === 'muede' ? '#f23d3d' : T, r = max(5, w); g.lineCap = 'round';
    ring(x, y, r, '#fff', 4.6); ring(x, y, r, f, 2.6); K(x, y, 2.9, '#fff'); K(x, y, 1.8, f);
  }

  // ---- Effekte: fliegende Zahlen, Splitter, herunterfallende Pfeile
  let fx = [];
  const effekt = (o) => fx.push({ alter: 0, ...o });
  function splitter(x, y, farben, n = 14, v = 90) { for (let i = 0; i < n; i++) { const a = Math.random() * PI2, k = v * (0.4 + Math.random()); effekt({ art: 'krume', x, y, vx: cos(a) * k, vy: sin(a) * k - 40, r: 2 + Math.random() * 3.5, f: farben[i % farben.length], dauer: 0.7 }); } }
  function effekte(dt) {
    fx = fx.filter((e) => (e.alter += dt) < e.dauer);
    for (const e of fx) { const k = e.alter / e.dauer;
      if (e.art === 'zahl') { const s = e.gr * (k < 0.15 ? 0.4 + k * 5 : 1.15 - min(0.15, (k - 0.15) * 0.6)), y = e.y - 16 * k; g.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; g.lineJoin = 'round'; g.font = s + 'px Shrikhand'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#fff'; g.lineWidth = s * 0.3; g.strokeText(e.text, e.x, y); g.fillStyle = e.f || T; g.fillText(e.text, e.x, y); g.globalAlpha = 1; }
      else if (e.art === 'krume') { e.vy += 260 * dt; e.x += e.vx * dt; e.y += e.vy * dt; K(e.x, e.y, e.r * (1 - k), e.f); }
      else if (e.art === 'fall') { e.vy += 420 * dt; e.x += e.vx * dt; e.y += e.vy * dt; bei(e.x, e.y, e.alter * e.dreh, 1, () => steckt(e.p, 0, 0, e.pf)); }
      else if (e.art === 'ring') { g.globalAlpha = 1 - k; ring(e.x, e.y, 6 + e.r * k, '#fff', 6 * (1 - k)); g.globalAlpha = 1; }
    }
  }

  /** Ein ganzes Bild. o: { id, z, t, dt, farbe, pfeile, wand, sitze, hand, flug, blick, tipp, ruck, hell, sockel, naehe }
      sockel: die Hand kommt hinter der Täfelung hervor (Startseite). naehe: { p, x, y, r }, fremde Pfeile in diesem Umkreis werden markiert */
  function bild(o) {
    wand(o.farbe); g = gb; const { d, u } = M, Sx = S[o.id], l = Sx.lage(o.t, o.z), fig = (p) => o.sitze[p]; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, M.w, M.h);
    g.save(); const r = o.ruck || 0; g.translate(M.cx + r * 3 * sin(o.t * 90), M.cy + r * 4 * cos(o.t * 80)); g.scale(u, u);
    // Schatten an der Wand, dann die Scheibe
    g.fillStyle = T; g.globalAlpha = 0.17; if (o.id === 'ballons' || o.id === 'enten') { g.beginPath(); g.roundRect(-117, -113, 248, 248, 16); g.fill(); } else if (o.id === 'karussell') { for (const k of Sx.teller) { const q = Scheiben.hinaus(l, k.x, k.y); K(q.x + 7, q.y + 11, k.r, T); } K(7, 11, 25, T); } else K(l.x + 7, l.y + 11, (o.id === 'klassik' ? 121 : o.id === 'kuckuck' ? 76 : 102) * l.s, T); g.globalAlpha = 1;
    bei(l.x, l.y, l.a, l.s, () => { const b = o.blick && Scheiben.hinein(l, o.blick.x, o.blick.y); g.lineCap = 'round'; MALEN[o.id](o.z, o.t, b); if (o.tipp) tipp(o.tipp, o.t); });
    for (const q of o.wand) steckt(fig(q.p), q.x, q.y);
    if (o.id === 'dunkel') {
      const b = o.blick || { x: 0, y: -400 }, hell = S.dunkel.blitz(o.t) || o.hell; if (!hell) { const v = g.createRadialGradient(b.x, b.y, 12, b.x, b.y, 44); v.addColorStop(0, 'rgba(24,10,48,0)'); v.addColorStop(0.7, 'rgba(24,10,48,.25)'); v.addColorStop(1, 'rgb(24,10,48)'); g.save(); g.beginPath(); g.arc(0, 0, 104, 0, PI2); g.clip(); g.fillStyle = v; g.fillRect(-120, -120, 240, 240); g.restore(); }
    }
    for (const q of o.pfeile) { const w = Scheiben.hinaus(l, q.x, q.y); steckt(fig(q.p), w.x, w.y, q.art); if (o.naehe && q.p !== o.naehe.p && hypot(q.x - o.naehe.x, q.y - o.naehe.y) <= o.naehe.r) { ring(w.x + 3, w.y + 5, 15 + sin(o.t * 20), '#fff', 5); ring(w.x + 3, w.y + 5, 15 + sin(o.t * 20), '#f23d3d', 2.6); } }
    if (o.hand && o.hand.kreuz) kreuz(o.hand.x, o.hand.y, o.hand.w, o.hand.zustand);
    g.restore();
    if (o.hand) { g.save(); if (o.sockel) { g.beginPath(); g.rect(0, 0, M.w, min(M.h - 60, M.cy + u * 131)); g.clip(); } hand(fig(o.hand.p), o.hand.x, o.hand.y, { ...o.hand, t: o.t }); g.restore(); }
    if (o.flug) { const k = o.flug.k, q = pix(o.flug.x, o.flug.y); bei(q.x, q.y - sin(k * Math.PI) * 26, 0, max(0.8, u * 0.62) * (1 - 0.62 * k), () => pfeil(fig(o.flug.p), o.flug.joker)); }
    g.save(); g.translate(M.cx, M.cy); g.scale(u, u); effekte(o.dt || 0); g.restore();
  }
  function tipp(h, t) { // Feld, mit dem bei 301 ein Pfeil reicht
    const R = Scheiben.RING, b = Math.PI / 20; g.strokeStyle = '#ffe14d'; g.lineWidth = 3.4 + sin(t * 5) * 1.2; g.lineJoin = 'round';
    if (!h.f) { g.beginPath(); g.arc(0, 0, h.ring === 'voll' ? R.voll : R.bull, 0, PI2); g.stroke(); return; }
    const m = Scheiben.FELDER.indexOf(h.f) * b * 2 - Math.PI / 2, [r0, r1] = { einfach: [R.t1, R.d0], doppel: [R.d0, R.d1], dreifach: [R.t0, R.t1] }[h.ring]; g.beginPath(); g.arc(0, 0, r1, m - b, m + b); g.arc(0, 0, r0, m + b, m - b, true); g.closePath(); g.stroke();
  }
  /** Kleines Standbild einer Scheibe. */
  function vorschau(c, id) {
    const k = c.width; g = c.getContext('2d'); g.setTransform(k / 262, 0, 0, k / 262, k / 2, k / 2 + (id === 'kuckuck' ? k * 0.1 : k * 0.01)); g.lineCap = 'round';
    const z = S[id].neu(Math.random), t = { kuckuck: 2.6, maul: 2, kaese: 1.5, bombe: 2.6 }[id] || 1; if (id === 'karussell') g.scale(1.15, 1.15); g.save(); MALEN[id](z, t, { x: 20, y: 10 }); g.restore();
    if (id === 'dunkel') { const v = g.createRadialGradient(-20, -10, 14, -20, -10, 62); v.addColorStop(0, 'rgba(24,10,48,0)'); v.addColorStop(1, 'rgb(24,10,48)'); g.fillStyle = v; g.beginPath(); g.arc(0, 0, 104, 0, PI2); g.fill(); }
  }
  window.Zeichnen = { vorschau, M, FARBE, DUNKEL, messen, bild, pix, einheit, effekt, splitter, leer() { fx = []; } };
})();
