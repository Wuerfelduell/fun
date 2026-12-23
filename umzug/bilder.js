/* Sofa so gut: alles Gezeichnete. Möbel, Wohnung und Wagen auf der Leinwand, Knöpfe als SVG.
   Möbel sind von oben gesehen, aber mit Höhe: dieselbe Form dunkel am Boden, hell um 5 nach oben gerückt. */
(() => {
  const R = window.Regeln, TINTE = '#2b1145', HOCH = 5;
  const pfad = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  const kasten = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const kreis = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const oval = (c, x, y, a, b, f, w = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, w, 0, 7); c.fill(); };
  const strich = (c, d, f, w = 2) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
  const flaeche = (c, d, f) => { c.fillStyle = f; c.fill(new Path2D(d)); };

  /* tief: Farbe der Seiten, hell: Oberseite, r: Rundung, auge: wo das Gesicht sitzt, malt: was oben drauf ist */
  const AUSSEHEN = {
    kiste: { tief: '#9c6a31', hell: '#dba862', auge: [0, 2], malt(c) { kasten(c, -14, -3.5, 28, 7, 0, '#c18c47'); kasten(c, -4, -14, 8, 28, 0, '#f2dcae'); } },
    sessel: { tief: '#8c2f4f', hell: '#c9476f', r: 9, auge: [0, 3], malt(c) { kasten(c, -13, -9, 26, 27, 6, '#e8789a'); kasten(c, -21, -20, 42, 11, 6, '#b23a60'); } },
    tisch: { tief: '#7a4a22', hell: '#c4824a', auge: [0, 1], malt(c) { kreis(c, 0, 0, 18, '#d99a60'); c.strokeStyle = '#c4824a'; c.lineWidth = 1.5; [6, 12].forEach((r) => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }); } },
    palme: { tief: '#8f4a2a', hell: '#c96f42', auge: [0, 1], malt(c) { kreis(c, 0, 0, 13, '#6b3d22'); for (let i = 0; i < 9; i++) { c.save(); c.rotate((i / 9) * 6.283); flaeche(c, 'M0 0C6-7 6-15 0-22C-6-15-6-7 0 0Z', i % 2 ? '#2ea35c' : '#1f8449'); c.restore(); } kreis(c, 0, 0, 9, '#37bd6d'); } },
    matratze: { tief: '#9fb4cf', hell: '#eef4fb', r: 7, auge: [4, 2], malt(c) { for (let x = -26; x <= 26; x += 13) for (let y = -13; y <= 13; y += 13) kreis(c, x, y, 1.3, '#a9bdd6'); strich(c, 'M-33-18H33M-33 18H33', '#7fa3d1', 2); } },
    sofa: { tief: '#1f5f63', hell: '#2f8f8c', r: 8, auge: [0, 5], malt(c) { kasten(c, -44, -19, 88, 11, 6, '#257776'); kasten(c, -44, -14, 10, 33, 5, '#257776'); kasten(c, 34, -14, 10, 33, 5, '#257776'); kasten(c, -33, -7, 32, 24, 5, '#4db8ae'); kasten(c, 1, -7, 32, 24, 5, '#4db8ae'); } },
    bett: { tief: '#8a5a2c', hell: '#c98f52', r: 4, auge: [14, 1], malt(c) { kasten(c, -34, -24, 71, 48, 5, '#fff'); kasten(c, -31, -21, 17, 19, 5, '#dfe7f5'); kasten(c, -31, 2, 17, 19, 5, '#dfe7f5'); kasten(c, -10, -24, 47, 48, 5, '#7b6bd6'); kasten(c, -10, -24, 8, 48, 3, '#a396ec'); } },
    regal: { tief: '#6b3e1f', hell: '#a8683a', auge: [0, 1], malt(c) { kasten(c, -33, -9, 66, 18, 1, '#5a3218'); let x = -32; [['#f2545b', 6], ['#ffc53d', 5], ['#4aa8ff', 8], ['#fff', 4], ['#37bd6d', 7], ['#ff8ccf', 5], ['#f2545b', 7], ['#ffc53d', 8], ['#fff', 5], ['#4aa8ff', 6]].forEach(([f, w]) => { kasten(c, x, -7, w - 0.8, 14, 0.5, f); x += w; }); } },
    waschi: { tief: '#8d97a8', hell: '#f4f7fa', r: 3, auge: [0, 1], malt(c) { kasten(c, -17, -17, 34, 6, 2, '#cfd7e2'); kreis(c, 11, -14, 1.8, '#f2545b'); kreis(c, 0, 2, 12.5, '#b8c4d4'); kreis(c, 0, 2, 10, '#6cc3e8'); } },
    wanne: { tief: '#9aa9bd', hell: '#ffffff', auge: [2, 1], malt(c) { kasten(c, -31, -13, 62, 26, 12, '#a7dcf0'); [[-22, -5, 6], [-14, 5, 7], [-24, 6, 5], [23, 6, 5]].forEach(([x, y, r]) => kreis(c, x, y, r, '#fff')); kasten(c, 32, -3, 6, 6, 2, '#ffc53d'); } },
    eckbank: { tief: '#7c4b1e', hell: '#bd7f3e', auge: [6, -18], malt(c) { kasten(c, -37, -27, 74, 17, 4, '#d8483f'); kasten(c, -37, -10, 18, 40, 4, '#d8483f'); for (let x = -31; x < 36; x += 9) kreis(c, x, -18.5, 1.7, '#fff'); for (let y = -3; y < 28; y += 9) kreis(c, -28, y, 1.7, '#fff'); } },
    giraffe: { tief: '#b9791c', hell: '#ffc648', r: 6, auge: [50, -5], malt(c) { [[-40, -7, 5], [-30, 7, 6], [-22, -7, 5], [-13, 6, 4], [4, -8, 3.4], [15, -5, 3.4], [26, -8, 3.4]].forEach(([x, y, r]) => oval(c, x, y, r, r * 0.8, '#c67f22', x)); kasten(c, 46, -21, 3, 8, 1.5, '#c67f22'); kasten(c, 52, -21, 3, 8, 1.5, '#c67f22'); } },
    aqua: { tief: '#2c5f7d', hell: '#3a4a5c', auge: null, malt(c, t) { kasten(c, -26, -11, 52, 22, 2, '#45b9e0'); kasten(c, -26, 5, 52, 6, 2, '#f1d58f'); strich(c, 'M-20 8q-3-6 0-10t0-7M20 8q3-6 0-9', '#23915a', 2.5); strich(c, 'M-23-8H-6', '#ffffffa0', 2); const x = Math.sin(t / 900) * 10; c.save(); c.translate(x, -1); if (Math.cos(t / 900) < 0) c.scale(-1, 1); flaeche(c, 'M-6 0L-13-5V5Z', '#ff7a3c'); oval(c, 0, 0, 8.5, 6, '#ff8f4a'); kreis(c, 3.5, -1.5, 2.6, '#fff'); kreis(c, 4, -1.3, 1.3, TINTE); c.restore(); } },
    fluegel: { tief: '#140a20', hell: '#35264a', auge: [-5, 0], malt(c) { kasten(c, -29, 19, 58, 8, 1, '#fff'); for (let x = -27; x < 28; x += 5.6) kasten(c, x + 2.2, 19, 2.6, 5, 0.5, TINTE); strich(c, 'M-24-23H1L9-15 14-1 24 9', '#6a558a', 2.5); } },
    kanu: { tief: '#8c2b1c', hell: '#e2553a', auge: [0, 0], malt(c) { flaeche(c, 'M-46 0L-32-7H32L46 0 32 7H-32Z', '#f6c98a'); kasten(c, -24, -7, 5, 14, 1, '#b7753c'); kasten(c, 19, -7, 5, 14, 1, '#b7753c'); } },
  };
  /** Form eines Teils mit runden Ecken */
  function teil(c, p, r) { if (!r) return pfad(c, p); c.beginPath(); const n = p.length; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], d = p[(i + 1) % n], l = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]), k = Math.min(r, l(a, b) / 2, l(b, d) / 2), v = [b[0] + ((a[0] - b[0]) / l(a, b)) * k, b[1] + ((a[1] - b[1]) / l(a, b)) * k], w = [b[0] + ((d[0] - b[0]) / l(d, b)) * k, b[1] + ((d[1] - b[1]) / l(d, b)) * k]; if (i) c.lineTo(...v); else c.moveTo(...v); c.quadraticCurveTo(b[0], b[1], ...w); } c.closePath(); }
  function auge(c, x, y, blick, laune) {
    if (laune === 'zu') { strich(c, `M${x - 3.6} ${y}q3.600 3.600 7.200 0`, TINTE, 1.8); return; }
    if (laune === 'aua') { strich(c, `M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6`, TINTE, 1.8); return; }
    kreis(c, x, y, 4.4, '#fff'); kreis(c, x + blick[0] * 1.7, y + blick[1] * 1.7, 2.3, TINTE);
  }
  /** Ein Möbelstück. laune: '', 'zu', 'aua', 'angst'. blick: Richtung der Pupillen */
  function moebel(c, q, { laune = '', blick = [0.3, 0.4], t = 0, schatten = true } = {}) {
    const A = AUSSEHEN[q.art], T = R.MOEBEL[q.art].teile, r = A.r || 1.5, lage = (dy) => { c.save(); c.translate(q.x, q.y + dy); c.rotate(q.a); if (q.sp < 0) c.scale(-1, 1); };
    if (schatten) { lage(3); c.translate(0, 0); T.forEach((p) => { teil(c, p, r); c.fillStyle = '#1a082e38'; c.fill(); }); c.restore(); }
    for (let d = 0; d <= HOCH; d += 1) { lage(-d); T.forEach((p) => { teil(c, p, r); c.fillStyle = d < HOCH ? A.tief : A.hell; c.fill(); }); if (d === HOCH) A.malt(c, t); c.restore(); }
    if (A.auge) {
      const [x, y] = R.punkt({ ...q, y: q.y - HOCH }, [A.auge[0] * (q.sp || 1), A.auge[1]]); auge(c, x - 5.2, y - 2, blick, laune); auge(c, x + 5.2, y - 2, blick, laune);
      if (laune === 'angst' || laune === 'aua') oval(c, x, y + 6, 2.4, 3, TINTE); else strich(c, laune === 'zu' ? `M${x - 4} ${y + 4}q4 4.500 8 0` : `M${x - 3} ${y + 5}h6`, TINTE, 1.8);
    }
  }

  /* ---------- Wohnung und Wagen ---------- */
  const BODEN = { diele: ['#e0ab6b', '#d39c5b'], fliese: ['#cfe3e6', '#bcd5da'], teppich: ['#8fb59a', '#83aa8f'], rosa: ['#eba9a4', '#e29b97'], marmor: ['#e9e2f0', '#d8cfe4'] };
  function boden(c, [x, y, w, h, art]) {
    const [a, b] = BODEN[art]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = a; c.fillRect(x, y, w, h); c.fillStyle = b;
    if (art === 'diele') { for (let v = y, i = 0; v < y + h; v += 13, i++) { c.fillRect(x, v, w, 1.4); for (let u = x + ((i * 47) % 70); u < x + w; u += 70) c.fillRect(u, v, 1.4, 13); } }
    else if (art === 'fliese' || art === 'marmor') { const s = art === 'marmor' ? 28 : 17; for (let v = 0; v * s < h; v++) for (let u = 0; u * s < w; u++) if ((u + v) % 2) c.fillRect(x + u * s, y + v * s, s, s); }
    else for (let v = y + 9, i = 0; v < y + h; v += 15, i++) for (let u = x + 9 + (i % 2) * 11; u < x + w; u += 22) { if (art === 'teppich') { c.beginPath(); c.moveTo(u, v - 4); c.lineTo(u + 4, v); c.lineTo(u, v + 4); c.lineTo(u - 4, v); c.fill(); } else kreis(c, u, v, 2.6, b); }
    c.restore();
  }
  /** Alles, was sich nicht bewegt, einmal gemalt */
  function wohnung(c, W) {
    c.fillStyle = '#8b86a8'; c.fillRect(-400, -400, 1200, 1400); c.fillStyle = '#c9c3da'; c.fillRect(-400, 326, 1200, 32); c.fillStyle = '#a9a2c2'; c.fillRect(-400, 356, 1200, 3); for (let x = -390; x < 760; x += 40) c.fillRect(x, 326, 1.5, 30);
    c.fillStyle = '#b8d38f'; c.fillRect(-400, -400, 1200, 726); c.fillStyle = '#a9c67e'; for (let i = 0; i < 260; i++) { const x = ((i * 97) % 1190) - 395, y = ((i * 61) % 715) - 395; c.fillRect(x, y, 2, 6); c.fillRect(x + 4, y + 2, 2, 5); }
    c.fillStyle = '#ffffff70'; for (let x = -390; x < 760; x += 46) c.fillRect(x, 408, 24, 4);
    W.boden.forEach((b) => boden(c, b));
    W.nass.forEach(([x, y, w, h]) => { c.save(); c.beginPath(); c.roundRect(x, y, w, h, 14); c.clip(); c.fillStyle = '#5ab4e83a'; c.fillRect(x, y, w, h); for (let i = 0; i < (w * h) / 2100; i++) { const u = x + 12 + ((i * 53) % Math.max(1, w - 34)), v = y + 12 + ((i * 37) % Math.max(1, h - 22)); strich(c, `M${u} ${v}q5-5 10 0t10 0`, '#ffffffb0', 2); } c.restore(); });
    W.gefaelle.forEach((g) => { const r = Math.sign(g.dx); for (let x = g.x + 26; x < g.x + g.w - 10; x += 44) for (const y of [g.y + g.h * 0.3, g.y + g.h * 0.72]) strich(c, `M${x - 7 * r} ${y - 7}l${8 * r} 7l${-8 * r} 7M${x + 2 * r} ${y - 7}l${8 * r} 7l${-8 * r} 7`, '#7a481f80', 3.5); });
    /* Wände: helle Oberseite, dunkle Vorderseite, die ins Zimmer ragt */
    const f = W.fest.filter((v) => v.hart); f.forEach((v) => { c.fillStyle = '#2b114522'; c.fillRect(v.a, v.d, v.c - v.a, 5); }); f.forEach((v) => { c.fillStyle = '#7d5f8f'; c.fillRect(v.a, v.b, v.c - v.a, v.d - v.b + 1); }); f.forEach((v) => { c.fillStyle = '#fff3dc'; c.fillRect(v.a, v.b - 4, v.c - v.a, v.d - v.b); });
  }
  function wagen(c, W, dy = 0) {
    const [l, r] = W.lade, o = R.LADE_OBEN, u = R.LADE_UNTEN; c.save(); c.translate(0, dy);
    c.fillStyle = '#1a082e40'; c.fillRect(l - 13, o + 4, r - l + 26, 200);
    c.fillStyle = '#6d7689'; c.beginPath(); c.moveTo(l + 6, o - 14); c.lineTo(r - 6, o - 14); c.lineTo(r, o + 1); c.lineTo(l, o + 1); c.fill(); c.fillStyle = '#8f99ad'; for (let x = l + 12; x < r - 8; x += 12) c.fillRect(x, o - 12, 5, 11);
    c.fillStyle = '#e8edf4'; c.fillRect(l, o, r - l, u - o); c.fillStyle = '#d3dbe7'; for (let x = l + 16; x < r; x += 16) c.fillRect(x, o, 1.5, u - o);
    c.fillStyle = '#c93f1d'; c.fillRect(l - 10, o - 4, 10, 300); c.fillRect(r, o - 4, 10, 300); c.fillRect(l - 10, u, r - l + 20, 300); c.fillStyle = '#ff6a3d'; c.fillRect(l - 10, o - 8, 10, 300); c.fillRect(r, o - 8, 10, 300); c.fillRect(l - 10, u - 1, r - l + 20, 300);
    kasten(c, l - 14, o + 2, 5, 14, 2, '#ffd23d'); kasten(c, r + 9, o + 2, 5, 14, 2, '#ffd23d'); c.restore();
  }
  function vase(c, v, t) {
    if (!v.heil) { [[-6, 2, 0.4], [3, -3, 1.8], [6, 4, 3], [-2, 6, 4.4], [0, 1, 5.3]].forEach(([x, y, a]) => { c.save(); c.translate(v.x + x, v.y + y); c.rotate(a); flaeche(c, 'M-4 2L0-4 4 1Z', x > 2 ? '#4a7fe0' : '#fff'); c.restore(); }); return; }
    oval(c, v.x, v.y + 5, 8, 4, '#1a082e40'); flaeche(c, `M${v.x - 4} ${v.y - 14}h8q-1 4 2 6q6 5 2 11q-3 4-8 4t-8-4q-4-6 2-11q3-2 2-6z`, '#fff'); strich(c, `M${v.x - 7} ${v.y - 5}q7 4 14 0`, '#4a7fe0', 2.2); kreis(c, v.x - 2.8, v.y + 0.5, 1.2, TINTE); kreis(c, v.x + 2.8, v.y + 0.5, 1.2, TINTE); strich(c, `M${v.x - 1.5} ${v.y + 3.5}h3`, TINTE, 1.2);
  }
  function kater(c, x, y, t, wach) {
    c.save(); c.translate(x, y); oval(c, 0, 5, 14, 6, '#1a082e40'); strich(c, `M10 3q9 1 ${8 + Math.sin(t / 420) * 4} -9`, '#2c2438', 4); oval(c, 0, 0, 13, 8.5, '#2c2438'); kreis(c, -7, -5, 7, '#3b314b'); flaeche(c, 'M-13-8L-13-15-7-11ZM-1-8L-1-15-7-11Z', '#3b314b');
    if (wach) { oval(c, -9.6, -5, 1.9, 2.3, '#d6f04a'); oval(c, -4.4, -5, 1.9, 2.3, '#d6f04a'); kreis(c, -9.6, -5, 0.9, TINTE); kreis(c, -4.4, -5, 0.9, TINTE); } else strich(c, 'M-11.500-5q2 1.800 3.800 0M-6.300-5q2 1.800 3.800 0', '#d6f04a', 1.5); c.restore();
  }
  const pfote = (c, x, y) => { c.globalAlpha = 0.55; oval(c, x, y + 3, 5, 4, TINTE); [[-6, -2], [-2, -5], [3, -5], [7, -1]].forEach(([a, b]) => kreis(c, x + a, y + b, 1.9, TINTE)); c.globalAlpha = 1; };
  function tuer(c, t, z, wie) {
    /* wie: 0 offen bis 1 zu. Offen klappt das Blatt nach oben weg */
    c.save(); c.translate(t.x - t.w / 2, t.y); c.rotate(-(1 - wie) * 1.5); kasten(c, 0, -5, t.w, 9, 2, '#6b2f1c'); kasten(c, 0, -8, t.w, 8, 2, '#c4613a'); kreis(c, t.w - 7, -4, 2.2, '#ffd23d'); c.restore();
    for (let i = 0; i < z.uhr; i++) kreis(c, t.x - (z.uhr - 1) * 4.5 + i * 9, t.y + 13, 3, z.zu ? '#fff' : '#d8362a');
  }
  function narbe(c, n) { c.save(); c.translate(n.x, n.y - 2); if (n.w) c.rotate(1.57); strich(c, 'M-8 0l4-3 3 5 4-5 4 4', '#5a3a6e', 2.4); strich(c, 'M-5 3.500l3-1.500M2 4l4-2', '#5a3a6e', 1.6); c.restore(); }

  /* ---------- Knöpfe ---------- */
  const L = (d, w = 2.6, f = 'currentColor') => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, P = (d, f = 'currentColor') => `<path d="${d}" fill="${f}"/>`;
  const Z = {
    heim: L('M6-8L-3 0 6 8', 3.6), menue: L('M-8-6H8M-8 0H8M-8 6H8', 3), stern: P('M0-10l3 6.500 7 .8-5.200 4.800 1.400 7L0 5.600-6.200 9.100l1.400-7L-10-2.700l7-.8Z'), an: P('M-9-3h4l5-5V8l-5-5h-4Z') + L('M4-3q2.500 3 0 6M7-6q5 6 0 12', 2), aus: P('M-9-3h4l5-5V8l-5-5h-4Z') + L('M4-3l5 6M9-3L4 3', 2),
    geld: '<rect x="-11" y="-7" width="22" height="14" rx="2.500" fill="#1f9d63"/><circle r="4" fill="#c8f2d5"/>' + P('M-8-4h3v2h-3zM5 2h3v2H5z', '#c8f2d5'), uhr: '<circle r="10" fill="#fff" stroke="currentColor" stroke-width="2.500"/>' + L('M0-6V0L4 3', 2.4), laster: P('M-11-6H3V5H-11Z', '#ff6a3d') + P('M4-3H8L11 1V5H4Z', '#c93f1d') + '<circle cx="-6" cy="6" r="2.800" fill="#2b1145"/><circle cx="6" cy="6" r="2.800" fill="#2b1145"/>',
    decke: P('M-9-7H7Q10-7 10-4V6Q10 9 7 9H-9Z', '#7b6bd6') + P('M-9-7Q-12-7-12-4T-9-1H4V-7Z', '#a396ec') + L('M-5 3H6M-5 6H6', 1.4, '#c9c0f7'), rolle: P('M-11-4H11V1H-11Z', '#d99a60') + '<circle cx="-7" cy="5" r="3.600" fill="#2b1145"/><circle cx="7" cy="5" r="3.600" fill="#2b1145"/><circle cx="-7" cy="5" r="1.200" fill="#fff"/><circle cx="7" cy="5" r="1.200" fill="#fff"/>',
    zurueck: L('M-3-9L-9-4-3 1M-8-4H3Q9-4 9 2T3 8H-4', 3), hand: P('M-7 1V-5q0-2 1.800-2T-3.500-5V-7.500q0-2 1.800-2t1.700 2V-6q0-2 1.800-2T3.500-6v2q0-2 1.700-2T7-4V3q0 6-7 6Q-5 9-7 5L-10 1q1-2.500 3 0Z', '#ffd8b0') + L('M-3.500-4V-1M0-5V-1M3.500-4V-1', 1.4, '#c98a55'),
  };
  const zeichen = (n) => `<svg viewBox="-12.500 -12 25 24" aria-hidden="true">${Z[n]}</svg>`;
  /* Finger als Träger mit Schirmmütze */
  const kappe = '<path d="M8 27C8 2 26-12 50-12S92 2 92 27Z" fill="#ff6a3d"/><path d="M66-8C84-1 92 10 92 27H78C78 10 74 0 66-8Z" fill="#c93f1d"/><path d="M2 22H98q6 0 6 6t-6 6H2q-6 0-6-6t6-6Z" fill="#c93f1d"/><rect x="34" y="0" width="32" height="17" rx="3" fill="#fff"/><path d="M39 12v-4h22v4M42 8V5h16v3" fill="none" stroke="#2b1145" stroke-width="3"/>';
  const finger = (i) => window.finger(i).replace(/<\/g><\/svg>\s*$/, kappe + '</g></svg>'), kopf = (i) => finger(i).replace('viewBox="0 0 100 240"', 'viewBox="-6 -18 112 122"');
  const koepfe = [];
  function ladeKoepfe() { return Promise.all(Bande.colors.map((_, i) => new Promise((f) => { const m = new Image(); m.onload = m.onerror = f; m.src = 'data:image/svg+xml,' + encodeURIComponent(kopf(i).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="224" height="244" ').replace('<g class="sway">', '<style>.asleep{display:none}</style><g class="sway">')); koepfe[i] = m; }))); }
  /** Träger am Griff, r: Größe */
  function traeger(c, i, x, y, r, fest) {
    kreis(c, x, y + 2, r + 1.5, '#1a082e50'); kreis(c, x, y, r + 1.5, fest ? '#ffd23d' : '#fff'); kreis(c, x, y, r, '#4a2b6b'); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); if (koepfe[i] && koepfe[i].width) c.drawImage(koepfe[i], x - r, y - r * 0.98, r * 2, r * 2.18); c.restore();
  }
  /** Kleiner Grundriss für die Auswahl */
  function plan(w) {
    const S = R.neu(w.id), W = R.karte(S); return `<svg viewBox="4 2 352 446" aria-hidden="true"><rect x="10" y="10" width="340" height="320" fill="#fff"/>${W.boden.map(([x, y, a, b, f]) => `<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${BODEN[f][0]}"/>`).join('')}${W.fest.filter((f) => f.hart).map((f) => `<rect x="${f.a - 2}" y="${f.b - 2}" width="${f.c - f.a + 4}" height="${f.d - f.b + 4}" fill="#2b1145"/>`).join('')}<rect x="${W.lade[0] - 8}" y="361" width="${W.lade[1] - W.lade[0] + 16}" height="87" fill="#ff6a3d"/><rect x="${W.lade[0]}" y="353" width="${W.lade[1] - W.lade[0]}" height="82" fill="#e8edf4"/>${S.stuecke.map((q) => R.welt(q).map((t) => `<polygon points="${t.p.map((p) => p.map((v) => v.toFixed(0)).join()).join(' ')}" fill="${AUSSEHEN[q.art].tief}"/>`).join('')).join('')}</svg>`;
  }
  /** Ein Möbel als Bild für Blätter */
  function foto(art, laune = '', breit = 120) { const m = R.MOEBEL[art], z = 3, c = document.createElement('canvas'), w = m.w + 14, h = m.h + 22; c.width = w * z; c.height = h * z; const x = c.getContext('2d'); x.scale(z, z); const mx = (Math.min(...m.teile.flat().map((p) => p[0])) + Math.max(...m.teile.flat().map((p) => p[0]))) / 2, my = (Math.min(...m.teile.flat().map((p) => p[1])) + Math.max(...m.teile.flat().map((p) => p[1]))) / 2; moebel(x, { art, x: w / 2 - mx, y: h / 2 + 3 - my, a: 0, sp: 1 }, { laune }); return `<img src="${c.toDataURL()}" alt="" style="width:${Math.min(breit, w * 1.3)}px">`; }
  function ding(malt) { const c = document.createElement('canvas'); c.width = c.height = 132; const x = c.getContext('2d'); x.scale(3, 3); x.translate(22, 24); malt(x); return `<img src="${c.toDataURL()}" alt="" style="width:46px">`; }
  window.Bild = { TINTE, moebel, wohnung, wagen, vase, kater, pfote, tuer, narbe, traeger, kreis, strich, kasten, zeichen, finger, kopf, ladeKoepfe, plan, foto, ding };
})();
