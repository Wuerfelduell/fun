/* Verfliest: alles Gezeichnete. Fliesen und Böden auf Canvas, Zeichen als SVG. */
(() => {
  const R = window.Regeln;
  const TON = ['#c4532f', '#23509f', '#2f8f63', '#ece7da'], KANTE = ['#8c3419', '#12306b', '#1b5f40', '#b9b1a0'];
  const hash = (a, b, c = 0) => { let t = Math.imul(a * 374761393 + b * 668265263 + c * 974711, 1274126177); t ^= t >>> 13; t = Math.imul(t, 1103515245); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };

  /** Eine Fliese bei x, y (Pixel), Feldgröße f. s: Stein. fein: false für die kleinen Übersichten. */
  function fliese(k, s, x, y, f, fein = true, kern = 1) {
    const fu = fein ? Math.max(1, f * 0.035) : 0.4, X = x + fu, Y = y + fu, W = s.w * f - 2 * fu, H = s.h * f - 2 * fu, ra = fein ? f * 0.05 : 0;
    k.save(); k.beginPath(); k.roundRect(X, Y, W, H, ra); k.fillStyle = TON[s.f]; k.fill(); if (!fein) { k.restore(); return; } k.clip();
    if (s.f === 0) { /* gebrannter Ton: wolkig und gesprenkelt */
      for (let i = 0; i < s.w * s.h * 3; i++) { const a = hash(i, s.w, kern), b = hash(i, s.h, kern + 9), r = f * (0.25 + 0.4 * hash(i, 5, kern)); const g = k.createRadialGradient(X + a * W, Y + b * H, 0, X + a * W, Y + b * H, r); g.addColorStop(0, i % 2 ? 'rgba(236,136,84,.5)' : 'rgba(140,48,24,.38)'); g.addColorStop(1, 'rgba(196,83,47,0)'); k.fillStyle = g; k.fillRect(X, Y, W, H); }
      k.fillStyle = 'rgba(90,28,12,.5)'; for (let i = 0; i < s.w * s.h * 9; i++) k.fillRect(X + hash(i, 1, kern) * W, Y + hash(i, 2, kern) * H, f * 0.03, f * 0.03);
    } else if (s.f === 1) { /* Zementfliese: das Muster läuft über Felder hinweg */
      for (let r = 0; r < s.h; r++) for (let c = 0; c < s.w; c++) {
        const cx = x + (c + 0.5) * f, cy = y + (r + 0.5) * f; k.strokeStyle = '#e8edf5'; k.lineWidth = f * 0.07;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { k.beginPath(); k.arc(cx + a * f / 2, cy + b * f / 2, f * 0.3, 0, 7); k.stroke(); k.beginPath(); k.fillStyle = '#7fa6df'; k.arc(cx + a * f / 2, cy + b * f / 2, f * 0.15, 0, 7); k.fill(); }
        k.fillStyle = '#e8edf5'; k.beginPath(); for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, q = i % 2 ? f * 0.065 : f * 0.2; k.lineTo(cx + Math.cos(w) * q, cy + Math.sin(w) * q); } k.fill();
      }
    } else if (s.f === 2) { /* Glasur: tief an den Rändern, heller in der Mitte */
      const g = k.createLinearGradient(X, Y, X + W * 0.4, Y + H); g.addColorStop(0, '#4db584'); g.addColorStop(0.55, '#2f8f63'); g.addColorStop(1, '#217550'); k.fillStyle = g; k.fillRect(X, Y, W, H);
      k.lineWidth = f * 0.16; k.strokeStyle = 'rgba(14,74,48,.28)'; k.strokeRect(X, Y, W, H);
      k.fillStyle = 'rgba(255,255,255,.3)'; k.beginPath(); k.moveTo(X + f * 0.16, Y + f * 0.2); k.lineTo(X + f * 0.52, Y + f * 0.14); k.lineTo(X + f * 0.18, Y + f * 0.56); k.fill();
    } else { /* Terrazzo */
      const bunt = ['#39434f', '#c98f6b', '#8fa39a', '#d8b45c', '#a39c92', '#6d7f97'];
      for (let i = 0; i < s.w * s.h * 11; i++) { const px = X + hash(i, 3, kern) * W, py = Y + hash(i, 4, kern) * H, q = f * (0.03 + 0.06 * hash(i, 6, kern)), w = hash(i, 7, kern) * 6; k.fillStyle = bunt[i % 6]; k.beginPath(); for (let j = 0; j < 4; j++) { const a = w + j * 1.57 + hash(i, j, 8) * 0.8; k.lineTo(px + Math.cos(a) * q * 1.3, py + Math.sin(a) * q); } k.fill(); }
    }
    const d = Math.max(1, f * 0.045); k.fillStyle = 'rgba(255,255,255,.38)'; k.fillRect(X, Y, W, d); k.fillRect(X, Y, d, H); k.fillStyle = KANTE[s.f]; k.globalAlpha = 0.75; k.fillRect(X, Y + H - d, W, d); k.fillRect(X + W - d, Y, d, H); k.globalAlpha = 1;
    if (s.macke) { k.fillStyle = '#9d978b'; k.strokeStyle = 'rgba(30,20,10,.6)'; k.lineWidth = Math.max(1, f * 0.03); const mx = X + W, my = Y + H; k.beginPath(); k.moveTo(mx, my - f * 0.42); k.lineTo(mx - f * 0.14, my - f * 0.3); k.lineTo(mx - f * 0.17, my - f * 0.15); k.lineTo(mx - f * 0.34, my - f * 0.12); k.lineTo(mx - f * 0.4, my); k.lineTo(mx, my); k.closePath(); k.fill(); k.stroke(); k.beginPath(); k.moveTo(mx - f * 0.17, my - f * 0.15); k.lineTo(mx - f * 0.36, my - f * 0.34); k.lineTo(mx - f * 0.38, my - f * 0.52); k.stroke(); }
    k.restore();
  }
  function rohr(k, x, y, f, gebohrt) {
    const cx = x + f / 2, cy = y + f / 2, kr = (r, c) => { k.beginPath(); k.arc(cx, cy, r * f, 0, 7); k.fillStyle = c; k.fill(); };
    if (gebohrt) kr(0.37, 'rgba(20,20,20,.5)'); else { k.fillStyle = 'rgba(40,36,30,.35)'; k.beginPath(); k.arc(cx + f * 0.05, cy + f * 0.07, f * 0.37, 0, 7); k.fill(); }
    kr(0.33, '#e07b22'); kr(0.27, '#a9520f'); kr(0.23, '#2a1a10'); k.strokeStyle = 'rgba(255,220,180,.8)'; k.lineWidth = f * 0.035; k.beginPath(); k.arc(cx, cy, f * 0.3, 3.4, 4.7); k.stroke();
  }
  function katze(k, x, y, w, h, wedel = 0) {
    k.save(); k.translate(x + w / 2, y + h / 2); const f = Math.min(w, h) * (w === h ? 0.5 : 0.62); k.scale(f, f);
    const el = (cx, cy, a, b, c, dr = 0) => { k.beginPath(); k.ellipse(cx, cy, a, b, dr, 0, 7); k.fillStyle = c; k.fill(); };
    el(0.06, 0.1, 0.9, 0.78, 'rgba(30,25,20,.3)'); k.strokeStyle = '#d9792b'; k.lineCap = 'round'; k.lineWidth = 0.24; k.beginPath(); k.moveTo(0.62, 0.3); k.quadraticCurveTo(0.5, 0.92, -0.2 + wedel * 0.15, 0.74); k.stroke(); k.strokeStyle = '#fff1dd'; k.lineWidth = 0.2; k.beginPath(); k.moveTo(-0.12 + wedel * 0.13, 0.76); k.lineTo(-0.2 + wedel * 0.15, 0.74); k.stroke();
    el(0.08, 0, 0.8, 0.66, '#ee9440'); k.strokeStyle = '#c4641c'; k.lineWidth = 0.09; for (const a of [0.2, 0.42, 0.62]) { k.beginPath(); k.arc(0.02, 0.05, 0.72, -1.5 + a, -1.42 + a); k.moveTo(a, -0.52 + a * 0.3); k.lineTo(a - 0.1, -0.12); k.stroke(); }
    k.fillStyle = '#ee9440'; k.beginPath(); k.moveTo(-0.8, -0.16); k.lineTo(-0.78, -0.72); k.lineTo(-0.44, -0.44); k.moveTo(-0.24, -0.46); k.lineTo(0.06, -0.7); k.lineTo(0.06, -0.12); k.fill(); el(-0.38, -0.12, 0.45, 0.38, '#f4a354'); el(-0.38, 0.05, 0.2, 0.14, '#fff1dd');
    k.strokeStyle = '#3a1c0a'; k.lineWidth = 0.06; k.beginPath(); k.arc(-0.56, -0.16, 0.09, 0.2, 2.9); k.stroke(); k.beginPath(); k.arc(-0.2, -0.16, 0.09, 0.2, 2.9); k.stroke(); el(-0.38, -0.01, 0.05, 0.035, '#b8443c'); k.restore();
  }
  /** Zusammenhängende Einbauten als Rechtecke zeichnen: Säule, Wanne oder Theke. */
  function einbauten(k, raum, f, fein) {
    const da = new Set(); raum.forEach((z, r) => [...z].forEach((v, c) => {
      if (v !== 'X' || da.has(r * 99 + c)) return; let w = 1, h = 1; while (z[c + w] === 'X') w++; while (raum[r + h] && [...raum[r + h].slice(c, c + w)].every((q) => q === 'X')) h++;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) da.add((r + y) * 99 + c + x);
      const X = c * f, Y = r * f, W = w * f, H = h * f; if (!fein) { k.fillStyle = '#fff'; k.fillRect(X, Y, W, H); return; }
      k.fillStyle = 'rgba(30,26,20,.35)'; k.beginPath(); k.roundRect(X + f * 0.06, Y + f * 0.1, W, H, f * 0.12); k.fill();
      if (w === 1 || h === 1) { k.fillStyle = '#7e8a97'; k.beginPath(); k.roundRect(X + 1, Y + 1, W - 2, H - 2, f * 0.1); k.fill(); k.fillStyle = '#a7b3bf'; k.beginPath(); k.roundRect(X + f * 0.1, Y + f * 0.08, W - f * 0.2, H - f * 0.24, f * 0.08); k.fill(); k.strokeStyle = 'rgba(255,255,255,.45)'; k.lineWidth = f * 0.04; for (let a = f * 0.3; a < W + H - f * 0.4; a += f * 0.3) { k.beginPath(); k.moveTo(X + Math.min(a, W - f * 0.14), Y + f * 0.12 + Math.max(0, a - W + f * 0.14)); k.lineTo(X + f * 0.14 + Math.max(0, a - H + f * 0.24), Y + Math.min(a, H - f * 0.24)); k.stroke(); } }
      else { k.fillStyle = '#f7fafb'; k.beginPath(); k.roundRect(X + 1, Y + 1, W - 2, H - 2, f * 0.3); k.fill(); const g = k.createLinearGradient(X, Y, X, Y + H); g.addColorStop(0, '#a9c6d4'); g.addColorStop(1, '#dbe9ef'); k.fillStyle = g; k.beginPath(); k.roundRect(X + f * 0.2, Y + f * 0.2, W - f * 0.4, H - f * 0.4, f * 0.34); k.fill(); k.fillStyle = '#6b7f8c'; k.beginPath(); k.arc(X + f * 0.62, Y + H / 2, f * 0.11, 0, 7); k.fill(); k.fillStyle = '#8d9ca7'; k.fillRect(X + f * 0.06, Y + H / 2 - f * 0.06, f * 0.34, f * 0.12); k.strokeStyle = 'rgba(255,255,255,.8)'; k.lineWidth = f * 0.06; k.lineCap = 'round'; k.beginPath(); k.moveTo(X + W - f * 0.5, Y + f * 0.4); k.lineTo(X + W - f * 0.42, Y + H - f * 0.6); k.stroke(); }
    }));
  }
  /** Rohbau: Wände, Kleber mit Zahnspachtel-Rillen, Rohre. Wird je Raum und Größe nur einmal gezeichnet. */
  const lager = new Map();
  function rohbau(raum, f, dpr) {
    const key = raum.join('/') + f + '|' + dpr; if (lager.has(key)) return lager.get(key); if (lager.size > 30) lager.clear();
    const w = raum[0].length, h = raum.length, m = f * 0.22, e = document.createElement('canvas'); e.width = (w * f + 2 * m) * dpr; e.height = (h * f + 2 * m) * dpr; const k = e.getContext('2d'); k.scale(dpr, dpr); k.translate(m, m);
    const jedes = (fn) => raum.forEach((z, r) => [...z].forEach((v, c) => v !== '#' && fn(v, r, c)));
    k.fillStyle = '#12358f'; jedes((v, r, c) => k.fillRect(c * f - m, r * f - m, f + 2 * m, f + 2 * m)); k.fillStyle = '#f4fbfa'; jedes((v, r, c) => k.fillRect(c * f - m * 0.45, r * f - m * 0.45, f + m * 0.9, f + m * 0.9)); k.fillStyle = '#a49c8d'; jedes((v, r, c) => k.fillRect(c * f, r * f, f + 0.5, f + 0.5));
    k.save(); k.beginPath(); jedes((v, r, c) => k.rect(c * f, r * f, f, f)); k.clip(); k.lineWidth = f * 0.045; const st = f * 0.13;
    for (let b = 0; b < Math.ceil(w / 2); b++) for (let y = -f; y < h * f + f; y += st) { k.strokeStyle = Math.round(y / st) % 2 ? 'rgba(80,72,60,.34)' : 'rgba(228,220,204,.5)'; k.beginPath(); const s = b % 2 ? 1 : -1; k.arc((b * 2 + 1) * f, y + s * f * 1.6, f * 1.9, s > 0 ? -2.2 : 0.95, s > 0 ? -0.94 : 2.2); k.stroke(); }
    k.restore(); k.strokeStyle = 'rgba(18,53,143,.22)'; k.lineWidth = 1; k.beginPath(); raum.forEach((z, r) => [...z].forEach((v, c) => { if (v === '#') return; if (c + 1 < z.length && z[c + 1] !== '#') { k.moveTo((c + 1) * f, r * f); k.lineTo((c + 1) * f, r * f + f); } if (raum[r + 1] && raum[r + 1][c] !== '#') { k.moveTo(c * f, (r + 1) * f); k.lineTo(c * f + f, (r + 1) * f); } })); k.stroke();
    jedes((v, r, c) => v === 'o' && rohr(k, c * f, r * f, f)); einbauten(k, raum, f, true); lager.set(key, e); return e;
  }
  /** Ganzer Boden. o: { f, dpr, geist:{stein,r,c,ok}, hebe:Index (Hammer), fall:{i,t}, wedel, verfugt, waehlbar } */
  function boden(cv, S, L, o) {
    const raum = S.raum, w = raum[0].length, h = raum.length, f = o.f, d = o.dpr, m = f * 0.22, B = Math.round((w * f + 2 * m) * d), H = Math.round((h * f + 2 * m) * d); if (cv.width !== B || cv.height !== H) { cv.width = B; cv.height = H; cv.style.width = w * f + 2 * m + 'px'; cv.style.height = h * f + 2 * m + 'px'; }
    const k = cv.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, B, H); k.drawImage(rohbau(raum, f, d), 0, 0); k.setTransform(d, 0, 0, d, m * d, m * d);
    L.boden.steine.forEach((s, i) => { if (o.fall && o.fall.i === i) return; k.fillStyle = o.verfugt ? '#f1efe6' : '#cfc8ba'; k.fillRect(s.c * f, s.r * f, s.w * f, s.h * f); fliese(k, s, s.c * f, s.r * f, f, true, i + 1); loecher(k, raum, s, f); if (o.waehlbar) { k.strokeStyle = '#ffd21f'; k.lineWidth = 3; k.setLineDash([6, 4]); k.strokeRect(s.c * f + 3, s.r * f + 3, s.w * f - 6, s.h * f - 6); k.setLineDash([]); } });
    if (!S.wuensche.includes('kreuz') || o.kreuzgut) for (const [r, c] of R.kreuzfugen(R.gitter(raum, L.boden))) { k.fillStyle = o.kreuzgut ? '#ffd21f' : '#ff2d2d'; k.strokeStyle = o.kreuzgut ? '#12358f' : '#fff'; k.lineWidth = 1.5; const a = f * 0.075, b = f * 0.22; k.beginPath(); for (const [x, y] of [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]]) k.lineTo(c * f + x, r * f + y); k.closePath(); k.fill(); k.stroke(); }
    const q = L.boden.katze; if (q) katze(k, q.c * f, q.r * f, q.w * f, q.h * f, o.wedel || 0);
    if (o.fall && L.boden.steine[o.fall.i]) { const s = L.boden.steine[o.fall.i], t = 1 - o.fall.t, g = 1 + t * 0.22, x = (s.c + s.w / 2) * f, y = (s.r + s.h / 2) * f; k.save(); k.translate(x, y - t * 14); k.scale(g, g); k.shadowColor = 'rgba(0,0,0,.45)'; k.shadowBlur = 16 * t * d; k.shadowOffsetY = 10 * t * d; k.fillStyle = '#cfc8ba'; k.fillRect(-s.w * f / 2, -s.h * f / 2, s.w * f, s.h * f); k.shadowColor = 'transparent'; fliese(k, s, -s.w * f / 2, -s.h * f / 2, f, true, o.fall.i + 1); k.restore(); if (o.fall.t > 0.9) loecher(k, raum, s, f); }
    if (o.geist) { const { stein: s, r, c, ok } = o.geist, x = c * f, y = r * f; k.save(); k.shadowColor = 'rgba(0,0,0,.5)'; k.shadowBlur = 12 * d; k.shadowOffsetY = 5 * d; k.fillStyle = TON[s.f]; k.fillRect(x + 3, y + 3, s.w * f - 6, s.h * f - 6); k.restore(); k.globalAlpha = ok ? 0.95 : 0.6; fliese(k, s, x, y, f, true, 77); k.globalAlpha = 1; if (ok) loecher(k, raum, { ...s, r, c }, f); k.strokeStyle = '#fff'; k.lineWidth = 5; k.strokeRect(x, y, s.w * f, s.h * f); k.strokeStyle = ok ? '#12b76a' : '#ff2d2d'; k.lineWidth = 3; if (!ok) k.setLineDash([7, 5]); k.strokeRect(x, y, s.w * f, s.h * f); k.setLineDash([]); }
  }
  function loecher(k, raum, s, f) { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (R.zeichen(raum, s.r + y, s.c + x) === 'o') rohr(k, (s.c + x) * f, (s.r + y) * f, f, true); }
  /** Kleine Übersicht eines Bodens, passend in b × h Pixel. */
  function mini(cv, S, L, b, h) {
    const raum = S.raum, w = raum[0].length, z = raum.length, f = Math.min(b / w, h / z), d = Math.min(3, devicePixelRatio || 1); cv.width = w * f * d; cv.height = z * f * d; cv.style.width = w * f + 'px'; cv.style.height = z * f + 'px'; const k = cv.getContext('2d'); k.scale(d, d);
    raum.forEach((q, r) => [...q].forEach((v, c) => { if (v === '#') return; k.fillStyle = v === 'X' ? '#fff' : '#a49c8d'; k.fillRect(c * f, r * f, f + 0.4, f + 0.4); if (v === 'o') { k.fillStyle = '#a9520f'; k.beginPath(); k.arc((c + 0.5) * f, (r + 0.5) * f, f * 0.3, 0, 7); k.fill(); } }));
    if (L) { L.boden.steine.forEach((s) => fliese(k, s, s.c * f, s.r * f, f, false)); const q = L.boden.katze; if (q) { k.fillStyle = '#ee9440'; k.beginPath(); k.ellipse((q.c + q.w / 2) * f, (q.r + q.h / 2) * f, q.w * f / 2, q.h * f / 2, 0, 0, 7); k.fill(); } }
  }
  /** Einzelne Fliese für Palette und Eimer. */
  function einzeln(cv, s, f) { const d = Math.min(3, devicePixelRatio || 1); cv.width = s.w * f * d; cv.height = s.h * f * d; cv.style.width = s.w * f + 'px'; cv.style.height = s.h * f + 'px'; const k = cv.getContext('2d'); k.scale(d, d); fliese(k, s, 0, 0, f, true, s.w * 7 + s.h); }

  /* ---------- Schrift aus Mosaiksteinchen ---------- */
  const PIXEL = { V: '10001 10001 10001 01010 00100', E: '1111 1000 1110 1000 1111', R: '1110 1001 1110 1010 1001', F: '1111 1000 1110 1000 1000', L: '1000 1000 1000 1000 1111', I: '1 1 1 1 1', S: '1111 1000 1111 0001 1111', T: '11111 00100 00100 00100 00100' };
  function titel() {
    let x = 0, s = ''; const f = 10; [...'VERFLIEST'].forEach((b, n) => { const z = PIXEL[b].split(' '); z.forEach((q, r) => [...q].forEach((v, c) => { if (v !== '1') return; const lose = n === 8 && r === 4, h = hash(n, r, c), farbe = lose ? '#ffd21f' : h < 0.16 ? '#2f57bd' : h > 0.84 ? '#0d2870' : '#12358f'; s += `<rect x="${x + c * f + 0.7}" y="${r * f + 0.7}" width="8.6" height="8.6" rx=".9" fill="${farbe}" ${lose ? `transform="rotate(24 ${x + c * f + 5} ${r * f + 5}) translate(3 5)"` : ''}/>`; })); x += (z[0].length + 1) * f; });
    return `<svg class="titel" viewBox="0 0 ${x - f} 57" role="img" aria-label="Verfliest">${s}</svg>`;
  }
  /* ---------- Zeichen ---------- */
  const Z = {
    pfeil: '<path d="M14.500 5L7.500 12l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    drehen: '<path d="M19 12a7 7 0 1 1-2.300-5.200" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><path d="M20.500 2.500v7h-7z" fill="currentColor"/>',
    schneiden: '<circle cx="12" cy="14" r="6.500" fill="none" stroke="currentColor" stroke-width="2.600"/><circle cx="12" cy="14" r="1.800" fill="currentColor"/><path d="M12 7.500V2M3 22h18" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
    eimer: '<path d="M4.500 9h15l-2 12h-11z" fill="currentColor"/><path d="M5 9a7 6 0 0 1 14 0" fill="none" stroke="currentColor" stroke-width="2.200"/>',
    container: '<path d="M2 9h20l-3 11H5z" fill="currentColor"/><path d="M6 6l5-3 2 4M14 6l4-2 1 3" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>',
    bohrer: '<circle cx="12" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="3.400" stroke-dasharray="2.700 1.100"/><path d="M12 9v12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    nass: '<path d="M12 2c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z" fill="currentColor"/><path d="M3 22h18" stroke="currentColor" stroke-width="2.400" stroke-dasharray="3 2"/>',
    hammer: '<path d="M4 4h12v6H4z" fill="currentColor"/><path d="M16 5l4-1v6l-4-1z" fill="currentColor"/><path d="M10 10v11" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    katze: '<path d="M4 3l5 3.500h6L20 3v10a8 7.500 0 0 1-16 0z" fill="currentColor"/><path d="M8.500 12v1.500M15.500 12v1.500" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>',
    stern: '<path d="M12 2l3 6.700 7.200.8-5.400 4.900 1.500 7.100L12 17.900 5.700 21.500l1.500-7.100L1.800 9.500 9 8.700z" fill="currentColor"/>',
    haken: '<path d="M4 13l5.500 5.500L20 6.500" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>',
    an: '<path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="M16 9q2 3 0 6M19 6q4 6 0 12" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
    aus: '<path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  };
  /* Wunschzeichen: kleine Pläne auf einem 5×5-Raster. r b g w = Farben, k = grau, . = leer */
  const PLAN = { rand: 'rrrrr/r...r/r...r/r...r/rrrrr', gross: '...../.kkk./.kkk./.kkk./.....', klein: 'k.k.k/...../k.k.k/...../k.k.k', flaeche: '.gg../ggg../gggg./.ggg./..g..', allein: 'r.b.g/...../w.r.b/...../g.w.r', spiegel: 'r...r/b.k.b/b.k.b/..k../g...g', ecken: 'b...b/...../...../...../b...b', reihe: '...../rbg../...../..bwr/.....', laengs: '.k.k./.k.k./.k.k./.k.k./.k.k.', ganz: 'kkkkk/k...k/k...k/k...k/kkkkk', quadrat: 'kk.../kk.../..kkk/..kkk/..kkk', wenig: 'rr.bb/rr.bb/...../gg.ww/gg.ww', laeufer: '..g../..g../.gg../.g.../.g...', wanne: '...../.www./.wkw./.www./.....', kreuz: 'kk.kk/kk.kk/...../kk.kk/kk.kk' };
  const wunsch = (id) => { const F = { r: TON[0], b: TON[1], g: TON[2], w: '#fff', k: '#5c6f94' }; return `<svg viewBox="0 0 25 25" aria-hidden="true"><rect width="25" height="25" rx="3" fill="#cfe3e6"/>${PLAN[id].split('/').map((z, r) => [...z].map((v, c) => (v === '.' ? '' : `<rect x="${c * 4.6 + 1.2}" y="${r * 4.6 + 1.2}" width="4.300" height="4.300" fill="${F[v]}"/>`)).join('')).join('')}</svg>`; };
  const zeichen = (n, k = '') => `<svg viewBox="0 0 24 24" class="${k}" aria-hidden="true">${Z[n]}</svg>`;
  window.Bild = { TON, fliese, boden, mini, einzeln, titel, zeichen, wunsch, katze };
})();
