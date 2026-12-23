/* Das Haus bei Nacht: Räume mit Möbeln, darüber die Dunkelheit, in die jede brennende Lampe ein Loch macht.
   Bild.male(c, S, sim, t, o) zeichnet in 360 × 206 Einheiten. o: { wahl, offen, erstes } */
(() => {
  const { text, kasten, linie, kreis, flaeche, verlauf } = Hand.zeichen;
  const BR = 360, HO = 206;
  const boden = (c, x, y, w, h, f, d = 7) => kasten(c, x, y + h - d, w, d, f);
  const fenster = (c, x, y, w, h) => { kasten(c, x - 3, y - 3, w + 6, h + 6, '#f0ede4', 2); kasten(c, x, y, w, h, verlauf(c, 0, y, 0, y + h, '#1a2c4d', '#3d5680')); kreis(c, x + w * 0.7, y + h * 0.3, 3, '#f4ecc8'); kasten(c, x + w / 2 - 1, y, 2, h, '#f0ede4'); kasten(c, x - 5, y + h + 3, w + 10, 3, '#dcd6c8'); };
  const tuer = (c, x, y, h, f = '#c49a6a') => { kasten(c, x - 2, y - h - 2, 34, h + 2, '#efe7da'); kasten(c, x, y - h, 30, h, f); kasten(c, x + 5, y - h + 7, 20, h * 0.36, 'rgba(0,0,0,.1)', 2); kasten(c, x + 5, y - h * 0.48, 20, h * 0.38, 'rgba(0,0,0,.1)', 2); kreis(c, x + 25, y - h * 0.48, 2, '#5c5042'); };
  const pflanze = (c, x, y, s = 1) => { flaeche(c, [[x - 7 * s, y - 12 * s], [x + 7 * s, y - 12 * s], [x + 5 * s, y], [x - 5 * s, y]], '#c8694a'); [[-11, -27], [-5, -36], [2, -39], [8, -34], [12, -25]].forEach(([a, b]) => { c.beginPath(); c.moveTo(x, y - 11 * s); c.quadraticCurveTo(x + a * s * 0.2, y + b * s, x + a * s, y + b * s); c.strokeStyle = '#4e8f58'; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.stroke(); }); };
  const stufen = (c, x, y, n, b, h, f) => { for (let i = 0; i < n; i++) kasten(c, x + i * b, y - (i + 1) * h, b * (n - i) + 1, h + 0.5, f); for (let i = 0; i < n; i++) kasten(c, x + i * b, y - (i + 1) * h, b + 2, 2, 'rgba(255,255,255,.35)'); };

  const RAUM = {
    flur(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#d9cdb8'); kasten(c, x, y + h - 52, w, 45, '#c9baa0'); boden(c, x, y, w, h, '#8a6a4c');
      const b = y + h - 7; tuer(c, x + w - 42, b, 82, '#7a9b8e');
      kasten(c, x + 9, b - 20, 34, 5, '#8a5f3c', 2); kasten(c, x + 12, b - 15, 3, 15, '#8a5f3c'); kasten(c, x + 37, b - 15, 3, 15, '#8a5f3c'); kasten(c, x + 12, b - 5, 12, 5, '#c5533c', 2); kasten(c, x + 26, b - 5, 12, 5, '#3f5f7c', 2);
    },
    kammer(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#e4dccb'); boden(c, x, y, w, h, '#a3a19a'); const b = y + h - 7;
      kasten(c, x + 62, b - 104, 92, 4, '#a57b4d'); kasten(c, x + 62, b - 70, 92, 4, '#a57b4d'); kasten(c, x + 62, b - 36, 92, 4, '#a57b4d'); [[62], [151]].forEach(([q]) => kasten(c, x + q, b - 110, 4, 110, '#8b6339'));
      [['#c5533c', 70, 24, 20], ['#e2b13c', 97, 18, 26], ['#4d7fa8', 120, 24, 16]].forEach(([f, q, l, t]) => kasten(c, x + q, b - 104 - t, l, t, f, 2));
      [0, 1, 2, 3, 4].forEach((i) => { kasten(c, x + 70 + i * 15, b - 87, 11, 17, 'rgba(200,226,220,.9)', 3); kasten(c, x + 71 + i * 15, b - 81, 9, 10, ['#b8402f', '#d88f2c', '#6f9a4a', '#b8402f', '#7a3f63'][i], 2); });
      kasten(c, x + 72, b - 60, 34, 24, '#caa777', 2); kasten(c, x + 87, b - 60, 4, 24, '#e6d3a8'); kasten(c, x + 112, b - 54, 30, 18, '#7d8f6b', 2); kasten(c, x + 70, b - 24, 38, 24, '#7b8ea0', 3); kasten(c, x + 114, b - 20, 30, 20, '#c98d5b', 3);
      linie(c, [[x + 196, b - 96], [x + 190, b - 12]], '#b98d57', 4); flaeche(c, [[x + 180, b - 14], [x + 200, b - 13], [x + 203, b], [x + 176, b]], '#d9b04a');
    },
    bad(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#dfe9e8'); const b = y + h - 8;
      for (let i = 0; i < 9; i++) for (let k = 0; k * 20 < w; k++) kasten(c, x + k * 20 + 0.7, b - 13 - i * 13, Math.min(18.6, w - k * 20 - 1), 11.6, (i + k) % 7 === 3 ? '#8fc0c0' : '#a9d0cf');
      boden(c, x, y, w, h, '#6d8389', 8);
      kasten(c, x + 60, b - 102, 48, 38, '#f0f3f1', 3); kasten(c, x + 63, b - 99, 42, 32, verlauf(c, x + 63, 0, x + 105, 0, '#cfe2ea', '#9fbdca'), 2);
      kasten(c, x + 58, b - 44, 52, 10, '#fff', 4); flaeche(c, [[x + 66, b - 35], [x + 102, b - 35], [x + 94, b - 24], [x + 74, b - 24]], '#eceff0'); kasten(c, x + 80, b - 26, 8, 26, '#dde2e2'); linie(c, [[x + 84, b - 44], [x + 84, b - 54], [x + 92, b - 54]], '#9ba7ab', 3);
      kasten(c, x + 126, b - 34, 78, 30, '#fff', 12); kasten(c, x + 124, b - 38, 82, 8, '#f3f5f5', 4); kreis(c, x + 146, b - 41, 5, '#f7fbfd'); kreis(c, x + 156, b - 43, 7, '#f7fbfd'); kreis(c, x + 168, b - 41, 5, '#f7fbfd'); kasten(c, x + 178, b - 47, 15, 9, '#ffd23e', 5); kreis(c, x + 190, b - 48, 5, '#ffd23e'); kasten(c, x + 194, b - 48, 5, 3, '#f07d1a', 1);
    },
    oben(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#cfd6e0'); boden(c, x, y, w, h, '#94714e'); const b = y + h - 7;
      fenster(c, x + 40, y + 20, 34, 30); kasten(c, x + 8, b - 22, 74, 16, '#fff', 4); kasten(c, x + 8, b - 26, 22, 10, '#f3f1ea', 4); kasten(c, x + 28, b - 24, 56, 18, '#5b7fa6', 4); kasten(c, x + 5, b - 36, 5, 36, '#8b6339'); kasten(c, x + 84, b - 20, 4, 20, '#8b6339');
      kasten(c, x + 100, y + 2, 5, h - 9, '#eae6dc');
      kasten(c, x + 142, b - 25, 96, 3, '#a57b4d'); for (let i = 0; i < 9; i++) kasten(c, x + 145 + i * 11, b - 23, 2.4, 23, '#c09a6c');
      kasten(c, x + 258, y + 2, 5, h - 9, '#eae6dc'); fenster(c, x + 296, y + 18, 34, 30); kasten(c, x + 272, b - 30, 32, 30, '#c98d5b', 2); kasten(c, x + 275, b - 26, 26, 9, '#b57b49', 2); kasten(c, x + 275, b - 14, 26, 9, '#b57b49', 2); pflanze(c, x + 334, b, 0.8);
    },
    unten(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#e6d5bd'); boden(c, x, y, w, h, '#94714e'); const b = y + h - 7;
      kasten(c, x + 88, y, 5, h - 7, '#eae6dc'); stufen(c, x + 128, b, 9, 10, 9.4, '#b88d5e'); kasten(c, x + 218, y + 9, 5, h - 16, '#e6d5bd');
      kasten(c, x + 254, y, 5, h - 7, '#eae6dc'); fenster(c, x + 276, y + 16, 40, 28); kasten(c, x + 264, b - 16, 38, 12, '#a65a4a', 4); kasten(c, x + 264, b - 27, 8, 22, '#b8695a', 4); kasten(c, x + 296, b - 21, 8, 17, '#b8695a', 4);
      tuer(c, x + 8, b, 66, '#5d7f94');
    },
    stock(c, x, y, w, h, n) {
      kasten(c, x, y, w, h, ['#dccfba', '#d3dcd2', '#d6d3e0'][n]); kasten(c, x, y + h - 26, w, 20, ['#c4b194', '#b6c6b6', '#bdb8cd'][n]); boden(c, x, y, w, h, '#77777c', 6); const b = y + h - 6;
      [[258, ['#8b4f3f', '#3f6b78', '#6b5a86'][n]], [318, ['#5d7a52', '#9b6a35', '#43597a'][n]]].forEach(([q, f]) => { tuer(c, x + q, b, 47, f); kasten(c, x + q + 6, b - 2, 20, 2, '#4b4038'); });
      if (n < 2) { stufen(c, x + 136, b, 9, 9, 6.6, '#a8a49b'); linie(c, [[x + 136, b - 17], [x + 216, b - 60]], '#6b4a34', 3); }
      fenster(c, x + 60, y + 10, 24, 26); if (n === 2) pflanze(c, x + 74, b, 0.7);
      text(c, ['EG', '1', '2'][n], x + 240, y + 34, 15, 'rgba(40,40,50,.45)', 'center', 1);
    },
    kueche(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#eadfca'); boden(c, x, y, w, h, '#b08b63'); const b = y + h - 7;
      kasten(c, x + 48, b - 56, 178, 4, '#4a4540', 1); kasten(c, x + 50, b - 52, 174, 52, '#5a8a80'); [[50, 34], [132, 0], [182, 42]].forEach(([q, l]) => l && [0].forEach(() => { kasten(c, x + q + 3, b - 48, l - 4, 42, '#6b9c92', 2); kasten(c, x + q + l / 2 - 5, b - 42, 10, 2.4, '#e8e4d8', 1); }));
      kasten(c, x + 86, b - 52, 46, 50, '#d3d8da', 2); kasten(c, x + 91, b - 36, 36, 26, '#2b343b', 3); [0, 1, 2, 3].forEach((i) => kreis(c, x + 94 + i * 10, b - 44, 2.6, '#7a858b'));
      kasten(c, x + 48, b - 130, 60, 36, '#6b9c92', 2); kasten(c, x + 50, b - 128, 27, 32, '#7daba1', 2); kasten(c, x + 79, b - 128, 27, 32, '#7daba1', 2); fenster(c, x + 150, b - 128, 42, 34);
      kasten(c, x + 60, b - 66, 9, 10, '#c5533c', 2); kasten(c, x + 72, b - 63, 7, 7, '#e2b13c', 2);
    },
    garten(c, x, y, w, h) {
      kasten(c, x, y, w, h + 16, verlauf(c, 0, y, 0, y + h, '#16233f', '#3c5a74')); [[30, 20], [80, 34], [140, 14], [200, 28], [236, 52], [170, 50], [110, 58]].forEach(([a, d]) => kreis(c, x + a, y + d, 1.1, '#e9efff')); kreis(c, x + 226, y + 26, 11, '#f3ecc9'); kreis(c, x + 221, y + 23, 10, '#24395a');
      const b = y + h - 7; [[60, 30], [150, 44], [250, 34]].forEach(([a, r]) => kreis(c, x + a, b - 6, r, '#26483d')); kasten(c, x, b - 12, w, 40, '#3d6b45');
      kasten(c, x, b - 14, 66, 6, '#b9a68a'); kasten(c, x, y, 7, h - 20, '#d9cdb8');
      c.beginPath(); c.ellipse(x + 214, b + 1, 42, 9, 0, 0, 7); c.fillStyle = '#7e8c86'; c.fill(); c.beginPath(); c.ellipse(x + 214, b, 36, 6.5, 0, 0, 7); c.fillStyle = '#39799b'; c.fill(); flaeche(c, [[x + 204, b], [x + 212, b - 3], [x + 212, b + 3]], '#f07d1a'); c.beginPath(); c.ellipse(x + 216, b, 6, 2.6, 0, 0, 7); c.fillStyle = '#f07d1a'; c.fill();
      kasten(c, x + 113, b - 60, 5, 52, '#39434a'); for (let i = 0; i < 6; i++) kasten(c, x + 72 + i * 15, b - 7 + (i % 2) * 2, 11, 4, '#a7a294', 2);
      [[146, 0], [152, -6], [140, -5]].forEach(([a, d]) => { linie(c, [[x + a, b - 8], [x + a, b - 22 + d]], '#4f8a4d', 2); kreis(c, x + a, b - 24 + d, 4.5, '#d3486a'); });
    },
    garage(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#cfd2cf'); boden(c, x, y, w, h, '#7c8083'); const b = y + h - 7;
      for (let i = 0; i < 6; i++) kasten(c, x + 96, y + 34 + i * 7, 104, 5.6, '#e6e8e6', 1);
      kasten(c, x + 206, b - 42, 66, 5, '#a57b4d', 1); kasten(c, x + 210, b - 37, 4, 37, '#8b6339'); kasten(c, x + 264, b - 37, 4, 37, '#8b6339'); kasten(c, x + 208, b - 106, 60, 30, '#b98d57', 2); [[214, 18], [222, 14], [231, 20], [240, 12], [250, 17]].forEach(([q, l]) => linie(c, [[x + q, b - 100], [x + q, b - 100 + l]], '#47525a', 3)); kasten(c, x + 214, b - 52, 20, 10, '#c5533c', 2);
      Bild.auto(c, x + 128, b - 4, 1.3);
    },
    alt(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#e2c98f'); for (let i = 0; i < w / 18; i++) for (let k = 0; k < 7; k++) kreis(c, x + 9 + i * 18, y + 12 + k * 18 + (i % 2) * 9, 3.2, i % 2 ? '#d1834a' : '#c4a45f'); boden(c, x, y, w, h, '#7a5236'); const b = y + h - 7;
      kasten(c, x + 60, b - 40, 80, 5, '#d8d3c4', 2); kasten(c, x + 66, b - 35, 4, 35, '#a9a9a4'); kasten(c, x + 130, b - 35, 4, 35, '#a9a9a4'); kasten(c, x + 48, b - 24, 16, 4, '#c5533c', 2); linie(c, [[x + 50, b - 20], [x + 48, b]], '#a9a9a4', 2.4); linie(c, [[x + 62, b - 20], [x + 64, b]], '#a9a9a4', 2.4); linie(c, [[x + 48, b - 22], [x + 44, b - 46]], '#a9a9a4', 2.4); kasten(c, x + 40, b - 50, 8, 16, '#c5533c', 3);
      kasten(c, x + 160, b - 54, 48, 54, '#e9ebe4', 3); kasten(c, x + 166, b - 38, 36, 28, '#c9cdc6', 3); [0, 1, 2, 3].forEach((i) => kreis(c, x + 169 + i * 10, b - 46, 3, '#3a4148')); kasten(c, x + 170, b - 66, 20, 12, '#4d7fa8', 3); fenster(c, x + 150, y + 42, 36, 34); kreis(c, x + 34, y + 56, 11, '#fff'); linie(c, [[x + 34, y + 56], [x + 34, y + 49]], '#333', 2); linie(c, [[x + 34, y + 56], [x + 39, y + 58]], '#333', 2);
    },
    werk(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#cdc4b4'); for (let i = 0; i < 12; i++) kasten(c, x + i * 31, y, 1.4, h, 'rgba(0,0,0,.08)'); boden(c, x, y, w, h, '#8f8a80'); const b = y + h - 7;
      kasten(c, x + 96, b - 40, 84, 7, '#c69a62', 2); kasten(c, x + 102, b - 33, 7, 33, '#a57b4d'); kasten(c, x + 166, b - 33, 7, 33, '#a57b4d'); kreis(c, x + 138, b - 42, 13, '#aab3b6'); kasten(c, x + 96, b - 40, 84, 7, '#c69a62', 2);
      [0, 1, 2, 3].forEach((i) => kasten(c, x + 318 + i * 9, b - 90 + i * 6, 7, 90 - i * 6, ['#d9a866', '#c69a62', '#e6bf85', '#b98650'][i], 1)); linie(c, [[x + 150, b - 52], [x + 156, b - 116], [x + 214, b - 124], [x + 248, b - 92]], '#9fa9ad', 11); linie(c, [[x + 150, b - 52], [x + 156, b - 116], [x + 214, b - 124], [x + 248, b - 92]], '#bcc5c8', 5);
      kasten(c, x + 236, b - 26, 66, 26, '#7d8b91', 4); for (let i = 0; i < 9; i++) kreis(c, x + 108 + i * 8, b - 1 - (i % 3), 3, '#e3c48f');
    },
    buero(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#d5dcd9'); boden(c, x, y, w, h, '#5f6f78'); const b = y + h - 7; fenster(c, x + 96, y + 26, 52, 40); fenster(c, x + 172, y + 26, 52, 40); fenster(c, x + 248, y + 26, 52, 40);
      [0, 1, 2].forEach((i) => { const q = x + 80 + i * 80; kasten(c, q, b - 34, 70, 4, '#c69a62', 1); kasten(c, q + 4, b - 30, 3, 30, '#8b959a'); kasten(c, q + 63, b - 30, 3, 30, '#8b959a'); }); pflanze(c, x + 332, y + 84, 0.8); kasten(c, x + 316, y + 84, 34, 4, '#c69a62'); kasten(c, x + 6, b - 44, 40, 44, '#9aa7a6', 2); [0, 1, 2].forEach((i) => kasten(c, x + 9, b - 41 + i * 14, 34, 11, '#b3bfbd', 1));
    },
    stall(c, x, y, w, h) {
      kasten(c, x, y, w, h, '#a97d55'); for (let i = 0; i < 18; i++) kasten(c, x + i * 21, y, 1.6, h, 'rgba(50,25,10,.25)'); boden(c, x, y, w, h, '#8d7f6a'); const b = y + h - 7; for (let i = 0; i < 46; i++) linie(c, [[x + 100 + i * 5.6, b - 2 - (i % 4)], [x + 107 + i * 5.6, b - 5 + (i % 3) * 2]], ['#e0bf62', '#cfa849', '#eed07a'][i % 3], 1.8);
      kuh(c, x + 158, b, 1); kuh(c, x + 238, b, 0.86, 1); kasten(c, x + 300, b - 30, 44, 12, '#8d99a0', 4); kasten(c, x + 303, b - 29, 38, 5, '#5b9fc4', 2); kasten(c, x + 306, b - 18, 4, 18, '#6d787e'); kasten(c, x + 334, b - 18, 4, 18, '#6d787e');
      kasten(c, x + 96, b - 32, 256, 3, '#7b5636'); kasten(c, x + 200, b - 44, 5, 44, '#7b5636'); kasten(c, x + 284, b - 44, 5, 44, '#7b5636');
    },
  };
  function kuh(c, x, y, s, d) {
    c.save(); c.translate(x, y); c.scale(d ? -s : s, s);
    [-24, -14, 12, 21].forEach((q) => kasten(c, q, -20, 6, 20, '#e9e3da', 1)); kasten(c, -30, -46, 60, 30, '#f4efe7', 12); c.beginPath(); c.ellipse(-8, -34, 12, 8, 0.3, 0, 7); c.fillStyle = '#4a3a33'; c.fill(); c.beginPath(); c.ellipse(16, -38, 8, 6, -0.4, 0, 7); c.fill(); kasten(c, 22, -58, 22, 18, '#f4efe7', 7); kasten(c, 34, -50, 14, 12, '#e5a7a0', 5); kreis(c, 36, -53, 2, '#2b2320'); linie(c, [[26, -57], [18, -61]], '#4a3a33', 5); linie(c, [[28, -59], [27, -65]], '#d8cda9', 3); linie(c, [[-30, -42], [-36, -22]], '#e9e3da', 3); kasten(c, 2, -18, 12, 6, '#e5a7a0', 3); c.restore();
  }

  /** Geräte, Mitte unten-mittig bei x, y. */
  const G = {
    sauger(c, an, t) { linie(c, [[4, -4], [16, -22], [22, 8]], '#5a646b', 3); kasten(c, 14, 7, 16, 4, '#3a4349', 2); kasten(c, -18, -7, 26, 16, '#c5402f', 7); kreis(c, -12, 9, 4, '#2b3338'); kreis(c, 4, 9, 4, '#2b3338'); if (an) for (let i = 0; i < 3; i++) kreis(c, 34 - ((t * 40 + i * 6) % 18), 8 - i * 2, 1.4, '#a59a86'); },
    foen(c, an, t) { kasten(c, -14, -12, 26, 13, '#7a4a9c', 6); kasten(c, -8, -2, 8, 16, '#7a4a9c', 3); kasten(c, 11, -9, 5, 8, '#3a3340', 1); if (an) [0, 1, 2].forEach((i) => linie(c, [[19, -9 + i * 4], [26 + Math.sin(t * 20 + i) * 3, -9 + i * 4]], '#f2b05a', 1.6)); },
    wasch(c, an, t) { kasten(c, -20, -24, 40, 46, '#f4f6f5', 4); kreis(c, 0, 1, 13.5, '#aab4b8'); kreis(c, 0, 1, 10.5, '#31546b'); c.save(); c.translate(0, 1); c.rotate(an ? t * 4 : 0.4); kasten(c, -8, -2, 9, 6, '#d5574a', 3); kasten(c, 0, 2, 7, 5, '#e8c33a', 2); c.restore(); kasten(c, -16, -21, 12, 5, '#d5dbdc', 1); kreis(c, 13, -18, 2.4, an ? '#f07d1a' : '#8b969b'); },
    kuehl(c, an) { kasten(c, -15, -36, 30, 60, '#eef1ef', 5); kasten(c, -15, -14, 30, 1.6, '#b4bcbb'); kasten(c, 9, -31, 2.4, 12, '#98a2a3', 1); kasten(c, 9, -9, 2.4, 18, '#98a2a3', 1); kreis(c, -10, -31, 1.7, an ? '#3fbf6a' : '#98a2a3'); },
    spuel(c, an, t) { kasten(c, -18, -20, 36, 40, '#dde2e3', 3); kasten(c, -18, -20, 36, 8, '#3c474e', 3); kreis(c, 12, -16, 1.8, an ? '#f07d1a' : '#74828a'); if (an) [0, 1, 2].forEach((i) => kreis(c, -9 + i * 9, 6 - ((t * 14 + i * 7) % 14), 2.2, '#8cc3e0')); else kasten(c, -9, -6, 18, 2.4, '#a5afb3', 1); },
    kocher(c, an, t) { flaeche(c, [[-9, -12], [9, -12], [12, 12], [-12, 12]], '#cfd6d9'); kasten(c, 11, -8, 6, 14, '#39434a', 3); kasten(c, -6, -16, 12, 5, '#39434a', 2); kasten(c, -13, 12, 26, 4, '#39434a', 2); if (an) [0, 1].forEach((i) => kreis(c, -3 + i * 6 + Math.sin(t * 3 + i) * 2, -20 - ((t * 10 + i * 6) % 12), 3, 'rgba(240,245,250,.6)')); },
    pumpe(c, an, t) { kasten(c, -12, -4, 24, 15, '#3a4a50', 5); kasten(c, -4, -9, 8, 6, '#2b373c', 2); if (an) for (let i = 0; i < 9; i++) { const q = ((t * 0.9 + i / 9) % 1), d = i % 2 ? 1 : -1; kreis(c, d * q * 13, -9 - 58 * q * (1 - q) * 1.0, 1.7, '#9fd3ee'); } },
    grill(c, an) { linie(c, [[-10, 2], [-13, 20]], '#4a545a', 3); linie(c, [[10, 2], [13, 20]], '#4a545a', 3); kasten(c, -18, -6, 36, 10, '#2f383e', 5); [0, 1, 2, 3].forEach((i) => kasten(c, -13 + i * 7, -8, 5, 2.4, an ? '#ff6a2e' : '#6d787e', 1)); kasten(c, -8, -13, 14, 5, '#b8693f', 2.5); },
    radio(c, an, t) { kasten(c, -17, -9, 34, 20, '#9b6a35', 4); kasten(c, -14, -6, 16, 14, '#e2cf9a', 2); kreis(c, 10, 2, 4, '#e2cf9a'); kasten(c, 5, -6, 10, 4, an ? '#ffd36b' : '#6b5a3c', 1); if (an) [0, 1].forEach((i) => text(c, '♪', 14 + i * 7, -14 - ((t * 9 + i * 5) % 10), 10, '#ffe7a8', 'center', 1)); },
    pc(c, an) { kasten(c, -17, -22, 26, 19, '#20282e', 2); kasten(c, -15, -20, 22, 15, an ? '#79bfe6' : '#39444b'); if (an) { kasten(c, -13, -17, 12, 2, '#fff'); kasten(c, -13, -13, 16, 2, '#d5ecf8'); kasten(c, -13, -9, 9, 2, '#d5ecf8'); } kasten(c, -7, -4, 6, 6, '#20282e'); kasten(c, 11, -18, 9, 21, '#39444b', 1); kreis(c, 15.5, -14, 1.5, an ? '#5fe08a' : '#6d787e'); },
    druck(c, an) { kasten(c, -14, -8, 28, 14, '#e5e8e6', 3); kasten(c, -9, -15, 18, 8, '#c7cecc', 1); kasten(c, -9, 3, 18, 8, '#fff', 1); kreis(c, 10, -4, 1.6, an ? '#5fe08a' : '#8b969b'); },
    traenke(c, an, t) { kasten(c, -18, 0, 36, 10, '#8d99a0', 4); kasten(c, -15, 1, 30, 4, '#5b9fc4', 2); if (an) [0, 1, 2].forEach((i) => linie(c, [[-8 + i * 8, -3], [-8 + i * 8 + Math.sin(t * 3 + i) * 2, -10]], 'rgba(255,190,120,.8)', 1.8)); },
    tv(c, an, t) { kasten(c, -22, -20, 44, 27, '#171d21', 2); kasten(c, -20, -18, 40, 23, an ? `hsl(${205 + Math.sin(t * 2.3) * 24},55%,${56 + Math.sin(t * 5) * 8}%)` : '#2b343a'); kasten(c, -6, 7, 12, 4, '#171d21'); },
    lader(c, an) { kasten(c, -5, -11, 11, 21, '#1f272c', 2.5); kasten(c, -3.6, -8.6, 8.2, 15, an ? '#7fe0a0' : '#3a454b', 1); if (an) flaeche(c, [[1, -7], [-2, 0], [0.6, 0], [0, 5], [3.4, -2], [0.8, -2]], '#145c30'); },
  };
  function geraet(c, art, x, y, s, an, t, tot) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    G[art](c, tot ? 0 : an, t || 0);
    if (tot) for (let i = 0; i < 3; i++) kreis(c, -4 + i * 5, -20 - (((t || 0) * 9 + i * 8) % 22), 3 + i, 'rgba(90,90,95,.5)');
    c.restore();
  }
  const auto = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-42, -8); c.quadraticCurveTo(-42, -20, -30, -21); c.quadraticCurveTo(-20, -36, -4, -36); c.quadraticCurveTo(16, -36, 24, -22); c.quadraticCurveTo(42, -20, 43, -8); c.closePath(); c.fillStyle = '#3f8f9c'; c.fill(); flaeche(c, [[-24, -22], [-16, -32], [-3, -33], [-3, -22]], '#cfe4ea'); flaeche(c, [[1, -22], [1, -33], [12, -31], [19, -22]], '#cfe4ea'); [-24, 24].forEach((q) => { kreis(c, q, -7, 9, '#20282e'); kreis(c, q, -7, 4, '#a9b4b8'); }); kasten(c, 37, -17, 6, 4, '#ffe9a0', 2); c.restore(); };

  // ---------- Installation im Haus ----------
  const icon = {
    uv: (c, x, y) => { kasten(c, x - 15, y - 19, 30, 38, '#eef0ec', 3); kasten(c, x - 12, y - 11, 24, 8, '#b5bdbb', 1); kasten(c, x - 12, y + 3, 24, 8, '#b5bdbb', 1); [0, 1, 2, 3, 4].forEach((i) => { kasten(c, x - 11 + i * 4.8, y - 10, 3, 6, '#26343f'); kasten(c, x - 11 + i * 4.8, y + 4, 3, 6, '#26343f'); }); },
    dose: (c, x, y) => { kreis(c, x, y, 8.5, '#f4f5f1'); kreis(c, x, y, 6.6, '#cfd5d1'); linie(c, [[x - 3, y], [x + 3, y]], '#7d888b', 1.6); },
    schalt: (c, x, y, st) => { kasten(c, x - 8, y - 8, 16, 16, '#fff', 3); kasten(c, x - 5, y - 5, 10, 10, '#d9deda', 2); kasten(c, x - 5, st.a || st.p ? y - 5 : y, 10, 5, '#fff', 1.5); },
    steck: (c, x, y) => { kasten(c, x - 8, y - 8, 16, 16, '#fff', 3); kreis(c, x, y, 5.6, '#c5ccc8'); kreis(c, x - 2.3, y, 1.1, '#20282e'); kreis(c, x + 2.3, y, 1.1, '#20282e'); },
    herd: (c, x, y) => { kasten(c, x - 10, y - 8, 20, 16, '#fff', 3); [0, 1, 2].forEach((i) => kreis(c, x - 5 + i * 5, y, 1.8, '#d5402b')); },
    wallbox: (c, x, y, st) => { kasten(c, x - 9, y - 12, 18, 24, '#f6f7f4', 4); kasten(c, x - 6, y - 9, 12, 8, '#1c252c', 2); kreis(c, x, y + 5, 3.4, st.an ? '#3fbf6a' : '#7d888b'); },
    bm: (c, x, y, st) => { kasten(c, x - 6, y - 8, 12, 10, '#f6f7f4', 3); kreis(c, x, y + 4, 5.5, '#dfe4e0'); kreis(c, x, y + 4, 3.2, st.r ? '#e2502f' : '#8c979c'); },
    motor: (c, x, y) => { kasten(c, x - 18, y - 11, 26, 22, '#3f6f8f', 4); for (let i = 0; i < 4; i++) kasten(c, x - 15 + i * 6, y - 11, 2, 22, '#2f5670'); kreis(c, x + 17, y, 14, '#59656c'); kreis(c, x + 17, y, 11, '#263037'); },
    tk: (c, x, y) => { kasten(c, x - 9, y - 12, 18, 24, '#e9b91f', 3); kreis(c, x, y - 5, 4, '#c8321f'); kreis(c, x, y + 5, 4, '#2f9a4d'); },
  };
  ['aus', 'serie', 'wechsel', 'kreuz', 'taster'].forEach((a) => { icon[a] = icon.schalt; });
  const GO = { kuehl: [0, 16], wasch: [0, 40], spuel: [0, -6], foen: [22, -2], kocher: [20, 0], sauger: [-34, 20], pumpe: [0, 22], grill: [36, 20], radio: [24, -6], pc: [6, -14], druck: [2, -20], traenke: [2, 40], tv: [8, -34], lader: [-18, 6] };
  const GS = { kuehl: 1.15, wasch: 1.1, pc: 0.95 };

  function kabelweg(S, k, A) {
    const a = A.box[k.von], b = A.box[k.nach], c = A.kabel.find((q) => q.id === k.id);
    if (c.erde) return [[a.x, a.y], [a.x, 197], [b.x, 197], [b.x, b.y]];
    const i = A.kabel.indexOf(c), hoch = Math.min(a.y, b.y), r = A.raeume.find((q) => a.y >= q[2] && a.y <= q[2] + q[4]) || A.raeume[0], y = hoch < r[2] + 30 ? hoch : r[2] + 10 + (i % 4) * 4;
    return [[a.x, a.y], [a.x, y], [b.x, y], [b.x, b.y]];
  }

  let hinten = null, dunkel = null;
  function male(c, S, sim, t, o) {
    const A = Anlagen[S.anl], sk = c.getTransform().a;
    if (!hinten || hinten.anl !== S.anl || hinten.sk !== sk) {
      hinten = document.createElement('canvas');
      hinten.width = BR * sk; hinten.height = HO * sk; hinten.anl = S.anl; hinten.sk = sk;
      const h = hinten.getContext('2d');
      h.scale(sk, sk);
      kasten(h, 0, 0, BR, HO, '#3b3530'); kasten(h, 0, 190, BR, 16, '#5a4a3a'); for (let i = 0; i < 24; i++) kreis(h, (i * 47) % 360, 195 + (i * 7) % 9, 1.6, '#75624e');
      A.raeume.forEach(([art, x, y, w, hh, n]) => { h.save(); h.beginPath(); h.rect(x, y, w, art === 'garten' ? hh + 16 : hh); h.clip(); RAUM[art](h, x, y, w, hh, n); h.restore(); });
      dunkel = document.createElement('canvas');
      dunkel.width = BR; dunkel.height = HO;
    }
    c.drawImage(hinten, 0, 0, BR, HO);
    A.boxen.forEach((b) => {
      const st = S.b[b.id];
      if (b.art === 'steck' && st.stk) { const [dx, dy] = GO[b.g.b], I = sim.I(`${b.id}.last`); geraet(c, b.g.b, b.x + dx, b.y + dy, GS[b.g.b] || 0.9, st.an && I > 0.02 ? 1 : 0, t, st.gd.tot); }
      if (b.art === 'herd') [1, 2, 3].forEach((i) => { const h = Math.min(1, (sim.I(`HD.p${i}`) / 8.7) ** 2); if (h > 0.02) { c.globalAlpha = h; kasten(c, b.x - 34 + i * 12, 125, 10, 3, '#ff5a2a', 1); c.globalAlpha = 1; } });
      if (b.art === 'wallbox' && st.an) linie(c, [[b.x, b.y + 12], [b.x + 6, b.y + 46], [b.x + 30, b.y + 48]], '#20282e', 3);
    });
    // Dunkelheit
    const d = dunkel.getContext('2d');
    d.globalCompositeOperation = 'source-over';
    d.clearRect(0, 0, BR, HO);
    d.fillStyle = A.boxen.some((b) => b.art === 'lampe') ? 'rgba(13,21,42,.66)' : 'rgba(13,21,42,.12)'; // ohne eigene Lampe brennt das Arbeitslicht
    d.fillRect(0, 0, BR, HO);
    d.globalCompositeOperation = 'destination-out';
    const licht = [];
    A.boxen.forEach((b) => {
      const st = S.b[b.id];
      if (b.art === 'lampe') { const h = Pruefung.licht(b, st, sim); if (h > 0) licht.push([b, h * (sim.flacker || 1)]); }
    });
    licht.forEach(([b, h]) => {
      const r = A.raeume.find((q) => b.x >= q[1] && b.x <= q[1] + q[3] && b.y >= q[2] && b.y <= q[2] + q[4] + 2), R = h < 0.1 ? 16 : 230;
      d.save();
      d.beginPath(); d.rect(r[1], r[2], r[3], r[4] + (r[0] === 'garten' ? 16 : 0)); if (A.id === 'treppe') d.rect(100, 94, 156, 94); d.clip();
      const g = d.createRadialGradient(b.x, b.y, 2, b.x, b.y, R);
      g.addColorStop(0, `rgba(0,0,0,${Math.min(1, h * 1.1 + 0.05)})`); g.addColorStop(0.55, `rgba(0,0,0,${Math.min(0.93, h * 0.9)})`); g.addColorStop(1, h < 0.1 ? 'rgba(0,0,0,0)' : `rgba(0,0,0,${Math.min(0.7, h * 0.6)})`);
      d.fillStyle = g; d.fillRect(0, 0, BR, HO); d.restore();
    });
    d.globalCompositeOperation = 'source-over';
    c.drawImage(dunkel, 0, 0, BR, HO);
    // Leitungen in der Wand
    Object.values(S.k).forEach((k) => {
      if (k.fehlt) return;
      const p = kabelweg(S, k, A), an = o.offen && (k.von === o.offen || k.nach === o.offen), w = o.kabel === k.id;
      linie(c, p, w ? '#f07d1a' : an ? 'rgba(255,255,255,.8)' : 'rgba(255,255,255,.27)', w ? 3 : an ? 2 : 1.4, w || an ? null : [3, 4]);
    });
    A.boxen.forEach((b) => {
      const st = S.b[b.id], an = o.offen === b.id;
      if (b.art === 'lampe') {
        const h = (licht.find((q) => q[0] === b) || [0, 0])[1], r = A.raeume.find((q) => b.x >= q[1] && b.x <= q[1] + q[3] && b.y >= q[2] && b.y <= q[2] + q[4] + 2);
        if (r[0] !== 'garten' && b.id !== 'LA2' || r[0] === 'stock') linie(c, [[b.x, r[2]], [b.x, b.y - 6]], '#2b3338', 1.6);
        if (h > 0) { const g = c.createRadialGradient(b.x, b.y, 2, b.x, b.y, 34); g.addColorStop(0, `rgba(255,222,140,${Math.min(0.85, h)})`); g.addColorStop(1, 'rgba(255,222,140,0)'); c.fillStyle = g; c.fillRect(b.x - 34, b.y - 34, 68, 68); }
        kreis(c, b.x, b.y + 2, 6, h > 0.5 ? '#fffbe6' : h > 0 ? '#d9c07a' : '#79858c'); flaeche(c, [[b.x - 5, b.y - 7], [b.x + 5, b.y - 7], [b.x + 11, b.y + 2], [b.x - 11, b.y + 2]], h > 0.5 ? '#f3b64a' : '#4b5a63');
      } else icon[b.art](c, b.x, b.y, st);
      if (b.art === 'uv' && b.geraete.some((g) => (g.art === 'FI' || g.art === 'LS') && !st[g.id])) { kreis(c, b.x + 14, b.y - 18, 6.5, '#d8321f'); text(c, '!', b.x + 14, b.y - 17.5, 10, '#fff', 'center', 1); }
      if (an) { const [w, h] = b.art === 'uv' ? [38, 46] : [26, 26]; c.strokeStyle = '#f07d1a'; c.lineWidth = 3; c.beginPath(); c.roundRect(b.x - w / 2, b.y - h / 2, w, h, 7); c.stroke(); }
      (o.sonden || []).forEach((s, i) => { if (s && s.box === b.id) { kreis(c, b.x + (i ? 12 : -12), b.y + 12, 5.5, '#fff'); kreis(c, b.x + (i ? 12 : -12), b.y + 12, 4, i ? '#15191d' : '#e02f1f'); } });
    });
    if (A.nass && S.auf === 'regen') for (let i = 0; i < 40; i++) { const x = 96 + (i * 73) % 262, y = (t * 210 + i * 53) % 184; linie(c, [[x, y], [x - 2, y + 7]], 'rgba(180,210,240,.5)', 1); }
  }
  /** Welcher Kasten liegt unter dem Finger? */
  function treffer(S, q) {
    let b = null, d = 30;
    Anlagen[S.anl].boxen.forEach((x) => { const m = Math.hypot(x.x - q[0], x.y - q[1]) - (x.art === 'uv' ? 10 : 0); if (m < d) { d = m; b = x; } });
    return b;
  }
  window.Bild = { male, treffer, geraet, auto, BR, HO };
})();
