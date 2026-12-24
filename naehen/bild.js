/* Alles Gezeichnete: Kunden, Nähte, Speisen, Fetzen. Weltmaß: Kragen bei (0, 0), Körper bis etwa ±190 und 275 nach unten, Kopf bis −100. */
(() => {
  const TINTE = '#2b1145', NACHT = '#16203c', KREIDE = '#eef2ff';
  const FARBEN = Bande.colors, SCHRIFT = ['#fff', '#fff', TINTE, '#fff', TINTE, TINTE];
  const WELT = { x: -192, y: -104, w: 384, h: 388 };

  /* Stoff je Zone: [Farbe, Muster, Musterfarbe] */
  const TRACHT = {
    keiler: { arm: ['#c9563c'], brust: ['#c9563c'], seite: ['#b84a32'], bauch: ['#f2c46b', 'karo', '#d99a35'], huefte: ['#7d5aa0', 'streif', '#6a498c'], bein: ['#7d5aa0', 'streif', '#6a498c'], haut: '#c98d76', schuh: '#3a2032' },
    diva: { arm: ['#f58ac0', 'punkt', '#ffd0e6'], brust: ['#d93a8c'], bauch: ['#d93a8c'], huefte: ['#e652a0', 'punkt', '#ff9ccb'], bein: ['#f58ac0', 'streif', '#ffb0d6'], haut: '#a99bc4', schuh: '#8a1c58' },
    admiral: { arm: ['#dfe6f2'], brust: ['#eff3fa'], bauch: ['#4b8fd6', 'streif', '#3a7cc2'], seite: ['#dfe6f2'], huefte: ['#eff3fa'], haut: '#a8745a', schuh: '#7d5240' },
    foerster: { arm: ['#f4ede0', 'karo', '#df6a5a'], brust: ['#f4ede0', 'karo', '#df6a5a'], seite: ['#f4ede0', 'karo', '#df6a5a'], bauch: ['#a8713f'], huefte: ['#8f5c30'], bein: ['#8f5c30'], haut: '#6b4a3a', schuh: '#33211a' },
    hamster: { arm: ['#9fdcc0'], brust: ['#b6e8d0', 'punkt', '#fff'], bauch: ['#b6e8d0', 'punkt', '#fff'], huefte: ['#9fdcc0'], haut: '#e8a65a', schuh: '#e8a65a' },
    krake: { arm: ['#f0a04a', 'streif', '#fff0d8'], brust: ['#3fae9f'], bauch: ['#4fbfae', 'karo', '#3fae9f'], seite: ['#3fae9f', 'streif', '#fff0d8'], huefte: ['#f0a04a', 'streif', '#fff0d8'], bein: ['#3fae9f', 'streif', '#fff0d8'], haut: '#d9699a', schuh: '#d9699a' },
  };

  const muster = {};
  function fuellung(c, [farbe, art, zwei]) {
    if (!art) return farbe;
    const id = farbe + art + zwei;
    if (!muster[id]) {
      const b = document.createElement('canvas'), n = 36; b.width = b.height = n; const m = b.getContext('2d');
      m.fillStyle = farbe; m.fillRect(0, 0, n, n); m.fillStyle = zwei;
      if (art === 'streif') m.fillRect(0, 0, 9, n), m.fillRect(18, 0, 9, n);
      if (art === 'karo') { m.globalAlpha = 0.55; m.fillRect(0, 0, 14, n); m.fillRect(0, 0, n, 14); }
      if (art === 'punkt') for (const [x, y] of [[9, 9], [27, 27]]) { m.beginPath(); m.arc(x, y, 4, 0, 7); m.fill(); }
      const p = c.createPattern(b, 'repeat'); p.setTransform(new DOMMatrix().scale(0.62)); muster[id] = p;
    }
    return muster[id];
  }

  /* ---------- Körper verformen ---------- */
  function form(K, voll) {
    const P = {}, T = K.teile;
    for (const s in K.punkte) {
      let [x, y] = K.punkte[s], dx = 0, dy = 0;
      T.forEach((t, i) => { if (!t.e.includes(s)) return; const a = x - t.mitte[0], b = y - t.mitte[1], l = Math.hypot(a, b) || 1; dx += (a / l) * voll[i]; dy += (b / l) * voll[i]; });
      P[s] = [x + dx * 0.9, y + dy * 0.75];
    }
    const kanten = {};
    T.forEach((t, i) => t.e.forEach((u, k) => { const v = t.e[(k + 1) % t.e.length], id = u < v ? u + v : v + u; (kanten[id] = kanten[id] || { u: u < v ? u : v, v: u < v ? v : u, t: [] }).t.push(i); }));
    for (const id in kanten) {
      const { u, v, t } = kanten[id], [ax, ay] = P[u], [bx, by] = P[v], l = Math.hypot(bx - ax, by - ay) || 1, m = T[t[0]].mitte;
      let nx = -(by - ay) / l, ny = (bx - ax) / l;
      if ((ax + bx) / 2 * nx + (ay + by) / 2 * ny < m[0] * nx + m[1] * ny) { nx = -nx; ny = -ny; }
      const b = t.length === 1 ? Math.min(l * 0.3, 3 + voll[t[0]] * 2.3) * (ny < -0.5 ? 0.45 : 1) : Math.max(-6, Math.min(6, (voll[t[0]] - voll[t[1]]) * 1.5));
      const n = 8, L = [];
      for (let i = 0; i <= n; i++) { const q = i / n, h = Math.sin(Math.PI * q) * b; L.push([ax + (bx - ax) * q + nx * h, ay + (by - ay) * q + ny * h]); }
      kanten[id].linie = L;
    }
    const weg = (u, v) => { const k = kanten[u < v ? u + v : v + u]; return k.u === u ? k.linie : k.linie.slice().reverse(); };
    const umriss = T.map((t) => t.e.flatMap((u, k) => weg(u, t.e[(k + 1) % t.e.length]).slice(1)));
    const mitte = umriss.map((L) => [0, 1].map((k) => L.reduce((s, p) => s + p[k], 0) / L.length));
    const naehte = K.naehte.map((n) => {
      const L = [P[n.weg[0]]]; for (let i = 1; i < n.weg.length; i++) L.push(...weg(n.weg[i - 1], n.weg[i]).slice(1));
      const s = [0]; for (let i = 1; i < L.length; i++) s.push(s[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
      const lang = s[s.length - 1];
      return { lang, bei(q) { const z = q * lang; let i = 1; while (i < s.length - 1 && s[i] < z) i++; const r = (z - s[i - 1]) / (s[i] - s[i - 1] || 1), dx = L[i][0] - L[i - 1][0], dy = L[i][1] - L[i - 1][1], l = Math.hypot(dx, dy) || 1; return [L[i - 1][0] + dx * r, L[i - 1][1] + dy * r, -dy / l, dx / l]; } };
    });
    return { P, umriss, mitte, naehte };
  }
  const zieh = (c, L) => { c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
  const kreis = (c, x, y, r, f, ry) => { c.beginPath(); c.ellipse(x, y, r, ry || r, 0, 0, 7); if (f) { c.fillStyle = f; c.fill(); } };
  function strich(c, d, farbe, breite) { c.strokeStyle = farbe; c.lineWidth = breite; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); }
  const flaeche = (c, d, f) => { c.fillStyle = f; c.fill(new Path2D(d)); };

  /** Zeichen je Platz: Kreis, Quadrat, Raute, Sechseck, Herz, Stern. Platz −1: geheftet, ohne Besitzer. */
  function zeichen(c, platz, x, y, r) {
    c.beginPath();
    if (platz === 1) c.roundRect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76, r * 0.25);
    else if (platz === 2) { const q = r * 1.22; c.moveTo(x, y - q); c.lineTo(x + q, y); c.lineTo(x, y + q); c.lineTo(x - q, y); c.closePath(); }
    else if (platz === 3) { for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos((i * Math.PI) / 3) * r * 1.12, y + Math.sin((i * Math.PI) / 3) * r * 1.12); c.closePath(); }
    else if (platz === 4) { const q = r * 1.15; c.moveTo(x, y + q); c.bezierCurveTo(x - q * 2, y - q * 0.1, x - q * 0.9, y - q * 1.5, x, y - q * 0.55); c.bezierCurveTo(x + q * 0.9, y - q * 1.5, x + q * 2, y - q * 0.1, x, y + q); }
    else if (platz === 5) { for (let i = 0; i < 16; i++) { const q = i % 2 ? r * 0.98 : r * 1.25, w = (i * Math.PI) / 8; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); }
    else c.arc(x, y, r, 0, 7);
  }
  const farbeVon = (platz) => (platz < 0 ? '#c9cfdd' : FARBEN[platz]), schriftVon = (platz) => (platz < 0 ? TINTE : SCHRIFT[platz]);

  /* ---------- Gesichter ---------- */
  function augen(c, m, L, r, lid) {
    const weit = m.mut === 'platzt' || m.mut === 'angst', z = m.zwinker ? 0.1 : 1;
    for (const [x, y] of L) {
      if (m.mut === 'singt') { strich(c, `M${x - r} ${y + 2}q${r} ${-r * 1.3} ${2 * r} 0`, TINTE, 4); continue; }
      kreis(c, x, y, r * (weit ? 1.18 : 1), '#fff', r * (weit ? 1.18 : 1) * z);
      if (z === 1) { kreis(c, x + m.blick[0] * r * 0.4, y + m.blick[1] * r * 0.4, r * (weit ? 0.4 : 0.55), TINTE); if (lid && !weit) { c.save(); c.beginPath(); c.rect(x - r - 2, y - r - 2, 2 * r + 4, r * 0.95); c.clip(); kreis(c, x, y, r + 1, lid); c.restore(); } }
    }
  }
  function mund(c, m, x, y, b) {
    const o = m.offen;
    if (o > 0.08) { kreis(c, x, y + o * 4, b * (m.mut === 'singt' ? 0.75 : 0.85), TINTE, 3 + o * b * 0.75); kreis(c, x, y + o * b * 0.55, b * 0.45, '#f0566e', o * b * 0.3); return; }
    if (m.mut === 'angst') strich(c, `M${x - b} ${y}q${b / 4} -6 ${b / 2} 0t${b / 2} 0 ${b / 2} 0 ${b / 2} 0`, TINTE, 4);
    else strich(c, `M${x - b} ${y - 2}q${b} ${b * 0.7} ${2 * b} 0`, TINTE, 4);
  }
  const KOPF = {
    keiler(c, m) {
      flaeche(c, 'M-50 -72q-24 -22 -14 -30q22 0 34 20zM50 -72q24 -22 14 -30q-22 0 -34 20z', '#8f5443');
      flaeche(c, 'M-34 6C-64 -8 -62 -92 0 -92S64 -8 34 6z', '#b8735c');
      flaeche(c, 'M-26 -88q8 -14 14 -4q6 -14 13 -3q7 -12 12 1q8 -6 13 7q-26 -8 -52 -1z', '#5e3327');
      augen(c, m, [[-20, -58], [20, -58]], 10, '#8f5443');
      kreis(c, 0, -34, 25, '#d99a82', 17); kreis(c, -9, -36, 4, TINTE, 6); kreis(c, 9, -36, 4, TINTE, 6);
      mund(c, m, 0, -11, 14);
      flaeche(c, 'M-26 -12q-12 -4 -9 -22q8 4 15 18zM26 -12q12 -4 9 -22q-8 4 -15 18z', '#fff6e4');
      strich(c, 'M13 -58a10 10 0 1 0 0.1 -1M30 -52q10 22 2 44', '#f2c46b', 2.5);
    },
    diva(c, m) {
      flaeche(c, 'M-38 -80q-4 -26 12 -18q10 -10 26 -4q16 -6 26 4q16 -8 12 18z', '#f7d65a');
      kreis(c, -36, -82, 9, '#8d7fae'); kreis(c, 36, -82, 9, '#8d7fae');
      flaeche(c, 'M-30 6C-40 -20 -44 -84 0 -86S40 -20 30 6z', '#a99bc4');
      augen(c, m, [[-16, -68], [16, -68]], 9, '#5cc7c0');
      if (m.mut !== 'singt') strich(c, 'M-27 -73l-7 -5M27 -73l7 -5', TINTE, 3);
      flaeche(c, 'M-46 -26C-46 -56 46 -56 46 -26S-46 4 -46 -26z', '#beb1d6'); kreis(c, -20, -42, 5, '#8d7fae', 3.5); kreis(c, 20, -42, 5, '#8d7fae', 3.5);
      kreis(c, -36, -28, 8, '#f58ac0', 6); kreis(c, 36, -28, 8, '#f58ac0', 6);
      mund(c, m, 0, -19, 18);
      for (let i = -3; i <= 3; i++) kreis(c, i * 11, 4 - i * i * 0.9, 5, '#fff');
    },
    admiral(c, m) {
      flaeche(c, 'M-36 6C-58 -10 -52 -84 0 -84S58 -10 36 6z', '#b98468');
      flaeche(c, 'M-46 -70q46 -46 92 0l-6 10h-80z', '#eff3fa'); flaeche(c, 'M-42 -72h84l-2 14q-40 -9 -80 0z', '#24406f'); kreis(c, 0, -80, 7, '#f2c46b');
      augen(c, m, [[-18, -50], [18, -50]], 8.5, '#9c6a50');
      flaeche(c, 'M-15 -14l5 32q5 4 7 -2l2 -28zM15 -14l-5 32q-5 4 -7 -2l-2 -28z', '#fff6e4');
      mund(c, m, 0, -7, 12);
      flaeche(c, 'M0 -40C-16 -46 -44 -36 -48 -8Q-30 -16 -22 -8Q-12 -18 0 -18Q12 -18 22 -8Q30 -16 48 -8C44 -36 16 -46 0 -40z', '#f1dcc2'); kreis(c, 0, -39, 9, TINTE, 6);
    },
    foerster(c, m) {
      kreis(c, -40, -74, 14, '#7d5846'); kreis(c, 40, -74, 14, '#7d5846');
      flaeche(c, 'M-34 6C-62 -10 -58 -86 0 -86S62 -10 34 6z', '#7d5846');
      flaeche(c, 'M-58 -72q58 -20 116 0q-58 14 -116 0zM-34 -76q4 -28 30 -22q34 -4 38 22q-34 -8 -68 0z', '#4c7a4a'); strich(c, 'M-33 -77q33 -8 66 0', '#e8b04a', 4); strich(c, 'M24 -84q8 -18 20 -18', '#fff', 5);
      augen(c, m, [[-18, -54], [18, -54]], 8.5);
      kreis(c, 0, -28, 25, '#d9b48e', 19); kreis(c, 0, -38, 9, TINTE, 6.5);
      mund(c, m, 0, -20, 13);
    },
    hamster(c, m) {
      kreis(c, -36, -78, 13, '#d18f45'); kreis(c, 36, -78, 13, '#d18f45'); kreis(c, -36, -77, 7, '#f7b9a4'); kreis(c, 36, -77, 7, '#f7b9a4');
      const v = m.backe * 9; flaeche(c, `M-30 6C${-78 - v} 4 ${-66 - v} -50 -44 -66C-26 -92 26 -92 44 -66C${66 + v} -50 ${78 + v} 4 30 6z`, '#e8a65a');
      kreis(c, -36, -24, 20 + v * 0.7, '#fbe3c0'); kreis(c, 36, -24, 20 + v * 0.7, '#fbe3c0'); kreis(c, 0, -26, 24, '#fbe3c0', 20);
      augen(c, m, [[-20, -56], [20, -56]], 9); flaeche(c, 'M-6 -42h12l-6 7z', '#e0566e');
      mund(c, m, 0, -26, 11); if (m.offen < 0.1) flaeche(c, 'M-6 -21h5.500v9h-5.500zM0.500 -21h5.500v9h-5.500z', '#fff');
    },
    krake(c, m) {
      flaeche(c, 'M-30 6C-34 -14 -58 -30 -54 -62C-50 -104 50 -104 54 -62C58 -30 34 -14 30 6z', '#d9699a');
      for (const [x, y, r] of [[-30, -82, 6], [-12, -90, 4], [36, -76, 5]]) kreis(c, x, y, r, '#eb8db5');
      augen(c, m, [[-19, -50], [19, -50]], 12, '#b84d7d'); kreis(c, -34, -32, 8, '#f0a0c2', 5); kreis(c, 34, -32, 8, '#f0a0c2', 5);
      mund(c, m, 0, -24, 11);
      strich(c, 'M-7 -50q7 -5 14 0M-31 -50a12 12 0 1 0 24 0a12 12 0 1 0 -24 0M7 -50a12 12 0 1 0 24 0a12 12 0 1 0 -24 0', '#f2c46b', 2.5);
    },
  };

  /* ---------- Der ganze Kunde ---------- */
  /* Z: { voll, naehte, m:{mut, offen, blick, backe, zwinker}, ruck, t, wahl, garn(i), plus:[[Teil, n]], ohneNaehte } */
  function kunde(c, K, Z) {
    const t = Z.t || 0, atem = Math.sin(t * 1.7) * 0.25 + 0.25, voll = Z.voll.map((v, i) => v + atem + (Z.ruck ? Z.ruck[i] * 1.6 : 0));
    const F = form(K, voll), tr = TRACHT[K.id], T = K.teile;
    // Podest, Füße und Hände
    const unten = Math.max(...Object.values(F.P).map((p) => p[1]));
    if (Z.podest) podest(c, unten + 2);
    if (K.id === 'krake') T.forEach((q, i) => { if (['brust', 'bauch'].includes(q.zone)) return; const m = F.mitte[i], w = Math.atan2(m[1] - 90, m[0]), L = F.umriss[i], fern = L.reduce((a, b) => (b[0] * Math.cos(w) + b[1] * Math.sin(w) > a[0] * Math.cos(w) + a[1] * Math.sin(w) ? b : a)); kreis(c, (fern[0] * 2 + m[0]) / 3 + Math.cos(w) * 9, (fern[1] * 2 + m[1]) / 3 + Math.sin(w) * 9, 17, tr.haut); });
    else {
      for (const s of [-1, 1]) {
        const i = T.findIndex((q) => q.zone === 'arm' && q.seite === s), m = F.mitte[i], L = F.umriss[i], w = K.id === 'diva' ? 0.35 : 1.05, dx = Math.cos(w) * s, dy = Math.sin(w), fern = L.reduce((a, b) => (b[0] * dx + b[1] * dy > a[0] * dx + a[1] * dy ? b : a));
        kreis(c, fern[0] - dx * 4 - (w > 1 ? s * 6 : 0), fern[1] - dy * 4 + 8, 18, tr.haut);
        flaeche(c, `M${s * 62 - 34} ${unten + 2}q0 -20 34 -20t34 20q-34 7 -68 0z`, tr.schuh);
      }
    }
    // Kopf
    c.save(); c.translate(0, -voll.reduce((a, b) => a + b, 0) / voll.length * 1.2 + 2); KOPF[K.id](c, { mut: 'ruhig', offen: 0, blick: [0, 0], backe: 0, ...Z.m }); c.restore();
    // Teile
    T.forEach((q, i) => {
      const L = F.umriss[i], m = F.mitte[i], v = Math.min(6, voll[i]);
      zieh(c, L); c.fillStyle = fuellung(c, tr[q.zone]); c.fill();
      const r = Math.max(...L.map((p) => Math.hypot(p[0] - m[0], p[1] - m[1]))) + 6, g = c.createRadialGradient(m[0] - 9, m[1] - 13, 2, m[0], m[1], r);
      g.addColorStop(0, `rgba(255,255,255,${0.05 + v * 0.075})`); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(43,17,69,${0.12 + v * 0.06})`);
      c.fillStyle = g; c.fill();
      if (Z.plus) { const p = Z.plus.find((x) => x[0] === i); if (p) { c.fillStyle = 'rgba(238,242,255,.62)'; c.fill(); } }
    });
    schmuck(c, K, F);
    if (!Z.ohneNaehte) K.naehte.forEach((_, i) => naht(c, F.naehte[i], i, Z));
    if (Z.plus) for (const [i, n] of Z.plus) schrift(c, (n > 0 ? '+' : '−') + Math.abs(n), F.mitte[i][0], F.mitte[i][1], 27, n > 0 ? TINTE : '#0b6b45', '#fff', 6);
    return F;
  }
  function schmuck(c, K, F) {
    const P = F.P;
    if (K.id === 'keiler') flaeche(c, `M0 8l-20 -13q-5 13 0 24zM0 8l20 -13q5 13 0 24z`, '#f2c46b');
    if (K.id === 'admiral') { for (const s of ['a', '-a']) { const [x, y] = P[s]; c.fillStyle = '#f2c46b'; c.beginPath(); c.roundRect(x - 17, y - 9, 34, 11, 4); c.fill(); for (let i = -2; i < 3; i++) c.fillRect(x + i * 7 - 2, y, 4, 9); } const [x, y] = F.mitte[K.teile.findIndex((t) => t.zone === 'brust' && t.seite === 1)]; for (const [d, f] of [[-9, '#e2574c'], [7, '#4b8fd6']]) { c.fillStyle = f; c.fillRect(x + d - 4, y - 12, 8, 9); kreis(c, x + d, y, 6, '#f2c46b'); } }
    if (K.id === 'foerster') { for (const s of [1, -1]) strich(c, `M${s * 42} -3L${s * 36} 82`, '#6e4522', 9); }
    if (K.id === 'hamster') flaeche(c, 'M-36 -8q36 16 72 0l4 12q-14 14 -26 6q-7 9 -14 0q-7 9 -14 0q-12 8 -26 -6z', '#fff');
  }

  function naht(c, N, i, Z) {
    const x = Z.naehte[i], zug = Z.zug(i), rest = x ? x.haelt - zug : 0, n = 14, t = Z.t || 0;
    const eng = x && rest <= 0, zitter = eng ? Math.sin(t * 38 + i) * 0.9 : 0;
    const W = x ? [5, 3.4, 2.2, 1.3][Math.max(0, Math.min(3, rest))] || 0.7 : 4 + Math.min(zug, 10) * 0.55;
    const auf = Z.auf && Z.auf[i] ? Z.auf[i] * 9 : 0, A = [], B = [], M = [];
    for (let k = 0; k <= n; k++) { const q = k / n, [px, py, nx, ny] = N.bei(q), w = (W + auf) * Math.pow(Math.sin(Math.PI * Math.min(1, q)), 0.6) + zitter * Math.sin(q * 9); A.push([px + nx * w, py + ny * w]); B.push([px - nx * w, py - ny * w]); M.push([px, py, nx, ny, w]); }
    if (Z.wahl === i) { c.beginPath(); M.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2 * W + 15; c.lineCap = 'round'; c.stroke(); }
    zieh(c, A.concat(B.reverse())); c.fillStyle = x ? NACHT : '#fff9ee'; c.fill(); c.strokeStyle = 'rgba(22,32,60,.75)'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke();
    if (!x) return;
    const s = Math.max(4, Math.round(N.lang / (x.lagen > 1 ? 6.5 : 9.5))), farbe = farbeVon(x.wer < 0 ? -1 : Z.platz(x.wer));
    for (const [b, f] of [[5.4, TINTE], [2.9, farbe]]) {
      c.strokeStyle = f; c.lineWidth = b; c.lineCap = 'round'; c.beginPath();
      for (let k = 0; k < s; k++) {
        const q = (k + 0.5) / s, [px, py, nx, ny] = N.bei(q), o = x.linie ? x.linie[Math.min(x.linie.length - 1, Math.floor(q * x.linie.length))] * 6 : 0, w = W * Math.sin(Math.PI * q) + 3.6, sch = x.garn === 'gummi' ? (k % 2 ? 3.4 : -3.4) : 2.2;
        c.moveTo(px + nx * (o - w) - ny * sch, py + ny * (o - w) + nx * sch); c.lineTo(px + nx * (o + w) + ny * sch, py + ny * (o + w) - nx * sch);
      }
      c.stroke();
    }
  }
  /* Marken zuletzt, damit nichts sie verdeckt */
  function marken(c, K, F, Z) {
    K.naehte.forEach((_, i) => {
      const x = Z.naehte[i], [px, py] = F.naehte[i].bei(0.5), zug = Z.zug(i);
      if (x) {
        const rest = Math.max(0, x.haelt - zug), pl = x.wer < 0 ? -1 : Z.platz(x.wer), r = 10.5 * (rest === 0 ? 1.08 + 0.1 * Math.sin((Z.t || 0) * 9) : 1);
        zeichen(c, pl, px, py, r + 2.6); c.fillStyle = x.garn === 'gold' ? '#ffd23c' : '#fff'; c.fill(); if (x.garn === 'gold') { c.strokeStyle = TINTE; c.lineWidth = 1.4; c.stroke(); }
        zeichen(c, pl, px, py, r); c.fillStyle = farbeVon(pl); c.fill();
        schrift(c, rest, px, py + (pl === 4 ? -1 : 0.5), 15, schriftVon(pl));
      } else if (Z.offen) {
        const geht = Z.offen(i); c.globalAlpha = geht ? 1 : 0.55; kreis(c, px, py, 10.5, geht ? '#fff' : '#b9c0d4'); c.strokeStyle = NACHT; c.lineWidth = 2; c.setLineDash([3.4, 2.6]); c.stroke(); c.setLineDash([]); schrift(c, zug, px, py + 0.5, 15, NACHT); c.globalAlpha = 1;
      }
    });
  }
  function schrift(c, s, x, y, px, f, rand, rb) { c.font = `800 ${px}px Sofia, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (rand) { c.strokeStyle = rand; c.lineWidth = rb; c.lineJoin = 'round'; c.strokeText(s, x, y + px * 0.06); } c.fillStyle = f; c.fillText(s, x, y + px * 0.06); }

  /** Kleiner Umriss auf dem Speisezettel: wo es hinrutscht */
  const minis = {};
  function mini(c, K, wohin, w, h) {
    const F = minis[K.id] || (minis[K.id] = form(K, K.teile.map(() => 1))), s = Math.min(w / 364, h / 288);
    c.save(); c.translate(w / 2, 10 * s); c.scale(s, s);
    F.umriss.forEach((L, i) => { const p = wohin.find((x) => x[0] === i); zieh(c, L); c.fillStyle = p ? (p[1] > 0 ? '#f0442f' : '#0f9a63') : '#c3cadc'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 7; c.stroke(); });
    c.restore();
  }
  function kopf(c, id, m, s) { c.save(); c.scale(s, s); KOPF[id](c, { mut: 'ruhig', offen: 0, blick: [0, 0.2], backe: 0, ...m }); c.restore(); }

  /* ---------- Speisen, als kleine Bilder um (0, 0) ---------- */
  const ESSEN = {
    arm(c) { flaeche(c, 'M-15 7Q-20 -14 3 -15Q19 -12 14 5Q4 17 -15 7z', '#b8652e'); flaeche(c, 'M-9 0Q-11 -10 2 -11Q9 -9 7 -3z', '#dd8f4c'); strich(c, 'M12 8l10 9', '#fff3dc', 6); kreis(c, 24, 15, 4, '#fff3dc'); kreis(c, 20, 20, 4, '#fff3dc'); },
    brust(c) { flaeche(c, 'M-11 -18h22l-3 36h-16z', '#d6f3ff'); flaeche(c, 'M-10 -8h20l-2 26h-16z', '#7ad0f2'); for (const [x, y] of [[-3, 0], [4, 6], [-2, 11], [3, -4]]) kreis(c, x, y, 2, '#fff'); strich(c, 'M3 -8l7 -18', '#f0566e', 3); },
    seite(c) { strich(c, 'M-17 6Q0 -14 17 4', '#a83c22', 14); strich(c, 'M-15 3Q0 -15 14 1', '#d9653a', 6); strich(c, 'M-9 0l4 6M0 -5l2 7M9 -2l-1 6', '#5e1c10', 2.5); },
    bauch(c) { kreis(c, 0, 9, 23, '#8a4a22', 9); kreis(c, -9, 0, 11, '#f7e6bd'); kreis(c, 10, 1, 10.5, '#f7e6bd'); kreis(c, 0, -8, 11.5, '#fff2d2'); for (const [x, y] of [[-3, -11], [4, -6], [-11, 1], [12, 0]]) kreis(c, x, y, 1.7, '#5a9a3c'); },
    huefte(c) { kreis(c, 0, 1, 19, '#c97a30', 15); c.fillStyle = '#ffe9bd'; c.fillRect(-19, -1, 38, 5); kreis(c, 0, -7, 16, '#e0954a', 8); for (const [x, y] of [[-7, -9], [2, -12], [8, -7], [-1, -6]]) kreis(c, x, y, 1.8, '#fff'); kreis(c, 14, 1, 4, '#d9304a'); },
    bein(c) { flaeche(c, 'M-21 2Q-20 -14 -2 -13Q18 -17 21 0Q18 14 2 12Q-16 16 -21 2z', '#d99a3f'); flaeche(c, 'M-15 0Q-12 -9 0 -8Q13 -10 15 0Q8 8 0 6Q-10 8 -15 0z', '#ecbb62'); flaeche(c, 'M-3 -6a9 9 0 0 1 13 9z', '#ffe45c'); },
    schnaps(c) { flaeche(c, 'M-9 -14h18l-4 26h-10z', '#dff5ea'); flaeche(c, 'M-7.500 -4h15l-2.500 16h-10z', '#58b56a'); kreis(c, 0, 14, 8, '#dff5ea', 3); },
  };
  const speise = (c, d, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); ESSEN[d.name === 'Schnaps' ? 'schnaps' : d.zone](c); c.restore(); };

  /* ---------- Garnrollen ---------- */
  function rolle(c, garn, farbe, w, h) {
    const x = w / 2, b = { heft: 13, garn: 19, zwirn: 25, gummi: 19, gold: 19 }[garn], y = h / 2;
    c.fillStyle = '#d9a566'; c.beginPath(); c.roundRect(x - 16, y - 18, 32, 7, 3); c.roundRect(x - 16, y + 11, 32, 7, 3); c.fill();
    c.fillStyle = farbe; c.beginPath(); c.roundRect(x - b / 2 - 1, y - 11, b + 2, 22, 4); c.fill();
    c.strokeStyle = 'rgba(43,17,69,.45)'; c.lineWidth = 1.5; c.beginPath();
    for (let i = 0; i < 4; i++) { const q = y - 7 + i * 5; if (garn === 'gummi') { c.moveTo(x - b / 2, q); for (let k = 1; k <= 4; k++) c.lineTo(x - b / 2 + (k * b) / 4, q + (k % 2 ? 2.4 : 0)); } else { c.moveTo(x - b / 2, q + 1); c.lineTo(x + b / 2, q - 1.5); } }
    c.stroke();
    if (garn === 'gold') { c.fillStyle = '#ffd23c'; c.strokeStyle = TINTE; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 9, q = (k * Math.PI) / 5 - Math.PI / 2; c.lineTo(x - 15 + Math.cos(q) * r, y - 3 + Math.sin(q) * r); } c.closePath(); c.fill(); c.stroke(); }
  }

  /* ---------- Hintergrund: Anzugstoff mit Nadelstreif und das Podest ---------- */
  function podest(c, y) { kreis(c, 0, y + 12, 150, 'rgba(8,12,28,.45)', 17); kreis(c, 0, y + 6, 142, '#a56a3a', 17); kreis(c, 0, y, 142, '#d9a566', 16); c.strokeStyle = '#c08a4c'; c.lineWidth = 2; for (const r of [100, 58]) { c.beginPath(); c.ellipse(0, y, r, r * 0.11, 0, 0, 7); c.stroke(); } }

  window.Bild = { TINTE, NACHT, KREIDE, WELT, FARBEN, SCHRIFT, TRACHT, form, kunde, marken, zeichen, farbeVon, schriftVon, schrift, mini, kopf, speise, rolle, podest, kreis, fuellung };
})();
