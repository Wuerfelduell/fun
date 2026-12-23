/* Alles Gezeichnete: Feldoberflächen von oben, Hofkarte, Bestand von der Seite, Lupe, Spaten, Fahrzeuge.
   Kein Bild kommt aus einer Datei. rng(n) liefert zu einer Zahl immer dieselbe Folge, damit nichts flackert. */
(() => {
  const B = {}, D = window.D;
  const rng = B.rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = B.mix = (a, b, t) => { const x = hex(a), y = hex(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('')}`; };
  const stufen = (x, tab) => { for (let i = 1; i < tab.length; i++) if (x < tab[i][0]) return mix(tab[i - 1][1], tab[i][1], (x - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0])); return tab.at(-1)[1]; };
  /* Leinwand auf echte Pixel bringen; gibt den Zeichenkontext in CSS-Pixeln zurück */
  B.leinwand = (c, b = c.clientWidth, h = c.clientHeight) => { const d = Math.min(2.5, devicePixelRatio || 1); c.width = Math.max(1, Math.round(b * d)); c.height = Math.max(1, Math.round(h * d)); const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return x; };

  /* ---------- Farben je Kultur und Stadium ---------- */
  const GRUEN = {
    weizen: [[10, '#7fa84a'], [25, '#5d9440'], [39, '#3f7f3c'], [60, '#6a9a4a'], [75, '#a9ad55'], [84, '#d9b95a'], [89, '#dcae52']],
    gerste: [[10, '#8bb04c'], [25, '#6a9b40'], [39, '#548f42'], [60, '#9dba68'], [75, '#c6c06c'], [84, '#e3c773'], [89, '#e0bd6b']],
    raps: [[10, '#74a848'], [20, '#4f8b45'], [50, '#5c9a49'], [59, '#a5bf3f'], [61, '#f0d21c'], [67, '#f4d913'], [70, '#93b04a'], [79, '#8fa24f'], [89, '#b39a63']],
    mais: [[10, '#7db04a'], [31, '#3f8a3a'], [65, '#357a35'], [80, '#7f8f43'], [87, '#b79b5a'], [89, '#bfa468']],
    bohne: [[10, '#7fae5c'], [31, '#5b9858'], [61, '#6a9f66'], [75, '#5f8d50'], [85, '#6b5c3a'], [89, '#453a2a']],
    ruebe: [[10, '#77ae46'], [31, '#3f9440'], [45, '#3b8a3d'], [49, '#55923f']],
    senf: [[10, '#8cb84c'], [31, '#7db043'], [58, '#9dbb3d'], [63, '#e9d433'], [65, '#e6d23f']],
  };
  GRUEN.sgerste = GRUEN.gerste;
  GRUEN.roggen = [[10, '#86a95a'], [25, '#648f4c'], [39, '#5c8f62'], [60, '#87a874'], [75, '#b6b477'], [84, '#d8c48a'], [89, '#d2b679']];
  GRUEN.kartoffel = [[10, '#5f9546'], [31, '#3f8340'], [69, '#43803d'], [80, '#7f9246'], [86, '#a58d52'], [91, '#8d7450']];
  B.gruen = (art, b) => stufen(b, GRUEN[art]);
  B.look = (f) => {
    const k = f.k, bild = {}; if (k && !k.tot) W.offeneFaelle(f).forEach((c) => { const x = FALL[c.id]; if (x.kopf && x.bild.karte) bild[x.bild.karte] = 1; });
    return { boden: D.BODEN[f.boden].farbe, z: f.z, art: k && k.art, b: k ? W.bbch(f) : 0, tot: k && k.tot, dichte: k ? Math.min(1.3, k.dichte ?? 1) : 0, unkraut: f.unkraut, lager: k ? k.lager : 0, bild, nass: f.ober > 88, grundZ: k ? 'bett' : f.z, vor: W.vorfrucht(f), saat: f.id.length * 97 + f.id.charCodeAt(0) };
  };

  /* Feldoberfläche von oben, Reihen senkrecht. s: Pixel je Einheit (1 im Fahrbild, kleiner auf der Karte) */
  B.acker = (x, w, h, L, s = 1) => {
    const r = rng(L.saat || 7), [hell, mittel, dunkel] = L.nass ? [mix(L.boden[0], L.boden[2], .5), mix(L.boden[1], L.boden[2], .6), mix(L.boden[2], '#20140c', .3)] : L.boden;
    const punkte = (n, farben, a, b2, lang) => { for (let i = 0; i < n * w * h / 1000 / (s * s); i++) { x.fillStyle = farben[Math.floor(r() * farben.length)]; const g = (a + r() * b2) * s; if (lang) { x.save(); x.translate(r() * w, r() * h); x.rotate(r() * 3.2); x.fillRect(0, 0, g * 4, Math.max(.5, g * .6)); x.restore(); } else x.fillRect(r() * w, r() * h, g, g); } };
    const streifen = (breite, farbe, alpha, dicke) => { x.globalAlpha = alpha; x.strokeStyle = farbe; x.lineWidth = Math.max(.4, dicke * s); for (let i = breite * s / 2; i < w; i += breite * s) { x.beginPath(); x.moveTo(i, 0); for (let y = 0; y <= h; y += 24 * s) x.lineTo(i + (r() - .5) * 1.4 * s, y); x.stroke(); } x.globalAlpha = 1; };
    const flecken = (n, farbe, gr, alpha, wo) => { for (let i = 0; i < n; i++) { const px = wo === 'senke' ? w * (.5 + (r() - .5) * .3) : r() * w, py = wo === 'senke' ? h * (.62 + (r() - .5) * .2) : r() * h, R = gr * (.6 + r() * .8) * s; const g = x.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, farbe); g.addColorStop(.6, farbe); g.addColorStop(1, `${farbe}00`); x.globalAlpha = alpha; x.fillStyle = g; x.fillRect(px - R, py - R, 2 * R, 2 * R); } x.globalAlpha = 1; };
    const z = L.grundZ || L.z;
    if (z === 'stoppel') {
      const st = L.vor === 'raps' ? ['#b49b6c', '#9b8055'] : L.vor === 'mais' ? ['#b7a06b', '#8d7447'] : L.vor === 'ruebe' ? [mittel, '#6f8a46'] : L.vor === 'kartoffel' ? [mittel, dunkel] : ['#d3b873', '#b5964f'];
      x.fillStyle = mix(st[0], mittel, .22); x.fillRect(0, 0, w, h);
      streifen(L.vor === 'mais' ? 13 : 5, st[1], .55, 1.3); punkte(5, ['#ecd9a0', '#c2a35c', mittel], .8, 1.1, 1);
      if (L.schwad !== 0) streifen(48, '#e8d08c', .75, 11);
      if (L.unkraut > .12) punkte(12 * L.unkraut, ['#7a9a45', '#668b3c'], 1.2, 2);
    } else if (z === 'grub') { x.fillStyle = mittel; x.fillRect(0, 0, w, h); streifen(9, dunkel, .4, 3); punkte(9, [hell, dunkel, dunkel], 1, 2.6); punkte(5, ['#d9c07e', '#c1a463'], .7, .9, 1); if (L.unkraut > .12) punkte(10 * L.unkraut, ['#7a9a45', '#668b3c'], 1.2, 2); }
    else if (z === 'pflug') { x.fillStyle = dunkel; x.fillRect(0, 0, w, h); streifen(8, hell, .5, 2.6); x.save(); x.translate(3 * s, 0); streifen(8, '#241710', .45, 1.8); x.restore(); punkte(5, [mittel, hell], 1, 2.2); }
    else { x.fillStyle = mix(hell, mittel, .35); x.fillRect(0, 0, w, h); streifen(4, mittel, .35, 1); punkte(9, [hell, mittel, mittel], .6, 1.2); }
    if (!L.art) return;
    const b = L.b, bl = L.bild || {}, reihe = { mais: 14, ruebe: 9, kartoffel: 14 }[L.art] || 4.6;
    if (L.art === 'kartoffel') { streifen(14, dunkel, .75, 5); x.save(); x.translate(4 * s, 0); streifen(14, hell, .5, 2.4); x.restore(); }
    if (b < 9) { if (L.art !== 'kartoffel') streifen(reihe, dunkel, .5, 1); return; }
    let farbe = B.gruen(L.art, b); if (L.tot) farbe = '#8f7d58'; if (bl.hell) farbe = mix(farbe, '#d5cf6a', .45);
    const zu = Math.min(1, ((b - 8) / ({ mais: 26, ruebe: 24, raps: 14, kartoffel: 27 }[L.art] || 20)) ** .8) * Math.min(1, .35 + L.dichte * .65);
    if (zu < .95) streifen(reihe, farbe, Math.min(1, .55 + zu * .5), Math.max(1.1, reihe * zu));
    else { x.globalAlpha = .94; x.fillStyle = farbe; x.fillRect(0, 0, w, h); x.globalAlpha = 1; streifen(reihe, mix(farbe, '#22361a', .45), .3, reihe * .3); }
    punkte(8 * zu, [mix(farbe, '#ffffff', .22), mix(farbe, '#20331a', .3), farbe], 1, ['mais', 'ruebe', 'kartoffel'].includes(L.art) ? 3.4 : 1.8);
    if (['bohne', 'kartoffel'].includes(L.art) && b > 60 && b < 70) punkte(5, ['#ffffff', '#f2eef7'], .9, 1.2);
    if (L.art === 'mais' && b > 58) punkte(3, ['#e2cf86', '#cdb464'], .8, 1.2);
    // Fahrgassen
    if (!['mais', 'ruebe', 'senf', 'kartoffel'].includes(L.art) && b > 12) for (let i = 58; i * s < w; i += 116) for (const d of [-5, 5]) { x.fillStyle = mix(mittel, farbe, .25); x.globalAlpha = .75; x.fillRect((i + d) * s, 0, 2.2 * s, h); } x.globalAlpha = 1;
    if (bl.spuren) { flecken(26, '#d3cf86', 60, .6); for (let i = 20; i * s < w; i += 40) for (const d of [-6, 6]) { x.fillStyle = '#4d8b3c'; x.fillRect((i + d) * s, 0, 3.4 * s, h); } }
    if (bl.nester) flecken(9, '#b7a95c', 30, .8); if (bl.nestergelb) flecken(6, '#efd84a', 28, .9); if (bl.senke) flecken(5, '#d9cf62', 62, .75, 'senke');
    if (bl.rand) { x.globalAlpha = .6; x.fillStyle = '#c5bd72'; x.fillRect(0, 0, w, 46 * s); x.fillRect(0, h - 46 * s, w, 46 * s); x.globalAlpha = 1; }
    if (bl.randkahl) for (let i = 0; i < 16; i++) { x.globalAlpha = .85; x.fillStyle = mittel; x.beginPath(); x.ellipse(r() < .5 ? r() * 50 * s : w - r() * 50 * s, r() * h, 16 * s, 22 * s, r(), 0, 7); x.fill(); x.globalAlpha = 1; }
    if (bl.grau) { x.globalAlpha = .4; x.fillStyle = '#c4bcae'; x.fillRect(0, 0, w, h); x.globalAlpha = 1; } if (bl.dunkel || L.unkraut > .3) punkte(16 * (L.unkraut || .4), ['#3f5a2c', '#4a6a33'], 1.4, 2.6);
    if (L.lager > .08) for (let i = 0; i < 22 * L.lager; i++) { const px = r() * w, py = r() * h, R = (22 + r() * 24) * s; x.save(); x.translate(px, py); x.rotate(r() * 6); x.fillStyle = mix(farbe, '#fff3c9', .3); x.globalAlpha = .8; x.beginPath(); x.ellipse(0, 0, R, R * .6, 0, 0, 7); x.fill(); x.strokeStyle = mix(farbe, '#5b4a1c', .35); x.lineWidth = s; for (let j = -4; j < 5; j++) { x.beginPath(); x.moveTo(-R * .8, j * R * .11); x.quadraticCurveTo(0, j * R * .11 - R * .1, R * .8, j * R * .11); x.stroke(); } x.restore(); }
  };

  /* ---------- Hofkarte ---------- */
  B.KW = 360; B.KH = 476;
  const weg = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
  function baum(x, a, b, g, herbst, r) {
    x.fillStyle = 'rgba(24,40,28,.28)'; x.beginPath(); x.ellipse(a + g * .45, b + g * .4, g, g * .8, 0, 0, 7); x.fill();
    const f = herbst === 'kahl' ? '#8a7c69' : herbst === 'bunt' ? ['#c98b2f', '#b3622c', '#8d8f3a'][Math.floor(r() * 3)] : herbst === 'jung' ? '#8fb958' : ['#46783f', '#3b6b3c', '#557f3d'][Math.floor(r() * 3)];
    for (const [dx, dy, q, m] of [[0, 0, 1, 0], [-.28, -.24, .72, .13], [.22, -.3, .5, .25]]) { x.globalAlpha = herbst === 'kahl' ? .55 : 1; x.fillStyle = mix(f, '#ffffff', m); x.beginPath(); x.arc(a + dx * g, b + dy * g, g * q, 0, 7); x.fill(); } x.globalAlpha = 1;
  }
  function dach(x, a, b, w, h, rot, farbe, first = 1) {
    x.save(); x.translate(a, b); x.rotate(rot); x.fillStyle = 'rgba(20,30,25,.3)'; x.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
    x.fillStyle = farbe; x.fillRect(-w / 2, -h / 2, w, h); x.fillStyle = 'rgba(0,0,0,.2)'; if (first) x.fillRect(-w / 2, 0, w, h / 2);
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = .5; for (let i = -w / 2 + 3; i < w / 2; i += 3) { x.beginPath(); x.moveTo(i, -h / 2); x.lineTo(i, h / 2); x.stroke(); } x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = .9; x.beginPath(); x.moveTo(-w / 2, 0); x.lineTo(w / 2, 0); x.stroke(); x.restore();
  }
  B.karte = (c, S, gew) => {
    const x = B.leinwand(c), m = W.monat(), r = rng(5), q = Math.max(c.clientWidth / B.KW, c.clientHeight / B.KH);
    x.translate((c.clientWidth - B.KW * q) / 2, (c.clientHeight - B.KH * q) / 2); x.scale(q, q);
    const wiese = ['#9aa874', '#98a872', '#90b065', '#7fb356', '#74ad4f', '#79aa50', '#8aaa52', '#93a854', '#8aa857', '#8fa45c', '#96a36a', '#9aa673'][m];
    const lx = -60, ly = -60; x.fillStyle = wiese; x.fillRect(lx, ly, 500, 620);
    for (let i = 0; i < 1500; i++) { x.fillStyle = r() < .5 ? mix(wiese, '#ffffff', .1) : mix(wiese, '#2e4a22', .12); x.fillRect(lx + r() * 500, ly + r() * 620, 1 + r() * 3, 1); }
    for (let i = 0; i < 9; i++) { x.globalAlpha = .12; x.fillStyle = i % 2 ? '#fff' : '#23401d'; x.beginPath(); x.ellipse(r() * 360, r() * 476, 50 + r() * 60, 24 + r() * 30, r() * 3, 0, 7); x.fill(); } x.globalAlpha = 1;
    // Bach
    const bach = () => { x.beginPath(); x.moveTo(-60, 376); x.bezierCurveTo(40, 378, 120, 366, 168, 354); x.bezierCurveTo(220, 344, 290, 372, 440, 350); };
    x.lineCap = 'round'; x.strokeStyle = '#7c8f55'; x.lineWidth = 11; bach(); x.stroke(); x.strokeStyle = '#6fa3b8'; x.lineWidth = 6; bach(); x.stroke(); x.strokeStyle = '#b4d6de'; x.lineWidth = 1; x.setLineDash([9, 13]); bach(); x.stroke(); x.setLineDash([]);
    // Wege
    const strasse = (f, w) => { x.strokeStyle = f; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); x.moveTo(440, 84); x.bezierCurveTo(330, 90, 210, 100, 168, 116); x.bezierCurveTo(156, 140, 164, 190, 172, 224); x.bezierCurveTo(180, 270, 168, 320, 176, 352); x.bezierCurveTo(200, 366, 262, 362, 276, 376); x.bezierCurveTo(286, 420, 282, 470, 290, 560); x.stroke(); };
    strasse('#a99f83', 10); strasse('#d5ccb2', 7.4); x.setLineDash([3, 5]); strasse('rgba(150,138,108,.5)', .7); x.setLineDash([]);
    x.fillStyle = '#b9ab8d'; x.fillRect(166, 346, 18, 16); x.fillStyle = '#8f8064'; x.fillRect(164, 346, 2, 16); x.fillRect(184, 346, 2, 16);
    // Felder
    D.FELDER.forEach((s) => {
      const f = S.felder.find((y) => y.id === s.id), [a, b] = s.form, cx = s.form.reduce((t, p) => t + p[0], 0) / s.form.length, cy = s.form.reduce((t, p) => t + p[1], 0) / s.form.length;
      x.save(); weg(x, s.form); x.lineJoin = 'round'; x.strokeStyle = mix(wiese, '#33502a', .38); x.lineWidth = 3.4; x.stroke(); weg(x, s.form); x.clip();
      x.translate(cx, cy); x.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2); x.translate(-150, -150);
      if (f) B.acker(x, 300, 300, B.look(f), .42); else B.acker(x, 300, 300, { boden: D.BODEN[s.boden].farbe, z: 'stoppel', grundZ: 'bett', art: { kirche: 'gerste', lang: 'ruebe', galgen: 'weizen' }[s.id], b: m > 7 || m < 3 ? 22 : m < 6 ? 45 : 80, dichte: 1, unkraut: 0, lager: 0, saat: s.id.length * 13 }, .42);
      x.restore();
      if (!f) { x.save(); weg(x, s.form); x.fillStyle = 'rgba(214,220,205,.42)'; x.fill(); x.restore(); }
      if (gew === s.id) { weg(x, s.form); x.strokeStyle = '#fff'; x.lineWidth = 2.6; x.stroke(); }
    });
    // Hof
    x.fillStyle = '#cdc2a4'; x.beginPath(); x.moveTo(156, 208); x.lineTo(204, 204); x.lineTo(258, 210); x.lineTo(254, 240); x.lineTo(196, 248); x.lineTo(158, 244); x.closePath(); x.fill();
    dach(x, 182, 217, 30, 17, .05, '#b4513a'); dach(x, 226, 219, 40, 19, .03, '#8b4436'); dach(x, 212, 238, 24, 10, .03, '#7d8a90');
    for (const [i, a] of [[0, 244], [1, 254]]) if (!i || W.hat('silo')) { x.fillStyle = 'rgba(20,30,25,.3)'; x.beginPath(); x.arc(a + 2, 237, 5.5, 0, 7); x.fill(); x.fillStyle = '#cfd8da'; x.beginPath(); x.arc(a, 234.500, 5.5, 0, 7); x.fill(); x.fillStyle = '#9fb0b5'; x.beginPath(); x.arc(a, 234.5, 2, 0, 7); x.fill(); }
    x.save(); x.translate(192, 233); x.rotate(-1.2); x.scale(.2, .2); B.traktor(x, W.ps()); x.restore();
    // Dorf
    for (const [a, b, w, h, d, f] of [[312, 398, 20, 13, .2, '#b1583f'], [334, 414, 18, 12, 1.3, '#a34d3a'], [316, 432, 22, 13, -.1, '#8e4a3c'], [340, 446, 19, 12, .3, '#b65f45'], [310, 458, 17, 11, .1, '#9c4c39']]) dach(x, a, b, w, h, d, f);
    dach(x, 342, 384, 24, 12, 0, '#6d5a55'); x.fillStyle = 'rgba(20,30,25,.3)'; x.fillRect(327, 382, 12, 12); x.fillStyle = '#e9e4d8'; x.fillRect(324, 378, 11, 11); x.fillStyle = '#4d5f66'; x.beginPath(); x.moveTo(324, 378); x.lineTo(335, 378); x.lineTo(329.5, 383.5); x.fill(); x.fillStyle = '#3d4d53'; x.beginPath(); x.moveTo(335, 378); x.lineTo(335, 389); x.lineTo(329.5, 383.5); x.fill();
    // Bäume und Hecken
    const laub = m >= 10 || m < 3 ? 'kahl' : m === 9 ? 'bunt' : m === 3 ? 'jung' : 0;
    for (let i = 0; i < 30; i++) baum(x, 4 + r() * 356, 2 + r() * 8 - (i % 3) * 6, 6 + r() * 5, laub, r);
    for (const [a, b, n, dx, dy] of [[20, 128, 11, 11, -2.2], [348, 206, 1, 0, 0], [4, 240, 11, 10.5, -1.5], [30, 367, 12, 11, -1.2], [204, 350, 4, 16, 3], [330, 212, 5, -13, 3.4], [350, 110, 8, .6, 11], [6, 156, 6, .5, 12], [8, 410, 5, 0, 13], [262, 384, 2, 1, 12]]) for (let i = 0; i < n; i++) baum(x, a + dx * i + r() * 4, b + dy * i + r() * 4, 3.6 + r() * 3.8, laub, r);
    baum(x, 262, 226, 9, laub, r); baum(x, 163, 252, 7, laub, r);
    const w = W.heute(); if (S.schnee > 1) { x.fillStyle = `rgba(246,250,255,${Math.min(.82, S.schnee / 9)})`; x.fillRect(lx, ly, 500, 620); }
    return q;
  };
  /* Kartenpunkt eines Feldes in CSS-Pixeln */
  B.mitte = (s, bw, bh) => { const q = Math.max(bw / B.KW, bh / B.KH), n = s.form.length; return [(bw - B.KW * q) / 2 + s.form.reduce((t, p) => t + p[0], 0) / n * q, (bh - B.KH * q) / 2 + s.form.reduce((t, p) => t + p[1], 0) / n * q]; };
  B.treffer = (px, py, bw, bh) => { const q = Math.max(bw / B.KW, bh / B.KH), x = (px - (bw - B.KW * q) / 2) / q, y = (py - (bh - B.KH * q) / 2) / q; return D.FELDER.find((s) => B.innen(s.form, x, y)); };
  B.innen = (p, x, y) => { let i = 0; for (let a = 0, b = p.length - 1; a < p.length; b = a++) if ((p[a][1] > y) !== (p[b][1] > y) && x < (p[b][0] - p[a][0]) * (y - p[a][1]) / (p[b][1] - p[a][1]) + p[a][0]) i = !i; return i; };

  /* ---------- Pflanzen von der Seite ---------- */
  function blatt(x, x0, y0, laenge, winkel, breite, farbe, haengt = .5, muster) {
    const c = Math.cos(winkel), s = Math.sin(winkel), ex = x0 + c * laenge, ey = y0 - s * laenge + haengt * laenge * .8, mx = x0 + c * laenge * .5, my = y0 - s * laenge * .8;
    x.fillStyle = farbe; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(mx, my - breite, ex, ey); x.quadraticCurveTo(mx, my + breite, x0, y0); x.fill();
    if (muster) for (let i = 1; i < 6; i++) { const t = i / 6.5, u = 1 - t, px = u * u * x0 + 2 * u * t * mx + t * t * ex, py = u * u * y0 + 2 * u * t * my + t * t * ey; x.fillStyle = muster; x.beginPath(); x.ellipse(px, py, breite * .5, breite * .34, -winkel, 0, 7); x.fill(); }
  }
  /* sym: Symptom aus FALL.bild.pflanze. H: Höhe des ausgewachsenen Bestands in Pixeln */
  B.pflanze = (x, px, py, art, b, H, r, sym) => {
    if (sym === 'luecke' && r() < .7) return;
    if (sym === 'loch' && r() < .3) { x.fillStyle = '#6d8f3f'; x.fillRect(px, py - 4, 1.5, 4); return; }
    const klein = { klein: .6, gelbklein: .5, violett: .8, welk: .8 }[sym] || 1, gr = B.gruen(art, b), reif = b > 82;
    const farbe = (t) => { // t: 0 unten, 1 oben
      if (sym === 'alt') return mix('#e3cf55', gr, t * 1.5 - .1); if (sym === 'jung') return mix(gr, '#e8e07a', t * 1.4 - .4); if (sym === 'gelb' || sym === 'gelbklein') return mix(gr, '#ecd84a', .75);
      if (sym === 'violett') return mix('#8d4a78', gr, t * 1.2); if (sym === 'braununten' || sym === 'braun') return mix('#98703d', gr, t * 1.9 - .2); if (sym === 'welk') return mix(gr, '#8f9a62', .55);
      return mix(gr, r() < .5 ? '#ffffff' : '#1f3a1a', r() * .14 + (reif ? 0 : (1 - t) * .1));
    };
    const fleck = { weiss: '#f3f1ea', streifen: '#f2d230', rost: '#a8481f', punkte: '#8a4a3a', knick: '#a08d55' }[sym], haengt = sym === 'welk' ? 1.1 : sym === 'knick' ? .95 : null;
    if (D.KULTUR[art].art === 'getreide') {
      const hoehe = H * klein * (art === 'roggen' ? 1.18 : 1) * Math.min(1, b < 30 ? .1 + b / 30 * .12 : .22 + (b - 30) / 32 * .78), n = b < 14 ? 1 : b < 22 ? 2 : 3, liegt = 0;
      for (let i = 0; i < n; i++) {
        const h = hoehe * (.86 + r() * .2), nei = (r() - .5) * .16 + (i - (n - 1) / 2) * .1 + liegt, tx = px + Math.sin(nei) * h, ty = py - Math.cos(nei) * h;
        if (b >= 30) { x.strokeStyle = farbe(.4); x.lineWidth = 1.7; x.beginPath(); x.moveTo(px + i - 1, py); x.quadraticCurveTo(px + nei * h * .2, py - h * .6, tx, ty); x.stroke(); }
        const bn = b < 30 ? 3 : 5; for (let j = 0; j < bn; j++) { const t = b < 30 ? j / bn * .3 : .12 + j / bn * .76, l = b < 30 ? h * (.9 + r() * .3) : H * (.2 + r() * .09); blatt(x, px + nei * h * t, py - h * t, l, (r() < .5 ? 1 : -1) * (b < 30 ? .5 + r() * .7 : .7 + r() * .4) + (r() < .5 ? 0 : Math.PI) * 0 + (j % 2 ? Math.PI - 1.7 : .15), b < 30 ? 1.9 : 2.3, farbe(b < 30 ? r() : t), haengt ?? (reif ? .9 : .5), fleck && (sym !== 'weiss' || t < .6) ? fleck : null); }
        if (b >= 51) { const al = H * .13 * Math.min(1, (b - 48) / 9), nick = reif ? (art === 'weizen' ? .5 : 1.5) : .1; x.save(); x.translate(tx, ty); x.rotate(nei + nick * (i % 2 ? 1 : -.8)); const af = mix(farbe(1), reif ? '#c99233' : '#a8bd6a', .35);
          if (art !== 'weizen') { x.strokeStyle = mix(af, '#fff3c0', .4); x.lineWidth = .6; for (let j = -4; j < 5; j++) { x.beginPath(); x.moveTo(j * .5, -al * .3); x.lineTo(j * 1.7, -al * (art === 'roggen' ? 1.35 : 2)); x.stroke(); } }
          x.fillStyle = af; for (let j = 0; j < 7; j++) for (const d of [-1, 1]) { x.beginPath(); x.ellipse(d * 1.8, -j / 7 * al, 1.9, al / 8, d * .4, 0, 7); x.fill(); }
          if (sym === 'laus' && r() < .6) { x.fillStyle = '#3c5a2a'; for (let j = 0; j < 6; j++) x.fillRect((r() - .5) * 5, -r() * al, 1.6, 1.6); } x.restore(); }
      }
      if (sym === 'gras' && r() < .8) { x.strokeStyle = '#6a7a45'; x.lineWidth = 1; const h = hoehe * 1.14; x.beginPath(); x.moveTo(px + 5, py); x.lineTo(px + 7, py - h); x.stroke(); x.fillStyle = '#4b3b4a'; x.beginPath(); x.ellipse(px + 7, py - h, 1.6, H * .07, .05, 0, 7); x.fill(); }
    } else if (art === 'raps' || art === 'senf') {
      const h = H * klein * (b < 31 ? .16 : Math.min(1, .2 + (b - 30) / 32)) * (art === 'senf' ? .75 : 1);
      if (b < 31) { for (let i = 0; i < 6; i++) { const w = .25 + r() * .6 + (i % 2 ? Math.PI - 1.1 : 0), l = H * (.05 + Math.min(20, b) / 20 * .14) * (.7 + r() * .5) * klein; blatt(x, px, py - 1, l, w, l * .3, farbe(i / 6), haengt ?? .35); if (sym === 'loch') { x.fillStyle = '#7a5a3a'; for (let j = 0; j < 3; j++) { const t = .3 + r() * .5; x.beginPath(); x.arc(px + Math.cos(w) * l * t, py - Math.sin(w) * l * t * .8, 1.3, 0, 7); x.fill(); } } } return; }
      x.strokeStyle = farbe(.4); x.lineWidth = 2.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - .5) * 6, py - h); x.stroke();
      if (b < 82) for (let i = 0; i < 7; i++) { const t = .08 + i / 7 * .7, l = H * (.17 - t * .09); blatt(x, px, py - h * t, l, i % 2 ? .5 : Math.PI - .5, l * (sym === 'jung' && t > .5 ? .42 : .26), farbe(t), haengt ?? .3); }
      for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, y0 = py - h * (.5 + i * .075), ex = px + d * H * (.07 + r() * .05), ey = y0 - H * (.12 + r() * .06); x.strokeStyle = farbe(.8); x.lineWidth = 1.3; x.beginPath(); x.moveTo(px, y0); x.quadraticCurveTo(px + d * 4, y0 - 4, ex, ey); x.stroke();
        if (b < 60) { x.fillStyle = b > 55 ? '#b9c93e' : '#7da043'; for (let j = 0; j < 7; j++) { x.beginPath(); x.arc(ex + (r() - .5) * 7, ey + (r() - .5) * 6, 1.8, 0, 7); x.fill(); } if (sym === 'kaefer') { x.fillStyle = '#17212b'; for (let j = 0; j < 3; j++) x.fillRect(ex + (r() - .5) * 7, ey + (r() - .5) * 6, 1.8, 1.4); } }
        else if (b < 70) { for (let j = 0; j < 9; j++) { x.fillStyle = sym === 'jung' ? '#f3eeb4' : r() < .7 ? '#f6dc1e' : '#ffee6a'; x.beginPath(); x.arc(ex + (r() - .5) * 11, ey + (r() - .5) * 14, 2.3, 0, 7); x.fill(); } }
        else { x.strokeStyle = reif ? '#c2a865' : '#8fae55'; x.lineWidth = 1.5; for (let j = 0; j < 7; j++) { const yy = ey + j * 4; x.beginPath(); x.moveTo(ex - d * j * .8, yy); x.lineTo(ex - d * j * .8 + (j % 2 ? 1 : -1) * 10, yy - 5); x.stroke(); } } }
    } else if (art === 'mais') {
      const h = H * 1.15 * klein * Math.min(1, b < 31 ? .06 + b / 31 * .24 : .3 + (b - 31) / 26 * .7); const br = sym === 'bruch' && r() < .5 ? .55 : 1;
      x.strokeStyle = sym === 'violett' ? '#8d5a7c' : farbe(.3); x.lineWidth = b < 20 ? 2.2 : 4.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - h * br); x.stroke();
      if (br < 1) { x.beginPath(); x.moveTo(px, py - h * br); x.lineTo(px + h * .24, py - h * .36); x.stroke(); }
      const n = b < 20 ? 5 : 11; for (let i = 0; i < n; i++) { const t = .06 + i / n * .88; if (t > br) break; blatt(x, px, py - h * t, H * (b < 20 ? .15 : .34) * (1 - Math.abs(t - .5) * .7), i % 2 ? .75 : Math.PI - .75, b < 20 ? 2.6 : 5, farbe(t), haengt ?? .62); }
      if (b > 60) { x.fillStyle = reif ? '#c7ad69' : '#8fb052'; x.beginPath(); x.ellipse(px + 6, py - h * .43, 4.6, 14, .35, 0, 7); x.fill(); x.fillStyle = b < 75 ? '#d8a7a0' : '#6b4630'; x.fillRect(px + 9, py - h * .43 - 17, 3, 5); }
      if (b > 53 && br === 1) { x.strokeStyle = '#d2bd72'; x.lineWidth = 1.3; for (let j = -2; j < 3; j++) { x.beginPath(); x.moveTo(px, py - h); x.lineTo(px + j * 5, py - h - 15 + Math.abs(j) * 3); x.stroke(); } }
    } else if (art === 'bohne') {
      const h = H * .85 * klein * Math.min(1, .06 + (b / 66) ** 1.5 * .94), bg = Math.min(1, .3 + b / 50) * H / 100; x.strokeStyle = farbe(.3); x.lineWidth = 3 * bg; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - h); x.stroke();
      const n = Math.max(3, Math.round(h / 12)); for (let i = 0; i < n; i++) { const t = .08 + i / n * .92, d = i % 2 ? 1 : -1; if (b < 84) for (const e of [.3, .8]) { x.fillStyle = farbe(t); x.beginPath(); x.ellipse(px + d * 10 * bg, py - h * t - e * 8 * bg, 9 * bg, 4.4 * bg, d * -.5 * e, 0, 7); x.fill(); }
        if (b > 59 && b < 70 && t > .3 && t < .8) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(px - d * 5, py - h * t, 3, 4, 0, 0, 7); x.fill(); x.fillStyle = '#2b2340'; x.fillRect(px - d * 5 - 1, py - h * t, 2, 2); }
        if (b >= 70 && t > .25 && t < .8) { x.fillStyle = reif ? '#2d251c' : '#86ad5c'; x.beginPath(); x.ellipse(px + d * 5, py - h * t, 2.8, 9, d * .5, 0, 7); x.fill(); } }
      if (sym === 'lausspitze') { x.fillStyle = '#191c1e'; for (let j = 0; j < 26; j++) x.fillRect(px + (r() - .5) * 6, py - h + r() * h * .22, 2, 2); }
    } else if (art === 'kartoffel') {
      const g = Math.min(1, b / 45) * klein, l = H * .5 * (.14 + g * .86), alt = b > 86;
      for (let i = 0; i < 6; i++) { const w = alt ? (i % 2 ? .25 : Math.PI - .25) : .5 + i / 5 * 2.14, ex = px + Math.cos(w) * l * .7, ey = py - Math.sin(w) * l; x.strokeStyle = farbe(.4); x.lineWidth = 2.2 * g + .6; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(w) * l * .2, py - Math.sin(w) * l * .6, ex, ey); x.stroke();
        for (let j = 1; j < 6; j++) { const t = j / 5.2, bx = px + (ex - px) * t, by = py + (ey - py) * t; if (sym === 'loch' && r() < .55) continue; for (const d of [-1, 1]) { x.fillStyle = sym === 'braun' && r() < .5 ? '#5d4328' : farbe(t); x.beginPath(); x.ellipse(bx + d * 6 * g, by - 2, 7 * g + 1, 4.2 * g + .8, d * .5, 0, 7); x.fill(); } }
        if (b > 59 && b < 70 && i % 2) for (let j = 0; j < 4; j++) { x.fillStyle = j % 2 ? '#efe6f7' : '#fff'; x.beginPath(); x.arc(ex + (r() - .5) * 9, ey - 5 + (r() - .5) * 6, 2.8, 0, 7); x.fill(); x.fillStyle = '#f0c030'; x.fillRect(ex - 1, ey - 6, 2, 2); } }
    } else if (art === 'ruebe') {
      const g = Math.min(1, b / 40) * klein, l = H * .42 * (.2 + g * .8); if (b > 30) { x.fillStyle = '#dccfb0'; x.beginPath(); x.ellipse(px, py + 2, 8 * g, 6 * g, 0, 0, 7); x.fill(); }
      for (let i = 0; i < 9; i++) { const w = .35 + i / 8 * 2.45, f = farbe(i / 9); x.strokeStyle = mix(f, '#f2f0c8', .4); x.lineWidth = 1.8; const ex = px + Math.cos(w) * l * .55, ey = py - Math.sin(w) * l * .6; x.beginPath(); x.moveTo(px, py); x.lineTo(ex, ey); x.stroke(); blatt(x, ex, ey, l * .62, w, l * .17, f, .25, fleck); if (sym === 'lausspitze' && i > 2 && i < 6) { x.fillStyle = '#191c1e'; for (let j = 0; j < 8; j++) x.fillRect(ex + (r() - .5) * 8, ey - r() * 9, 1.8, 1.8); } }
    }
  };

  /* Blick ins Feld: Himmel, Bestand, Bodenkante */
  B.profil = (c, f) => {
    const w = c.clientWidth, h = c.clientHeight, x = B.leinwand(c), k = f.k, wt = W.heute(), regen = W.regnet(), std = W.S.std, r = rng(f.id.length * 31 + 3);
    const abend = std > 19 ? (std - 19) / 3 : std < 7 ? .5 : 0, grau = regen ? 1 : 1 - wt.sonne;
    const g = x.createLinearGradient(0, 0, 0, h * .7); g.addColorStop(0, mix(mix('#5d9fd0', '#8b9aa3', grau), '#3f4f7a', abend * .7)); g.addColorStop(1, mix(mix('#d5eaf2', '#c3cbcd', grau), '#f1b078', abend)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = `rgba(255,255,255,${.75 - grau * .3})`; for (let i = 0; i < 3 + grau * 5; i++) { const a = r() * w, b = 12 + r() * h * .26; for (let j = 0; j < 5; j++) { x.beginPath(); x.ellipse(a + j * 11 - 22, b + (r() - .5) * 6, 17, 8, 0, 0, 7); x.fill(); } }
    const hor = h * .5; x.fillStyle = mix('#7d9d78', '#93a09a', grau * .6); x.beginPath(); x.moveTo(0, hor); for (let i = 0; i <= 12; i++) x.lineTo(i / 12 * w, hor - 13 - Math.sin(i * 1.3 + f.id.length) * 7); x.lineTo(w, hor); x.fill();
    for (let i = 0; i < 26; i++) { x.fillStyle = '#5f8059'; x.beginPath(); x.arc(r() * w, hor - 4 - r() * 6, 5 + r() * 5, 0, 7); x.fill(); }
    const boden = h * .84, L = B.look(f); // Feldfläche perspektivisch verkürzt
    x.save(); x.beginPath(); x.rect(0, hor, w, boden - hor); x.clip(); x.translate(0, hor); x.scale(1, .42); B.acker(x, w, (boden - hor) / .42, L, .7); x.restore();
    const da = D.BODEN[f.boden].farbe, gb = x.createLinearGradient(0, boden, 0, h); gb.addColorStop(0, L.nass ? da[2] : da[1]); gb.addColorStop(1, da[2]);
    const sym = k && !k.tot ? W.offeneFaelle(f).map((y) => FALL[y.id].bild.pflanze).find(Boolean) : null;
    const b = k ? W.bbch(f) : 0, H = h * .52;
    const reihen = k && b >= 9 ? [[.62, .42], [.72, .62], [.84, 1]] : [];
    for (const [t, sk] of reihen) { const y = h * t, ab = ({ mais: 46, ruebe: 40, kartoffel: 42, bohne: 24, raps: b < 31 ? 26 : 20 }[k.art] || 11) * sk / Math.max(.25, Math.min(1.25, k.dichte ?? 1)); 
      for (let i = -ab / 2; i < w + ab; i += ab * (.8 + r() * .4)) { if (k.tot) { x.strokeStyle = '#8b744c'; x.lineWidth = 2 * sk; x.beginPath(); x.moveTo(i, y); x.quadraticCurveTo(i + 14 * sk, y - 16 * sk, i + 34 * sk, y - 4 * sk); x.stroke(); continue; } const liegt = r() < k.lager; x.save(); x.translate(i, y); if (liegt) { x.rotate(1.15); x.scale(1, .8); } B.pflanze(x, 0, 0, k.art, b, H * sk, r, r() < .75 || sym === 'alt' ? sym : null); x.restore(); }
      if (f.unkraut > .14) for (let i = 0; i < f.unkraut * 26; i++) { const a = r() * w; for (let j = 0; j < 4; j++) blatt(x, a, y, 11 * sk, .5 + j * .7, 3 * sk, '#5c8a3a', .2); } }
    x.fillStyle = gb; x.fillRect(0, boden - 2, w, h);
    if (!reihen.length) {
      if (f.z === 'stoppel' && !k) for (let i = 0; i < w; i += 5) { x.strokeStyle = r() < .5 ? '#d9bd74' : '#b9994f'; x.lineWidth = 2; x.beginPath(); x.moveTo(i, boden); x.lineTo(i + (r() - .5) * 4, boden - 9 - r() * 9); x.stroke(); }
      if (f.z === 'pflug') for (let i = -10; i < w; i += 26) { x.fillStyle = da[1]; x.beginPath(); x.moveTo(i, boden + 4); x.quadraticCurveTo(i + 8, boden - 15, i + 24, boden - 8); x.lineTo(i + 30, boden + 6); x.fill(); }
      if (f.z === 'grub') for (let i = 0; i < 60; i++) { x.fillStyle = r() < .3 ? '#cfb473' : da[Math.floor(r() * 3)]; x.beginPath(); x.ellipse(r() * w, boden - r() * 6, 3 + r() * 6, 2 + r() * 3, r(), 0, 7); x.fill(); } }
    for (let i = 0; i < 90; i++) { x.fillStyle = r() < .5 ? 'rgba(255,235,200,.13)' : 'rgba(20,10,0,.2)'; x.beginPath(); x.ellipse(r() * w, boden + r() * (h - boden), 1 + r() * 5, 1 + r() * 3, 0, 0, 7); x.fill(); }
    if (W.S.schnee > 1) { x.fillStyle = 'rgba(250,252,255,.92)'; x.beginPath(); x.moveTo(0, boden + 4); for (let i = 0; i <= 20; i++) x.lineTo(i / 20 * w, boden - Math.min(14, W.S.schnee) - r() * 3); x.lineTo(w, boden + 4); x.fill(); }
    if (regen) { x.strokeStyle = 'rgba(225,238,248,.55)'; x.lineWidth = 1; for (let i = 0; i < 110; i++) { const a = r() * w, y = r() * h * .85; x.beginPath(); x.moveTo(a, y); x.lineTo(a - 3, y + 12); x.stroke(); } }
  };

  /* ---------- Lupe ---------- */
  B.lupe = (c, typ, art, b) => {
    const w = c.clientWidth, h = c.clientHeight, x = B.leinwand(c), r = rng(41), gr = mix(B.gruen(art, Math.min(b, 60)), '#4f9440', .3), grund = { violett: '#8a5a80', adern: '#dfe08a', loecher: gr }[typ] || gr;
    x.fillStyle = '#e4ecec'; x.fillRect(0, 0, w, h); const gras = !['raps', 'ruebe', 'bohne', 'senf', 'kartoffel'].includes(art);
    const tier = (a, y, l, farbe, dreh = 0, glanz = .4) => { x.save(); x.translate(a, y); x.rotate(dreh); x.strokeStyle = '#1c1c1c'; x.lineWidth = Math.max(1, l * .06); for (const i of [-.4, 0, .4]) for (const d of [-1, 1]) { x.beginPath(); x.moveTo(i * l, 0); x.lineTo(i * l * 1.5, d * l * .85); x.stroke(); } x.fillStyle = farbe; x.beginPath(); x.ellipse(0, 0, l, l * .58, 0, 0, 7); x.fill(); x.beginPath(); x.arc(l * .95, 0, l * .33, 0, 7); x.fill(); x.fillStyle = `rgba(255,255,255,${glanz})`; x.beginPath(); x.ellipse(-l * .1, -l * .24, l * .5, l * .12, 0, 0, 7); x.fill(); x.restore(); };
    if (typ === 'glanz') { for (let i = 0; i < 24; i++) { const a = w / 2 + (r() - .5) * w * .5, y = h / 2 + (r() - .5) * h * .66; x.fillStyle = mix('#8fb446', '#c9d44f', r()); x.beginPath(); x.ellipse(a, y, 15, 22, (r() - .5), 0, 7); x.fill(); x.strokeStyle = 'rgba(60,90,30,.5)'; x.stroke(); } tier(w * .42, h * .42, 15, '#16303a', .6, .5); tier(w * .58, h * .62, 15, '#1b2b45', 2.4, .5); tier(w * .55, h * .28, 14, '#16303a', -1, .5); return; }
    if (typ === 'stich' || typ === 'raupe') { x.fillStyle = gr; x.fillRect(0, h * .24, w, h * .52); x.strokeStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, h * (.28 + i * .055)); x.lineTo(w, h * (.28 + i * .055)); x.stroke(); }
      if (typ === 'stich') for (const a of [.3, .52, .7]) { x.fillStyle = '#f1f3e0'; x.beginPath(); x.ellipse(w * a, h * (.4 + a * .2), 9, 7, 0, 0, 7); x.fill(); x.fillStyle = '#4a3a22'; x.beginPath(); x.arc(w * a, h * (.4 + a * .2), 2.6, 0, 7); x.fill(); }
      else { x.fillStyle = '#5a4022'; x.beginPath(); x.ellipse(w * .5, h * .5, w * .24, h * .13, 0, 0, 7); x.fill(); for (let i = 0; i < 9; i++) { x.fillStyle = i === 8 ? '#3d2516' : i % 2 ? '#bfa28e' : '#ad8f7c'; x.beginPath(); x.arc(w * .34 + i * w * .036, h * .5 + Math.sin(i) * 3, h * .075, 0, 7); x.fill(); } x.fillStyle = '#e6d3a0'; for (let i = 0; i < 40; i++) x.fillRect(w * (.7 + r() * .2), h * (.55 + r() * .2), 3, 2); } return; }
    if (typ === 'schnecke') { x.fillStyle = '#7a5a3c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { x.fillStyle = r() < .5 ? '#8f6b48' : '#5f442c'; x.beginPath(); x.arc(r() * w, r() * h, 3 + r() * 9, 0, 7); x.fill(); } x.strokeStyle = 'rgba(230,240,245,.75)'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, h * .8); x.bezierCurveTo(w * .2, h * .3, w * .3, h, w * .5, h * .55); x.stroke(); x.fillStyle = '#6e5b4c'; x.beginPath(); x.ellipse(w * .6, h * .5, w * .14, h * .11, -.2, 0, 7); x.fill(); x.fillStyle = '#8a7565'; x.beginPath(); x.ellipse(w * .65, h * .46, w * .06, h * .075, -.2, 0, 7); x.fill(); x.strokeStyle = '#6e5b4c'; x.lineWidth = 3; for (const d of [-9, 5]) { x.beginPath(); x.moveTo(w * .73, h * .46); x.lineTo(w * .79, h * .4 + d); x.stroke(); } return; }
    // Blattfläche
    x.save(); x.beginPath(); if (gras) { x.moveTo(-10, h * .22); x.quadraticCurveTo(w * .5, h * .1, w + 10, h * .3); x.lineTo(w + 10, h * .74); x.quadraticCurveTo(w * .5, h * .92, -10, h * .8); } else { x.moveTo(w * .02, h * .55); x.bezierCurveTo(w * .2, -h * .12, w * .8, -h * .05, w * .98, h * .5); x.bezierCurveTo(w * .8, h * 1.1, w * .2, h * 1.1, w * .02, h * .55); } x.closePath(); x.fillStyle = grund; x.fill(); x.clip();
    if (typ === 'violett') { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(.15, '#8d4a78'); g.addColorStop(.5, '#5f9147'); g.addColorStop(.85, '#8d4a78'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    const ader = typ === 'adern' ? '#4f8a3a' : 'rgba(255,255,255,.28)'; x.strokeStyle = ader; x.lineWidth = typ === 'adern' ? 5 : 1.4;
    if (gras) for (let i = 0; i < 17; i++) { x.beginPath(); x.moveTo(0, h * (.16 + i * .043)); x.quadraticCurveTo(w / 2, h * (.08 + i * .05), w, h * (.24 + i * .034)); x.stroke(); }
    else { x.lineWidth *= 1.8; x.beginPath(); x.moveTo(0, h * .55); x.lineTo(w, h * .5); x.stroke(); x.lineWidth /= 1.8; for (let i = 0; i < 9; i++) for (const d of [-1, 1]) { x.beginPath(); x.moveTo(w * i / 9, h * .54); x.quadraticCurveTo(w * (i / 9 + .1), h * (.54 + d * .14), w * (i / 9 + .16), h * (.54 + d * .5)); x.stroke(); } }
    const y0 = (t) => h * (.2 + t * .6);
    if (typ === 'gelbrost') for (let i = 0; i < 9; i++) { if (i % 3 === 2) continue; for (let a = r() * 30; a < w; a += 7) if (r() < .85) { x.fillStyle = r() < .8 ? '#f4c81b' : '#ffe36a'; x.beginPath(); x.ellipse(a, h * (.22 + i * .065), 3.6, 2.5, 0, 0, 7); x.fill(); } }
    if (typ === 'braunrost') for (let i = 0; i < 90; i++) { const a = r() * w, y = y0(r()); x.fillStyle = '#d9b25a'; x.beginPath(); x.ellipse(a, y, 5, 3.8, 0, 0, 7); x.fill(); x.fillStyle = r() < .7 ? '#a4451c' : '#8a3513'; x.beginPath(); x.ellipse(a, y, 3.4, 2.6, 0, 0, 7); x.fill(); }
    if (typ === 'krautfaeule') for (const [a, y, g] of [[.2, .35, 40], [.55, .68, 52], [.8, .3, 34]]) { x.fillStyle = '#b9c65a'; x.beginPath(); x.ellipse(w * a, h * y, g * 1.5, g, .3, 0, 7); x.fill(); for (let i = 0; i < 120; i++) { const q = r() * 6.3; x.fillStyle = 'rgba(250,250,250,.6)'; x.beginPath(); x.arc(w * a + Math.cos(q) * g * 1.15, h * y + Math.sin(q) * g * .8, 2 + r() * 4, 0, 7); x.fill(); } x.fillStyle = '#4a3420'; x.beginPath(); x.ellipse(w * a, h * y, g * 1.08, g * .72, .3, 0, 7); x.fill(); }
    if (typ === 'septoria') for (let i = 0; i < 5; i++) { const a = r() * w, y = y0(r()); x.fillStyle = '#c7ab76'; x.beginPath(); x.ellipse(a, y, 48 + r() * 30, 12 + r() * 6, .03, 0, 7); x.fill(); x.fillStyle = '#17130f'; for (let j = 0; j < 26; j++) { x.beginPath(); x.arc(a + (r() - .5) * 80, y + (r() - .5) * 17, 1.7, 0, 7); x.fill(); } }
    if (typ === 'netz') for (let i = 0; i < 4; i++) { const a = w * (.15 + i * .24), y = y0(r()); x.fillStyle = '#dccb62'; x.beginPath(); x.ellipse(a, y, 42, 21, 0, 0, 7); x.fill(); x.fillStyle = '#8a5a30'; x.beginPath(); x.ellipse(a, y, 34, 14, 0, 0, 7); x.fill(); x.strokeStyle = '#3a2210'; x.lineWidth = 1.5; for (let j = -3; j < 4; j++) { x.beginPath(); x.moveTo(a + j * 9, y - 12); x.lineTo(a + j * 9 + 2, y + 12); x.stroke(); } for (let j = -1; j < 2; j++) { x.beginPath(); x.moveTo(a - 31, y + j * 7); x.lineTo(a + 31, y + j * 7); x.stroke(); } }
    if (typ === 'mehltau') for (let i = 0; i < 26; i++) { const a = r() * w, y = y0(r()), g = 7 + r() * 13; for (let j = 0; j < 16; j++) { x.fillStyle = `rgba(250,250,245,${.5 + r() * .4})`; x.beginPath(); x.arc(a + (r() - .5) * g * 1.6, y + (r() - .5) * g, g * .34, 0, 7); x.fill(); } if (r() < .4) { x.fillStyle = '#4b4037'; for (let j = 0; j < 4; j++) x.fillRect(a + (r() - .5) * g, y + (r() - .5) * g * .6, 2, 2); } }
    if (typ === 'mangan') for (let i = 0; i < 38; i++) { x.fillStyle = r() < .5 ? '#a5a071' : '#8d7b4c'; x.beginPath(); x.ellipse(r() * w, h * (.22 + Math.floor(r() * 12) * .048), 8 + r() * 26, 3.4, 0, 0, 7); x.fill(); }
    if (typ === 'cercospora') for (let i = 0; i < 24; i++) { const a = r() * w, y = r() * h, g = 7 + r() * 5; x.fillStyle = '#94402c'; x.beginPath(); x.arc(a, y, g + 2.6, 0, 7); x.fill(); x.fillStyle = '#d8d3c4'; x.beginPath(); x.arc(a, y, g, 0, 7); x.fill(); x.fillStyle = '#26221c'; for (let j = 0; j < 5; j++) x.fillRect(a + (r() - .5) * g, y + (r() - .5) * g, 1.8, 1.8); }
    if (typ === 'loecher') for (let i = 0; i < 26; i++) { const a = r() * w, y = r() * h, g = 5 + r() * 11; x.fillStyle = '#c9b98a'; x.beginPath(); x.arc(a, y, g + 2, 0, 7); x.fill(); x.fillStyle = '#e4ecec'; x.beginPath(); x.arc(a, y, g, 0, 7); x.fill(); }
    x.restore();
    if (typ === 'loecher') { tier(w * .3, h * .4, 13, '#1a2a4f', .4, .6); tier(w * .66, h * .6, 13, '#1a2a4f', 2.7, .6); }
    if (typ === 'kartoffelkaefer') { x.fillStyle = '#e4ecec'; x.beginPath(); x.ellipse(w * .84, h * .3, w * .15, h * .26, .4, 0, 7); x.fill(); for (const [a, y, d] of [[.3, .42, .2], [.55, .62, -.4], [.66, .3, 1]]) { x.save(); x.translate(w * a, h * y); x.rotate(d); x.fillStyle = '#c4472e'; x.beginPath(); x.ellipse(0, 0, 34, 21, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,220,190,.3)'; x.beginPath(); x.ellipse(-4, -9, 20, 5, 0, 0, 7); x.fill(); x.fillStyle = '#1d1a1a'; x.beginPath(); x.arc(34, 0, 8, 0, 7); x.fill(); for (let i = -2; i < 3; i++) for (const e of [7, 13]) { x.beginPath(); x.arc(i * 11, e, 2.5, 0, 7); x.fill(); } x.restore(); } }
    if (typ === 'laus' || typ === 'schwarzlaus') { const dicht = typ === 'laus' ? 16 : 60; for (let i = 0; i < dicht; i++) tier(w * (.1 + r() * .8), h * (.24 + r() * .5), 6 + r() * 3, typ === 'laus' ? (r() < .75 ? '#7fae4c' : '#b8735f') : '#1d2022', r() * 6, .25); if (typ === 'laus') { x.fillStyle = '#4a5568'; x.beginPath(); x.ellipse(w * .6, h * .5, 24, 9, .4, 0, 7); x.fill(); x.fillStyle = '#e8963a'; for (const a of [-10, 0, 9]) { x.beginPath(); x.arc(w * .6 + a, h * .5 + a * .4, 3.4, 0, 7); x.fill(); } } }
  };

  /* ---------- Spatenprobe ---------- */
  B.spaten = (c, bild, f) => {
    const w = c.clientWidth, h = c.clientHeight, x = B.leinwand(c), r = rng(17), da = D.BODEN[f.boden].farbe, st = bild.boden || 'gut', wu = bild.wurzel || 'gut';
    x.fillStyle = '#dfe7e4'; x.fillRect(0, 0, w, h); const l = w * .2, b = w * .6, o = h * .2, H = h * .76;
    x.save(); x.beginPath(); x.moveTo(l, o); for (let i = 0; i <= 10; i++) x.lineTo(l + b * i / 10, o + (r() - .5) * 6); x.lineTo(l + b - 6, o + H); x.lineTo(l + 8, o + H); x.closePath(); x.clip();
    const g = x.createLinearGradient(0, o, 0, o + H); g.addColorStop(0, da[1]); g.addColorStop(.5, da[1]); g.addColorStop(.62, mix(da[0], '#c79a5a', .4)); g.addColorStop(1, mix(da[0], '#d3a868', .5)); x.fillStyle = g; x.fillRect(l, o - 8, b, H + 10);
    for (let i = 0; i < 260; i++) { const y = o + r() * H, gr = st === 'puffig' && y < o + H * .3 ? 5 + r() * 9 : 2 + r() * 7; x.fillStyle = ['rgba(255,230,190,.16)', 'rgba(20,10,0,.2)', 'rgba(255,230,190,.08)'][Math.floor(r() * 3)]; x.beginPath(); x.ellipse(l + r() * b, y, gr, gr * .8, r() * 3, 0, 7); x.fill(); }
    if (st === 'puffig') for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(20,10,4,.75)'; x.beginPath(); x.ellipse(l + r() * b, o + r() * H * .28, 3 + r() * 9, 2 + r() * 3, r(), 0, 7); x.fill(); }
    if (st === 'platte') for (let i = 0; i < 6; i++) { const y = o + H * (.42 + i * .06); x.fillStyle = i % 2 ? mix(da[0], '#fff', .1) : da[2]; x.beginPath(); x.moveTo(l, y); for (let j = 0; j <= 8; j++) x.lineTo(l + b * j / 8, y + (r() - .5) * 4); x.lineTo(l + b, y + H * .045); x.lineTo(l, y + H * .045); x.fill(); x.strokeStyle = 'rgba(20,10,4,.8)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(l, y + H * .05); x.lineTo(l + b, y + H * .05 + (r() - .5) * 4); x.stroke(); }
    if (st === 'nass') { x.fillStyle = 'rgba(104,122,134,.82)'; x.fillRect(l, o + H * .4, b, H); for (let i = 0; i < 26; i++) { x.fillStyle = '#b0683a'; x.beginPath(); x.ellipse(l + r() * b, o + H * (.42 + r() * .5), 2 + r() * 6, 1.6 + r() * 2, r() * 3, 0, 7); x.fill(); } }
    if (st === 'kruste') { x.fillStyle = '#b9ada0'; x.fillRect(l, o - 6, b, 17); x.strokeStyle = '#4a3a2c'; x.lineWidth = 1.6; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(l + b * i / 6, o - 5); x.lineTo(l + b * i / 6 + (r() - .5) * 12, o + 12); x.stroke(); } x.strokeStyle = '#e9e7b4'; x.lineWidth = 3; for (const a of [.3, .62]) { x.beginPath(); x.moveTo(l + b * a, o + 46); x.bezierCurveTo(l + b * a, o + 20, l + b * a + 6, o + 17, l + b * a + 24, o + 18); x.stroke(); } }
    if (st === 'gut' && wu === 'gut') { x.fillStyle = 'rgba(25,12,5,.65)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(l + r() * b, o + H * (.15 + r() * .7), 3, 0, 7); x.fill(); } x.strokeStyle = '#c98a80'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(l + b * .74, o + H * .3); x.bezierCurveTo(l + b * .8, o + H * .36, l + b * .7, o + H * .4, l + b * .8, o + H * .46); x.stroke(); }
    const k = f.k, hat = k && !k.tot && W.bbch(f) >= 10;
    if (hat) { const fw = wu === 'faul' ? '#8a6a44' : '#f1ead6'; x.lineCap = 'round';
      const wurzel = (a, y, wi, len, d) => { if (len < 6 || d > 4) return; let px = a, py = y; x.strokeStyle = fw; x.lineWidth = Math.max(.8, 3.4 - d); x.beginPath(); x.moveTo(px, py); const n = 7; for (let i = 0; i < n; i++) { wi += (r() - .5) * .4; if (wu === 'knick' && py > o + H * .4) wi = wi > Math.PI / 2 ? Math.PI - .06 : .06; px += Math.cos(wi) * len / n; py += Math.sin(wi) * len / n; if (wu === 'gerissen' && py > o + H * .14) break; x.lineTo(px, py); if (i && r() < (wu === 'stummel' ? .1 : .42)) x._ = [px, py, wi]; } x.stroke(); if (wu === 'stummel' || wu === 'gerissen') return; for (const s of [-.7, .7]) wurzel(px, py, wi + s * (.4 + r() * .5), len * .5, d + 1); wurzel(a + Math.cos(wi) * len * .3, y + Math.sin(wi) * len * .4, wi + (r() < .5 ? -.9 : .9), len * .5, d + 1); };
      for (const a of [.24, .5, .76]) { for (let i = 0; i < 4; i++) wurzel(l + b * a, o + 2, Math.PI / 2 + (i - 1.5) * .34, H * (wu === 'stummel' ? .15 : .34), wu === 'stummel' ? 0 : i % 2); if (wu === 'gallen') { x.fillStyle = '#e6d9b8'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(l + b * a + (r() - .5) * 26, o + 16 + r() * 42, 8 + r() * 6, 7 + r() * 8, r(), 0, 7); x.fill(); x.strokeStyle = '#b8a67c'; x.lineWidth = 1; x.stroke(); } } } }
    x.restore();
    if (hat) for (const a of [.24, .5, .76]) { x.save(); B.pflanze(x, l + b * a, o + 2, k.art, Math.min(29, W.bbch(f)), h * .55, r, bild.pflanze); x.restore(); }
    x.strokeStyle = '#55646a'; x.lineWidth = 1; x.font = '500 13px "Zilla Slab",serif'; x.fillStyle = '#44545a'; x.textAlign = 'right'; for (let i = 0; i <= 3; i++) { const y = o + H * i / 3.2; x.beginPath(); x.moveTo(l - 12, y); x.lineTo(l - 5, y); x.stroke(); x.fillText(`${i * 10} cm`, l - 16, y + 4); }
  };
  B.rolle = (c, st, f) => { /* Fingerprobe */
    const w = c.clientWidth, h = c.clientHeight, x = B.leinwand(c), r = rng(9), da = D.BODEN[f.boden].farbe; x.fillStyle = '#dfe7e4'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e2b596'; x.beginPath(); x.moveTo(-10, h * .86); x.bezierCurveTo(w * .1, h * .5, w * .3, h * .55, w * .5, h * .56); x.bezierCurveTo(w * .8, h * .58, w * .86, h * .48, w + 10, h * .62); x.lineTo(w + 10, h + 9); x.lineTo(-10, h + 9); x.fill(); x.strokeStyle = 'rgba(150,90,65,.5)'; x.lineWidth = 2; for (const a of [.3, .48]) { x.beginPath(); x.moveTo(w * a, h); x.quadraticCurveTo(w * (a + .04), h * .8, w * (a + .22), h * .7); x.stroke(); }
    const y = h * .5, nass = st === 'nass' || st === 'feucht', farbe = nass ? da[2] : da[1], dick = { nass: 7, feucht: 8, grenz: 14, gut: 24 }[st];
    if (st === 'trocken' || st === 'frost') for (let i = 0; i < 90; i++) { x.fillStyle = st === 'frost' ? mix(da[1], '#e6f2fa', r() * .7) : da[Math.floor(r() * 2)]; x.beginPath(); x.arc(w * (.3 + r() * .4), y + (r() - .5) * h * .22 + 6, 2 + r() * (st === 'frost' ? 10 : 3), 0, 7); x.fill(); }
    else if (st === 'gut') for (let i = 0; i < 6; i++) { x.fillStyle = farbe; x.beginPath(); x.ellipse(w * (.26 + i * .1), y + (r() - .5) * 12, 17, 13, r(), 0, 7); x.fill(); for (let j = 0; j < 9; j++) { x.fillRect(w * (.26 + i * .1) + (r() - .5) * 44, y + 10 + r() * 16, 3, 3); } }
    else { x.lineCap = 'round'; x.strokeStyle = farbe; x.lineWidth = dick; x.beginPath(); x.moveTo(w * .16, y); x.bezierCurveTo(w * .35, y - 16, w * .6, y + 18, w * .84, y - 4); x.stroke(); if (nass) { x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(w * .18, y - 3); x.bezierCurveTo(w * .35, y - 19, w * .6, y + 15, w * .82, y - 7); x.stroke(); } if (st === 'grenz') { x.strokeStyle = '#dfe7e4'; x.lineWidth = 2.5; for (const a of [.35, .5, .66]) { x.beginPath(); x.moveTo(w * a, y - 14); x.lineTo(w * a + 4, y + 14); x.stroke(); } } }
    x.fillStyle = '#e8b43a'; x.fillRect(w * .1, h * .14, w * .7, 9); x.fillStyle = '#c98f20'; x.fillRect(w * .1, h * .14 + 5, w * .7, 4); x.fillStyle = '#ecd3a8'; x.beginPath(); x.moveTo(w * .8, h * .14); x.lineTo(w * .86, h * .14 + 4.5); x.lineTo(w * .8, h * .14 + 9); x.fill();
  };

  /* ---------- Fahrzeuge von oben, Fahrtrichtung +x, Mitte Hinterachse ---------- */
  const rr = (x, a, b, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  B.traktor = (x, ps) => {
    const g = ps > 120 ? 1.18 : ps > 80 ? 1.06 : .94, rot = ps > 80 ? '#2f7d43' : '#c63d2c'; x.save(); x.scale(g, g);
    x.fillStyle = 'rgba(15,20,10,.28)'; x.beginPath(); x.ellipse(15, 5, 28, 15, 0, 0, 7); x.fill();
    for (const d of [-1, 1]) { rr(x, -10, d * 12 - 4, 21, 8, 2.5, '#22211f'); rr(x, 24, d * 9.5 - 2.7, 13, 5.4, 2, '#22211f'); x.strokeStyle = '#4b4843'; x.lineWidth = 1; for (let i = -8; i < 10; i += 3.4) { x.beginPath(); x.moveTo(i, d * 12 - 3.4); x.lineTo(i + 1.6, d * 12 + 3.4); x.stroke(); } }
    rr(x, 9, -5.4, 30, 10.8, 3.4, rot); rr(x, 11, -1.4, 26, 2.8, 1, mix(rot, '#ffffff', .3)); rr(x, 36.5, -4.6, 3, 9.2, 1, '#2b2b2b');
    rr(x, -7, -8.4, 17, 16.8, 3, ps > 80 ? '#e9ecec' : mix(rot, '#000000', .25)); rr(x, -4.500, -6.4, 12, 12.8, 2, ps > 80 ? '#7fa5b0' : '#b9ab8a'); if (ps <= 80) { x.fillStyle = '#3b4a6b'; x.beginPath(); x.arc(-.5, 0, 4, 0, 7); x.fill(); x.fillStyle = '#d9b27a'; x.beginPath(); x.arc(.7, 0, 2.7, 0, 7); x.fill(); }
    x.fillStyle = '#3a3a3a'; x.beginPath(); x.arc(24, 6.400, 1.8, 0, 7); x.fill(); x.restore();
  };
  /* Anbaugerät: Ursprung = Arbeitslinie, b = Breite in Pixeln, an = in Arbeit */
  B.geraet = (x, art, b, an, t) => {
    const h = b / 2; x.strokeStyle = '#3d4246'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(17, 0); x.lineTo(0, 0); x.stroke();
    if (art === 'pflug') { x.strokeStyle = '#2f5f9e'; x.lineWidth = 4; x.beginPath(); x.moveTo(10, -h); x.lineTo(-10, h); x.stroke(); const n = Math.round(b / 10); for (let i = 0; i < n; i++) { const q = (i + .5) / n, a = 10 - q * 20, y = -h + q * b; x.fillStyle = '#c9d0d4'; x.beginPath(); x.moveTo(a + 3, y - 4); x.lineTo(a - 9, y + 6); x.lineTo(a - 5, y - 4); x.fill(); } }
    else if (art === 'streuer') { x.fillStyle = '#e0892b'; x.beginPath(); x.moveTo(8, -13); x.lineTo(8, 13); x.lineTo(-6, 9); x.lineTo(-6, -9); x.fill(); x.fillStyle = '#f7f3e6'; x.fillRect(-3, -7, 8, 14); if (an) { x.fillStyle = 'rgba(250,250,240,.95)'; for (let i = 0; i < 46; i++) { const w = Math.PI + (Math.random() - .5) * 2.9, l = Math.random() * h; x.fillRect(Math.cos(w) * l * .5 - 6, Math.sin(w) * l, 1.6, 1.6); } } }
    else if (art === 'spritze') { rr(x, -4, -11, 15, 22, 4, '#e9edef'); rr(x, 0, -7, 7, 14, 3, '#5aa06b'); x.strokeStyle = '#d0a02a'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-6, -h); x.lineTo(-6, h); x.stroke(); if (an) { x.fillStyle = 'rgba(225,240,250,.42)'; for (let i = -h; i < h; i += 6) { x.beginPath(); x.moveTo(-6, i + 3); x.lineTo(-17 - Math.random() * 3, i - 1); x.lineTo(-17 - Math.random() * 3, i + 7); x.fill(); } } }
    else if (art === 'walze') { for (let i = -h; i < h; i += 5) rr(x, -6, i, 12, 4.4, 1.6, i / 5 % 2 ? '#6d7276' : '#8c9296'); }
    else if (art === 'lege') { rr(x, -8, -h, 20, b, 3, '#5a6f7a'); rr(x, -4, -h + 3, 13, b - 6, 2, '#6b4d2c'); x.fillStyle = '#d9b36a'; for (let i = 0; i < b * 1.4; i++) { x.beginPath(); x.arc(-3 + (i * 7 % 12), -h + 5 + (i * 11 % Math.max(1, b - 10)), 1.7, 0, 7); x.fill(); } x.fillStyle = '#2f3a40'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(-13, -h + (i + .5) * b / 4, 3.4, 0, 7); x.fill(); } }
    else if (art === 'saat' || art === 'korn') { rr(x, -3, -h, 13, b, 2, art === 'saat' ? '#c8402f' : '#3a7a4c'); rr(x, 0, -h + 3, 7, b - 6, 1.6, '#e9d9a8'); x.strokeStyle = '#444'; x.lineWidth = 1; for (let i = -h + 2; i < h; i += art === 'saat' ? 4.6 : 12) { x.beginPath(); x.moveTo(-3, i); x.lineTo(-10, i); x.stroke(); } }
    else if (art === 'bett') { rr(x, -6, -h, 12, b, 2, '#d09b2a'); x.strokeStyle = '#4b4b4b'; x.lineWidth = 1.6; for (let i = -h + 4; i < h; i += 7) { x.save(); x.translate(0, i); x.rotate(t * 9 + i); x.beginPath(); x.moveTo(-4, 0); x.lineTo(4, 0); x.stroke(); x.restore(); } }
    else if (art === 'striegel') { x.strokeStyle = '#c7a12e'; x.lineWidth = 2; for (const a of [-7, 0, 7]) { x.beginPath(); x.moveTo(a, -h); x.lineTo(a, h); x.stroke(); } x.strokeStyle = '#555'; x.lineWidth = .8; for (let i = -h; i < h; i += 4) { x.beginPath(); x.moveTo(-7, i); x.lineTo(-13, i); x.stroke(); } }
    else { x.strokeStyle = art === 'tief' ? '#7b3fa0' : '#2f5f9e'; x.lineWidth = 3; for (const a of [-7, 3]) { x.beginPath(); x.moveTo(a, -h); x.lineTo(a, h); x.stroke(); } for (let i = -h + 3, j = 0; i < h; i += art === 'tief' ? 13 : 7, j++) { x.fillStyle = '#c9d0d4'; x.fillRect((j % 2 ? -9 : 1), i - 1.4, 6, 2.8); } }
  };
  B.drescher = (x, b, t, voll, gr = 1) => {
    x.fillStyle = 'rgba(15,20,10,.28)'; x.beginPath(); x.ellipse(-8, 6, 34 * gr, 20, 0, 0, 7); x.fill();
    for (const d of [-1, 1]) { rr(x, -2, d * 15 - 5, 22, 10, 3, '#22211f'); rr(x, -36, d * 10 - 3, 12, 6, 2, '#22211f'); }
    rr(x, -42, -12, 60, 24, 4, gr > 1 ? '#7aa63a' : '#d9a92b'); rr(x, -40, -9, 12, 18, 3, 'rgba(0,0,0,.18)'); rr(x, -22, -9, 22, 18, 2, '#5a4a2c'); if (voll > .02) { x.fillStyle = '#e8bf55'; x.beginPath(); x.roundRect(-21, -8, 20, 16 * Math.min(1, voll) + .01, 2); x.fill(); }
    rr(x, 4, -9, 13, 18, 3, '#86b3bd'); rr(x, 17, -5, 14, 10, 1, '#8a8f92'); rr(x, 29, -b / 2 - 2, 9, b + 4, 2, '#b23a2a'); x.strokeStyle = '#e8d9a0'; x.lineWidth = 1.4; const p = (t * 7) % 1; for (let i = 0; i < 4; i++) { const a = 36 + ((i / 4 + p) % 1) * 10; x.beginPath(); x.moveTo(a, -b / 2); x.lineTo(a, b / 2); x.stroke(); }
    x.strokeStyle = '#e8d9a0'; x.beginPath(); x.moveTo(36, -b / 2); x.lineTo(46, -b / 2); x.moveTo(36, b / 2); x.lineTo(46, b / 2); x.stroke();
  };
  B.wagen = (x, voll, farbe) => { x.fillStyle = 'rgba(15,20,10,.28)'; x.fillRect(-24, -10, 52, 26); for (const a of [-17, 14]) for (const d of [-1, 1]) rr(x, a - 5, d * 14 - 3, 11, 6, 2, '#22211f'); rr(x, -26, -13, 52, 26, 2, '#2e6a48'); rr(x, -23, -10, 46, 20, 1, '#3b3426'); if (voll > 0) { x.fillStyle = farbe; x.globalAlpha = Math.min(1, .35 + voll); x.beginPath(); x.ellipse(0, 0, 23 * Math.min(1, .3 + voll), 10 * Math.min(1, .4 + voll), 0, 0, 7); x.fill(); x.globalAlpha = 1; } x.strokeStyle = '#444'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(26, 0); x.lineTo(38, 0); x.stroke(); };
  window.B = B;
})();
