/* Schnittbilder: was in der Anlage gerade passiert. Jedes Bild ist 360 x 170 Einheiten groß und zeigt echte Werte. */
(function () {
'use strict';
const W = Werk, D = Daten; let g, t;
const R = (c, x, y, b, h) => { g.fillStyle = c; g.fillRect(x, y, b, h); };
const P = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const L = (c, b, ...p) => { g.strokeStyle = c; g.lineWidth = b; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const E = (c, x, y, a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b == null ? a : b, 0, 0, 7); g.fill(); };
const T = (s, x, y, a = 'left', c = '#c4d3d2') => { g.fillStyle = c; g.font = '500 12px "Barlow Semi Condensed",sans-serif'; g.textAlign = a; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
/** Glühfarbe zu einer Temperatur */
const glut = (c) => { const S = [[500, 62, 58, 58], [650, 104, 36, 26], [800, 178, 48, 22], [950, 232, 92, 30], [1100, 252, 148, 52], [1250, 255, 200, 104], [1450, 255, 236, 176], [1650, 255, 252, 236]]; let i = 0; while (i < S.length - 2 && c > S[i + 1][0]) i++; const f = Math.max(0, Math.min(1, (c - S[i][0]) / (S[i + 1][0] - S[i][0]))); return `rgb(${[1, 2, 3].map((k) => Math.round(S[i][k] + (S[i + 1][k] - S[i][k]) * f)).join()})`; };
const schein = (x, y, r, a = .5) => { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, `rgba(255,150,50,${a})`); v.addColorStop(1, 'rgba(255,90,10,0)'); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); };
function rolle(x, y, r, an, richt = 1, c = '#9fb0b3') { E('#5d6e73', x, y, r); E(c, x, y, r - 1.6); const w = an ? t / 260 * richt * 12 / r : 0; L('#4c5c61', 1.4, x - Math.cos(w) * r * .7, y - Math.sin(w) * r * .7, x + Math.cos(w) * r * .7, y + Math.sin(w) * r * .7); E('#4c5c61', x, y, r * .22); }
const wanke = (a, b, f = 1) => a + Math.sin(t / 300 * f) * b;

const BILD = {
  hafen(S) {
    R('#3d6d70', 0, 122, 250, 48); R('#7f8680', 250, 104, 110, 66); const s = W.schiff();
    if (s) { P('#443a37', 12, 108, 214, 108, 202, 140, 26, 140); R('#8f3b2c', 24, 134, 180, 6); const f = s.t / s.voll; for (let i = 0; i < 4; i++) { const k = Math.max(0, Math.min(1, f * 4 - i)); R('#23292a', 26 + i * 40, 108, 36, 22); R(D.ROHSTOFF[s.mat].farbe, 26 + i * 40, 130 - 24 * k, 36, 24 * k); } T(`${D.ROHSTOFF[s.mat].name}: noch ${Math.round(s.t)} t im Schiff`, 12, 160, 'left', '#e8f1f0'); } else T('Kein Schiff am Kai', 12, 160, 'left', '#e8f1f0');
    L('#d9762b', 6, 40, 34, 350, 34); L('#a4541f', 5, 262, 34, 256, 106); L('#a4541f', 5, 316, 34, 322, 106); const x = S.kranLauf ? 150 + Math.sin(t / 1300) * 130 : 285, z = S.kranLauf ? 52 + Math.max(0, Math.cos(t / 1300 * 2 + 3)) * 36 : 50;
    L('#cfd8d6', 1, x, 34, x, z); R('#eee9db', x - 9, 26, 18, 10); P('#8c999a', x - 13, z + 12, x, z, x + 13, z + 12, x + 5, z + 21, x - 5, z + 21);
  },
  baender(S) {
    const b = S.bandLauf || {}; [['Erz zum Sinter', b.erz, '#8c4a35', S.bunker.feinerz, 1600], [b.was === 'pellets' ? 'Pellets zum Hochofen' : 'Koks zum Hochofen', b.koks, D.ROHSTOFF[b.was || 'koks'].farbe, b.was === 'pellets' ? S.bunker.pellets : S.bunker.koks, b.was === 'pellets' ? 1000 : 650], ['Sinter zum Hochofen', b.sinter, '#6b4a3c', S.bunker.sinter, 1800]].forEach(([n, an, c, v, m], i) => {
      const y = 38 + i * 50; T(n, 10, y - 12); L('#2d3b3f', 9, 14, y + 6, 262, y + 6); L('#76868a', 3, 14, y + 1, 262, y + 1); for (let k = 0; k < 9; k++) rolle(18 + k * 30, y + 7, 4.500, an);
      if (an) for (let k = 0; k < 24; k++) { const x = 14 + (k * 10.4 + t / 22) % 248; E(c, x, y - 2 - k % 3, 5, 3.4); }
      R('#2d3b3f', 280, y - 22, 66, 34); R(c, 282, y + 10 - 30 * Math.min(1, v / m), 62, 30 * Math.min(1, v / m)); T(`${Math.round(v)} t`, 313, y - 3, 'center', '#fff');
    });
  },
  sinter(S) {
    const w = W.sinterWerte(), an = W.laeuft('sinter'), x0 = 30, x1 = 320, y = 62, h = 44, d = Math.min(1.12, w.durch / 100);
    P('#6d4a3a', x0, y, x1, y, x1, y + h, x0, y + h); // Mischung
    if (an) { g.save(); g.beginPath(); g.rect(x0, y, x1 - x0, h); g.clip(); const L2 = (x1 - x0) * d; P('#4f4645', x0, y, x1 + 60, y, x1 + 60, y + h, x0 + L2, y + h); const v = g.createLinearGradient(0, 0, 14, -6); for (let i = 0; i < 26; i++) { const f = i / 25; E(`rgba(255,${120 + wanke(0, 30, 1 + i % 3)},30,.75)`, x0 + L2 * f, y + h * f, 11, 5); } g.restore(); schein(x0 + 6, y - 4, 40, .5); }
    R('#8a5b48', 16, 18, 26, 26); T('Zündung', 48, 32); for (let i = 0; i < 9; i++) { R('#33454a', x0 + i * 32.500, y + h + 8, 26, 22); L('#54666b', 1, x0 + 13 + i * 32.5, y + h + 30, x0 + 13 + i * 32.500, y + h + 40); }
    for (let i = 0; i < 20; i++) R('#8b9a9d', x0 + (i * 15 + (an ? t / 60 : 0)) % 290, y + h, 11, 4); rolle(22, y + h + 6, 9, an); rolle(328, y + h + 6, 9, an);
    T(`Durchbrand bei ${Math.round(w.durch)} % der Länge`, 30, 162);
  },
  hochofen(S) {
    const o = S.ofen, x = 110, an = o.rate > 0;
    g.save(); g.beginPath(); g.moveTo(x - 18, 14); g.lineTo(x + 18, 14); g.lineTo(x + 42, 88); g.lineTo(x + 42, 98); g.lineTo(x + 34, 116); g.lineTo(x + 34, 152); g.lineTo(x - 34, 152); g.lineTo(x - 34, 116); g.lineTo(x - 42, 98); g.lineTo(x - 42, 88); g.closePath(); g.fillStyle = '#6b3f31'; g.fill(); g.clip();
    const v = g.createLinearGradient(0, 14, 0, 116); v.addColorStop(0, 'rgba(60,40,36,0)'); v.addColorStop(.6, 'rgba(220,90,30,.75)'); v.addColorStop(1, glut(o.tm)); const vs = an && o.haengt <= 0 ? t / 160 % 16 : 0; for (let i = -1; i < 7; i++) { R('#2e2c2f', x - 45, 14 + i * 16 + vs, 90, 8); R('#7b4b3b', x - 45, 22 + i * 16 + vs, 90, 8); } g.fillStyle = v; g.fillRect(x - 45, 14, 90, 102);
    R('#3a2a27', x - 34, 112, 68, 40); const f = Math.min(1, o.herd / 520) * 36; R(glut(o.tm - 60), x - 34, 152 - f, 68, f); R('#d88a4a', x - 34, 152 - f - 3, 68, 3); g.restore();
    L('#8b7466', 4, x - 20, 12, x - 45, 88, x - 45, 99, x - 37, 117, x - 37, 154, x + 37, 154, x + 37, 117, x + 45, 99, x + 45, 88, x + 20, 12);
    for (const s of [-1, 1]) { L('#b88a60', 5, x + s * 60, 108, x + s * 38, 108); if (an) schein(x + s * 34, 108, 20, .8); } T('Wind', x - 98, 104);
    const p = S.abstich && S.pfannen.find((q) => q.id === S.abstich.p), fl = p && !(S.abstich.bohrt > 0); if (fl) { L(glut(o.tm), 5, x + 38, 146, 204, 150, 214, 156); schein(200, 150, 40, .6); }
    E('#58514c', 236, 158, 34, 11); if (p) { E(glut(o.tm - 80), 236, 152, 22 * Math.max(.1, p.t / W.EISEN), 4); T(`Pfanne ${Math.round(p.t)} t`, 236, 136, 'center'); } else T('kein Pfannenwagen', 236, 140, 'center', '#ffb09c');
    T('Silizium', 282, 30); T('Roheisen', 282, 64); T('Druckverlust', 282, 98); const z = (s, y) => { g.font = '700 17px "Barlow Semi Condensed",sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(s, 282, y); }; z(`${o.si.toFixed(2)} %`.replace('.', ','), 47); z(`${Math.round(o.tm)} °C`, 81); z(`${o.druck.toFixed(2)} bar`.replace('.', ','), 115);
    T(`Herd ${Math.round(o.herd)} t`, x, 167, 'center');
  },
  stahlwerk(S, l) {
    const an = l && W.laeuft('stahlwerk'), f = l ? 1 - l.rest / l.gesamt : 0, x = 98, y = 92; g.save(); g.translate(x, y); if (!an) g.rotate(-.35); else if (f > .9) g.rotate(-1.2 * (f - .9) * 10);
    P('#77655a', -46, -44, 46, -44, 52, -10, 52, 36, 34, 58, -34, 58, -52, 36, -52, -10); P('#3a2b26', -30, -44, 30, -44, 40, -10, 40, 32, 26, 47, -26, 47, -40, 32, -40, -10); if (l) { P(glut(1350 + f * 320), -40, 6, 40, 6, 40, 32, 26, 47, -26, 47, -40, 32); for (let i = 0; i < 7; i++) E('#c9803c', -36 + i * 12, 5 + wanke(0, 2, 1 + i % 3), 7, 3); } E('#59696e', -54, 2, 8); E('#59696e', 54, 2, 8); g.restore();
    if (an && f < .75) { L('#aebdbf', 5, x, 0, x, 76); L('#e8f5ff', 2, x, 78, x, 94); const c = 1 - Math.max(0, f - .5) * 3; for (let i = 0; i < 9; i++) E(`rgba(255,${190 - i * 8},90,${.5 * c})`, x + wanke(0, 14, 2 + i * .7), 44 - i * 5, 15 - i, 9); schein(x, 34, 70, .5 * c); }
    T(l ? `Schmelze ${l.id}` : 'wartet auf ' + ({ eisen: 'Roheisen', schrott: 'Schrott', guss: 'den Strangguss' }[S.stahlWartet] || 'Arbeit'), 192, 30, 'left', '#fff'); if (l) { T(D.PRODUKT[l.prod].name, 192, 48); T(`Roheisen ${Math.round(l.eisen.tm)} °C, Si ${l.eisen.si.toFixed(2)} %`.replace('.', ','), 192, 66); R('#2d3f44', 192, 78, 140, 6); R('#f08a35', 192, 78, 140 * f, 6); }
    T(`${W.lose('stahlwerk', 'fertig').length} Pfannen warten auf Guss`, 192, 108); T(`${S.pfannen.filter((p) => p.ort === 'sw' && p.voll).length} Wagen Roheisen warten`, 192, 126);
  },
  strang(S, l) {
    const an = l && W.laeuft('strang'); P('#77655a', 40, 6, 100, 6, 94, 38, 46, 38); if (l) P(glut(1600), 45, 10 + 24 * (1 - l.rest / l.gesamt), 95, 10 + 24 * (1 - l.rest / l.gesamt), 93, 36, 47, 36); P('#8d7c70', 30, 50, 120, 50, 112, 66, 38, 66); if (l) { R(glut(1560), 36, 55, 78, 6); L(glut(1600), 4, 70, 38, 70, 52); L(glut(1580), 4, 88, 66, 88, 76); }
    R('#b06f3c', 72, 74, 8, 20); R('#b06f3c', 96, 74, 8, 20); const b = (r) => { g.beginPath(); g.moveTo(88, 78); g.arc(88 + 66, 92, 66, Math.PI, Math.PI / 2, true); g.lineTo(346, 158); }; g.lineCap = 'butt';
    if (l) { g.lineWidth = 15; const v = g.createLinearGradient(88, 80, 346, 158); v.addColorStop(0, glut(1500)); v.addColorStop(.35, glut(1100)); v.addColorStop(1, glut(860)); g.strokeStyle = v; b(); g.stroke(); g.lineWidth = 6; const u = g.createLinearGradient(88, 80, 250, 158); u.addColorStop(0, '#fffbe6'); u.addColorStop(1, 'rgba(255,220,130,0)'); g.strokeStyle = u; b(); g.stroke(); }
    for (let i = 0; i < 6; i++) { const a = Math.PI - i * .3; for (const r of [54, 78]) rolle(154 + Math.cos(a) * r, 92 + Math.sin(a) * r, 5, an); } for (let i = 0; i < 6; i++) { rolle(182 + i * 28, 145, 5, an); rolle(182 + i * 28, 171, 5, an, -1); }
    if (l) { const w = W.guss(l.prod, l); T(`Schmelze ${l.id}, ${D.PRODUKT[l.prod].name}`, 346, 24, 'right', '#fff'); T(`Überhitzung ${Math.round(l.w.U)} °C`, 346, 42, 'right'); R('#2d3f44', 206, 52, 140, 6); R('#f08a35', 206, 52, 140 * (1 - l.rest / l.gesamt), 6); } else T('wartet auf ' + ({ stahl: 'Stahl', platz: 'Platz im Brammenlager', becken: 'Platz im Kühlbecken' }[S.gussWartet] || 'Arbeit'), 346, 24, 'right', '#fff');
    T(`Brammenlager ${W.lose('blager').length} von ${W.brammenPlatz()}`, 346, 78, 'right');
  },
  wasser(S) {
    const w = S.becken; R('#c1c5ba', 14, 66, 214, 96); R(`rgb(${40 + w * 1.6},${120 - w * .4},${132 - w})`, 20, 80, 202, 76); for (let i = 0; i < 5; i++) L('rgba(220,240,240,.35)', 1.5, 30 + i * 38 + wanke(0, 4, 1 + i * .2), 84 + i % 2 * 5, 48 + i * 38, 84 + i % 2 * 5);
    W.lose('becken').slice(0, 9).forEach((l, i) => { const f = l.rest / l.gesamt; R(glut(300 + f * 600), 26 + i * 21.5, 96, 15, 52); if (f > .3) for (let k = 0; k < 3; k++) E(`rgba(240,248,248,${.22 * f})`, 33 + i * 21.5 + wanke(0, 3, 1 + k), 74 - k * 12, 9); });
    g.fillStyle = '#aab1a8'; g.beginPath(); g.moveTo(256, 160); g.quadraticCurveTo(276, 110, 266, 44); g.lineTo(334, 44); g.quadraticCurveTo(324, 110, 344, 160); g.fill(); if (W.laeuft('wasser') && !(S.stoer.wasser)) for (let i = 0; i < 5; i++) E('rgba(240,246,245,.3)', 300 + wanke(0, 8, .4 + i * .2), 36 - i * 8, 20 + i * 3);
    T(`Beckenwasser ${Math.round(w)} °C`, 14, 24, 'left', '#fff'); T(`Kühlwirkung ${Math.round(W.kuehlkraft() * 100)} %`, 14, 42); T(`${W.lose('becken').length} Brammen im Becken, ${W.lose('haube').length} unter der Haube`, 14, 58);
  },
  bb(S, l) {
    const an = l && W.laeuft('bb'), y = 96, f = l ? 1 - l.rest : 0; const w = l ? W.breitband(l.prod) : null; R('#6b5145', 6, 66, 50, 46); if (an) { R(glut(1200), 12, 84, 38, 12); schein(50, 92, 34, .5); }
    if (an) { const v = g.createLinearGradient(56, 0, 330, 0); v.addColorStop(0, glut(1180)); v.addColorStop(.45, glut(w.ET + 40)); v.addColorStop(.58, glut(w.ET)); v.addColorStop(1, glut(w.HT)); g.fillStyle = v; P(v, 56, y - 6, 90, y - 6, 100, y - 3, 200, y - 1.5, 322, y - 1.5, 322, y + 1.500, 200, y + 1.5, 100, y + 3, 56, y + 6); }
    for (let i = 0; i < 6; i++) { const x = 78 + i * 20; R('#46575c', x - 8, y - 36, 16, 72); rolle(x, y - 9 - (i ? 0 : 1.5), 7, an); rolle(x, y + 9 + (i ? 0 : 1.5), 7, an, -1); rolle(x, y - 25, 9, an, -1); rolle(x, y + 25, 9, an); }
    for (let i = 0; i < 9; i++) { const x = 204 + i * 12; R('#5a7378', x - 3, y - 26, 6, 9); if (an && l && S.rez.bb[l.prod].kuehl / 100 * 9 > i) for (let k = 0; k < 3; k++) L('rgba(170,220,235,.75)', 1, x - 2 + k * 2, y - 16 + (t / 12 + k * 5) % 6, x - 2 + k * 2, y - 4); }
    const r = 9 + f * 15; E(l ? glut(w.HT) : '#4c5b60', 332, y + r, r); E('#2b3a3f', 332, y + r, 7); if (w) { T(`${Math.round(w.ET)} °C`, 196, y + 44, 'center', '#fff'); T('fertig gewalzt', 196, y + 58, 'center'); T(`${Math.round(w.HT)} °C`, 322, 60, 'center', '#fff'); T('Haspel', 322, 46, 'center'); }
    kopf(l, 'bb');
  },
  gb(S, l) {
    const an = l && W.laeuft('gb'), f = l ? 1 - l.rest : 0, y = 100, w = l ? W.grobblech(l.prod) : null, x = 118; R('#46575c', x - 24, 28, 48, 142); const ph = Math.min(1, f / .7), hin = Math.sin(ph * 26) * 60 * (f < .7 ? 1 : 0) + (f >= .7 ? (f - .7) / .3 * 190 : 0), la = 40 + ph * 80, di = 13 - ph * 8;
    if (l) { const c = glut(1150 - ph * (1150 - w.ET) - Math.max(0, f - .75) * 1500); R(c, x - la / 2 + hin * .9, y - di / 2, la, di); if (an) schein(x + hin * .9, y, 60, .3); }
    rolle(x, y - di / 2 - 13, 13, an, Math.cos(ph * 26) > 0 ? 1 : -1); rolle(x, y + di / 2 + 13, 13, an, -1); rolle(x, y - di / 2 - 44, 19, an, -1); rolle(x, y + di / 2 + 44, 19, an);
    for (let i = 0; i < 14; i++) if (i < 3 || i > 5) rolle(14 + i * 25, y + 12, 5, an); for (let i = 0; i < 7; i++) { R('#5a7378', 206 + i * 20, y - 34, 12, 8); if (an && f > .72 && S.rez.gb[l.prod].acc > i * 12) for (let k = 0; k < 3; k++) L('rgba(170,220,235,.7)', 1.2, 208 + i * 20 + k * 4, y - 24, 208 + i * 20 + k * 4, y - 8); }
    if (w) { T(`fertig gewalzt mit ${Math.round(w.ET)} °C`, 352, 142, 'right', '#fff'); T(`kühlt mit ${w.KR.toFixed(1).replace('.', ',')} °C/s`, 352, 158, 'right'); } kopf(l, 'gb', 160);
  },
  kw(S, l) {
    const an = l && W.laeuft('kw'); R('#59696e', 10, 88, 96, 48); R('#7f8f4a', 14, 98, 88, 34); T('Beize', 58, 152, 'center'); if (l) { L(l.farbe || '#6d5a50', 3, 10, 84, 22, 112, 94, 112, 108, 84); L('#c2ced1', 2.500, 108, 84, 262, 84); }
    for (let i = 0; i < 5; i++) { const x = 130 + i * 26; R('#46575c', x - 10, 48, 20, 72); rolle(x, 77, 6, an); rolle(x, 91, 6, an, -1); rolle(x, 61, 9, an, -1); rolle(x, 107, 9, an); } T('Tandemstraße', 182, 136, 'center');
    if (l) { const w = W.kalt(l.prod, l); g.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * 2 - 1, k = w.PL > 0 ? q * q : 1 - q * q; g.lineTo(276 + i * 1.25, 84 + Math.sin(i * .9 + (an ? t / 200 : 0)) * k * Math.min(9, Math.abs(w.PL) * .5)); } g.strokeStyle = '#e3ebec'; g.lineWidth = 2; g.stroke(); T('Planheit quer', 314, 108, 'center'); T(`${w.PL > 0 ? '+' : ''}${Math.round(w.PL)} IU`, 314, 124, 'center', '#fff'); } kopf(l, 'kw');
  },
  zn(S, l) {
    const an = l && W.laeuft('zn'), w = l ? W.zink(l.prod) : null; R('#6b5145', 8, 56, 92, 62); if (an) { R(glut(w.GT), 12, 74, 84, 5); R(glut(w.GT), 12, 94, 84, 5); } T('Glühofen', 54, 134, 'center'); if (w) T(`${Math.round(w.GT)} °C`, 54, 150, 'center', '#fff');
    R('#5d6a6e', 128, 112, 110, 52); R('#c3cdd0', 133, 120, 100, 40); if (l) { L('#d9e0e2', 3, 100, 78, 116, 84, 172, 140, 184, 148, 194, 140, 194, 8); } rolle(184, 138, 12, an); for (const s of [-1, 1]) { P('#aab7ba', 194 + s * 6, 96, 194 + s * 26, 90, 194 + s * 26, 103, 194 + s * 6, 98); if (an) for (let i = 0; i < 3; i++) L('rgba(210,235,240,.6)', 1, 194 + s * 5, 97, 194 + s * 2, 100 + i * 5 + wanke(0, 1, 3 + i)); }
    T('Zink 460 °C', 244, 158); T('Abstreifdüse', 226, 88); if (w) { T(`${Math.round(w.ZN)} g/m²`, 226, 104, 'left', '#fff'); } kopf(l, 'zn', 206);
  },
  fb(S, l) {
    const an = l && W.laeuft('fb'), c = l && l.farbe || '#8b979b', w = l ? W.lack(l.prod) : null; L('#cfd8da', 3, 6, 84, 92, 84); R('#59696e', 48, 116, 54, 18); R(c, 51, 119, 48, 12); rolle(75, 98, 12, an, 1, c); rolle(75, 72, 10, an, -1); R('#6b5145', 122, 60, 150, 48); if (an) { R('rgba(255,130,40,.25)', 126, 64, 142, 40); for (let i = 0; i < 6; i++) L('rgba(255,190,120,.6)', 1.500, 138 + i * 24, 70 + wanke(0, 2, 2 + i), 144 + i * 24, 78); } if (l) L(c, 3.4, 78, 85, 304, 85); T('Ofen', 197, 124, 'center'); if (w) { T(`Metall ${Math.round(w.PMT)} °C`, 197, 140, 'center', '#fff'); T(`${Math.round(w.LS)} µm Lack`, 75, 152, 'center', '#fff'); }
    const f = l ? 1 - l.rest : 0, r = 12 + f * 18; E(l ? c : '#4c5b60', 318, 84 + r, r); E('#2b3a3f', 318, 84 + r, 8); if (l && l.ruest > 0) T('Farbwechsel', 346, 60, 'right', '#ffd27a'); kopf(l, 'fb');
  },
  kraft(S) {
    const e = S.energie, an = W.laeuft('kraft'), f = Math.min(1, S.gas / W.GASPLATZ); R('#55686d', 12, 26, 66, 128); R('#22343a', 17, 31, 56, 118); R('rgba(242,194,48,.35)', 17, 149 - 112 * f, 56, 112 * f); R('#c4d3d2', 15, 146 - 112 * f, 60, 5); T('Gasbehälter', 45, 168, 'center'); T(`${Math.round(f * 100)} %`, 45, 20, 'center', '#fff');
    L('#8a9a72', 5, 78, 140, 104, 140); R('#6b5145', 104, 46, 62, 108); R('#2a2320', 110, 52, 50, 96); if (an) { for (let i = 0; i < 6; i++) E(`rgba(${i % 2 ? '110,160,255' : '255,170,80'},.6)`, 118 + i * 7, 138 + wanke(0, 3, 1 + i * .3), 5, 9); schein(135, 130, 44, .6); } for (let i = 0; i < 4; i++) L('#9fb0b3', 3, 114, 66 + i * 15, 156, 66 + i * 15); T('Kessel', 135, 168, 'center');
    L('#dfe7e5', 4, 160, 60, 196, 60, 196, 84); P('#8fa0a3', 186, 88, 246, 70, 246, 124, 186, 106); for (let i = 0; i < 5; i++) { const x = 194 + i * 11, h = 10 + i * 3.2, w = an ? Math.sin(t / 60 + i) * h : h * .6; L('#46575c', 2.4, x, 97 - w, x, 97 + w); } T('Turbine', 216, 140, 'center'); L('#c4d3d2', 5, 246, 97, 262, 97); R('#c9762f', 262, 76, 48, 42); T('G', 286, 102, 'center', '#fff'); L('#f2c230', 2, 310, 90, 346, 90); T('Generator', 286, 140, 'center');
    T(`${Math.round(e.macht || 0)} MW erzeugt`, 350, 22, 'right', '#fff'); T(`${Math.round(e.braucht || 0)} MW gebraucht`, 350, 40, 'right'); T(`${Math.round(W.strompreis())} €/MWh`, 350, 58, 'right', W.teuer() ? '#ffb09c' : '#bfe6cf');
  },
  eaf(S, l) {
    if (!W.da('eaf')) { R('#97917b', 0, 128, 360, 48); L('#e8e2c8', 2, 60, 128, 60, 84, 300, 84, 300, 128); T('Freier Bauplatz', 180, 112, 'center', '#fff'); return; }
    const an = l && W.laeuft('eaf'), f = l ? 1 - l.rest / l.gesamt : 0, z = an ? 62 + f * 16 : 34; g.fillStyle = '#6b5145'; g.beginPath(); g.moveTo(42, 66); g.lineTo(214, 66); g.lineTo(208, 124); g.quadraticCurveTo(128, 172, 48, 124); g.fill(); g.fillStyle = '#251b18'; g.beginPath(); g.moveTo(54, 66); g.lineTo(202, 66); g.lineTo(196, 116); g.quadraticCurveTo(128, 154, 60, 116); g.fill();
    if (l) { g.save(); g.beginPath(); g.moveTo(54, 66); g.lineTo(202, 66); g.lineTo(196, 116); g.quadraticCurveTo(128, 154, 60, 116); g.clip(); const b = 134 - f * 26; R(glut(1200 + f * 420), 50, b, 160, 60); for (let i = 0; i < 26 * (1 - f); i++) { const x = 60 + (i * 47) % 134, y = b - 2 - (i * 13) % 34 * (1 - f); P(i % 3 ? '#7d8a8c' : '#5b5f61', x, y - 6, x + 11, y - 3, x + 8, y + 6, x - 3, y + 4); } g.restore(); }
    P('#7f8f92', 38, 66, 60, 48, 196, 48, 218, 66); for (let i = 0; i < 3; i++) { const x = 104 + i * 24; R('#3a4042', x - 6, z - 58, 12, 72); L('#c9762f', 4, x, z - 50, 252, z - 50 + i * 5); if (an) { L('rgba(215,230,255,.95)', 2.4, x, z + 14, x + wanke(0, 5, 9 + i * 3), z + 22, x + wanke(0, 4, 13 + i), z + 32); schein(x, z + 24, 26, .6); } } R('#46575c', 250, 8, 10, 146);
    T(l ? `Schmelze ${l.id}` : 'steht bereit', 352, 24, 'right', '#fff'); if (l) { T(D.PRODUKT[l.prod].name, 352, 42, 'right'); R('#2d3f44', 268, 52, 84, 6); R('#f08a35', 268, 52, 84 * f, 6); } T(`${S.reg.eaf.hbi} % Eisen-`, 352, 84, 'right'); T('schwamm', 352, 98, 'right');
  },
  bahn(S) {
    Object.entries(D.LINIE).forEach(([k, n], i) => { const y = 34 + i * 38; T(n.name, 8, y - 6); T(`${W.wartend(k)} warten`, 352, y - 6, 'right'); L('#5c6d72', 2, 8, y + 6, 352, y + 6); S.loks.filter((q) => q.linie === k).forEach((q) => { const f = q.rest > 0 && !q.wechsel ? 1 - q.rest / q.fahrt : 1, von = q.rest > 0 && !q.wechsel ? q.seite : 1 - q.seite, p = von ? 1 - f : f, x = 24 + p * 300; R('#c8452e', x - 13, y - 5, 26, 10); T(String(q.id), x, y + 4, 'center', '#fff'); if (q.last.length) R('#aab7ba', x - 34, y - 3, 18, 8); }); });
  },
};
function kopf(l, id, x = 8) { if (l) { T(`${l.id}: ${D.PRODUKT[l.prod].name}`, x, 18, 'left', '#fff'); R('#2d3f44', x, 26, 130, 6); R('#f08a35', x, 26, 130 * (1 - l.rest), 6); } else T('keine Schmelze in Arbeit', x, 18, 'left', '#fff'); }

window.Schnitt = { glut, zeichne(cv, id, jetzt) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), b = cv.clientWidth, h = cv.clientHeight; if (!b) return; if (cv.width !== Math.round(b * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(b * dpr); cv.height = Math.round(h * dpr); }
  g = cv.getContext('2d'); t = Werk.S.tempo ? jetzt : 0; const m = Math.min(b / 360, h / 176) * dpr; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1a2b30'; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(m, 0, 0, m, (cv.width - 360 * m) / 2, (cv.height - 176 * m) / 2); BILD[id](W.S, W.inArbeit(id));
} };
})();
