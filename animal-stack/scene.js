/* Kulisse: Himmel, der mit der Höhe dunkler wird, Meer und Arche.
   Alles in Metern, y nach unten, das Deck liegt bei y = 0. */
(function () {
  'use strict';
  const { DECK, WATER } = window.Stack;
  const T = Math.PI * 2;

  const SKY = [[-3, 0xe9f6df], [1, 0xc3eadf], [5, 0x93d6e2], [10, 0x5fb2e3], [15, 0x4583d2], [20, 0x4757ad], [27, 0x33307c], [36, 0x17143f]];
  function sky(alt) {
    let i = 0; while (i < SKY.length - 2 && alt > SKY[i + 1][0]) i++;
    const [a, ca] = SKY[i], [b, cb] = SKY[i + 1], t = Math.max(0, Math.min(1, (alt - a) / (b - a)));
    const m = s => Math.round(((ca >> s) & 255) + (((cb >> s) & 255) - ((ca >> s) & 255)) * t);
    return `rgb(${m(16)},${m(8)},${m(0)})`;
  }

  // feste, zufällig wirkende Verteilung
  const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const STARS = Array.from({ length: 150 }, (_, i) => ({ x: rnd(i, 1), alt: 15 + rnd(i, 2) * 45, r: 0.02 + rnd(i, 3) * 0.035, p: rnd(i, 4) * T }));
  const CLOUDS = [[-3.3, 3.4, 0.8], [3.1, 5.2, 1], [-2.6, 8.2, 1.15], [3.6, 10.4, 0.85], [-3.8, 12.8, 0.9], [2.4, 15.2, 1.1]];

  function cloud(g, x, y, s, a) {
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.beginPath();
    g.roundRect(x - 1.1 * s, y - 0.3 * s, 2.2 * s, 0.6 * s, 0.3 * s);
    g.moveTo(x, y); g.arc(x - 0.35 * s, y - 0.32 * s, 0.42 * s, 0, T); g.moveTo(x, y); g.arc(x + 0.3 * s, y - 0.25 * s, 0.33 * s, 0, T);
    g.fill('nonzero');
  }
  function balloon(g, x, y) {
    const cols = ['#f23d3d', '#fffaf0', '#f23d3d', '#fffaf0', '#f23d3d'];
    g.save(); g.translate(x, y);
    g.strokeStyle = '#1c2747'; g.lineWidth = 0.025; g.beginPath(); g.moveTo(-0.3, 0.45); g.lineTo(-0.13, 0.95); g.moveTo(0.3, 0.45); g.lineTo(0.13, 0.95); g.stroke();
    g.beginPath(); g.moveTo(-0.2, 0.66); g.bezierCurveTo(-0.9, 0.1, -0.8, -0.8, 0, -0.8); g.bezierCurveTo(0.8, -0.8, 0.9, 0.1, 0.2, 0.66); g.closePath();
    g.save(); g.clip(); cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(-0.8 + i * 0.32, -1, 0.33, 2); }); g.restore();
    g.fillStyle = '#b9652b'; g.beginPath(); g.roundRect(-0.17, 0.92, 0.34, 0.24, 0.05); g.fill();
    g.restore();
  }
  function gulls(g, x, y, t) {
    g.strokeStyle = '#fffaf0'; g.lineWidth = 0.05; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const f = Math.sin(t * 5 + i * 1.7) * 0.08, a = x + i * 0.55, b = y + (i % 2) * 0.28;
      g.beginPath(); g.moveTo(a - 0.2, b - f); g.quadraticCurveTo(a - 0.08, b - 0.12, a, b); g.quadraticCurveTo(a + 0.08, b - 0.12, a + 0.2, b - f); g.stroke();
    }
  }

  // v: { W, H, s (Pixel je Meter), y0 (Bildzeile des Decks), t (Sekunden) }
  function back(g, v) {
    const grd = g.createLinearGradient(0, 0, 0, v.H);
    for (let i = 0; i <= 6; i++) grd.addColorStop(i / 6, sky((v.y0 - v.H * i / 6) / v.s));
    g.fillStyle = grd; g.fillRect(0, 0, v.W, v.H);

    const top = v.y0 / v.s, half = v.W / v.s / 2;
    // Sterne und Mond
    for (const s of STARS) {
      if (s.alt > top || s.alt < top - v.H / v.s) continue;
      g.fillStyle = `rgba(255,248,220,${Math.min(1, (s.alt - 14) / 10) * (0.65 + 0.35 * Math.sin(v.t * 1.6 + s.p))})`;
      g.beginPath(); g.arc(s.x * v.W, v.y0 - s.alt * v.s, s.r * v.s, 0, T); g.fill();
    }
    g.save(); g.translate(v.W / 2, v.y0); g.scale(v.s, v.s);
    if (top > 20) {
      g.fillStyle = '#ffeaa8'; g.beginPath(); g.arc(-2.3, -24, 1.05, 0, T); g.fill();
      g.fillStyle = '#f0cf7c'; for (const [x, y, r] of [[-2.6, -24.3, 0.22], [-2, -23.8, 0.3], [-2.5, -23.5, 0.14]]) { g.beginPath(); g.arc(x, y, r, 0, T); g.fill(); }
    }
    // Sonne am Horizont
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(2.6, -0.4, 0.95, 0, T); g.fill();
    const k = half / 4.1;                 // auf breiten Bildschirmen weiter auseinander
    for (const [x, a, s] of CLOUDS) cloud(g, x * k + Math.sin(v.t * 0.05 + a) * 0.5, -a, s, 0.82 - Math.min(0.5, a * 0.03));
    balloon(g, 2.9 * k, -8.1 + Math.sin(v.t * 0.5) * 0.15);
    gulls(g, -3.2 * k + Math.sin(v.t * 0.12) * 0.8, -1.9, v.t);
    // Inseln
    g.fillStyle = '#7cc3a4'; g.beginPath(); g.ellipse(-3.4 * k, WATER - 0.1, 2.2, 1.25, 0, 0, T); g.fill();
    g.fillStyle = '#5fae93'; g.beginPath(); g.ellipse(-1.6 * k, WATER, 1.5, 0.7, 0, 0, T); g.fill();
    g.fillStyle = '#6bb79a'; g.beginPath(); g.ellipse(3.9 * k, WATER, 1.7, 0.6, 0, 0, T); g.fill();
    g.restore();
  }

  function wave(g, v, y, amp, len, speed, col, light) {
    const half = v.W / v.s / 2 + len, off = ((v.t * speed) % len + len) % len;
    const p = () => { g.beginPath(); let x = -Math.ceil(half / len) * len - len + off; g.moveTo(x, y); while (x < half) { g.quadraticCurveTo(x + len / 2, y + amp * 2, x + len, y); x += len; } };
    p(); g.lineTo(half + len, 40); g.lineTo(-half - len, 40); g.closePath(); g.fillStyle = col; g.fill();
    p(); g.strokeStyle = light; g.lineWidth = 0.05; g.lineJoin = 'round'; g.stroke();
  }
  const seaBack = (g, v) => { wave(g, v, WATER - 0.22, 0.09, 1.3, 0.16, '#4fb3bd', '#8fd8d6'); };
  const seaMid = (g, v) => { wave(g, v, WATER + 0.08, 0.1, 1.05, -0.24, '#2f97aa', '#7fcdd2'); };
  const seaFront = (g, v) => { wave(g, v, WATER + 0.55, 0.12, 1.45, 0.3, '#1f7f95', '#58b4c0'); wave(g, v, WATER + 1.25, 0.12, 1.7, -0.2, '#186a80', '#3a95a8'); };

  function boat(g) {
    const D = DECK;
    // Rumpf
    const hull = () => { g.beginPath(); g.moveTo(-D - 0.02, 0.2); g.lineTo(D + 0.02, 0.2); g.bezierCurveTo(D - 0.1, 1.2, D - 0.35, 1.9, D - 0.75, 2.6); g.lineTo(-D + 0.75, 2.6); g.bezierCurveTo(-D + 0.35, 1.9, -D + 0.1, 1.2, -D - 0.02, 0.2); g.closePath(); };
    hull(); g.fillStyle = '#d93a30'; g.fill();
    g.save(); hull(); g.clip();
    g.fillStyle = '#fffaf0'; g.fillRect(-4, 1.28, 8, 0.2);
    g.strokeStyle = 'rgba(80,10,0,.16)'; g.lineWidth = 0.035;
    for (const y of [0.62, 0.95, 1.66, 2]) { g.beginPath(); g.moveTo(-3, y); g.lineTo(3, y); g.stroke(); }
    g.restore();
    g.fillStyle = '#fffaf0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.save(); g.scale(0.01, 0.01); g.font = '46px "Lilita One", sans-serif'; g.fillText('ARCHE', 0, 83); g.restore();
    for (const x of [-1.5, 1.5]) {
      g.fillStyle = '#ffc93d'; g.beginPath(); g.arc(x, 0.8, 0.27, 0, T); g.fill();
      g.fillStyle = '#1c2747'; g.beginPath(); g.arc(x, 0.8, 0.18, 0, T); g.fill();
    }
    // Deck aus Holz, von schräg oben gesehen
    g.fillStyle = '#f0cd97'; g.beginPath(); g.moveTo(-D + 0.08, -0.09); g.lineTo(D - 0.08, -0.09); g.lineTo(D, 0.01); g.lineTo(-D, 0.01); g.closePath(); g.fill();
    g.fillStyle = '#c98d4e'; g.beginPath(); g.roundRect(-D - 0.0, 0, D * 2, 0.26, [0.02, 0.02, 0.12, 0.12]); g.fill();
    g.strokeStyle = 'rgba(90,40,0,.25)'; g.lineWidth = 0.025; for (let x = -1.9; x < 2; x += 0.76) { g.beginPath(); g.moveTo(x, 0.02); g.lineTo(x, 0.25); g.stroke(); }
  }

  window.Scene = { back, boat, seaBack, seaMid, seaFront, sky };
})();
