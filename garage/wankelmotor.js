/* Der Wankelmotor vom RX-8, zerlegt bis zur letzten Dichtleiste.
   Baugruppen: wstirn (Stirnseite mit Dosieröl, noch im Auto), wankel (Motor auf dem Ständer, Schicht für Schicht), laeufer (die Läufer auf der Werkbank).
   Dazu das Bild vom Motor von vorn für Riementrieb und Kran (Wankel.gesicht). Geometrie und kleine Bausteine stehen in wankel.js.
   Was ein Fehler im Bild anrichtet, steht am Fehler im Feld wk.bild. Betrifft es nur einen Läufer, gilt es für die Stelle n vom Fehler: 1 vorn, 2 hinten. */
(() => {
  const { box, disc, ring, P, L, hose, gear, circle, grund } = Zeichne, W = Wankel, { umriss, bahn, ort, laeufer, imGehaeuse, festrad, stellung, flanken, dreimal, schraube, KANAL, SPANN } = W, { anders, ohne, szene } = W, S = SCENES, T = Motorbau.T, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', KUPFER = 'url(#mKup)', LOCH = '#15181a', NACHT = '#262c2f', HEISS = '#8d7a68', GUMMI = '#1b1f21', MESSING = '#d9b23c', CHROM = '#eef2f3', KOHLE = '#2b221b';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k), neu = (j, k) => !!j && j.done.includes(k), grad = Math.PI / 180;

  // ---------- Was kaputt ist ----------
  /** wk vom Fehler, auch als Funktion von der betroffenen Stelle */
  const angabe = (v) => { const w = FEHLER[v.fehler].wk; return (typeof w === 'function' ? w(v) : w) || {}; }, krank = (j) => (j ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler].wk && !Spiel.geloest(v)) : []);
  /** Schaden am Läufer n (1 vorn, 2 hinten) fürs Zeichnen. Ein neues Teil hat keinen mehr. */
  function schaden(j, n) {
    const w = Object.assign({}, ...krank(j).map((v) => { const b = angabe(v).bild || {}; return b.alle || +v.n === n ? b : {}; }));
    const HEILT = { leiste: ['laeufer.leisten'], ecke: ['laeufer.ecken'], seite: ['laeufer.seiten', 'c:laeufer.seiten'], ring: ['laeufer.oelringe'], lager: ['laeufer.lager'], bahn: [`wankel.lauf${n}`], fuge: ['wankel.ringe'], mulde: [`wankel.laeufer${n}`] };
    for (const [k, l] of Object.entries(HEILT)) if (neu(j, 'heben.motor') || l.some((x) => neu(j, x))) delete w[k];
    return w;
  }

  // ---------- Der Motor von vorn ----------
  /* Alles in Millimetern um die Wellenmitte: x nach rechts zur Kerzenseite, y nach unten */
  const VORN = [180, 232, 1.04], wo = ([a, b]) => [z(VORN[0] + a * VORN[2]), z(VORN[1] + b * VORN[2])], um = (svg, [cx, cy, s] = VORN) => `<g transform="translate(${cx} ${cy}) scale(${s})">${svg}</g>`;
  const WAPU = [-4, -108], PUMPE = [-50, 82], DECKEL = [[-80, 116], [-80, 58], [-60, 8], [-42, -38], [0, -51], [40, -38], [64, 80], [64, 116]];
  /** Vorderes Seitenteil ohne Stirndeckel. Links die Kanäle: oben kommt die Luft, unten geht das Abgas hinaus. Rechts die beiden Kerzen vom vorderen Läufer. */
  function vorderteil(mitWapu) {
    const kerze = (y) => box(98, y - 5, 16, 10, 2, STAHL) + box(112, y - 8, 20, 16, 5, NACHT) + L(`M130 ${y}Q146 ${y} 146 ${y - 26}`, O, 6) + L(`M130 ${y}Q146 ${y} 146 ${y - 26}`, '#4a5458', 3.6);
    return hose('M-84 -46Q-116 -56 -118 -84V-122', 26, '#aab4b8') + hose('M-84 34Q-122 36 -124 70V116', 24, HEISS) + kerze(-24) + kerze(24) + P('M-84 104H84V126L72 150H-72L-84 126Z', '#2f373b') + L('M-74 122H74', '#fff', 1.6, .2)
      + [-1, 1].map((s) => box(s < 0 ? -118 : 88, 36, 30, 30, 4, GUSS)).join('') + P(umriss(0, 0, 1, 14), GUSS) + `<path d="${umriss(0, 0, 1, 9)}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".18"/>`
      + [[-62, -62], [62, -62], [-74, 60], [76, 56]].map(([x, y]) => disc(x, y, 8, '#59646a', 1.1) + ring(x, y, 4.6, 1.1, 'rgba(0,0,0,.35)')).join('') + P('M-38 -84Q-44 -138 -4 -140T30 -84Z', ALU, 1.3) + (mitWapu ? '' : disc(...WAPU, 21, LOCH, 1) + disc(WAPU[0], WAPU[1], 5, STAHL, 1));
  }
  /** Mitten im Seitenteil: das feste Zahnrad mit seinem Flansch, darin dreht sich die Exzenterwelle */
  const wellennase = () => disc(0, 0, 34, '#6d777c') + circle(0, 0, 28, 6, .08).map(([x, y]) => disc(z(x), z(y), 3, '#59646a', .9)).join('') + disc(0, 0, 21, STAHL) + box(-3, -21, 6, 6, 0, O);
  const deckelform = 'M-90 128V54Q-90 42 -78 34Q-68 26 -69 8Q-68 -58 0 -60Q38 -58 54 -34L98 -28Q106 -26 106 -18V48Q106 58 96 60L74 66V128Z';
  const deckelbild = () => P(deckelform, ALU) + L('M-70 118V56Q-54 38 -56 6Q-54 -46 0 -48Q32 -46 46 -26', '#fff', 1.6, .3) + [[-50, 62], [-18, 52], [14, 52], [44, 42]].map(([x, y]) => L(`M${x} ${y}V112`, '#7c878b', 4)).join('') + DECKEL.map(([x, y]) => schraube(x, y, 4)).join('') + disc(0, 0, 29, GUMMI) + ring(0, 0, 25, 1.6, '#59646a') + disc(0, 0, 21, STAHL) + box(-3, -21, 6, 6, 0, O);
  /** Geberscheibe: Zähne im gleichen Abstand, eine Lücke, und eine Marke, die beim Zerlegen auf neun Uhr stehen muss */
  function geberbild() {
    const n = 36, zaehne = Array.from({ length: n }, (_, i) => i).filter((i) => i !== 6 && i !== 7).map((i) => { const a = i * 360 / n, p = (g, r) => `${z(r * Math.sin(g * grad))} ${z(-r * Math.cos(g * grad))}`; return `M${p(a - 2.6, 42)}L${p(a - 2, 48)}L${p(a + 2, 48)}L${p(a + 2.6, 42)}Z`; }).join('');
    return P(zaehne, STAHL, 1.1) + disc(0, 0, 43, STAHL) + ring(0, 0, 34, 1.2, '#8b969b') + [45, 135, 225, 315].map((g) => disc(z(27 * Math.sin(g * grad)), z(27 * Math.cos(g * grad)), 5, '#59646a', 1)).join('') + L('M-41 0h9', '#c23a2d', 3) + disc(0, 0, 16, '#8b969b') + disc(0, 0, 9, LOCH, 1);
  }
  const scheibenbild = () => disc(0, 0, 44, '#454e52') + [40, 36, 32].map((r) => ring(0, 0, r, 1.6, '#15191b')).join('') + disc(0, 0, 28, STAHL) + [0, 90, 180, 270].map((g) => disc(z(18 * Math.sin(g * grad)), z(18 * Math.cos(g * grad)), 4, '#59646a', 1)).join('') + disc(0, 0, 11, '#c6ced1') + '<path d="M-5 -8.7h10l5 8.7l-5 8.700h-10l-5 -8.700Z" fill="#8b969b" stroke="#23282b" stroke-width="1"/>';
  const wapubild = () => disc(...WAPU, 34, ALU) + disc(...WAPU, 29, '#454e52') + ring(...WAPU, 25, 1.4, '#15191b') + disc(...WAPU, 18, STAHL) + circle(...WAPU, 11, 4, .125).map(([x, y]) => schraube(x, y, 3)).join('');
  /** Für Riementrieb und Kran: der ganze Motor von vorn, ohne Riemenscheibe. o.offen = Stirndeckel fehlt */
  const gesicht = (j) => um(vorderteil() + (weg(j, 'wstirn.deckel') ? wellennase() : deckelbild()));
  const kreis = (x, y, r) => `M${z(x - r)} ${z(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

  // ---------- Stirnseite mit Dosieröl ----------
  /* Oben sieht man von oben auf den Motor: zwei Laufbahnen nebeneinander, in jeder stecken zwei Öldüsen. */
  const DUESE = [88, 126, 214, 252], DY = 47, HAFEN = [84, 93, 102, 111], DOSIER = [97, 4];
  const vonOben = () => box(20, 40, 300, 38, 3, '#59646a') + [[20, 44, 0], [64, 86, 1], [150, 40, 0], [190, 86, 1], [276, 44, 0]].map(([x, b, alu]) => box(x, 40, b, 38, 2, alu ? ALU : GUSS) + (alu ? L(`M${x + 6} 70h${b - 12}`, '#7c878b', 2) : '')).join('') + T(42, 64, 'vorn', 12, '#e6ebe8') + T(298, 64, 'hinten', 12, '#e6ebe8') + DUESE.map((x) => disc(x, DY + 8, 6, LOCH, 1)).join('');
  const oelduese = (n) => { const x = DUESE[n - 1], s = n % 2 ? -1 : 1; return `<g transform="rotate(${s * 9} ${x} ${DY + 10})">${box(x - 5, DY - 3, 10, 20, 2, MESSING) + `<path d="M${x - 8} ${DY - 4}h16l3 6l-3 6h-16l-3 -6Z" fill="${STAHL}" stroke="${O}" stroke-width="1.1"/>` + L(`M${x + s * 8} ${DY + 6}q${s * 9} 0 ${s * 9} 10`, O, 5) + L(`M${x + s * 8} ${DY + 6}q${s * 9} 0 ${s * 9} 10`, '#4a5458', 2.8)}</g>`; };
  const leitungen = () => HAFEN.map((a, i) => { const [x, y] = wo([a, -26]), r = 324 + i * 7, t = 13 + i * 7, d = `M${x} ${y}V${z(196 - i * 9)}Q${x} ${z(186 - i * 9)} ${z(x + 12)} ${z(182 - i * 9)}L${r - 8} ${z(168 - i * 9)}Q${r} ${z(164 - i * 9)} ${r} ${z(154 - i * 9)}V${t + 8}Q${r} ${t} ${r - 8} ${t}H${DUESE[3 - i] + 8}Q${DUESE[3 - i]} ${t} ${DUESE[3 - i]} ${t + 8}V${DY - 4}`; return L(d, O, 5.4) + L(d, '#c9d2d5', 3.2) + disc(DUESE[3 - i], DY - 3, 5.5, MESSING, 1.1) + disc(x, y, 4.4, MESSING, 1); }).join('');
  /** Dünner Schlauch, durch den die vier Düsen Außenluft bekommen */
  const luftschlauch = () => { const s = 'M70 64Q70 83 82 83H258Q270 83 270 64M144 64V83M196 64V83M82 83H28Q14 83 14 98V126'; return L(s, O, 6.4) + L(s, '#39434a', 4) + box(6, 122, 16, 14, 3, '#59646a') + fuehl(s, 20); };
  const dosier = () => um(box(78, -24, 44, 46, 5, '#8b969b') + L('M84 -8H116M84 4H116', '#59646a', 2) + HAFEN.map((x) => box(x - 3.5, -30, 7, 8, 1, STAHL)).join('') + disc(100, 12, 5, '#59646a', 1) + box(80, 20, 40, 34, 8, '#1f2528') + L('M86 28H114', '#fff', 1.6, .22) + box(112, 34, 16, 12, 2, '#3f7f86') + [[78, -20], [78, 16], [122, 16]].map(([x, y]) => schraube(x, y, 3.6)).join(''));
  const bypass = () => um(disc(0, 0, 8, MESSING, 1.1) + disc(0, 0, 3.6, '#7d5f1c', .9) + L('M-6 0h3M3 0h3', '#7d5f1c', 1.4));
  /** Kette um Wellenrad und Pumpenrad. Davor sitzt auf der Welle das Ausgleichsgewicht. */
  function kettenbild() {
    const [px, py] = PUMPE, r1 = 23, r2 = 26, l = Math.hypot(px, py), a = Math.atan2(py, px), b = Math.acos((r1 - r2) / l), p = (x, y, r, w) => `${z(x + r * Math.cos(w))} ${z(y + r * Math.sin(w))}`, d = `M${p(0, 0, r1, a + b)}A${r1} ${r1} 0 1 1 ${p(0, 0, r1, a - b)}L${p(px, py, r2, a - b)}A${r2} ${r2} 0 0 1 ${p(px, py, r2, a + b)}Z`;
    return um(gear(0, 0, r1, 20, STAHL, 0) + gear(px, py, r2, 23, STAHL, 0) + `<path d="${d}" fill="none" stroke="${O}" stroke-width="8"/><path d="${d}" fill="none" stroke="#aab4b8" stroke-width="5.4"/><path d="${d}" fill="none" stroke="#3c4549" stroke-width="5.400" stroke-dasharray="2 4.400"/>` + schraube(px, py, 7) + P('M-36 4A36 36 0 1 1 30 20Q16 26 14 14A19 19 0 1 0 -18 6Q-26 12 -36 4Z', '#69747a') + disc(0, 0, 16, STAHL) + box(-3, -16, 6, 5, 0, O));
  }
  const pumpenbild = () => um(box(PUMPE[0] - 33, PUMPE[1] - 28, 66, 58, 10, ALU) + disc(...PUMPE, 23, '#8b969b') + ring(...PUMPE, 17, 1.2, '#59646a') + disc(...PUMPE, 7, STAHL, 1) + [[-26, -20], [26, -20], [-26, 22], [26, 22]].map(([x, y]) => schraube(PUMPE[0] + x, PUMPE[1] + y, 3.8)).join('') + box(PUMPE[0] - 9, PUMPE[1] + 28, 18, 16, 2, STAHL));
  const distanzbild = () => um(disc(0, 0, 31, '#dfe5e7') + `<circle r="27.500" fill="none" stroke="#59646a" stroke-width="5" stroke-dasharray="1.700 3.100"/>` + disc(0, 0, 23.5, '#c9a24a', 1.1) + disc(0, 0, 17, STAHL) + box(-3, -17, 6, 5, 0, O));
  const stirngrund = (c, j) => grund('#4d5654') + um(vorderteil(!weg(j, 'riemen.wapu')) + (weg(j, 'riemen.wapu') ? '' : wapubild()) + wellennase()) + vonOben();
  const FARBE = ['A', 'B', 'C', 'D', 'E'], DISTANZ = [7.985, 8.005, 8.025, 8.045, 8.065], komma = (v, n = 3) => v.toFixed(n).replace('.', ',');

  // ---------- Motor auf dem Ständer ----------
  /* Er steht auf der Stirnseite, das Schwungrad zeigt nach oben. Links sieht man den Stapel von der Seite, rechts von oben auf die Schicht, die gerade obenauf liegt. */
  const G = [226, 234, 1], TURM = { hinten: [84, 46], lauf2: [130, 66], mitte: [196, 46], lauf1: [242, 66], vorn: [308, 46] }, X = 14, B = 72, DREH = { 1: 18, 2: 78 };
  const rand = (d) => umriss(G[0], G[1], G[2], d, -1), punkt = (w, d) => ort(bahn(w, d), ...G, -1), scheibe = (n, f) => box(X, TURM[n][0], B, TURM[n][1], 2, f);
  /** Löcher rundum: längliche fürs Kühlwasser, runde für die Spannschrauben */
  const loecher = (f = '#2f4a55') => KANAL.map((w) => { const p = (g, d) => punkt(g, d).join(' '); return `<path d="M${p(w - 8, 3)}L${p(w, 3)}L${p(w + 8, 3)}L${p(w + 8, 9)}L${p(w, 9)}L${p(w - 8, 9)}Z" fill="${f}" stroke="${O}" stroke-width=".9"/>`; }).join('') + SPANN.map((w) => disc(...punkt(w, 8), 3.2, LOCH, .8)).join('');
  /** Kanäle im Seitenteil: oben die Einlässe, darunter der Auslass. Der Läufer selbst gibt sie frei und schließt sie wieder. */
  const kanaele = (mitte) => { const f = (d) => P(d, '#33393d', 1.3), [a, b] = [ort([-62, 42], ...G, -1), ort([-60, -38], ...G, -1)]; return f(`M${a[0] - 10} ${a[1] - 20}Q${a[0] + 12} ${a[1] - 14} ${a[0] + 9} ${a[1] + 16}Q${a[0] - 4} ${a[1] + 22} ${a[0] - 15} ${a[1] + 10}Z`) + f(`M${b[0] - 14} ${b[1] - 12}H${b[0] + 9}Q${b[0] + 12} ${b[1] + 14} ${b[0] - 10} ${b[1] + 14}Z`) + (mitte ? '' : ''); };
  function platte(mitte) {
    return P(rand(14), GUSS) + loecher() + `<path d="${rand(0)}" fill="#a9b3b7" stroke="#59646a" stroke-width="1"/>` + kanaele(mitte);
  }
  const daempfung = (y) => L(`M${X + 2} ${y}h${B - 4}`, '#59646a', 1.2);
  const seitlich = {
    hinten: () => scheibe('hinten', GUSS) + daempfung(100) + daempfung(116) + box(X + 18, 76, 36, 9, 2, '#69747a'), lauf: (n) => scheibe('lauf' + n, ALU) + wieder(4, (i) => L(`M${X + 5} ${TURM['lauf' + n][0] + 13 + i * 13.5}h${B - 10}`, '#7c878b', 2)) + [-12, 12].map((x) => disc(X + B / 2 + x, TURM['lauf' + n][0] + 33, 6.5, '#7c878b', 1) + disc(X + B / 2 + x, TURM['lauf' + n][0] + 33, 4, LOCH, .8)).join(''),
    mitte: () => scheibe('mitte', GUSS) + daempfung(212) + daempfung(227), laeufer: (n) => { const y = TURM['lauf' + n][0]; return box(X + 6, y + 6, B - 12, 54, 9, '#59646a') + L(`M${X + 24} ${y + 7}v52M${X + 50} ${y + 7}v52`, '#dfe5e7', 2.4) + L(`M${X + 9} ${y + 11}h${B - 18}M${X + 9} ${y + 55}h${B - 18}`, '#c6ced1', 1.4); },
  };
  /** Riefen, Rost und abgeplatzter Chrom in der Laufbahn */
  function bahnschaden(w) {
    const strich = (von, bis, d, f, b) => `<path d="M${Array.from({ length: 9 }, (_, i) => punkt(von + (bis - von) * i / 8, d).join(' ')).join('L')}" fill="none" stroke="${f}" stroke-width="${b}" stroke-linecap="round"/>`;
    return w === 'riefen' ? [[300, 346], [70, 118], [150, 196]].map(([a, b], i) => strich(a, b, 0, i === 1 ? '#3c4549' : '#59646a', 3.6)).join('') + [86, 102, 312, 330].map((g) => strich(g, g + 3, -1, '#1f2528', 5)).join('') : w === 'rost' ? strich(196, 246, 0, '#9a5a2c', 5) + strich(206, 232, -2, '#b06a35', 3) : w === 'blank' ? strich(60, 122, 0, '#8d979b', 3) : '';
  }
  function laufbahn(n, j) {
    return seitlich.lauf(n) + `<path d="${rand(14)}${rand(0)}" fill="${ALU}" fill-rule="evenodd" stroke="${O}" stroke-width="1.6"/>` + loecher() + `<path d="${rand(1)}" fill="none" stroke="${CHROM}" stroke-width="2.4"/>` + [-22, 22].map((y) => { const [x, h] = ort([97, y], ...G, -1); return `<path d="M${x - 7} ${h}h14" stroke="${LOCH}" stroke-width="7"/>`; }).join('') + bahnschaden(schaden(j, n).bahn);
  }
  const laeuferbild = (n, j) => seitlich.laeufer(n) + imGehaeuse(...G, DREH[n], -1, '', { farbe: schaden(j, n).mulde ? '#7b6f62' : undefined });
  /** Exzenterwelle: gerade Zapfen in der Mitte, zwei Exzenter gegenüber */
  const exzenter = (n) => { const [x, y] = ort(stellung(DREH[n]).m, ...G, -1); return disc(x, y, 36, STAHL) + ring(x, y, 31, 1.2, '#8b969b') + disc(x + 14, y + 10, 3, LOCH, .8); }, zapfen = () => disc(G[0], G[1], 21.5, '#dfe5e7') + disc(G[0], G[1], 15, STAHL) + disc(G[0], G[1], 6, LOCH, 1);
  function wellenbild(c, j) {
    const m = X + B / 2, drin = !weg(j, 'wankel.laeufer1');
    return box(m - 9, 62, 18, drin ? 187 : 246, 2, STAHL) + box(m - 21, 146, 34, 34, 3, '#dfe5e7') + (drin ? '' : box(m - 13, 258, 34, 34, 3, '#dfe5e7')) + exzenter(1) + exzenter(2) + zapfen();
  }
  /** Der hintere Exzenter liegt über dem Mittelteil und steckt im hinteren Läufer */
  const obenauf = (c, j) => (weg(j, 'wankel.welle') || weg(j, 'wankel.mitte') || !weg(j, 'wankel.hinten') ? '' : exzenter(2) + zapfen());
  /** Von außen: rauer Guss mit Rippen, in der Mitte der Flansch mit dem Simmerring und das Ende der Welle */
  const hinten = () => seitlich.hinten() + P(rand(14), GUSS) + `<path d="${rand(3)}" fill="none" stroke="#fff" stroke-width="1.3" opacity=".2"/>` + [28, 64, 116, 152, 208, 244, 296, 332].map((w) => { const [a, b] = punkt(w, -4), l = Math.hypot(a - G[0], b - G[1]), k = 52 / l; return L(`M${a} ${b}L${z(G[0] + (a - G[0]) * k)} ${z(G[1] + (b - G[1]) * k)}`, '#59646a', 5); }).join('') + SPANN.map((w) => disc(...punkt(w, 8), 3.2, LOCH, .8)).join('') + box(G[0] + 52, G[1] - 58, 34, 26, 5, '#69747a') + box(G[0] + 48, G[1] + 26, 36, 24, 5, '#69747a') + disc(G[0], G[1], 46, '#69747a') + circle(G[0], G[1], 39, 6, .08).map(([x, y]) => schraube(x, y, 3.4)).join('') + disc(G[0], G[1], 31, GUMMI) + ring(G[0], G[1], 26, 2, '#59646a') + disc(G[0], G[1], 22, STAHL) + disc(G[0], G[1], 6, LOCH, 1);
  const spannbild = () => SPANN.map((w) => schraube(...punkt(w, 8), 5.4)).join('') + [6, 22, 38, 54, 66].map((x) => box(X + x - 4, 77, 8, 8, 1.5, '#c6ced1')).join('');
  /** Gummiringe, die das Kühlwasser vom Brennraum fernhalten, auf der Schicht, die gerade offen liegt */
  function ringbild(c, j) {
    const offen = weg(j, 'wankel.hinten'), kaputt = schaden(j, 1).fuge || schaden(j, 2).fuge;
    return [[130, 'lauf2'], [196, 'mitte'], [242, 'lauf1'], [308, '']].filter(([, k]) => !weg(j, 'wankel.' + k)).map(([y]) => L(`M${X + 3} ${y}h${B - 6}`, kaputt ? '#6b4a2c' : '#1f6f8f', 3)).join('') + (offen ? [2.4, 12].map((d, i) => `<path d="${rand(d)}" fill="none" stroke="${kaputt && !i ? '#6b4a2c' : '#1f6f8f'}" stroke-width="2.6"${kaputt && !i ? ' stroke-dasharray="70 9 120 6"' : ''}/>`).join('') : '');
  }
  function staendergrund(c, j) {
    const frei = weg(j, 'heben.motor');
    return grund(frei ? '#5a6a62' : '#4d5654') + T(180, 24, frei ? 'Der Motor steht auf der Stirnseite.' : 'Der Motor sitzt noch im Auto.', 15) + T(180, 44, 'Links von der Seite, rechts von oben gesehen.', 13) + box(2, 356, 96, 11, 3, '#3d5f7d') + box(42, 366, 16, 40, 2, '#3d5f7d') + scheibe('vorn', GUSS) + daempfung(324) + daempfung(340)
      + platte() + festrad(G[0], G[1], 1) + disc(G[0], G[1], 20, LOCH, 1);
  }

  // ---------- Werkbank: Läufer ----------
  const R0 = [170, 262, 1.28], mm = (v) => z(v * R0[2]), auf = (svg) => `<g transform="translate(${R0[0]} ${R0[1]})">${svg}</g>`, fuehl = (d, b) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="0" stroke-width="${b}" pointer-events="stroke"/>`;
  const drauf = (j) => ['leisten', 'ecken', 'seiten', 'oelringe', 'lager'].filter((k) => weg(j, 'laeufer.' + k)).map((k) => (k === 'oelringe' ? 'ringe' : k)).join(' ');
  const LUPE = [306, 172, 47];
  /** Schnitt durch die Läuferspitze: Die Leiste steht in ihrer Nut, zwei Federn drücken sie von unten an die Laufbahn */
  function lupe(j, n) {
    const [x, y, r] = LUPE, w = schaden(j, n), da = !weg(j, 'laeufer.leisten'), kurz = w.leiste === 'kurz' ? 13 : 0, bruch = w.leiste === 'bruch', o = y - 26 + kurz;
    const feder = (h, b, u) => L(`M${x - b} ${u}q${b / 2} ${-h} ${b} 0t${b} 0`, O, 3.4) + L(`M${x - b} ${u}q${b / 2} ${-h} ${b} 0t${b} 0`, '#dfe5e7', 1.8);
    return `<path d="M${R0[0] + 10} ${R0[1] - mm(100)}L${x - r + 8} ${y - 20}" stroke="#59646a" stroke-width="1.6" stroke-dasharray="5 4"/>` + disc(x, y, r + 5, '#59646a') + `<clipPath id="wllupe"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#wllupe)"><rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="#e9efe9"/>`
      + `<path d="M${x - r - 4} ${y - r - 6}V${y - 33}Q${x} ${y - 23} ${x + r + 4} ${y - 33}V${y - r - 6}Z" fill="${ALU}" stroke="${O}" stroke-width="1.2"/><path d="M${x - r - 4} ${y - 32}Q${x} ${y - 22} ${x + r + 4} ${y - 32}" fill="none" stroke="${CHROM}" stroke-width="3.4"/>`
      + P(`M${x - r - 4} ${y + 34}L${x - 9} ${y - 14}V${y + 30}H${x + 9}V${y - 14}L${x + r + 4} ${y + 34}V${y + r + 6}H${x - r - 4}Z`, '#8b969b') + (w.leiste === 'fest' ? box(x - 9, y - 6, 18, 34, 0, KOHLE) : '')
      + (da ? feder(8, 7, y + 28) + feder(6, 5, y + 20) + (bruch ? P(`M${x - 6} ${y + 14}V${y - 6}L${x - 1} ${y - 12}L${x + 2} ${y - 4}L${x + 6} ${y - 9}V${y + 14}Z`, '#dfe5e7', 1.2) : P(`M${x - 6} ${y + 14}V${o + 4}Q${x} ${o - 3} ${x + 6} ${o + 4}V${y + 14}Z`, '#dfe5e7', 1.2)) : '') + '</g>' + ring(x, y, r + 2, 3, '#c6ced1');
  }
  /** Welcher Läufer groß im Bild liegt: der ausgesuchte, solange er nicht noch im Motor steckt */
  const schau = (j) => { const n = Kurbel.zylinder(j); return !j || weg(j, 'wankel.laeufer' + n) ? n : 3 - n; };
  function bankgrund(c, j) {
    const n0 = schau(j), aus = drauf(j), w = schaden(j, n0), da = (n) => weg(j, 'wankel.laeufer' + n);
    return Getriebe.bank(382) + [1, 2].map((n) => `<g ${da(n) ? `data-a="schau" data-n="${n}" role="button" aria-label="${n === 1 ? 'Vorderer' : 'Hinterer'} Läufer"` : 'opacity=".38"'}><rect x="${n === 1 ? 10 : 183}" y="3" width="167" height="100" rx="8" fill="#f2b632" fill-opacity="${n === n0 ? .55 : 0}"/><g transform="translate(${n === 1 ? 52 : 225} 60)">${laeufer(.42, aus)}</g>${T(n === 1 ? 132 : 306, 50, n === 1 ? 'Läufer 1' : 'Läufer 2', 15, n === n0 ? O : '#5b6862')}${T(n === 1 ? 132 : 306, 68, da(n) ? (n === 1 ? 'vorn' : 'hinten') : 'im Motor', 13, n === n0 ? O : '#5b6862')}</g>`).join('') + L('M12 108H348', '#b9c2b8', 1.5)
      + auf(laeufer(R0[2], 'leisten ecken seiten ringe lager', { farbe: w.mulde ? '#7b6f62' : undefined }) + (w.seite ? dreimal(() => { const d = bogenseite(); return `<g transform="rotate(60)">${L(d, KOHLE, 7)}</g>`; }) : '')) + lupe(j, n0);
  }
  const bogenseite = () => `M${mm(-74)} ${mm(-51.5)}A${mm(188)} ${mm(188)} 0 0 1 ${mm(74)} ${mm(-51.5)}`;
  /** Je Spitze eine Leiste. Sie ist quer geteilt, damit sie sich an beide Seitenteile legt. */
  function leisten(c, j) {
    const w = schaden(j, schau(j)).leiste;
    return auf(dreimal((k) => (w === 'bruch' && k === 1 ? P('M-3.500 -120V-126L-1 -122L1 -128L3.500 -121V-118H-3.500Z', '#dfe5e7', 1.2) : box(-3.5, mm(-105) + (w === 'kurz' ? 4 : 0), 7, w === 'kurz' ? 12 : 16, 1.5, w === 'kurz' ? '#c2ccd0' : '#eef2f3')) + `<rect x="-20" y="${mm(-105) - 14}" width="40" height="32" fill="#fff" fill-opacity="0"/>`));
  }
  const ecken = (c, j) => { const w = schaden(j, schau(j)).ecke; return auf(dreimal(() => disc(0, mm(-90), 7.5, w ? '#b98a4e' : '#dfe5e7', 1.3) + L(`M0 ${mm(-90) - 7}v7`, O, 2.4) + `<circle cy="${mm(-86)}" r="15" fill="#fff" fill-opacity="0"/>`)); };
  const seiten = (c, j) => { const w = schaden(j, schau(j)).seite, d = bogenseite(); return auf(`<g transform="rotate(60)">${dreimal(() => L(d, O, 4.6) + L(d, w ? '#6d5a48' : '#eef2f3', 2.6) + fuehl(d, 20))}</g>`); };
  const oelringe = (c, j) => { const w = schaden(j, schau(j)).ring; return auf([57, 51].map((r) => ring(0, 0, mm(r), 5.4, O) + ring(0, 0, mm(r), w ? 4 : 2.6, w ? '#aeb8bc' : '#eef2f3')).join('') + fuehl(kreis(0, 0, mm(54)), 18)); };
  const lagerbild = (c, j) => { const w = schaden(j, schau(j)).lager; return auf(disc(0, 0, mm(42), w ? '#b8683a' : '#c9d2d5') + (w ? [20, 100, 170, 260].map((g) => L(`M${z(mm(39) * Math.sin(g * grad))} ${z(-mm(39) * Math.cos(g * grad))}A${mm(39)} ${mm(39)} 0 0 1 ${z(mm(39) * Math.sin((g + 40) * grad))} ${z(-mm(39) * Math.cos((g + 40) * grad))}`, '#6b3a1c', 3)).join('') : '') + disc(0, 0, mm(36), '#dbe1d8', 1.4)); };

  // ---------- Baugruppen ----------
  const nurHier = { wenn: W.wankel }, MOTOR = ['heben.motor'], BEIDE = ['wankel.laeufer1', 'wankel.laeufer2']; // jeder Satz ist für beide Läufer
  Object.assign(S, {
    wstirn: {
      name: 'Stirnseite & Dosieröl', wenn: W.wankel, bg: stirngrund,
      ebene: { vor: 'dosier', d: (c, j) => (weg(j, 'riemen.daempfer') ? '' : um(scheibenbild())) },
      teile: [
        { id: 'pumpe', name: 'Ölpumpe', d: pumpenbild, need: ['wstirn.kette'], bolts: [[-26, -20], [26, -20], [-26, 22], [26, 22]].map(([x, y]) => wo([PUMPE[0] + x, PUMPE[1] + y])), nm: 9, min: 35, preis: 185, fit: 'code', hinweis: 'Zwei Paar Rotoren auf einer Welle. Sie sitzt vorn am Seitenteil und saugt durch ein Sieb aus der Ölwanne.' },
        { id: 'distanz', name: 'Distanzring mit Drucklager', d: distanzbild, need: ['wstirn.kette'], min: 30, preis: 24, fit: 'code', hinweis: 'Zwischen zwei Druckscheiben mit Nadellagern liegt ein Ring. Seine Dicke bestimmt, wie weit sich die Welle längs schieben lässt.' },
        { id: 'kette', name: 'Kette der Ölpumpe', d: kettenbild, need: ['wstirn.deckel'], bolts: [wo(PUMPE)], nm: 38, min: 25, preis: 64, fit: 'code', hinweis: 'Davor steckt auf der Welle das vordere Ausgleichsgewicht. Es gleicht aus, dass die Läufer außermittig umlaufen.' },
        { id: 'deckel', name: 'Stirndeckel', d: () => um(deckelbild()), need: ['riemen.daempfer', 'wstirn.geberrad', 'wstirn.dosier', 'oel.wanne'], bolts: DECKEL.map(wo), nm: 22, min: 40, preis: 145, fit: 'code' },
        { id: 'simmer', name: 'Simmerring vorn', d: () => um(ring(0, 0, 25.5, 9, O) + ring(0, 0, 25.5, 6.4, '#3a3f42') + ring(0, 0, 23, 1.4, '#c9a24a')), need: ['riemen.daempfer', 'wstirn.geberrad'], min: 25, preis: 14, fit: 'mm', mass: ['49 × 65 × 8 mm', '49 × 62 × 8 mm'], toolrein: 'eintreiber', hinweis: 'Seine Lippe läuft auf der Nabe der Riemenscheibe. Hat sie dort eine Rille, wird auch ein neuer Ring nicht dicht.' },
        { id: 'geberrad', name: 'Geberscheibe', d: () => um(geberbild()), need: ['riemen.daempfer'], min: 10, preis: 58, fit: 'code', tun: { id: 'scheibelernen', label: 'Geberscheibe neu anlernen', min: 5, immer: 1, muss: 'laufen', danach: 'Zwanzig Mal gebremst, dann geht der Zeiger einmal hoch und zurück. Das Steuergerät kennt die Scheibe wieder.' }, hinweis: 'Zähne im gleichen Abstand und eine Lücke. Daran erkennt der Wellengeber, wo die Läufer gerade stehen. Der rote Strich muss beim Zerlegen auf neun Uhr stehen, sonst fällt drinnen das Drucklager von seinem Sitz.' },
        { id: 'bypass', name: 'Kaltlaufventil in der Welle', d: bypass, need: ['riemen.daempfer', 'wstirn.geberrad'], min: 15, preis: 32, fit: 'code', hinweis: 'Ein Dehnstoff wie im Thermostat. Unter 60 °C lässt es das Öl vorn aus der Welle laufen, damit die Läufer nicht gekühlt werden und schneller warm sind. Darüber macht es zu, und das Öl spritzt in die Läufer.' },
        { id: 'dosier', name: 'Dosierölpumpe', d: dosier, need: ['strom.batterie'], bolts: [[78, -20], [78, 16], [122, 16]].map(wo), nm: 9, min: 45, preis: 420, fit: 'code', tun: { id: 'stecker', label: 'Stecker trocknen, Kontakte reinigen', min: 15, stoff: 'reiniger', danach: 'Alle Kontakte sind blank und trocken, die Gummidichtung sitzt wieder rundum.' }, hinweis: 'Ein Schrittmotor stellt, wie viel Öl zu den Dichtleisten kommt. Wer sie ausbaut, beschriftet die vier Leitungen und füllt sie vor dem Anschließen mit Öl.' },
        { id: 'leitung', name: 'Dosierölleitungen (Satz)', d: leitungen, need: ['motor.saugrohr', 'strom.batterie'], min: 30, preis: 88, fit: 'code', hinweis: 'Vier dünne Rohre, je zwei für einen Läufer. Die Hohlschrauben reißen leicht, und jede bekommt neue Dichtscheiben.' },
        { id: 'luftschlauch', name: 'Luftschlauch der Öldüsen', d: luftschlauch, need: ['motor.saugrohr'], min: 10, preis: 24, fit: 'code', hinweis: 'Er beginnt hinter dem Luftfilter und führt zu allen vier Öldüsen. Ab 2009 hat Mazda einen anderen verbaut, der hier nicht passt.' },
        ...[1, 2, 3, 4].map((n) => ({ id: 'oelduese' + n, name: `Öldüse ${(n + 1) % 2 + 1} ${n < 3 ? 'vorderer' : 'hinterer'} Läufer`, d: () => oelduese(n), need: ['motor.saugrohr', 'wstirn.leitung'], min: 10, preis: 46, fit: 'code', hinweis: 'Darin sitzt ein Rückschlagventil. Über den kleinen Schlauch atmet sie Außenluft, sonst saugt der Unterdruck im Motor mehr Öl heraus, als die Pumpe zuteilt.' })),
      ],
    },
    wankel: {
      name: 'Motor zerlegen', wenn: W.wankel, bg: staendergrund, ebene: { vor: 'lauf2', d: obenauf },
      ordnung: (l) => ['laeufer1', 'welle', 'lauf1', 'mitte', 'laeufer2', 'lauf2', 'hinten', 'ringe', 'spann'].map((id) => l.find((t) => t.id === id)).filter(Boolean),
      teile: [
        { id: 'spann', name: 'Spannschrauben', d: spannbild, need: [...MOTOR, 'kupplung.schwung', 'oel.wanne', 'motor.saugrohr', 'abgas.kruemmer', 'wstirn.leitung'], bolts: SPANN.map((w) => punkt(w, 8)), nm: 35, kreuz: 1, min: 40, preis: 68, fit: 'code', hinweis: 'Lange Schrauben, die von hinten durch alle fünf Gehäuseteile gehen. Sie halten den ganzen Motor zusammen.' },
        { id: 'hinten', name: 'Hinteres Seitenteil', d: hinten, need: ['wankel.spann'], min: 30, preis: 420, fit: 'code', hinweis: 'Auf der glatten Fläche innen laufen die Seitenleisten und die Ölringe vom hinteren Läufer. Einlass und Auslass sitzen in den Seitenteilen, und der Läufer selbst macht sie auf und zu.' },
        { id: 'lauf2', name: 'Laufbahn hinten', d: (c, j) => laufbahn(2, j), need: ['wankel.hinten'], min: 20, preis: 560, fit: 'code', hinweis: 'Aluminium, innen mit einem Blech aus Stahl und Hartchrom. Darauf streichen die Dichtleisten mit bis zu 45 Metern in der Sekunde entlang.' },
        { id: 'laeufer2', name: 'Hinterer Läufer', d: (c, j) => laeuferbild(2, j), need: ['wankel.lauf2'], min: 15, preis: 540, fit: 'code', bank: 'laeufer' },
        { id: 'mitte', name: 'Mittelteil', d: () => seitlich.mitte() + platte(1) + disc(G[0], G[1], 40, LOCH), need: ['wankel.laeufer2'], min: 20, preis: 460, fit: 'code', hinweis: 'Beide Läufer blasen ihr Abgas durch einen gemeinsamen Kanal in der Mitte hinaus. Dort wird es am heißesten.' },
        { id: 'lauf1', name: 'Laufbahn vorn', d: (c, j) => laufbahn(1, j), need: ['wankel.mitte'], min: 20, preis: 560, fit: 'code' },
        { id: 'welle', name: 'Exzenterwelle', d: wellenbild, need: ['wankel.lauf1', 'wstirn.distanz'], min: 20, preis: 640, fit: 'code', hinweis: 'Statt Kurbelzapfen trägt sie zwei runde Scheiben, die 15 mm neben der Mitte sitzen. Während ein Läufer einmal herum ist, dreht sie sich dreimal.' },
        { id: 'laeufer1', name: 'Vorderer Läufer', d: (c, j) => laeuferbild(1, j), need: ['wankel.welle'], min: 15, preis: 540, fit: 'code', bank: 'laeufer' },
        { id: 'ringe', name: 'Dichtringe der Gehäuse (Satz)', d: ringbild, need: ['wankel.lauf1'], min: 40, preis: 165, fit: 'code', hinweis: 'An jeder Fuge liegen zwei Gummiringe: Der innere hält den Verbrennungsdruck vom Kühlwasser fern, der äußere hält das Wasser im Motor.' },
      ],
    },
    laeufer: {
      name: 'Läufer auf der Werkbank', wenn: W.wankel, bank: 1, offen: (j) => weg(j, 'wankel.laeufer2') || weg(j, 'wankel.laeufer1'), bg: bankgrund,
      teile: [
        { id: 'lager', name: 'Läuferlager (Satz)', d: lagerbild, need: BEIDE, min: 25, preis: 92, fit: 'code', tool: 'presse', hinweis: 'Eine Büchse, die im Läufer steckt und auf dem Exzenter gleitet. Dazwischen steht nur ein Film aus Öl.' },
        { id: 'oelringe', name: 'Ölringe (Satz)', d: oelringe, need: BEIDE, min: 30, preis: 128, fit: 'code', hinweis: 'Zwei Ringe je Seite, von Wellenfedern an die Seitenteile gedrückt. Sie halten das Öl, das den Läufer innen kühlt, aus dem Brennraum heraus.' },
        { id: 'seiten', name: 'Seitenleisten (Satz)', d: seiten, need: BEIDE, min: 25, preis: 175, fit: 'code', hinweis: 'Dünne Bögen in der Stirnfläche vom Läufer. Im RX-8 liegen auch die Auslässe in den Seitenteilen, und dort backt gern Ölkohle in die Nuten.', tun: { id: 'reinigen', label: 'Nuten auskratzen', min: 40, stoff: 'reiniger', lose: 1, danach: 'Die Nuten sind blank. Jede Leiste federt von selbst wieder heraus.' } },
        { id: 'ecken', name: 'Eckdichtungen (Satz)', d: ecken, need: ['laeufer.leisten'], min: 20, preis: 110, fit: 'code', hinweis: 'Kleine Bolzen mit Schlitz. An jeder Ecke treffen sich Dichtleiste und Seitenleisten, und sie schließen den Spalt dazwischen.' },
        { id: 'leisten', name: 'Dichtleisten mit Federn (Satz)', d: leisten, need: BEIDE, min: 30, preis: 290, fit: 'code', hinweis: 'Sechs Leisten für beide Läufer, jede in zwei Teilen und mit zwei Federn. Neu sind sie 5,3 mm hoch, unter 4,3 mm müssen sie heraus.' },
      ],
    },
  });
  // Der Austauschmotor bringt das alles mit
  S.heben.teile.find((t) => t.id === 'motor').gruppen.push('wankel', 'laeufer', 'wstirn.distanz', 'wstirn.kette', 'wstirn.pumpe', 'wstirn.deckel', 'wstirn.simmer', 'wstirn.bypass');

  // ---------- Was es hier nicht gibt, und der Rest vom Auto rund um den Motor ----------
  ohne('kopf'); ohne('block'); ohne('pleuel'); ohne('motor', 'nwsensor');
  szene(S.riemen, { bg: (c, j) => grund('#4d5654') + `<g transform="translate(0 18)">${gesicht(j)}</g>` + disc(180, 250, 13, STAHL) + disc(180, 250, 5, '#3c4549', 1) });

  Object.assign(W, { schaden, gesicht, krank, angabe, VORN, wo, um, G, TURM, DREH, DISTANZ, FARBE, komma, punkt, rand, lupe, vorderteil, wellennase, deckelbild, geberbild, scheibenbild, distanzbild, platte, KOHLE });
})();
