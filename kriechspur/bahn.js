/* Die Rennbahn auf Canvas: Beet, Schleim, Dinge, Schnecken, Vorschau. Sie kennt keine Regeln und zeigt nur, was sie bekommt. */
(() => {
  const R = window.Regeln, F = window.Figuren, L = R.BAHNEN, Z = R.ZIEL, TAU = Math.PI * 2;
  let cv, g, W = 0, H = 0, dpr = 1, boden = null, uhr = 0, zuletzt = 0, ruhig = false;
  const A = { b: null, pos: [], funken: [], spur: [], marke: null, hell: -1, wege: null, wetter: 'normal', aus: false, froh: -1 };
  const RAND = 16, OBEN = 9, bw = () => (W - RAND - 4) / (Z + 1), bh = () => (H - OBEN - 4) / L, X = (c) => RAND + (c + 0.5) * bw(), Y = (l) => OBEN + (l + 0.5) * bh();
  const zufall = (i) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };

  function beet() {
    boden = document.createElement('canvas'); boden.width = cv.width; boden.height = cv.height; const k = boden.getContext('2d'); k.scale(dpr, dpr);
    const FARBE = { normal: ['#8a5535', '#7c4a2d'], regen: ['#6b4a3c', '#5e4034'], hitze: ['#c08a4d', '#b27d43'], party: ['#7d4e55', '#70444c'], buffet: ['#7f5a34', '#724f2c'], streu: ['#77675f', '#6b5c55'] }[A.wetter];
    k.fillStyle = '#4d2c18'; k.beginPath(); k.roundRect(0, 0, W, H, 12); k.fill();
    k.save(); k.beginPath(); k.roundRect(3, 3, W - 6, H - 6, 10); k.clip();
    for (let l = 0; l < L; l++) { k.fillStyle = FARBE[l % 2]; k.fillRect(0, l ? OBEN + l * bh() : 0, W, bh() + OBEN + 1); }
    for (let i = 0; i < 170; i++) { const x = zufall(i) * W, y = zufall(i + 500) * H; k.fillStyle = i % 3 ? '#00000026' : '#ffffff1f'; k.beginPath(); k.ellipse(x, y, 1 + zufall(i + 9) * 2.6, 1 + zufall(i + 19) * 1.4, 0, 0, TAU); k.fill(); }
    // Felder als kleine Pflöcke zwischen den Bahnen, damit man abzählen kann
    k.fillStyle = '#f5e7c4b0'; for (let l = 1; l < L; l++) for (let c = 0; c <= Z; c++) { k.beginPath(); k.arc(RAND + (c + 1) * bw(), OBEN + l * bh(), 1.6, 0, TAU); k.fill(); }
    k.fillStyle = '#fff6dc'; k.fillRect(RAND + bw() - 1.5, 0, 3, H);
    const n = Math.round(H / 9), q = H / n, x0 = RAND + Z * bw(); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { k.fillStyle = (i + j) % 2 ? '#1f2a16' : '#fffaf0'; k.fillRect(x0 - q + j * q, i * q, q + 0.5, q + 0.5); }
    if (A.wetter === 'regen') { k.fillStyle = '#9fc7d833'; for (let i = 0; i < 9; i++) { k.beginPath(); k.ellipse(zufall(i + 70) * W, zufall(i + 90) * H, 14 + zufall(i) * 16, 4 + zufall(i + 3) * 4, 0, 0, TAU); k.fill(); } }
    if (A.wetter === 'hitze') { k.strokeStyle = '#7d532666'; k.lineWidth = 1.4; for (let i = 0; i < 26; i++) { let x = zufall(i + 40) * W, y = zufall(i + 60) * H; k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 3; j++) k.lineTo(x += (zufall(i * 3 + j) - 0.3) * 18, y += (zufall(i * 5 + j) - 0.5) * 13); k.stroke(); } }
    if (A.wetter === 'party') for (let i = 0; i < 60; i++) { k.fillStyle = ['#ff7ac8', '#ffe14d', '#7deaf0', '#b7d968'][i % 4]; k.save(); k.translate(zufall(i + 11) * W, zufall(i + 22) * H); k.rotate(i); k.fillRect(-2, -1.2, 4, 2.4); k.restore(); }
    if (A.wetter === 'streu') { k.fillStyle = '#ffffff8c'; for (let i = 0; i < 190; i++) k.fillRect(zufall(i + 31) * W, zufall(i + 53) * H, 1.7, 1.7); }
    k.restore();
  }
  function schleim(b) {
    const h = Math.min(15, bh() * 0.27), w = bw(), rest = (l, c) => Math.min(1, (b.n[R.nr(l, c)] - b.t) / 6 + 0.25);
    const dick = (f, m) => {
      g.strokeStyle = f; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = h * m;
      for (let l = 0; l < L; l++) for (let c = 0; c < Z; c++) if (R.nass(b, l, c)) {
        g.globalAlpha = rest(l, c); const y = Y(l) + bh() * 0.27, s = A.spur.find((q) => q.l === l && q.c === c), zl = s ? s.nl : l;
        g.beginPath(); g.moveTo(X(c) - w * 0.25, y); g.bezierCurveTo(X(c) + w * 0.5, y, X(c) + w * 0.4, Y(zl) + bh() * 0.27, X(c + 1) - w * 0.25, Y(zl) + bh() * 0.27); g.stroke();
      }
      g.globalAlpha = 1;
    };
    dick('#b4ecc4', 1); dick('#e4ffec', 0.45);
    g.fillStyle = '#fff'; for (let l = 0; l < L; l++) for (let c = 0; c < Z; c++) if (R.nass(b, l, c)) { const p = (uhr * 0.5 + zufall(l * 13 + c)) % 1; g.globalAlpha = Math.sin(p * Math.PI) * 0.9 * rest(l, c); g.beginPath(); g.arc(X(c) + (zufall(c + l * 7) - 0.5) * w * 0.6, Y(l) + bh() * 0.25, 1.7, 0, TAU); g.fill(); } g.globalAlpha = 1;
  }
  const gross = () => Math.min(bh() / 41, bw() / 23.5, 1.9), dingm = () => Math.min(bw() / 27, bh() / 38);
  function male(jetzt) {
    requestAnimationFrame(male); if (!cv || !cv.isConnected || !A.b || document.hidden) return;
    const dt = Math.min(0.05, (jetzt - zuletzt) / 1000 || 0); zuletzt = jetzt; if (!ruhig) uhr += dt;
    if (cv.clientWidth !== W || cv.clientHeight !== H || !boden) { W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; dpr = Math.min(3, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; beet(); }
    const b = A.b; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(boden, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    schleim(b);
    if (A.wege) for (const w of A.wege) for (const [farbe, breit] of [['#1f2a16', 6], ['#fff', 3.4]]) { g.strokeStyle = farbe; g.setLineDash([1, 7]); g.lineCap = 'round'; g.lineWidth = breit; g.beginPath(); w.forEach(([l, c], i) => (i ? g.lineTo : g.moveTo).call(g, X(Math.min(c, Z)), Y(l) + bh() * 0.2)); g.stroke(); g.setLineDash([]); const [l, c] = w[w.length - 1]; g.fillStyle = farbe; g.beginPath(); g.arc(X(Math.min(c, Z)), Y(l) + bh() * 0.2, breit * 0.7 + 1.8, 0, TAU); g.fill(); }
    const m = A.marke;
    if (m) { const f = m.felder; g.fillStyle = m.ok ? '#ffe14d73' : '#e0221c80'; g.strokeStyle = m.ok ? '#ffe14d' : '#ff7a6e'; g.lineWidth = 2.5; for (const [l, c] of f) { g.beginPath(); g.roundRect(X(c) - bw() / 2 + 1, Y(l) - bh() / 2 + 2, bw() - 2, bh() - 4, 6); g.fill(); if (f.length < 4) g.stroke(); } }
    const reihen = [...Array(L)].map(() => []); A.pos.forEach((p, i) => reihen[Math.max(0, Math.min(L - 1, Math.round(p.l)))].push(i));
    for (let l = 0; l < L; l++) {
      for (let c = 0; c < Z; c++) { const d = b.d[R.nr(l, c)]; if (d) { g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X(c), Y(l) + bh() * 0.3, 11 * dingm(), 3 * dingm(), 0, 0, TAU); g.fill(); F.ding(g, d, X(c), Y(l) + bh() * 0.08, dingm()); } }
      for (const i of reihen[l].sort((x, y) => A.pos[x].c - A.pos[y].c)) {
        const p = A.pos[i], s = b.s[i], y = Y(p.l) + bh() * 0.36;
        if (A.hell === i) { g.fillStyle = '#ffe14d'; g.globalAlpha = 0.45 + Math.sin(uhr * 6) * 0.15; g.beginPath(); g.ellipse(X(p.c), y - 2, 30 * gross(), 9 * gross(), 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
        F.schnecke(g, s.id, X(p.c) - 1, y, gross(), { t: uhr + i, zieh: p.z || 0, schlaf: !!s.schlaf, wirr: !!s.wirr, chili: !!s.chili, links: !!p.links, froh: A.froh === i });
      }
    }
    if (m && m.d) { g.globalAlpha = 0.85; const [l, c] = m.mitte; F.ding(g, m.d, X(c), Y(l) + bh() * 0.05 + Math.sin(uhr * 5) * 2, dingm() * 1.15); g.globalAlpha = 1; }
    if (A.wetter === 'regen') { g.strokeStyle = '#d6efff66'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 34; i++) { const y = ((zufall(i) + uhr * (1.1 + zufall(i + 5) * 0.5)) % 1) * (H + 20) - 10, x = zufall(i + 33) * W - y * 0.12; g.moveTo(x, y); g.lineTo(x - 1.5, y + 10); } g.stroke(); }
    A.funken = A.funken.filter((f) => (f.t += dt) < f.d);
    for (const f of A.funken) {
      const a = f.t / f.d; g.globalAlpha = 1 - a * a;
      if (f.text) { g.font = `${f.g || 17}px "Spicy Rice"`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#1f2a16'; const x = Math.max(40, Math.min(W - 40, f.x)), y = Math.max(18, f.y - a * 16); g.strokeText(f.text, x, y); g.fillStyle = f.f || '#fff'; g.fillText(f.text, x, y); } else { g.fillStyle = f.f; g.save(); g.translate(f.x + f.vx * f.t, f.y + f.vy * f.t + f.s * f.t * f.t); g.rotate(f.t * f.vx * 0.1); g.fillRect(-f.g / 2, -f.g / 2, f.g, f.g * 0.7); g.restore(); }
      g.globalAlpha = 1;
    }
  }
  /* ---------- nach außen ---------- */
  const setze = (b, wetter) => { A.b = R.kopie(b); A.pos = b.s.map((s) => ({ l: s.l, c: s.c, z: 0 })); if (wetter && wetter !== A.wetter) { A.wetter = wetter; boden = null; } A.spur = A.spur.filter((q) => R.nass(b, q.l, q.c)); };
  const ruf = (l, c, text, f) => A.funken.push({ x: X(c), y: Y(l) - bh() * 0.2, text, f, t: 0, d: 1.1 });
  function spritz(l, c, farben, n = 12) { for (let i = 0; i < n; i++) A.funken.push({ x: X(c), y: Y(l), vx: (Math.random() - 0.5) * 130, vy: -40 - Math.random() * 90, s: 200, g: 3 + Math.random() * 4, f: farben[i % farben.length], t: 0, d: 0.7 }); }
  function konfetti() { for (let i = 0; i < 90; i++) A.funken.push({ x: Math.random() * W, y: -10 - Math.random() * 60, vx: (Math.random() - 0.5) * 60, vy: 40 + Math.random() * 90, s: 60, g: 5 + Math.random() * 4, f: window.Bande.colors[i % 6], t: 0, d: 2.2 }); }
  /* Bewegt Schnecke i weich nach (l, c). dauer in Sekunden. */
  function rueck(i, l, c, dauer, art = 'kriech') {
    const p = A.pos[i], v = { l: p.l, c: p.c }; p.links = art === 'zurueck';
    return new Promise((fertig) => { const t0 = performance.now(); (function tick() { const a = Math.min(1, (performance.now() - t0) / (dauer * 1000 || 1)), e = art === 'rutsch' ? 1 - (1 - a) ** 2 : a * a * (3 - 2 * a); p.l = v.l + (l - v.l) * e; p.c = v.c + (c - v.c) * e; p.z = art === 'rempel' ? 0 : Math.sin(a * Math.PI); if (a < 1) setTimeout(tick, 12); else { p.l = l; p.c = c; p.z = 0; p.links = false; fertig(); } })(); });
  }
  const feld = (e) => { const r = cv.getBoundingClientRect(); return { l: Math.max(0, Math.min(L - 1, Math.floor((e.clientY - r.top - OBEN) / bh()))), c: Math.max(0, Math.min(Z - 1, Math.floor((e.clientX - r.left - RAND) / bw()))) }; };
  window.Bahn = { A, haenge(c) { A.funken = []; cv = c; g = c.getContext('2d'); W = 0; }, setze, ruf, spritz, konfetti, rueck, feld, ort: (l, c) => ({ x: X(c), y: Y(l) }) };
  ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches; requestAnimationFrame(male);
})();
