/* Was vorn am Motor dreht: Riementrieb, Zahnriemen und Steuerkette. Jeder Motor hat seine eigene Anordnung (MOTOR).
   Eine Scheibe ist [x, y, Radius, …]. weg nennt die Scheiben der Reihe nach im Uhrzeigersinn, so wie sich der Motor von vorn gesehen dreht.
   Ein Minus davor heißt: Der Riemen berührt sie mit dem Rücken. Aus Lage und Reihenfolge rechnet band() den Weg aus.
   Derselbe Weg gilt für das Bild, fürs Auflegen mit dem Finger (griffplan.js) und fürs Antippen (fest.js).
   Vereinfacht: Welche Teile es gibt und wer wen antreibt, stimmt. Abstände sind so gewählt, dass man alles sieht. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf, circle, grund } = Zeichne, O = '#23282b', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', NACHT = '#2b3236';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  // ---------- Der Weg eines Riemens ----------
  /** K = Scheiben [x, y, Radius, Seite], Seite 1 = liegt innen, -1 = wird vom Riemenrücken berührt. w = Abstand der Linie vom Scheibenrand, innen = zur Zahnseite hin versetzt */
  function band(K, w = 0, innen = 0) {
    const n = K.length, R = K.map(([, , r, s]) => r + w - s * innen), an = [], ab = [];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n, [x1, y1, , s1] = K[i], [x2, y2, , s2] = K[k], dx = x2 - x1, dy = y2 - y1;
      const a = Math.atan2(dy, dx) + Math.acos((s2 * R[k] - s1 * R[i]) / Math.hypot(dx, dy)), c = Math.cos(a), s = Math.sin(a);
      ab[i] = [x1 - s1 * R[i] * c, y1 - s1 * R[i] * s]; an[k] = [x2 - s2 * R[k] * c, y2 - s2 * R[k] * s];
    }
    let l = 0; const bogen = (i) => {
      const [x, y, , s] = K[i], w1 = Math.atan2(an[i][1] - y, an[i][0] - x), w2 = Math.atan2(ab[i][1] - y, ab[i][0] - x);
      const d = ((s * (w2 - w1)) % 6.2832 + 6.2832) % 6.2832; if (d <= 6.1) l += d * R[i]; return d > 6.1 ? '' : `A${z(R[i])} ${z(R[i])} 0 ${d > 3.1416 ? 1 : 0} ${s > 0 ? 1 : 0} ${z(ab[i][0])} ${z(ab[i][1])}`;
    };
    let d = `M${z(ab[0][0])} ${z(ab[0][1])}`;
    for (let i = 1; i <= n; i++) { const k = i % n; l += Math.hypot(an[k][0] - ab[i - 1][0], an[k][1] - ab[i - 1][1]); d += `L${z(an[k][0])} ${z(an[k][1])}${bogen(k)}`; }
    return { d, an, ab, l };
  }
  /** Schmaler Umriss um mehrere Kreise, abstand weit außen herum: so sitzt ein Steuerdeckel über seinen Rädern */
  function huelle(K, abstand) {
    const p = K.flatMap(([x, y, r]) => Array.from({ length: 24 }, (_, i) => [x + Math.cos(i * .2618) * (r + abstand), y + Math.sin(i * .2618) * (r + abstand)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const seite = (l) => { const h = []; l.forEach((q) => { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(q); }); return h.slice(0, -1); };
    return [...seite(p), ...seite([...p].reverse())];
  }
  const zug = (pt) => `M${pt.map((q) => `${z(q[0])} ${z(q[1])}`).join('L')}Z`;
  /** n Punkte gleichmäßig auf einem Umriss verteilt, etwa für Schrauben */
  function verteilt(pt, n, ab = 0) {
    const l = pt.map((q, i) => Math.hypot(pt[(i + 1) % pt.length][0] - q[0], pt[(i + 1) % pt.length][1] - q[1])), ganz = l.reduce((a, b) => a + b, 0);
    return Array.from({ length: n }, (_, m) => { let t = ganz * ((m + ab) / n % 1), i = 0; while (t > l[i]) t -= l[i++]; const a = pt[i], b = pt[(i + 1) % pt.length]; return [z(a[0] + (b[0] - a[0]) * t / l[i]), z(a[1] + (b[1] - a[1]) * t / l[i])]; });
  }

  // ---------- Riemen und Ketten zeichnen ----------
  const HALB = { rippe: 3.6, keil: 5, zahn: 4.6, kette: 4, zahnkette: 5.5 };
  function trieb(K, stil, farbe) {
    const w = HALB[stil], m = band(K, w).d, i = band(K, w, w * .8).d, r = band(K, w, -w * .55).d, treffer = `<path d="${m}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="17"/>`;
    const strich = (d, col, b, dash) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${b}" stroke-dasharray="${dash}"/>`;
    if (stil === 'kette') return treffer + L(m, O, 10.5) + strich(m, '#c6ced1', 7, '7.500 2.500') + strich(m, '#6f7b80', 2.200, '2.500 7.500');
    if (stil === 'zahnkette') return treffer + L(m, O, 14) + strich(m, '#aab4b8', 11, '4 1.300') + strich(m, '#59646a', 1.200, '1 0') + strich(i, '#59646a', 3, '2.300 3');
    if (stil === 'zahn') return treffer + strich(i, O, 7.500, '4.600 3.200') + L(m, O, 9) + strich(i, farbe || '#30383c', 4.600, '3 4.800') + L(m, farbe || '#30383c', 6.200) + L(r, '#7b878b', 1.300, .8);
    if (stil === 'keil') return treffer + L(m, O, 12.5) + L(m, '#333c40', 9.200) + strich(i, '#101415', 4, '2 4.500') + L(r, '#a9b5ba', 1.500, .8);
    return treffer + L(m, O, 9.5) + L(m, '#394348', 6.600) + strich(i, '#0f1213', 1.800, '1.400 1.600') + L(r, '#b4c0c5', 1.200, .85);
  }

  // ---------- Scheiben und Räder ----------
  const sechs = (x, y, r, f = '#dfe5e7') => P(`M${z(x - r)} ${y}L${z(x - r / 2)} ${z(y - r * .87)}H${z(x + r / 2)}L${z(x + r)} ${y}L${z(x + r / 2)} ${z(y + r * .87)}H${z(x - r / 2)}Z`, f, 1.200);
  const loecher = (x, y, n, r, g, f = '#3c4549') => rays(x, y, n, () => `<circle cy="${-r}" r="${g}" fill="${f}" stroke="${O}" stroke-width=".8"/>`);
  const SCHEIBE = {
    lima: (x, y, r) => disc(x, y, r, STAHL) + ring(x, y, r * .8, 1, 'rgba(0,0,0,.3)') + disc(x, y, r * .5, '#6d787d', 1.200) + sechs(x, y, r * .32),
    freilauf: (x, y, r) => disc(x, y, r, STAHL) + ring(x, y, r * .8, 1, 'rgba(0,0,0,.3)') + disc(x, y, r * .62, '#1d2224', 1.200) + L(`M${x - r * .3} ${y - r * .2}q${r * .3} ${-r * .3} ${r * .6} 0`, '#59646a', 1.600),
    klima: (x, y, r) => disc(x, y, r, '#41494d') + disc(x, y, r * .82, STAHL) + disc(x, y, r * .66, '#1d2224', 1) + rays(x, y, 3, () => `<path d="M-5 ${-r * .54}h10l4 ${r * .4}h-18z" fill="#aab4b8" stroke="${O}" stroke-width="1"/><circle cy="${-r * .4}" r="2.400" fill="#3c4549"/>`) + disc(x, y, r * .2, '#dfe5e7', 1.200),
    wapu: (x, y, r) => disc(x, y, r, '#4a5357') + disc(x, y, r * .84, '#8f9a9e') + loecher(x, y, 4, r * .46, 3.600, '#dfe5e7') + disc(x, y, r * .24, '#59646a', 1.200),
    wapuk: (x, y, r) => disc(x, y, r, NACHT) + ring(x, y, r * .82, 1, '#59646a') + rays(x, y, 6, () => `<path d="M0 ${-r * .3}V${-r * .78}" stroke="#4a5357" stroke-width="4"/>`) + loecher(x, y, 3, r * .42, 3.600, '#dfe5e7') + disc(x, y, r * .2, '#8f9a9e', 1.200),
    servo: (x, y, r) => disc(x, y, r, '#4a5357') + disc(x, y, r * .86, STAHL) + rays(x, y, 3, () => `<path d="M${-r * .3} ${-r * .66}h${r * .6}l${-r * .14} ${r * .36}h${-r * .32}z" fill="#30383c" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>`) + sechs(x, y, r * .2),
    rolle: (x, y, r) => disc(x, y, r, '#30383c') + ring(x, y, r * .8, 1, '#6b767a') + disc(x, y, r * .56, STAHL, 1.200) + disc(x, y, r * .3, '#59646a', 1),
    reib: (x, y, r) => disc(x, y, r, '#1b1f21') + rays(x, y, 24, () => `<path d="M0 ${-r}v3" stroke="#59646a" stroke-width="1.200"/>`) + disc(x, y, r * .62, '#c9ced0', 1.200) + disc(x, y, r * .26, '#59646a', 1),
  };
  /** Schwingungsdämpfer: Zwischen Nabe und Ring sitzt Gummi. n Schrauben am Kranz oder eine große in der Mitte */
  const daempfer = (x, y, r, n) => disc(x, y, r, '#454e52') + disc(x, y, r * .88, STAHL) + ring(x, y, r * .7, r * .1, '#15191b') + disc(x, y, r * .62, '#8b969b', 1.200) + (n > 1 ? disc(x, y, r * .2, '#59646a', 1.200) : loecher(x, y, 3, r * .42, r * .1)) + L(`M${x - r * .79} ${y - 2}l-5 4M${x - r * .79} ${y - 2}`, O, .1);
  /** Zahnrad für Zahnriemen und Ketten. art: f = Fenster (5), s = drei Speichen, l = Löcher, v = Nockenwellenversteller, k = Kunststoff, a = glatt */
  function zahnrad(x, y, r, n, art = 'l', marke = 0, farbe = 0) {
    let d = ''; const s = 6.2832 / n, tief = Math.min(4.5, r * .12);
    for (let i = 0; i < n; i++) [[-.3, r - tief], [-.2, r], [.2, r], [.3, r - tief]].forEach(([t, q]) => { const a = (i + t) * s - 1.5708; d += `${d ? 'L' : 'M'}${z(x + Math.cos(a) * q)} ${z(y + Math.sin(a) * q)}`; });
    const dunkel = art === 'k', auge = farbe || (dunkel ? '#363f43' : STAHL);
    return P(d + 'Z', auge, 1.200) + ring(x, y, r - tief - 3, 1, 'rgba(0,0,0,.28)') + {
      f: () => rays(x, y, 5, () => `<ellipse cy="${-r * .55}" rx="${r * .15}" ry="${r * .2}" fill="#4d5654" stroke="${O}" stroke-width="1.200"/>`) + disc(x, y, r * .26, '#7c878b', 1.200) + sechs(x, y, r * .15),
      s: () => rays(x, y, 3, () => `<path d="M${z(-r * .5)} ${z(-r * .36)}A${z(r * .7)} ${z(r * .7)} 0 0 1 ${z(r * .5)} ${z(-r * .36)}L${z(r * .24)} ${z(-r * .2)}H${z(-r * .24)}Z" fill="#4d5654" stroke="${O}" stroke-width="1.200" stroke-linejoin="round"/>`) + disc(x, y, r * .24, '#7c878b', 1.200) + sechs(x, y, r * .15),
      l: () => (r > 26 ? loecher(x, y, 6, r * .52, r * .11, '#59646a') : '') + disc(x, y, r * .32, '#7c878b', 1.200) + sechs(x, y, r * .19),
      v: () => disc(x, y, r * .74, '#aeb8bc') + loecher(x, y, 5, r * .56, r * .075, '#59646a') + disc(x, y, r * .36, '#8b969b', 1.200) + rays(x, y, 6, () => `<path d="M0 ${-r * .3}v${r * .1}" stroke="${O}" stroke-width="2"/>`) + disc(x, y, r * .16, '#3c4549', 1),
      k: () => rays(x, y, 6, () => `<path d="M0 ${-r * .3}V${-r * .78}" stroke="#59646a" stroke-width="3"/>`) + disc(x, y, r * .3, '#8b969b', 1.200) + sechs(x, y, r * .17),
      a: () => disc(x, y, r * .4, '#7c878b', 1.200) + sechs(x, y, r * .24),
    }[art]() + (marke ? `<g transform="rotate(${marke === 1 ? 0 : marke} ${x} ${y})"><path d="M${x} ${z(y - r + tief)}l-4 9h8z" fill="#c23a2d" stroke="${O}" stroke-width=".8"/></g>` : '');
  }

  // ---------- Aggregate: was hinter einer Scheibe sitzt ----------
  const ohr = (x, y, a, r, g = 7) => { const q = a / 57.3; return `<path d="M${z(x)} ${z(y)}L${z(x + Math.cos(q) * r)} ${z(y + Math.sin(q) * r)}" stroke="${O}" stroke-width="${g * 2 + 3}" stroke-linecap="round"/><path d="M${z(x)} ${z(y)}L${z(x + Math.cos(q) * r)} ${z(y + Math.sin(q) * r)}" stroke="#a9b3b7" stroke-width="${g * 2}" stroke-linecap="round"/>`; };
  const punkt = (x, y, a, r) => [z(x + Math.cos(a / 57.3) * r), z(y + Math.sin(a / 57.3) * r)];
  const KOERPER = {
    lima: ([x, y, r], o) => { const R = r + 21; return o.map((a) => ohr(x, y, a, R + 7)).join('') + disc(x, y, R, ALU) + rays(x, y, 14, () => `<path d="M0 ${-R + 5}v11" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`) + disc(x, y, r + 4, '#7f8a8f', 1); },
    klima: ([x, y, r], o) => { const R = r + 7; return o.map((a) => ohr(x, y, a, R + 7)).join('') + P(`M${x - R} ${y - R * .5}Q${x - R} ${y - R} ${x - R * .5} ${y - R}H${x + R * .5}Q${x + R} ${y - R} ${x + R} ${y - R * .5}V${y + R * .5}Q${x + R} ${y + R} ${x + R * .5} ${y + R}H${x - R * .5}Q${x - R} ${y + R} ${x - R} ${y + R * .5}Z`, ALU); },
    wapu: ([x, y, r], o) => { const R = r * .7 + 5; return o.map((a) => ohr(x, y, a, R + 9)).join('') + disc(x, y, R + 3, ALU); },
    servo: ([x, y, r], o) => { const R = r + 5; return o.map((a) => ohr(x, y, a, R + 7)).join('') + P(`M${x - R * .7} ${y - R}h${R * 1.4}l${R * .3} ${R * .5}v${R}l${-R * .3} ${R * .5}h${-R * 1.4}l${-R * .3} ${-R * .5}v${-R}z`, GUSS); },
  };
  /** Automatischer Riemenspanner: Feder im Gehäuse, Arm, Rolle. Zwei Kerben zeigen, ob er noch im Bereich steht. */
  const spannarm = ([x, y, r], [px, py]) => { const a = Math.atan2(y - py, x - px), c = Math.cos(a), s = Math.sin(a); return `<path d="M${px} ${py}L${x} ${y}" stroke="${O}" stroke-width="22" stroke-linecap="round"/><path d="M${px} ${py}L${x} ${y}" stroke="#8b969b" stroke-width="18.500" stroke-linecap="round"/>` + disc(px, py, 19, ALU) + ring(px, py, 13, 1.200, 'rgba(0,0,0,.35)') + sechs(px, py, 7) + L(`M${z(px - s * 19)} ${z(py + c * 19)}l${z(-s * 6)} ${z(c * 6)}M${z(px - s * 14 - c * 9)} ${z(py + c * 14 - s * 9)}l${z(-s * 6 - c * 3)} ${z(c * 6 - s * 3)}`, '#f2b632', 2); };

  /* ---------- Die Motoren ----------
     bau: reihe, v (Winkel w zwischen Mitte und Bank), boxer. Woraus der Block ist, steht in motorblock.js. deckel: Farbe vom Zahnriemendeckel
     riemen  stil rippe oder keil; hand = keine automatische Spannung; frei = Freilauf auf der Lichtmaschine; dreh = Schrauben am Dämpfer, nm
             weg2 = zweiter Riemen davor, etwa für Lenkhilfe oder Klima; sp2 und arm2 = sein eigener Spanner. tief = er liegt hinter dem ersten Riemen
     zahn    kw Kurbelwelle, nw und nw2 Nockenwellenräder, zw drittes Rad, wapu, sp Spannrolle, um Umlenkrolle, um2 zweite Umlenkrolle mit Zähnen: [x, y, r, Zähne, Bauart, Winkel der Marke]. Eine Wasserpumpe ohne Zähne läuft am Rücken
     kette   wie zahn, schienen = [Trum, Seite, Bauch], sp = Kettenspanner [Kette, Trum, Stelle, Länge des Kolbens], weg2 = zweite Kette, aussen = Spanner von außen zugänglich */
  const MOTOR = {
    ente: { bau: 'ente' }, // ein kurzer Keilriemen hinter dem Lüfterrad und zwei Zahnräder für die Nockenwelle: beides zeichnet ente.js
    trabant: { bau: 'zweitakt' }, // Keilriemen, Lüfter und Lichtmaschine zeichnet trabant.js
    kaefer: { bau: 'boxer' }, // Zahnräder statt Riemen oder Kette, und der Keilriemen gehört zum Gebläse: beides zeichnet kaefer.js
    golf2: { bau: 'reihe', deckel: '#4a5458',
      riemen: { stil: 'keil', hand: 'buegel', dreh: 4, nm: 20, kw: [116, 296, 46], lima: [250, 104, 25], wapu: [246, 232, 38], weg: 'kw lima wapu', buegel: 'M196 38Q252 14 304 52' },
      zahn: { kw: [152, 322, 25, 22], nw: [172, 94, 50, 44, 'f', 1], zw: [254, 246, 44, 38, 'f', 200], sp: [108, 212, 22], weg: 'kw -sp nw zw' } },
    golf7: { bau: 'reihe', deckel: '#4c5b66',
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 150, winkel: [180], kw: [116, 294, 50], sp: [140, 170, 21], arm: [92, 128], lima: [238, 104, 26], klima: [262, 252, 42], weg: 'kw -sp lima klima' },
      zahn: { kw: [180, 324, 23, 22, 'a'], nw2: [130, 104, 46, 44, 'v', 90], nw: [230, 104, 46, 44, 'v', -90], sp: [122, 216, 22], um: [240, 230, 20], weg: 'kw -sp nw2 nw -um' } },
    corsa: { bau: 'reihe',
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 150, winkel: [45], kw: [140, 306, 44], sp: [66, 206, 21], arm: [40, 262], wapu: [140, 128, 36], lima: [270, 112, 24], klima: [272, 248, 38], weg: 'kw -sp wapu lima klima' },
      kette: { kw: [200, 322, 18, 18], nw2: [136, 112, 34, 36, 'l', 90], nw: [210, 112, 34, 36, 'l', -90], sp: [[1, 0, .45, 20]], schienen: [[0, 1, 14], [2, 1, 4]], weg: 'kw nw2 nw' } },
    fabia: { bau: 'reihe',
      riemen: { stil: 'rippe', dreh: 1, nm: 90, winkel: [90], kw: [128, 302, 46], sp: [54, 222, 21], arm: [96, 196], wapu: [92, 138, 35], um: [184, 108, 19], lima: [274, 100, 25], klima: [272, 250, 38], weg: 'kw -sp wapu -um lima klima' },
      kette: { kw: [184, 324, 18, 18], nw2: [136, 108, 34, 36, 'l', 90], nw: [214, 108, 34, 36, 'l', -90], sp: [[1, 0, .5, 18]], schienen: [[0, 1, 13], [2, 1, 4]], weg: 'kw nw2 nw' } },
    smart: { bau: 'reihe',
      riemen: { stil: 'rippe', hand: 'beide', dreh: 1, nm: 120, winkel: [90], kw: [168, 300, 46], wapu: [82, 176, 34], lima: [184, 104, 26], klima: [284, 232, 40], um: [246, 304, 17], weg: 'kw wapu lima', weg2: 'kw klima um' },
      kette: { kw: [180, 322, 18, 18], nw: [180, 108, 36, 36, 'l', 1], sp: [[1, 0, .5, 18]], schienen: [[0, 1, 11], [1, 1, 4]], weg: 'kw nw' } },
    fiat500: { bau: 'reihe', deckel: '#535d61',
      riemen: { stil: 'rippe', dreh: 1, nm: 100, kw: [180, 312, 44], lima: [80, 220, 26], sp: [180, 176, 21], arm: [180, 116], klima: [288, 232, 40], weg: 'kw lima -sp klima' },
      zahn: { kw: [168, 324, 26, 21], sp: [112, 226, 24], nw: [178, 104, 52, 42, 's', 1], wapu: [246, 238, 26, 20], weg: 'kw -sp nw wapu' } },
    twingo: { bau: 'reihe', deckel: '#6b7b80',
      riemen: { stil: 'rippe', hand: 'buegel', dreh: 1, nm: 90, kw: [130, 296, 48], lima: [252, 134, 28], weg: 'kw lima', buegel: 'M194 72Q240 44 300 70' },
      zahn: { kw: [196, 324, 24, 20], sp: [138, 252, 23], nw: [164, 106, 48, 40, 'f', 1], wapu: [246, 192, 27, 22], weg: 'kw -sp nw wapu' } },
    focus: { bau: 'reihe', deckel: '#98a3a8', oelbad: 1,
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 300, winkel: [90], kw: [112, 300, 48], wapu: [92, 134, 36], sp: [180, 82, 20], arm: [180, 34], lima: [268, 120, 25], klima: [262, 266, 38], weg: 'kw wapu -sp lima klima' },
      zahn: { kw: [180, 306, 23, 22, 'a'], nw2: [130, 106, 46, 44, 'v', 90], nw: [230, 106, 46, 44, 'v', -90], sp: [112, 222, 20], zw: [264, 330, 21, 20], weg: 'kw -sp nw2 nw', weg2: 'kw zw' } },
    // Die Wasserpumpe hängt an einem eigenen Riemen, der sich dehnt und keinen Spanner braucht. Er liegt hinter dem anderen
    berlingo: { bau: 'reihe', deckel: '#8f9aa0', oelbad: 1, lehre: 1,
      riemen: { stil: 'rippe', frei: 1, dreh: 6, nm: 25, winkel: [45], kw: [138, 300, 48], sp: [212, 176, 20], arm: [204, 238], lima: [270, 112, 25], klima: [272, 262, 40], wapu: [92, 130, 33], weg: 'kw -sp lima klima', weg2: 'kw wapu', tief: 1, dehn: 1 },
      zahn: { kw: [180, 320, 23, 20, 'a'], nw2: [130, 104, 46, 40, 'v'], nw: [230, 104, 46, 40, 'v'], sp: [116, 216, 21], um: [244, 226, 20], weg: 'kw -sp nw2 nw -um' } },
    // Ein Riemen für beide Nockenwellen, beide Räder sitzen in Langlöchern auf ihrer Nabe
    passat: { bau: 'reihe', deckel: '#4a585f',
      riemen: { stil: 'rippe', frei: 1, dreh: 4, nm: 10, winkel: [90], kw: [128, 296, 52], lima: [214, 96, 26], sp: [292, 160, 21], arm: [330, 104], klima: [256, 270, 42], weg: 'kw lima -sp klima' },
      zahn: { kw: [180, 324, 23, 21], sp: [116, 214, 23], nw2: [130, 104, 46, 44, 'l', 1], nw: [230, 104, 46, 44, 'l', 1], wapu: [250, 230, 26, 22], um: [212, 288, 15], nase: 1, weg: 'kw -sp nw2 nw wapu -um' } },
    octavia: { bau: 'reihe', deckel: '#55656f',
      riemen: { stil: 'rippe', frei: 1, dreh: 4, nm: 10, winkel: [90], kw: [128, 296, 52], lima: [214, 96, 26], sp: [292, 160, 21], arm: [330, 104], klima: [256, 270, 42], weg: 'kw lima -sp klima' },
      zahn: { kw: [152, 324, 23, 21], sp: [104, 232, 23], nw: [136, 102, 46, 42, 'l', 1], zw: [262, 118, 34, 31, 'l', 60], wapu: [252, 228, 25, 22], um: [206, 268, 15], weg: 'kw -sp nw zw wapu -um' } },
    v70: { bau: 'reihe', deckel: '#4f595d',
      riemen: { stil: 'rippe', frei: 1, dreh: 4, nm: 25, winkel: [30], kw: [152, 312, 48], sp: [64, 218, 22], arm: [36, 272], servo: [94, 104, 32], um: [184, 150, 20], klima: [282, 142, 38], lima: [272, 278, 25], weg: 'kw -sp servo -um klima lima' },
      zahn: { kw: [184, 326, 23, 20], sp: [122, 280, 21], wapu: [92, 212, 26, 22], nw2: [130, 98, 46, 40, 's', 1], nw: [230, 98, 46, 40, 's', 1], um: [246, 236, 21], weg: 'kw -sp wapu nw2 nw -um' } },
    mini: { bau: 'reihe',
      riemen: { stil: 'rippe', frei: 1, dreh: 3, nm: 28, kw: [160, 300, 50], wapu: [48, 244, 30], reib: [98, 251, 20], sp: [172, 164, 21], arm: [122, 118], lima: [272, 108, 25], klima: [276, 262, 38], weg: 'kw -sp lima klima' },
      kette: { kw: [214, 324, 17, 18], nw2: [150, 104, 33, 36, 'v', 1], nw: [222, 104, 33, 36, 'v', 1], sp: [[1, 0, .5, 62]], aussen: 1, schienen: [[0, 1, 16], [2, 1, 5], [1, 1, 0]], weg: 'kw nw2 nw' } },
    xantia: { bau: 'reihe', deckel: '#3f494d',
      riemen: { stil: 'rippe', frei: 0, dreh: 1, nm: 120, winkel: [90], kw: [150, 306, 46], sp: [66, 224, 21], arm: [40, 280], servo: [104, 128, 33], lima: [222, 96, 26], klima: [276, 214, 39], weg: 'kw -sp servo lima klima' },
      zahn: { kw: [180, 326, 23, 22], wapu: [122, 262, 24, 21], sp: [112, 196, 21], nw2: [130, 102, 46, 44, 'l', 1], nw: [230, 102, 46, 44, 'l', 1], um: [240, 232, 21], weg: 'kw wapu -sp nw2 nw -um' } },
    p206: { bau: 'reihe', deckel: '#2f373b',
      riemen: { stil: 'rippe', hand: 'rolle', dreh: 1, nm: 100, kw: [150, 308, 46], um: [66, 214, 20], servo: [110, 124, 33], lima: [226, 98, 26], klima: [276, 226, 39], weg: 'kw -um servo lima klima' },
      zahn: { kw: [184, 326, 23, 21], sp: [132, 232, 23], nw: [176, 104, 50, 42, 's', 1], wapu: [244, 214, 27, 20], weg: 'kw -sp nw wapu' } },
    astra: { bau: 'reihe', deckel: '#3a4246',
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 95, winkel: [45, 15], kw: [142, 304, 46], sp: [92, 176, 22], arm: [56, 240], lima: [244, 104, 26], klima: [270, 246, 40], weg: 'kw -sp lima klima' },
      zahn: { kw: [180, 326, 23, 22], wapu: [124, 268, 24, 20], sp: [106, 204, 21], nw2: [130, 104, 46, 48, 'l', 1], nw: [230, 104, 46, 48, 'l', 1], um: [246, 214, 21], weg: 'kw wapu -sp nw2 nw -um' } },
    alfa147: { bau: 'reihe', deckel: '#2b3236',
      riemen: { stil: 'rippe', dreh: 4, nm: 25, kw: [150, 306, 45], sp: [70, 214, 21], arm: [44, 268], servo: [108, 126, 33], lima: [228, 102, 26], klima: [274, 230, 40], weg: 'kw -sp servo lima klima' },
      zahn: { stufe: 25, kw: [180, 326, 23, 21], sp: [112, 214, 22], nw2: [130, 104, 46, 46, 'v'], nw: [230, 104, 46, 46, 'l'], wapu: [252, 262, 25, 20], um: [238, 196, 18], weg: 'kw -sp nw2 nw -um wapu' } },
    // Dreht links herum, von der Riemenseite gesehen. Darum liegen Wasserpumpe und Spannrolle rechts, wo der Riemen locker zurückkommt
    civic: { bau: 'reihe', deckel: '#2b3236',
      riemen: { stil: 'rippe', hand: 'beide', dreh: 1, nm: 177, kw: [180, 306, 44], lima: [284, 206, 27], servo: [82, 150, 33], weg: 'kw lima', weg2: 'kw servo' },
      zahn: { kw: [180, 326, 23, 22], nw2: [130, 104, 46, 44, 'l', 90], nw: [230, 104, 46, 44, 'l', -90], wapu: [238, 232, 24, 20], sp: [254, 292, 21], weg: 'kw nw2 nw wapu -sp' } },
    // Der Zahnriemen dreht nebenbei die Zwischenwelle, und die treibt die Ölpumpe. Vorn am Ende der Nockenwelle steckt der Verteilerfinger
    e30: { bau: 'reihe', deckel: '#39434a',
      riemen: { stil: 'keil', hand: 'beide', dreh: 6, nm: 23, kw: [180, 306, 47], lima: [72, 256, 26], wapu: [178, 168, 40], servo: [288, 246, 32], weg: 'kw lima wapu', weg2: 'kw servo' },
      zahn: { kw: [180, 326, 23, 22], nw: [180, 100, 47, 44, 'l', 1], zw: [262, 246, 34, 32, 'l', 1], sp: [118, 220, 24], feder: [66, 276, 110, 243], nm: 22, nwnm: 65, weg: 'kw -sp nw zw' } },
    // Kurze Kette: Die Nockenwelle liegt unten im Block
    ka: { bau: 'reihe',
      riemen: { stil: 'rippe', dreh: 1, nm: 115, kw: [172, 312, 46], sp: [96, 232, 21], arm: [66, 176], wapu: [170, 172, 36], lima: [270, 110, 26], servo: [284, 230, 32], weg: 'kw -sp wapu lima servo' },
      kette: { kw: [168, 318, 21, 17], nw: [196, 208, 42, 34, 'l', 200], schienen: [[0, 1, 9]], sp: [[1, 0, .5, 14]], weg: 'kw nw' } },
    // VVT-i verdreht nur die Nockenwelle der Einlassventile, und ein einziger langer Riemen treibt alles
    yaris: { bau: 'reihe',
      riemen: { stil: 'rippe', hand: 'rolle', dreh: 1, nm: 130, kw: [160, 312, 44], um: [80, 246, 19], servo: [70, 148, 30], wapu: [148, 112, 34], lima: [246, 100, 25], klima: [280, 236, 37], weg: 'kw -um servo wapu lima klima' },
      kette: { kw: [186, 324, 18, 18], nw2: [136, 110, 34, 36, 'v', 90], nw: [212, 110, 34, 36, 'l', -90], sp: [[1, 0, .5, 18]], schienen: [[0, 1, 13], [2, 1, 4]], weg: 'kw nw2 nw' } },
    // Drei Ketten: Eine kurze treibt das Zwischenrad, von dort läuft je eine lange zu jeder Zylinderbank
    wj: { bau: 'v', w: 45,
      riemen: { stil: 'rippe', dreh: 1, nm: 175, kw: [178, 318, 45], klima: [68, 282, 38], um: [82, 186, 20], lima: [112, 84, 26], wapu: [194, 188, 36], servo: [290, 128, 32], sp: [276, 238, 21], arm: [324, 282], weg: 'kw klima -um lima -wapu servo -sp' },
      kette: { kw: [180, 330, 17, 25], zw: [180, 234, 33, 50, 'l'], nl: [66, 142, 33, 50, 'l', -45], nr: [294, 142, 33, 50, 'l', 45], sp: [[1, 0, .5, 14], [2, 0, .42, 14]], schienen: [[0, 1, 9], [1, 1, 3]], schienen2: [[0, 1, 7], [1, 1, 3]], weg: 'zw nl', weg2: 'zw nr', weg3: 'kw zw' } },
    // Derselbe Fünfzylinder wie im W124
    puchg: { bau: 'reihe',
      riemen: { stil: 'rippe', dreh: 1, nm: 200, winkel: [90], kw: [176, 312, 50], lima: [68, 238, 27], wapu: [180, 162, 40], servo: [292, 186, 33], sp: [246, 268, 22], arm: [302, 292], weg: 'kw lima wapu servo -sp' },
      kette: { kw: [168, 326, 19, 19], nw: [168, 100, 42, 38, 'l', 1], zw: [256, 232, 42, 38, 'l', 1], sp: [[1, 0, .5, 30]], aussen: 1, schienen: [[0, 1, 14], [1, 1, 3]], weg: 'kw nw zw' } },
    panda: { bau: 'reihe', deckel: '#3b4448',
      riemen: { stil: 'rippe', dreh: 1, nm: 100, kw: [176, 312, 45], lima: [82, 214, 26], sp: [176, 170, 21], arm: [192, 110], klima: [284, 236, 41], weg: 'kw lima -sp klima' },
      zahn: { kw: [172, 324, 26, 21], sp: [116, 230, 24], nw: [178, 104, 52, 42, 's', 1], wapu: [248, 234, 26, 20], weg: 'kw -sp nw wapu' } },
    // Der Zahnriemen dreht nur eine Nockenwelle, die zweite hängt mit Zahnrädern an der ersten
    zafira: { bau: 'reihe', deckel: '#2f373b',
      riemen: { stil: 'rippe', frei: 1, dreh: 4, nm: 25, kw: [144, 300, 50], sp: [172, 172, 21], arm: [112, 134], lima: [266, 104, 26], klima: [282, 246, 41], weg: 'kw -sp lima klima' },
      zahn: { kw: [170, 324, 23, 21], wapu: [94, 266, 26, 23], sp: [112, 186, 23], nw: [160, 100, 46, 42, 'l', 1], zw: [268, 158, 40, 36, 'l', 60], weg: 'kw wapu -sp nw zw' } },
    clio: { bau: 'reihe', deckel: '#3a4347',
      riemen: { stil: 'rippe', hand: 'beide', dreh: 1, nm: 40, winkel: [70], kw: [150, 300, 47], lima: [262, 136, 28], servo: [70, 152, 34], weg: 'kw lima', weg2: 'kw servo' },
      zahn: { kw: [190, 324, 24, 20], sp: [128, 246, 23], nw: [170, 106, 48, 40, 'f', 1], wapu: [244, 198, 27, 22], weg: 'kw -sp nw wapu' } },
    // Doppelte Rollenkette, dahinter noch ein Rad für die Hochdruckpumpe
    sprinter: { bau: 'reihe',
      riemen: { stil: 'rippe', dreh: 1, nm: 200, winkel: [90], kw: [172, 312, 51], um: [98, 256, 19], wapu: [104, 170, 38], sp: [190, 196, 21], arm: [148, 118], servo: [258, 110, 33], lima: [286, 226, 27], weg: 'kw -um wapu -sp servo lima' },
      kette: { kw: [170, 326, 19, 20], nw: [142, 98, 37, 36, 'l', 1], nw2: [217, 98, 37, 36, 'l', 1], zw: [250, 206, 32, 30, 'l'], sp: [[1, 0, .5, 26]], aussen: 1, schienen: [[0, 1, 14], [1, 1, 3], [2, 1, 0]], weg: 'kw nw zw', dazu: 'nw2' } },
    v240: { bau: 'reihe', deckel: '#2b3236',
      riemen: { stil: 'keil', hand: 'beide', dreh: 1, nm: 60, winkel: [60], kw: [180, 306, 46], lima: [74, 262, 26], wapu: [180, 170, 40], servo: [286, 252, 32], weg: 'kw lima wapu', weg2: 'kw servo' },
      zahn: { kw: [180, 326, 23, 19], nw: [180, 100, 46, 38, 'f', 1], zw: [262, 250, 46, 38, 'f', 1], sp: [120, 222, 23], feder: [66, 278, 112, 244], nm: 50, weg: 'kw -sp nw zw' } },
    mx5: { bau: 'reihe', deckel: '#5c676c',
      riemen: { stil: 'rippe', hand: 'beide', dreh: 4, nm: 15, kw: [180, 306, 44], lima: [70, 196, 26], wapu: [180, 176, 38], servo: [290, 208, 33], weg: 'kw lima wapu', weg2: 'kw servo' },
      zahn: { kw: [180, 326, 23, 22], sp: [120, 240, 23], nw2: [130, 104, 46, 44, 'k', 1], nw: [230, 104, 46, 44, 'k', 1], um: [240, 240, 21], feder: [66, 296, 112, 262], weg: 'kw -sp nw2 nw -um' } },
    t5: { bau: 'reihe' }, // Elf Zahnräder auf der Getriebeseite statt Riemen und Kette: Das zeichnet raeder.js
    t4: { bau: 'reihe', deckel: '#525d61',
      riemen: { stil: 'rippe', frei: 1, dreh: 4, nm: 25, kw: [126, 308, 50], servo: [82, 150, 32], klima: [214, 98, 38], sp: [240, 206, 22], arm: [186, 214], lima: [282, 284, 26], weg: 'kw servo klima -sp lima' },
      zahn: { kw: [108, 326, 23, 22], sp: [52, 226, 21], nw: [104, 104, 46, 44, 'l', 1], um: [168, 206, 17], wapu: [186, 288, 27, 24], weg: 'kw -sp nw -um wapu', zw: [292, 112, 31, 30, 'l', 1], zw2: [292, 252, 40, 38, 'l', 1], weg2: 'zw zw2' } },
    ptcruiser: { bau: 'reihe', deckel: '#66727a',
      riemen: { stil: 'rippe', hand: 'beide', dreh: 1, nm: 140, kw: [158, 304, 48], lima: [76, 146, 26], klima: [268, 250, 40], servo: [238, 98, 31], weg: 'kw lima klima', weg2: 'kw servo' },
      zahn: { kw: [160, 326, 23, 24], sp: [106, 236, 25], arm: [84, 278], nw2: [128, 100, 46, 48, 's', 90], nw: [228, 100, 46, 48, 's', -90], um: [254, 204, 18], wapu: [232, 280, 27, 26], weg: 'kw -sp nw2 nw -um wapu' } },
    a4: { bau: 'reihe',
      riemen: { stil: 'rippe', frei: 1, dreh: 6, nm: 10, winkel: [90], kw: [180, 312, 48], lima: [76, 230, 26], servo: [116, 104, 32], sp: [204, 166, 22], arm: [256, 122], klima: [284, 254, 40], weg: 'kw lima servo -sp klima' },
      kette: { kw: [180, 320, 18, 19], nw2: [142, 98, 36, 38, 'l', 1], nw: [218, 98, 36, 38, 'v', 1], agl: [92, 296, 20, 20], agr: [266, 268, 20, 20], sp: [[1, 0, .55, 20]], schienen: [[0, 1, 14], [2, 1, 4], [1, 1, 0]], weg: 'kw nw2 nw', weg2: 'kw agl agr' } },
    e90: { bau: 'reihe', hinten: 1,
      riemen: { stil: 'rippe', frei: 1, dreh: 4, nm: 40, winkel: [120], kw: [176, 316, 50], sp: [84, 246, 21], arm: [38, 288], servo: [72, 138, 32], wapu: [168, 180, 32], lima: [266, 118, 26], klima: [284, 258, 38], weg: 'kw -sp servo -wapu lima klima' },
      kette: { kw: [170, 326, 17, 18], zw: [218, 226, 26, 27, 'l'], nw: [214, 92, 34, 36, 'l', 1], nw2: [140, 92, 34, 36, 'l', 1], sp: [[1, 1, .5, 18], [2, 1, .5, 16]], schienen: [[1, 1, 9], [0, 1, 3]], schienen2: [[1, 1, 7], [0, 1, 2]], weg: 'zw nw', weg2: 'kw zw', dazu: 'nw2' } },
    w204: { bau: 'reihe',
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 200, winkel: [90], kw: [180, 316, 48], um: [92, 262, 19], servo: [70, 156, 32], wapu: [170, 188, 36], lima: [270, 122, 26], sp: [322, 192, 19], arm: [330, 244], klima: [276, 276, 38], weg: 'kw -um servo -wapu lima -sp klima' },
      kette: { kw: [172, 326, 19, 19], nw2: [128, 108, 41, 38, 'v', 1], nw: [232, 108, 41, 38, 'v', 1], sp: [[1, 0, .6, 18]], schienen: [[0, 1, 16], [2, 1, 5], [1, 1, 0]], weg: 'kw nw2 nw' } },
    prius: { bau: 'reihe',
      kette: { kw: [152, 324, 16, 18], nw2: [150, 102, 32, 36, 'l', 90], nw: [220, 102, 32, 36, 'v', -90], sp: [[1, 0, .35, 20]], schienen: [[0, 1, 16], [2, 1, 5]], weg: 'kw nw2 nw' } },
    p911: { bau: 'boxer',
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 50, winkel: [90], kw: [180, 268, 44], wapu: [58, 262, 32], um: [92, 186, 19], klima: [88, 88, 38], sp: [182, 138, 22], arm: [182, 80], lima: [274, 92, 26], servo: [300, 238, 31], weg: 'kw wapu -um klima -sp lima servo' },
      kette: { kw: [180, 176, 19, 19], zw: [180, 264, 28, 28, 'l'], nl: [58, 176, 21, 20, 'v'], nl2: [58, 238, 21, 20, 'l'], nr: [302, 176, 21, 20, 'v'], nr2: [302, 238, 21, 20, 'l'], sp: [[1, 0, .52, 30], [2, 2, .48, 30]], aussen: 1, schienen: [[0, 1, 7], [2, 1, 2]], schienen2: [[2, 1, 7], [0, 1, 2]], weg: 'zw nl2 nl', weg2: 'zw nr nr2', weg3: 'kw zw' } },
    c300: { bau: 'v', w: 45,
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 176, kw: [180, 318, 46], klima: [72, 292, 38], um: [64, 188, 21], wapu: [168, 196, 36], lima: [262, 98, 26], servo: [302, 208, 31], sp: [252, 268, 20], arm: [252, 332], weg: 'kw klima um -wapu lima servo -sp' },
      kette: { kw: [180, 316, 22, 21], nw: [180, 208, 44, 42, 'l', 1], sp: [[1, 0, .5, 16]], schienen: [[0, 1, 7], [1, 1, 3]], weg: 'kw nw' } },
    voyager: { bau: 'v', w: 30,
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 54, kw: [140, 314, 46], servo: [66, 184, 31], wapu: [156, 204, 30], um: [172, 104, 21], lima: [272, 96, 26], sp: [250, 196, 21], arm: [196, 246], klima: [288, 282, 38], weg: 'kw servo -wapu um lima -sp klima' },
      kette: { kw: [178, 310, 23, 24], nw: [178, 192, 46, 48, 's', 1], stil: 'zahnkette', weg: 'kw nw' } },
    mustang: { bau: 'v', w: 45,
      riemen: { stil: 'rippe', dreh: 1, nm: 90, winkel: [90], kw: [176, 322, 44], klima: [66, 280, 38], sp: [90, 176, 21], arm: [42, 132], lima: [178, 74, 27], wapu: [238, 184, 36], servo: [304, 264, 31], weg: 'kw klima -sp lima -wapu servo' },
      kette: { kw: [180, 324, 18, 21], nl: [66, 158, 36, 42, 'v', -45], nr: [294, 158, 36, 42, 'v', 45], sp: [[1, 0, .5, 14], [2, 0, .42, 14]], schienen: [[0, 1, 12], [1, 1, 3]], schienen2: [[0, 1, 9], [1, 1, 4]], weg: 'kw nl', weg2: 'kw nr' } },
    wrangler: { bau: 'reihe',
      riemen: { stil: 'rippe', hand: 'rolle', dreh: 1, nm: 108, kw: [180, 316, 46], um: [104, 238, 20], servo: [72, 140, 33], wapu: [176, 172, 38], lima: [282, 112, 26], klima: [284, 254, 40], weg: 'kw -um servo -wapu lima klima' },
      kette: { kw: [164, 316, 23, 24], nw: [210, 204, 46, 48, 'l', 200], weg: 'kw nw' } },
    golf4: { bau: 'reihe', deckel: '#454f54',
      riemen: { stil: 'rippe', frei: 1, dreh: 4, nm: 10, winkel: [90], kw: [116, 300, 50], sp: [138, 184, 21], arm: [88, 140], lima: [212, 92, 26], servo: [292, 152, 32], klima: [266, 274, 40], weg: 'kw -sp lima servo klima' },
      zahn: { kw: [160, 324, 23, 22], sp: [108, 226, 23], nw: [172, 104, 48, 44, 'l', 1], wapu: [250, 222, 27, 22], um: [212, 284, 15], weg: 'kw -sp nw wapu -um' } },
    e46: { bau: 'reihe',
      riemen: { stil: 'rippe', dreh: 1, nm: 410, kw: [186, 312, 46], sp: [102, 216, 21], arm: [54, 178], wapu: [164, 172, 36], um: [222, 118, 18], lima: [284, 106, 26], servo: [292, 232, 32], weg: 'kw -sp wapu -um lima servo', klima: [68, 300, 37], sp2: [128, 368, 16], arm2: [84, 380], weg2: 'kw -sp2 klima' },
      kette: { kw: [180, 324, 18, 19], nw2: [134, 104, 36, 38, 'l', 1], nw: [226, 104, 36, 38, 'l', 1], sp: [[1, 0, .5, 34]], aussen: 1, schienen: [[0, 1, 14], [1, 1, 4]], weg: 'kw nw2', weg2: 'nw2 nw' } },
    // Die Kette treibt oben die Nockenwelle und rechts eine kurze Welle, an deren Ende im Block die Ölpumpe hängt. Zwei Keilriemen, beide von Hand gespannt
    niva: { bau: 'reihe',
      riemen: { stil: 'keil', hand: 'beide', dreh: 1, nm: 115, kw: [176, 310, 46], lima: [78, 132, 26], wapu: [182, 176, 40], servo: [284, 216, 32], weg: 'kw lima wapu', weg2: 'kw servo' },
      kette: { kw: [166, 326, 21, 23], nw: [178, 100, 42, 38, 'l', 1], zw: [256, 236, 34, 30, 'l', 1], oelrad: 1, sp: [[1, 0, .5, 30]], aussen: 1, rohr: 1, schienen: [[0, 1, 14], [1, 1, 3]], weg: 'kw nw zw' } },
    jimny: { bau: 'reihe',
      riemen: { stil: 'rippe', hand: 'beide', dreh: 1, nm: 150, kw: [184, 312, 44], wapu: [180, 180, 36], lima: [286, 118, 26], servo: [66, 190, 30], klima: [72, 302, 36], weg: 'kw wapu lima', weg2: 'kw klima servo' },
      kette: { kw: [180, 324, 18, 18], nw2: [134, 106, 34, 36, 'l', 90], nw: [224, 106, 34, 36, 'v', -90], sp: [[1, 0, .45, 20]], schienen: [[0, 1, 14], [2, 1, 4], [1, 1, 0]], weg: 'kw nw2 nw' } },
    ram: { bau: 'v', w: 45,
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 176, kw: [180, 318, 46], servo: [64, 258, 32], um: [86, 164, 21], wapu: [176, 190, 36], lima: [268, 98, 27], sp: [320, 178, 20], arm: [330, 232], klima: [280, 286, 38], weg: 'kw servo um -wapu lima -sp klima' },
      kette: { kw: [180, 316, 22, 21], nw: [180, 208, 44, 42, 'v', 1], sp: [[1, 0, .5, 16]], schienen: [[0, 1, 7], [1, 1, 3]], weg: 'kw nw' } },
    w124: { bau: 'reihe',
      riemen: { stil: 'rippe', dreh: 1, nm: 200, winkel: [90], kw: [176, 312, 50], lima: [68, 238, 27], wapu: [180, 162, 40], servo: [292, 186, 33], sp: [246, 268, 22], arm: [302, 292], weg: 'kw lima wapu servo -sp' },
      kette: { kw: [168, 326, 19, 19], nw: [168, 100, 42, 38, 'l', 1], zw: [256, 232, 42, 38, 'l', 1], sp: [[1, 0, .5, 30]], aussen: 1, schienen: [[0, 1, 14], [1, 1, 3]], weg: 'kw nw zw' } },
    s211: { bau: 'reihe',
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 200, winkel: [90], kw: [172, 316, 50], um: [102, 262, 19], wapu: [92, 180, 37], sp: [186, 190, 21], arm: [140, 118], servo: [262, 104, 32], lima: [292, 186, 26], klima: [282, 284, 38], weg: 'kw -um wapu -sp servo lima klima' },
      kette: { kw: [170, 326, 19, 20], nw: [142, 98, 37, 36, 'l', 1], nw2: [217, 98, 37, 36, 'l', 1], zw: [250, 206, 32, 30, 'l'], sp: [[1, 0, .5, 26]], aussen: 1, schienen: [[0, 1, 14], [1, 1, 3], [2, 1, 0]], weg: 'kw nw zw', dazu: 'nw2' } },
    duster: { bau: 'reihe', deckel: '#3f494d',
      riemen: { stil: 'rippe', frei: 1, dreh: 1, nm: 120, winkel: [95], kw: [150, 304, 50], sp: [166, 178, 21], arm: [114, 142], lima: [264, 96, 26], klima: [286, 236, 41], weg: 'kw -sp lima klima' },
      zahn: { kw: [166, 324, 23, 21], wapu: [92, 262, 26, 23], sp: [116, 184, 22], nw: [176, 98, 46, 42, 'f', 1], zw: [276, 142, 38, 34, 'l', 60], weg: 'kw wapu -sp nw zw' } },
    rx8: { bau: 'wankel',
      riemen: { stil: 'rippe', hand: 'beide', dreh: 1, nm: 320, kw: [180, 250, 45], wapu: [176, 138, 34], lima: [284, 104, 26], weg: 'kw wapu lima', klima: [78, 306, 38], um: [92, 200, 19], weg2: 'kw klima um' } },
    forester: { bau: 'boxer', deckel: '#3a4448',
      riemen: { stil: 'rippe', hand: 'beide', tief: 1, dreh: 1, nm: 180, kw: [180, 304, 46], servo: [72, 124, 34], lima: [174, 92, 27], weg: 'kw servo lima', klima: [290, 116, 39], um: [292, 240, 20], weg2: 'kw klima um' },
      zahn: { kw: [180, 262, 23, 24], sp: [124, 262, 20], arm: [92, 296], nw2: [66, 200, 47, 48, 's', 1], um: [180, 160, 19], nw: [294, 200, 47, 48, 's', 1], wapu: [254, 268, 21], um2: [220, 218, 15, 15], fuehr: 1, weg: 'kw -sp nw2 -um nw -wapu um2' } },
  };
  MOTOR.superb = { ...MOTOR.octavia, deckel: '#4c5a62' }; // derselbe Motor, nur stärker

  const M = (c) => MOTOR[c.id] || {}, vom = (c) => M(c).zahn || M(c).kette, raus = (j, k) => !!(j && j.raus && j.raus.includes(k));
  const hat = (gruppe, ...n) => (c) => n.some((k) => !!(M(c)[gruppe] && M(c)[gruppe][k]));
  /** Treibt der zweite Riemen dieses Teil? */
  const zweit = (c, k) => ((M(c).riemen || {}).weg2 || '').split(' ').includes(k), vomRiemen = (k) => (c) => [zweit(c, k) ? 'riemen.riemen2' : 'riemen.riemen'];
  /** Ist der zweite Riemen elastisch? Dann hat er keinen Spanner. */
  const dehnt = (c) => !!(M(c).riemen || {}).dehn;
  /** "kw -sp nw" als Liste [x, y, r, Seite] */
  const liste = (t, weg) => weg.split(' ').map((q) => [...t[q.replace('-', '')].slice(0, 3), q[0] === '-' ? -1 : 1]);
  const lauf = (c, gruppe, weg = 'weg') => liste(M(c)[gruppe], M(c)[gruppe][weg]);
  const mitten = (t, weg) => weg.split(' ').map((q) => t[q.replace('-', '')]);

  // ---------- Motorblock von der Stirnseite ----------
  /** Den Motor selbst zeichnet motorblock.js. Sitzt die Kette hinten, sieht man dort die Löcher, an denen das Getriebe hängt. */
  function stirn(c, vorn) {
    const m = M(c), [kx, ky] = vom(c).kw;
    return Motorbau.stirn(c).bild + (m.hinten && !vorn ? circle(kx, ky - 34, 96, 9, .06).filter(([, y]) => y > 160 && y < ky + 16).map(([a, b]) => disc(z(a), z(b), 5, '#3c4549', 1)).join('') : '');
  }

  // ---------- Steuerdeckel ----------
  const ABSTAND = { zahn: 17, kette: 19 };
  const deckelrand = (c, innen = 0) => { const m = M(c), g = m.zahn ? 'zahn' : 'kette', t = m[g]; return huelle([...mitten(t, t.weg), ...(t.weg2 && !t.zw2 ? mitten(t, t.weg2) : []), ...(t.dazu ? mitten(t, t.dazu) : []), ...(t.um2 ? [[...t.arm, 12]] : []), ...(t.schienen ? unterdeckel(c) : [])], ABSTAND[g] - innen); };
  /** Auch Schienen und innen liegende Spanner müssen unter den Deckel */
  const unterdeckel = (c) => [...(M(c).kette.aussen ? [] : kolben(c).map(([x, y]) => [x, y, 6])), ...[['weg', 'schienen'], ['weg2', 'schienen2']].flatMap(([w, s]) => (M(c).kette[s] || []).flatMap((q) => { const b = band(lauf(c, 'kette', w), 4), a = b.ab[q[0]], e = b.an[(q[0] + 1) % b.an.length], n = Math.hypot(e[0] - a[0], e[1] - a[1]); return n < 24 ? [] : [.2, .5, .8].map((t) => [a[0] + (e[0] - a[0]) * t + (e[1] - a[1]) / n * (8 + q[2] * .8), a[1] + (e[1] - a[1]) * t - (e[0] - a[0]) / n * (8 + q[2] * .8), 0]); }))];
  const deckelschrauben = (c) => { const p = deckelrand(c, 8), n = M(c).bau === 'boxer' ? 9 : M(c).zahn ? 6 : 8; return verteilt(p, n, .35); };
  function deckel(c, j) {
    const m = M(c), [kx, ky] = vom(c).kw, blech = !m.zahn, pt = deckelrand(c), farbe = m.deckel || ALU;
    return P(zug(pt), farbe) + L(zug(deckelrand(c, 14)), blech ? '#5d686c' : '#fff', 1.300, blech ? .5 : .16) + L(zug(deckelrand(c, 22)), blech ? '#fff' : '#000', 1.300, blech ? .4 : .25) + (m.hinten || m.bau === 'boxer' ? '' : disc(kx, ky, 17, '#1b1f21') + disc(kx, ky, 11, STAHL) + disc(kx, ky, 4, '#3c4549', 1)) + (Motorbau.B(c).abstell ? vorsatz(c, j) : '') + (m.bau === 'boxer' && m.zahn ? [118, 242].map((x) => L(`M${x} 158V${x < 180 ? 278 : 274}`, O, 1.600, .7)).join('') + disc(kx, ky, 17, '#1b1f21') + disc(kx, ky, 11, STAHL) + disc(kx, ky, 4, '#3c4549', 1) : '');
  }
  /** Vor dem Rad der Einspritzpumpe sitzt die Unterdruckpumpe am Deckel. Ist sie ab, schaut man durch das Loch auf den Spritzversteller. */
  const vorsatz = (c, j) => { const [x, y] = M(c).kette.zw; return raus(j, 'motor.vpumpe') ? disc(x, y, 26, '#1b1f21') + disc(x, y, 17, STAHL) + sechs(x, y, 9) : disc(x, y, 31, ALU) + rays(x, y, 3, () => `<circle cy="-25" r="3.600" fill="#c6ced1" stroke="${O}"/>`) + disc(x, y, 18, '#8b969b') + ring(x, y, 11, 1.600, '#59646a') + box(x - 5, y - 45, 10, 16, 2, STAHL); };

  // ---------- Szenen ----------
  const umwo = (l) => [l.reduce((a, q) => a + q[0], 0) / l.length, l.reduce((a, q) => a + q[1], 0) / l.length];
  /** Halteohren zeigen vom Riemen weg. Dort sitzen auch die Schrauben. */
  function ohren(c, k) {
    const t = M(c).riemen, [mx, my] = umwo(mitten(t, t.weg)), [x, y, r] = t[k], a = Math.atan2(y - my, x - mx) * 57.3, w = { lima: [-62, 62], klima: [-80, 0, 80], servo: [-58, 58], wapu: [-90, 30, 150] }[k], R = { lima: r + 28, klima: r + 14, servo: r + 12, wapu: r + 11 }[k];
    return { w: w.map((q) => a + q), p: w.map((q) => punkt(x, y, a + q, R)) };
  }
  const koerper = (k) => (c) => KOERPER[k](M(c).riemen[k], ohren(c, k).w);
  const S = window.SCENES, wer = (n) => (c) => M(c).riemen[n];
  const eins = (c, j, k, bild) => (raus(j, k) ? '' : bild);

  /** Bild hinter dem Riementrieb: der Motor samt Steuerdeckel, so verschoben, dass die Kurbelwellen übereinander liegen */
  function dahinter(c, j) {
    const m = M(c), r = m.riemen, t = vom(c), g = m.zahn ? 'zahn' : 'kette', dx = r.kw[0] - t.kw[0], dy = r.kw[1] - t.kw[1] ;
    const mitte = m.hinten ? P(zug(huelle([[t.kw[0], t.kw[1], 30], [t.kw[0], t.kw[1] - 150, 62]], 16)), ALU) : raus(j, `${g}.deckel`) ? zug2(c, j, g) : deckel(c, j);
    return grund('#4d5654') + `<g transform="translate(${z(dx)} ${z(dy)})">${stirn(c, 1)}${mitte}</g>` + (r.buegel ? L(r.buegel, O, 19) + L(r.buegel, '#8b969b', 15.500) + L(r.buegel, '#2b3236', 4.500) : '') + disc(r.kw[0], r.kw[1], 13, STAHL) + disc(r.kw[0], r.kw[1], 5, '#3c4549', 1);
  }
  /** Der offene Steuertrieb, so weit er noch eingebaut ist */
  const zug2 = (c, j, g) => `<path d="${zug(deckelrand(c, 4))}" fill="#3a4246" stroke="${O}" stroke-width="1.200"/>` + raeder(c) + teile(g, c, j).filter((p) => p.id !== 'deckel').map((p) => eins(c, j, `${g}.${p.id}`, p.d(c, j))).join('');

  /** Aufdruck auf dem Riemen: Rippen oder Breite und Länge in mm, einmal passend, einmal eine Nummer zu lang. Die Länge folgt aus der Zeichnung, echte Bestellnummern sind das nicht. */
  const aufdruck = (weg) => (c) => { const { stil, weg2, hand } = M(c).riemen, l = Math.round(band(lauf(c, 'riemen', weg), HALB[stil]).l * .29) * 5; return [l, l + 25].map((q) => (stil === 'keil' ? `10 × ${q} mm` : `${weg === 'weg2' || (weg2 && hand) ? 4 : 6}PK${q}`)); };
  const kurbelnase = (c) => { const [x, y] = M(c).riemen.kw, n = M(c).riemen.dreh; return n > 1 ? circle(x, y, 17, n, .5 / n).map((q) => q.map(z)) : [[x, y]]; };
  const tief = (c) => !!(M(c).riemen || {}).tief;
  S.riemen = {
    name: 'Riementrieb', wenn: (c) => !!M(c).riemen,
    bg: dahinter,
    ordnung: (l, c) => (tief(c) ? [...l.filter((p) => p.id !== 'riemen'), l.find((p) => p.id === 'riemen')] : l),
    teile: [
      { id: 'servo', name: 'Pumpe der Lenkhilfe', wenn: hat('riemen', 'servo'), d: (c) => koerper('servo')(c) + SCHEIBE.servo(...wer('servo')(c)), need: vomRiemen('servo'), bolts: (c) => ohren(c, 'servo').p, nm: 25, min: 40, preis: 145, fit: 'code', hinweis: 'Sie pumpt Hydrauliköl ins Lenkgetriebe. Die Leitungen bleiben beim Ausbau so lange wie möglich dran.' },
      { id: 'klima', name: 'Klimakompressor', wenn: hat('riemen', 'klima'), d: (c) => koerper('klima')(c) + SCHEIBE.klima(...wer('klima')(c)), need: vomRiemen('klima'), bolts: (c) => ohren(c, 'klima').p, nm: 25, min: 45, preis: 260, fit: 'code', nass: 'klima' },
      { id: 'wapu', name: 'Wasserpumpe', wenn: hat('riemen', 'wapu'), d: (c) => koerper('wapu')(c) + SCHEIBE[Motorbau.B(c).guss ? 'wapu' : 'wapuk'](...wer('wapu')(c)), need: (c) => (M(c).riemen.reib ? ['riemen.umlenk'] : vomRiemen('wapu')(c)), bolts: (c) => ohren(c, 'wapu').p, nm: 10, min: 30, preis: 62, fit: 'code', art: 'Drehrichtung', sorte: (c) => c.id === 'wrangler' && ['für Keilrippenriemen, mit „R“ eingegossen', 'für Keilriemen, ohne „R“'], nass: 'kuehl', hinweis: 'Unter dem Lager sitzt ein kleines Loch. Tropft es dort heraus, ist die Dichtung innen hin.' },
      { id: 'lima', name: 'Lichtmaschine', d: (c) => koerper('lima')(c) + SCHEIBE.lima(...wer('lima')(c)), need: ['riemen.riemen'], bolts: (c) => ohren(c, 'lima').p, nm: 23, min: 35, preis: 185, fit: 'code', tun: { id: 'fluchten', label: 'Scheibe ausrichten', min: 20, danach: 'Steht jetzt in einer Linie mit den anderen Scheiben.' } },
      { id: 'freilauf', name: 'Generator-Freilauf', wenn: hat('riemen', 'frei'), d: (c) => SCHEIBE.freilauf(...wer('lima')(c)), need: ['riemen.riemen'], bolts: (c) => [wer('lima')(c).slice(0, 2)], nm: 80, min: 20, preis: 34, fit: 'code', hinweis: 'Er nimmt die Lichtmaschine nur in einer Richtung mit. Wird der Motor kurz langsamer, läuft sie frei weiter und reißt nicht am Riemen.' },
      { id: 'umlenk', name: 'Umlenkrolle', nenn: (c) => (M(c).riemen.reib ? 'Reibrad der Wasserpumpe' : M(c).riemen.hand === 'rolle' || zweit(c, 'um') ? 'Spannrolle mit Stellschraube' : 'Umlenkrolle'), wenn: hat('riemen', 'um', 'reib'), d: (c) => { const { um, reib } = M(c).riemen; return reib ? ohr(reib[0], reib[1], 60, 34, 6) + SCHEIBE.reib(...reib) : SCHEIBE.rolle(...um); }, need: vomRiemen('um'), bolts: (c) => [(M(c).riemen.um || M(c).riemen.reib).slice(0, 2)], nm: 40, min: 12, preis: 29, fit: 'code', lager: 1 },
      { id: 'spanner', name: 'Riemenspanner', wenn: hat('riemen', 'arm'), d: (c) => { const { sp, arm } = M(c).riemen; return spannarm(sp, arm) + SCHEIBE.rolle(...sp); }, need: ['riemen.riemen'], bolts: (c) => [M(c).riemen.arm], nm: 40, min: 15, preis: 46, fit: 'code' },
      { id: 'spanner2', name: 'Riemenspanner der Klimaanlage', wenn: hat('riemen', 'arm2'), d: (c) => { const { sp2, arm2 } = M(c).riemen; return spannarm(sp2, arm2) + SCHEIBE.rolle(...sp2); }, need: ['riemen.riemen2'], bolts: (c) => [M(c).riemen.arm2], nm: 40, min: 12, preis: 44, fit: 'code' },
      { id: 'daempfer', name: 'Riemenscheibe der Kurbelwelle', d: (c) => daempfer(...M(c).riemen.kw, M(c).riemen.dreh), need: (c) => [tief(c) ? 'riemen.riemen2' : 'riemen.riemen'], bolts: kurbelnase, nm: (c) => M(c).riemen.nm, winkel: (c) => M(c).riemen.winkel, kreuz: 1, min: 14, preis: 78, fit: 'code', hinweis: 'Zwischen Nabe und Außenring steckt Gummi. Er schluckt das Ruckeln der Kurbelwelle.' },
      { id: 'riemen', name: 'Keilrippenriemen', nenn: (c) => (M(c).riemen.stil === 'keil' ? 'Keilriemen' : M(c).riemen.weg2 ? 'Keilrippenriemen Lichtmaschine' : 'Keilrippenriemen'), d: (c) => trieb(lauf(c, 'riemen'), M(c).riemen.stil), need: (c) => (M(c).riemen.weg2 && !tief(c) ? ['riemen.riemen2'] : []), min: 12, preis: 19, fit: 'mm', mass: aufdruck('weg'), lager: 1, stellt: (c) => (M(c).riemen.hand ? ['c:riemen.riemen'] : []), tun: { id: 'spannen', label: 'Riemen nachspannen', min: 10, wenn: (c) => !!M(c).riemen.hand, danach: 'Stramm. In der Mitte gibt er unter dem Daumen einen Finger breit nach.' } },
      { id: 'riemen2', name: 'Keilrippenriemen Lenkhilfe', nenn: (c) => (dehnt(c) ? 'Dehnriemen der Wasserpumpe' : `Keilrippenriemen ${[['servo', 'Lenkhilfe'], ['klima', 'Klima']].filter(([k]) => zweit(c, k)).map((q) => q[1]).join(' und ')}`), wenn: hat('riemen', 'weg2'), d: (c) => trieb(lauf(c, 'riemen', 'weg2').map(([x, y, r, s], i) => [x, y, i ? r : r * .8, s]), 'rippe'), need: (c) => (tief(c) ? ['riemen.riemen'] : []), min: 10, preis: 14, fit: 'mm', mass: aufdruck('weg2'), lager: 1, hinweis: (c) => (dehnt(c) ? 'Er hat keinen Spanner und keine Rolle. Seine Fäden geben ein wenig nach wie Gummi, und das hält ihn stramm. Nach Vorschrift kommt beim Einbauen immer ein neuer drauf.' : 'Ein eigener Riemen. Der andere läuft auch ohne ihn weiter.'), stellt: (c) => (M(c).riemen.hand ? ['c:riemen.riemen2'] : []), tun: { id: 'spannen', label: 'Riemen nachspannen', min: 10, wenn: (c) => !!M(c).riemen.hand, danach: 'Stramm. In der Mitte gibt er unter dem Daumen einen Finger breit nach.' } },
    ],
  };

  /** Räder ohne eigenes Teil: Kurbelwelle und, wo es keine Versteller sind, die Kettenräder der Nockenwellen */
  function raeder(c) {
    const m = M(c), t = vom(c), rad = (k) => (t[k] ? zahnrad(...t[k]) : '');
    if (m.zahn) return (m.zahn.fuehr ? '' : rad('kw')) + (t.zw2 ? box(248, 60, 90, 246, 8, '#3a4246') + rad('zw') + rad('zw2') : m.zahn.weg2 ? rad('zw') : '');
    return ['nw', 'nw2', 'nl', 'nl2', 'nr', 'nr2', 'zw', 'agl', 'agr'].map((k) => (t[k] && t[k][4] !== 'v' ? rad(k) : '')).join('') + rad('kw');
  }
  /** Der Krümmer hängt links, bei manchen Motoren rechts (um in motorblock.js) */
  const seite = (c, rechts) => (M(c).bau === 'boxer' ? (rechts ? 'links' : 'rechts') : !rechts === !!Motorbau.B(c).um ? 'Einlass' : 'Auslass'); // beim Boxer die Bank: Von vorn gesehen liegt die rechte links im Bild
  const nockenname = (rechts) => (c) => { const t = vom(c), w = t[rechts ? 'nw' : 'nw2']; return `${w && w[4] === 'v' ? 'Nockenwellenversteller' : 'Nockenwellenrad'}${t.nw2 ? ` ${seite(c, rechts)}` : ''}`; };
  /** Ölpumpe vorn auf der Kurbelwelle, davor sitzt das Rad für den Zahnriemen */
  const oelpumpe = (c) => { const [x, y] = M(c).zahn.kw; return disc(x, y, 42, ALU) + ring(x, y, 37, 1.200, 'rgba(0,0,0,.25)') + ohr(x, y, -90, 47, 9) + pumpenloch(c).map(([a, b]) => disc(a, b, 4.500, '#59646a', 1)).join('') + zahnrad(...M(c).zahn.kw); };
  const pumpenloch = (c) => { const [x, y] = M(c).zahn.kw; return [38, 142, 218, 322].map((a) => punkt(x, y, a, 35)); };
  /** Das Blech unter dem Kurbelwellenrad liegt knapp neben dem Riemen */
  const fuehrung = (c) => { const [x, y, r] = M(c).zahn.kw, w = (a, q) => punkt(x, y, a, r + q).join(' '); return P(`M${w(22, 13)}A${r + 13} ${r + 13} 0 0 1 ${w(158, 13)}L${w(158, 27)}A${r + 27} ${r + 27} 0 0 0 ${w(22, 27)}Z`, '#c6ced1', 1.500) + L(`M${w(30, 17)}A${r + 17} ${r + 17} 0 0 1 ${w(150, 17)}`, '#fff', 1.500, .5); };
  S.zahn = {
    name: 'Zahnriemen & Steuerzeiten', wenn: (c) => !!M(c).zahn,
    bg: (c) => { const m = M(c); return grund('#4d5654') + stirn(c) + (m.oelbad ? `<path d="${zug(deckelrand(c, 4))}" fill="#7d5a24" stroke="${O}" stroke-width="1.200"/>` : `<path d="${zug(deckelrand(c, 4))}" fill="#000" opacity=".16"/>`) + raeder(c); },
    teile: [
      { id: 'nwring', name: 'Simmerring der Nockenwelle', nenn: (c) => (M(c).zahn.nw2 ? 'Simmerringe der Nockenwellen' : 'Simmerring der Nockenwelle'), d: (c) => ['nw', 'nw2'].map((k) => M(c).zahn[k]).filter(Boolean).map(([x, y]) => disc(x, y, 21, '#1b1f21') + disc(x, y, 13, STAHL) + disc(x, y, 5, '#3c4549', 1)).join(''), need: (c) => ['zahn.nockenrad', ...(M(c).zahn.nw2 ? ['zahn.nockenrad2'] : [])], min: 25, preis: 9, fit: 'mm', lager: 1, toolrein: 'eintreiber' },
      { id: 'wapu', name: 'Wasserpumpe', wenn: hat('zahn', 'wapu'), d: (c) => { const [x, y, r, n] = M(c).zahn.wapu; return [30, 150, 270].map((a) => ohr(x, y, a, r + 9, 6)).join('') + disc(x, y, r + 5, ALU) + (n ? zahnrad(x, y, r, n, 'l') : disc(x, y, r, '#8f9a9e') + ring(x, y, r * .8, 1.200, 'rgba(0,0,0,.3)') + loecher(x, y, 4, r * .52, 2.600, '#59646a') + disc(x, y, r * .26, '#dfe5e7', 1.200)); }, need: ['zahn.zriemen'], bolts: (c) => { const [x, y, r] = M(c).zahn.wapu; return [30, 150, 270].map((a) => punkt(x, y, a, r + 9)); }, nm: 12, min: 25, preis: 58, fit: 'code', nass: 'kuehl' },
      { id: 'zumlenk', name: 'Umlenkrolle Zahnriemen', nenn: (c) => (M(c).zahn.um2 ? 'Umlenkrollen Zahnriemen (glatt und gezahnt)' : 'Umlenkrolle Zahnriemen'), wenn: hat('zahn', 'um'), d: (c) => { const { um, um2 } = M(c).zahn; return SCHEIBE.rolle(...um) + (um2 ? zahnrad(...um2, 'a') : ''); }, need: ['zahn.zriemen'], bolts: (c) => [M(c).zahn.um, M(c).zahn.um2].filter(Boolean).map((q) => q.slice(0, 2)), nm: (c) => (M(c).bau === 'boxer' ? 39 : 24), min: 8, preis: 24, fit: 'code' },
      { id: 'oelpumpe', name: 'Ölpumpe', wenn: hat('zahn', 'fuehr'), d: oelpumpe, need: ['zahn.zriemen', 'oel.simmer'], bolts: pumpenloch, nm: 6, kreuz: 1, min: 25, preis: 96, fit: 'code', hinweis: 'Sie sitzt direkt auf der Kurbelwelle, und im selben Gehäuse steckt der vordere Simmerring. Ihre Rückwand halten sechs kleine Schrauben.', tun: { id: 'sichern', label: 'Rückwand festschrauben und sichern', min: 20, kosten: 6, lose: 1, danach: 'Alle sechs Schrauben der Rückwand sitzen fest und können sich nicht mehr lösen. Der O-Ring ist neu.' } },
      { id: 'zspanner', name: 'Spannrolle', nenn: (c) => (M(c).bau === 'boxer' ? 'Spannrolle mit Öldruckspanner' : 'Spannrolle'), d: (c) => { const { sp, arm, feder } = M(c).zahn, [x, y, r] = sp; return (feder ? `<path d="M${feder[0]} ${feder[1]}L${feder[2]} ${feder[3]}" stroke="${O}" stroke-width="13"/><path d="M${feder[0]} ${feder[1]}L${feder[2]} ${feder[3]}" stroke="#c6ced1" stroke-width="10" stroke-dasharray="2.500 2"/>` + ohr(x, y, 118, 32, 7) : '') + (arm ? spannarm(sp, arm) : '') + SCHEIBE.rolle(x, y, r) + (feder ? '' : sechs(x - r * .12, y - r * .1, r * .17) + `<path d="M${x} ${y - r * .56}l-3.500 -7h7z" fill="#f2b632" stroke="${O}" stroke-width=".8"/>`); }, need: ['zahn.zriemen'], bolts: (c) => [(M(c).bau === 'boxer' ? M(c).zahn.arm : M(c).zahn.sp).slice(0, 2)], nm: (c) => M(c).zahn.nm || (M(c).bau === 'boxer' ? 39 : 25), min: 12, preis: 39, fit: 'code', stellt: ['c:zahn.zspanner'], tun: { id: 'spannen', label: 'Riemenspannung einstellen', min: 15, immer: 1, offen: ['zahn.deckel'], danach: 'Der Riemen hat jetzt die Spannung, die dieser Motor will.' } },
      { id: 'zwrad', name: 'Zwischenwellenrad', nenn: (c) => (Motorbau.B(c).zuend === 'verteiler' ? 'Zwischenwellenrad' : 'Rad der Hochdruckpumpe'), wenn: (c) => !!M(c).zahn && !!M(c).zahn.zw && !M(c).zahn.weg2, d: (c) => zahnrad(...M(c).zahn.zw), need: ['zahn.zriemen'], bolts: (c) => [M(c).zahn.zw.slice(0, 2)], nm: 80, min: 15, preis: 64, fit: 'code' },
      { id: 'nockenrad2', name: 'Nockenwellenrad', nenn: nockenname(0), wenn: hat('zahn', 'nw2'), d: (c) => zahnrad(...M(c).zahn.nw2), need: ['zahn.zriemen'], bolts: (c) => [M(c).zahn.nw2.slice(0, 2)], nm: (c) => (M(c).bau === 'boxer' ? 78 : 65), min: 20, preis: 88, fit: 'code', tool: 'arret' },
      { id: 'nockenrad', name: 'Nockenwellenrad', nenn: nockenname(1), d: (c) => zahnrad(...M(c).zahn.nw), need: ['zahn.zriemen'], bolts: (c) => [M(c).zahn.nw.slice(0, 2)], nm: (c) => M(c).zahn.nwnm || (M(c).bau === 'boxer' ? 78 : M(c).zahn.nw2 ? 65 : 100), min: 20, preis: 88, fit: 'code', tool: 'abzieher', toolrein: '' },
      { id: 'zriemen2', name: 'Zahnriemen der Ölpumpe', nenn: (c) => (c.id === 't4' ? 'Zahnriemen der Einspritzpumpe' : 'Zahnriemen der Ölpumpe'), wenn: hat('zahn', 'weg2'), d: (c) => trieb(lauf(c, 'zahn', 'weg2').map(([x, y, r, s], i) => [x, y, i || M(c).zahn.zw2 ? r : r * .8, s]), 'zahn'), need: (c) => (M(c).zahn.zw2 ? [] : ['zahn.zriemen']), min: 40, preis: 32, fit: 'code', steuern: (c) => !!M(c).zahn.zw2, stellt: ['c:zahn.zriemen2'], tun: { id: 'auflegen', label: 'Förderbeginn neu einstellen', min: 35, tool: 'arret', wenn: (c) => !!M(c).zahn.zw2, danach: 'Pumpe und Nockenwelle stehen wieder richtig zueinander.' } },
      { id: 'zriemen', name: 'Zahnriemen', d: (c) => trieb(lauf(c, 'zahn'), 'zahn'), need: (c) => (M(c).zahn.fuehr ? ['zahn.fuehrung'] : ['zahn.deckel']), min: 45, preis: 49, fit: 'code', tool: 'arret', steuern: 1, stellt: ['c:zahn.zriemen', 'c:zahn.zspanner'], tun: { id: 'auflegen', label: 'Steuerzeiten neu einstellen', min: 40, tool: 'arret', danach: 'Alle Marken stehen, auch nach zwei Umdrehungen von Hand.' } },
      { id: 'fuehrung', name: 'Riemenführung am Kurbelwellenrad', wenn: hat('zahn', 'fuehr'), d: fuehrung, need: ['zahn.deckel'], bolts: (c) => { const [x, y, r] = M(c).zahn.kw; return [38, 142].map((a) => punkt(x, y, a, r + 20)); }, nm: 10, min: 8, preis: 16, fit: 'code', stellt: ['c:zahn.fuehrung'], hinweis: 'Rollt das Auto mit eingelegtem Gang zurück, dreht es den Motor verkehrt herum. Dann hält dieses Blech den Riemen auf dem Rad.', tun: { id: 'abstand', label: 'Abstand zum Riemen einstellen', min: 8, offen: ['zahn.deckel'], danach: 'Zwischen Führung und Riemen ist jetzt ein Millimeter Luft.' } },
      { id: 'deckel', name: 'Zahnriemendeckel', d: deckel, need: ['riemen.daempfer'], bolts: deckelschrauben, nm: 8, min: 15, preis: 0 },
    ],
  };

  /** Gleitschiene entlang eines freien Kettenstücks: i = Trum, s = 1 außen, bauch = wie weit sie gewölbt ist, von = wo sie anfängt */
  function schiene(b, [i, s, bauch, von = .06]) {
    const a = b.ab[i], e = b.an[(i + 1) % b.an.length], dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy), n = [dy / l * s, -dx / l * s], p = (t, o) => `${z(a[0] + dx * t + n[0] * o)} ${z(a[1] + dy * t + n[1] * o)}`;
    if (l < 24) return ''; const q = 4.5, r = q + 9;
    return P(`M${p(von, q)}L${p(.94, q)}L${p(.95, r - 2)}Q${p(.5, r + bauch * 1.6)} ${p(von - .01, r - 2)}Z`, '#c9a068') + L(`M${p(von + .04, q + 3)}L${p(.9, q + 3)}`, '#8a6a3e', 1.200, .6);
  }
  const kstil = (c) => M(c).kette.stil || 'kette';
  /** Kettenspanner: [x, y, Winkel, Kolbenlänge]. Er drückt genau auf den Bauch seiner Schiene. */
  const kolben = (c) => { const t = M(c).kette, w = HALB[kstil(c)]; return (t.sp || []).map(([k, i, q, l]) => { const b = band(lauf(c, 'kette', k > 1 ? 'weg2' : 'weg'), w), bauch = (t[k > 1 ? 'schienen2' : 'schienen'].find((s) => s[0] === i) || [0, 0, 0])[2], a = b.ab[i], e = b.an[(i + 1) % b.an.length], dx = e[0] - a[0], dy = e[1] - a[1], n = Math.hypot(dx, dy), h = 11.5 + 2 * q * (1 - q) * (bauch * 1.6 + 2) + l + 24; return [z(a[0] + dx * q + dy / n * h), z(a[1] + dy * q - dx / n * h), z(Math.atan2(dx, -dy) * 57.2958), l]; }); };
  const stahlkolben = ([x, y, a, l]) => `<g transform="translate(${x} ${y}) rotate(${a})">${box(20, -5, l + 4, 10, 2, STAHL) + box(-20, -13, 44, 26, 5, ALU) + disc(-8, 0, 6, '#dfe5e7', 1.200)}</g>`;
  const schienen = (c, l) => l.map((q) => schiene(band(lauf(c, 'kette'), HALB[kstil(c)]), q)).join('');
  const schienenbild = (c) => { const t = M(c).kette, w = HALB[kstil(c)]; return schienen(c, t.schienen || []) + (t.schienen2 || []).map((q) => schiene(band(lauf(c, 'kette', 'weg2'), w), q)).join(''); };
  const versteller = (c) => ['nw2', 'nw', 'nl', 'nr'].map((k) => M(c).kette[k]).filter((q) => q && q[4] === 'v');
  const paar = (c) => !!M(c).kette.weg2 && !M(c).kette.agl; // zwei gleich wichtige Ketten, die man zusammen tauscht
  S.kette = {
    name: 'Steuerkette', wenn: (c) => !!M(c).kette,
    bg: (c) => grund('#4d5654') + stirn(c) + `<path d="${zug(deckelrand(c, 4))}" fill="#000" opacity=".16"/>` + raeder(c),
    teile: [
      { id: 'versteller', name: 'Nockenwellenversteller', nenn: (c) => (versteller(c).length > 1 ? 'Nockenwellenversteller (Paar)' : M(c).kette.nw2 ? 'Nockenwellenversteller Einlass' : 'Nockenwellenversteller'), wenn: (c) => !!M(c).kette && versteller(c).length > 0, d: (c) => versteller(c).map((q) => zahnrad(...q)).join(''), need: ['kette.kette'], bolts: (c) => versteller(c).map((q) => q.slice(0, 2)), nm: 20, winkel: [90], min: 25, preis: 190, fit: 'code', hinweis: 'Er verdreht die Nockenwelle mit Öldruck gegen die Kette, je nach Drehzahl und Last.' },
      { id: 'schienen', name: 'Gleitschienen', wenn: hat('kette', 'schienen'), d: schienenbild, need: ['kette.kette'], bolts: (c) => { const b = band(lauf(c, 'kette'), 4), i = M(c).kette.schienen[0][0], a = b.ab[i], e = b.an[(i + 1) % b.an.length], n = Math.hypot(e[0] - a[0], e[1] - a[1]); return [.15, .85].map((t) => [z(a[0] + (e[0] - a[0]) * t + (e[1] - a[1]) / n * 9), z(a[1] + (e[1] - a[1]) * t - (e[0] - a[0]) / n * 9)]); }, nm: 18, min: 20, preis: 48, fit: 'code', art: 'Ausführung', sorte: (c) => c.id === 'fabia' && ['Neue, längere Schiene', 'Alte, kurze Schiene'] },
      { id: 'kette2', name: 'Kette der Ausgleichswellen', wenn: hat('kette', 'agl'), d: (c) => trieb(lauf(c, 'kette', 'weg2').map(([x, y, r, s], i) => [x, y, i ? r : r * .85, s]), 'kette'), need: ['kette.kette'], min: 40, preis: 64, fit: 'code', hinweis: 'Sie treibt zwei Wellen mit Gewichten. Sie drehen doppelt so schnell wie die Kurbelwelle und löschen das Brummen des Vierzylinders aus.' },
      { id: 'kette', name: 'Steuerkette', nenn: (c) => (M(c).kette.weg3 ? 'Steuerketten (alle drei)' : paar(c) ? 'Steuerketten (beide)' : 'Steuerkette'), d: (c) => (paar(c) ? trieb(lauf(c, 'kette', 'weg2'), kstil(c)) : '') + (M(c).kette.weg3 ? trieb(lauf(c, 'kette', 'weg3'), kstil(c)) : '') + trieb(lauf(c, 'kette'), kstil(c)), need: (c) => [...(M(c).kette.sp ? ['kette.spanner'] : []), 'kette.deckel'], min: 90, preis: 110, fit: 'code', tool: 'arret', steuern: 1, stellt: ['c:kette.kette'], tun: { id: 'auflegen', label: 'Steuerzeiten neu einstellen', min: 60, tool: 'arret', danach: 'Die farbigen Glieder liegen wieder auf ihren Marken.' } },
      { id: 'spanner', name: 'Kettenspanner', nenn: (c) => (kolben(c).length > 1 ? 'Kettenspanner (beide)' : 'Kettenspanner'), wenn: hat('kette', 'sp'), d: (c) => kolben(c).map(stahlkolben).join(''), need: (c) => (M(c).kette.aussen ? [] : ['kette.deckel']), bolts: (c) => kolben(c).map(([x, y, a]) => punkt(x, y, a, -8)), nm: (c) => (c.id === 'w124' ? 80 : 65), min: 15, preis: 42, fit: 'code' },
      { id: 'deckel', name: 'Steuerdeckel', d: deckel, need: (c) => [...(M(c).hinten ? ['kupplung.schwung'] : M(c).riemen ? ['riemen.daempfer'] : []), ...(Motorbau.B(c).vanos ? ['kopf.vanos'] : []), ...(Motorbau.B(c).abstell ? ['motor.vpumpe'] : [])], bolts: deckelschrauben, nm: 10, min: 55, preis: 0, nass: 'oel' },
    ],
  };

  // ---------- Für andere Dateien ----------
  /** Wo die Wasserpumpe sitzt: am Zahnriemen, am Keilrippenriemen oder im Kühlkreis mit eigenem Antrieb */
  const wapu = (c) => (Raeder.ist(c) ? 'raeder.wapu' : hat('zahn', 'wapu')(c) ? 'zahn.wapu' : hat('riemen', 'wapu')(c) ? 'riemen.wapu' : 'kuehl.wapu');
  /** Weg zum Auflegen mit dem Finger. straff = gegen den Uhrzeigersinn: zuerst die gezogene Seite, die Spannrolle zuletzt */
  function auflegen(c, gruppe, weg = 'weg', straff = false) {
    const l = lauf(c, gruppe, weg), K = straff ? [l[0], ...l.slice(1).reverse()].map(([x, y, r, s]) => [x, y, r, -s]) : l;
    return band(K, HALB[gruppe === 'zahn' ? 'zahn' : gruppe === 'kette' ? kstil(c) : M(c).riemen.stil]).d;
  }
  /** Räder, deren Marken beim Auflegen stimmen müssen: [Name, x, y, r, Zähne, Bauart, Winkel der Marke, Kürzel] */
  function marken(c, key) {
    const m = M(c), t = vom(c), q = (n, k) => [n, ...t[k].slice(0, 4), t[k][4] || 'l', t[k][5] === 1 || !t[k][5] ? 0 : t[k][5], k];
    if (key === 'zahn.zriemen2') return [q('Nockenwelle, Rückseite', 'zw'), q('Einspritzpumpe', 'zw2')];
    const l = m.bau === 'boxer' && m.zahn ? [q('Nockenwelle rechts', 'nw2'), q('Nockenwelle links', 'nw')] : t.nl ? [q('Nockenwelle links', 'nl'), q('Nockenwelle rechts', 'nr')] : t.nw2 && !t.dazu ? [q(`Nockenwelle ${seite(c, 0)}`, 'nw2'), q(`Nockenwelle ${seite(c, 1)}`, 'nw')] : [q('Nockenwelle', 'nw')];
    // Sitzt der Verteiler vorn auf der Nockenwelle (E30), treibt die Zwischenwelle nur die Ölpumpe, und ihre Stellung ist gleichgültig
    if (m.zahn && t.zw && !t.weg2 && !Motorbau.B(c).vorn) l.push(q(Motorbau.B(c).zuend === 'verteiler' ? 'Zwischenwelle mit Verteiler' : 'Hochdruckpumpe', 'zw')); if (Motorbau.B(c).reihe) l.push(q('Einspritzpumpe', 'zw')); return [...l, q('Kurbelwelle', 'kw')];
  }
  const versatz = (c) => { const r = M(c).riemen.kw, t = vom(c).kw; return `translate(${z(r[0] - t[0])} ${z(r[1] - t[1])})`; };
  /** Woran man den Riemen lockert: der Bolzen vom Spanner, sonst die Spannrolle, die Lichtmaschine oder was an der Scheibe an sitzt */
  const hebel = (c, an) => { const r = M(c).riemen; return an ? r.arm2 || (zweit(c, 'um') ? r.um : r.servo) : r.arm || (r.hand === 'rolle' ? r.um : r.lima); };

  window.Triebe = { MOTOR, SCHEIBE, zweit, dehnt, band, huelle, zug, lauf, trieb, zahnrad, deckelrand, HALB, hat, vom, wapu, auflegen, marken, versatz, hebel, kstil, schienen };
})();
