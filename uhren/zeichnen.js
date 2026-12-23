/* Das Bild vom Räderwerk: Platine, Räder, Komplikationen, fliegende Teile. */
(function () {
  'use strict';
  const R = Regeln, TAU = Math.PI * 2, can = document.getElementById('bild'), c = can.getContext('2d'), fest = document.createElement('canvas');
  const B = { W: 0, H: 0, oben: 0, unten: 0, rechts: 0, p: 40, ox: 0, oy: 0, farben: Bande.colors, flug: [], texte: [] }; let dpr = 1, festFuer = '';
  const INK = '#14232b', MESSING = '#e3b04b', MESSINGD = '#8a5f17', STAHL = '#2454b8', RUBIN = '#d3225b';
  /** Zeichen je Platz, damit Farbe nicht allein zählt. Mitte 0/0, Größe rund 1. */
  const ZEICHEN = [
    'M0-1 .95.7H-.95z', 'M-.78-.78H.78V.78H-.78z', 'M0-1.05.29-.34 1.05-.3.46.17.67.92 0 .5-.67.92-.46.17-1.05-.3-.29-.34z', 'M0-1.05.85 0 0 1.05-.85 0z',
    'M0 .95C-1.5-.1-.9-1 -.4-.85-.15-.8 0-.5 0-.4 0-.5.15-.8.4-.85.9-1 1.5-.1 0 .95z', 'M-.33-1H.33V-.33H1V.33H.33V1H-.33V.33H-1V-.33H-.33z',
  ];
  const Z2 = ZEICHEN.map(d => new Path2D(d));
  /** Bilder der Komplikationen, 24er-Raster */
  const ART = {
    kuckuck: 'M3 12q1-5 6-6 1-4 5-4 4 0 5 4l3 2-3 1q0 8-7 9l-1 4h-2l-1-4q-4 0-7-3 3 0 4-2-2 0-2-1z', mond: 'M15 2a10 10 0 1 0 6 15A8.5 8.5 0 0 1 15 2zM18 6l1 2.200 2.300.3-1.700 1.600.4 2.300-2-1.100-2 1.100.4-2.300-1.700-1.600 2.300-.3z',
    glocke: 'M12 2q2 0 2 2 5 1 5 8 0 4 2 6H3q2-2 2-6 0-7 5-8 0-2 2-2zM9.5 19.500h5a2.5 2.5 0 0 1-5 0z', datum: 'M4 4h3V2h2v2h6V2h2v2h3v17H4zM6 9v10h12V9zM8 11h3v3H8zM13 11h3v3h-3zM8 15h3v3H8z',
    sekunde: 'M12 2a10 10 0 1 0 .01 0zM12 5a7 7 0 1 1-.01 0zM11 6h2v5l3 3-1.5 1.500L11 12z', sonne: 'M12 7a5 5 0 1 0 .01 0zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4 5.5 5.5 4l3 3L7 8.500zM15.5 17 17 15.500l3 3L18.5 20zM4 18.500l3-3L8.5 17l-3 3zM15.5 7l3-3L20 5.500l-3 3z',
    herz: 'M9 4l11-2v14a3.5 3 0 1 1-2-2.700V7l-7 1.300V18a3.5 3 0 1 1-2-2.700z', hahn: 'M7 9q-1-3 1-5l1.5 1.500L11 3l1.5 2.500L15 4q1 2 0 4 3 3 3 7 0 5-6 6-6 0-6-6l1-2-5-2z',
  };
  const A2 = Object.fromEntries(Object.entries(ART).map(([k, d]) => [k, new Path2D(d)]));
  B.artSvg = a => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ART[a]}"/></svg>`;
  B.zeichenSvg = i => `<svg class="z" viewBox="-1.2 -1.2 2.4 2.4" aria-hidden="true"><path d="${ZEICHEN[i]}"/></svg>`;
  /** Zahnkranz als Pfad, Einheit = Zapfenabstand */
  function kranz(t, tiefe) {
    const z = R.ZAEHNE[t], r = R.RADIUS[t], a = new Path2D(), s = TAU / z, ra = r + 0.045, ri = r - tiefe;
    for (let i = 0; i < z; i++) { const w = i * s; for (const [k, q] of [[-0.3, ri], [-0.14, ra], [0.14, ra], [0.3, ri]]) a[i || k > -0.3 ? 'lineTo' : 'moveTo'](Math.cos(w + k * s) * q, Math.sin(w + k * s) * q); }
    a.closePath(); return a;
  }
  const KRANZ = { 1: kranz(1, 0.07), 2: kranz(2, 0.07) };
  const kreis = (x, r) => { x.beginPath(); x.arc(0, 0, r, 0, TAU); };
  /** Ein Zahnrad um 0/0, Einheit Zapfenabstand */
  function rad(x, t, wer, rubin, w) {
    const r = R.RADIUS[t], f = B.farben[wer] || '#b9c4c6'; x.save(); x.rotate(w);
    x.fillStyle = rubin ? RUBIN : MESSING; x.strokeStyle = rubin ? '#6d0a2c' : MESSINGD; x.lineWidth = 0.035; x.fill(KRANZ[t]); x.stroke(KRANZ[t]);
    if (t === R.RAD) {
      x.fillStyle = f; kreis(x, r - 0.18); x.fill(); x.stroke(); x.fillStyle = 'rgba(20,35,43,.78)';
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5, b = a + TAU / 5 - 0.42; x.beginPath(); x.arc(0, 0, r - 0.32, a, b); x.arc(0, 0, 0.5, b - 0.16, a + 0.16, true); x.closePath(); x.fill(); }
      x.fillStyle = f; kreis(x, 0.4); x.fill();
    } else { x.fillStyle = f; kreis(x, r - 0.13); x.fill(); if (rubin) { x.strokeStyle = '#fff'; x.lineWidth = 0.05; x.stroke(); } }
    if (Z2[wer]) { x.save(); const s = t === R.RAD ? 0.24 : 0.2; x.scale(s, s); x.fillStyle = wer < 2 || wer === 3 ? '#fff' : INK; x.fill(Z2[wer]); x.restore(); } else { x.fillStyle = INK; kreis(x, 0.09); x.fill(); x.fillStyle = 'rgba(20,35,43,.5)'; x.fillRect(-0.03, -(r - 0.17), 0.06, r - 0.25); }
    x.restore();
  }
  function federhaus(x, w) {
    const r = R.RADIUS[R.RAD]; x.save(); x.rotate(w); x.fillStyle = MESSING; x.strokeStyle = MESSINGD; x.lineWidth = 0.035; x.fill(KRANZ[2]); x.stroke(KRANZ[2]);
    x.fillStyle = '#f3e3ba'; kreis(x, r - 0.16); x.fill(); x.stroke(); x.strokeStyle = STAHL; x.lineWidth = 0.075; x.beginPath(); for (let i = 0; i <= 130; i++) { const a = i * 0.2, q = 0.2 + i * 0.0068; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } x.stroke();
    x.fillStyle = INK; x.fillRect(-0.13, -0.13, 0.26, 0.26); x.restore();
  }
  function bogen(x, dir, r, dick, farbe, rand) {
    x.strokeStyle = x.fillStyle = farbe; x.lineWidth = dick; x.lineCap = 'round'; const a = -Math.PI * 0.5 - dir * 2.1, b = -Math.PI * 0.5 + dir * 1.75; x.beginPath(); x.arc(0, 0, r, a, b, dir < 0); if (rand) { x.strokeStyle = rand; x.lineWidth = dick + 0.08; x.stroke(); x.strokeStyle = farbe; x.lineWidth = dick; } x.stroke();
    x.save(); x.rotate(b); x.translate(r, 0); x.scale(1, dir); x.beginPath(); x.moveTo(-dick * 1.7, -0.01); x.lineTo(dick * 1.7, -0.01); x.lineTo(0, dick * 2.3); x.closePath(); if (rand) { x.strokeStyle = rand; x.lineWidth = 0.08; x.lineJoin = 'round'; x.stroke(); } x.fill(); x.restore();
  }
  function komplikation(x, k, w, raetsel) {
    const verkehrt = k.status < 0; x.save(); x.save(); x.rotate(w); x.fillStyle = '#e9eef0'; x.strokeStyle = '#4c5d66'; x.lineWidth = 0.035; x.fill(KRANZ[1]); x.stroke(KRANZ[1]); x.restore();
    if (!k.status || raetsel) {
      const auf = k.dir > 0 ? '#fff' : INK; x.fillStyle = k.dir > 0 ? INK : '#fff'; kreis(x, 0.425); x.fill(); bogen(x, k.dir, 0.325, 0.065, auf);
      if (raetsel) { x.save(); x.scale(0.0165, 0.0165); x.translate(-12, -12); x.fillStyle = auf; x.fill(A2[k.art], 'evenodd'); x.restore(); } else { x.fillStyle = auf; x.font = '700 0.4px Cabin'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k.wert, 0, 0.03); }
    } else {
      x.fillStyle = verkehrt ? '#97a3a8' : '#fff'; kreis(x, 0.425); x.fill(); x.strokeStyle = verkehrt ? '#5b6a72' : B.farben[k.von]; x.lineWidth = 0.09; kreis(x, 0.38); x.stroke();
      x.scale(0.022, 0.022); if (verkehrt) x.rotate(Math.PI); x.translate(-12, -12); x.fillStyle = INK; x.fill(A2[k.art], 'evenodd');
    }
    x.restore();
  }
  const FORM = {
    tasche: x => { x.beginPath(); x.moveTo(3, -1.3); x.bezierCurveTo(5.4, -1.3, 7.2, 1, 7.2, 3.9); x.bezierCurveTo(7.2, 6.8, 5.4, 9.1, 3, 9.1); x.bezierCurveTo(0.6, 9.1, -1.2, 6.8, -1.2, 3.9); x.bezierCurveTo(-1.2, 1, 0.6, -1.3, 3, -1.3); x.closePath(); },
    kuckuck: x => { x.beginPath(); x.moveTo(3, -1.35); x.lineTo(7.1, 2); x.lineTo(6.75, 2.35); x.lineTo(6.75, 8.5); x.lineTo(-0.75, 8.5); x.lineTo(-0.75, 2.35); x.lineTo(-1.1, 2); x.closePath(); },
    turm: x => { x.beginPath(); x.roundRect(-0.72, -0.72, 7.44, 9.25, 0.35); },
  };
  function platine(G) {
    const key = [B.W, B.H, dpr, B.p, B.ox, B.oy, G.art, G.schluessel || G.typ.map(t => t > 2 ? t : 0).join('')].join(); if (key === festFuer) return; festFuer = key;
    fest.width = can.width; fest.height = can.height; const x = fest.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.fillStyle = '#0d5a56'; x.fillRect(0, 0, B.W, B.H); x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1; for (let i = -B.H; i < B.W; i += 26) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + B.H, B.H); x.moveTo(i + B.H, 0); x.lineTo(i, B.H); x.stroke(); }
    x.translate(B.ox, B.oy); x.scale(B.p, B.p); x.save(); x.translate(0.06, 0.12); FORM[G.art](x); x.fillStyle = 'rgba(4,30,30,.55)'; x.fill(); x.restore();
    x.save(); FORM[G.art](x); x.fillStyle = '#c9d3d4'; x.fill(); x.clip(); for (let i = -9; i < 12; i++) { const g = x.createLinearGradient(i, 0, i + 0.8, 0.45); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(70,95,105,.22)'); x.fillStyle = g; x.beginPath(); x.moveTo(i, -2); x.lineTo(i + 0.92, -2); x.lineTo(i + 6.42, 9.5); x.lineTo(i + 5.5, 9.5); x.closePath(); x.fill(); } x.restore();
    FORM[G.art](x); x.strokeStyle = '#7f9095'; x.lineWidth = 0.07; x.stroke();
    for (const q of R.P) { const t = G.typ[q.id]; if (t === R.WEG) continue; x.save(); x.translate(q.x, q.y);
      if (t === R.SCHRAUBE) { x.fillStyle = '#12306f'; kreis(x, 0.27); x.fill(); x.fillStyle = '#3f74dd'; kreis(x, 0.235); x.fill(); x.rotate(q.id * 1.3); x.fillStyle = '#0c1f49'; x.fillRect(-0.23, -0.04, 0.46, 0.08); }
      else { x.fillStyle = '#a3842f'; kreis(x, 0.125); x.fill(); x.fillStyle = RUBIN; kreis(x, 0.09); x.fill(); x.fillStyle = '#5c0b27'; kreis(x, 0.035); x.fill(); } x.restore(); }
  }
  B.groesse = () => {
    dpr = Math.min(3, devicePixelRatio || 1); B.W = innerWidth; B.H = innerHeight; can.width = B.W * dpr; can.height = B.H * dpr; const h = B.H - B.oben - B.unten;
    B.p = Math.min((B.W - B.rechts - 14) / 7.15, (h - 12) / 9.1, 78); B.ox = (B.W - B.rechts) / 2 - 3 * B.p; B.oy = B.oben + h / 2 - 4.5 * R.ZEILE * B.p; festFuer = '';
  };
  B.ort = id => ({ x: B.ox + R.P[id].x * B.p, y: B.oy + R.P[id].y * B.p });
  B.naechster = (x, y, liste, weit) => { let b = -1, d = (weit || 0.75) * B.p; for (const i of liste) { const o = B.ort(i), q = Math.hypot(o.x - x, o.y - y); if (q < d) { d = q; b = i; } } return b; };
  B.drehung = (t, dir, th) => dir * th * (t === R.RAD ? 0.4 : 1) + (t === R.RAD ? (dir === 1 ? 0 : Math.PI / 30) : (dir === 1 ? Math.PI / 12 : 0));
  B.wegfliegen = (G, ids, sanft) => { for (const i of ids) { const o = B.ort(i); B.flug.push({ x: o.x, y: o.y, vx: (Math.random() - 0.5) * (sanft ? 80 : 420), vy: -(sanft ? 120 : 380) - Math.random() * 200, w: 0, vw: (Math.random() - 0.5) * 20, t: G.typ[i], wer: G.wer[i], rubin: G.rubin[i] }); } };
  B.text = (id, t, farbe, ab) => { const o = B.ort(id); B.texte.push({ x: o.x, y: o.y, t, farbe, z: -(ab || 0) }); };
  /** s: G, L, th (Drehwinkel), geist, stellen, pfeile, weg, wegT, klemmt, raetsel */
  B.zeichne = (s, dt, jetzt) => {
    const G = s.G; platine(G); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fest, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.translate(B.ox, B.oy); c.scale(B.p, B.p); const L = s.L, beben = s.klemmt ? Math.sin(jetzt / 18) * 0.03 : 0;
    const an = (id, fn) => { const q = R.P[id]; c.save(); c.translate(q.x + beben, q.y); fn(); c.restore(); };
    if (s.stellen) { const pu = 0.5 + 0.5 * Math.sin(jetzt / 260); for (const id of s.stellen) an(id, () => { c.fillStyle = 'rgba(255,255,255,.85)'; kreis(c, 0.2 + pu * 0.03); c.fill(); c.strokeStyle = s.farbe || INK; c.lineWidth = 0.075; c.stroke(); }); }
    for (let i = 0; i < R.N; i++) { const t = G.typ[i]; if (t !== R.TRIEB && t !== R.RAD) continue; an(i, () => { c.save(); c.translate(0.03, 0.07); c.fillStyle = 'rgba(20,35,43,.3)'; kreis(c, R.RADIUS[t]); c.fill(); c.restore(); }); }
    for (const id of [G.feder, ...R.P.map(p => p.id).filter(i => i !== G.feder && (G.typ[i] === R.TRIEB || G.typ[i] === R.RAD))]) {
      const t = G.typ[id], w = B.drehung(t, L.dir[id], s.th), k = G.komp.find(q => q.id === id); an(id, () => { if (id === G.feder) federhaus(c, w); else if (k) komplikation(c, k, w, s.raetsel); else rad(c, t, G.wer[id], G.rubin[id], w); if (s.pfeile && L.dir[id] && !(k && !k.status)) { bogen(c, L.dir[id], R.RADIUS[t] - 0.1, 0.09, '#fff', INK); } });
    }
    if (s.greifbar) for (const id of s.greifbar) an(id, () => { c.strokeStyle = '#fff'; c.lineWidth = 0.08; c.setLineDash([0.16, 0.12]); kreis(c, R.RADIUS[G.typ[id]] - 0.02); c.stroke(); });
    if (s.falsch) for (const id of s.falsch) an(id, () => { c.strokeStyle = '#ff3b30'; c.lineWidth = 0.1; kreis(c, 0.56 + 0.04 * Math.sin(jetzt / 120)); c.stroke(); });
    if (s.klemmt) for (const id of s.klemmt) an(id, () => { c.strokeStyle = '#ff3b30'; c.lineWidth = 0.12; kreis(c, R.RADIUS[G.typ[id]] + 0.04); c.stroke(); });
    if (s.geist) an(s.geist.id, () => { c.globalAlpha = s.geist.ziehen ? 1 : 0.8; if (s.geist.ziehen) { c.strokeStyle = '#ff3b30'; c.lineWidth = 0.12; kreis(c, R.RADIUS[G.typ[s.geist.id]] + 0.03); c.stroke(); c.beginPath(); c.moveTo(-0.25, -0.25); c.lineTo(0.25, 0.25); c.moveTo(0.25, -0.25); c.lineTo(-0.25, 0.25); c.stroke(); } else { rad(c, s.geist.t, s.geist.wer, s.geist.rubin, 0); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 0.08; c.setLineDash([0.18, 0.12]); kreis(c, R.RADIUS[s.geist.t] + 0.03); c.stroke(); } });
    if (s.weg && s.weg.length > 1) { const n = s.weg.length - 1, z = Math.min(1, s.wegT / 0.9) * n; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 0.15; c.lineCap = c.lineJoin = 'round'; c.beginPath(); s.weg.forEach((id, i) => { const a = R.P[id]; if (!i) return c.moveTo(a.x, a.y); const v = R.P[s.weg[i - 1]], f = Math.min(1, z - i + 1); if (f > 0) c.lineTo(v.x + (a.x - v.x) * f, v.y + (a.y - v.y) * f); }); c.stroke(); c.strokeStyle = '#ff9d00'; c.lineWidth = 0.075; c.stroke(); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const f of B.flug) { f.vy += 1500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.w += f.vw * dt; c.save(); c.translate(f.x, f.y); c.scale(B.p, B.p); rad(c, f.t, f.wer, f.rubin, f.w); c.restore(); } B.flug = B.flug.filter(f => f.y < B.H + 100);
    for (const t of B.texte) { t.z += dt; if (t.z < 0) continue; const a = Math.min(1, (1.7 - t.z) * 3); if (a <= 0) continue; c.globalAlpha = a; c.font = '700 24px Cabin'; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = INK; const y = t.y - 6 - 26 * Math.min(1, t.z * 2.5); c.strokeText(t.t, t.x, y); c.fillStyle = t.farbe; c.fillText(t.t, t.x, y); c.globalAlpha = 1; } B.texte = B.texte.filter(t => t.z < 1.7);
  };
  /** Kleines Bild für die Knöpfe */
  B.knopfbild = (t, wer, rubin) => { const k = document.createElement('canvas'), g = t === R.RAD ? 44 : 30; k.width = k.height = g * 3; k.style.width = k.style.height = g + 'px'; const x = k.getContext('2d'); x.translate(g * 1.5, g * 1.5); const s = g * 3 / (2 * R.RADIUS[t] + 0.14); x.scale(s, s); rad(x, t, wer, rubin, 0); return k; };
  window.Bild = B;
})();
