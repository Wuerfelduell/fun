/* Alles auf der Leinwand: Brett, Teile, Einsätze, Quoten, Elster, Kugel. Zeichnet in Brettpunkten (360 breit). */
(() => {
  const Br = window.Brett, F = window.Figuren.F, T = '#2b1145', HELL = '#ffe0b0', DUNKEL = '#ffd092', HOCH = 458;
  const dunkleSchrift = (i) => i === 2 || i === 4 || i === 5;
  const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
  const farbeVon = (w) => (w >= 0 ? F[w][0] : w === -2 ? '#fff' : '#8a6a4a');
  function rund(c, x, y, b, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + b, y, x + b, y + h, r); c.arcTo(x + b, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + b, y, r); c.closePath(); }
  const linie = (c, b, f = T) => { c.lineWidth = b; c.strokeStyle = f; c.stroke(); };

  /* Ein Teil. sitz: Farbe der Schraube, uhr: Zeit für Bewegung, st: { knall, leer } */
  function teil(c, p, sitz, uhr, st = {}) {
    c.save(); c.translate(p.x, p.y); c.lineJoin = c.lineCap = 'round';
    const schraube = (x = 0, y = 0, r = 4.5) => { kreis(c, x, y, r); c.fillStyle = farbeVon(sitz); c.fill(); linie(c, 1.8); };
    if (p.t === 'latte') {
      c.rotate(p.w); rund(c, -Br.Z.latte / 2 - 3, -4.5, Br.Z.latte + 6, 9, 4); c.fillStyle = '#c47a3d'; c.fill(); linie(c, 2.2);
      c.beginPath(); c.moveTo(-20, -1); c.lineTo(-9, -1); c.moveTo(9, 1); c.lineTo(20, 1); linie(c, 1.4, '#8d5024'); schraube();
    } else if (p.t === 'pilz') {
      const k = 1 + (st.knall || 0) * 0.35; c.scale(k, k); kreis(c, 0, 0, Br.Z.pilz); c.fillStyle = '#ff6a3d'; c.fill(); linie(c, 2.4);
      c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const a = i * 1.257 - 0.6; kreis(c, Math.cos(a) * 7.6, Math.sin(a) * 7.6, 2); c.fill(); } schraube();
    } else if (p.t === 'kaugummi') {
      c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283, r = 11.5 + Math.sin(a * 5 + 1) * 1.7 + Math.sin(uhr * 2 + a * 3) * 0.4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#ff9ed2'; c.fill(); linie(c, 2.2);
      c.beginPath(); c.arc(-3, -3, 5, 3.4, 4.8); linie(c, 2.4, '#fff'); schraube(1, 1, 4);
    } else if (p.t === 'magnet') {
      if (!st.leer) { const r = Br.Z.magnetWeite * (1 - (uhr * 0.5 % 1)); kreis(c, 0, 0, Math.max(10, r)); c.globalAlpha = 0.28 * Math.min(1, r / 40); linie(c, 2); c.globalAlpha = 1; }
      const bogen = () => { c.beginPath(); c.moveTo(-9, 10); c.lineTo(-9, -2); c.arc(0, -2, 9, Math.PI, 0); c.lineTo(9, 10); };
      c.lineCap = 'butt'; bogen(); linie(c, 11.5); bogen(); linie(c, 7.5, st.leer ? '#9a8f9f' : '#e0304a'); c.beginPath(); c.moveTo(-9, 5); c.lineTo(-9, 9); c.moveTo(9, 5); c.lineTo(9, 9); linie(c, 7.5, '#f4eefc'); schraube(0, -11, 4);
    } else if (p.t === 'quirl') {
      c.rotate(p.w * Br.Z.quirlTempo * uhr); const l = Br.Z.quirl / 2 + 2;
      for (const w of [0, 1.5708]) { c.save(); c.rotate(w); rund(c, -l, -4, 2 * l, 8, 4); c.fillStyle = '#7ec4d8'; c.fill(); linie(c, 2.2); c.restore(); }
      kreis(c, 0, 0, 8); c.fillStyle = '#d9f3f8'; c.fill(); linie(c, 2.2); schraube();
    } else if (p.t === 'foehn') {
      c.scale(p.w, 1); if (!st.still) for (let i = 0; i < 4; i++) { const y = -18 + i * 12, a = (uhr * 1.6 + i * 0.37) % 1; c.beginPath(); c.moveTo(34 + a * 130, y); c.quadraticCurveTo(44 + a * 130, y - 5, 56 + a * 130, y); c.globalAlpha = 0.75 * (1 - a); linie(c, 3, '#fff'); } c.globalAlpha = 1;
      rund(c, -4, 6, 11, 20, 4); c.fillStyle = '#4a2a70'; c.fill(); linie(c, 2.2);
      c.beginPath(); c.moveTo(-9, -12); c.lineTo(12, -12); c.lineTo(26, -8); c.lineTo(26, 8); c.lineTo(12, 12); c.lineTo(-9, 12); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); linie(c, 2.2);
      c.beginPath(); c.moveTo(20, -9); c.lineTo(20, 9); linie(c, 2.2); schraube(4, 0);
    } else if (p.t === 'zange') {
      if (!st.still) { kreis(c, 0, 0, Br.Z.zange); c.fillStyle = '#e0304a33'; c.fill(); c.setLineDash([6, 5]); linie(c, 2.4, '#e0304a'); c.setLineDash([]); }
      const bein = (s) => { c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(3, -16); c.quadraticCurveTo(12, -10, 2, 0); c.quadraticCurveTo(-10, 8, -9, 20); linie(c, 8.5); linie(c, 4.6, '#7ec4d8'); c.restore(); }; bein(1); bein(-1); schraube(0, 0, 4);
    } else if (p.t === 'rinne') {
      if (st.still) { trichter(c, 0, 4, 1); c.beginPath(); c.moveTo(-20, 18); c.lineTo(20, 18); c.moveTo(-14, 12); c.lineTo(-20, 18); c.lineTo(-14, 24); c.moveTo(14, 12); c.lineTo(20, 18); c.lineTo(14, 24); linie(c, 3); }
      else trichter(c, 0, 0, 0.75);
    }
    c.restore();
  }
  function trichter(c, x, y, a) { c.save(); c.globalAlpha = a; c.translate(x, y); c.beginPath(); c.moveTo(-23, -14); c.lineTo(23, -14); c.lineTo(11, 6); c.lineTo(11, 16); c.lineTo(-11, 16); c.lineTo(-11, 6); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.lineJoin = 'round'; linie(c, 2.6); c.beginPath(); c.moveTo(-17, -8); c.lineTo(17, -8); linie(c, 2, '#c98a00'); c.restore(); }

  /* Die Elster sitzt neben dem Einwurf. s: Seite, auf: Schnabel offen 0 bis 1 */
  function elster(c, x, y, s, auf, uhr) {
    c.save(); c.translate(x, y); c.scale(s, 1); c.lineJoin = c.lineCap = 'round'; const n = Math.sin(uhr * 2.2) * 1.2;
    c.beginPath(); c.moveTo(-14, 6); c.lineTo(-37, 21); c.lineTo(-33, 25); c.lineTo(-8, 15); c.fillStyle = '#1c4a7a'; c.fill();
    c.beginPath(); c.ellipse(-3, 6, 16, 13, 0.25, 0, 7); c.fillStyle = T; c.fill(); c.beginPath(); c.ellipse(3, 10, 10, 9, 0.2, 0, 7); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.ellipse(-8, 5, 9, 6, 0.5, 0, 7); c.fillStyle = '#1c6a9a'; c.fill();
    c.translate(8, -11 + n); kreis(c, 0, 0, 10.5); c.fillStyle = T; c.fill();
    c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(8, -4 - auf * 3); c.lineTo(22, -1 - auf * 6); c.lineTo(8, 2); c.fill(); c.beginPath(); c.moveTo(8, 1); c.lineTo(19, 2 + auf * 6); c.lineTo(7, 6 + auf * 2); c.fill();
    kreis(c, 3, -2, 4.2); c.fillStyle = '#fff'; c.fill(); kreis(c, 4.4, -1.6, 2); c.fillStyle = T; c.fill();
    c.beginPath(); c.arc(0, -4, 12.5, 3.35, 6.1); c.fillStyle = '#12b76a'; c.fill(); c.beginPath(); c.moveTo(-11, -7); c.lineTo(18, -9); linie(c, 3.4, '#0a7f49');
    c.restore();
  }

  function strahlen(c) {
    c.fillStyle = HELL; c.fillRect(Br.LINKS, 60, Br.RECHTS - Br.LINKS, 370); c.save(); c.beginPath(); c.rect(Br.LINKS, 60, Br.RECHTS - Br.LINKS, 370); c.clip(); c.fillStyle = DUNKEL;
    for (let i = 0; i < 28; i += 2) { const a = i / 28 * 6.283 + 0.11, b = a + 0.2244; c.beginPath(); c.moveTo(180, 215); c.lineTo(180 + Math.cos(a) * 420, 215 + Math.sin(a) * 420); c.lineTo(180 + Math.cos(b) * 420, 215 + Math.sin(b) * 420); c.fill(); } c.restore();
  }

  /* G: Zustand aus spiel.js. c ist schon auf Brettpunkte skaliert. */
  function brett(c, G) {
    const P = G.P, b = P.brett, uhr = G.uhr, faellt = G.phase === 'fall';
    /* Rahmen mit Glühbirnen */
    rund(c, -6, 48, 372, 414, 16); c.fillStyle = '#8f1f3a'; c.fill(); strahlen(c);
    for (let i = 0; i < 24; i++) for (const s of [0, 1]) {
      const an = faellt ? Math.sin(uhr * 9 - i * 0.7) > 0 : G.jubel > 0 ? (Math.floor(uhr * 8) + i) % 2 : i % 2 === Math.floor(uhr * 0.8) % 2;
      kreis(c, s ? 359 : 1, 70 + i * 15.6, 2.7); c.fillStyle = an ? '#ffe27a' : '#5a1230'; c.fill();
    }
    /* Fächer */
    const fb = Br.FB;
    for (let f = 0; f < 7; f++) {
      const x = Br.LINKS + f * fb, treffer = G.treffer && G.treffer.includes(f);
      c.fillStyle = treffer && Math.floor(uhr * 6) % 2 ? '#ffe27a' : f % 2 ? '#43206a' : '#351755'; c.fillRect(x, Br.FACH_Y + 4, fb, 72);
      const mein = G.phase === 'setzen' && !G.bot; if (mein) { c.globalAlpha = 0.35 + 0.25 * Math.sin(uhr * 4 + f); c.strokeStyle = F[P.leute[P.dran].sitz][0]; c.lineWidth = 3; c.strokeRect(x + 3.5, Br.FACH_Y + 8, fb - 7, 64); c.globalAlpha = 1; }
      einsaetze(c, P, f, x, fb);
      quote(c, G, f, x, fb);
    }
    for (let i = 0; i <= 7; i++) { const x = Br.LINKS + i * fb; c.fillStyle = '#ffd23f'; rund(c, x - 2.5, Br.FACH_Y - 3, 5, 76, 2.5); c.fill(); linie(c, 1.2); }
    /* Nägel */
    const p = G.probe;
    for (let i = 0; i < b.naegel.length; i++) {
      const n = b.naegel[i], weg = p && Br.imWeg(p, n[0], n[1]), hell = G.blitz.get(n[0] * 1000 + n[1]) || 0;
      if (weg) { kreis(c, n[0], n[1], 3); linie(c, 1.6, '#e0304a'); continue; }
      kreis(c, n[0] + 1.4, n[1] + 2, 3.8); c.fillStyle = '#d99a55'; c.fill(); kreis(c, n[0], n[1], 3.8 + hell * 3); c.fillStyle = hell > 0.05 ? '#fff' : T; c.fill(); if (hell > 0.05) linie(c, 2);
      else { kreis(c, n[0] - 1.1, n[1] - 1.2, 1.1); c.fillStyle = '#b9a4d6'; c.fill(); }
    }
    b.teile.forEach((q, i) => { const w = p && p.t === 'zange' && Br.gezwickt(p, q.x, q.y); c.globalAlpha = w ? 0.35 : 1; teil(c, q, q.wer >= 0 ? P.leute[q.wer].sitz : q.wer, faellt && G.kugeln[0] ? G.kugeln[0].t : uhr, { knall: G.knall.get(i) || 0, leer: G.leer.has(i) }); c.globalAlpha = 1; });
    /* Einwurf und Elster */
    const ex = b.rinne > 190 ? b.rinne - 42 : b.rinne + 42; elster(c, ex, 34, b.rinne > 190 ? 1 : -1, G.krah > 0 ? Math.abs(Math.sin(uhr * 14)) : 0, uhr);
    if (!G.los) { kreis(c, b.rinne, 22, 7); c.fillStyle = '#e9edf5'; c.fill(); linie(c, 2); } trichter(c, b.rinne, 40, p && p.t === 'rinne' ? 0.35 : 1);
    if (p) {
      const gut = Br.passt(b, p), k = p.t === 'latte' || p.t === 'quirl' ? 34 : 24;
      if (p.t !== 'zange' && p.t !== 'rinne') { kreis(c, p.x, p.y, k + Math.sin(uhr * 5)); c.fillStyle = gut ? '#ffffff88' : '#e0304a66'; c.fill(); c.setLineDash([5, 5]); linie(c, 2.4, gut ? F[P.leute[P.dran].sitz][1] : '#e0304a'); c.setLineDash([]); }
      if (p.t === 'rinne' && p.x !== b.rinne) { c.beginPath(); c.moveTo(b.rinne, 66); c.lineTo(p.x, 66); linie(c, 3, '#fff'); }
      teil(c, p, P.leute[P.dran].sitz, uhr);
    }
    /* Kugeln mit Spur */
    for (const k of G.kugeln) {
      if (k.warte > 0) continue;
      k.spur.forEach((s, i) => { kreis(c, s[0], s[1], 5.5 * i / k.spur.length); c.fillStyle = '#ffffff70'; c.fill(); });
      const z = k.fest > 0 ? Math.sin(uhr * 40) * 0.8 : 0; kreis(c, k.x + z, k.y, 7); c.fillStyle = k.farbe; c.fill(); linie(c, 2.2); kreis(c, k.x - 2.3 + z, k.y - 2.6, 2); c.fillStyle = '#fff'; c.fill();
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const t of G.plus) { c.globalAlpha = Math.min(1, (1.8 - t.t) * 2); c.font = '26px Limelight'; const y = t.y - Math.min(1, t.t * 1.4) * 34, b = c.measureText(t.text).width + 24; rund(c, t.x - b / 2, y - 17, b, 34, 17); c.fillStyle = t.farbe; c.fill(); linie(c, 2.6); c.fillStyle = t.dunkel ? T : '#fff'; c.fillText(t.text, t.x, y + 1); c.globalAlpha = 1; }
  }

  /* Einsätze liegen als Stapel im Fach, jeder Streifen zeigt, was er bei einem Treffer bringt. */
  function einsaetze(c, P, f, x, fb) {
    const l = []; P.leute.forEach((_, i) => { const g = window.Regeln.gewinn(P, i, f); if (g) l.push([i, g, false]); });
    if (P.jetzt[f]) l.push([P.dran, Math.ceil(P.jetzt[f] * P.quote[f] - 1e-9) * (P.laune === 'letzte' ? 2 : 1), true]);
    if (!l.length) return; const h = Math.min(19, 66 / l.length); c.textAlign = 'center'; c.textBaseline = 'middle';
    l.forEach(([i, g, neu], n) => {
      const s = P.leute[i].sitz, y = Br.BODEN + 1 - (n + 1) * h; rund(c, x + 5, y + 0.8, fb - 10, h - 1.6, Math.min(6, h / 2.4)); c.fillStyle = F[s][0]; c.fill(); if (neu) linie(c, 2, '#fff');
      c.fillStyle = dunkleSchrift(s) ? T : '#fff'; c.font = `800 ${Math.min(15, h + 1)}px Hanken`; c.fillText(P.laune === 'dunkel' && neu ? '?' : g, x + fb / 2, y + h / 2 + 0.8);
    });
  }
  function quote(c, G, f, x, fb) {
    const P = G.P, dreht = G.flap > 0 && G.flap > f * 0.05, y = Br.FACH_Y + 78, zu = P.laune === 'dunkel' && P.phase === 'setzen';
    rund(c, x + 2.5, y, fb - 5, 24, 5); c.fillStyle = '#1d0c30'; c.fill();
    const q = dreht ? window.Regeln.Z.quoten[Math.floor(G.uhr * 30 + f * 3) % window.Regeln.Z.quoten.length] : P.quote[f], alt = P.vorher && P.vorher[f], neu = !dreht && !zu && G.frisch > 0 && alt && alt !== q;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 16.500px Hanken'; c.fillStyle = zu ? '#8a78a8' : neu ? (q < alt ? '#7dff9b' : '#ff9a86') : '#ffe27a'; c.fillText(zu ? '?' : '×' + String(q).replace('.', ','), x + fb / 2, y + 13);
    c.fillStyle = '#ffffff18'; c.fillRect(x + 2.5, y + 11.5, fb - 5, 1.2);
  }
  /* Werkzeug als Bildchen für die Karten unten */
  function bildchen(cv, t, sitz) {
    const d = Math.min(3, devicePixelRatio || 1), g = 48; cv.width = cv.height = g * d; const c = cv.getContext('2d'); c.scale(d, d); c.translate(g / 2, g / 2);
    const m = { latte: 0.68, quirl: 0.82, zange: 0.95, foehn: 0.95, rinne: 0.85 }[t] || 1.35; c.scale(m, m);
    teil(c, { t, x: t === 'foehn' ? -8 : 0, y: t === 'foehn' ? -5 : t === 'rinne' ? -4 : 0, w: t === 'latte' ? 0.6 : 1 }, sitz, 0.06, { still: true, leer: false });
  }
  window.Malen = { brett, bildchen, HOCH, dunkleSchrift, T };
})();
