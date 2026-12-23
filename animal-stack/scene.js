/* Kulisse: Himmel, der mit der Höhe dunkler wird, Meer und die sechs Unterlagen.
   Alles in Metern, y nach unten, das Deck liegt bei y = 0. */
(function () {
  'use strict';
  const { WATER, MAPS } = window.Stack;
  const T = Math.PI * 2, INK = '#1c2747';

  // Jede Unterlage hat ihr eigenes Wetter: Himmel unten, Mitte, oben, dann Meer von hinten nach vorn, Land
  const THEME = {
    arche: { sky: [0xe9f6df, 0xc3eadf, 0x93d6e2], sea: ['#4fb3bd', '#2f97aa', '#1f7f95', '#186a80'], foam: '#8fd8d6', land: ['#7cc3a4', '#5fae93'], sun: '#ffe27a', cloud: '255,255,255' },
    floesse: { sky: [0xffe9c4, 0xffd9b0, 0xa8dde0], sea: ['#6fd3c8', '#35bdb8', '#1fa3a6', '#15878f'], foam: '#b5f0e3', land: ['#8fce7a', '#6db863'], sun: '#ffb35c', cloud: '255,250,240', palm: true },
    nuss: { sky: [0xffd1a6, 0xffa98f, 0xd98bb0], sea: ['#c77a9e', '#96588f', '#74427e', '#58306a'], foam: '#f0b3c2', land: ['#a9638f', '#8a4d80'], sun: '#fff0b8', cloud: '255,232,220' },
    scholle: { sky: [0xf4fbff, 0xdff1fb, 0xb4dcf3], sea: ['#7fb9dc', '#4f94c4', '#3477ab', '#265f90'], foam: '#d5efff', land: ['#ffffff', '#dcecf7'], sun: '#fff4c9', cloud: '255,255,255', ice: true },
    kutter: { sky: [0xd5dbd6, 0xaebfc4, 0x7f9aa8], sea: ['#5f8791', '#406b78', '#2d5663', '#21434f'], foam: '#a9c5c8', land: ['#6e8a86', '#5a7672'], sun: '#e9e3c4', cloud: '92,112,126', rain: true },
    wippe: { sky: [0xfff6c9, 0xdff0b8, 0xa3dcc0], sea: ['#58c0a8', '#33a593', '#1f8a7e', '#16706a'], foam: '#a5e6cf', land: ['#8cc56e', '#6fae58'], sun: '#ffd84d', cloud: '255,255,255', light: true },
  };
  const HIGH = [[10, 0x5fb2e3], [15, 0x4583d2], [20, 0x4757ad], [27, 0x33307c], [36, 0x17143f]];
  function sky(alt, id) {
    const h = THEME[id || 'arche'].sky, S = [[-3, h[0]], [1, h[1]], [5, h[2]], ...HIGH];
    let i = 0; while (i < S.length - 2 && alt > S[i + 1][0]) i++;
    const [a, ca] = S[i], [b, cb] = S[i + 1], t = Math.max(0, Math.min(1, (alt - a) / (b - a)));
    const m = s => Math.round(((ca >> s) & 255) + (((cb >> s) & 255) - ((ca >> s) & 255)) * t);
    return `rgb(${m(16)},${m(8)},${m(0)})`;
  }

  // feste, zufällig wirkende Verteilung
  const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const STARS = Array.from({ length: 150 }, (_, i) => ({ x: rnd(i, 1), alt: 15 + rnd(i, 2) * 45, r: 0.02 + rnd(i, 3) * 0.035, p: rnd(i, 4) * T }));
  const CLOUDS = [[-3.3, 3.4, 0.8], [3.1, 5.2, 1], [-2.6, 8.2, 1.15], [3.6, 10.4, 0.85], [-3.8, 12.8, 0.9], [2.4, 15.2, 1.1]];

  const poly = (g, col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); };
  const dot = (g, col, x, y, r) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, T); g.fill(); };
  const rect = (g, col, x, y, w, h, r) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r || 0); g.fill(); };
  const line = (g, col, w, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };

  function cloud(g, x, y, s, col, a) {
    g.fillStyle = `rgba(${col},${a})`;
    g.beginPath();
    g.roundRect(x - 1.1 * s, y - 0.3 * s, 2.2 * s, 0.6 * s, 0.3 * s);
    g.moveTo(x, y); g.arc(x - 0.35 * s, y - 0.32 * s, 0.42 * s, 0, T); g.moveTo(x, y); g.arc(x + 0.3 * s, y - 0.25 * s, 0.33 * s, 0, T);
    g.fill('nonzero');
  }
  function balloon(g, x, y) {
    const cols = ['#f23d3d', '#fffaf0', '#f23d3d', '#fffaf0', '#f23d3d'];
    g.save(); g.translate(x, y);
    line(g, INK, 0.025, -0.3, 0.45, -0.13, 0.95); line(g, INK, 0.025, 0.3, 0.45, 0.13, 0.95);
    g.beginPath(); g.moveTo(-0.2, 0.66); g.bezierCurveTo(-0.9, 0.1, -0.8, -0.8, 0, -0.8); g.bezierCurveTo(0.8, -0.8, 0.9, 0.1, 0.2, 0.66); g.closePath();
    g.save(); g.clip(); cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(-0.8 + i * 0.32, -1, 0.33, 2); }); g.restore();
    rect(g, '#b9652b', -0.17, 0.92, 0.34, 0.24, 0.05);
    g.restore();
  }
  function gulls(g, x, y, t) {
    g.strokeStyle = '#fffaf0'; g.lineWidth = 0.05; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const f = Math.sin(t * 5 + i * 1.7) * 0.08, a = x + i * 0.55, b = y + (i % 2) * 0.28;
      g.beginPath(); g.moveTo(a - 0.2, b - f); g.quadraticCurveTo(a - 0.08, b - 0.12, a, b); g.quadraticCurveTo(a + 0.08, b - 0.12, a + 0.2, b - f); g.stroke();
    }
  }
  function palm(g, x, y) {
    g.strokeStyle = '#9a6a3a'; g.lineWidth = 0.12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 0.05, y - 0.7, x + 0.3, y - 1.15); g.stroke();
    g.strokeStyle = '#4c9a4a'; g.lineWidth = 0.13;
    for (const [a, b] of [[-0.6, 0.15], [-0.45, -0.3], [0.1, -0.42], [0.55, -0.15], [0.6, 0.25]]) { g.beginPath(); g.moveTo(x + 0.3, y - 1.15); g.quadraticCurveTo(x + 0.3 + a * 0.6, y - 1.35 + b * 0.4, x + 0.3 + a, y - 1.1 + b); g.stroke(); }
  }

  // v: { W, H, s (Pixel je Meter), y0 (Bildzeile des Decks), t (Sekunden), map, swell (0 bis 1) }
  function back(g, v) {
    const th = THEME[v.map];
    const grd = g.createLinearGradient(0, 0, 0, v.H);
    for (let i = 0; i <= 6; i++) grd.addColorStop(i / 6, sky((v.y0 - v.H * i / 6) / v.s, v.map));
    g.fillStyle = grd; g.fillRect(0, 0, v.W, v.H);

    const top = v.y0 / v.s, half = v.W / v.s / 2;
    for (const s of STARS) {
      if (s.alt > top || s.alt < top - v.H / v.s) continue;
      dot(g, `rgba(255,248,220,${Math.min(1, (s.alt - 14) / 10) * (0.65 + 0.35 * Math.sin(v.t * 1.6 + s.p))})`, s.x * v.W, v.y0 - s.alt * v.s, s.r * v.s);
    }
    g.save(); g.translate(v.W / 2, v.y0); g.scale(v.s, v.s);
    if (top > 20) { dot(g, '#ffeaa8', -2.3, -24, 1.05); for (const [x, y, r] of [[-2.6, -24.3, 0.22], [-2, -23.8, 0.3], [-2.5, -23.5, 0.14]]) dot(g, '#f0cf7c', x, y, r); }
    dot(g, th.sun, 2.6, -0.4, 0.95);
    const k = half / 4.1;                 // auf breiten Bildschirmen weiter auseinander
    for (const [x, a, s] of CLOUDS) cloud(g, x * k + Math.sin(v.t * 0.05 + a) * 0.5, -a, s, th.cloud, 0.82 - Math.min(0.5, a * 0.03));
    if (!th.rain) balloon(g, 2.9 * k, -8.1 + Math.sin(v.t * 0.5) * 0.15);
    gulls(g, -3.2 * k + Math.sin(v.t * 0.12) * 0.8, -1.9, v.t);
    if (th.rain) { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 0.025; g.beginPath(); for (let i = 0; i < 46; i++) { const x = (rnd(i, 7) * 2 - 1) * half * 1.1, y = -top + ((rnd(i, 8) + v.t * (0.9 + rnd(i, 9) * 0.4)) % 1) * (v.H / v.s); g.moveTo(x, y); g.lineTo(x - 0.09, y + 0.42); } g.stroke(); }
    const hill = (c, x, y, rx, ry) => { g.fillStyle = th.land[c]; g.beginPath(); g.ellipse(x * k, y, rx, ry, 0, 0, T); g.fill(); };
    if (th.ice) {
      poly(g, th.land[1], [[-4.6 * k, WATER], [-3.9 * k, 0.1], [-3.3 * k, 0.5], [-2.8 * k, 0.2], [-2 * k, WATER]]); poly(g, th.land[0], [[-4.6 * k, WATER], [-3.9 * k, 0.1], [-3.5 * k, WATER]]);
      poly(g, th.land[1], [[3.1 * k, WATER], [3.6 * k, 0.9], [4 * k, 0.6], [4.8 * k, WATER]]); poly(g, th.land[0], [[3.1 * k, WATER], [3.6 * k, 0.9], [3.7 * k, WATER]]);
    } else {
      if (th.palm) { palm(g, -3.5 * k, 0.65); palm(g, 3.6 * k, 1.35); }
      hill(0, -3.4, WATER - 0.1, 2.2, 1.25); hill(1, -1.6, WATER, 1.5, 0.7); hill(0, 3.9, WATER, 1.7, 0.6);
      if (th.light) { const x = 3.5 * k; poly(g, '#fffaf0', [[x - 0.2, -0.2], [x + 0.2, -0.2], [x + 0.3, 1.3], [x - 0.3, 1.3]]); poly(g, '#e4483d', [[x - 0.23, 0.2], [x + 0.23, 0.2], [x + 0.26, 0.6], [x - 0.26, 0.6]]); rect(g, INK, x - 0.17, -0.5, 0.34, 0.3, 0.04); dot(g, '#ffd34d', x, -0.35, 0.09); poly(g, '#e4483d', [[x - 0.24, -0.5], [x, -0.75], [x + 0.24, -0.5]]); }
    }
    g.restore();
  }

  function wave(g, v, y, amp, len, speed, col, light) {
    const w = v.swell || 0; y -= w * 0.28; amp *= 1 + w * 2.6;
    const half = v.W / v.s / 2 + len, off = ((v.t * speed * (1 + w * 0.2)) % len + len) % len;
    const p = () => { g.beginPath(); let x = -Math.ceil(half / len) * len - len + off; g.moveTo(x, y); while (x < half) { g.quadraticCurveTo(x + len / 2, y + amp * 2, x + len, y); x += len; } };
    p(); g.lineTo(half + len, 40); g.lineTo(-half - len, 40); g.closePath(); g.fillStyle = col; g.fill();
    p(); g.strokeStyle = light; g.lineWidth = 0.05; g.lineJoin = 'round'; g.globalAlpha = 0.75; g.stroke(); g.globalAlpha = 1;
  }
  const seaBack = (g, v) => { const t = THEME[v.map]; wave(g, v, WATER - 0.22, 0.09, 1.3, 0.16, t.sea[0], t.foam); };
  const seaMid = (g, v) => { const t = THEME[v.map]; wave(g, v, WATER + 0.08, 0.1, 1.05, -0.24, t.sea[1], t.foam); };
  const seaFront = (g, v) => { const t = THEME[v.map]; wave(g, v, WATER + 0.55, 0.12, 1.45, 0.3, t.sea[2], t.sea[0]); wave(g, v, WATER + 1.25, 0.12, 1.7, -0.2, t.sea[3], t.sea[1]); };

  // ---- Unterlagen -------------------------------------------------------
  function planks(g, D, h, a, b) {       // Deck aus Holz, von schräg oben gesehen
    poly(g, a, [[-D + 0.08, -0.09], [D - 0.08, -0.09], [D, 0.01], [-D, 0.01]]);
    g.fillStyle = b; g.beginPath(); g.roundRect(-D, 0, D * 2, h, [0.02, 0.02, 0.12, 0.12]); g.fill();
    for (let x = 0.38; x < D - 0.1; x += 0.76) for (const s of [-1, 1]) line(g, 'rgba(90,40,0,.25)', 0.025, x * s, 0.02, x * s, h - 0.01);
  }
  function hull(g, D, col, stripe, name) {
    const h = () => { g.beginPath(); g.moveTo(-D - 0.02, 0.2); g.lineTo(D + 0.02, 0.2); g.bezierCurveTo(D - 0.1, 1.2, D - 0.35, 1.9, D - 0.75, 2.6); g.lineTo(-D + 0.75, 2.6); g.bezierCurveTo(-D + 0.35, 1.9, -D + 0.1, 1.2, -D - 0.02, 0.2); g.closePath(); };
    h(); g.fillStyle = col; g.fill();
    g.save(); h(); g.clip();
    g.fillStyle = stripe; g.fillRect(-4, 1.28, 8, 0.2);
    for (const y of [0.62, 0.95, 1.66, 2]) line(g, 'rgba(20,10,20,.13)', 0.035, -3, y, 3, y);
    g.restore();
    g.fillStyle = '#fffaf0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.save(); g.scale(0.01, 0.01); g.font = '46px "Lilita One", sans-serif'; g.fillText(name, 0, 83); g.restore();
  }
  const BASE = {
    arche(g) { hull(g, 2.35, '#d93a30', '#fffaf0', 'ARCHE'); for (const x of [-1.5, 1.5]) { dot(g, '#ffc93d', x, 0.8, 0.27); dot(g, INK, x, 0.8, 0.18); } planks(g, 2.35, 0.26, '#f0cd97', '#c98d4e'); },
    kutter(g) {
      hull(g, 2.3, '#2f6f9f', '#ffc93d', 'HILDE');
      for (const x of [-1.75, -1.2, 1.2, 1.75]) { line(g, '#e9dcc0', 0.04, x, 0.2, x, 0.6); dot(g, '#22262f', x, 0.82, 0.25); dot(g, '#2f6f9f', x, 0.82, 0.11); }
      planks(g, 2.3, 0.26, '#e6d6b4', '#a98a5c');
    },
    floesse(g) {
      for (const s of [-1, 1]) {
        g.save(); g.translate(s * 1.725, 0);
        for (const x of [-0.62, 0.62]) { rect(g, '#e4483d', x - 0.3, 0.5, 0.6, 1.9, 0.12); rect(g, '#fffaf0', x - 0.3, 0.86, 0.6, 0.18); }
        for (let i = 0; i < 5; i++) { dot(g, '#a9713c', -0.8 + i * 0.4, 0.36, 0.215); dot(g, '#e2b878', -0.8 + i * 0.4, 0.36, 0.15); dot(g, '#b98248', -0.8 + i * 0.4, 0.36, 0.07); }
        planks(g, 1.03, 0.2, '#f3d29b', '#bf8344');
        g.restore();
      }
    },
    nuss(g) {
      const o = () => { g.beginPath(); g.moveTo(-1.95, -0.64); g.bezierCurveTo(-2.05, 0.9, -1.3, 2.3, 0, 2.5); g.bezierCurveTo(1.3, 2.3, 2.05, 0.9, 1.95, -0.64); g.lineTo(1.78, -0.7); g.lineTo(0.75, 0); g.lineTo(-0.75, 0); g.lineTo(-1.78, -0.7); g.closePath(); };
      poly(g, '#7a4a24', [[-1.8, -0.76], [1.8, -0.76], [1.78, -0.68], [0.75, 0.02], [-0.75, 0.02], [-1.78, -0.68]]);
      g.globalAlpha = 0.35; poly(g, '#f3d9ae', [[-1.6, -0.72], [1.6, -0.72], [0.7, 0], [-0.7, 0]]); g.globalAlpha = 1;
      o(); g.fillStyle = '#b57a3e'; g.fill();
      g.save(); o(); g.clip(); g.strokeStyle = '#8f5a28'; g.lineWidth = 0.07; g.lineCap = 'round';
      for (const [x, k] of [[-1.35, -0.5], [-0.75, -0.3], [0, 0.12], [0.75, 0.3], [1.35, 0.5]]) { g.beginPath(); g.moveTo(x, 0.35 - Math.abs(x) * 0.4); g.bezierCurveTo(x + 0.2, 0.7, x - 0.25, 1.1, x - k * 0.6, 1.9); g.stroke(); }
      g.restore();
      line(g, '#e9bd80', 0.11, -1.9, -0.64, -1.77, -0.69, -0.75, 0.05, 0.75, 0.05, 1.77, -0.69, 1.9, -0.64);
    },
    scholle(g) {
      poly(g, '#8cc6e8', [[-2.6, 0.1], [2.6, 0.1], [2.15, 1.5], [1.7, 2.6], [-1.6, 2.6], [-2.2, 1.4]]);
      poly(g, '#b8dff4', [[-2.6, 0.1], [-1.1, 0.2], [-0.9, 2.6], [-1.6, 2.6], [-2.2, 1.4]]); poly(g, '#a2d3ee', [[0.7, 0.2], [2.6, 0.1], [2.15, 1.5], [0.9, 2.6]]);
      line(g, 'rgba(255,255,255,.6)', 0.05, -1.7, 0.5, -1.4, 1.1); line(g, 'rgba(255,255,255,.6)', 0.05, 1.5, 0.6, 1.2, 1.2); line(g, 'rgba(255,255,255,.6)', 0.05, 0, 0.6, 0.25, 1);
      poly(g, '#ffffff', [[-2.55, -0.26], [0, -0.1], [2.55, -0.26], [2.65, -0.16], [2.6, 0.2], [1.6, 0.34], [0.6, 0.24], [-0.6, 0.4], [-1.7, 0.26], [-2.6, 0.2], [-2.65, -0.16]]);
      poly(g, '#e3f3fc', [[-2.65, -0.16], [0, 0], [2.65, -0.16], [2.6, 0.2], [1.6, 0.34], [0.6, 0.24], [-0.6, 0.4], [-1.7, 0.26], [-2.6, 0.2]]);
    },
    wippe(g, tilt) {
      g.fillStyle = '#1f9d6b'; g.beginPath(); g.moveTo(-1.65, 1.05); g.lineTo(1.65, 1.05); g.quadraticCurveTo(1.5, 2, 1.1, 2.6); g.lineTo(-1.1, 2.6); g.quadraticCurveTo(-1.5, 2, -1.65, 1.05); g.fill();
      rect(g, '#fffaf0', -1.55, 1.36, 3.1, 0.16);
      rect(g, '#c98d4e', -1.68, 0.98, 3.36, 0.2, 0.06);
      poly(g, '#e4483d', [[0, 0.16], [0.56, 1.02], [-0.56, 1.02]]); poly(g, '#fffaf0', [[-0.33, 0.68], [0.33, 0.68], [0.44, 0.84], [-0.44, 0.84]]);
      g.save(); g.translate(0, 0.24); g.rotate(tilt || 0); g.translate(0, -0.24);
      poly(g, '#ffe39a', [[-2.42, -0.09], [2.42, -0.09], [2.5, 0.01], [-2.5, 0.01]]);
      rect(g, '#ffc42e', -2.5, 0, 5, 0.24, 0.05); g.save(); g.beginPath(); g.roundRect(-2.5, 0, 5, 0.24, 0.05); g.clip();
      for (let i = -3; i <= 3; i++) if (i) poly(g, INK, [[i * 0.74 - 0.1, 0], [i * 0.74 + 0.1, 0], [i * 0.74 - 0.02, 0.24], [i * 0.74 - 0.22, 0.24]]);
      g.restore(); g.restore();
      dot(g, INK, 0, 0.24, 0.1);
    },
  };
  function base(g, id, tilt) {
    g.save(); if (MAPS[id].waves) g.rotate(tilt || 0);
    BASE[id](g, tilt); g.restore();
  }

  window.Scene = { back, base, seaBack, seaMid, seaFront, sky };
})();
