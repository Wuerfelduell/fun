/* Rund um die Wand: Decke, Sockelleiste, Boden, Fenster, Tür, Steckdosen, die Kommode. Masken in Zellen, gezeichnet in 360er-Einheiten.
   X, Y: linke obere Ecke der Wand in den Handgriffen, eine Zelle ist 2 Einheiten groß. */
(() => {
  const { kasten, linie, kreis, flaeche, verlauf } = Hand.zeichen;
  const X = 6, Y = 26, K = 2;
  const SZENE = {
    fenster: { m: [[104, 26, 46, 64], [20, 122, 8, 8]], art: ['fenster', 'dose'] },
    tuer: { m: [[14, 36, 44, 114], [66, 78, 7, 9], [150, 122, 8, 8]], art: ['tuer', 'schalter', 'dose'] },
    wand: { m: [[30, 122, 8, 8], [40, 122, 8, 8]], art: ['dose', 'dose'] },
    zwei: { m: [[18, 26, 40, 60], [116, 26, 40, 60], [84, 122, 8, 8]], art: ['fenster', 'fenster', 'dose'] },
    kommode: { m: [], art: [], moebel: true },
    tisch: { m: [], art: [], moebel: true, tisch: true },
  };
  for (const s in SZENE) SZENE[s].maske = Wand.maske(SZENE[s].m);
  const NAME = { fenster: 'Fenster', dose: 'Steckdose', schalter: 'Schalter', tuer: 'Türstock' };

  /** Kanten, die man abkleben kann: [id, Name, x0, y0, x1, y1] in Zellen, Rechtecke ringsum. */
  function kanten(id) {
    const s = SZENE[id], l = [];
    if (s.moebel) return l;
    l.push({ id: 'decke', name: 'Decke', p: [[0, 0], [Wand.B, 0]] }, { id: 'leiste', name: 'Sockelleiste', p: [[0, Wand.H], [Wand.B, Wand.H]] });
    s.m.forEach(([x, y, b, h], i) => {
      if (s.art[i] === 'dose' || s.art[i] === 'schalter') return;
      const u = y + h >= Wand.H;
      l.push({ id: 'm' + i, name: NAME[s.art[i]], p: u ? [[x, Wand.H], [x, y], [x + b, y], [x + b, Wand.H]] : [[x, y], [x + b, y], [x + b, y + h], [x, y + h], [x, y]] });
    });
    return l;
  }

  function malMaske(c, art, x, y, b, h, licht = 1) {
    if (art === 'fenster') {
      kasten(c, x, y, b, h, '#f4f1ea');
      const g = verlauf(c, 0, y, 0, y + h, licht > 0.5 ? '#9fd4f5' : '#26335c', licht > 0.5 ? '#dff2fb' : '#5d5a86');
      const r = Math.max(2, b * 0.065);
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => { const bb = (b - 3 * r) / 2, h1 = (h - 3 * r) * 0.34, hh = j ? h - 3 * r - h1 : h1; kasten(c, x + r + i * (bb + r), y + r + (j ? h1 + r : 0), bb, hh, g); });
      c.strokeStyle = 'rgba(38,50,79,.28)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, b - 1, h - 1);
      kasten(c, x - b * 0.05, y + h - 2, b * 1.1, Math.max(4, h * 0.05), '#fdfbf6'); kasten(c, x - b * 0.05, y + h - 2 + Math.max(4, h * 0.05), b * 1.1, 1.5, 'rgba(38,50,79,.3)');
      kasten(c, x + b / 2 + r * 0.7, y + h * 0.55, r * 0.7, h * 0.09, '#b08d3f');
    } else if (art === 'tuer') {
      kasten(c, x, y, b, h, '#efe9dc'); const r = b * 0.1;
      kasten(c, x + r, y + r, b - 2 * r, h - r, '#fbf8f1'); c.strokeStyle = '#cfc6b3'; c.lineWidth = 1.4;
      c.strokeRect(x + r, y + r, b - 2 * r, h); c.strokeRect(x + 2.4 * r, y + 2.6 * r, b - 4.8 * r, h * 0.34); c.strokeRect(x + 2.4 * r, y + h * 0.52, b - 4.8 * r, h * 0.36);
      kreis(c, x + b - 1.8 * r, y + h * 0.47, b * 0.035, '#b08d3f'); kasten(c, x + b - 3.2 * r, y + h * 0.462, b * 0.14, b * 0.035, '#b08d3f', 1);
    } else {
      kasten(c, x, y, b, h, '#fbfaf6', b * 0.15); c.strokeStyle = 'rgba(38,50,79,.35)'; c.lineWidth = 1; c.beginPath(); c.roundRect(x + 0.5, y + 0.5, b - 1, h - 1, b * 0.15); c.stroke();
      if (art === 'dose') { kreis(c, x + b / 2, y + h / 2, b * 0.33, '#e2ddd0'); kreis(c, x + b * 0.38, y + h / 2, b * 0.05, '#26324f'); kreis(c, x + b * 0.62, y + h / 2, b * 0.05, '#26324f'); } else kasten(c, x + b * 0.2, y + h * 0.16, b * 0.6, h * 0.68, '#ece7db', 1.5);
    }
  }
  /** Schubladen und Kanten über der lackierten Fläche. */
  function malKommode(c, x, y, b, h) {
    c.strokeStyle = 'rgba(20,22,40,.42)'; c.lineWidth = Math.max(1, b / 220);
    const r = b * 0.03;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) {
      const bb = (b - 3 * r) / 2, hh = (h - 4 * r) / 3, X0 = x + r + i * (bb + r), Y0 = y + r + j * (hh + r);
      c.strokeRect(X0, Y0, bb, hh); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(X0, Y0, bb, 2); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(X0, Y0 + hh, bb, 2);
      kreis(c, X0 + bb / 2, Y0 + hh / 2, b * 0.006, 'rgba(20,22,40,.7)');
    }
  }
  /** Alles um die Wand herum, für die Handgriffe. o: { boden: Vlies liegt, band: { kante: Andruck } } */
  function rahmen(c, id, H, o = {}) {
    const s = SZENE[id], U = Y + Wand.H * K;
    if (s.tisch) { kasten(c, -200, 0, 760, H, '#c99a66'); for (let i = 0; i < 9; i++) kasten(c, -200, i * 62, 760, 1.5, 'rgba(90,50,20,.2)'); return; }
    if (s.moebel) {
      kasten(c, -200, 0, 760, H, '#8fa3c4'); kasten(c, -200, U + 10, 760, H, '#6b7a99');
      kasten(c, X + 12, U, 26, 18, '#5a4633'); kasten(c, X + 310, U, 26, 18, '#5a4633');
      kasten(c, X - 5, Y - 9, 358, 9, '#7a5f45', 2);
      return;
    }
    kasten(c, -200, 0, 760, U, '#c5cedb'); kasten(c, -200, 0, 760, Y, '#fbfaf5'); kasten(c, -200, Y - 7, 760, 2, 'rgba(38,50,79,.12)');
    kasten(c, -200, U, 760, H - U, o.boden ? '#c9ced6' : '#c08a4e');
    if (!o.boden) for (let i = -3; i < 9; i++) linie(c, [[180 + (i - 3) * 40, U + 10], [180 + (i - 3) * 66, H]], 'rgba(80,45,15,.3)', 1.2);
    else for (let i = 0; i < 60; i++) kasten(c, -180 + (i * 97) % 720, U + 12 + (i * 53) % 90, 5, 1.6, 'rgba(38,50,79,.16)');
    kasten(c, -200, U, 760, 10, '#fdfbf5'); kasten(c, -200, U + 9, 760, 1.6, 'rgba(38,50,79,.3)');
  }
  function masken(c, id, licht) { const s = SZENE[id]; s.m.forEach(([x, y, b, h], i) => malMaske(c, s.art[i], X + x * K, Y + y * K, b * K, h * K, licht)); }
  /** Malerband an den Kanten, dunkler wo angedrückt. */
  function band(c, id, bd, x = X, y = Y, k = K) {
    if (!bd) return;
    kanten(id).forEach((e) => {
      if (!(e.id in bd)) return;
      const d = e.id === 'decke' ? [0, -2.6] : e.id === 'leiste' ? [0, 2.2] : null;
      const P = e.p.map(([a, b]) => { if (d) return [x + (a + d[0]) * k, y + (b + d[1]) * k]; const r = SZENE[id].m[+e.id[1]]; return [x + (a + (a === r[0] ? 2.4 : -2.4)) * k, y + (b + (b === r[1] ? 2.4 : b >= Wand.H ? 0 : -2.4)) * k]; });
      linie(c, P, Hand.zeichen.F.krepp, 4.6 * k);
      linie(c, P, 'rgba(255,255,255,.18)', 1.2 * k);
    });
  }

  window.Szene = { X, Y, K, SZENE, NAME, kanten, malMaske, malKommode, rahmen, masken, band };
})();
