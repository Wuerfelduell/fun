/* Der Wankelmotor vom Mazda RX-8: zwei dreieckige Läufer auf einer Exzenterwelle statt Kolben und Kurbelwelle. Ventile, Nockenwelle und Zylinderkopf gibt es nicht.
   Zählweise: Läufer 1 ist der vordere. Je Läufer stecken zwei Kerzen im Gehäuse, unten die führende (L), darüber die nacheilende (T). Kerze und Spule 1 bis 4 heißen im Spiel L1, T1, L2, T2.
   Einspritzventile 1 bis 6: je Läufer P1, P2 (vorderer Kanal) und S (zweiter Kanal).
   Baugruppen, die es überall gibt, behalten ihre Kennungen und bekommen hier ein anderes Bild (sonder.js). Eigene Baugruppen: wstirn (Stirnseite mit Dosierölpumpe), wankel (Motor auf dem Ständer), laeufer (Werkbank).
   Maße in Millimetern, alles andere in Bildpunkten. Von vorn gesehen dreht der Motor im Uhrzeigersinn, die Kerzen sitzen rechts, die Kanäle links. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf, grund, marke } = Zeichne, MB = Motorbau, S = SCENES, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', KUPFER = 'url(#mKup)', NACHT = '#262c2f', LOCH = '#15181a', HEISS = '#8d7a68', BLAU = '#4f7fa8', PLASTIK = '#30383c';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k), da = (j, k) => !weg(j, k), T = MB.T;
  const wankel = (c) => !!c.wankel, { anders, ohne, szene, eigen, nicht } = Sonder(wankel, 'RX-8');
  const schraube = (x, y, r = 4) => disc(z(x), z(y), r, '#c6ced1', 1) + `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r * .4)}" fill="#59646a"/>`;

  // ---------- Geometrie ----------
  /* Die Laufbahn ist eine Epitrochoide: Sie entsteht, wenn die Läuferspitze im Abstand R um einen Punkt läuft, der selbst mit E um die Mitte kreist.
     Die Welle dreht sich dreimal so schnell wie der Läufer. Darum zündet er bei jeder Umdrehung der Welle einmal. */
  const E = 15, R = 105, FLANKE = 195, BREITE = 80, grad = Math.PI / 180;
  /** Punkt der Laufbahn beim Winkel w ab oben, d mm weiter außen: [quer, hoch] in mm */
  function bahn(w, d = 0) {
    const t = w * grad, h = 3 * E * Math.cos(3 * t) + R * Math.cos(t), v = -3 * E * Math.sin(3 * t) - R * Math.sin(t), l = Math.hypot(h, v);
    return [E * Math.sin(3 * t) + R * Math.sin(t) - v / l * d, E * Math.cos(3 * t) + R * Math.cos(t) + h / l * d];
  }
  /** Ort im Bild: s Bildpunkte je mm um die Mitte (cx, cy), q = -1 spiegelt (Blick von der Schwungradseite) */
  const ort = ([a, b], cx, cy, s, q = 1) => [z(cx + q * s * a), z(cy - s * b)];
  /** Geschlossener Umriss im Abstand d um die Laufbahn */
  const umriss = (cx, cy, s, d = 0, q = 1) => `M${Array.from({ length: 72 }, (_, i) => ort(bahn(i * 5, d), cx, cy, s, q).join(' ')).join('L')}Z`;
  /** Wo Mitte und Spitzen vom Läufer stehen, wenn er sich um w Grad gedreht hat */
  const stellung = (w) => { const m = [E * Math.sin(3 * w * grad), E * Math.cos(3 * w * grad)]; return { m, spitzen: [0, 120, 240].map((k) => [m[0] + R * Math.sin((w + k) * grad), m[1] + R * Math.cos((w + k) * grad)]) }; };
  /** Umriss des Läufers um seine eigene Mitte, eine Spitze oben */
  const flanken = (s, r = R) => { const f = z(FLANKE * r / R * s), p = [0, 120, 240].map((k) => `${z(r * s * Math.sin(k * grad))} ${z(-r * s * Math.cos(k * grad))}`); return `M${p[0]}A${f} ${f} 0 0 1 ${p[1]}A${f} ${f} 0 0 1 ${p[2]}A${f} ${f} 0 0 1 ${p[0]}Z`; };
  /** Kammer k (0 bis 2) zwischen Läufer und Gehäuse, als Fläche */
  function kammer(k, w, cx, cy, s, q = 1) {
    const a = w + k * 120, l = Array.from({ length: 25 }, (_, i) => ort(bahn(a + i * 5), cx, cy, s, q).join(' ')), f = z(FLANKE * s);
    return `M${l.join('L')}A${f} ${f} 0 0 ${q > 0 ? 0 : 1} ${l[0]}Z`;
  }
  const dreimal = (fn) => [0, 120, 240].map((g) => `<g transform="rotate(${g})">${fn(g / 120)}</g>`).join('');
  /** Der Läufer um seine Mitte, s Bildpunkte je mm. ohne = Liste aus leisten, ecken, seiten, ringe, lager. o.leiste(k) = eigene Zeichnung der Dichtleiste an Spitze k, y = 0 ist ihre Oberkante */
  function laeufer(s, ohne = '', o = {}) {
    const hat = (t) => !ohne.includes(t), x = (v) => z(v * s), ecke = 93;
    return P(flanken(s, 104), o.farbe || GUSS, 1.6) + `<path d="${flanken(s, 101)}" fill="none" stroke="#fff" stroke-width="1" opacity=".22"/>`
      + dreimal(() => `<path d="M${x(-13)} ${x(-67)}Q0 ${x(-71)} ${x(13)} ${x(-67)}L${x(5)} ${x(-82)}Q0 ${x(-86)} ${x(-5)} ${x(-82)}Z" fill="#4a5458" stroke="${O}" stroke-width=".9"/>`) // Taschen, damit er leichter wird
      + `<g transform="rotate(60)">${dreimal(() => `<path d="M${x(-29)} ${x(-73.5)}Q0 ${x(-80)} ${x(29)} ${x(-73.5)}Q${x(24)} ${x(-67)} 0 ${x(-69)}Q${x(-24)} ${x(-67)} ${x(-29)} ${x(-73.5)}Z" fill="#3c4549" opacity=".55"/>`)}</g>` // Mulde in jeder Flanke: der Brennraum
      + (hat('seiten') ? `<g transform="rotate(60)">${dreimal(() => { const d = `M${x(-74)} ${x(-51.5)}A${x(188)} ${x(188)} 0 0 1 ${x(74)} ${x(-51.5)}`; return L(d, O, Math.max(1.6, 2.6 * s)) + L(d, '#dfe5e7', Math.max(.8, 1.5 * s)); })}</g>` : `<g transform="rotate(60)">${dreimal(() => L(`M${x(-74)} ${x(-51.5)}A${x(188)} ${x(188)} 0 0 1 ${x(74)} ${x(-51.5)}`, '#1f2528', Math.max(1, 1.8 * s)))}</g>`)
      + disc(0, 0, x(61), '#7c878b', 1) + (hat('ringe') ? [57, 51].map((r) => ring(0, 0, x(r), Math.max(1.4, 2.6 * s), '#c9d2d5')).join('') : [57, 51].map((r) => ring(0, 0, x(r), Math.max(1.4, 2.6 * s), '#23292c')).join(''))
      + disc(0, 0, x(47), '#59646a', 1) + `<circle r="${x(45)}" fill="none" stroke="#c6ced1" stroke-width="${x(4)}" stroke-dasharray="${z(2.77 * s)} ${z(2.77 * s)}"/>` + (hat('lager') ? disc(0, 0, x(41), '#b5855a', 1) : disc(0, 0, x(41), '#7c878b', 1)) + disc(0, 0, x(37), LOCH, 1)
      + dreimal((k) => (hat('ecken') ? disc(0, x(-ecke), x(5.6), '#dfe5e7', 1) : disc(0, x(-ecke), x(5.6), '#1f2528', 1)) + (o.leiste ? `<g transform="translate(0 ${x(-R)})">${o.leiste(k)}</g>` : hat('leisten') ? box(x(-1.3), x(-R - .4), x(2.6), x(9), 0, '#eef2f3') : `<path d="M${x(-1.3)} ${x(-103)}h${x(2.6)}v${x(8)}h${x(-2.6)}Z" fill="${LOCH}"/>`));
  }
  /** Läufer im Gehäuse, um w Grad gedreht */
  const imGehaeuse = (cx, cy, s, w, q = 1, ohne = '', o = {}) => { const [mx, my] = ort(stellung(w).m, cx, cy, s, q); return `<g transform="translate(${mx} ${my}) scale(${q} 1) rotate(${z(w)})">${laeufer(s, ohne, o)}</g>`; };
  /** Exzenterwelle von der Stirnseite: runder Zapfen, der Exzenter steht um 15 mm daneben. w = Winkel vom Läufer */
  const welle = (cx, cy, s, w, q = 1) => { const [mx, my] = ort(stellung(w).m, cx, cy, s, q); return disc(mx, my, z(36 * s), STAHL) + ring(mx, my, z(30 * s), 1, '#8b969b') + disc(cx, cy, z(21.5 * s), '#dfe5e7') + disc(cx, cy, z(8 * s), '#59646a', 1); };
  /** Das feste Zahnrad am Seitenteil. Innen am Läufer läuft der Zahnkranz darum herum */
  const festrad = (cx, cy, s) => disc(cx, cy, z(33 * s), '#8b969b') + `<circle cx="${cx}" cy="${cy}" r="${z(30 * s)}" fill="none" stroke="#dfe5e7" stroke-width="${z(4 * s)}" stroke-dasharray="${z(2.77 * s)} ${z(2.77 * s)}"/>` + disc(cx, cy, z(25 * s), '#7c878b', 1);
  /** Kühlkanäle rund um die Laufbahn, dort wo es heiß wird größer. Dazwischen gehen die langen Spannschrauben durch */
  const KANAL = [12, 40, 66, 92, 118, 146, 172, 200, 228, 256, 284, 312, 340], SPANN = [0, 26, 53, 79, 105, 132, 159, 186, 214, 242, 270, 298, 326];

  window.Wankel = { wankel, anders, ohne, szene, eigen, nicht, E, R, FLANKE, BREITE, bahn, ort, umriss, stellung, flanken, kammer, laeufer, imGehaeuse, welle, festrad, KANAL, SPANN, schraube, dreimal };

  // ---------- Von oben im Motorraum ----------
  /** Kleines Bild vom ganzen Motor: hinten (oben im Bild) das Getriebe, rechts die Kerzenseite, links Auspuff, vorn die Riemen */
  Wankel.oben = (c, j, o) => {
    const x0 = 118, b = 104, band = (y, h, f, rippen) => box(x0, y, b, h, 2, f) + (rippen ? L(`M${x0 + 4} ${y + h * .33}h${b - 8}M${x0 + 4} ${y + h * .67}h${b - 8}`, '#8b969b', 1.4) : '');
    let s = box(140, -8, 60, 18, 6, ALU) + box(86, 26, 34, 50, 6, HEISS) + (da(j, 'abgas.schild') ? box(88, 24, 30, 54, 6, '#c0c6c4') + wieder(12, (i) => `<circle cx="${95 + (i % 3) * 8}" cy="${31 + Math.floor(i / 3) * 13}" r="1.500" fill="#8d979b"/>`) : '');
    s += band(6, 11, GUSS) + band(17, 24, ALU, 1) + band(41, 11, GUSS) + band(52, 24, ALU, 1) + band(76, 11, GUSS) + band(87, 18, ALU) + (weg(j, 'wstirn.dosier') ? '' : box(208, 92, 18, 13, 3, '#1f2528') + disc(217, 98, 3.600, '#8b969b', 1));
    s += [22, 34, 57, 69].map((y, i) => (weg(j, `motor.spule${i + 1}`) ? '' : box(200, y - 5, 22, 10, 2, NACHT))).join('') + (da(j, 'motor.zkabel') ? [22, 34, 57, 69].map((y) => L(`M222 ${y}q12 2 10 ${y < 45 ? 14 : 8}`, '#59646a', 2.6)).join('') : '');
    if (da(j, 'motor.saugrohr')) s += [11, 44, 80].map((y) => box(120, y - 4, 30, 9, 4, '#b0babd')).join('') + box(134, 8, 44, 76, 14, ALU) + L('M142 18V72', '#fff', 2.4, .5) + (da(j, 'motor.drossel') ? disc(190, 64, 13, ALU) + `<ellipse cx="190" cy="64" rx="9" ry="3.500" fill="#c9a86a" stroke="${O}"/>` : '');
    if (da(j, 'motor.abdeckung')) s += box(126, 10, 84, 62, 10, o.d[3]) + L('M136 16H200', '#fff', 1.800, .22) + `<g transform="translate(168 31)" opacity=".5">${P(flanken(.13), '#4a5458', .8)}${disc(0, 0, 5, NACHT, .8)}</g>` + T(168, 62, o.d[1], 15, o.d[2]);
    if (da(j, 'oel.filter')) s += disc(x0 - 12, 92, 11, '#d9822b') + disc(x0 - 12, 92, 6, '#b9661a', 1);
    const riemen = (d) => L(d, O, 10) + L(d, '#30373a', 7.5) + L(d, '#5a6468', 1.2), rolle = (x, w) => box(x, 121, w, 15, 3, STAHL) + L(`M${x + 2} 126h${w - 4}M${x + 2} 131h${w - 4}`, '#59646a', 1.2);
    s += (weg(j, 'riemen.klima') ? '' : box(78, 98, 36, 26, 7, ALU) + fins(83, 102, 26, 18, 5)) + (weg(j, 'riemen.lima') ? '' : box(232, 92, 38, 30, 8, ALU) + fins(237, 96, 28, 22, 6)) + rolle(82, 28) + rolle(148, 44) + rolle(236, 28);
    s += (weg(j, 'riemen.riemen2') ? '' : riemen('M82 133H190')) + (weg(j, 'riemen.riemen') ? '' : riemen('M150 126H264'));
    return s + disc(o.oel[0], o.oel[1], 10, '#1f2426') + disc(o.oel[0], o.oel[1], 7, '#d9b23c') + L(`M${o.oel[0] - 4.5} ${o.oel[1]}h9`, O, 2.2);
  };

  // ---------- Zündung und Luft ----------
  /* Blick von links oben. Vorn ist links. Oben im Bild liegt die rechte Seite vom Auto mit dem Saugrohr, unten sieht man die linke Flanke mit den Kerzen. */
  const LAUF = [116, 198], SPULE = [96, 130, 184, 218], laeuferVon = (n) => Math.ceil(n / 2), fuehrt = (n) => n % 2 === 1, KENN = ['L1', 'T1', 'L2', 'T2'], stellennr = (key) => +key.slice(-1);
  const kerzeort = (n) => [LAUF[laeuferVon(n) - 1], fuehrt(n) ? 306 : 262], DUESE = [[133, 128], [133, 97], [104, 112], [181, 128], [181, 97], [210, 112]], DNAME = ['P1 vorn', 'P2 vorn', 'S vorn', 'P1 hinten', 'P2 hinten', 'S hinten'];
  /** Welche Teile untereinander gleich sind: Kerzen gibt es zweierlei, Einspritzventile dreierlei, die vier Spulen sind alle gleich. platz = wie der Einbauort heißt, gattung = wie das Teil ohne seinen Ort heißt */
  const sorte = (key) => (/kerze/.test(key) ? KENN[stellennr(key) - 1][0] : /duese/.test(key) ? DNAME[stellennr(key) - 1].split(' ')[0] : ''), platz = (key) => (/duese/.test(key) ? DNAME : KENN)[stellennr(key) - 1];
  const gattung = (key) => (/kerze/.test(key) ? `Zündkerze ${sorte(key)} (${fuehrt(stellennr(key)) ? 'führend' : 'nacheilend'})` : /duese/.test(key) ? `Einspritzventil ${sorte(key)}` : 'Zündspule');
  const KANAELE = [67, 86, 147, 167, 228, 247]; // Hilfs-, zweiter und erster Kanal vorn, dann hinten umgekehrt
  /** Das Gehäusepaket: Guss an den Seiten und in der Mitte, dazwischen die beiden Laufbahnen aus Aluminium */
  function paket(y, h, rippen) {
    return [[58, 36, 0], [94, 44, 1], [138, 38, 0], [176, 44, 1], [220, 36, 0]].map(([x, b, alu]) => box(x, y, b, h, 2, alu ? ALU : GUSS) + (rippen && alu ? wieder(rippen, (i) => L(`M${x + 4} ${z(y + (i + 1) * h / (rippen + 1))}h${b - 8}`, '#7c878b', 2)) : '')).join('');
  }
  function motorgrund(c, j) {
    let s = grund('#4d5654') + box(256, 150, 60, 190, 10, ALU) + wieder(6, (i) => L(`M262 ${172 + i * 28}h48`, '#7c878b', 3)) + P('M316 172H360V318H316Z', ALU);
    // vorn die Riemenscheibe mit der Geberscheibe, dahinter der Stirndeckel
    s += box(6, 246, 17, 76, 4, STAHL) + wieder(5, (i) => L(`M8 ${258 + i * 13}h13`, '#59646a', 1.6)) + box(25, 254, 5, 60, 1, '#59646a') + box(30, 186, 28, 150, 5, ALU) + L('M36 196V326', '#fff', 1.6, .4);
    // unteres Saugrohr mit den sechs Kanälen
    s += L('M66 140H286', O, 6) + L('M66 140H286', '#8b969b', 3.6) + KANAELE.map((x, i) => box(x - 8, 82, 16, 72, 5, i % 5 ? '#b0babd' : '#a3adb1') + L(`M${x - 3} 88V148`, '#fff', 1.8, .45)).join('') + box(54, 76, 206, 12, 3, ALU);
    if (weg(j, 'motor.saugrohr')) s += KANAELE.map((x) => disc(x, 82, 6, LOCH, 1)).join('');
    s += paket(152, 84, 0) + box(66, 158, 180, 72, 5, '#59646a') + L('M66 166H246', '#fff', 1.6, .2) + paket(238, 96, 5) + L('M58 238H256', O, 1.2) + wieder(5, (i) => schraube([64, 90, 157, 224, 250][i], 244, 3) + schraube([64, 90, 157, 224, 250][i], 328, 3));
    // Stutzen vom Ölfilter vorn oben und der lange Einfüllstutzen
    s += (weg(j, 'oel.filter') ? disc(78, 206, 15, ALU) + disc(78, 206, 5, STAHL, 1) : disc(78, 206, 19, '#d9822b') + disc(78, 206, 12, '#b9661a', 1)) + disc(44, 164, 13, '#1f2426') + disc(44, 164, 9, '#d9b23c', 1) + L('M38 164h12', O, 2.4);
    [1, 2, 3, 4].forEach((n) => { const [x, y] = kerzeort(n); s += disc(x, y, 15, '#7c878b') + disc(x, y, 11, LOCH, 1) + T(x - 16.5, y - 9, KENN[n - 1][0], 11, '#2b3134'); });
    s += box(112, 354, 260, 24, 3, '#3a4246') + L('M112 360H360', '#59646a', 2); // Längsträger
    return s;
  }
  const spule = (n) => { const x = SPULE[n - 1]; return box(x - 15, 172, 30, 38, 5, '#262c2f') + L(`M${x - 9} 179h18`, '#fff', 2, .22) + box(x - 8, 160, 16, 13, 3, '#3f7f86') + box(x - 5, 208, 10, 12, 2, '#1b1f21') + T(x, 197, KENN[n - 1], 14); };
  const kabel = (n) => { const x = SPULE[n - 1], [kx, ky] = kerzeort(n), d = fuehrt(n) ? `M${x} 216Q${x - 22} 250 ${kx - 30} 272T${kx} ${ky}` : `M${x} 216Q${x + 4} 238 ${kx} ${ky}`; return L(d, O, 7) + L(d, '#4a5458', 4.6) + L(d, '#fff', .9, .35) + disc(kx, ky, 11, '#1b1f21') + ring(kx, ky, 7, 1.4, '#4a5458'); };
  const kerze = (n) => { const [x, y] = kerzeort(n); return disc(x, y, 10.5, STAHL) + `<path d="M${x - 5} ${y - 8.7}h10l5 8.7l-5 8.7h-10l-5 -8.7Z" fill="#aab4b8" stroke="${O}" stroke-width=".9"/>` + disc(x, y, 5.6, '#f1f2ee', 1) + disc(x, y, 2, STAHL, .8); };
  const seite = (n) => (n === 3 || n === 4 || n === 5 ? -1 : 1); // zu welcher Kraftstoffleitung das Einspritzventil zeigt
  const duese = (n) => { const [x, y] = DUESE[n - 1], r = seite(n); return L(`M${x} ${y}h${r * 14}`, '#8b969b', 6) + box(x - 8, y - 12, 16, 24, 3, BLAU) + box(x - 5, y - 16, 10, 5, 1.5, '#1f2426') + T(x, y + 5, ['P1', 'P2', 'S', 'P1', 'P2', 'S'][n - 1], 10, '#fff'); };
  const saugrohr = () => KANAELE.map((x) => box(x - 9, 48, 18, 36, 6, '#b0babd') + L(`M${x - 4} 60V80`, '#fff', 2, .45)).join('') + box(46, 14, 222, 50, 20, ALU) + L('M66 24H248', '#fff', 3, .5) + wieder(7, (i) => L(`M${76 + i * 28} 44v12`, '#7c878b', 3.4)) + box(52, 72, 210, 10, 3, ALU);
  const drossel = () => disc(157, 88, 27, ALU) + disc(157, 88, 18, O) + `<ellipse cx="157" cy="88" rx="18" ry="6.5" fill="#c9a86a" stroke="${O}"/>` + box(184, 78, 16, 22, 3, NACHT);
  const schlauch = () => { const d = 'M104 366Q156 372 158 316T157 100'; return hose(d, 31, '#2a3033') + wieder(9, (i) => L(`M142 ${124 + i * 21}h31`, LOCH, 2)); };
  const lmm = () => box(92, 350, 34, 32, 5, '#1f2528') + box(100, 340, 18, 12, 3, '#3f7f86') + L('M98 366h22', '#59646a', 2);
  const luftfilter = () => box(-6, 338, 98, 62, 8, PLASTIK) + vf(4, 348, 78, 44, 9) + [[8, 338], [76, 338]].map(([x, y]) => box(x, y - 4, 10, 8, 2, STAHL)).join('');
  const unterdruck = () => hose('M262 34Q306 26 322 66T352 156', 8, '#22282b');
  /** Dose mit Membran, die über eine Stange eine Klappe bewegt */
  const dose = (x, y, r, f = '#b5855a') => disc(x, y, r, f) + ring(x, y, r * .66, 1.4, '#6b4a2c') + disc(x, y, r * .22, '#6b4a2c', 1);
  const ssv = () => L('M44 148H232', O, 5) + L('M44 148H232', '#c6ced1', 2.8) + [86, 228].map((x) => box(x - 10, 144, 20, 8, 2, STAHL)).join('') + dose(32, 140, 15) + hose('M20 132Q8 108 24 88', 4, '#1f2426');
  const apv = () => box(268, 124, 38, 34, 6, '#1f2528') + disc(287, 141, 10, '#4a5458', 1) + disc(287, 141, 4, STAHL, 1) + box(276, 114, 18, 12, 3, '#3f7f86') + L('M268 140H252', '#c6ced1', 4) + box(240, 136, 14, 8, 2, STAHL);
  const vdi = () => dose(296, 40, 15) + L('M282 40H262', O, 6) + L('M282 40H262', '#c6ced1', 3.4) + hose('M308 48Q328 62 320 96', 4, '#1f2426');
  const abdeckung = (c) => { const [, t, f, hinter] = Raum.RAUM[c.id].d; return box(38, 8, 238, 72, 18, hinter) + L('M58 16H256', '#fff', 2.4, .22) + [72, 242].map((x) => `<g transform="translate(${x} 45)">${P(flanken(.24), '#4a5458', 1.2)}${disc(0, 0, 9, NACHT, 1)}</g>`).join('') + T(157, 54, t, 25, f) + vf(100, 62, 114, 10, 9); };
  const kwsensor = () => hose('M40 336Q30 366 8 372', 4, '#1f2426') + box(28, 318, 22, 24, 4, '#1f2426') + L('M32 324h14', '#fff', 1.6, .25) + disc(44, 336, 3.4, STAHL, 1);

  szene(S.motor, { bg: motorgrund, ebene: { vor: 'keins', d: () => '' }, ordnung: (l) => ['kwsensor', 'ssv', 'apv', 'saugrohr', 'duese1', 'duese2', 'duese3', 'duese4', 'duese5', 'duese6', 'loecher', 'kerze1', 'kerze2', 'kerze3', 'kerze4', 'spule1', 'spule2', 'spule3', 'spule4', 'zkabel', 'vdi', 'unterdruck', 'drossel', 'abdeckung', 'schlauch', 'lmm', 'luftfilter'].map((k) => l.find((p) => p.id === k)).filter(Boolean) });
  const nurHier = (id, extra) => ({ id, wenn: wankel, ...extra });
  S.motor.teile.push(
    nurHier('ssv', { name: 'Klappen der zweiten Kanäle (SSV)', d: ssv, need: ['motor.saugrohr'], bolts: [[24, 128], [40, 128]], nm: 9, min: 35, preis: 165, fit: 'code', hinweis: 'Unten herum bleiben sie zu, dann strömt die Luft schneller. Bei mittlerer Drehzahl zieht Unterdruck sie auf.', tun: { id: 'reinigen', label: 'Welle und Klappen reinigen', min: 35, stoff: 'reiniger', lose: 1, danach: 'Der Ruß ist herunten, die Welle dreht sich mit zwei Fingern.' } }),
    nurHier('apv', { name: 'Stellmotor der dritten Kanäle (APV)', d: apv, need: ['motor.abdeckung'], bolts: [[272, 128], [302, 154]], nm: 9, min: 30, preis: 240, fit: 'code', hinweis: 'Erst weit oben dreht er die Hülsen auf, die den dritten Einlasskanal freigeben. Bei jedem Start fährt er einmal hin und her, damit sie nicht festbacken.' }),
    nurHier('vdi', { name: 'Klappe im Schwingrohr (VDI)', d: vdi, need: ['motor.abdeckung'], bolts: [[288, 28], [304, 28]], nm: 9, min: 15, preis: 98, fit: 'code', hinweis: 'Ab etwa 7.300 Umdrehungen verbindet sie die beiden Saugrohrhälften. Die Druckwelle vom einen Läufer hilft dann dem anderen beim Füllen.' }),
  );
  anders('motor', 'kwsensor', { d: kwsensor, nenn: 'Wellengeber', bolts: () => [[44, 336]], nm: 9, hinweis: 'Er tastet die Geberscheibe hinter der Riemenscheibe ab. Aus der Lücke zwischen ihren Zähnen weiß das Steuergerät, wo die Läufer stehen, und aus dem Takt, ob einer aussetzt.' });
  anders('motor', 'saugrohr', { d: saugrohr, nenn: 'Oberes Saugrohr', need: () => ['motor.abdeckung', 'motor.schlauch', 'motor.unterdruck', 'motor.drossel', 'motor.vdi'], bolts: () => [[70, 77], [116, 77], [198, 77], [244, 77]], nm: 22, preis: 345, min: 40 });
  anders('motor', 'drossel', { d: drossel, need: () => ['motor.schlauch'], bolts: () => [[137, 69], [177, 69], [137, 107], [177, 107]] });
  anders('motor', 'schlauch', { d: schlauch });
  anders('motor', 'lmm', { d: lmm, bolts: () => [[97, 376], [121, 376]] });
  anders('motor', 'luftfilter', { d: luftfilter });
  anders('motor', 'unterdruck', { d: unterdruck });
  anders('motor', 'abdeckung', { d: abdeckung });
  anders('motor', 'zkabel', { wenn: () => true, d: (c, j) => [1, 3, 2, 4].map(kabel).join(''), nenn: 'Zündkabel (Satz)', need: () => ['motor.schlauch'] });
  for (const n of [1, 2, 3, 4]) {
    const name = `${KENN[n - 1]} (${laeuferVon(n) === 1 ? 'vorderer' : 'hinterer'} Läufer, ${fuehrt(n) ? 'führend' : 'nacheilend'})`;
    anders('motor', 'spule' + n, { wenn: () => true, d: () => spule(n), nenn: `Zündspule ${name}`, need: () => ['motor.schlauch', 'motor.zkabel'], bolts: () => [[SPULE[n - 1], 184]], nm: 9 });
    anders('motor', 'kerze' + n, { wenn: () => true, d: () => kerze(n), nenn: `Zündkerze ${name}`, need: () => ['rad.rad', 'motor.zkabel'], bolts: () => [kerzeort(n)] });
  }
  for (const n of [1, 2, 3, 4, 5, 6]) anders('motor', 'duese' + n, { wenn: () => true, d: () => duese(n), nenn: `Einspritzventil ${DNAME[n - 1]}`, need: () => ['motor.saugrohr'], bolts: () => [[DUESE[n - 1][0] + seite(n) * 17, DUESE[n - 1][1]]] });

  // Erst ohne Kerzen sieht man die vier Löcher
  const KERZEN = [1, 2, 3, 4].map((n) => 'motor.kerze' + n);
  S.motor.teile.push({ id: 'loecher', name: 'Offene Kerzenlöcher', bleibt: 1, wenn: wankel, need: KERZEN, d: (c, j) => (j && KERZEN.some((k) => !j.raus.includes(k)) ? [] : [1, 2, 3, 4]).map((n) => { const [x, y] = kerzeort(n); return ring(x, y, 11, 2.4, '#aab4b8') + disc(x, y, 9, '#15181a', 1) + `<circle cx="${x}" cy="${y}" r="17" fill="#fff" fill-opacity="0"/>`; }).join(''),
    tun: { id: 'durchblasen', label: 'Motor ohne Kerzen durchdrehen', min: 15, muss: 'drehen', danach: 'Erst kam feiner Nebel aus allen vier Löchern, zum Schluss nur noch Luft. Ein paar Tropfen Öl in jede Kammer, damit die Leisten wieder dichten.' }, hinweis: 'Unten sitzt die führende Kerze, oben die nacheilende. Beide zünden dieselbe Kammer, kurz hintereinander.' });
  anders('motor', 'kwsensor', { tun: { id: 'abwischen', label: 'Spitze sauber wischen', min: 8, wenn: wankel, danach: 'Die Spitze ist blank, der Eisenstaub klebt im Lappen.' } });
  anders('motor', 'zkabel', { stellt: () => ['c:motor.zkabel'], tun: { id: 'umstecken', label: 'Kabel an die richtigen Plätze stecken', min: 10, wenn: wankel, danach: 'L steckt unten, T steckt oben, an beiden Läufern.' } });
  Object.assign(Wankel, { KENN, sorte, platz, gattung, laeuferVon, fuehrt, kerzeort, SPULE, DUESE, DNAME, paket, dose });
})();
