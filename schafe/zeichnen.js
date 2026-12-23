// Alles, was man auf der Weide sieht. Zeichnet in Weide-Einheiten auf eine 2D-Leinwand.
(function (root) {
  const { ecke, oben, radius, BELL_PAUSE } = root.Herde;
  const TINTE = '#2b1145', TAU = Math.PI * 2;
  const DUNKEL = ['#b81f2f', '#1746c4', '#d99a00', '#0a8a4e', '#c63d92', '#128a9c'], HELL = ['#ffb3ab', '#a9c4ff', '#ffe58a', '#9be8c2', '#ffd6ec', '#d5f8fa'];
  const LAND = {
    wiese: { grund: '#cfe58a', halm: '#aacb5c', fleck: '#dcee9f', blume: ['#fff', '#ff9ec4'], zahl: 'rgba(43,17,69,.2)' },
    heide: { grund: '#e6b9d6', halm: '#c987b4', fleck: '#f0cce3', blume: ['#8f4bb0', '#fff'], zahl: 'rgba(43,17,69,.24)' },
    winter: { grund: '#e6eff8', halm: '#b4cbe0', fleck: '#f5f9fd', blume: ['#c5d8ea', '#c5d8ea'], zahl: 'rgba(43,17,69,.24)' },
    herbst: { grund: '#f2c4a0', halm: '#d08e62', fleck: '#f8d6b8', blume: ['#d3542c', '#a8432a'], zahl: 'rgba(43,17,69,.24)' },
    alm: { grund: '#b3d6b4', halm: '#7fae88', fleck: '#c6e2c4', blume: ['#5b6fd6', '#fff'], zahl: 'rgba(43,17,69,.24)' },
    nacht: { grund: '#4d4a8f', halm: '#37346f', fleck: '#5a57a3', blume: ['#fff3a8', '#8d8ae0'], zahl: 'rgba(255,255,255,.3)' },
  };
  const kreis = (c, x, y, r, f) => { if (f) c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const oval = (c, x, y, a, b, w, f) => { if (f) c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, w || 0, 0, TAU); c.fill(); };
  const strich = (c, f, w, ...p) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  function rng(a) { return () => { a = Math.imul(a ^ a >>> 15, a | 1) + 0x6D2B79F5 | 0; return ((a ^ a >>> 14) >>> 0) / 4294967296; }; }

  /** Der Boden ändert sich in der Runde nicht und wird nur einmal gemalt. */
  function boden(w, k) {
    const b = document.createElement('canvas'); b.width = Math.ceil(w.W * k); b.height = Math.ceil(w.H * k);
    const c = b.getContext('2d'), l = LAND[w.runde.id], z = rng(w.runde.id.length * 97 + 5); c.scale(k, k);
    c.fillStyle = l.grund; c.fillRect(0, 0, w.W, w.H);
    for (let i = 0; i < 9; i++) oval(c, z() * w.W, z() * w.H, 40 + z() * 50, 20 + z() * 26, z() * 3, l.fleck);
    for (let i = 0; i < w.W * w.H / 2100; i++) { const x = z() * w.W, y = z() * w.H; strich(c, l.halm, 2.2, x - 3.5, y - 5, x, y, x, y - 7); strich(c, l.halm, 2.2, x, y, x + 3.5, y - 5); }
    for (let i = 0; i < 26; i++) {
      const x = z() * w.W, y = z() * w.H, f = l.blume[i % 2];
      for (let q = 0; q < 5; q++) kreis(c, x + Math.cos(q * TAU / 5) * 2.5, y + Math.sin(q * TAU / 5) * 2.5, 1.9, f);
      kreis(c, x, y, 1.6, '#ffc400');
    }
    for (const { x, y, r } of w.eis) { oval(c, x, y, r + 5, r + 5, 0, '#fff'); kreis(c, x, y, r, '#a9ddf3'); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
      for (let i = -3; i < 4; i++) strich(c, '#c9ecfa', i % 2 ? 7 : 14, x - 110 + i * 38, y + 70, x + 40 + i * 38, y - 80);
      strich(c, '#7cc0de', 2, x - 52, y + 22, x - 30, y + 14, x - 22, y + 30, x - 4, y + 26); strich(c, '#7cc0de', 2, x + 30, y - 46, x + 44, y - 30, x + 62, y - 34); c.restore();
    }
    for (const h of w.hunde) {
      const e = ecke(w, h.i), farbe = Bande.colors[h.i];
      const pr = radius(w, h.i); kreis(c, e.x, e.y, pr, HELL[h.i]);
      c.save(); c.beginPath(); c.arc(e.x, e.y, pr, 0, TAU); c.clip();
      for (let i = 0; i < 46; i++) { const a = z() * TAU, r = Math.sqrt(z()) * pr, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r, q = z() * 3; strich(c, 'rgba(255,255,255,.55)', 2.4, x, y, x + Math.cos(q) * 9, y + Math.sin(q) * 9); }
      c.restore();
      // Pflöcke ringsum: die Grenze ist zu sehen, Schafe und Hunde laufen aber hindurch.
      c.setLineDash([1, 12]); c.strokeStyle = farbe; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(e.x, e.y, pr, 0, TAU); c.stroke(); c.setLineDash([]);
    }
    for (const o of w.hindernisse) {
      if (o.art === 'teich') {
        oval(c, o.x, o.y, o.r + 4, o.r + 2, 0, '#f4dfb0'); oval(c, o.x, o.y, o.r - 1, o.r - 3, 0, '#6cc9e8'); oval(c, o.x - 7, o.y - 9, o.r - 17, o.r - 22, -.3, '#8fdaf2');
        for (const [x, y] of [[17, 13], [6, 20]]) { oval(c, o.x + x, o.y + y, 8, 6, .3, '#3fae6b'); kreis(c, o.x + x + 1, o.y + y - 1, 2.6, '#fff'); }
      } else if (o.art === 'busch') {
        oval(c, o.x + 3, o.y + 5, o.r + 1, o.r, 0, 'rgba(43,17,69,.2)');
        const [dunkel, hell] = w.runde.id === 'herbst' ? ['#a8432a', '#d3542c'] : ['#2f7d55', '#45a06d'];
        for (let i = 0; i < 7; i++) kreis(c, o.x + Math.cos(i * TAU / 7) * o.r * .62, o.y + Math.sin(i * TAU / 7) * o.r * .62 + 1.5, o.r * .42, dunkel);
        for (let i = 0; i < 7; i++) kreis(c, o.x + Math.cos(i * TAU / 7) * o.r * .52, o.y + Math.sin(i * TAU / 7) * o.r * .52 - 1, o.r * .4, hell);
        kreis(c, o.x, o.y - 1, o.r * .5, hell); for (const [x, y] of [[-6, -4], [5, 3], [3, -8], [-5, 6]]) kreis(c, o.x + x, o.y + y, 1.8, '#fff');
      } else if (o.art === 'fels') {
        oval(c, o.x + 3, o.y + 6, o.r + 1, o.r - 1, 0, 'rgba(43,17,69,.22)'); const e = (r, dx, dy, f) => { c.fillStyle = f; c.beginPath(); [1, .86, 1.02, .9, 1, .88, .97].forEach((q, i) => c.lineTo(o.x + dx + Math.cos(i * TAU / 7) * r * q, o.y + dy + Math.sin(i * TAU / 7) * r * q)); c.fill(); };
        e(o.r + 1, 0, 0, '#75708c'); e(o.r * .74, -2, -4, '#9a95b0'); strich(c, '#5f5a78', 2, o.x + 1, o.y - 9, o.x + 5, o.y - 1, o.x + 1, o.y + 6);
      } else {
        oval(c, o.x + 3, o.y + 5, o.r + 1, o.r, 0, 'rgba(43,17,69,.2)'); kreis(c, o.x, o.y, o.r, '#f2b632');
        c.strokeStyle = '#c98412'; c.lineWidth = 2.6; c.beginPath();
        for (let a = 0; a < 17; a += .2) { const r = 1 + a * (o.r - 4) / 17; c.lineTo(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r); } c.stroke();
      }
    }
    return b;
  }

  function beine(c, lauf, x1, x2, y, l, f) {
    const s = Math.sin(lauf * .22) * l;
    strich(c, f, 3.6, x1, -y, x1 + s, -y); strich(c, f, 3.6, x2, y, x2 + s, y); strich(c, f, 3.6, x1, y, x1 - s, y); strich(c, f, 3.6, x2, -y, x2 - s, -y);
  }
  function augen(c, x, y, r, zu) {
    for (const s of [-1, 1]) {
      if (zu) { strich(c, TINTE, 1.5, x - 1.6, s * y - 1.6, x + 1.6, s * y + 1.6); strich(c, TINTE, 1.5, x - 1.6, s * y + 1.6, x + 1.6, s * y - 1.6); }
      else { kreis(c, x, s * y, r, '#fff'); kreis(c, x + r * .38, s * y, r * .58, TINTE); }
    }
  }

  function schaf(c, s, t) {
    const g = s.gold, angst = s.schreck > .15, hops = angst ? Math.abs(Math.sin(s.lauf * .13)) * 2.4 : 0;
    oval(c, s.x + 2, s.y + 4 + hops, s.r + 2, s.r, 0, 'rgba(43,17,69,.2)');
    if (g) { // Strahlen, damit man das goldene Schaf sofort findet
      c.save(); c.translate(s.x, s.y); c.rotate(t * .7); c.fillStyle = '#fff3a8'; c.beginPath();
      for (let i = 0; i < 20; i++) { const r = i % 2 ? 15 : 20.5; c.lineTo(Math.cos(i * TAU / 20) * r, Math.sin(i * TAU / 20) * r); } c.fill(); c.restore();
    }
    c.save(); c.translate(s.x, s.y - hops); c.rotate(s.a);
    beine(c, s.lauf, 5, -5, 6.5, 3.4, '#4a2a6b');
    const n = s.schwarz, wolle = g ? '#ffc400' : n ? '#43345c' : '#fff', schatten = g ? '#e39a00' : n ? '#24163a' : '#d9d3ea', kopf = n ? '#b9a6d6' : '#4a2a6b';
    if (n) for (let i = 0; i < 8; i++) kreis(c, -1.5 + Math.cos(i * TAU / 8) * 7, Math.sin(i * TAU / 8) * 5.6 + .4, 6, '#b9a6d6'); // heller Rand, damit es auch nachts zu sehen ist
    for (let i = 0; i < 8; i++) kreis(c, -1.5 + Math.cos(i * TAU / 8) * 7, Math.sin(i * TAU / 8) * 5.6 + .9, 4.6, schatten);
    for (let i = 0; i < 8; i++) kreis(c, -1.5 + Math.cos(i * TAU / 8) * 6.4, Math.sin(i * TAU / 8) * 5, 4.3, wolle);
    oval(c, -1.5, 0, 8, 6, 0, wolle);
    c.strokeStyle = schatten; c.lineWidth = 1.5; c.beginPath(); c.arc(-4, -1.5, 2.6, .4, 3.4); c.stroke(); c.beginPath(); c.arc(0, 2.4, 2.4, 3.4, 6.2); c.stroke();
    oval(c, 7.4, -5.2, 3.3, 1.8, -.9, kopf); oval(c, 7.4, 5.2, 3.3, 1.8, .9, kopf);
    oval(c, 10, 0, 5.4, 4.3, 0, kopf);
    oval(c, 6, 0, 2.6, 3.6, 0, wolle);
    augen(c, 10.4, 2.5, angst ? 2.3 : 1.8);
    c.restore();
  }

  function hund(c, h, t) {
    const f = Bande.colors[h.i], d = DUNKEL[h.i], k = h.benommen > 0, laeuft = Math.hypot(h.vx, h.vy) > 14;
    if (h.turbo > 0) for (let i = 1; i < 5; i++) { c.globalAlpha = .4 - i * .08; oval(c, h.x - h.vx * i * .045, h.y - h.vy * i * .045, 12 - i, 8 - i, h.a, f); c.globalAlpha = 1; }
    if (h.futter > 0) { c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.setLineDash([5, 8]); c.lineDashOffset = -t * 16; c.beginPath(); c.arc(h.x, h.y, 60 + Math.sin(t * 5) * 3, 0, TAU); c.stroke(); c.setLineDash([]); }
    oval(c, h.x + 2, h.y + 5, 15, 11, h.a, 'rgba(43,17,69,.24)');
    c.save(); c.translate(h.x, h.y); c.rotate(h.a + (k ? Math.sin(t * 22) * .25 : 0)); c.scale(1.14, 1.14);
    beine(c, h.lauf * .8, 6, -8, 7, 4.4, d);
    const wedel = Math.sin(t * (laeuft ? 18 : 9)) * 5;
    strich(c, d, 4.6, -11, 0, -17, wedel * .5, -21, wedel); kreis(c, -21, wedel, 2.5, '#fff');
    oval(c, -3, 0, 12, 7.6, 0, d); oval(c, -3, -.7, 11.4, 6.6, 0, f); oval(c, -4, -.5, 7, 2.2, 0, d);
    oval(c, 5, 0, 3.6, 7.2, 0, '#fff'); // weißer Kragen wie beim Border Collie
    oval(c, 9, -7, 5.4, 3, -2.5, d); oval(c, 9, 7, 5.4, 3, 2.5, d);
    kreis(c, 11, 0, 7.2, f); oval(c, 15.5, 0, 5.6, 3.8, 0, '#fff'); oval(c, 11, 0, 5, 1.7, 0, '#fff');
    oval(c, 20, 0, 2.2, 2.5, 0, TINTE); augen(c, 12.2, 4.1, 2.5, k);
    if (h.futter > 0) { c.translate(23, 0); eimer(c); }
    c.restore();
    if (k) for (let i = 0; i < 3; i++) stern(c, h.x + Math.cos(t * 7 + i * 2.1) * 17, h.y - 12 + Math.sin(t * 7 + i * 2.1) * 6, 4, '#fff');
    if (h.bell > 0) { // Pause bis zum nächsten Bellen
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(h.x, h.y, 21, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - h.bell / BELL_PAUSE)); c.stroke();
    }
  }
  function eimer(c) { kreis(c, 0, 0, 7.4, '#8b93a8'); kreis(c, 0, 0, 5.8, '#5f6780'); for (const [x, y] of [[-2, -2], [2.4, -1], [0, 2.4], [-3, 1.6], [2, 2.6]]) kreis(c, x, y, 2, '#ffc400'); strich(c, '#c9cfdd', 1.8, -7, 0, 0, -9, 7, 0); }
  function knochen(c) { strich(c, '#fff', 5.5, -6, 0, 6, 0); for (const x of [-7, 7]) for (const y of [-3, 3]) kreis(c, x, y, 3.5, '#fff'); }
  function sache(c, s, t, bald) {
    if (bald && t * 6 % 1 < .4) return;
    const y = Math.sin(t * 4) * 2; oval(c, s.x, s.y + 13, 11, 4, 0, 'rgba(43,17,69,.22)');
    c.save(); c.translate(s.x, s.y + y); kreis(c, 0, 0, 16, s.art === 'knochen' ? '#ff6b4a' : '#8a5cf0'); c.scale(1.15, 1.15); if (s.art === 'knochen') { c.rotate(-.6); knochen(c); } else eimer(c); c.restore();
  }
  function bock(c, b, t) {
    const z = b.zielt > 0, w = z ? Math.sin(t * 40) * 1.3 : 0;
    if (z) { c.globalAlpha = .5; c.setLineDash([2, 13]); strich(c, '#ff4b4b', 7, b.x + b.rx * 26, b.y + b.ry * 26, b.x + b.rx * 150, b.y + b.ry * 150); c.setLineDash([]); c.globalAlpha = 1; }
    oval(c, b.x + 2, b.y + 6, 19, 13, b.a, 'rgba(43,17,69,.26)');
    c.save(); c.translate(b.x + w, b.y); c.rotate(b.a); c.scale(1.25, 1.25);
    beine(c, z ? t * 130 : b.lauf * .8, 6, -7, 8, 4.4, '#4a2f22');
    oval(c, -3, .8, 13, 9, 0, '#8a5a3c'); oval(c, -3, 0, 12, 8, 0, '#b98256'); oval(c, -5, 0, 7, 3, 0, '#d2a077'); kreis(c, -16, 0, 3, '#fff');
    kreis(c, 10, 0, 7, '#b98256'); oval(c, 16, 0, 5, 3.8, 0, '#f0d5b8'); oval(c, 20, 0, 1.6, 2.2, 0, TINTE);
    for (const s of [-1, 1]) { // eingerollte Hörner
      c.strokeStyle = '#f7eedd'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(11, s * 4); c.quadraticCurveTo(8, s * 13, 0, s * 12); c.quadraticCurveTo(-4, s * 10, -1, s * 7.5); c.stroke();
      for (const [x, y] of [[8.5, 8.5], [4, 11.5]]) strich(c, '#cdbb98', 1.4, x - 1.6, s * (y - 1.6), x + 1, s * (y + 2));
    }
    augen(c, 12.5, 3.2, 2.2); if (z || b.rennt > 0) for (const s of [-1, 1]) strich(c, '#c92636', 1.8, 10, s * 5.4, 14.5, s * 2.2);
    c.restore();
  }
  function stern(c, x, y, r, f) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = i * TAU / 10 - Math.PI / 2; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }

  function wolf(c, f, t) {
    oval(c, f.x + 2, f.y + 6, 20, 13, f.a, 'rgba(20,5,40,.35)');
    c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.scale(1.4, 1.4);
    beine(c, f.lauf * .7, 6, -8, 7, 4.6, '#1d0b30');
    const q = Math.sin(t * 7) * 3; c.fillStyle = '#1d0b30'; c.beginPath(); c.moveTo(-9, -4); c.quadraticCurveTo(-20, -6 + q, -26, q); c.quadraticCurveTo(-18, 6 + q, -9, 4); c.fill();
    oval(c, -2, 0, 13, 7.5, 0, '#1d0b30'); oval(c, -2, -.7, 11.5, 6, 0, '#7a6f96');
    c.fillStyle = '#7a6f96'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(2 - i * 4, -4); c.lineTo(-6 - i * 4, 0); c.lineTo(2 - i * 4, 4); c.fill(); }
    c.fillStyle = '#1d0b30'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(12, s * 5); c.lineTo(4, s * 11); c.lineTo(6, s * 3); c.fill(); }
    kreis(c, 11, 0, 7, '#7a6f96'); c.beginPath(); c.moveTo(13, -5); c.lineTo(24, -1.8); c.lineTo(24, 1.8); c.lineTo(13, 5); c.fill();
    kreis(c, 23.5, 0, 2.4, '#1d0b30');
    for (const s of [-1, 1]) { oval(c, 13, s * 3.6, 2.6, 1.8, s * .5, '#ffe14a'); kreis(c, 13.8, s * 3.4, 1, '#1d0b30'); }
    c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(18, s * 3.4); c.lineTo(20, s * 5.6); c.lineTo(21.5, s * 2.8); c.fill(); }
    c.restore();
  }

  const schrift = (g) => `800 ${g}px Grandstander,system-ui,sans-serif`;
  function text(c, s, x, y, g, f, kopf, rand) {
    c.save(); c.translate(x, y); if (kopf) c.rotate(Math.PI); c.font = schrift(g); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (rand) { c.strokeStyle = rand; c.lineWidth = g * .26; c.strokeText(s, 0, g * .06); }
    c.fillStyle = f; c.fillText(s, 0, g * .06);
    if (s === '6' || s === '9') strich(c, f, g * .1, -g * .2, g * .48, g * .2, g * .48); // sonst sind 6 und 9 von gegenüber nicht zu unterscheiden
    c.restore();
  }

  /** b: { boden, effekte, t, stand, oben (sitzt oben ein Mensch?), menschen } */
  function bild(c, w, b) {
    const { t } = b, l = LAND[w.runde.id];
    c.drawImage(b.boden, 0, 0, w.W, w.H);
    const zeit = w.runde.stechen ? '' : String(Math.ceil(w.rest)), eng = w.rest <= 10 && !w.aus, gz = eng ? 62 + (w.rest % 1) * 14 : 50, fz = eng ? (w.runde.id === 'nacht' ? '#ff9a94' : 'rgba(200,20,40,.62)') : l.zahl;
    if (w.quer) { text(c, zeit, w.W - 34, w.H / 2 + 26, gz * .8, fz, false); text(c, zeit, w.W - 34, w.H / 2 - 26, gz * .8, fz, true); } else {
      text(c, zeit, 180, w.H / 2 + 76, gz, fz, false);
      if (b.oben) text(c, zeit, 180, w.H / 2 - 76, gz, fz, true);
    }
    for (const e of b.effekte) if (e.art === 'wuff') {
      const p = e.t / .45; c.globalAlpha = 1 - p; c.strokeStyle = '#fff'; c.lineWidth = 9 * (1 - p) + 1; c.beginPath(); c.arc(e.x, e.y, 18 + 64 * Math.sqrt(p), 0, TAU); c.stroke(); c.globalAlpha = 1;
    }
    if (w.sache) sache(c, w.sache, t, w.sache.bis - w.t < 2.5);
    for (const s of w.schafe) schaf(c, s, t);
    if (w.bock) bock(c, w.bock, t);
    for (const h of w.hunde) hund(c, h, t);
    if (w.wolf) wolf(c, w.wolf, t);
    if (w.runde.id === 'nacht') {
      c.fillStyle = 'rgba(20,10,70,.2)'; c.fillRect(0, 0, w.W, w.H);
    }
    // Der Stand liegt über den Schafen, damit er auch im vollen Pferch lesbar bleibt.
    if (!w.runde.stechen) for (const h of w.hunde) {
      const e = ecke(w, h.i), rechts = e.x > w.W / 2, unten = !oben(w, h.i);
      text(c, w.runde.pruefung && !h.i ? w.schafe.filter((s) => s.in === 0 && !s.schwarz).length + '/' + b.ziel : String(b.stand[h.i]), e.x + (w.runde.pruefung && !h.i ? 26 : 0) + (w.quer ? 0 : rechts ? -25 : 25), e.y + (unten ? -25 : 25), 40, DUNKEL[h.i], b.oben && !unten, '#fff');
    }
    for (const e of b.effekte) {
      const kopf = b.oben && e.y < w.H / 2;
      if (e.text) { const p = e.t / e.dauer; c.globalAlpha = Math.min(1, (1 - p) * 3); text(c, e.text, Math.max(24, Math.min(w.W - 24, e.x)), e.y + (kopf ? 1 : -1) * (14 + 20 * p), e.g || 19, e.farbe, kopf, e.rand || TINTE); c.globalAlpha = 1; }
    }
    if (b.warnung > 0 && w.wolf) { const x = Math.max(26, Math.min(w.W - 26, w.wolf.x)); text(c, '!', x, w.wolf.y - 34, 40, '#ff4b4b', false, '#fff'); }
  }

  root.Zeichnen = { boden, bild, hund, schaf, wolf, bock, sache, DUNKEL };
})(this);
