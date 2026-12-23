/* Das Werksbild: Blick schräg von oben, 400 x 712 Einheiten, y wächst nach vorn.
   Festes steht in einem Zwischenbild, Bewegtes kommt je Bild dazu, danach die Nacht und zum Schluss alles, was leuchtet. */
(function () {
'use strict';
const W = Werk, D = Daten, B = 400, H = 712;
const TINTE = '#16272b';
let cv, g, fest, bauplatz = null, mass = 1, rauch = [], letzt = 0;

/* x, y = linke vordere Bodenkante, b breit, d tief, h hoch */
const HAUS = {
  sinter: { x: 8, y: 226, b: 100, d: 30, h: 34, dach: '#a98f7a', wand: '#8d7462', text: 'Sinter' },
  hochofen: { x: 146, y: 236, b: 76, d: 26, h: 18, dach: '#8e9ba0', wand: '#6d7a80', text: 'Hochofen' },
  stahlwerk: { x: 290, y: 234, b: 102, d: 32, h: 52, dach: '#a9b7b8', wand: '#7d8d90', text: 'Stahlwerk' },
  strang: { x: 296, y: 332, b: 96, d: 27, h: 42, dach: '#a3b3b0', wand: '#788985', text: 'Strangguss' },
  gb: { x: 8, y: 332, b: 100, d: 27, h: 32, dach: '#b3aa97', wand: '#8b8271', text: 'Grobblech' },
  bb: { x: 8, y: 426, b: 384, d: 27, h: 30, dach: '#a8b8bd', wand: '#7a8b91', text: 'Breitband' },
  kw: { x: 8, y: 524, b: 118, d: 28, h: 32, dach: '#aebdb4', wand: '#80918a', text: 'Kaltwalzwerk' },
  zn: { x: 138, y: 524, b: 116, d: 28, h: 38, dach: '#b9c0c4', wand: '#8b9499', text: 'Verzinkung' },
  fb: { x: 266, y: 524, b: 126, d: 28, h: 32, dach: '#c0a99b', wand: '#947d70', text: 'Beschichtung' },
  bahn: { x: 292, y: 612, b: 100, d: 22, h: 20, dach: '#9a9588', wand: '#716c60', text: 'Werkbahn' },
  kraft: { x: 84, y: 700, b: 104, d: 26, h: 34, dach: '#a5b1b6', wand: '#74848a', text: 'Kraftwerk' },
  eaf: { x: 232, y: 700, b: 112, d: 28, h: 44, dach: '#8fa9a0', wand: '#5f7a72', text: 'Elektroofen' },
};
const FLAECHE = { hafen: [0, 0, 400, 136], baender: [104, 138, 40, 76], sinter: [4, 150, 104, 84], hochofen: [146, 134, 128, 106], stahlwerk: [282, 140, 118, 104], wasser: [112, 262, 104, 74], strang: [220, 254, 180, 84], gb: [0, 262, 110, 78], bb: [0, 356, 400, 78], kw: [0, 452, 130, 78], zn: [132, 440, 126, 90], fb: [260, 452, 140, 78], bahn: [0, 534, 400, 88], kraft: [0, 622, 208, 90], eaf: [208, 622, 192, 90] };
const MARKE = { hafen: [386, 78], baender: [135, 150], hochofen: [212, 218], wasser: [207, 290] };
const HAUFEN = { koks: [34, 126], feinerz: [92, 128], pellets: [150, 126], kohle: [203, 126], schrott: [252, 127] };
const GLEIS = { roheisen: [196, 330, 250], brammen: [262, 64, 347], coils: [40, 112, 441], versand: [120, 440, 541] };

const LAMPEN = [[30, 80], [90, 80], [170, 80], [230, 80], [330, 80], [40, 256], [120, 256], [276, 256], [372, 256], [30, 354], [120, 354], [210, 354], [290, 354], [380, 354], [60, 448], [180, 448], [290, 448], [380, 448], [40, 556], [120, 556], [200, 556], [280, 556], [360, 560], [70, 640], [205, 640], [330, 640]];
const dunkler = (c, f) => { const n = parseInt(c.slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map((v) => Math.round(Math.min(255, v * f))).join()})`; };
const R = (c, x, y, b, h) => { g.fillStyle = c; g.fillRect(x, y, b, h); };
const P = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const L = (c, b, ...p) => { g.strokeStyle = c; g.lineWidth = b; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const E = (c, x, y, a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b == null ? a : b, 0, 0, 7); g.fill(); };
function rohr(x, y, r, h, c) { // stehender Zylinder
  const v = g.createLinearGradient(x - r, 0, x + r, 0); v.addColorStop(0, dunkler(c, .75)); v.addColorStop(.35, dunkler(c, 1.15)); v.addColorStop(1, dunkler(c, .55));
  g.fillStyle = v; g.beginPath(); g.ellipse(x, y, r, r * .4, 0, 0, Math.PI); g.lineTo(x - r, y - h); g.lineTo(x + r, y - h); g.lineTo(x + r, y); g.fill(); E(dunkler(c, 1.25), x, y - h, r, r * .4); E('#26343a', x, y - h, r * .62, r * .25);
}
function halle(a) {
  const { x, y, b, d, h, dach, wand } = a;
  P('rgba(24,34,34,.28)', x + b, y, x + b + h * .35, y - 3, x + b + h * .35, y - d - 3, x + b, y - d);
  R(wand, x, y - h, b, h); for (let i = x + 3; i < x + b; i += 3.2) R('rgba(0,0,0,.07)', i, y - h, 1, h);
  R(dunkler(wand, .7), x, y - 3, b, 3);
  R(dach, x, y - h - d, b, d);
  const tor = Math.min(20, h * .8); for (let i = b > 200 ? 0 : b * .62; i < (b > 200 ? 0 : b - 24); i += 27) { R(dunkler(wand, .55), x + i - 1, y - tor - 1, 22, tor + 1); R(dunkler(wand, .82), x + i, y - tor, 20, tor); for (let q = 3; q < tor; q += 3.4) R('rgba(0,0,0,.16)', x + i, y - tor + q, 20, .8); }
  R(dunkler(dach, 1.18), x, y - h, b, 2.6);
  const n = Math.max(3, Math.round(b / 17)), s = b / n; // Lichtbänder quer zum Dach
  for (let i = 0; i < n; i++) { R('rgba(255,255,255,.16)', x + i * s, y - h - d, s * .45, 5); R('rgba(20,40,46,.32)', x + i * s + s * .5, y - h - d + 1, s * .4, 3.5); }
  R('rgba(255,255,255,.35)', x, y - h - .8, b, 1.2); R('rgba(0,0,0,.2)', x, y - h - d, b, 1);
}
function fenster(a) { const l = [], n = Math.floor((a.b - 10) / 9); for (let i = 0; i < n; i++) l.push([a.x + 6 + i * 9, a.y - a.h + 6]); return l; }

function festes() {
  const alt = g; fest = document.createElement('canvas'); fest.width = cv.width; fest.height = cv.height; g = fest.getContext('2d'); g.setTransform(mass, 0, 0, mass, 0, 0);
  R('#9aa58d', 0, 0, B, H);
  // Boden: Werksgelände mit Staub vom Erz
  R('#a7a593', 0, 70, B, H - 70);
  let z = 7; const zz = () => (z = z * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { E(`rgba(${zz() < .5 ? '120,96,78' : '190,190,170'},.13)`, zz() * B, 75 + zz() * (H - 80), 3 + zz() * 15, 1.5 + zz() * 5); }
  for (const [x, y, n] of [[2, 246, 9], [226, 268, 8], [2, 448, 7], [130, 450, 5]]) for (let i = 0; i < n; i++) { const a = x + zz() * 44, b = y + zz() * 10; E('rgba(30,45,30,.25)', a + 2, b + 1, 5, 2.4); E(i % 2 ? '#6f8660' : '#5f7853', a, b - 2.5, 4.6, 4); }
  // Straßen
  for (const y of [257, 355, 449]) R('#85877f', 0, y, B, 6); R('#85877f', 0, 619, B, 5); R('#85877f', 276, 140, 8, 122); R('#85877f', 129, 450, 7, 84); R('#85877f', 256, 450, 7, 84);
  // Donau
  const v = g.createLinearGradient(0, 0, 0, 64); v.addColorStop(0, '#6f9a96'); v.addColorStop(1, '#4b7b7d'); g.fillStyle = v; g.fillRect(0, 0, B, 64);
  R('#c3c2b4', 0, 62, B, 9); R('#8e8d80', 0, 71, B, 2.5); L('#4a4f4e', 1, 0, 65, B, 65); L('#4a4f4e', 1, 0, 69, B, 69);
  R('rgba(70,60,54,.35)', 8, 84, 274, 48);
  for (let x = 63; x < 260; x += 57.500) R('#8e8b80', x, 88, 2.2, 44);
  // Gleise
  for (const [a, b, y] of [[150, 372, 250], [20, 392, 347], [16, 160, 441], [16, B, 541], [16, B, 551]]) { for (let x = a; x < b; x += 4) R('#6e6455', x, y - 2.6, 1.7, 5.2); L('#4b4f50', .9, a, y - 1.6, b, y - 1.6); L('#4b4f50', .9, a, y + 1.6, b, y + 1.6); }
  // Schornsteine hinter den Hallen
  rohr(24, 196, 5, 62, '#b9a796'); rohr(372, 202, 4.5, 66, '#aeb6b6'); rohr(300, 398, 4.5, 58, '#b3aba0'); rohr(330, 398, 4.500, 58, '#b3aba0'); rohr(24, 304, 4.5, 50, '#b3aba0');
  for (const k of ['sinter', 'stahlwerk', 'gb', 'strang', 'bb', 'kw', 'zn', 'fb', 'bahn']) halle(HAUS[k]);
  // Kraftwerk mit Gasbehälter und Fackel, daneben der Elektroofen oder sein freier Bauplatz
  rohr(174, 672, 5.5, 44, '#b9b3a6'); rohr(196, 700, 2, 52, '#8b9699'); R('#7e8b8c', 100, 632, 34, 38); R('#a9b5b4', 100, 624, 34, 10); halle(HAUS.kraft); rohr(40, 700, 27, 46, '#8fa3a6'); E('#7d9094', 40, 654, 27, 10.8);
  bauplatz = !W.da('eaf');
  if (bauplatz) { R('#97917b', 226, 652, 160, 50); g.setLineDash([5, 4]); g.strokeStyle = '#e8e2c8'; g.lineWidth = 1.4; g.strokeRect(228, 654, 156, 46); g.setLineDash([]); E('#7d735c', 352, 690, 20, 7); E('#8c8168', 349, 687, 13, 5); }
  else { halle(HAUS.eaf); R('#7f988f', 262, 620, 40, 40); R('#a3bbb2', 262, 610, 40, 12); for (const x of [356, 370, 384]) { R('#5d6e73', x - 5, 684, 11, 15); R('#8fa0a3', x - 5, 679, 11, 6); L('#c9b28a', 2, x, 679, x, 668); } for (const [x, y] of [[352, 676], [390, 676]]) L('#5b676a', 1.6, x, 700, x, 652); L('#5b676a', 1.4, 350, 654, 392, 654); }
  R('#93a0a3', 340, 116, 40, 34); R('#b4c0c1', 340, 104, 40, 12); // Konverterturm
  R('#8c969b', 214, 420, 24, 36); R('#c3cace', 214, 408, 24, 12); // Kühlturm der Verzinkung
  // Breitband: offene Front, man sieht das glühende Band
  R('#28373d', 14, 408, 372, 9);
  // Hochofen
  for (const x of [232, 248, 264]) { rohr(x, 234, 7, 58, '#a7a294'); E('#8f8a7d', x, 176, 7, 6); }
  L('#7a6a5e', 5, 186, 152, 262, 170); L('#a48f80', 2, 186, 150, 262, 168);
  halle(HAUS.hochofen);
  const o = g.createLinearGradient(166, 0, 204, 0); o.addColorStop(0, '#6b5348'); o.addColorStop(.35, '#a07b68'); o.addColorStop(1, '#4e3c35'); g.fillStyle = o;
  g.beginPath(); g.moveTo(170, 194); g.lineTo(168, 182); g.lineTo(177, 152); g.lineTo(193, 152); g.lineTo(202, 182); g.lineTo(200, 194); g.fill();
  R('#4e3c35', 166, 180, 38, 2.6); R('#4e3c35', 172, 164, 26, 2); R('#7b8588', 178, 142, 14, 11); R('#5c676b', 181, 134, 8, 9);
  for (const x of [174, 196]) L('#7a6a5e', 2.5, x < 185 ? 180 : 190, 150, x, 138, 185, 134);
  // Strangguss-Vorfeld und Kühlbecken
  R('#928f80', 222, 292, 72, 42);
  R('#c9cabf', 136, 292, 76, 40); R('#3f7378', 139, 295, 70, 34); L('#c9cabf', 2, 174, 295, 174, 329);
  g.fillStyle = '#b8bbb2'; g.beginPath(); g.moveTo(112, 328); g.quadraticCurveTo(118, 305, 115, 280); g.lineTo(131, 280); g.quadraticCurveTo(128, 305, 134, 328); g.fill(); E('#6d7674', 123, 280, 8, 2.6); P('rgba(0,0,0,.14)', 124, 280, 131, 280, 128, 305, 134, 328, 124, 328);
  // Versandhof mit Stellplätzen
  R('#96948a', 12, 562, 270, 52); for (let j = 0; j < 2; j++) for (let i = 0; i < 13; i++) { g.strokeStyle = 'rgba(240,238,220,.5)'; g.lineWidth = .7; g.strokeRect(15 + i * 20, 571 + j * 20, 17, 14); }
  // Übergabeturm der Bänder und Brücken
  const steg = (x1, y1, x2, y2) => { L('rgba(24,34,34,.22)', 5, x1 + 5, y1 + 10, x2 + 5, y2 + 14); L('#5b676a', 6, x1, y1, x2, y2); L('#94a2a3', 3.4, x1, y1 - 1, x2, y2 - 1); for (let i = .2; i < 1; i += .3) L('#5b676a', 1, x1 + (x2 - x1) * i, y1 + (y2 - y1) * i + 2, x1 + (x2 - x1) * i, y1 + (y2 - y1) * i + 13); };
  steg(86, 132, 62, 172); steg(112, 134, 124, 158); steg(98, 180, 124, 162); steg(124, 156, 180, 140);
  R('#7e8b8c', 115, 158, 18, 20); R('#a9b5b4', 115, 149, 18, 9);
  g = alt;
}

/* ---------- Bewegtes ---------- */
const hell = () => { const h = W.S.t / 60 % 24; return Math.max(0, Math.min(1, h < 12 ? (h - 5.5) / 2.2 : (20 - h) / 2.2)); };
function schiff(u, x, t) {
  const y = 44 + Math.sin(t / 900) * .6, r = D.ROHSTOFF[u.mat].farbe, voll = u.t / u.voll;
  P('rgba(20,50,54,.35)', x - 6, y + 13, x + 142, y + 13, x + 136, y + 17, x, y + 17);
  P('#3b3230', x - 8, y, x + 140, y, x + 132, y + 13, x, y + 13); R('#8f3b2c', x - 1, y + 10, 134, 3); R('#59605f', x, y - 5, 106, 6);
  for (let i = 0; i < 4; i++) { R('#2a2f2f', x + 3 + i * 26, y - 4, 23, 5); const f = Math.max(0, Math.min(1, voll * 4 - i)); if (f > 0) { g.fillStyle = r; g.beginPath(); g.moveTo(x + 3 + i * 26, y + 1); g.quadraticCurveTo(x + 14.5 + i * 26, y - 9 * f - 1, x + 26 + i * 26, y + 1); g.fill(); } }
  R('#e8e6da', x + 111, y - 14, 20, 14); R('#33474d', x + 113, y - 11, 16, 4); R('#c9c6b6', x + 109, y - 16, 24, 2.5);
}
function haufen(k, [x, y]) {
  const r = D.ROHSTOFF[k], f = Math.min(1, W.S.lager[k] / r.platz); if (f < .004) return; const b = 8 + 20 * Math.sqrt(f), h = 6 + 25 * Math.sqrt(f);
  g.fillStyle = r.farbe; g.beginPath(); g.moveTo(x - b, y); g.quadraticCurveTo(x - b * .3, y - h * 1.1, x, y - h); g.quadraticCurveTo(x + b * .4, y - h, x + b, y); g.ellipse(x, y, b, 4, 0, 0, Math.PI); g.fill();
  g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x - b, y); g.quadraticCurveTo(x - b * .3, y - h * 1.1, x, y - h); g.lineTo(x - b * .3, y + 3); g.fill();
}
function kran(t) {
  const n = W.S.ausbau.kran ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const lauf = W.S.kranLauf, s = lauf ? Math.sin(t / 1500 + i * 2) : .6, x = 110 + i * 60 + (lauf ? Math.sin(t / 7000) * 26 : 0), ky = 58 + s * 32;
    P('rgba(24,34,34,.25)', x + 6, 82, x + 26, 78, x + 26, 124, x + 12, 126);
    for (const q of [-16, 16]) { L('#8a4415', 3.4, x + q, 78, x + q * .55, 46); L('#8a4415', 3.4, x + q, 118, x + q * .55, 84); R('#2b3335', x + q - 5, 76, 10, 3); R('#2b3335', x + q - 5, 116, 10, 3); }
    L('#c96a25', 4, x - 12, 47, x + 12, 47); L('#c96a25', 4, x - 12, 85, x + 12, 85);
    for (const q of [-5, 5]) L('#e08334', 2.6, x + q, 14, x + q, 112); for (let y = 18; y < 110; y += 8) L('#c96a25', 1, x - 5, y, x + 5, y + 8);
    R('#f0efe4', x - 5, ky - 4, 10, 7); L('#222', .8, x, ky, x, ky + 9); P('#3a4042', x - 5, ky + 13, x, ky + 8, x + 5, ky + 13, x + 2, ky + 17, x - 2, ky + 17);
  }
}
const ZUGFARBE = '#c8452e';
function zug(k, leucht) {
  if (!k.linie || k.linie === 'null') return; const [a, b, y] = GLEIS[k.linie], f = k.rest > 0 && !k.wechsel ? 1 - Math.max(0, k.rest) / k.fahrt : 1, von = k.rest > 0 && !k.wechsel ? k.seite : 1 - k.seite, p = von ? 1 - f : f, x = a + (b - a) * p, r = b > a ? 1 : -1;
  const n = k.linie === 'roheisen' ? 1 : k.linie === 'versand' ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const wx = x - r * (17 + i * 19), id = k.last[i];
    if (!leucht) R('#2b3335', wx - 8, y - 5, 16, 3.6);
    if (k.linie === 'roheisen') { const pf = W.S.pfannen.find((q) => q.id === id); if (!leucht) { E('#4b4744', wx, y - 9, 9.5, 5); E('#6c655f', wx, y - 10.5, 7, 2.6); } if (pf && pf.voll) glut(wx, y - 13, 5, leucht); continue; }
    const l = id && W.S.lose.find((q) => q.id === id); if (!l) continue;
    if (k.linie === 'brammen') { if (!leucht) { R(l.warm ? '#c4562d' : '#5d5a58', wx - 7, y - 8, 14, 3); R(l.warm ? '#df7038' : '#75716e', wx - 7, y - 11, 14, 3); } else if (l.warm) glut(wx, y - 8, 7, true); }
    else if (!leucht) ware(l, wx, y - 5);
  }
  if (leucht) return; R('#20292b', x - 9, y - 4, 18, 3); R(ZUGFARBE, x - 9, y - 12, 18, 8.500); R('#efeade', x - 3.5, y - 16, 7, 6); R('#2c3f45', x - 2.5, y - 14.5, 5, 3); R('#efeade', x - 9, y - 8, 18, 1.4);
  if (k.id > 3 || true) { g.fillStyle = '#fff'; g.font = '700 6px "Barlow Semi Condensed",sans-serif'; g.textAlign = 'center'; }
}
function ware(l, x, y) { const p = D.PRODUKT[l.prod], c = l.farbe || p.farbe; if (p.wege[0] === 'gb') { R(dunkler(c, .7), x - 8, y - 2, 16, 2); R(c, x - 8, y - 5, 16, 3); } else { E(dunkler(c, .75), x + 1, y - 4.5, 5, 5); E(c, x - 1, y - 4.5, 5, 5); E('#262e30', x - 1, y - 4.5, 2, 2); } }
function glut(x, y, r, stark) { const v = g.createRadialGradient(x, y, 0, x, y, r * (stark ? 3.4 : 1.2)); v.addColorStop(0, stark ? 'rgba(255,214,120,.95)' : '#ffcf6b'); v.addColorStop(.3, 'rgba(255,128,38,.7)'); v.addColorStop(1, 'rgba(255,80,10,0)'); g.fillStyle = v; g.beginPath(); g.arc(x, y, r * (stark ? 3.4 : 1.2), 0, 7); g.fill(); }

const QUELLE = [['sinter', 24, 132, '#cfc6b8'], ['stahlwerk', 372, 134, '#d8d2c6'], ['bb', 300, 338, '#e3e3de'], ['bb', 330, 338, '#e3e3de'], ['gb', 24, 252, '#e3e3de'], ['wasser', 123, 279, '#f2f5f4'], ['hochofen', 185, 132, '#d9d4c8'], ['kraft', 174, 626, '#dfe2df'], ['eaf', 282, 610, '#d2c6b4']];
function rauchen(dt) {
  for (const [id, x, y, c] of QUELLE) if (W.laeuft(id) && Math.random() < dt * (id === 'wasser' ? 5 : 3)) rauch.push({ x: x + Math.random() * 3 - 1.5, y, r: id === 'wasser' ? 5 : 2.4, c, a: id === 'wasser' ? .4 : .5 });
  for (const p of rauch) { p.y -= dt * 7; p.x += dt * (4 + p.r * .35); p.r += dt * 2; p.a -= dt * .085; } rauch = rauch.filter((p) => p.a > 0);
}

function zeichne(jetzt) {
  const S = W.S, dt = Math.min(.1, (jetzt - letzt) / 1000); letzt = jetzt; const t = jetzt, licht = hell(), an = S.tempo > 0 && !pause;
  if (bauplatz === W.da('eaf')) festes(); // Bauplatz bebaut oder neues Spiel
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fest, 0, 0); g.setTransform(mass, 0, 0, mass, 0, 0);
  // Wellen, tiefer oder höher je nach Pegel
  g.globalAlpha = .3; for (let i = 0; i < 16; i++) { const y = 5 + (i * 13) % 56, x = (i * 67 + t * .004 * (1 + i % 3)) % 440 - 30; L('#cfe3df', .9, x, y, x + 16 + i % 4 * 5, y); } g.globalAlpha = 1;
  const ph = Math.max(0, (520 - S.pegel) / 60); R('#9d8f74', 0, 62 - ph, B, ph);
  const s = W.schiff(); if (s) schiff(s, 44, t); const kommt = S.unterwegs.filter((u) => u.da && !u.bahn && u !== s); kommt.slice(0, 1).forEach((u) => schiff(u, 232, t));
  for (const k in HAUFEN) haufen(k, HAUFEN[k]);
  kran(an ? t : 0);
  // Fördergut auf den Brücken
  const lb = S.bandLauf || {}; const gut = (x1, y1, x2, y2, c) => { for (let i = 0; i < 5; i++) { const f = (i / 5 + (an ? t / 2600 : 0)) % 1; E(c, x1 + (x2 - x1) * f, y1 + (y2 - y1) * f - 1.5, 2, 1.4); } };
  if (lb.erz) gut(86, 132, 62, 172, '#7a3f2c'); if (lb.koks) { const c = D.ROHSTOFF[lb.was || 'koks'].farbe; gut(112, 134, 124, 158, c); gut(124, 156, 180, 140, c); } if (lb.sinter) gut(98, 180, 124, 162, '#5c4236');
  // Brammen und Becken
  W.lose('blager').slice(0, 24).forEach((l, i) => { const x = 226 + i % 4 * 17, y = 329 - Math.floor(i / 4) * 8; R(l.warm ? '#a34a2a' : '#54504d', x, y - 3, 15, 3.4); R(l.warm ? '#d2693a' : '#77726d', x, y - 7, 15, 4); });
  W.lose('becken').slice(0, 16).forEach((l, i) => { const x = 142 + i % 8 * 8.6, y = 310 + Math.floor(i / 8) * 17; const f = l.rest / l.gesamt; R(`rgb(${90 + f * 130},${88 + f * 5},${88 - f * 40})`, x, y - 11, 6, 13); });
  W.lose('haube').slice(0, 6).forEach((l, i) => { R('#6b7476', 226 + i * 11, 283, 9, 7); R('#8d989a', 226 + i * 11, 278, 9, 5); });
  // Fertige Ware
  S.lose.filter((l) => l.geprueft && l.pos === 'fertig').slice(0, 26).forEach((l, i) => { const x = 24 + i % 13 * 20, y = 582 + Math.floor(i / 13) * 20; E('rgba(20,30,30,.25)', x + 1, y + 1, 9, 2.5); ware(l, x, y); if (!l.gut) { L('#c22f1c', 1.6, x - 5, y - 10, x + 5, y); L('#c22f1c', 1.6, x + 5, y - 10, x - 5, y); } });
  W.S.lose.filter((l) => l.ort === 'bb' && l.pos === 'fertig' && !l.geprueft).slice(0, 8).forEach((l, i) => ware(l, 14 + i * 13, 437));
  for (const k of S.loks) zug(k, false);
  S.pfannen.filter((p) => p.ort === 'ho').forEach((p, i) => { E('#4b4744', 156 + i * 13, 243, 6, 4); });
  if (dt) rauchen(an ? dt : 0);
  for (const p of rauch) { g.globalAlpha = p.a; E(p.c, p.x, p.y, p.r); } g.globalAlpha = 1;

  const gz = 653 + (1 - Math.min(1, S.gas / W.GASPLATZ)) * 34; R('#5d7074', 64, 656, 1.6, 40); R('#f2c230', 61, gz, 7, 3); // Zeiger am Gasbehälter
  // Nacht
  if (licht < 1) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1 - licht; R('#56688f', 0, 0, B, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  const nacht = 1 - licht;
  if (nacht > .1) for (const k in HAUS) if (k !== 'bb' && W.da(k)) for (const [x, y] of fenster(HAUS[k])) if ((x * 7 + y) % 5 > 1) R(W.steht(k) ? `rgba(120,150,190,${nacht * .35})` : `rgba(255,222,150,${nacht * .85})`, x, y, 5, 3.4);
  // Glut
  g.globalCompositeOperation = 'lighter'; const fl = .85 + Math.sin(t / 90) * .06 + Math.sin(t / 37) * .05;
  if (S.abstich && !(S.abstich.bohrt > 0)) { g.globalAlpha = fl; glut(186, 232, 9, true); glut(172, 234, 5, true); }
  g.globalAlpha = (.35 + nacht * .5) * (S.ofen.rate > 0 ? 1 : .15); glut(185, 192, 7, true);
  if (nacht > .1) for (const [x, y] of LAMPEN) { const v = g.createRadialGradient(x, y, 0, x, y, 26); v.addColorStop(0, `rgba(255,214,140,${nacht * .34})`); v.addColorStop(1, 'rgba(255,200,120,0)'); g.globalAlpha = 1; g.fillStyle = v; g.fillRect(x - 26, y - 26, 52, 52); R(`rgba(255,240,205,${nacht})`, x - 1, y - 1, 2, 2); }
  const sw = W.inArbeit('stahlwerk'); if (sw && !W.steht('stahlwerk')) { g.globalAlpha = fl * (.5 + nacht * .5); glut(360, 100, 9, true); glut(330, 226, 5, true); }
  if (S.energie.fackel > 0) { g.globalAlpha = fl; glut(196, 643 + Math.sin(t / 70), 4 + Math.min(4, S.energie.fackel / 20), true); }
  if (W.laeuft('eaf')) { const b = Math.sin(t / 31) * Math.sin(t / 53); g.globalAlpha = .45 + b * .4; glut(282, 616, 9, true); E('rgba(190,215,255,.7)', 282, 640, 7 + b * 4, 5); }
  if (W.laeuft('strang')) { g.globalAlpha = .7 * fl; glut(300, 326, 6, true); }
  if (W.laeuft('sinter')) { g.globalAlpha = .5; glut(94, 220, 5, true); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const bb = W.inArbeit('bb'); if (bb && !W.steht('bb')) { const f = 1 - bb.rest, k = Math.min(1, f * 1.25), x0 = 384 - 370 * k, x1 = Math.min(384, x0 + 190), v = g.createLinearGradient(x0, 0, x1, 0); v.addColorStop(0, '#b43a1c'); v.addColorStop(.5, '#ff8a35'); v.addColorStop(1, '#ffd98a'); g.fillStyle = v; g.fillRect(x0, 411.5, x1 - x0, 3); }
  for (const k of S.loks) zug(k, true);

  // Namen auf den Dächern, danach die Zustandszeichen
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '700 12.5px "Barlow Semi Condensed",sans-serif';
  const farbe = nacht > .5 ? '#f3f1e2' : TINTE;
  const name = (s, x, y) => { g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = nacht > .5 ? 'rgba(20,32,44,.75)' : 'rgba(240,240,225,.6)'; g.strokeText(s, x, y); g.fillStyle = farbe; g.fillText(s, x, y); };
  for (const k in HAUS) { const a = HAUS[k]; if (W.da(k)) name(a.text, a.x + 5, a.y - a.h - a.d / 2 + 2); }
  if (!W.da('eaf')) name('Bauplatz', 236, 666); name('Gas', 31, 655);
  name('Hafen', 294, 92); name('Kühlbecken', 140, 284); name('Bänder', 106, 192);
  g.font = '500 10.500px "Barlow Semi Condensed",sans-serif'; name(`Pegel ${Math.round(S.pegel)} cm`, 294, 107);
  g.textAlign = 'center';
  for (const id in D.ANLAGE) { const z = W.da(id) && zeichen(id); if (!z) continue; const a = HAUS[id], [x, y] = MARKE[id] || [a.x + a.b - 11, a.y - a.h - a.d / 2 + 2], [text, c, f, blink] = z; const r = 8.500 + (blink ? Math.sin(t / 220) * 1.2 : 0); E('rgba(255,255,255,.9)', x, y, r + 1.6); E(c, x, y, r); g.fillStyle = f; g.font = '700 12px "Barlow Semi Condensed",sans-serif'; g.fillText(text, x, y + .8); }
}
function zeichen(id) {
  const S = W.S, s = S.still[id];
  if (s && s.phase !== 'geplant') return s.phase === 'sperren' || s.phase === 'bereit' ? ['?', '#f2c230', '#2a2200', true] : ['S', '#f2c230', '#2a2200'];
  if (S.stoer[id]) return ['!', '#c22f1c', '#fff', true];
  if (id === 'hochofen' && S.ofen.herd > 400) return ['!', '#c22f1c', '#fff', true];
  if (s) return ['S', '#fff', '#444'];
  return null;
}
let pause = false;
window.Bild = {
  B, H, FLAECHE,
  start(c) { cv = c; g = cv.getContext('2d'); },
  passe(breite) { const dpr = Math.min(2.5, devicePixelRatio || 1); mass = breite / B * dpr; cv.width = Math.round(breite * dpr); cv.height = Math.round(H * breite / B * dpr); cv.style.width = breite + 'px'; cv.style.height = H * breite / B + 'px'; festes(); },
  zeichne, set pause(v) { pause = v; },
  treffer(x, y) { let best = null; for (const [id, [a, b, c, d]] of Object.entries(FLAECHE)) if (x >= a && x <= a + c && y >= b && y <= b + d) best = id; return best; },
};
})();
