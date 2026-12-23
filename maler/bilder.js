/* Bilder außerhalb der Handgriffe: das Zimmer mit der echten Wand, kleine Kundenbilder, das Startbild, Zeichen. */
(() => {
  const { kasten, linie, kreis, flaeche } = Hand.zeichen, F = Hand.zeichen.F, { B, H: WH } = Wand;
  const S = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  window.Zeichen = {
    zurueck: S('<path d="M15 5l-7 7 7 7"/>'), menue: S('<path d="M4 7h16M4 12h16M4 17h16"/>'), haus: S('<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>'),
    zettel: S('<path d="M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4"/>'), laden: S('<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>'), buch: S('<path d="M12 6c-2-2-5-2-8-1v14c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v14"/>'),
  };
  function auf(cv, breite, malen) {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    if (!r.width) return;
    cv.width = r.width * d; cv.height = r.height * d;
    const c = cv.getContext('2d'), k = cv.width / breite;
    c.scale(k, k); malen(c, breite, r.height / r.width * breite);
  }
  function pflanze(c, x, y, g) { c.save(); c.translate(x, y); c.scale(g, g); [-0.9, -0.45, 0, 0.45, 0.9].forEach((w, i) => { c.save(); c.translate(0, -22); c.rotate(w); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(9, -22, 0, -44 + Math.abs(w) * 9); c.quadraticCurveTo(-9, -22, 0, 0); c.fillStyle = i % 2 ? '#2f7d5b' : '#3f9a70'; c.fill(); c.restore(); }); flaeche(c, [[-13, -24], [13, -24], [9, 0], [-9, 0]], '#d9683f'); c.restore(); }
  function moebel(c, szene, W, H, boden) {
    const y = H - 8;
    if (boden) { c.beginPath(); c.moveTo(-5, H); c.bezierCurveTo(4, H - 62, 40, H - 58, 52, H - 44); c.bezierCurveTo(70, H - 46, 78, H - 20, 84, H); c.closePath(); c.fillStyle = '#e4e9f0'; c.fill(); linie(c, [[18, H - 44], [12, H - 6]], 'rgba(38,50,79,.18)', 1.5); linie(c, [[52, H - 40], [60, H - 6]], 'rgba(38,50,79,.18)', 1.5); return; }
    if (szene === 'wand') { kasten(c, 6, y - 34, 70, 30, '#c9584a', 9); kasten(c, 0, y - 22, 15, 22, '#b24639', 6); kasten(c, 68, y - 22, 15, 22, '#b24639', 6); } else { pflanze(c, 26, y, 1.05); if (szene === 'zwei') { kasten(c, 44, y - 26, 34, 4, F.holzD); kasten(c, 47, y - 22, 3, 22, F.holzD); kasten(c, 72, y - 22, 3, 22, F.holzD); } }
  }
  /** Leiter und Kübel */
  function leiter(c, x, y, h) { linie(c, [[x, y], [x + 13, y - h], [x + 30, y]], '#c98f4a', 4); for (let i = 1; i < 5; i++) { const t = i / 5; linie(c, [[x + 13 * t, y - h * t], [x + 30 - 17 * t, y - h * t]], '#e0ab66', 3); } }
  function kuebel(c, x, y, f) { flaeche(c, [[x, y - 20], [x + 22, y - 20], [x + 20, y], [x + 2, y]], '#f4f6f9'); kasten(c, x - 1, y - 22, 24, 5, f, 2); kasten(c, x + 5, y - 15, 8, 9, f, 2); c.strokeStyle = '#8793a3'; c.lineWidth = 1.3; c.beginPath(); c.arc(x + 11, y - 20, 11, Math.PI, 0); c.stroke(); }

  /** Das Zimmer: Rückwand ist die echte Wand aus dem Auftrag. o: { licht } */
  function zimmer(cv, j, o = {}) {
    auf(cv, 360, (c, W, H) => {
      const s = Szene.SZENE[j.o.szene], w = Firma.w(j), k = Math.min((W - 84) / B, (H - 52) / WH), b = B * k, h = WH * k, x = (W - b) / 2, y = 18, u = y + h, abend = Firma.G.stunde > 17 ? 0 : 1;
      kasten(c, 0, 0, W, H, '#fbfaf5');
      const seite = s.moebel ? '#a9b8d1' : '#cfd8e4';
      flaeche(c, [[0, 0], [x, y], [x, u], [0, H]], seite); flaeche(c, [[W, 0], [x + b, y], [x + b, u], [W, H]], '#dde4ed');
      flaeche(c, [[0, H], [x, u], [x + b, u], [W, H]], j.boden ? '#c9ced6' : '#c08a4e');
      if (!j.boden) for (let i = 1; i < 9; i++) linie(c, [[x + b * i / 9, u], [W * (i / 9) * 1.5 - W * 0.25, H]], 'rgba(80,45,15,.28)', 1.2);
      if (s.moebel) { kasten(c, x - 4, y - 7, b + 8, 8, '#7a5f45', 2); kasten(c, x + 8, u, 14, 12, '#5a4633'); kasten(c, x + b - 22, u, 14, 12, '#5a4633'); }
      if (j.alt) { c.save(); c.beginPath(); c.rect(x, y, b, h); c.clip(); for (let i = 0; i < 4; i++) { c.save(); c.translate(x + i * 53 * k, y); Muster.bahn(c, j.alt, 0, 300, k / 2); c.restore(); } c.restore(); } else {
        Wand.mal(c, w, x, y, b, h, { licht: o.licht, schmutz: Firma.schmutz(j), schmutzfarbe: Firma.SCHMUTZ[j.z.fleck] });
        c.save(); c.beginPath(); c.rect(x, y, b, h); c.clip();
        if (j.walze) j.walze.spuren.forEach((q) => Muster.spur(c, Firma.Z(j, 'walze').muster, Farbe.css(j.walze.farbe), q, x, y, k));
        c.restore();
        if (j.tapete) Muster.bahnen(c, j.tapete.muster, j.tapete.bahnen, x, y, k);
        if (Firma.nass(j)) { c.save(); c.beginPath(); c.rect(x, y, b, h); c.clip(); c.globalAlpha = 0.13; for (let i = 0; i < 4; i++) flaeche(c, [[x + i * 80 + 20, y], [x + i * 80 + 48, y], [x + i * 80 - 20, u], [x + i * 80 - 48, u]], '#fff'); c.restore(); }
      }
      if (s.moebel) Szene.malKommode(c, x, y, b, h);
      else { kasten(c, x, u - 1, b, 6, '#fdfbf5'); linie(c, [[x, u + 5], [x + b, u + 5]], 'rgba(38,50,79,.3)', 1); }
      s.m.forEach(([a, d, e, f], i) => Szene.malMaske(c, s.art[i], x + a * k, y + d * k, e * k, f * k, abend));
      if (!s.moebel) Szene.band(c, j.o.szene, j.band, x, y, k);
      if (j.streifen && j.streifen.klebt) j.streifen.zonen.forEach((z) => [[z.y0, z.k0], [z.y1, z.k1]].forEach(([p, q]) => linie(c, [[x, y + p * k], [x + b, y + (p + q * B) * k]], F.krepp, 4)));
      linie(c, [[x, y], [x, u]], 'rgba(38,50,79,.18)', 1); linie(c, [[x + b, y], [x + b, u]], 'rgba(38,50,79,.18)', 1); linie(c, [[x, y], [x + b, y]], 'rgba(38,50,79,.18)', 1);
      if (!s.moebel) { moebel(c, j.o.szene, W, H, j.boden); }
      leiter(c, W - 44, H - 5, 78);
      if (j.trockner) { kasten(c, W - 96, H - 46, 40, 38, F.gelb, 5); for (let i = 0; i < 4; i++) kasten(c, W - 90, H - 38 + i * 6, 28, 3, '#26324f'); }
      [1, 2].forEach((i) => { if (j.k[i]) kuebel(c, 92 + i * 27, H - 4, Farbe.css(j.k[i].nass)); });
      if (o.licht) { const g = c.createLinearGradient(x, 0, x + b, 0); g.addColorStop(0, 'rgba(255,214,120,.24)'); g.addColorStop(0.5, 'rgba(255,214,120,0)'); g.addColorStop(1, 'rgba(20,25,60,.24)'); c.fillStyle = g; c.fillRect(x, y, b, h); }
    });
  }
  /** Vorschau, wie es werden soll. */
  function vorschau(cv, o) {
    auf(cv, 336, (c, W, H) => {
      const z = o.ziel, T = Farbe.TON, k = W / B, h = H;
      const alt = o.alt; if (alt) { for (let i = 0; i < 4; i++) { c.save(); c.translate(i * 106 * 0.7, 0); Muster.bahn(c, alt, 20, 200, 0.7); c.restore(); } } else kasten(c, 0, 0, W, H, Farbe.css(T[o.start].rgb));
      // Rechts die Farbkarte mit dem Wunsch, schräg vor der alten Wand
      c.save(); c.translate(W * 0.5, H * 0.1); c.rotate(0.05); kasten(c, 3, 5, W * 0.44, H * 1.2, 'rgba(20,27,48,.28)', 4); kasten(c, 0, 0, W * 0.44, H * 1.2, '#fff', 4); c.beginPath(); c.rect(6, 6, W * 0.44 - 12, H * 1.2); c.clip();
      const t = z.find((q) => q.art === 'tapete'); if (t) { c.translate(6, 6); Muster.bahn(c, t.muster, 0, 130, 1.3); } else { kasten(c, 0, 0, W, H * 2, Farbe.css(T[z[0].ton].rgb)); const s = z.find((q) => q.art === 'streifen'), wz = z.find((q) => q.art === 'walze'); if (s) s.cm.forEach(([u, ob]) => kasten(c, 0, H * (1.5 - ob / 130), W, H * (ob - u) / 130, Farbe.css(T[s.ton].rgb))); if (wz) for (let i = 0; i < 4; i++) Muster.spur(c, wz.muster, Farbe.css(T[wz.ton].rgb), { phase: 0, p: new Array(30).fill(0).map(() => [12.5 + i * 25, 1]) }, 4, 6, 1.7); }
      c.restore();
      if (o.szene === 'kommode') { c.save(); c.beginPath(); c.rect(0, 0, W * 0.48, H); c.clip(); Szene.malKommode(c, 12, 10, W * 0.8, H * 1.6); c.restore(); } else if (o.loecher > 2) [[40, 30], [72, 62], [118, 34], [96, 82]].forEach(([x, y]) => kreis(c, x, y, 2.6, 'rgba(20,20,30,.55)'));
    });
  }
  function muster(cv, z) { auf(cv, 48, (c, W, H) => { const T = Farbe.TON; if (z[0].art === 'tapete') { Muster.bahn(c, z[0].muster, 0, 110, 0.46); return; } kasten(c, 0, 0, W, H, Farbe.css(T[z[0].ton].rgb)); if (z[1]) { if (z[1].art === 'streifen') kasten(c, 0, 19, W, 12, Farbe.css(T[z[1].ton].rgb)); else for (let i = 0; i < 3; i++) Muster.spur(c, z[1].muster, Farbe.css(T[z[1].ton].rgb), { phase: 0, p: new Array(30).fill([12.5 + i * 25, 1]) }, 0, 0, 0.8); } }); }

  /** Startbild: Eine Rolle mit Zeitungshut fährt über die alte Tapete und hinterlässt frische Farbe. */
  let lauf = 0;
  function start(cv) {
    const ich = ++lauf, farben = ['marille', 'donau', 'dotter', 'himbeer', 'veltliner'].map((t) => Farbe.TON[t].rgb), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const t0 = performance.now();
    const bild = (t) => {
      if (ich !== lauf || !cv.isConnected) return;
      auf(cv, 360, (c, W, H) => {
        const s = ruhig ? 5.2 : (t - t0) / 1000, n = 5, b = W / n, je = 1.15, zyk = n * je + 2.4, p = s % (zyk * 2), rund = p >= zyk, q = rund ? p - zyk : p;
        const alt = (c2) => { for (let i = 0; i < 5; i++) { c2.save(); c2.translate(i * 106 * 0.8, 0); Muster.bahn(c2, 'kreise', 0, 420, 0.8); c2.restore(); } };
        const farb = (i, f) => { kasten(c, i * b - 0.3, 0, b + 0.6, H, Farbe.css(f)); };
        if (!rund) alt(c); else for (let i = 0; i < n; i++) farb(i, farben[i]);
        let rx = W / 2, ry = H * 0.6;
        for (let i = 0; i < n; i++) {
          const z = Math.max(0, Math.min(1, (q - i * je) / je)); if (z <= 0) continue;
          const y = (i % 2 ? 1 - z : z) * (H + 40) - 20; c.save(); c.beginPath(); if (i % 2) c.rect(i * b - 0.3, y, b + 0.6, H); else c.rect(i * b - 0.3, 0, b + 0.6, y); c.clip();
          if (rund) alt(c); else { farb(i, farben[i]); kasten(c, i * b, i % 2 ? y : y - 60, b, 60, 'rgba(255,255,255,.12)'); } c.restore();
          if (z < 1 || i === n - 1) { rx = i * b + b / 2; ry = y; }
        }
        gesicht(c, rx, Math.max(56, Math.min(H - 30, ry)), b * 1.04, rund ? '#f3dcae' : Farbe.css(farben[Math.min(4, Math.max(0, Math.floor(q / je)))]), s);
      });
      if (!ruhig) requestAnimationFrame(bild);
    };
    requestAnimationFrame(bild);
  }
  /** Die Figur: Farbrolle mit Augen und Zeitungshut */
  function gesicht(c, x, y, b, f, t) {
    c.save(); c.translate(x, y);
    linie(c, [[b / 2 - 2, 0], [b / 2 + 9, 0], [b / 2 + 9, 34], [0, 34], [0, 48]], '#6b778c', 4); kasten(c, -7, 44, 14, 60, '#e8492f', 6);
    kasten(c, -b / 2, -21, b, 42, '#f8f2e2', 12); c.save(); c.beginPath(); c.roundRect(-b / 2, -21, b, 42, 12); c.clip(); kasten(c, -b / 2, 9, b, 14, f); for (let i = 0; i < 4; i++) kreis(c, -b / 2 + 8 + i * b / 3.6, 10 + (i % 2) * 2, 6, f); c.restore();
    [[-13, -5], [13, -5]].forEach(([a, d]) => { kreis(c, a, d, 5.4, '#1c2540'); kreis(c, a + 1.8, d - 1.8, 1.7, '#fff'); });
    c.strokeStyle = '#1c2540'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(0, -2, 8, 0.35, Math.PI - 0.35); c.stroke();
    // Zeitungshut
    c.translate(0, -19); c.rotate(Math.sin(t * 5) * 0.03);
    flaeche(c, [[-b * 0.36, 0], [0, -34], [b * 0.36, 0]], '#fff'); flaeche(c, [[0, -34], [b * 0.36, 0], [4, 0]], '#dfe5ee'); flaeche(c, [[-b * 0.5, 3], [-b * 0.42, -11], [b * 0.42, -11], [b * 0.5, 3]], '#f4f6fa');
    for (let i = 0; i < 6; i++) kasten(c, -b * 0.36 + i * b * 0.122, -7, b * 0.09, 1.6, '#93a0b8'); for (let i = 0; i < 6; i++) kasten(c, -b * 0.38 + i * b * 0.127, -3, b * 0.09, 1.6, '#93a0b8'); kasten(c, -9, -21, 8, 2.4, '#1c2540'); kasten(c, -11, -17, 11, 1.6, '#93a0b8');
    c.restore();
  }
  window.Bild = { auf, zimmer, vorschau, muster, start, gesicht, halt: () => { lauf++; } };
})();
