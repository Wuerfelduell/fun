/* Karte: Kamera, Standbild (Gelände, Pisten, Bäume, Häuser) und alles Bewegte darüber. */
const Ansicht = (() => {
  const B = Berg, { klemm, mix } = B, FARBE = Netz.FARBE;
  let c, g, W = 1, H = 1, dpr = 1, boden = null, bild = null, dinge = null, S = null, zeit = 0;
  const cam = { x: 0, y: 0, z: 1 };                  // linke obere Ecke im Bild, Vergrößerung
  const A = { modus: null, entwurf: null, nacht: 0, wahl: null, flocken: [], naturAlt: null };

  const FARBEN = ['#e5383b', '#2b6cff', '#ffb703', '#7a3cff', '#0aa678', '#ff6b9e', '#f77f00', '#15aabf'];
  const kleinste = () => Math.max(W / B.BB, Math.min(H / B.BH, W / B.BB * 1.6));
  function halte() {
    cam.z = klemm(cam.z, kleinste(), 5);
    const w = W / cam.z, h = H / cam.z; cam.x = w > B.BB ? (B.BB - w) / 2 : klemm(cam.x, 0, B.BB - w); cam.y = h > B.BH ? B.BH - h : klemm(cam.y, 0, B.BH - h);
  }
  const zuBild = (sx, sy) => [cam.x + sx / cam.z, cam.y + sy / cam.z];
  const zuSchirm = (bx, by) => [(bx - cam.x) * cam.z, (by - cam.y) * cam.z];
  const welt = (sx, sy) => { const [x, y] = zuBild(sx, sy); return B.welt(x, y); };
  const schirm = (x, y, auf = 0) => zuSchirm(...B.ort(x, y, auf));
  function zoome(f, sx, sy) { const [x, y] = zuBild(sx, sy); cam.z *= f; cam.z = klemm(cam.z, kleinste(), 5); cam.x = x - sx / cam.z; cam.y = y - sy / cam.z; halte(); }
  function zeige(x, y, z) { const [a, b] = B.ort(x, y); if (z) cam.z = z; halte(); cam.x = a - W / cam.z / 2; cam.y = b - H / cam.z * .42; halte(); }

  function start(canvas) { c = canvas; g = c.getContext('2d'); new ResizeObserver(mass).observe(c.parentNode); mass(); }
  function mass() { const r = c.parentNode.getBoundingClientRect(); if (!r.width) return; const erst = W === 1, hAlt = H; dpr = Math.min(2.5, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; if (erst) { cam.z = kleinste() * 1.5; cam.y = 1e6; cam.x = (1600 * B.S) - W / cam.z / 2; } else cam.y += (hAlt - H) / cam.z; halte(); }

  // --- Standbild -----------------------------------------------------------------------------------------
  function gelaende(z) { S = z; const n = S.natur.map((v) => Math.round(v / 2)).join(); if (n !== A.naturAlt) { A.naturAlt = n; boden = B.male((h) => Betrieb.naturBei(h, S)); } szene(S); }
  function band(q, p, von, bis, a, b) {              // Streifen quer von a bis b Meter
    const r = p.r; q.beginPath();
    for (let i = von; i <= bis; i++) { const P = r.P[i], G = r.g[i]; q.lineTo(B.px(P.x + G.nx * a), B.py(P.y + G.ny * a, P.h)); }
    for (let i = bis; i >= von; i--) { const P = r.P[i], G = r.g[i]; q.lineTo(B.px(P.x + G.nx * b), B.py(P.y + G.ny * b, P.h)); }
    q.closePath();
  }
  function malePiste(q, p) {
    const r = p.r, n = r.P.length - 1, f = FARBE[p.farbe].hex;
    q.lineJoin = 'round'; q.fillStyle = 'rgba(52,86,140,.30)'; band(q, p, 0, n, -23, 23); q.fill();
    p.seg.forEach((s, k) => {
      const a = k * Netz.SEG, b = Math.min(n, a + Netz.SEG); if (a >= n) return;
      const t = klemm(s.t / 12, 0, 1), e = s.e, u = 1 - klemm(s.q, 0, 1), rr = mix(151, mix(251, 205, e * .8) - u * 12, t), gg = mix(140, mix(253, 229, e * .8) - u * 8, t), bb = mix(96, 255, t);
      q.fillStyle = `rgb(${rr | 0},${gg | 0},${bb | 0})`; band(q, p, a, b, -20, 20); q.fill();
      if (s.q > .62 && s.t > 10) { q.strokeStyle = `rgba(120,160,205,${(s.q - .55) * 1.1})`; q.lineWidth = .8; for (let w = -15; w <= 15; w += 6) { q.beginPath(); for (let i = a; i <= b; i++) { const P = r.P[i], G = r.g[i]; q.lineTo(B.px(P.x + G.nx * w), B.py(P.y + G.ny * w, P.h)); } q.stroke(); } }
      const wuehl = (1 - s.q) * 22 | 0;
      for (let i = 0; i < wuehl; i++) { const o = Netz.stelle(p, (a + B.wuerfel(i, k, 1) * Netz.SEG) * Netz.SCHRITT, (B.wuerfel(i, k, 2) - .5) * 34), x = B.px(o.x), y = B.py(o.y, o.h); q.fillStyle = 'rgba(96,134,186,.5)'; q.fillRect(x, y, 3.4, 1.3); q.fillStyle = 'rgba(255,255,255,.9)'; q.fillRect(x - .6, y - 1.2, 3.2, 1.2); }
      if (s.t < 26) for (let i = 0; i < (26 - s.t) * 1.1; i++) { const o = Netz.stelle(p, (a + B.wuerfel(i, k, 3) * Netz.SEG) * Netz.SCHRITT, (B.wuerfel(i, k, 4) - .5) * 38); q.fillStyle = i % 3 ? '#8c8357' : '#6f6a45'; q.beginPath(); q.ellipse(B.px(o.x), B.py(o.y, o.h), 1.5 + B.wuerfel(i, k, 5) * 3.4 * (1.2 - s.t / 26), 1.1 + B.wuerfel(i, k, 6) * 1.1, 0, 0, 7); q.fill(); }
    });
    q.lineWidth = 2; q.strokeStyle = p.offen ? f : '#7d8894'; if (!p.offen) q.setLineDash([5, 5]);
    for (const w of [-21, 21]) { q.beginPath(); for (let i = 0; i <= n; i++) { const P = r.P[i], G = r.g[i]; q.lineTo(B.px(P.x + G.nx * w), B.py(P.y + G.ny * w, P.h)); } q.stroke(); }
    q.setLineDash([]);
  }
  function kanone(q, x, y) { q.fillStyle = 'rgba(40,66,110,.3)'; q.fillRect(x - 3, y - 1, 12, 2.5); q.fillStyle = '#4b5864'; q.fillRect(x - .8, y - 11, 1.8, 11); q.fillStyle = '#ffb703'; q.beginPath(); q.roundRect(x - 5, y - 17, 10, 7, 3); q.fill(); q.fillStyle = '#12355b'; q.fillRect(x + 3, y - 16, 3, 5); }
  function station(q, l, oben) {
    const p = oben ? l.b : l.a, [x, y] = B.ort(p.x, p.y), T = l.r.T, w = T.art === 'schlepp' ? 11 : T.art === 'gondel' ? 27 : 20, h = T.art === 'schlepp' ? 10 : T.art === 'gondel' ? 19 : 14;
    q.fillStyle = 'rgba(38,62,110,.3)'; q.fillRect(x - w * .7, y - 1, w * 2.1, 5);
    q.fillStyle = l.alt ? '#8a5a36' : '#e8eef3'; q.fillRect(x - w, y - h, w * 2, h); q.fillStyle = l.alt ? '#5d3b22' : '#b9c7d4'; q.fillRect(x + w * .3, y - h, w * .7, h);
    q.fillStyle = l.alt ? '#b3202a' : '#12355b'; q.beginPath(); q.moveTo(x - w * 1.2, y - h); q.lineTo(x - w * .9, y - h - 7); q.lineTo(x + w * .9, y - h - 7); q.lineTo(x + w * 1.2, y - h); q.fill();
    if (S.natur[klemm((B.hoehe(p.x, p.y) - 1000) / 100 | 0, 0, 14)] > 8) { q.fillStyle = '#fbfdff'; q.beginPath(); q.moveTo(x - w * 1.05, y - h - 3.5); q.lineTo(x - w * .85, y - h - 9); q.lineTo(x + w * .85, y - h - 9); q.lineTo(x + w * 1.05, y - h - 3.5); q.fill(); }
    q.fillStyle = '#ffd976'; q.fillRect(x - w * .72, y - h * .68, w * .4, h * .34); q.fillStyle = '#1d2d3d'; q.fillRect(x - w * .1, y - h * .78, w * .34, h * .78);
  }
  const leinwand = () => { const c = document.createElement('canvas'); c.width = B.BB; c.height = B.BH; return c; };
  /** Pisten neu malen. Bäume und Häuser liegen auf einer eigenen Schicht und bleiben, solange nichts gebaut wird. */
  function pistenbild(z) {
    S = z; const q = bild.getContext('2d'); q.drawImage(boden, 0, 0);
    for (const p of [...S.pisten].sort((a, b) => (b.offen ? 0 : 1) - (a.offen ? 0 : 1))) malePiste(q, p);
    q.drawImage(dinge, 0, 0);
  }
  function szene(z) {
    S = z; if (!bild) { bild = leinwand(); dinge = leinwand(); }
    const q = dinge.getContext('2d'); q.clearRect(0, 0, B.BB, B.BH);
    // Teich zeigt den Wasserstand
    { const [x, y] = B.ort(2060, 330), k = S.speicher / 6000, w = 34 + Math.min(4, k) * 10; q.fillStyle = '#8d8f7d'; q.beginPath(); q.ellipse(x, y, w + 5, 10 + k * 1.500, 0, 0, 7); q.fill(); q.fillStyle = '#4d93bd'; q.beginPath(); q.ellipse(x, y + 1, w * (.45 + .55 * S.wasser / S.speicher), (8 + k) * (.45 + .55 * S.wasser / S.speicher), 0, 0, 7); q.fill(); }
    const frei = new Uint8Array(200 * 330), sperre = (x, y, r) => { for (let a = -r; a <= r; a += 7) for (let b = -r; b <= r; b += 7) { const i = (x + a) / 14 | 0, j = (y + b) / 14 | 0; if (i >= 0 && j >= 0 && i < 200 && j < 330) frei[j * 200 + i] = 1; } };
    for (const p of S.pisten) p.r.P.forEach((o, i) => { sperre(o.x, o.y, 28); if (i) { const v = p.r.P[i - 1]; sperre((o.x + v.x) / 2, (o.y + v.y) / 2, 28); } });
    for (const l of S.lifte) { const n = l.r.quer / 12 | 0; for (let i = 0; i <= n; i++) sperre(mix(l.a.x, l.b.x, i / n), mix(l.a.y, l.b.y, i / n), 14); sperre(l.a.x, l.a.y, 42); sperre(l.b.x, l.b.y, 42); }
    for (const h of S.huetten) sperre(h.x, h.y, 34);
    const D = [];
    for (const b of B.BAEUME) if (!frei[(b.y / 14 | 0) * 200 + (b.x / 14 | 0)]) D.push([b.y, 0, b]);
    B.HAEUSER.forEach((h) => D.push([h[1], 1, h])); D.push([170, 2]);
    for (const l of S.lifte) { D.push([l.a.y + 6, 3, l, false], [l.b.y + 6, 3, l, true]); l.r.st.forEach((s, i) => { if (i && i < l.r.st.length - 1) D.push([s.y, 4, s, l]); }); }
    for (const h of S.huetten) D.push([h.y, 5, h]);
    for (const p of S.pisten) for (let i = 0; i < p.kanonen; i++) { const o = Netz.stelle(p, (i + .5) / p.kanonen * p.r.L, 25 * (i % 2 ? 1 : -1)); D.push([o.y, 6, o]); }
    for (const p of S.pisten) if (p.licht) { const n = Math.max(3, Math.round(p.r.L / 130)); for (let i = 0; i < n; i++) { const o = Netz.stelle(p, (i + .5) / n * p.r.L, 27 * (i % 2 ? -1 : 1)); D.push([o.y, 7, o]); } }
    if (S.skischule) D.push([300, 8, [1420, 300]]);
    D.sort((a, b) => b[0] - a[0]);
    const weiss = (h) => Betrieb.naturBei(h, S) > 7;
    for (const [, art, o, x] of D) {
      if (art === 0) { const a = B.px(o.x), b = B.py(o.y, o.h); q.drawImage(B.baumbild(o.v, weiss(o.h)), a - 8 * o.g, b - 23 * o.g, 16 * o.g, 25 * o.g); }
      else if (art === 1) B.haus(q, ...o, weiss(1010)); else if (art === 2) B.kirche(q, weiss(1010)); else if (art === 3) station(q, o, x);
      else if (art === 4) { const [a, b] = B.ort(o.x, o.y), h = o.auf * 1.02; q.strokeStyle = '#5a6a79'; q.lineWidth = x.r.T.art === 'schlepp' ? 1.5 : 2.4; q.beginPath(); q.moveTo(a, b); q.lineTo(a, b - h); q.stroke(); q.lineWidth = 1.6; q.beginPath(); q.moveTo(a - 6, b - h); q.lineTo(a + 6, b - h); q.stroke(); }
      else if (art === 5) { B.haus(q, o.x, o.y, .85, weiss(B.hoehe(o.x, o.y)), '#e9d3a6'); const [a, b] = B.ort(o.x, o.y); ['#d3222a', '#ffc93c', '#1668c7'].forEach((f, i) => { q.fillStyle = f; q.beginPath(); q.moveTo(a + 24 + i * 9, b + 1 + i * 3); q.lineTo(a + 29 + i * 9, b - 5 + i * 3); q.lineTo(a + 34 + i * 9, b + 1 + i * 3); q.fill(); }); }
      else if (art === 6) kanone(q, B.px(o.x), B.py(o.y, o.h));
      else if (art === 7) { const a = B.px(o.x), b = B.py(o.y, o.h); q.strokeStyle = '#6b7a88'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(a, b); q.lineTo(a, b - 21); q.stroke(); q.fillStyle = '#ffe9a0'; q.fillRect(a - 4, b - 24, 8, 4); }
      else { B.haus(q, o[0], o[1], 1, weiss(1010), '#ffd98a', '#c4302b'); const [a, b] = B.ort(o[0], o[1]); q.fillStyle = '#d3222a'; q.fillRect(a - 9, b - 13, 18, 7); q.fillStyle = '#fff'; q.fillRect(a - 7, b - 10.500, 14, 2); }
    }
    pistenbild(S);
  }

  // --- Jedes Bild -------------------------------------------------------------------------------------------
  function weg(p, von, bis) { g.beginPath(); for (let i = von; i <= bis; i++) g.lineTo(...zuSchirm(B.px(p.r.P[i].x), B.py(p.r.P[i].y, p.r.P[i].h))); }
  function schildchen(x, y, t, f, an, r = 11) { g.fillStyle = 'rgba(10,30,60,.3)'; g.beginPath(); g.arc(x + 1, y + 2, r + 1, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r + (an ? 3 : 1.5), 0, 7); g.fill(); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `700 ${r * 1.25}px "Barlow Semi Condensed",sans-serif`; g.textAlign = 'center'; g.fillText(t, x, y + r * .43); }
  function mensch(x, y, r, f, ski = 1) { g.fillStyle = '#26364a'; g.fillRect(x - r * 1.1, y - r * .25, r * 2.2, Math.max(1, r * .4)); g.fillStyle = f; g.fillRect(x - r * .6, y - r * 2.1, r * 1.2, r * 1.9); g.fillStyle = '#ffe0bd'; g.beginPath(); g.arc(x, y - r * 2.6, r * .62, 0, 7); g.fill(); }

  function maleLift(l, dt) {
    const T = l.r.T, L = l.r.laenge, n = Math.max(2, Math.floor(L / T.abstand)), ph = (l.r.lauf / T.abstand) % 1, z = cam.z, st = l.r.st, steht = l.r.steht;
    const off = 5 * z * B.S * 2; g.lineWidth = Math.max(.8, z * .8); g.strokeStyle = l.offen ? '#22303d' : 'rgba(34,48,61,.45)';
    const P = []; for (let i = 0; i <= 40; i++) { const q = Netz.seil(l, i / 40); P.push(zuSchirm(B.px(q.x), B.py(q.y, q.h))); }
    for (const k of [-1, 1]) { g.beginPath(); for (const [x, y] of P) g.lineTo(x + off * k, y); g.stroke(); }
    if (A.modus && A.modus !== 'nacht') return;
    const auf = new Map(); for (const a of Netz.leute) if (a.zust === 'lift' && a.lift === l) { const i = Math.round(a.t * n - ph); (auf.get(i) || auf.set(i, []).get(i)).push(a); }
    const r = klemm(2.1 * z, 1.5, 7);
    for (let i = 0; i < n; i++) for (const k of [1, -1]) {
      const t = k > 0 ? (i + ph) / n : 1 - (i + ph) / n, q = Netz.seil(l, t), [x, y] = zuSchirm(B.px(q.x), B.py(q.y, q.h)), X = x + off * k; if (X < -20 || X > W + 20 || y < -20 || y > H + 30) continue;
      const da = k > 0 ? auf.get(i) : null;
      if (T.art === 'schlepp') { const [bx, by] = zuSchirm(...B.ort(q.x, q.y)); g.strokeStyle = '#51606e'; g.lineWidth = Math.max(.6, z * .5); g.beginPath(); g.moveTo(X, y); g.lineTo(X, da ? by - r * 1.6 : y + 5 * z); g.stroke(); if (da) da.slice(0, 2).forEach((a, j) => mensch(X + (j ? r * 1.6 : 0), by, r, a.jacke)); else { g.fillStyle = '#51606e'; g.fillRect(X - 1.500 * z, y + 5 * z, 3 * z, z); } }
      else if (T.art === 'sessel') { const h = 7 * z; g.strokeStyle = '#33414e'; g.lineWidth = Math.max(.7, z * .6); g.beginPath(); g.moveTo(X, y); g.lineTo(X, y + h); g.stroke(); const w = (T.platz > 4 ? 4.6 : 3.4) * z; g.fillStyle = T.platz > 4 ? '#e07b00' : '#33414e'; g.fillRect(X - w, y + h, w * 2, 1.6 * z); if (da) da.slice(0, 3).forEach((a, j) => { g.fillStyle = a.jacke; g.fillRect(X - w + j * w * .7, y + h - 3.2 * z, w * .55, 3.4 * z); }); if (T.platz > 4) { g.fillStyle = 'rgba(255,140,30,.35)'; g.fillRect(X - w, y + h - 4 * z, w * 2, 4 * z); } }
      else { const w = 5 * z, h = 8 * z; g.strokeStyle = '#33414e'; g.lineWidth = Math.max(.7, z * .6); g.beginPath(); g.moveTo(X, y); g.lineTo(X, y + 4 * z); g.stroke(); g.fillStyle = da ? '#d3222a' : '#c65055'; g.beginPath(); g.roundRect(X - w, y + 4 * z, w * 2, h, 2 * z); g.fill(); g.fillStyle = '#cfe8f7'; g.fillRect(X - w * .8, y + 5.4 * z, w * 1.6, h * .4); }
    }
    const reihe = l.r.warte, [ax, ay] = schirm(l.a.x, l.a.y);
    for (let i = Math.min(reihe.length, 90) - 1; i >= 0; i--) mensch(ax - 13 * z + (i % 9) * 3.4 * z + ((i / 9 | 0) % 2) * z, ay + 5 * z + (i / 9 | 0) * 3 * z, r * .9, reihe[i].jacke);
  }

  function male(z, dt, M) {
    S = z; zeit += dt; const k = cam.z; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = 'high';
    g.fillStyle = '#3f86c9'; g.fillRect(0, 0, W, H); if (!bild) return;
    g.drawImage(bild, cam.x, cam.y, W / k, H / k, 0, 0, W, H);
    const rudel = klemm(Math.round(Math.sqrt(Netz.je)), 1, 4), leute = Netz.leute, r = klemm(2.1 * k, 1.5, 7);
    for (const a of leute) if (a.zust === 'piste') { const o = Netz.stelle(a.piste, a.s, klemm(a.q * .5 + Math.sin(a.ph) * 9, -18, 18)), [x, y] = zuSchirm(B.px(o.x), B.py(o.y, o.h)); if (x > -30 && y > -30 && x < W + 30 && y < H + 30) mensch(x, y, r, a.jacke); for (let i = 1; i < rudel && a.s > i * 26; i++) { const v = Netz.stelle(a.piste, a.s - i * (17 + a.anf * 9), klemm(-a.q * .5 + Math.sin(a.ph - i * 1.4 + a.anf * 5) * 10, -18, 18)), [x, y] = zuSchirm(B.px(v.x), B.py(v.y, v.h)); mensch(x, y, r, FARBEN[(i * 3 + a.anf * 8) % 8 | 0]); } }
    for (const l of S.lifte) maleLift(l, dt);
    if (A.nacht > 0) nachtbild(dt);
    // Wetter
    if (M && !A.modus) { if (M.himmel === 'nebel') { const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, 'rgba(232,240,246,.82)'); f.addColorStop(1, 'rgba(232,240,246,.18)'); g.fillStyle = f; g.fillRect(0, 0, W, H); } else if (M.himmel !== 'sonne') { g.fillStyle = 'rgba(120,140,165,.17)'; g.fillRect(0, 0, W, H); } if (M.himmel === 'schnee') flocken(dt, M.wind, 90); }
    // Schilder
    for (const p of S.pisten) { const o = Netz.stelle(p, p.r.L * .52), [x, y] = zuSchirm(B.px(o.x), B.py(o.y, o.h)); schildchen(x, y, p.nr, p.offen ? FARBE[p.farbe].hex : '#7d8894', A.wahl === p); if (Betrieb.gefahr(S, p) > 0 && S.phase !== 'abend') warn(x + 17, y - 12); if (p.r.unfall) kreuz(p); }
    for (const l of S.lifte) if (l.r.steht || A.wahl === l || !l.offen) { const q = Netz.seil(l, .5), [x, y] = zuSchirm(B.px(q.x), B.py(q.y, q.h)); if (l.r.steht) { const an = Math.sin(zeit * 7) > -.3; g.fillStyle = l.r.steht.art === 'wind' ? '#5d7893' : an ? '#d3222a' : '#8f1219'; g.beginPath(); g.roundRect(x - 15, y - 15, 30, 30, 8); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.font = '700 19px "Barlow Semi Condensed",sans-serif'; g.textAlign = 'center'; if (l.r.steht.art === 'wind') { g.lineWidth = 2.4; g.lineCap = 'round'; for (const d of [-5, 0, 5]) { g.beginPath(); g.moveTo(x - 8, y + d); g.lineTo(x + 8 - Math.abs(d), y + d); g.stroke(); } } else g.fillText('!', x, y + 7); } else { g.fillStyle = l.offen ? '#12355b' : '#7d8894'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); } }
    if (A.entwurf) entwurf();
  }
  function warn(x, y) { g.fillStyle = '#ffc93c'; g.strokeStyle = '#12355b'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 10, y + 7); g.lineTo(x - 10, y + 7); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#12355b'; g.font = '700 13px "Barlow Semi Condensed",sans-serif'; g.textAlign = 'center'; g.fillText('!', x, y + 5); }
  function kreuz(p) { const u = p.r.unfall, o = Netz.stelle(p, u.s), [x, y] = zuSchirm(B.px(o.x), B.py(o.y, o.h)), q = 14 + (u.team ? 0 : Math.sin(zeit * 6) * 2); g.fillStyle = u.team ? '#2f9e62' : '#d3222a'; g.beginPath(); g.arc(x, y - 20, q, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 6, y - 9); g.lineTo(x, y); g.lineTo(x + 6, y - 9); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 2.500, y - 28, 5, 16); g.fillRect(x - 8, y - 22.500, 16, 5); }
  function flocken(dt, wind, n) { while (A.flocken.length < n) A.flocken.push({ x: Math.random(), y: Math.random(), v: .5 + Math.random() }); g.fillStyle = 'rgba(255,255,255,.9)'; for (const f of A.flocken) { f.y += dt * .16 * f.v; f.x -= dt * wind * .0035 * f.v; if (f.y > 1) f.y = 0; if (f.x < 0) f.x += 1; g.beginPath(); g.arc(f.x * W, f.y * H, 1 + f.v * 1.1, 0, 7); g.fill(); } }

  function nachtbild(dt) {
    const n = A.nacht; g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${mix(255, 74, n) | 0},${mix(255, 96, n) | 0},${mix(255, 168, n) | 0})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    const licht = (x, y, r, a = .5) => { if (x < -r || y < -r || x > W + r || y > H + r) return; const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(255,205,110,${a * n})`); f.addColorStop(1, 'rgba(255,180,80,0)'); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const h of B.HAEUSER) licht(...schirm(h[0], h[1], 14), 30 * cam.z, .6); licht(...schirm(1200, 175, 20), 34 * cam.z, .5);
    for (const l of S.lifte) { licht(...schirm(l.a.x, l.a.y, 14), 24 * cam.z, .5); licht(...schirm(l.b.x, l.b.y, 14), 20 * cam.z, .4); }
    for (const h of S.huetten) licht(...schirm(h.x, h.y, 12), 26 * cam.z, .6);
    for (const p of S.pisten) if (p.licht && A.nachtlauf?.t < .32 && Betrieb.flutlicht(S, p)) { const n = Math.max(3, Math.round(p.r.L / 130)); for (let i = 0; i < n; i++) { const o = Netz.stelle(p, (i + .5) / n * p.r.L), [x, y] = zuSchirm(B.px(o.x), B.py(o.y, o.h)); licht(x, y, 46 * cam.z, .75); } }
    g.globalCompositeOperation = 'source-over';
    const N = A.nachtlauf; if (!N) return;
    for (const p of S.pisten) {
      const w = p.plan.walze, an = w === 'abend' ? N.t < .45 : w === 'frueh' ? N.t > .6 && N.t < .97 : false;
      if (an && (p.steil <= .45 || S.winden)) { const u = w === 'abend' ? N.t / .45 : (N.t - .6) / .37, q = u * 3 % 2, o = Netz.stelle(p, (q < 1 ? q : 2 - q) * p.r.L, (u * 3 | 0) * 10 - 10), [x, y] = zuSchirm(B.px(o.x), B.py(o.y, o.h)); g.globalCompositeOperation = 'lighter'; licht(x, y, 34 * cam.z, .9); g.globalCompositeOperation = 'source-over'; const s = cam.z * 1.3; g.fillStyle = '#d3222a'; g.fillRect(x - 4 * s, y - 5 * s, 8 * s, 5 * s); g.fillStyle = '#1b2229'; g.fillRect(x - 5 * s, y - s, 10 * s, 2 * s); g.fillStyle = '#ffe9a8'; g.fillRect(x - 3 * s, y - 4.500 * s, 6 * s, 1.500 * s); }
      if (p.plan.schnei && p.kanonen && N.laeuft(p)) for (let i = 0; i < p.kanonen; i++) { const li = i % 2 ? 1 : -1, o = Netz.stelle(p, (i + .5) / p.kanonen * p.r.L, 25 * li), [x, y] = zuSchirm(B.px(o.x), B.py(o.y, o.h)); for (let j = 0; j < 9; j++) { const u = (zeit * .8 + j / 9 + i * .13) % 1; g.fillStyle = `rgba(255,255,255,${.75 * (1 - u)})`; g.beginPath(); g.arc(x - li * u * 26 * cam.z, y - 14 * cam.z - Math.sin(u * 3) * 7 * cam.z + u * u * 14 * cam.z, (1.5 + u * 6) * cam.z, 0, 7); g.fill(); } }
    }
    if (N.schnee) flocken(dt, 12, 130);
  }

  function entwurf() {
    const e = A.entwurf, puls = 1 + Math.sin(zeit * 5) * .12;
    const ring = (x, y, f, r = 13) => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r * puls, 0, 7); g.stroke(); g.strokeStyle = f; g.lineWidth = 3; g.stroke(); };
    if (e.art === 'piste') {
      if (!e.punkte.length) for (const l of S.lifte) ring(...schirm(l.b.x, l.b.y), '#d3222a');
      else {
        if (!e.ziel) for (const l of S.lifte) ring(...schirm(l.a.x, l.a.y), '#2f9e62', 11);
        const P = e.m ? e.m.p.map((q, i) => [...zuSchirm(B.px(q.x), B.py(q.y, e.m.h[i])), e.m.gef[Math.max(0, i - 1)]]) : e.punkte.map((q) => [...schirm(q.x, q.y), 0]);
        g.lineCap = 'round'; g.lineJoin = 'round'; const b = Math.max(8, 20 * cam.z * .9); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = b + 4; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.stroke();
        for (let i = 1; i < P.length; i++) { const s = P[i][2]; g.strokeStyle = s <= .27 ? '#1668c7' : s <= .42 ? '#d3222a' : '#1b1d22'; g.lineWidth = b; g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke(); }
        const E = e.punkte[e.punkte.length - 1]; if (!e.ziel) { const [x, y] = schirm(E.x, E.y); g.fillStyle = '#ffc93c'; g.beginPath(); g.arc(x, y, 15 * puls, 0, 7); g.fill(); g.strokeStyle = '#12355b'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y + 6); g.moveTo(x - 5, y + 1); g.lineTo(x, y + 6); g.lineTo(x + 5, y + 1); g.stroke(); }
      }
    } else if (e.art === 'lift') {
      const f = e.m && e.m.nein ? '#d3222a' : '#12355b';
      if (e.a && e.b) { const a = schirm(e.a.x, e.a.y, 14), b = schirm(e.b.x, e.b.y, 14); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.strokeStyle = f; g.lineWidth = 4; g.stroke(); }
      for (const [p, t] of [[e.a, 'T'], [e.b, 'B']]) if (p) { const [x, y] = schirm(p.x, p.y); g.strokeStyle = f; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 14); g.stroke(); schildchen(x, y - 26, t, t === 'T' ? '#2f9e62' : '#d3222a', false, 14); }
      if (!e.a) { for (const l of S.lifte) ring(...schirm(l.b.x, l.b.y), '#2f9e62', 11); }
    } else if (e.art === 'huette' && e.p) { const [x, y] = schirm(e.p.x, e.p.y); schildchen(x, y - 16, 'H', '#b36b1e', true, 14); }
  }

  return { A, cam, start, male, gelaende, szene, pistenbild, welt, schirm, zoome, halte, zeige, zuSchirm, zuBild, get W() { return W; }, get H() { return H; } };
})();
