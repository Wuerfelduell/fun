/* Der Berg: Höhenfeld, Schrägansicht und alles, was darauf still steht (Pisten, Bäume, Häuser, Stützen).
   Weltmaße in Metern: x 0..W nach rechts, y 0..D bergwärts, h Seehöhe. */
const Berg = (() => {
  const W = 2800, D = 4800, Z = 16, NX = W / Z + 1, NY = D / Z + 1;
  const S = 0.5, KY = 0.215, KH = 0.46;           // Pixel je Meter: quer, in die Tiefe, in die Höhe
  const TAL = 1000, RAND = 90, HIMMEL = 150;
  const BB = W * S, BH = Math.round(D * KY + 1420 * KH + RAND + HIMMEL);
  const DORF = 430;                                // bis hierher (y) reicht der Talboden

  const klemm = (v, a, b) => v < a ? a : v > b ? b : v;
  const mix = (a, b, t) => a + (b - a) * t;
  const glatt = (a, b, v) => { v = klemm((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const wuerfel = (i, j, k = 0) => { let n = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k + 11, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  function rausch(x, y, k) {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
    return mix(mix(wuerfel(i, j, k), wuerfel(i + 1, j, k), u), mix(wuerfel(i, j + 1, k), wuerfel(i + 1, j + 1, k), u), v) * 2 - 1;
  }
  const wolke = (x, y, k) => rausch(x, y, k) * .55 + rausch(x * 2.1, y * 2.1, k + 1) * .28 + rausch(x * 4.3, y * 4.3, k + 2) * .17;

  // --- Höhenfeld ---------------------------------------------------------------------------------
  const STUFEN = [[0, 0], [.085, 6], [.2, 112], [.34, 312], [.43, 368], [.56, 530], [.68, 745], [.755, 795], [.87, 1040], [1, 1250]];
  function rampe(v) {
    for (let i = 1; i < STUFEN.length; i++) if (v <= STUFEN[i][0]) {
      const [a, p] = STUFEN[i - 1], [b, q] = STUFEN[i];
      return mix(p, q, (v - a) / (b - a));
    }
    return STUFEN[STUFEN.length - 1][1];
  }
  const roh = new Float32Array(NX * NY), H = new Float32Array(NX * NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x = i * Z, y = j * Z, u = x / W, v = y / D, auf = glatt(.08, .3, v);
    const vv = klemm(v + wolke(x / 900, y / 1400, 3) * .045 * auf, 0, 1);
    let h = rampe(vv);
    const hoch = glatt(.66, .95, v);
    h += auf * (wolke(x / 620, y / 780, 9) * mix(62, 90, hoch) + wolke(x / 230, y / 260, 21) * 15);
    h += hoch * (1 - Math.abs(rausch(x / 210, y / 520, 31))) * 95 + hoch * (1 - Math.abs(rausch(x / 90, y / 170, 33))) * 26 - hoch * 60;   // Grate
    // zwei Gipfel, dazwischen ein Sattel; links und rechts zieht der Hang hoch, damit eine Mulde bleibt
    const g1 = Math.hypot((u - .3) / .2, (v - 1.0) / .2), g2 = Math.hypot((u - .77) / .17, (v - .9) / .16);
    h += 190 * Math.exp(-g1 * g1) + 120 * Math.exp(-g2 * g2) - 90 * Math.exp(-Math.pow((u - .55) / .09, 2)) * glatt(.7, .95, v);
    h += 90 * auf * (glatt(.14, 0, u) + glatt(.88, 1, u));
    roh[j * NX + i] = TAL + h;
  }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    let s = 0, n = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const p = i + a, q = j + b;
      if (p >= 0 && q >= 0 && p < NX && q < NY) { const g = a || b ? 1 : 2; s += roh[q * NX + p] * g; n += g; }
    }
    H[j * NX + i] = s / n;
  }
  function feld(F, x, y) {
    x = klemm(x / Z, 0, NX - 1.001); y = klemm(y / Z, 0, NY - 1.001);
    const i = x | 0, j = y | 0, a = x - i, b = y - j, o = j * NX + i;
    return mix(mix(F[o], F[o + 1], a), mix(F[o + NX], F[o + NX + 1], a), b);
  }
  const hoehe = (x, y) => feld(H, x, y);
  const neigung = (x, y) => Math.hypot(hoehe(x + 16, y) - hoehe(x - 16, y), hoehe(x, y + 16) - hoehe(x, y - 16)) / 32;

  // --- Ansicht: Welt zu Bild und zurück -------------------------------------------------------------
  const px = (x) => x * S;
  const py = (y, h) => BH - RAND - y * KY - (h - TAL) * KH;
  const ort = (x, y, auf = 0) => [px(x), py(y, hoehe(x, y) + auf)];
  function welt(bx, by) {                           // erster Schnitt von vorne gewinnt, der verdeckt den Rest
    const x = klemm(bx / S, 0, W);
    let vor = py(0, hoehe(x, 0));
    if (by >= vor) return { x, y: 0 };
    for (let y = 12; y <= D; y += 12) {
      const n = py(y, hoehe(x, y));
      if (n <= by) return { x, y: y - 12 * (by - n) / Math.max(.01, vor - n) };
      vor = Math.min(vor, n);
    }
    return null;
  }

  // --- Licht und Schatten: einmal gerechnet -----------------------------------------------------------
  const licht = new Float32Array(NX * NY), steil = new Float32Array(NX * NY);
  {
    const L = [-.74, -.2, .64];                      // Vormittagssonne von links vorn
    const schatten = new Float32Array(NX * NY).fill(1);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const o = j * NX + i, a = H[j * NX + Math.max(0, i - 1)], b = H[j * NX + Math.min(NX - 1, i + 1)], c = H[Math.max(0, j - 1) * NX + i], d = H[Math.min(NY - 1, j + 1) * NX + i];
      const nx = -(b - a) / (2 * Z) * 2.1, ny = -(d - c) / (2 * Z) * 2.1, l = Math.hypot(nx, ny, 1);
      steil[o] = Math.hypot(b - a, d - c) / (2 * Z);
      licht[o] = klemm((nx * L[0] + ny * L[1] + L[2]) / l, 0, 1);
      for (let t = 1; t < 34; t++) {
        const p = i - t * .85, q = j - t * .3;
        if (p < 0 || q < 0) break;
        if (feld(H, p * Z, q * Z) > H[o] + t * Z * .5 + 5) { schatten[o] = .45; break; }
      }
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      let s = 0, n = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < NX && q < NY) { s += schatten[q * NX + p]; n++; } }
      licht[j * NX + i] *= s / n;
    }
  }

  // --- Bäume --------------------------------------------------------------------------------------
  const BAEUME = [];
  for (let y = 470; y < 3500; y += 25) for (let x = 6; x < W; x += 25) {
    const i = Math.round(x / 25), j = Math.round(y / 25), xx = x + (wuerfel(i, j, 5) - .5) * 24, yy = y + (wuerfel(i, j, 6) - .5) * 24, h = hoehe(xx, yy);
    const dichte = wolke(xx / 520, yy / 620, 40) + (xx < 260 || xx > W - 260 ? .35 : 0) - glatt(1600, 1860, h) * .7 + .1 - glatt(620, 470, yy) * .5;
    if (dichte > wuerfel(i, j, 7) * .28 && neigung(xx, yy) < .85) BAEUME.push({ x: xx, y: yy, h, g: .75 + wuerfel(i, j, 8) * .5 - glatt(1550, 1850, h) * .25, v: (wuerfel(i, j, 9) * 3) | 0 });
  }
  const waldAn = (() => {
    const K = 40, n = W / K | 0, F = new Uint8Array((n + 1) * (D / K + 1));
    for (const b of BAEUME) F[(b.y / K | 0) * n + (b.x / K | 0)]++;
    return (x, y) => F[(y / K | 0) * n + (x / K | 0)] > 0;
  })();

  const bilder = {};
  function baumbild(v, weiss) {
    const n = v + (weiss ? 'w' : 'g'); if (bilder[n]) return bilder[n];
    const c = document.createElement('canvas'); c.width = 26; c.height = 40;
    const g = c.getContext('2d'), b = [9, 7.6, 10][v];
    g.fillStyle = 'rgba(38,62,110,.28)'; g.beginPath(); g.ellipse(17, 37, 8, 2.6, 0, 0, 7); g.fill();
    g.fillStyle = '#4a3426'; g.fillRect(12, 32, 2.4, 6);
    for (let k = 0; k < 4; k++) {
      const o = 3 + k * 7.6, w = b * (.42 + k * .2);
      g.fillStyle = ['#1f4f49', '#1a463f', '#265a4a'][v]; g.beginPath(); g.moveTo(13, o - 2); g.lineTo(13 + w, o + 11); g.lineTo(13 - w, o + 11); g.fill();
      g.fillStyle = 'rgba(8,28,48,.34)'; g.beginPath(); g.moveTo(13, o - 2); g.lineTo(13 + w, o + 11); g.lineTo(14, o + 11); g.fill();
      if (weiss) { g.fillStyle = '#f3f8fd'; g.beginPath(); g.moveTo(13, o - 2.5); g.lineTo(13 + w * .35, o + 4); g.lineTo(12, o + 5); g.lineTo(13 - w * .86, o + 9.5); g.fill(); }
    }
    return bilder[n] = c;
  }

  // --- Gelände malen --------------------------------------------------------------------------------
  /** tiefe(h) = Naturschnee in cm. Liefert ein Bild in Originalgröße. */
  function male(tiefe) {
    const c = document.createElement('canvas'); c.width = BB; c.height = BH;
    const g = c.getContext('2d', { willReadFrequently: true }), himmel = g.createLinearGradient(0, 0, 0, 520);
    himmel.addColorStop(0, '#3f86c9'); himmel.addColorStop(.55, '#9ccbe8'); himmel.addColorStop(1, '#e4f1f6');
    g.fillStyle = himmel; g.fillRect(0, 0, BB, BH);
    for (const [k, y0, amp, f] of [[60, 300, 120, '#b9d3e8'], [70, 345, 90, '#a3c3df']]) {   // ferne Ketten
      g.fillStyle = f; g.beginPath(); g.moveTo(0, BH);
      for (let x = 0; x <= BB; x += 6) g.lineTo(x, y0 - Math.abs(rausch(x / 130, 0, k)) * amp - Math.abs(rausch(x / 42, 0, k + 3)) * amp * .35);
      g.lineTo(BB, BH); g.fill();
    }
    const bild = g.getImageData(0, 0, BB, BH), P = bild.data;
    const tab = new Float32Array(160); for (let i = 0; i < 160; i++) tab[i] = tiefe(TAL + i * 10);
    const f = [0, 0, 0];
    for (let bx = 0; bx < BB; bx++) {
      const x = bx / S; let oben = Math.round(py(0, TAL)) + 1;
      for (let y = 0; y <= D; y += 3.2) {
        const h = hoehe(x, y), zeile = Math.max(0, Math.round(py(y, h)));
        if (zeile >= oben) continue;
        const l = feld(licht, x, y), st = feld(steil, x, y), r = rausch(x / 21, y / 27, 50), r2 = rausch(x / 6, y / 9, 51);
        const schnee = glatt(1, 15, tab[klemm((h - TAL) / 10 | 0, 0, 159)] + r * 6 + r2 * 3);
        // Boden: Wiese im Tal, oben Almmatten, Schrofen
        const alm = glatt(1500, 2000, h), hell = .55 + l * .62;
        let R = mix(116, 142, alm) + r * 10, G = mix(138, 130, alm) + r * 8, B = mix(76, 98, alm) + r * 6;
        R *= hell; G *= hell; B *= hell;
        const k = klemm((l - .12) / .82, 0, 1), hub = r2 * 2.5 + r * 2.5;   // Schnee: blauer Schatten, warmes Licht
        R = mix(R, mix(132, 255, k) + hub, schnee); G = mix(G, mix(168, 252, k) + hub, schnee); B = mix(B, mix(219, 246, k) + hub, schnee);
        const fels = glatt(.72, .9, st + r * .15 + r2 * .12 + glatt(2150, 2400, h) * .16);
        if (fels > 0) { const q = (.5 + l * .75) * (1 + r2 * .2); R = mix(R, 134 * q, fels); G = mix(G, 128 * q, fels); B = mix(B, 134 * q, fels); }
        f[0] = R; f[1] = G; f[2] = B;
        for (let z = oben - 1; z >= zeile; z--) { const o = (z * BB + bx) * 4; P[o] = R; P[o + 1] = G; P[o + 2] = B; }
        oben = zeile;
      }
    }
    g.putImageData(bild, 0, 0);
    const vorn = Math.round(py(0, TAL)), weiss = tab[0] > 7;      // Bach und Straße vor dem Dorf
    g.fillStyle = weiss ? '#e9f1f8' : '#7c9155'; g.fillRect(0, vorn, BB, BH - vorn);
    g.fillStyle = '#59646f'; g.fillRect(0, vorn + 6, BB, 17); g.fillStyle = '#e8edf0'; for (let x = 8; x < BB; x += 46) g.fillRect(x, vorn + 14, 24, 1.500);
    g.fillStyle = '#4f93b8'; g.beginPath(); g.moveTo(0, BH); for (let x = 0; x <= BB; x += 10) g.lineTo(x, vorn + 42 + rausch(x / 120, 0, 80) * 7); g.lineTo(BB, BH); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < BB; x += 37) g.fillRect(x, vorn + 58 + wuerfel(x, 1) * 24, 16, 1.500);
    return c;
  }

  // --- Dorf -------------------------------------------------------------------------------------------
  const HAEUSER = [[330, 150, 1], [450, 215, .9], [560, 130, 1.1], [700, 210, 1], [840, 120, 1.15], [1960, 130, 1.1], [2100, 220, .95], [2230, 130, 1], [2370, 210, 1.1], [2500, 120, .95], [990, 215, .9], [1830, 220, .9]];
  function haus(g, x, y, n, weiss, wand = '#f3e6cf', dach = '#7b3b2a') {
    const [a, b] = ort(x, y), w = 21 * n, h = 14 * n;
    g.fillStyle = 'rgba(38,62,110,.25)'; g.fillRect(a - w * .4, b - 3, w * 1.8, 6);
    g.fillStyle = wand; g.fillRect(a - w, b - h, w * 2, h);
    g.fillStyle = '#8a5a36'; g.fillRect(a - w, b - h, w * 2, h * .42);
    g.fillStyle = weiss ? '#f7fbff' : dach; g.beginPath(); g.moveTo(a - w * 1.25, b - h * .9); g.lineTo(a, b - h * 2); g.lineTo(a + w * 1.25, b - h * .9); g.lineTo(a + w * 1.25, b - h * .75); g.lineTo(a, b - h * 1.78); g.lineTo(a - w * 1.25, b - h * .75); g.fill();
    g.fillStyle = '#a77347'; g.beginPath(); g.moveTo(a - w, b - h * .98); g.lineTo(a, b - h * 1.78); g.lineTo(a + w, b - h * .98); g.fill();
    g.fillStyle = '#ffdf8c'; for (const k of [-.62, -.12, .38]) g.fillRect(a + w * k, b - h * .45, w * .24, h * .26);
  }
  function kirche(g, weiss) {
    const [a, b] = ort(1180, 170);
    g.fillStyle = '#fbf3e3'; g.fillRect(a, b - 20, 46, 20); g.fillRect(a - 12, b - 44, 14, 44);
    g.fillStyle = weiss ? '#f7fbff' : '#6d3a30'; g.beginPath(); g.moveTo(a - 2, b - 19); g.lineTo(a + 8, b - 34); g.lineTo(a + 40, b - 34); g.lineTo(a + 50, b - 19); g.fill();
    g.fillStyle = '#2f6b5d'; g.beginPath(); g.moveTo(a - 14, b - 43); g.lineTo(a - 5, b - 78); g.lineTo(a + 4, b - 43); g.fill();
    g.fillStyle = '#26384f'; g.fillRect(a - 7.500, b - 38, 4.500, 7); for (const k of [8, 20, 32]) g.fillRect(a + k, b - 13, 4, 8);
  }

  return { W, D, BB, BH, TAL, DORF, HAEUSER, BAEUME, klemm, mix, glatt, wuerfel, rausch, hoehe, neigung, ort, px, py, welt, male, baumbild, waldAn, haus, kirche, S, KY, KH };
})();
