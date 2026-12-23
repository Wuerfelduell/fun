/* Die Handgriffe: kurze Geschicklichkeitsarbeiten. Hand.start(name, titel, fertig, opt) ruft fertig(q) mit q von 0 bis 1, bei Abbruch mit null.
   blasen und walzen bekommen in opt die echte Schmelze und legen ihr Ergebnis in opt.erg ab.
   Gezeichnet wird in Einheiten: 360 breit, HO hoch (je nach Bildschirm). */
(function () {
'use strict';
let g, HO = 480, t = 0, sp = null, dran = false, box, cv, ende = null, ruf = null, letzt = 0;
const klemm = (x, a, b) => Math.min(b, Math.max(a, x)), Z = Math.random;
const R = (c, x, y, b, h) => { g.fillStyle = c; g.fillRect(x, y, b, h); };
const RR = (c, x, y, b, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, b, h, r); g.fill(); };
const P = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const L = (c, b, ...p) => { g.strokeStyle = c; g.lineWidth = b; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const E = (c, x, y, a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b == null ? a : b, 0, 0, 7); g.fill(); };
const T = (s, x, y, n = 15, c = '#dfe9e7', a = 'center', f = 500) => { g.fillStyle = c; g.font = `${f} ${n}px "Barlow Semi Condensed",sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const balken = (x, y, b, h, v, von, bis, c = '#f08a35') => { R('#0e1b1f', x, y, b, h); R('rgba(120,200,150,.4)', x + b * von, y, b * (bis - von), h); R(c, x, y, b * klemm(v, 0, 1), h); L('#bfe6cf', 2, x + b * von, y - 3, x + b * von, y + h + 3); L('#bfe6cf', 2, x + b * bis, y - 3, x + b * bis, y + h + 3); };
const komma = (x, n = 2) => x.toFixed(n).replace('.', ',');
const fertig = (q, text) => { if (ende) return; ende = { q: klemm(q, 0, 1), text }; schluss(); };

const SPIELE = {
  /* Greiferkran: Katze ziehen, Greifer senken, über dem Trichter öffnen. Der Greifer pendelt. */
  kran: () => {
    const luken = [2, 2, 2, 2], s = { x: 290, ziel: 290, v: 0, w: 0, wv: 0, z: 0, voll: false, ph: 'frei', q: null, raus: 0, weg: 0, schief: 0 }, n = 6;
    const lx = (i) => 38 + i * 46, tx = 300;
    const kai = () => HO * .62;
    return {
      lage: () => ({ s, luken }), // für test/browser.js
      text: 'Zieh die Katze hin und her. Der Knopf senkt den Greifer, über dem Trichter öffnet er ihn. Lade das Schiff gleichmäßig aus, sonst legt es sich schief.',
      knopf: [['Greifer', () => { if (s.ph !== 'frei') return; if (s.voll) { if (Math.abs(s.x - tx) > 60) return; const da = s.x + Math.sin(s.w) * 90; if (Math.abs(da - tx) < 27) s.raus++; else { s.raus++; s.weg++; } s.voll = false; if (s.raus >= n) { const tr = Math.max(...luken) - Math.min(...luken); fertig(1 - s.weg * .13 - Math.max(0, tr - 1) * .12 - s.schief * .04 - Math.max(0, t - 55) * .006, `${s.raus} Greifer entladen, ${s.weg} davon halb daneben.${s.schief ? ' Das Schiff lag zeitweise schief.' : ''}`); } } else s.ph = 'ab'; }]],
      ab: (x) => { s.ziel = x; }, zieh: (x) => { s.ziel = x; },
      tick(dt) {
        const a = klemm((s.ziel - s.x) * 9 - s.v * 5, -420, 420); if (s.ph === 'frei') { s.v += a * dt; s.x = klemm(s.x + s.v * dt, 22, 338); } else { s.v *= 1 - 6 * dt; s.x += s.v * dt; }
        s.wv += (-9 * Math.sin(s.w) - (s.ph === 'frei' ? a : -s.v * 6) / 120 - s.wv * 2.3) * dt; s.w = klemm(s.w + s.wv * dt, -1, 1);
        if (s.ph === 'ab') { s.z += dt * 1.6; if (s.z >= 1) { const da = s.x + Math.sin(s.w) * 40, i = Math.round((da - 38) / 46); if (i >= 0 && i < 4 && Math.abs(da - lx(i)) < 20 && luken[i] > 0) { luken[i]--; s.voll = true; } else if (da < 210) s.weg += .3; s.ph = 'auf'; const kipp = Math.abs(luken[0] * 1.5 + luken[1] * .5 - luken[2] * .5 - luken[3] * 1.5); if (kipp > 2.6) s.schief++; } }
        if (s.ph === 'auf') { s.z -= dt * 1.4; if (s.z <= 0) { s.z = 0; s.ph = 'frei'; } }
      },
      bild() {
        const k = kai(), neig = (luken[0] * 1.5 + luken[1] * .5 - luken[2] * .5 - luken[3] * 1.5) * -.012; R('#6fa3a4', 0, 0, 360, HO); R('#a9c4bd', 0, 0, 360, HO * .3); R('#3d6d70', 0, k + 16, 232, HO); R('#7f8680', 232, k - 10, 128, HO);
        g.save(); g.translate(108, k + 20); g.rotate(neig); P('#443a37', -102, -26, 104, -26, 88, 24, -84, 24); R('#8f3b2c', -86, 16, 174, 9); for (let i = 0; i < 4; i++) { R('#1f2627', lx(i) - 128, -26, 40, 40); P('#33363b', lx(i) - 128, 14, lx(i) - 128, 14 - luken[i] * 16, lx(i) - 108, 10 - luken[i] * 19, lx(i) - 88, 14 - luken[i] * 16, lx(i) - 88, 14); } g.restore();
        P('#59696e', tx - 30, k - 40, tx + 30, k - 40, tx + 12, k - 10, tx - 12, k - 10); L('#dfe7e5', 3, tx - 30, k - 40, tx + 30, k - 40);
        L('#d9762b', 9, 10, 40, 352, 40); L('#a4541f', 8, 246, 40, 240, k - 10); L('#a4541f', 8, 342, 40, 348, k - 10); R('#eee9db', s.x - 14, 28, 28, 14);
        const lang = k - 122 + s.z * 90, gx = s.x + Math.sin(s.w) * lang * .8, gy = 42 + Math.cos(s.w) * lang; L('#263236', 1.600, s.x - 4, 42, gx - 4, gy); L('#263236', 1.6, s.x + 4, 42, gx + 4, gy); if (s.voll) E('#2c2e33', gx, gy + 22, 15, 10); P('#c9762f', gx - 20, gy + 20, gx, gy, gx + 20, gy + 20, gx + 8, gy + 34, gx, gy + (s.voll ? 34 : 22), gx - 8, gy + 34);
        T(`${s.raus} von ${n}`, 180, 16, 15, '#17272b', 'center', 700);
      },
    };
  },
  /* Abstich: bohren, Pfanne wechseln, stopfen */
  abstich: () => {
    const s = { ph: 0, tief: 0, heiss: .1, halt: false, pf: 0, p2: 0, seite: 0, gas: 0, masse: 0, uh: 0, spritz: 0, ziel: .62 + Z() * .16, fehler: 0 };
    return {
      lage: () => ({ s }), // für test/browser.js
      text: 'Halte den Knopf zum Bohren und lass den Bohrer zwischendurch abkühlen. Kipp die Rinne um, bevor die Pfanne überläuft. Wenn Gas kommt, stopf das Loch mit der markierten Menge.',
      knopf: [['Bohren', () => { if (s.ph === 1) { s.seite = 1; s.ph = 2; const v = s.pf; s.fehler += v < .86 ? (.86 - v) * 1.2 : 0; } else s.halt = true; }, () => { s.halt = false; if (s.ph === 3 && s.masse > .08) { const d = Math.abs(s.masse - s.ziel); fertig(1 - s.fehler - s.uh * .15 - Math.max(0, d - .05) * 2.4 - Math.max(0, s.gas - 1) * .12, `Pfanne 1 ${Math.round(s.pf * 100)} % voll, Stopfmasse ${d < .05 ? 'genau richtig' : s.masse > s.ziel ? 'zu viel' : 'zu wenig'}.`); } }]],
      tick(dt) {
        if (s.ph === 0) { if (s.halt) { s.tief += dt * .27 * (1 - s.heiss * .5); s.heiss += dt * .34; if (s.heiss > 1) { s.uh++; s.heiss = .45; s.tief = Math.max(0, s.tief - .08); s.halt = false; } } else s.heiss = Math.max(0, s.heiss - dt * .42); if (s.tief >= 1) { s.ph = 1; this.name = 'Rinne kippen'; s.halt = false; } }
        else if (s.ph === 1) { s.pf += dt * .15; if (s.pf > 1.04) { s.fehler += .35; s.ph = 2; s.seite = 1; } }
        else if (s.ph === 2) { this.name = '…'; s.p2 += dt * .2; if (s.p2 > .9) { s.ph = 3; this.name = 'Stopfen'; } }
        else { s.gas += dt; if (s.halt) s.masse += dt * .3; if (s.masse > 1.1) { s.halt = false; fertig(.3, 'Viel zu viel Stopfmasse, das nächste Bohren wird lang.'); } }
        if (this.name !== this.alt) { this.alt = this.name; if (this.name) box.querySelector('[data-k]').textContent = this.name; }
      },
      bild() {
        R('#241a19', 0, 0, 360, HO); const y = HO * .3, zz = Math.sin(t * 24) * 1.5; R('#4c3b36', 0, y - 90, 96, 190); R('#6b5148', 86, y - 90, 14, 190); const v = g.createLinearGradient(0, 0, 90, 0); v.addColorStop(0, '#fff3c8'); v.addColorStop(1, '#ff9a3a'); g.fillStyle = v; g.fillRect(0, y - 30, 26, 110);
        R('#1c1413', 26, y - 5, 74, 10); if (s.ph === 0) { const e = 100 - s.tief * 74; L('#9aa9ab', 6, e, y, e + 190, y); L(`rgb(${150 + s.heiss * 105},${160 - s.heiss * 60},${160 - s.heiss * 110})`, 8, e, y, e + 34, y); R('#d9a22b', e + 150, y - 20, 90, 40); if (s.halt) for (let i = 0; i < 7; i++) L('#ffcf6b', 1.500, 104, y, 104 + Z() * 34, y + (Z() - .5) * 42); balken(70, y + 128, 220, 14, s.heiss, .0, .8, s.heiss > .8 ? '#e2452a' : '#f0a035'); T('Bohrer, Hitze', 180, y + 154, 15); T(`${komma(s.tief * 3.1, 1)} m tief`, 230, y - 60, 20, '#fff', 'center', 700); }
        else {
          const lauf = s.ph < 3 || s.masse < s.ziel * .8; if (lauf) { L('#ffb84a', 12, 30, y, 120, y + 4); L('#fff0bd', 5, 30, y, 120, y + 4 + zz * .3); const zx = s.seite ? 285 : 150; L('#ffb84a', 9, 120, y + 6, 215, y + 60, zx, y + 78, zx, y + 120); if (s.ph === 3) for (let i = 0; i < 16; i++) L(i % 3 ? '#ffd27a' : '#fff', 1.6, 100, y, 100 + Z() * 200, y - 50 + Z() * 110); }
          for (const [x, f] of [[130, s.pf], [280, s.p2]]) { P('#59504b', x - 56, y + 118, x + 56, y + 118, x + 42, y + 190, x - 42, y + 190); const f1 = klemm(f, 0, 1); g.fillStyle = '#ffb347'; g.fillRect(x - 40, y + 186 - f1 * 60, 80, f1 * 60); L('#bfe6cf', 2, x - 48, y + 126, x + 48, y + 126); L('#bfe6cf', 2, x - 46, y + 134, x + 46, y + 134); } if (s.pf > 1) T('übergelaufen', 130, y + 206, 15, '#ff9d86');
          if (s.ph === 3) { balken(70, y - 66, 220, 16, s.masse, s.ziel - .05, s.ziel + .05, '#b98c6c'); T('Stopfmasse', 180, y - 84, 15); }
        }
      },
    };
  },
  /* Schrauben über Kreuz auf Drehmoment */
  kreuz: () => {
    const n = 8, m = Array(n).fill(0), folge = []; let jetzt = -1, ueber = 0;
    const pos = (i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return [180 + Math.cos(a) * 112, HO * .4 + Math.sin(a) * 112]; };
    return {
      lage: () => ({ m, pos }), // für test/browser.js
      text: 'Halte eine Schraube gedrückt, bis der Zeiger im grünen Bereich steht, und lass los. Zieh über Kreuz an, damit der Flansch gerade sitzt.',
      ab(x, y) { for (let i = 0; i < n; i++) { const [a, b] = pos(i); if (Math.hypot(x - a, y - b) < 34 && m[i] < .8) { jetzt = i; if (!folge.includes(i)) folge.push(i); } } },
      auf() { jetzt = -1; if (m.every((v) => v >= .8)) { let f = 0; for (let i = 1; i < n; i++) { const d = Math.abs(folge[i] - folge[i - 1]), k = Math.min(d, n - d); if (k < 2) f++; } fertig(1 - ueber * .14 - f * .1, `${ueber ? ueber + ' Schrauben überdreht. ' : 'Alle im richtigen Moment. '}${f ? 'Nicht überall über Kreuz: Die Dichtung wird einseitig gequetscht.' : 'Sauber über Kreuz angezogen.'}`); } },
      tick(dt) { if (jetzt >= 0) { const v = m[jetzt]; m[jetzt] += dt * (.75 - v * .4); if (m[jetzt] > .93 && v <= .93) ueber++; if (m[jetzt] > 1.05) this.auf(); } },
      bild() {
        const y = HO * .4; R('#20323a', 0, 0, 360, HO); E('#51646b', 180, y, 152); E('#6e8289', 180, y - 3, 148); E('#2a3b41', 180, y, 72); E('#17262b', 180, y + 3, 66);
        for (let i = 0; i < n; i++) { const [a, b] = pos(i); E('#43555b', a, b + 3, 25); E(m[i] > .93 ? '#c65a3e' : m[i] >= .8 ? '#8fb79c' : '#a9b7ba', a, b, 23); g.save(); g.translate(a, b); g.rotate(m[i] * 5); g.fillStyle = '#5c6e74'; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(Math.cos(k * Math.PI / 3) * 14, Math.sin(k * Math.PI / 3) * 14); g.fill(); g.restore(); }
        const v = jetzt >= 0 ? m[jetzt] : 0; g.lineWidth = 9; const bog = (c, a, b) => { g.strokeStyle = c; g.lineCap = 'butt'; g.beginPath(); g.arc(180, y + 24, 46, Math.PI * (1 + a), Math.PI * (1 + b)); g.stroke(); }; bog('#3f545b', 0, 1); bog('#7fc79a', .8, .93); bog('#c65a3e', .93, 1); const w = Math.PI * (1 + klemm(v, 0, 1)); L('#fff', 3, 180, y + 24, 180 + Math.cos(w) * 42, y + 24 + Math.sin(w) * 42); T(`${m.filter((q) => q >= .8).length} von ${n}`, 180, HO * .4 + 190, 17, '#fff', 'center', 700);
      },
    };
  },
  /* Feuerfestmasse gleichmäßig aufspritzen */
  spritzen: () => {
    const n = 26, d = Array.from({ length: n }, (_, i) => .35 + .25 * Math.sin(i * .6 + Z() * .5) + Z() * .12), s = { an: false, x: 180, y: HO / 2, vor: 1 };
    const wand = (i) => { const f = (i + .5) / n; return [300 - Math.max(0, f - .72) * 300, 50 + f * (HO - 130)]; };
    return {
      lage: () => ({ d, s, wand }), // für test/browser.js
      text: 'Drück und fahr die Düse vor der Wand auf und ab, bis die Masse überall die weiße Linie erreicht. Zu dick aufgetragen fällt sie wieder ab.',
      knopf: [['Fertig', () => { const gut = d.filter((v) => v > .88 && v < 1.2).length / n, dick = d.filter((v) => v >= 1.2).length; fertig(gut * 1.02 - dick * .02, `${Math.round(gut * 100)} % der Wand haben die richtige Dicke.${dick ? ' Dicke Stellen platzen ab.' : ''}`); }]],
      ab(x, y) { s.an = true; s.x = x; s.y = y; }, zieh(x, y) { s.x = x; s.y = y; }, auf() { s.an = false; },
      tick(dt) { if (s.an && s.vor > 0) { s.vor -= dt * .026; for (let i = 0; i < n; i++) { const [, y] = wand(i), a = Math.abs(y - s.y); d[i] += dt * .8 * Math.exp(-((a / 17) ** 2)); } } },
      bild() {
        R('#2a1d1a', 0, 0, 360, HO); for (let i = 0; i < n; i++) { const [x, y] = wand(i), h = (HO - 130) / n + 1; R('#4d5c61', x + 34, y - h / 2, 40, h); R('#7a4a38', x, y - h / 2, 36, h); R(d[i] > 1.2 ? '#d96a45' : '#c9ae93', x - d[i] * 46, y - h / 2, d[i] * 46, h); } g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = wand(i); g.lineTo(x - 46, y); } g.stroke();
        const dx = Math.min(s.x, 190); L('#8fa0a4', 9, 0, HO - 60, dx - 30, s.y + 8, dx, s.y); if (s.an && s.vor > 0) for (let i = 0; i < 26; i++) { const f = Z(); E('rgba(216,196,170,.7)', dx + f * (250 - dx), s.y + (Z() - .5) * 40 * f, 2 + Z() * 2); } balken(20, 22, 130, 10, s.vor, 0, 0, '#c9ae93'); T('Masse', 170, 27, 15, '#dfe9e7', 'left');
      },
    };
  },
  /* Walze auf Schlitten einfahren: Schwung und Bremsweg */
  walze: () => {
    const s = { x: 30, v: 0, an: false, i: 0, ab: [], warte: 0 }, ziel = 248;
    return {
      lage: () => ({ s }), // für test/browser.js
      text: 'Halte den Knopf, um den Schlitten mit der Walze zu schieben. Er rollt nach. Er muss genau auf der Marke stehen bleiben, zwei Walzen hintereinander.',
      knopf: [['Schieben', () => { s.an = true; }, () => { s.an = false; }]],
      tick(dt) {
        if (s.warte > 0) { s.warte -= dt; if (s.warte <= 0) { s.i++; if (s.i >= 2) { const d = (Math.abs(s.ab[0]) + Math.abs(s.ab[1])) / 2; fertig(1.05 - d * .045, `Abweichung ${komma(Math.abs(s.ab[0]) / 2, 1)} und ${komma(Math.abs(s.ab[1]) / 2, 1)} mm.`); } else { s.x = 30; s.v = 0; } } return; }
        s.v += ((s.an ? 95 : 0) - s.v * .75 - (s.v > 0 ? 9 : 0)) * dt; if (s.v < 0) s.v = 0; s.x += s.v * dt; if (s.x > 290) { s.x = 290; s.v = 0; }
        if (!s.an && s.v < .5 && s.x > 150) { s.ab.push(s.x - ziel); s.warte = 1; s.v = 0; }
      },
      bild() {
        R('#1f3036', 0, 0, 360, HO); const y = HO * .42; R('#51646b', ziel - 44, y - 170, 22, 300); R('#51646b', ziel + 22, y - 170, 22, 300); R('#3d5057', ziel - 60, y - 190, 120, 26); R('#0f1c20', 0, y + 60, 360, 12); L('#8fa0a4', 3, 0, y + 60, 360, y + 60);
        if (s.i > 0) walz(ziel + s.ab[0], y - 56); L('#ffd45c', 3, ziel, y - 130, ziel, y + 76); P('#ffd45c', ziel - 9, y + 90, ziel + 9, y + 90, ziel, y + 74); R('#d9762b', s.x - 60, y + 38, 120, 14); E('#1a2629', s.x - 40, y + 54, 8); E('#1a2629', s.x + 40, y + 54, 8); walz(s.x, y + 10); L('#fff', 2, s.x, y + 38, s.x, y + 52); T(`Walze ${Math.min(2, s.i + 1)} von 2`, 180, y + 130, 17, '#fff', 'center', 700);
        function walz(x, y0) { const v = g.createLinearGradient(0, y0 - 28, 0, y0 + 28); v.addColorStop(0, '#6d7e84'); v.addColorStop(.35, '#e3ebec'); v.addColorStop(1, '#59696f'); g.fillStyle = v; g.fillRect(x - 46, y0 - 26, 92, 52); g.fillRect(x - 66, y0 - 13, 132, 26); }
      },
    };
  },
  /* Kupplung mit Unterlegblechen ausrichten: aus zwei Messwerten auf zwei Füße schließen */
  richten: () => {
    const f = { v: Math.round((Z() - .5) * 14) * .05, h: Math.round((Z() - .5) * 14) * .05 }; if (Math.abs(f.v) + Math.abs(f.h) < .3) { f.v = .3; f.h = -.2; } let zug = 0; const mind = Math.round(Math.abs(f.v) / .05) + Math.round(Math.abs(f.h) / .05);
    const vers = () => f.v + (f.v - f.h) * .5, wink = () => (f.h - f.v) * .8, dreh = (k, d) => () => { f[k] += d * .05; zug++; };
    return {
      lage: () => ({ f }), // für test/browser.js
      text: 'Der Motor muss genau in einer Linie mit der Pumpe stehen. Leg Bleche unter die Füße oder nimm welche weg, bis beide Messuhren auf null stehen.',
      knopf: [['Fuß vorn −', dreh('v', -1)], ['Fuß vorn +', dreh('v', 1)], ['Fuß hinten −', dreh('h', -1)], ['Fuß hinten +', dreh('h', 1)], ['Fertig', () => { const r = Math.abs(vers()) + Math.abs(wink()); fertig(1.04 - r * 2.2 - Math.max(0, zug - mind) * .012, r < .06 ? 'Kupplung fluchtet. So hält das Lager.' : `Restfehler: Versatz ${komma(vers())} mm, Winkel ${komma(wink())}.`); }]],
      bild() {
        R('#20323a', 0, 0, 360, HO); const y = HO * .58, vk = 60; R('#3f5057', 10, y + 46, 340, 14); R('#7f949b', 24, y - 34, 84, 68); E('#8fa4ab', 40, y, 40, 40); L('#cfd8da', 10, 108, y, 150, y); R('#cfd8da', 146, y - 22, 9, 44);
        g.save(); const vy = -f.v * vk, hy = -f.h * vk; g.translate(214, y + vy); g.rotate(Math.atan2(hy - vy, 100)); L('#e8c37a', 10, -48, 0, 0, 0); R('#e8c37a', -56, -22, 9, 44); R('#c9762f', -12, -36, 126, 72); for (let i = 0; i < 6; i++) R('#a4541f', 6 + i * 17, -30, 4, 60); g.restore();
        for (const [x, w] of [[212, f.v], [312, f.h]]) { const h = 10 - w * vk * .9; for (let i = 0; i < Math.max(1, Math.round(h / 2.5)); i++) R(i % 2 ? '#c3ced0' : '#8fa0a4', x - 13, y + 44 - i * 2.5, 26, 2); } T('vorn', 212, y + 74); T('hinten', 312, y + 74);
        uhr(98, HO * .2, vers(), 'Versatz, mm'); uhr(262, HO * .2, wink(), 'Winkel, mm auf 100');
        function uhr(x, y0, v, n) { E('#e9efee', x, y0, 52); E('#fff', x, y0, 47); for (let i = -6; i <= 6; i++) { const a = -Math.PI / 2 + i * .36; L(i ? '#7b8c90' : '#1d6b4b', i ? 1.500 : 4, x + Math.cos(a) * 39, y0 + Math.sin(a) * 39, x + Math.cos(a) * 45, y0 + Math.sin(a) * 45); } const a = -Math.PI / 2 + klemm(v * 3.6, -2.3, 2.3); L('#c22f1c', 3, x, y0, x + Math.cos(a) * 38, y0 + Math.sin(a) * 38); E('#26343a', x, y0, 5); T((v > .004 ? '+' : '') + komma(Math.abs(v) < .004 ? 0 : v), x, y0 + 26, 16, '#17272b', 'center', 700); T(n, x, y0 + 68, 14); }
      },
    };
  },
  /* Gurtlauf einregeln: träge Strecke */
  gurt: () => {
    const s = { x: (Z() < .5 ? -1 : 1) * 34, st: 0, vx: 0, gut: 0, zeit: 0, wind: 0 };
    return {
      lage: () => ({ s }), // für test/browser.js
      text: 'Der Gurt läuft schief. Zieh die Lenkrolle nach links oder rechts, bis er in der Mitte läuft, und halt ihn dort. Er reagiert mit Verzögerung.',
      ab: (x) => { s.st = klemm((x - 180) / 130, -1, 1); }, zieh: (x) => { s.st = klemm((x - 180) / 130, -1, 1); },
      tick(dt) { s.zeit += dt; s.wind = Math.sin(s.zeit * .7) * 9 + Math.sin(s.zeit * 1.7) * 5; s.vx += ((s.st * 62 + s.wind) - s.vx) * dt * 1.5; s.x = klemm(s.x + s.vx * dt, -62, 62); if (s.zeit > 4 && Math.abs(s.x) < 15) s.gut += dt; if (s.zeit > 20) fertig(s.gut / 14.5, `${Math.round(s.gut / 16 * 100)} % der Zeit in der Mitte.`); },
      bild() {
        R('#26383f', 0, 0, 360, HO); R('#4b5e65', 70, 30, 12, HO - 60); R('#4b5e65', 278, 30, 12, HO - 60); for (let i = 0; i < 12; i++) R('#7c9096', 82, 46 + i * (HO - 90) / 11, 196, 6);
        const m = HO * .72, xs = (y) => s.x * (1 - (y - 30) / HO * .35); g.fillStyle = '#17191b'; g.beginPath(); g.moveTo(108 + xs(30), 30); g.lineTo(252 + xs(30), 30); g.lineTo(252 + xs(HO), HO - 30); g.lineTo(108 + xs(HO), HO - 30); g.fill(); for (let i = 0; i < 40; i++) { const y = 36 + (i * 37 + t * 170) % (HO - 72); E(i % 3 ? '#8c4a35' : '#6d3a2a', 180 + xs(y) + Math.sin(i * 9) * 36, y, 8, 6); }
        L('#bfe6cf', 2, 93, 30, 93, HO - 30); L('#bfe6cf', 2, 267, 30, 267, HO - 30); g.save(); g.translate(180, m); g.rotate(s.st * .28); RR('#e08334', -112, -9, 224, 18, 9); g.restore(); balken(90, 12, 180, 8, s.zeit / 20, 0, 0, '#8fb79c');
      },
    };
  },
  /* Schweißnaht: gleichmäßig an der Fuge entlang */
  naht: () => {
    const s = { an: false, x: 40, y: 0, weg: 40, spur: [], fehl: 0, tempo: 0, n: 0, v: 36, px: 40 }, a = 10 + Z() * 16, b = Z() * 6, fuge = (x) => HO * .42 + Math.sin(x / 38 + b) * a;
    return {
      lage: () => ({ s, fuge }), // für test/browser.js
      text: 'Setz links an und zieh den Brenner ruhig und gleichmäßig an der Fuge entlang. Zu schnell gibt Bindefehler, zu langsam brennt durch.',
      ab(x, y) { if (Math.abs(x - s.weg) < 44) { s.an = true; s.x = s.px = x; s.y = y; } }, zieh(x, y) { s.x = x; s.y = y; }, auf() { s.an = false; },
      tick(dt) { if (!s.an) return; const vor = klemm(s.x - s.weg, 0, 90 * dt * 3); s.weg += vor; s.v += (vor / dt - s.v) * Math.min(1, dt * 3.2); const q = Math.abs(s.y - 26 - fuge(s.weg)), tq = s.v < 14 ? 1 : s.v > 62 ? 1 : 0; s.n += dt; s.fehl += dt * klemm((Math.min(q, Math.abs(s.y - fuge(s.weg))) - 7) / 14, 0, 1); s.tempo += dt * tq; s.spur.push([s.weg, klemm(s.y, fuge(s.weg) - 14, fuge(s.weg) + 14), klemm(330 / Math.max(18, s.v), 5, 17)]); if (s.weg > 318) { const f = s.fehl / s.n, v = s.tempo / s.n; fertig(1.05 - f * .8 - v * .8, `${v > .3 ? 'Ungleichmäßig gezogen.' : 'Schön gleichmäßig gezogen.'} ${f > .25 ? 'Neben der Fuge geschweißt.' : ''}`); } },
      bild() {
        const v = g.createLinearGradient(0, 0, 360, HO); v.addColorStop(0, '#59696f'); v.addColorStop(1, '#3c4a50'); g.fillStyle = v; g.fillRect(0, 0, 360, HO); g.strokeStyle = '#141f23'; g.lineWidth = 7; g.beginPath(); for (let x = 30; x <= 325; x += 5) g.lineTo(x, fuge(x)); g.stroke();
        s.spur.forEach(([x, y, r], i) => { if (i % 2) return; const f = Math.max(0, 1 - (s.weg - x) / 50); E(`rgb(${130 + f * 125},${140 + f * 60},${145 - f * 80})`, x, y, r * .55, r * .8); }); if (s.an) { for (let i = 0; i < 12; i++) L('#ffe9b0', 1.400, s.weg, fuge(s.weg), s.weg + (Z() - .5) * 90, fuge(s.weg) + (Z() - .7) * 90); E('rgba(200,230,255,.35)', s.weg, fuge(s.weg), 34); E('#fff', s.weg, fuge(s.weg), 7); } else { E('rgba(255,212,92,.35)', s.weg, fuge(s.weg), 24 + Math.sin(t * 5) * 3); }
        T('zu langsam', 60, HO * .74, 14); T('zu schnell', 300, HO * .74, 14); balken(60, HO * .74 + 14, 240, 14, s.v / 90, .18, .66, '#8fc4e0');
      },
    };
  },
  /* Ablagerungen abschaben, ohne die Kante zu verkratzen */
  schaben: () => {
    const n = 34, d = Array.from({ length: n }, () => .4 + Z() * .6), s = { an: false, x: 0, y: 0, px: 0, v: 0, kratz: 0, zuletzt: 0 };
    return {
      lage: () => ({ d, s }), // für test/browser.js
      text: 'Schieb den Messingschaber langsam über die Kante, bis alle Ablagerungen weg sind. Zu schnell gibt Kratzer.',
      ab(x, y) { s.an = true; s.x = s.px = x; s.y = y; s.v = 0; }, zieh(x, y) { s.x = x; s.y = y; }, auf() { s.an = false; },
      tick(dt) { if (!s.an) return; const w = Math.abs(s.x - s.px); s.v += (w / dt - s.v) * Math.min(1, dt * 9); const nah = Math.abs(s.y - HO * .45) < 60; if (nah) { const a = Math.min(s.x, s.px), b = Math.max(s.x, s.px); for (let i = 0; i < n; i++) { const x = 25 + i * 9.4; if (x > a - 12 && x < b + 12 && w > .2) d[i] = Math.max(0, d[i] - dt * 2.1); } if (s.v > 330 && t - s.zuletzt > .5) { s.kratz++; s.zuletzt = t; } } s.px = s.x; if (d.every((v) => v <= .02)) fertig(1 - s.kratz * .12 - Math.max(0, t - 22) * .012, s.kratz ? `Sauber, aber ${s.kratz} Kratzer in der Kante.` : 'Sauber und ohne Kratzer.'); },
      bild() {
        R('#22343b', 0, 0, 360, HO); const y = HO * .45; P('#8fa4ab', 14, y + 10, 346, y + 10, 320, y + 120, 40, y + 120); P('#d9e3e5', 14, y, 346, y, 346, y + 12, 14, y + 12); R('#15252a', 24, y + 3, 312, 4); d.forEach((v, i) => { if (v > .02) { const x = 25 + i * 9.4; E('#b9b19a', x, y + 2 - v * 6, 7, 5 + v * 11); E('#d6cfba', x - 1, y - v * 9, 4, 3 + v * 5); } });
        if (s.an) { P('#d9a22b', s.x - 15, s.y - 6, s.x + 15, s.y - 6, s.x + 11, s.y - 58, s.x - 11, s.y - 58); R('#7a4a2c', s.x - 9, s.y - 118, 18, 62); } balken(90, y + 150, 180, 12, s.v / 480, 0, .68, s.v > 330 ? '#e2452a' : '#8fb79c'); T(s.kratz ? `${s.kratz} Kratzer` : 'Tempo', 180, y + 180, 15);
      },
    };
  },
  /* Klemmleiste nach Plan auflegen */
  klemmen: () => {
    const n = 6, misch = (l) => l.map((v) => [Z(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]), farb = ['#2f2f33', '#7a4a2c', '#8c9598', '#2f6db3', '#4d9a52', '#d9a22b'], num = misch([11, 12, 14, 21, 22, 24]), plan = misch([0, 1, 2, 3, 4, 5]), drauf = Array(n).fill(-1), folge = misch([0, 1, 2, 3, 4, 5]); let wahl = -1, fehler = 0;
    const kx = (i) => 40 + i * 56, ky = () => HO * .52, ay = () => HO * .8;
    return {
      lage: () => ({ plan, drauf, folge, kx, ky, ay }), // für test/browser.js
      text: 'Leg jede Ader auf die Klemme, die im Plan steht. Tipp zuerst die Ader an, dann die Klemme. Danach wird gemessen.',
      knopf: [['Messen', () => { if (drauf.some((v) => v < 0)) return; const f = drauf.filter((a, k) => plan[a] !== k).length; if (f) { fehler += f; for (let k = 0; k < n; k++) if (plan[drauf[k]] !== k) drauf[k] = -1; } else fertig(1 - fehler * .12, fehler ? `Am Ende richtig, ${fehler} Adern waren vertauscht.` : 'Alle Adern auf Anhieb richtig.'); }]],
      ab(x, y) { if (y > ay() - 40) { const i = Math.round((x - 40) / 56); if (i >= 0 && i < n) { const a = folge[i]; const k = drauf.indexOf(a); if (k >= 0) drauf[k] = -1; wahl = a; } } else if (y > ky() - 50 && y < ky() + 50 && wahl >= 0) { const k = Math.round((x - 40) / 56); if (k >= 0 && k < n && drauf[k] < 0) { drauf[k] = wahl; wahl = -1; } } },
      bild() {
        R('#c9cfc9', 0, 0, 360, HO); RR('#fbf8ec', 20, 14, 320, HO * .33, 4); T('Klemmenplan X3', 34, 30, 15, '#17272b', 'left', 700); for (let a = 0; a < n; a++) T(`Ader ${num[a]}  auf  X3:${plan[a] + 1}`, a < 3 ? 34 : 190, 54 + a % 3 * (HO * .33 - 50) / 3, 16, '#17272b', 'left');
        R('#4b5e65', 6, ky() - 40, 348, 80); for (let k = 0; k < n; k++) { RR('#a9b7ac', kx(k) - 24, ky() - 34, 48, 68, 3); E('#4b5358', kx(k), ky() + 14, 9); T(String(k + 1), kx(k), ky() - 20, 16, '#17272b', 'center', 700); }
        for (let i = 0; i < n; i++) { const a = folge[i], k = drauf.indexOf(a), x = kx(i), y = ay(); if (k >= 0) { g.strokeStyle = farb[a]; g.lineWidth = 7; g.beginPath(); g.moveTo(x, HO); g.bezierCurveTo(x, y, kx(k), y, kx(k), ky() + 16); g.stroke(); } else { L(farb[a], 9, x, HO, x, y + (wahl === a ? -14 : 0)); L('#d98a4a', 4, x, y + (wahl === a ? -14 : 0), x, y - 12 + (wahl === a ? -14 : 0)); } RR(wahl === a ? '#ffd45c' : '#fff', x - 15, HO - 42, 30, 22, 3); T(String(num[a]), x, HO - 31, 15, '#17272b', 'center', 700); }
      },
    };
  },
  /* Blasen im Tiegel: Lanze führen, Schlacke im Zaum halten, Endpunkt treffen */
  blasen: (o = {}) => {
    o = Object.assign(o, { te: 1665, tm: 1420, si: .46, cmax: .05, sorte: 'DD11', ...o });
    const s = { p: 0, h: .5, ziel: .5, schaum: .35, kalt: 0, aus: 0, raus: 0, mess: null, messen: 2, funken: [] };
    const T0 = 1290 + (o.tm - 1420) * .5, temp = () => T0 + (o.te - T0) * s.p - s.kalt * 13, C = () => (s.p < .85 ? 4.3 - 4.05 * s.p / .85 : .25 * Math.exp(-(s.p - .85) * 11.9));
    const flamme = () => klemm(s.p * 4, .15, 1) * (s.p < .84 ? 1 : klemm(1 - (s.p - .84) * 6.2, .06, 1));
    const ende2 = () => { const te = temp(), c = C(), dt = te < 1650 ? 1650 - te : te > 1680 ? te - 1680 : 0, dc = Math.max(0, c - (o.vakuum ? .08 : o.cmax)); o.erg = { te, C: klemm(c, .02, .35), auswurf: s.raus }; fertig(1 - dt * .014 - dc * 6 - s.raus * .12, `${Math.round(te)} °C und ${komma(c, 3)} % Kohlenstoff.${s.raus ? ` Die Schlacke ist ${s.raus} Mal übergekocht.` : ''}`); };
    return {
      lage: () => ({ s, te: temp(), c: C(), flamme: flamme() }), // für test/browser.js
      text: `${o.sorte}: Zieh die Lanze hoch oder tief. Hoch schäumt die Schlacke, tief verschwindet der Schaum und Stahl spritzt. Beende das Blasen bei 1650 bis 1680 °C und höchstens ${komma(o.vakuum ? .08 : o.cmax)} % Kohlenstoff.`,
      knopf: [['Kühlerz zugeben', () => { s.kalt++; s.schaum += .06; }], ['Sonde messen, noch 2', () => { if (s.messen <= 0) return; s.messen--; s.mess = { te: temp(), c: C(), p: s.p }; const k = box.querySelector('[data-k="1"]'); k.textContent = s.messen ? 'Sonde messen, noch 1' : 'Keine Sonde mehr'; k.disabled = !s.messen; }], ['Blasen beenden', ende2]],
      ab: (x, y) => { s.ziel = klemm((y - HO * .1) / (HO * .3), 0, 1); s.ziel = 1 - s.ziel; }, zieh: (x, y) => { s.ziel = 1 - klemm((y - HO * .1) / (HO * .3), 0, 1); },
      tick(dt) {
        s.h += klemm(s.ziel - s.h, -1.4 * dt, 1.4 * dt); s.p += dt * .034 * (1.12 - .3 * s.h) * (s.schaum < .12 ? .8 : 1);
        const kocht = s.p > .25 && s.p < .75 ? .28 : 0; s.schaum = klemm(s.schaum + (s.h * 1.25 - .62 + kocht - (s.schaum - .4) * .3 + Math.sin(t * 1.7) * .12) * dt * .32, 0, 1.1);
        if (s.schaum >= 1) { s.raus++; s.schaum = .62; s.aus = 1.2; } if (s.aus > 0) s.aus -= dt;
        if (s.schaum < .12) s.trocken = (s.trocken || 0) + dt; if (s.trocken > 4) { s.trocken = 0; s.raus++; s.aus = 1.2; }
        for (let i = 0; i < 2; i++) if (Z() < flamme() * dt * 30 || s.aus > 0) s.funken.push({ x: 150 + Z() * 60, y: HO * .42, u: (Z() - .5) * 90, v: -90 - Z() * 120, a: 1 }); for (const f of s.funken) { f.x += f.u * dt; f.y += f.v * dt; f.v += 160 * dt; f.a -= dt * 1.1; } s.funken = s.funken.filter((f) => f.a > 0);
        if (s.p > 1.25) ende2();
      },
      bild() {
        const y0 = HO * .42, y1 = HO * .9, f = flamme(), hell = Math.round(150 + f * 80); R('#1c2f35', 0, 0, 360, HO);
        const v = g.createRadialGradient(180, y0, 0, 180, y0, 190); v.addColorStop(0, `rgba(255,170,70,${.55 * f})`); v.addColorStop(1, 'rgba(255,100,20,0)'); g.fillStyle = v; g.fillRect(0, 0, 360, HO);
        for (let i = 0; i < 12; i++) E(`rgba(255,${hell},${90 + f * 90},${.16 + f * .3})`, 180 + Math.sin(t * 5 + i * 1.7) * 16 * f, y0 + 14 - i * HO * .034 * f, (40 - i * 2.4) * (.55 + f * .45), HO * .035);
        P('#7a675b', 100, y1 - 30, 88, y0 + 70, 116, y0, 128, y0, 104, y0 + 72, 116, y1 - 40, 144, y1 - 14, 216, y1 - 14, 244, y1 - 40, 256, y0 + 72, 232, y0, 244, y0, 272, y0 + 70, 260, y1 - 30, 222, y1, 138, y1); P('#2b1d18', 128, y0, 232, y0, 256, y0 + 72, 244, y1 - 40, 216, y1 - 14, 144, y1 - 14, 116, y1 - 40, 104, y0 + 72);
        g.save(); g.beginPath(); for (const [a, b] of [[128, y0], [232, y0], [256, y0 + 72], [244, y1 - 40], [216, y1 - 14], [144, y1 - 14], [116, y1 - 40], [104, y0 + 72]]) g.lineTo(a, b); g.clip(); const bad = y1 - HO * .13, sch = bad - (bad - y0) * klemm(s.schaum, 0, 1); R('#ffd98c', 90, bad, 180, HO); R('#fff1c6', 90, bad, 180, 5); P('#a85a28', 96, bad + 2, 96, sch + 6, 264, sch + 6, 264, bad + 2); for (let i = 0; i < 70; i++) { const q = (i + .5) / 70; E(['#b8652c', '#d98840', '#c4733a'][i % 3], 104 + (i * .618 % 1) * 152, bad - (bad - sch) * q + Math.sin(t * 3 + i) * 2.5, 9 + i % 4 * 2, 6 + i % 3); } g.restore();
        const ly = HO * .1 + (1 - s.h) * HO * .14 + HO * .3; L('#c6d3d5', 9, 180, 0, 180, ly); L('#d9824a', 9, 180, ly - 12, 180, ly); for (const q of [-12, 0, 12]) L('rgba(230,245,255,.75)', 2.5, 180, ly + 3, 180 + q, bad + 4);
        for (const q of s.funken) E(`rgba(255,215,130,${q.a})`, q.x, q.y, 2);
        R('#0e1b1f', 18, y0, 16, y1 - y0); R('rgba(120,200,150,.45)', 18, y1 - (y1 - y0) * .85, 16, (y1 - y0) * .65); R('#f08a35', 21, y1 - (y1 - y0) * klemm(s.schaum, 0, 1), 10, 6); T('Schaum', 26, y1 + 14, 14); T(s.aus > 0 ? 'Auswurf!' : '', 180, y0 - 24, 22, '#ffd27a', 'center', 700);
        T(`Sauerstoff ${Math.round(s.p * 52)} m³/t`, 348, 20, 17, '#fff', 'right', 700); T(`Kühlerz ${s.kalt} t`, 348, 42, 15, '#c4d3d2', 'right'); if (s.mess) { T(`Sonde bei ${Math.round(s.mess.p * 52)} m³/t`, 12, 20, 14, '#c4d3d2', 'left'); T(`${Math.round(s.mess.te)} °C`, 12, 42, 20, '#fff', 'left', 700); T(`${komma(s.mess.c, 2)} % C`, 12, 64, 20, '#fff', 'left', 700); }
      },
    };
  },
  /* Grobblech: Stiche geben, dazwischen warten, mit der richtigen Temperatur fertig werden */
  walzen: (o = {}) => {
    o = Object.assign(o, { d: 20, t0: 1080, et: [870, 925], sorte: 'S355J2+N', ...o });
    const s = { h: o.d * 4.5, T: o.t0, spalt: o.d * 3.8, st: 0, x: 0, ph: 'halt', von: 0, F: 0, zu: 0, n: 0 }, min = o.d * .9, max = o.d * 4.6, y = () => HO * .4;
    const kraft = (h1) => { const e = Math.max(0, (s.h - h1) / s.h); return 38 * (e / .15) ** .8 * Math.exp((950 - s.T) * .0022); };
    const setz = (x) => { if (s.ph === 'halt') s.spalt = Math.round((min + klemm((x - 30) / 300, 0, 1) * (max - min)) * 2) / 2; };
    return {
      lage: () => ({ s, kraft: kraft(s.spalt), o: { d: o.d, et: o.et }, xv: (h) => 30 + (h - min) / (max - min) * 300 }), // für test/browser.js
      text: `${o.sorte}: Zieh den Walzspalt kleiner und gib einen Stich nach dem anderen, bis ${o.d} mm erreicht sind. Der letzte Stich muss zwischen ${o.et[0]} und ${o.et[1]} °C liegen. Über 80 MN Walzkraft schaltet das Gerüst ab.`,
      knopf: [['Stich', () => { if (s.ph !== 'halt' || s.spalt >= s.h - .2) return; s.F = kraft(s.spalt); if (s.F > 80) { s.zu++; s.ph = 'ab'; s.x = 0; } else { s.ph = 'walzt'; s.x = 0; s.von = s.h; } }]],
      ab: setz, zieh: setz,
      tick(dt) {
        s.T -= 6 * (2 * o.d / s.h) ** .7 * dt; if (s.T < 500) { o.erg = { ET: 600, zuviel: s.zu }; return fertig(0, 'Das Blech ist kalt geworden und nicht mehr zu walzen.'); }
        if (s.ph === 'ab') { s.x += dt; if (s.x > 1.4) s.ph = 'halt'; }
        if (s.ph === 'walzt') { s.x += dt / 1.1; if (s.x >= 1) { s.h = s.spalt; s.T -= 3; s.n++; s.ph = 'halt'; if (s.h <= o.d + .5) { const T = s.T, da = T < o.et[0] ? o.et[0] - T : T > o.et[1] ? T - o.et[1] : 0, dd = Math.max(0, o.d - .5 - s.h); o.erg = { ET: T, zuviel: s.zu }; fertig(1 - da * .012 - dd * .25 - s.zu * .15, `Fertig gewalzt mit ${Math.round(T)} °C auf ${komma(s.h, 1)} mm in ${s.n} Stichen.${s.zu ? ` Überlast: ${s.zu} Mal.` : ''}`); } } }
      },
      bild() {
        const m = y(), k = 1.05 * HO / 480 * 60 / (o.d * 4.5) * 1.3, f = s.ph === 'walzt' ? s.x : 0, li = s.n % 2 === 0; R('#1c2f35', 0, 0, 360, HO); R('#2a3f46', 0, m + 66, 360, 14); for (let i = 0; i < 13; i++) E('#5d6e73', 14 + i * 28, m + 60, 8);
        const c = Schnitt.glut(s.T), h0 = s.von * k, h1 = s.h * k, teil = (x, b, h) => { R(c, x, m + 50 - h, b, h); R('rgba(255,255,255,.18)', x, m + 50 - h, b, 2); }; const sp = m + 50 - (s.ph === 'walzt' ? s.spalt : s.spalt) * k;
        if (s.ph === 'walzt') { const la = 120, l2 = la * s.von / s.spalt; if (li) { teil(180, Math.min(178, l2 * f), s.spalt * k); teil(180 - la * (1 - f), la * (1 - f), h0); } else { teil(180 - Math.min(178, l2 * f), Math.min(178, l2 * f), s.spalt * k); teil(180, la * (1 - f), h0); } } else teil(li ? 26 : 204, 130, h1);
        const dr = s.ph === 'walzt' ? t * 5 * (li ? 1 : -1) : 0; for (const [wy, r] of [[sp - 32, 32], [m + 50 + 32, 32]]) { E('#4c5c61', 180, wy, r); E(s.ph === 'ab' ? '#c9583f' : '#a5b4b7', 180, wy, r - 3); L('#5d6e73', 3, 180 - Math.cos(dr) * 24, wy - Math.sin(dr) * 24, 180 + Math.cos(dr) * 24, wy + Math.sin(dr) * 24); } R('#46575c', 138, 60, 10, m + 60); R('#46575c', 212, 60, 10, m + 60);
        T(`${Math.round(s.T)} °C`, 14, 26, 28, '#fff', 'left', 700); T(`${komma(s.h, 1)} mm dick`, 346, 26, 20, '#fff', 'right', 700); T(s.ph === 'ab' ? 'Überlast' : s.F ? `letzter Stich ${Math.round(s.F)} MN` : `Ziel ${o.d} mm`, 346, 50, 16, s.F > 70 ? '#ffb09c' : '#c4d3d2', 'right');
        const by = HO * .84; T(`Walzspalt ${komma(s.spalt, 1)} mm`, 180, by - 30, 19, '#fff', 'center', 700); R('#0e1b1f', 30, by - 5, 300, 10); const xv = (h) => 30 + (h - min) / (max - min) * 300; L('#bfe6cf', 3, xv(o.d), by - 14, xv(o.d), by + 14); T('Ziel', xv(o.d), by + 25, 14, '#bfe6cf'); L('#ffcf6b', 3, xv(s.h), by - 14, xv(s.h), by + 14); T('jetzt', xv(s.h), by + 25, 14, '#ffcf6b'); RR('#f2c230', xv(s.spalt) - 11, by - 16, 22, 32, 5);
      },
    };
  },
};

function schluss() {
  const q = ende.q, w = q > .9 ? 'Meisterarbeit' : q > .7 ? 'Gute Arbeit' : q > .45 ? 'Geht so' : 'Pfusch'; const e = document.createElement('div'); e.className = 'urteil';
  e.innerHTML = `<b>${w}</b><p>${ende.text}</p><button class="knopf voll" data-weiter>Weiter</button>`; box.append(e); e.querySelector('button').onclick = () => { const c = ruf, r = ende.q; stopp(); c(r); };
}
function stopp() { sp = null; ruf = null; ende = null; box.hidden = true; box.innerHTML = ''; }
function lauf(z) { if (!sp) return; const dt = Math.min(.04, (z - letzt) / 1000); letzt = z; if (!ende) { t += dt; sp.tick && dt > 0 && sp.tick(dt); if (!sp) return; }
  const b = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2.5, devicePixelRatio || 1); if (b && h) { if (cv.width !== Math.round(b * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(b * dpr); cv.height = Math.round(h * dpr); } HO = h / b * 360; g.setTransform(cv.width / 360, 0, 0, cv.width / 360, 0, 0); sp.bild(); } requestAnimationFrame(lauf); }

window.Hand = {
  SPIELE, get offen() { return !!sp; }, get spiel() { return sp; },
  start(name, titel, cb, opt) {
    box = document.getElementById('spiel'); box.hidden = false; box.innerHTML = `<div class="kopf2"><b>${titel}</b><button class="knopf" data-ab>Abbrechen</button></div><p class="anl"></p><canvas></canvas><div class="tasten"></div>`; cv = box.querySelector('canvas'); g = cv.getContext('2d');
    t = 0; ende = null; ruf = cb; HO = cv.clientHeight / (cv.clientWidth || 1) * 360 || 480; sp = SPIELE[name](opt); box.querySelector('.anl').textContent = sp.text;
    const ta = box.querySelector('.tasten'); (sp.knopf || []).forEach(([n, d, u], i, l) => { const k = document.createElement('button'); k.className = 'knopf' + (i === l.length - 1 ? ' voll' : ''); k.dataset.k = i; k.textContent = n; k.onpointerdown = (e) => { e.preventDefault(); if (ende) return; try { k.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } d(); }; if (u) k.onpointerup = k.onpointercancel = () => { if (!ende) u(); }; ta.append(k); }); ta.hidden = !(sp.knopf || []).length;
    const o = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 360, (e.clientY - r.top) / r.width * 360]; };
    cv.onpointerdown = (e) => { dran = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } if (!ende && sp && sp.ab) sp.ab(...o(e)); }; cv.onpointermove = (e) => { if (dran && !ende && sp && sp.zieh) sp.zieh(...o(e)); }; cv.onpointerup = cv.onpointercancel = () => { dran = false; if (!ende && sp && sp.auf) sp.auf(); };
    box.querySelector('[data-ab]').onclick = () => { const c = ruf; stopp(); c(null); }; letzt = performance.now(); requestAnimationFrame(lauf);
  },
};
})();
