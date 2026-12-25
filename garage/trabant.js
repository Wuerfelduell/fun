/* Der Trabant 601 S vom Winter 1983/84: ein Zweitakter mit zwei Zylindern, quer eingebaut und von Luft gekühlt.
   Er hat keine Ventile, keine Nockenwelle, keine Ölwanne und keinen Kühler. Geschmiert wird er vom Öl im Benzin, ein Teil auf fünfzig.
   Baugruppen, die es auch anderswo gibt, behalten ihre Kennung und bekommen hier ein eigenes Bild und eigene Teile:
     motor     Zündung & Vergaser, dazu Tank und Benzinhahn, denn beide sitzen im Motorraum
     geblaese  Lüfter & Keilriemen, von der Riemenseite gesehen       zvert  Unterbrecher: für jeden Zylinder ein Kontakt und ein Kondensator
     vergas    Vergaser auf der Werkbank                              kopf   Köpfe, Zylinder und Kolben, das geht alles im Auto
     block     Kurbelwelle im geteilten Gehäuse, auf der Werkbank
   Wie beim Käfer (kaefer.js) wirkt alles nur für dieses Auto, siehe sonder.js. Fahrwerk, Bremsen, Getriebe und Strom stehen in trabantrest.js.
   Gezeichnet ist der Motor so, wie man vor dem Auto steht: links die Riemenseite (am Auto rechts), rechts Schwungrad und Getriebe. Zylinder 1 sitzt beim Getriebe. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf, grund, marke } = Zeichne, MB = Motorbau, S = SCENES, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', KUPFER = 'url(#mKup)', NACHT = '#262c2f', LOCH = '#15181a', BLECH = '#2b3235', HEISS = '#8d7a68', MESSING = '#c9a24a', GUMMI = '#22282b', BENZIN = '#d9b45a';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k), da = (j, k) => !weg(j, k), T = MB.T;
  const zt = (c) => !!c && !!c.zweitakt, sechseck = (x, y, r, f = STAHL) => P(Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${z(x + r * Math.cos(i * 1.0472))} ${z(y + r * Math.sin(i * 1.0472))}`).join('') + 'Z', f);
  const schraube = (x, y, r = 4) => disc(z(x), z(y), r, '#c6ced1', 1) + `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r * .4)}" fill="#59646a"/>`;
  const { anders, ohne, szene, eigen, nicht } = Sonder(zt, 'Trabant');
  const ids = (s) => S[s].teile.map((t) => t.id), lack = (c, j, t = 1) => Raum.ton(Raum.hell((j && j.farbe) || c.farben[0]), t);
  /** Eine Baugruppe, die bisher nur ein anderes Auto hatte, gibt es auch hier. Alle alten Teile fallen weg, die neuen kommen dazu.
      Heißt ein neues Teil wie ein altes, bekommt das alte hier andere Werte, denn jede Kennung gibt es in einer Baugruppe nur einmal. */
  function eigeneTeile(s, neu, bleibt = []) {
    const alt = S[s].wenn, war = ids(s); S[s].wenn = (c) => zt(c) || !alt || alt(c);
    ohne(s, ...war.filter((id) => !bleibt.includes(id) && !neu.some((t) => t.id === id)));
    neu.forEach(({ id, name, tun, ...rest }) => {
      if (!war.includes(id)) { S[s].teile.push({ id, name, ...rest, ...(tun && { tun }), wenn: zt }); return; }
      anders(s, id, { nenn: name, ...rest, ...(tun && !S[s].teile.find((t) => t.id === id).tun && { tun: { ...tun, wenn: zt } }) });
    });
    const reihe = [...bleibt, ...neu.map((t) => t.id)]; return (l) => reihe.map((id) => l.find((t) => t.id === id)).filter(Boolean);
  }
  const nach = (l, reihe) => reihe.map((id) => l.find((t) => t.id === id)).filter(Boolean);

  // ---------- Zündung und Vergaser, von vorn oben ----------
  const KX = { 1: 194, 2: 126 }, KY = 266, SPULE = { 1: [38, 98], 2: [38, 176] }, HAHN = [172, 92], VERG = [150, 172], TOPF = [282, 156];
  /** Zylinder mit Kopf von oben, wenn das Kühlluftgehäuse herunten ist */
  const kopfoben = (n) => { const x = KX[n]; return box(x - 31, KY - 42, 62, 84, 10, '#8b969b') + wieder(8, (i) => L(`M${x - 34} ${KY - 36 + i * 10.4}h68`, i % 2 ? '#59646a' : '#c6ced1', 2.6)) + [[-22, -30], [22, -30], [-22, 30], [22, 30]].map(([a, b]) => schraube(x + a, KY + b, 4.4)).join('') + disc(x, KY, 14, ALU); };
  /** Unter dem schwarzen Blech drückt der Lüfter die Luft von links nach rechts über beide Zylinder. Oben schauen nur die Kerzen heraus. */
  const gehaeuseoben = () => P('M84 224Q84 210 98 210H224Q240 210 240 226V318H84Z', BLECH) + L('M94 218H226', '#fff', 2, .18) + L('M160 212V316', '#1b2022', 2.4) + [[94, 232], [94, 306], [230, 232], [230, 306], [160, 306]].map(([x, y]) => schraube(x, y, 3.4)).join('') + [1, 2].map((n) => disc(KX[n], KY, 17, LOCH) + ring(KX[n], KY, 17, 2, '#4a5458')).join('');
  function motorgrund(c, j) {
    const seite = lack(c, j, .62), kante = lack(c, j, .82), ohneMotor = weg(j, 'heben.motor'), gb = (k) => da(j, `geblaese.${k}`);
    let s = grund('#454e4c') + P('M-6 -6H72Q84 70 74 150Q66 240 78 406H-6Z', seite) + L('M72 -6Q84 70 74 150Q66 240 78 406', kante, 4) + P('M366 -6H338Q326 90 334 180Q338 280 326 406H366Z', seite) + L('M338 -6Q326 90 334 180Q338 280 326 406', kante, 4) + box(-6, -8, 372, 15, 0, seite);
    if (ohneMotor) return s + box(96, 214, 200, 130, 16, '#39423f') + T(196, 326, 'Der Motor ist ausgebaut.', 14);
    s += P('M236 250H312Q326 250 326 264V336Q326 350 312 350H236Z', ALU) + wieder(4, (i) => L(`M${252 + i * 18} 258V342`, '#8b969b', 3)) + L('M306 250V204', O, 9) + L('M306 250V204', '#aab4b8', 6) // Getriebe mit Schaltrohr
      + box(82, 240, 158, 92, 8, ALU) + box(VERG[0] - 13, 188, 26, 56, 4, '#8b969b') // Kurbelgehäuse mit Ansaugstutzen
      + (weg(j, 'abgas.kruemmer') ? '' : [1, 2].map((n) => hose(`M${KX[n]} 322V352`, 19, HEISS)).join('') + box(76, 348, 236, 36, 17, HEISS) + L('M94 358H292', '#fff', 2.2, .2));
    if (gb('kasten')) s += gehaeuseoben(); else if (da(j, 'kopf.kopf')) s += kopfoben(1) + kopfoben(2); else s += [1, 2].map((n) => disc(KX[n], KY, 31, '#8b969b') + disc(KX[n], KY, 25, LOCH)).join('');
    if (gb('rad')) s += box(58, 214, 27, 106, 8, '#59646a') + wieder(7, (i) => L(`M62 ${222 + i * 15}h19`, '#3a4448', 3));
    if (gb('lima')) s += box(26, 296, 48, 52, 10, '#8b969b') + wieder(3, (i) => L(`M${38 + i * 12} 302v40`, '#59646a', 2.6));
    if (gb('riemen')) s += box(48, 236, 9, 104, 4, '#1b1f21');
    return s + box(296, 362, 58, 44, 5, NACHT) + disc(306, 372, 4.5, STAHL) + disc(342, 372, 4.5, '#c23a2d'); // Batterie, zerlegt wird sie in „Batterie & Licht“
  }
  const tank = () => P('M96 12H296Q308 12 308 24V72Q308 84 296 84H96Q84 84 84 72V24Q84 12 96 12Z', '#59666b') + L('M88 48H304', '#3f4a4e', 3) + L('M88 46H304', '#8b989d', 1.4) + L('M100 20H270', '#fff', 2.4, .25) + [[104, 78], [288, 78]].map(([x, y]) => schraube(x, y, 4.4)).join('');
  const tankdeckel = () => disc(250, 36, 19, '#2b3235') + ring(250, 36, 14, 1.6, '#59646a') + L('M240 36H260', '#59646a', 4) + disc(250, 27, 2.4, LOCH, 1);
  /** Benzinhahn mit den Stellungen Zu, Auf und Reserve. Darunter hängt der Wassersack mit dem feinen Sieb. */
  const hahn = () => { const [x, y] = HAHN; return box(x - 10, y - 10, 20, 17, 3, MESSING) + box(x - 12, y + 6, 24, 24, 8, '#b9c4bd') + `<rect x="${x - 9}" y="${y + 18}" width="18" height="10" rx="4" fill="${BENZIN}"/>` + L(`M${x + 8} ${y - 2}H${x + 36}`, O, 8) + L(`M${x + 8} ${y - 2}H${x + 36}`, '#c6ced1', 5) + disc(x + 38, y - 2, 6, '#c23a2d') + T(x + 60, y + 3, 'Z A R', 11, '#dfe6e4'); };
  const benzinschlauch = () => hose(`M${HAHN[0] - 10} ${HAHN[1] + 14}Q128 110 132 146`, 7, '#7a6a3a') + box(126, 142, 12, 8, 2, STAHL) + box(HAHN[0] - 18, HAHN[1] + 9, 8, 11, 2, STAHL);
  const VBOLZEN = [[VERG[0] - 19, 194], [VERG[0] + 19, 194]];
  const vergaser = () => { const [x, y] = VERG; return box(x - 26, y + 16, 52, 12, 3, ALU) + box(x - 21, y - 22, 42, 40, 6, ALU) + disc(x + 24, y - 2, 12, '#8b969b') + disc(x + 24, y - 2, 8, LOCH) + box(x - 10, y - 30, 20, 10, 3, '#8b969b') + L(`M${x - 21} ${y + 2}h-14v14`, O, 6) + L(`M${x - 21} ${y + 2}h-14v14`, '#c6ced1', 3.4) + VBOLZEN.map(([a, b]) => schraube(a, b, 4)).join(''); };
  const ansaugschlauch = () => hose(`M${VERG[0] + 28} ${VERG[1] - 2}Q206 172 236 160`, 23, GUMMI) + wieder(3, (i) => L(`M${196 + i * 11} ${158 - i}l2 25`, '#3f4a4e', 2.4)) + [[VERG[0] + 32, 170], [234, 160]].map(([x, y]) => box(x - 3, y - 14, 7, 27, 2, '#c6ced1')).join('');
  const daempfer = () => { const [x, y] = TOPF; return hose(`M${x + 20} ${y - 34}Q${x + 40} ${y - 60} ${x + 14} ${y - 62}`, 17, NACHT) + disc(x, y, 45, NACHT) + ring(x, y, 37, 2.4, '#4a5458') + `<path d="M${x - 28} ${y - 16}A32 32 0 0 1 ${x - 4} ${y - 32}" fill="none" stroke="#fff" stroke-width="3" opacity=".25" stroke-linecap="round"/>` + sechseck(x, y, 8) + rays(x, y, 3, () => box(-5, -47, 10, 9, 2, '#aab4b8')); };
  const spule = (n) => { const [x, y] = SPULE[n]; return box(x - 15, y - 26, 30, 58, 8, '#1f2426') + L(`M${x - 8} ${y - 14}v38`, '#fff', 2.4, .2) + box(x - 9, y - 36, 18, 12, 4, '#59372a') + box(x - 19, y + 2, 38, 9, 2, STAHL) + schraube(x - 15, y + 6.500, 3.2) + schraube(x + 15, y + 6.500, 3.2) + L(`M${x + 4} ${y + 32}q4 12 16 16`, n === 1 ? '#3f8a4c' : '#c9c04a', 3.4) + T(x, y + 26, n, 14); };
  const spulenbolzen = (n) => { const [x, y] = SPULE[n]; return [[x - 15, y + 6.500], [x + 15, y + 6.500]]; };
  const draht = (d) => L(d, O, 7) + L(d, '#2f373b', 4.8) + L(d, '#fff', 1, .3);
  /** Kabel von der Spule zum Zylinder. Beide liegen über dem Kühlluftgehäuse. */
  const kabelweg = (n) => { const [x, y] = SPULE[n]; return n === 1 ? `M${x} ${y - 34}Q96 44 108 132T${KX[1]} ${KY}` : `M${x} ${y - 34}Q86 136 92 200T${KX[2]} ${KY}`; };
  const zuendkabel = () => [1, 2].map((n) => draht(kabelweg(n)) + disc(SPULE[n][0], SPULE[n][1] - 33, 6.500, '#1b1f21')).join('') + [1, 2].map((n) => disc(KX[n], KY, 15, '#1b1f21') + ring(KX[n], KY, 10, 2, '#4a5458') + T(KX[n], KY + 5, n, 14)).join('');
  const kerze = (c, j, n) => { const x = KX[n]; return sechseck(x, KY, 11, '#59646a') + disc(x, KY, 6.4, '#f1f2ee') + disc(x, KY, 2.4, STAHL, 1) + (weg(j, 'motor.zkabel') ? T(x, KY + 32, n, 14, da(j, 'geblaese.kasten') ? '#e8ece9' : '#23282b') + marke(j, `motor.kerze${n}`, x, KY - 26, 60) : ''); };

  ohne('motor', ...ids('motor').filter((id) => !/^(kerze[12]|spule[12]|zkabel|vergaser|schlauch|luftfilter)$/.test(id)));
  szene(S.motor, { name: 'Zündung & Vergaser', ort: ['Zündung & Vergaser', 'Zündung'], bg: motorgrund, ordnung: (l) => nach(l, ['tank', 'tdeckel', 'hahn', 'bschlauch', 'vergaser', 'schlauch', 'luftfilter', 'kerze1', 'kerze2', 'spule1', 'spule2', 'zkabel']) });
  for (const n of [1, 2]) {
    anders('motor', 'kerze' + n, { d: (c, j) => kerze(c, j, n), bolts: () => [[KX[n], KY]], need: () => ['motor.zkabel'], nm: 25, preis: 6, hinweis: `Zylinder ${n} sitzt beim ${n === 1 ? 'Getriebe' : 'Keilriemen'}. Im Zweitakter zündet jede Kerze bei jeder Umdrehung, doppelt so oft wie anderswo. Elektrodenabstand 0,6 mm.` });
    anders('motor', 'spule' + n, { wenn: true, d: (c, j) => spule(n) + (weg(j, 'motor.zkabel') ? marke(j, `motor.spule${n}`, SPULE[n][0], SPULE[n][1] + 44, 60) : ''), bolts: () => spulenbolzen(n), need: () => ['motor.zkabel'], nm: 5, min: 8, preis: 24, hinweis: `Sie macht den Funken nur für Zylinder ${n}. Beide Spulen sind gleich gebaut und lassen sich gegeneinander tauschen.` });
  }
  anders('motor', 'zkabel', { wenn: true, nenn: 'Zündkabel mit Kerzensteckern (Paar)', d: zuendkabel, need: () => [], min: 4, preis: 18, hinweis: 'In jedem Stecker sitzt ein Widerstand gegen Funkstörungen. Brennt er durch, bleibt der Zylinder stumm, obwohl die Spule gut ist.' });
  anders('motor', 'vergaser', { d: vergaser, bolts: () => VBOLZEN, need: () => ['motor.schlauch', 'motor.bschlauch'], nm: 12, min: 20, preis: 118, hinweis: 'Ein einfacher Vergaser, durch den die Luft waagrecht strömt. Zum Kaltstart hat er keine Klappe, sondern einen zweiten kleinen Vergaser, den man mit dem Starterzug öffnet.' });
  anders('motor', 'schlauch', { wenn: true, nenn: 'Ansaugschlauch zum Vergaser', d: ansaugschlauch, bolts: () => [[VERG[0] + 32, 170], [234, 160]], nm: 2, min: 5, preis: 9, hinweis: 'Er verbindet den Dämpfer mit dem Vergaser. Ist er rissig, geht ungefilterter Staub direkt auf Kolben und Lager.' });
  anders('motor', 'luftfilter', { nenn: 'Luftfilter im Ansaugdämpfer', d: daempfer, bolts: () => [TOPF], need: () => ['motor.schlauch'], nm: 3, min: 6, preis: 12, hinweis: 'Der schwarze Topf macht das Ansaugen leiser, innen steckt der Filter. Wird er nass, quillt das Papier auf, und der Motor bekommt zu wenig Luft.' });
  S.motor.teile.push(
    { id: 'tank', name: 'Benzintank', wenn: zt, d: tank, need: ['motor.hahn', 'motor.tdeckel'], bolts: [[104, 78], [288, 78]], nm: 10, min: 30, preis: 95, fit: 'code', hinweis: '26 Liter, und er steht höher als der Motor. Das Benzin läuft von selbst hinunter, eine Pumpe gibt es nicht.', tun: { id: 'mischen', label: 'Tank leeren, Gemisch 1:50 einfüllen', min: 20, immer: 1, kosten: 34, danach: 'Im Tank ist frisches Gemisch: auf fünfzig Teile Benzin ein Teil Zweitaktöl.' } },
    { id: 'tdeckel', name: 'Tankdeckel mit Belüftung', wenn: zt, d: tankdeckel, min: 1, preis: 11, fit: 'code', lager: 1, klein: 1, hinweis: 'Durch das kleine Loch strömt Luft nach, während das Benzin unten hinausläuft.', tun: { id: 'freimachen', label: 'Belüftungsloch freimachen', min: 5, immer: 1, tool: 'kompri', danach: 'Durch das Loch lässt sich wieder frei blasen.' } },
    { id: 'hahn', name: 'Benzinhahn mit Wassersack', wenn: zt, d: hahn, need: ['motor.bschlauch'], bolts: [HAHN], nm: 8, min: 15, preis: 28, fit: 'code', hinweis: 'Zu, Auf, Reserve. In den letzten vier Litern steht das hohe Rohr im Trockenen, dann schaltet man um. Unten im Glas sammelt sich Wasser, denn es ist schwerer als Benzin.', tun: { id: 'reinigen', label: 'Wassersack und beide Siebe reinigen', min: 12, kosten: 3, lose: 1, stoff: 'reiniger', danach: 'Beide Siebe sind sauber, die Korkdichtung ist neu.' } },
    { id: 'bschlauch', name: 'Benzinschlauch', wenn: zt, d: benzinschlauch, min: 3, preis: 4, fit: 'mm', lager: 1, norm: 1, klein: 1, hinweis: 'Vor dem Abziehen den Hahn zudrehen, sonst läuft der Tank leer.' });

  // ---------- Lüfter und Keilriemen, von der Riemenseite ----------
  /* Man steht rechts neben dem Auto, vorn ist im Bild also rechts. Ein einziger Keilriemen treibt Lüfter und Lichtmaschine.
     Der Lüfter sitzt vor den Zylindern und bläst die Luft der Länge nach durch das Kühlluftgehäuse. Reißt der Riemen, geht die Ladelampe an, und im selben Moment fehlt die Kühlung. */
  const FAN = [148, 132], LIMA = [284, 226], KURBEL = [152, 314], RF = 27, RS = 21, RK = 41;
  /** Riemen außen um mehrere Scheiben [x, y, Halbmesser], im Uhrzeigersinn aufgezählt */
  function band(kreise) {
    const n = kreise.length, u = kreise.map(([x, y, r], i) => { const [a, b, q] = kreise[(i + 1) % n], dx = a - x, dy = b - y, l = Math.hypot(dx, dy), s = (r - q) / l, k = Math.sqrt(1 - s * s); return [dy / l * k + dx / l * s, -dx / l * k + dy / l * s]; });
    return kreise.map(([x, y, r], i) => { const p = u[(i + n - 1) % n], q = u[i]; return `${i ? 'L' : 'M'}${z(x + r * p[0])} ${z(y + r * p[1])}A${r} ${r} 0 0 1 ${z(x + r * q[0])} ${z(y + r * q[1])}`; }).join('') + 'Z';
  }
  const riemenweg = (v = 0) => band([[...FAN, RF - 2], [LIMA[0], LIMA[1] - v, RS - 2], [...KURBEL, RK - 3]]);
  const keilriemen = () => { const d = riemenweg(); return `<path d="${d}" fill="none" stroke="${O}" stroke-width="12"/><path d="${d}" fill="none" stroke="#30383c" stroke-width="9"/><path d="${d}" fill="none" stroke="#6b767a" stroke-width="1.6" opacity=".7"/>`; };
  const rillen = (x, y, r, f = STAHL) => disc(x, y, r, '#30383c') + disc(x, y, z(r * .88), f) + ring(x, y, z(r * .72), 1.4, 'rgba(0,0,0,.3)');
  function lueftergrund(c, j) {
    const seite = lack(c, j, .62), offen = weg(j, 'geblaese.kasten'), rahmen = '#4b575c';
    return grund('#454e4c') + P('M-6 -6H366V34Q250 18 180 18T-6 40Z', seite) + L('M-6 40Q110 18 180 18T366 34', lack(c, j, .82), 4) + box(-6, 374, 372, 34, 0, rahmen) + L('M-6 380H366', '#6d7a7e', 3)
      + P('M84 258H222L252 288V346Q252 366 232 366H76Q58 366 58 346V288Z', ALU) + wieder(4, (i) => L(`M${76 + i * 9} ${296 + i * 4}V352`, '#8b969b', 2.6)) + [[72, 300], [238, 300], [72, 352], [238, 352]].map(([x, y]) => schraube(x, y, 4.4)).join('') // Kurbelgehäuse
      + (offen ? (weg(j, 'kopf.zyl2') ? disc(148, 252, 30, LOCH) : box(98, 96, 100, 162, 5, '#7c878b') + wieder(13, (i) => L(`M92 ${104 + i * 11.6}h112`, i % 2 ? '#59646a' : '#c6ced1', 3))) + (weg(j, 'kopf.kopf') ? '' : box(102, 62, 92, 38, 8, ALU) + wieder(4, (i) => L(`M98 ${70 + i * 8}h100`, '#8b969b', 2.4))) + disc(148, 258, 8, STAHL) : '')
      + P('M236 292L262 262L300 268L304 284L254 314Z', GUSS) + schraube(262, 288, 4.6) + schraube(292, 276, 4.6) // Halter der Lichtmaschine
      + (weg(j, 'geblaese.kscheibe') ? disc(...KURBEL, 25, ALU) + (weg(j, 'geblaese.wdr') ? disc(...KURBEL, 20, LOCH) : '') + disc(...KURBEL, 11, STAHL) : '');
  }
  const kasten = () => P('M52 74Q52 48 78 48H218Q246 48 246 76V252L236 262H62L52 252Z', BLECH) + L('M62 92V244', '#fff', 2.4, .14) + L('M66 60H226', '#fff', 2.4, .18) + [[62, 62], [236, 62], [62, 160], [236, 160], [70, 252], [228, 252]].map(([x, y]) => schraube(x, y, 3.6)).join('') + disc(...FAN, 79, '#1b1f21') + ring(...FAN, 80, 4, '#59646a');
  const leitblech = () => P('M50 70Q22 76 16 110V214Q20 244 50 250Z', '#3a4246') + L('M42 84Q28 92 26 116V208Q30 228 42 236', '#fff', 2, .18) + [90, 230].map((y) => schraube(43, y, 3.6)).join('');
  const laufrad = () => disc(...FAN, 74, '#59646a') + rays(...FAN, 9, () => '<path d="M-9 -26L-3 -70Q16 -72 25 -62L11 -24Z" fill="#8b969b" stroke="#23282b" stroke-width="1.6"/><path d="M0 -66Q12 -67 20 -61" fill="none" stroke="#dfe5e7" stroke-width="1.6" opacity=".7"/>') + ring(...FAN, 74, 3, '#30383c') + rillen(...FAN, RF) + disc(...FAN, 10, '#8b969b') + ring(...FAN, 10, 1.6, '#23282b') + disc(...FAN, 4, LOCH, 1);
  const luefterrad = () => laufrad() + box(FAN[0] - 88, FAN[1] + 34, 18, 26, 3, STAHL) + schraube(FAN[0] - 79, FAN[1] + 47, 4.4);
  const LUEFTERBOLZEN = [[FAN[0] - 79, FAN[1] + 47], FAN];
  const kscheibe = () => rillen(...KURBEL, RK) + rays(...KURBEL, 4, () => '<ellipse cy="-24" rx="7" ry="5" fill="#59646a" stroke="#23282b" stroke-width="1.2"/>') + [[-90, '#c23a2d'], [84, '#f2b632'], [96, '#f2b632']].map(([g, f]) => { const a = g / 57.3; return L(`M${z(KURBEL[0] + Math.cos(a) * (RK - 7))} ${z(KURBEL[1] + Math.sin(a) * (RK - 7))}L${z(KURBEL[0] + Math.cos(a) * (RK + 1))} ${z(KURBEL[1] + Math.sin(a) * (RK + 1))}`, f, 3.4); }).join('') + sechseck(...KURBEL, 13);
  const dichtring = () => disc(...KURBEL, 23, '#2a2f32') + ring(...KURBEL, 19, 2.4, '#8b969b') + disc(...KURBEL, 11, STAHL);
  /** Unterbrechergehäuse vor der Riemenscheibe, zerlegt wird es in seiner eigenen Baugruppe */
  const unterbrecher = (c, j) => (weg(j, 'zvert.platte') ? '' : disc(...KURBEL, 25, ALU) + (weg(j, 'zvert.deckel') ? disc(...KURBEL, 20, '#8b969b') + box(KURBEL[0] + 5, KURBEL[1] - 5, 11, 8, 2, '#c9853f') + box(KURBEL[0] - 16, KURBEL[1] - 3, 11, 8, 2, '#c9853f') + disc(...KURBEL, 5, STAHL) : disc(...KURBEL, 21, NACHT) + ring(...KURBEL, 15, 1.6, '#4a5458')) + hose(`M${KURBEL[0] - 22} ${KURBEL[1] + 8}Q100 346 66 342T-6 350`, 5, '#3f8a4c'));
  const lichtmaschine = () => { const [x, y] = LIMA; return P(`M${x - 42} ${y + 50}L${x - 24} ${y + 24}L${x + 24} ${y + 24}L${x + 20} ${y + 54}Z`, '#8b969b') + disc(x, y, 47, '#8b969b') + rays(x, y, 10, () => '<path d="M-6 -42a42 42 0 0 1 12 0l-2 12a30 30 0 0 0 -8 0z" fill="#1b1f21" stroke="#23282b" stroke-width="1.2"/>') + ring(x, y, 46, 3, '#c6ced1') + rillen(x, y, RS) + sechseck(x, y, 8) + schraube(x + 14, y + 47, 4.6) + schraube(x - 30, y + 45, 4.6) + box(x + 30, y - 52, 22, 15, 3, NACHT) + L(`M${x + 44} ${y - 52}Q${x + 56} ${y - 84} ${x + 86} ${y - 92}`, '#a5342a', 4); };
  const reiheg = eigeneTeile('geblaese', [
    { id: 'wdr', name: 'Wellendichtring auf der Riemenseite', d: dichtring, need: ['geblaese.kscheibe'], min: 20, preis: 7, fit: 'fin', lager: 1, tool: 'eintreiber', hinweis: 'Beim Zweitakter muss das Kurbelgehäuse dicht sein wie eine Pumpe. Ist dieser Ring hart, saugt der Motor hier falsche Luft und läuft zu mager.' },
  ], ['kasten', 'bleche', 'rad', 'kscheibe', 'riemen', 'lima']);
  szene(S.geblaese, { bg: lueftergrund, ebene: { vor: 'lima', d: unterbrecher }, name: () => 'Lüfter & Keilriemen', ort: (c) => (zt(c) ? ['Lüfter & Riemen', 'Lüfter'] : ''), ordnung: (l) => ['wdr', ...reiheg(l).map((t) => t.id).filter((id) => id !== 'wdr')].map((id) => l.find((t) => t.id === id)) });
  anders('geblaese', 'kasten', { nenn: 'Kühlluftgehäuse', d: kasten, need: () => ['geblaese.rad', 'geblaese.riemen', 'motor.kerze1', 'motor.kerze2'], bolts: () => [[62, 62], [236, 62], [62, 160], [236, 160], [70, 252], [228, 252]], nm: 5, min: 25, preis: 58, hinweis: 'Viele kleine Schrauben halten es. Ohne dieses Blech bläst der Lüfter an den Zylindern vorbei.', tun: { danach: (c) => (zt(c) ? 'Laub und Ölstaub sind heraus, zwischen allen Rippen sieht man wieder durch.' : 'Zwischen den Rippen sieht man wieder durch.') } });
  anders('geblaese', 'bleche', { nenn: 'Hinteres Leitblech', d: leitblech, need: () => [], bolts: () => [[43, 90], [43, 230]], min: 8, preis: 12, hinweis: 'Es lenkt die Luft um den hinteren Teil der Zylinder. Fehlt es, bleibt die Rückseite heiß, und der Zylinder verzieht sich.' });
  anders('geblaese', 'rad', { nenn: 'Axiallüfter mit Lager', d: luefterrad, need: () => [], bolts: () => LUEFTERBOLZEN, nm: 10, min: 20, preis: 72, toolrein: '', hinweis: 'Ein Spannband und eine lange Schraube halten ihn, sein Zapfen steckt im Kurbelgehäuse. Der Keilriemen läuft um seine Nabe, darum muss er für einen neuen Riemen heraus.' });
  anders('geblaese', 'kscheibe', { d: kscheibe, need: () => ['geblaese.riemen', 'zvert.platte'], nm: 60, min: 25, tool: 'abzieher', preis: 34, hinweis: 'Aufgepresst und mit einer Mutter gesichert. Ihre Kerben zeigen den Zündzeitpunkt: eine für Zylinder 1, zwei dicht nebeneinander für Zylinder 2.', tun: { id: 'loesen', label: 'Kriechöl in beide Kerzenlöcher, Motor vorsichtig losdrehen', min: 40, immer: 1, wenn: zt, offen: ['motor.kerze1', 'motor.kerze2'], stoff: 'reiniger', danach: 'Ein paar Grad hin, ein paar Grad her, mit viel Geduld. Er dreht wieder.' } });
  anders('geblaese', 'riemen', { d: keilriemen, need: () => ['geblaese.lima', 'geblaese.rad'], min: 8, preis: 8, hinweis: '1.000 Millimeter lang, und an ihm hängt alles: Kühlung und Strom. Zum Spannen drückt man die Lichtmaschine mit einem Hebel hinunter.' });
  anders('geblaese', 'lima', { nenn: 'Drehstromlichtmaschine', d: lichtmaschine, need: () => ['strom.batterie'], bolts: () => [[LIMA[0] + 14, LIMA[1] + 47], [LIMA[0] - 30, LIMA[1] + 45]], nm: 25, min: 20, preis: 128, hinweis: 'Seit dem Umstieg auf 12 Volt liefert sie 42 Ampere, dreimal so viel wie die alte. Der Motor hat dafür extra einen neuen Halter bekommen.' });
  S.geblaese.teile.find((t) => t.id === 'riemen').tun = { id: 'spannen', label: 'Keilriemen spannen', min: 10, wenn: zt, danach: 'In der Mitte gibt er 12 mm nach, und die Schrauben der Lichtmaschine sind fest.' };

  // ---------- Unterbrecher ----------
  /* Die Kurbelwelle dreht einen Nocken mit nur einer Spitze. Zweimal je Umdrehung drückt sie einen Kontakt auf, einmal den linken, eine halbe Umdrehung später den rechten.
     Jeder Zylinder hat also seine eigene kleine Zündanlage: Kontakt, Kondensator, Spule, Kabel. Fällt eine aus, läuft er auf dem anderen Zylinder heim. */
  const UB = [180, 192];
  const [UX, UY] = UB;
  function ubgrund(c, j) {
    const seite = lack(c, j, .62);
    return grund('#39423f') + P('M-6 -6H366V60Q300 24 180 24T-6 66Z', seite) + L('M-6 66Q60 24 180 24T366 60', lack(c, j, .82), 5) + box(-6, 372, 372, 34, 0, '#4b575c')
      + (weg(j, 'geblaese.kscheibe') ? disc(UX, UY, 60, ALU) + disc(UX, UY, 24, '#2a2f32') : disc(UX, UY, 158, '#30383c') + disc(UX, UY, 147, '#8b969b') + ring(UX, UY, 138, 2, 'rgba(0,0,0,.3)') + L(`M${UX} ${UY - 146}v14`, '#c23a2d', 5)) + disc(UX, UY, 17, STAHL) + disc(UX, UY, 6, LOCH);
  }
  const PLATTE = 124, LOECHER = [[-80, 82], [80, -82], [0, 116]];
  /** Gehäuse mit Grundplatte. Durch drei Langlöcher lässt sie sich verdrehen, das verschiebt die Zündung für beide Zylinder. */
  const platte = () => disc(UX, UY, PLATTE + 10, ALU) + disc(UX, UY, PLATTE, '#8b969b') + ring(UX, UY, PLATTE - 6, 1.6, 'rgba(0,0,0,.3)') + disc(UX, UY, 40, '#59646a') + LOECHER.map(([a, b]) => { const w = Math.atan2(b, a) * 57.3 + 90; return `<g transform="translate(${UX + a} ${UY + b}) rotate(${z(w)})">${box(-13, -5.500, 26, 11, 5.500, LOCH)}</g>` + schraube(UX + a, UY + b, 5.400); }).join('');
  /** Nocken mit einer Spitze, dahinter die Fliehgewichte. w = Verdrehung in Grad, schlag = so weit steht er schief */
  const nockenbild = (w = 0, schlag = 0) => [30, 210].map((g) => `<g transform="translate(${UX} ${UY}) rotate(${g})">${P('M-32 -8Q-30 -35 0 -37Q16 -37 20 -29Q0 -27 -12 -16Z', '#6b767a')}</g>`).join('') + `<g transform="translate(${z(UX + schlag)} ${UY}) rotate(${w})"><path d="M-21 0A21 21 0 1 0 21 0Q21 -10 9 -25Q0 -34 -9 -25Q-21 -10 -21 0Z" fill="url(#mStahl)" stroke="${O}" stroke-width="1.8"/></g>` + sechseck(z(UX + schlag), UY, 10) + disc(z(UX + schlag), UY, 3.6, '#59646a', 1);
  /** Ein Kontaktsatz. s = 1 rechts (Zylinder 1), -1 links (Zylinder 2). spalt im Bild, farbe der Kontakte */
  const kontakt = (s, spalt = 1, farbe = '#dfe5e7') => `<g transform="translate(${UX} ${UY}) scale(${s} 1)">${P('M44 -56L96 -66L104 -46L66 -34L62 -14L46 -12Z', '#aab4b8')}${L('M80 -56l14 -3', LOCH, 6)}${schraube(72, -48, 5)}${box(50, -20, 13, 14, 2, STAHL)}${box(52, -7, 9, 5, 1, farbe)}${`<g transform="translate(0 ${z(spalt)})">${box(52, -2, 9, 5, 1, farbe)}${P('M48 3H64L100 26Q106 30 102 36L94 40L58 18L46 14Z', '#c9853f')}</g>`}${P('M28 -6L48 2L46 13L30 8Q24 0 28 -6Z', '#5f4632')}${disc(96, 34, 8, STAHL)}${disc(96, 34, 3.4, '#59646a', 1)}${L('M100 32Q116 10 92 -10', '#c6ced1', 3)}</g>`;
  const schienen = () => [1, -1].map((s) => `<g transform="translate(${UX} ${UY}) scale(${s} 1)">${L('M98 24Q120 -20 104 -70L62 -104', O, 8)}${L('M98 24Q120 -20 104 -70L62 -104', '#c98a4a', 5)}${schraube(62, -104, 4.6)}</g>` + L(`M${UX + s * 62} ${UY - 104}Q${UX + s * 74} 60 ${UX + s * 120} 36`, O, 6) + L(`M${UX + s * 62} ${UY - 104}Q${UX + s * 74} 60 ${UX + s * 120} 36`, s > 0 ? '#3f8a4c' : '#c9c04a', 3.6)).join('');
  const kondensator = (n) => { const x = n === 1 ? 262 : 98; return hose(`M${x} 334Q${x} 318 ${n === 1 ? 278 : 82} 236`, 4, '#1f2426') + box(x - 15, 332, 30, 50, 9, STAHL) + box(x - 23, 346, 46, 10, 2, '#8b969b') + schraube(x + 19, 351, 4) + T(x, 375, n, 15, '#23282b'); };
  const deckel = () => disc(UX, UY, PLATTE + 8, NACHT) + ring(UX, UY, PLATTE - 8, 3, '#3a4246') + `<path d="M${UX - 92} ${UY - 40}A100 100 0 0 1 ${UX - 20} ${UY - 98}" fill="none" stroke="#fff" stroke-width="5" opacity=".2" stroke-linecap="round"/>` + [[-1, 0], [1, 0]].map(([a]) => box(UX + a * (PLATTE + 1) - 8, UY - 18, 16, 36, 4, STAHL)).join('') + T(UX, UY + 6, 'Unterbrecher', 17, '#8d979b');
  const radkasten = (c, j) => { const f = lack(c, j, .74); return P('M22 62Q24 34 52 34H308Q336 34 338 62V356H22Z', f) + L('M34 66Q36 46 56 46H304Q324 46 326 66V346H34Z', NACHT, 5) + wieder(5, (i) => L(`M66 ${96 + i * 50}Q180 ${76 + i * 50} 294 ${96 + i * 50}`, lack(c, j, .56), 5)) + [[44, 56], [316, 56], [44, 336], [316, 336]].map(([x, y]) => schraube(x, y, 5)).join('') + T(180, 204, 'Rad vorn rechts, Radkasten', 16, '#23282b'); };
  const reihez = eigeneTeile('zvert', [
    { id: 'platte', name: 'Unterbrechergehäuse mit Grundplatte', d: platte, need: ['zvert.deckel', 'zvert.nocken', 'zvert.kontakt1', 'zvert.kontakt2', 'zvert.schiene', 'zvert.kond1', 'zvert.kond2'], bolts: LOECHER.map(([a, b]) => [UX + a, UY + b]), nm: 5, min: 15, preis: 46, fit: 'code', hinweis: 'Drei Schrauben in Langlöchern. Dreht man die Platte, zünden beide Zylinder früher oder später.', tun: { id: 'zeit', label: 'Zündzeitpunkt für beide Zylinder einstellen', min: 25, immer: 1, tool: 'messuhr', danach: 'Beide Kontakte öffnen genau 21° vor dem oberen Totpunkt.' } },
    { id: 'nocken', name: 'Nocken mit Fliehkraftversteller', d: (c, j) => Trabant.nockenteil(j), need: ['zvert.kontakt1', 'zvert.kontakt2'], bolts: [UB], nm: 12, min: 12, preis: 38, fit: 'code', hinweis: 'Je schneller der Motor dreht, desto weiter verdrehen die Gewichte den Nocken nach früh. Er lässt sich auch um 180 Grad verkehrt aufstecken, dann springt der Motor nicht an.', tun: { id: 'richten', label: 'Nocken richtig aufsetzen und gerade richten', min: 12, immer: 1, tool: 'messuhr', danach: 'Seine Spitze steht dort, wo sie hingehört, und die Messuhr zeigt nur noch 0,02 mm Schlag.' } },
    { id: 'kond1', name: 'Kondensator Zylinder 1', d: () => kondensator(1), bolts: [[281, 351]], nm: 2, min: 5, preis: 8, fit: 'code', lager: 1, hinweis: 'Er schluckt den Strom, der beim Öffnen sonst als Funke am Kontakt überspringt. 0,22 Mikrofarad.' },
    { id: 'kond2', name: 'Kondensator Zylinder 2', d: () => kondensator(2), bolts: [[117, 351]], nm: 2, min: 5, preis: 8, fit: 'code', lager: 1, hinweis: 'Beide sind gleich und lassen sich zum Prüfen gegeneinander tauschen.' },
    { id: 'kontakt1', name: 'Unterbrecherkontakt Zylinder 1', d: (c, j) => Trabant.kontaktbild(1, j), need: ['zvert.deckel', 'zvert.schiene'], bolts: [[UX + 72, UY - 48]], nm: 2, min: 10, preis: 9, fit: 'code', lager: 1, hinweis: 'Der rechte gehört zu Zylinder 1, am grünen Kabel. Er wird öfter ölig als der andere.', tun: { id: 'abstand', label: 'Kontakt säubern, Abstand einstellen', min: 10, tool: 'lineal', immer: 1, danach: 'Auf der Nockenspitze passt die Lehre mit 0,40 mm saugend hindurch.' } },
    { id: 'kontakt2', name: 'Unterbrecherkontakt Zylinder 2', d: (c, j) => Trabant.kontaktbild(2, j), need: ['zvert.deckel', 'zvert.schiene'], bolts: [[UX - 72, UY - 48]], nm: 2, min: 10, preis: 9, fit: 'code', lager: 1, hinweis: 'Der linke gehört zu Zylinder 2. Er sitzt auf einer eigenen kleinen Platte mit Exzenterschraube, damit man ihn einzeln nachstellen kann.', tun: { id: 'abstand', label: 'Kontakt säubern, Abstand einstellen', min: 10, tool: 'lineal', immer: 1, danach: 'Auf der Nockenspitze passt die Lehre mit 0,40 mm saugend hindurch.' } },
    { id: 'schiene', name: 'Stromschienen mit Kabeln (Paar)', d: schienen, need: ['zvert.deckel'], bolts: [[UX + 62, UY - 104], [UX - 62, UY - 104]], nm: 2, min: 8, preis: 7, fit: 'code', lager: 1, hinweis: 'Dünne Streifen aus Kupferblech. Sie federn bei jeder Zündung mit und brechen gern genau an der Biegung.' },
    { id: 'deckel', name: 'Deckel vom Unterbrecher', d: deckel, need: ['zvert.radkasten'], min: 2, preis: 6, fit: 'code', lager: 1, klein: 1, hinweis: 'Zwei Klammern halten ihn. Er muss dicht sein, denn das Rad schleudert genau hierher das Wasser.' },
    { id: 'radkasten', name: 'Rad vorn rechts und Klappe im Radkasten', d: radkasten, bolts: [[44, 56], [316, 56], [44, 336], [316, 336]], nm: 6, min: 12, preis: 0, hinweis: 'Von oben kommt man an den Unterbrecher nicht heran. Der Weg führt durch den Radkasten.' },
  ]);
  szene(S.zvert, { bg: ubgrund, ordnung: reihez, name: () => 'Unterbrecher', ort: (c) => (zt(c) ? ['Unter\u00adbrecher', 'Kontakte'] : '') });

  // ---------- Vergaser auf der Werkbank ----------
  /* Im Schnitt gezeichnet: Oben strömt die Luft waagrecht von rechts nach links, darunter hängt die Schwimmerkammer.
     Die Zahl auf einer Düse ist ihr Durchmesser in Hundertstel Millimetern. */
  function vergasgrund(c, j) {
    return grund('#b9bfba') + box(-10, 344, 380, 70, 4, '#8a6d4a') + L('M0 356H360M0 378H360', '#6f5537', 2, .6)
      + P('M40 70H318V166H262V190H98V166H40Z', '#a9b3b7') + `<path d="M40 88H150Q176 88 186 98T214 108Q240 108 262 92T318 86V152Q288 152 262 144T214 132Q190 132 180 142T150 152H40Z" fill="#e3e7dc" stroke="${O}" stroke-width="1.4"/>` + box(28, 62, 14, 112, 3, '#8b969b') + [76, 160].map((y) => schraube(35, y, 4)).join('')
      + L('M206 190V134', '#59646a', 9) + L('M206 190V134', BENZIN, 5) + L('M128 190V162H112V152', '#59646a', 7) + L('M128 190V162H112V152', BENZIN, 3.6) // Steigrohr zum Lufttrichter und Kanal für den Leerlauf
      + T(300, 60, 'Luft', 13, '#46525a') + L('M330 120H296M306 110L294 120L306 130', '#3d5f7d', 4) + T(20, 60, 'Motor', 13, '#46525a', 'start');
  }
  const vwanne = () => `<path d="M96 192H266V304Q266 324 246 324H116Q96 324 96 304Z" fill="#a9b3b7" fill-opacity=".55" stroke="${O}" stroke-width="1.8"/><path d="M106 228H256V302Q256 314 244 314H118Q106 314 106 302Z" fill="${BENZIN}" fill-opacity=".5"/>` + box(90, 184, 182, 9, 2, '#d8cdb4') + [[104, 200], [258, 200]].map(([x, y]) => schraube(x, y, 4.4)).join('') + sechseck(180, 326, 9, MESSING);
  const vschwimmer = () => box(148, 212, 92, 40, 14, '#d9c79a') + L('M160 222H226', '#fff', 2.4, .5) + L('M150 230Q138 228 132 212', MESSING, 4) + disc(130, 210, 4, STAHL);
  const vnadel = () => box(116, 176, 24, 18, 3, MESSING) + P('M121 194h14l-4 12h-6z', STAHL, 1.2) + hose('M116 184H66Q46 184 44 210V238', 6, '#7a6a3a');
  const vhaupt = () => box(196, 262, 20, 30, 3, MESSING) + L('M206 262V194', O, 9) + L('M206 262V194', MESSING, 6) + L('M200 286h12', O, 2) + T(238, 288, '115', 14, '#23282b');
  const vleer = () => box(120, 256, 16, 26, 3, MESSING) + L('M128 256V194', O, 7) + L('M128 256V194', MESSING, 4.4) + L('M123 277h10', O, 2) + T(104, 286, '45', 14, '#23282b');
  const vstarter = () => box(150, 30, 58, 48, 6, ALU) + box(166, 12, 26, 20, 4, '#8b969b') + L('M179 12Q178 -4 150 -10', '#c6ced1', 3.4) + box(172, 42, 14, 40, 3, MESSING) + T(230, 52, 'Starter', 13, '#46525a') + schraube(158, 70, 3.6) + schraube(200, 70, 3.6);
  const vstart = () => box(238, 256, 16, 24, 3, MESSING) + L('M243 274h7', O, 2) + T(278, 276, '120', 14, '#23282b');
  const vklappe = () => `<g transform="rotate(-18 92 120)">${box(89, 86, 6, 68, 2, MESSING)}</g>` + disc(92, 120, 7, STAHL) + L('M92 120L70 40', O, 8) + L('M92 120L70 40', '#c6ced1', 5) + disc(70, 40, 5, STAHL);
  const reihev = eigeneTeile('vergas', [
    { id: 'klappe', name: 'Drosselklappe mit Welle', d: vklappe, need: ['motor.vergaser'], bolts: [[92, 120]], nm: 2, min: 40, preis: 16, fit: 'code', hinweis: 'Ist die Welle ausgeschlagen, saugt der Motor an ihr vorbei falsche Luft. Der Leerlauf bleibt dann nie gleich.' },
    { id: 'starter', name: 'Startvergaser mit Schieber', d: vstarter, need: ['motor.vergaser'], bolts: [[158, 70], [200, 70]], nm: 2, min: 12, preis: 21, fit: 'code', hinweis: 'Ein zweiter kleiner Vergaser nur für den Kaltstart. Schließt sein Schieber nicht ganz, läuft er immer mit, und der Verbrauch steigt auf 20 Liter.', tun: { id: 'einschleifen', label: 'Schieber einschleifen, Zug mit 2 mm Spiel einhängen', min: 20, immer: 1, stoff: 'reiniger', danach: 'Der Schieber liegt rundum an, und der Zug hat wieder etwas Luft.' } },
    { id: 'nadel', name: 'Schwimmernadelventil', d: vnadel, need: ['vergas.wanne', 'vergas.schwimmer'], min: 6, preis: 9, fit: 'code', lager: 1, tool: '', hinweis: 'Es sperrt den Zulauf, sobald die Kammer voll ist. Klemmt es, läuft der Motor über.' },
    { id: 'hduese', name: 'Hauptdüse', d: vhaupt, need: ['vergas.wanne'], min: 5, preis: 4, fit: 'code', lager: 1, hinweis: 'Durch sie kommt das Benzin bei der Fahrt. Nie mit Draht hineinfahren, das weitet sie.', tun: { id: 'ausblasen', label: 'Mit Luft ausblasen', min: 6, lose: 1, tool: 'kompri', danach: 'Durch die Bohrung sieht man wieder das Licht.' } },
    { id: 'lduese', name: 'Leerlaufdüse', d: vleer, need: ['vergas.wanne'], min: 5, preis: 4, fit: 'code', lager: 1, hinweis: 'Das kleinste Loch im ganzen Auto, nicht einmal ein halber Millimeter.', tun: { id: 'ausblasen', label: 'Mit Luft ausblasen', min: 6, lose: 1, tool: 'kompri', danach: 'Durch die Bohrung sieht man wieder das Licht.' } },
    { id: 'sduese', name: 'Starterdüse', d: vstart, need: ['vergas.wanne'], min: 5, preis: 4, fit: 'code', lager: 1, hinweis: 'Sie versorgt nur den Startvergaser. Sie passt auch ins Gewinde der Leerlaufdüse, und genau so werden die beiden vertauscht.', tun: { id: 'einsortieren', label: 'Beide kleinen Düsen nach ihrer Zahl einsetzen', min: 4, lose: 1, offen: ['vergas.lduese'], danach: 'Die 45 sitzt beim Leerlauf, die 120 beim Startvergaser.' } },
    { id: 'schwimmer', name: 'Schwimmer', d: vschwimmer, need: ['vergas.wanne'], min: 5, preis: 11, fit: 'code', hinweis: 'Er hebt sich mit dem Benzin und drückt die Nadel zu. Der Stand muss auf 26 Millimeter stimmen.', tun: { id: 'stand', label: 'Schwimmerstand einstellen', min: 12, immer: 1, danach: 'Das Benzin steht 26 mm unter der Kante.' } },
    { id: 'wanne', name: 'Schwimmerkammer mit Dichtung', d: vwanne, need: ['motor.vergaser'], bolts: [[104, 200], [258, 200]], nm: 3, min: 6, preis: 5, fit: 'code', lager: 1, klein: 1, hinweis: 'Gerechnet wird nur die Dichtung. Unten sammelt sich, was die Siebe durchlassen.' },
  ]);
  szene(S.vergas, { bg: vergasgrund, ordnung: reihev });

  // ---------- Köpfe, Zylinder und Kolben, von vorn ----------
  /* Das Gemisch kommt nicht durch Ventile, sondern durch Fenster in der Zylinderwand. Der Kolben gibt sie frei und verschließt sie wieder. Darum dürfen sich die Kolbenringe nie verdrehen:
     Ein Stift hält jeden an seinem Platz, sonst hakt sein Stoß in einem Fenster ein und bricht. */
  const ZX = { 1: 250, 2: 110 }, KOLBENY = { 1: 152, 2: 190 };
  function kopfgrund(c, j) {
    const seite = lack(c, j, .62), frei = (n) => weg(j, `kopf.zyl${n}`);
    return grund('#454e4c') + P('M-6 -6H20V406H-6Z', seite) + P('M366 -6H344V406H366Z', seite) + P('M34 268H326V336Q326 352 310 352H50Q34 352 34 336Z', ALU) + L('M34 306H326', O, 1.8, .55) + wieder(7, (i) => schraube(58 + i * 40.600, 306, 3.8))
      + box(326, 280, 40, 62, 4, '#8b969b') + box(-6, 284, 40, 54, 6, '#8b969b') + [1, 2].map((n) => box(ZX[n] - 44, 258, 88, 12, 3, '#8b969b') + (frei(n) ? `<ellipse cx="${ZX[n]}" cy="262" rx="33" ry="7" fill="${LOCH}" stroke="${O}" stroke-width="1.4"/>` + (weg(j, `kopf.kolben${n}`) ? `<g transform="rotate(${n === 1 ? 5 : -5} ${ZX[n]} 300)">${box(ZX[n] - 7, 196, 14, 70, 4, STAHL)}${disc(ZX[n], 196, 13, STAHL)}${disc(ZX[n], 196, 7.500, LOCH, 1.200)}</g>` : box(ZX[n] - 7, KOLBENY[n] + 40, 14, z(266 - KOLBENY[n] - 40), 4, STAHL)) : '')).join('')
      + (weg(j, 'abgas.kruemmer') ? '' : [1, 2].map((n) => hose(`M${ZX[n]} 210V372`, 24, HEISS)).join('') + box(60, 366, 240, 40, 16, HEISS));
  }
  const kopfbild = () => [1, 2].map((n) => { const x = ZX[n]; return P(`M${x - 50} 96V70Q${x - 50} 52 ${x - 32} 52H${x + 32}Q${x + 50} 52 ${x + 50} 70V96Z`, ALU) + wieder(9, (i) => L(`M${x - 40 + i * 10} 44V${i > 2 && i < 6 ? 62 : 90}`, i % 2 ? '#8b969b' : '#dfe5e7', 3.4)) + disc(x, 60, 9, LOCH) + [-38, 38].map((a) => sechseck(x + a, 80, 6)).join(''); }).join('');
  const KOPFMUTTERN = [1, 2].flatMap((n) => [[ZX[n] - 38, 80], [ZX[n] + 38, 80]]);
  const kopfdichtung = () => [1, 2].map((n) => box(ZX[n] - 48, 96, 96, 6, 2, KUPFER)).join('');
  const topfbild = (n) => { const x = ZX[n]; return box(x - 36, 102, 72, 158, 4, '#8b969b') + wieder(13, (i) => L(`M${x - 50 + (i > 10 ? 6 : 0)} ${110 + i * 11.4}h${i > 10 ? 88 : 100}`, i % 2 ? '#59646a' : '#c6ced1', 4)) + box(x - 26, 190, 52, 34, 5, GUSS) + disc(x, 207, 11, LOCH) + [-19, 19].map((a) => schraube(x + a, 207, 4)).join('') + box(x - 44, 252, 88, 8, 2, GUSS) + [-37, 37].map((a) => sechseck(x + a, 251, 5.400)).join('') + T(x, 178, n, 17, '#23282b'); };
  const fussbild = () => [1, 2].map((n) => box(ZX[n] - 44, 258, 88, 5, 1, '#4a4f50') + L(`M${ZX[n] - 40} 260h80`, '#8d979b', 1)).join('');
  /** Kolben von der Auslassseite. fress = Klemmspuren, ring = Ringe drauf, farbe vom Boden */
  const kolben = (n, ringe = 1, fress = 0, boden = '#8b969b') => { const x = ZX[n], y = KOLBENY[n]; return P(`M${x - 31} ${y + 4}Q${x} ${y - 9} ${x + 31} ${y + 4}V${y + 58}H${x - 31}Z`, ALU) + P(`M${x - 31} ${y + 4}Q${x} ${y - 9} ${x + 31} ${y + 4}V${y + 7}H${x - 31}Z`, boden, 1.200) + [13, 22, 31].map((d) => box(x - 32, y + d, 64, 4.600, 1, ringe ? '#59646a' : LOCH) + (ringe ? L(`M${x + 6 + d / 3} ${y + d}v4.6`, '#f2b632', 2.4) : '')).join('') + disc(x, y + 44, 9, '#59646a') + disc(x, y + 44, 5, LOCH, 1) + (fress ? wieder(4, (i) => L(`M${x - 25 + i * 6} ${y + 38}V${y + 57}`, '#4a3f38', 3)) : '') + P(`M${x + 16} ${y + 50}h10l-5 7z`, O, 0); };
  const ringbild = (c, j) => [1, 2].map((n) => (weg(j, `kopf.zyl${n}`) && da(j, `kopf.kolben${n}`) ? [13, 22, 31].map((d) => box(ZX[n] - 33, KOLBENY[n] + d, 66, 4.6, 1, '#59646a') + L(`M${ZX[n] + 6 + d / 3} ${KOLBENY[n] + d}v4.600`, '#f2b632', 2.4)).join('') + `<rect x="${ZX[n] - 33}" y="${KOLBENY[n] + 8}" width="66" height="32" fill-opacity="0"/>` : '')).join(''); // im Zylinder sieht man sie nicht
  const reihek = eigeneTeile('kopf', [
    { id: 'fuss', name: 'Zylinderfußdichtungen (Paar)', d: fussbild, need: ['kopf.zyl1', 'kopf.zyl2'], min: 6, preis: 3, fit: 'code', lager: 1, norm: 1, klein: 1, hinweis: 'Die graue, graphitierte Seite gehört zum Kurbelgehäuse. Ist sie undicht, zieht der Motor falsche Luft.' },
    { id: 'kolben1', name: 'Kolben mit Bolzen, Zylinder 1', d: (c, j) => Trabant.kolbenbild(1, j), need: ['kopf.zyl1', 'kopf.ringe'], min: 15, preis: 46, fit: 'fin', tool: 'seeger', nass: '', hinweis: 'Zwei Drahtringe halten den Bolzen. Der Kolben hat nur zwei bis drei Hundertstel Millimeter Luft im Zylinder. Kolben und Zylinder tragen Farbpunkte, und die müssen zusammenpassen.', tun: { id: 'glaetten', label: 'Reibstellen an Kolben und Zylinder glätten', min: 35, lose: 1, stoff: 'papier', danach: 'Das verschmierte Aluminium ist herunten, Kolben und Wand fühlen sich wieder glatt an.' } },
    { id: 'kolben2', name: 'Kolben mit Bolzen, Zylinder 2', d: (c, j) => Trabant.kolbenbild(2, j), need: ['kopf.zyl2', 'kopf.ringe'], min: 15, preis: 46, fit: 'fin', tool: 'seeger', nass: '', hinweis: 'Der Pfeil auf dem Boden zeigt zum Auslass. Verkehrt eingebaut hakt der Ringstoß in einem Fenster ein.', tun: { id: 'glaetten', label: 'Reibstellen an Kolben und Zylinder glätten', min: 35, lose: 1, stoff: 'papier', danach: 'Das verschmierte Aluminium ist herunten, Kolben und Wand fühlen sich wieder glatt an.' } },
    { id: 'ringe', name: 'Kolbenringe (Satz)', d: ringbild, need: ['kopf.zyl1', 'kopf.zyl2'], min: 15, preis: 24, fit: 'fin', lager: 1, tool: 'ringzange', hinweis: 'Drei je Kolben. In jeder Nut sitzt ein kleiner Stift, und genau dort muss der Spalt vom Ring liegen.', tun: { id: 'gaengig', label: 'Ringe frei machen, Nuten auskratzen', min: 30, lose: 1, stoff: 'reiniger', danach: 'Alle sechs Ringe federn frei, der Stoß liegt am Stift.' } },
    { id: 'zyl1', name: 'Zylinder 1', d: () => topfbild(1), need: ['kopf.kopf', 'kopf.dichtung', 'abgas.kruemmer'], bolts: [[ZX[1] - 37, 251], [ZX[1] + 37, 251]], nm: 25, min: 15, preis: 88, fit: 'fin', hinweis: 'Ein einzelner Topf aus Grauguss mit Kühlrippen, vier Muttern am Fuß. Innen sieht man die Fenster für Einströmen und Auslass.', tun: { id: 'bohrung', label: 'Auf Übermaß schleifen lassen', min: 15, lose: 1, fremd: 1, kosten: 48, danach: 'Einen Viertelmillimeter weiter und wieder kreisrund. Dazu gehört ein Kolben mit Übermaß.' } },
    { id: 'zyl2', name: 'Zylinder 2', d: () => topfbild(2), need: ['kopf.kopf', 'kopf.dichtung', 'abgas.kruemmer'], bolts: [[ZX[2] - 37, 251], [ZX[2] + 37, 251]], nm: 25, min: 15, preis: 88, fit: 'fin', hinweis: 'Er sitzt gleich hinter dem Lüfter und bekommt die frische Luft. Zylinder 1 bekommt nur noch die vorgewärmte.', tun: { id: 'bohrung', label: 'Auf Übermaß schleifen lassen', min: 15, lose: 1, fremd: 1, kosten: 48, danach: 'Einen Viertelmillimeter weiter und wieder kreisrund. Dazu gehört ein Kolben mit Übermaß.' } },
  ], ['dichtung', 'kopf']);
  szene(S.kopf, { bg: kopfgrund, name: () => 'Zylinder & Kolben', ort: (c) => (zt(c) ? ['Zylinder & Kolben', 'Zylinder'] : ''), ordnung: (l) => { reihek(l); return nach(l, ['fuss', 'kolben1', 'kolben2', 'ringe', 'zyl1', 'zyl2', 'dichtung', 'kopf']); } });
  anders('kopf', 'kopf', { nenn: 'Zylinderköpfe (Paar)', d: kopfbild, need: () => ['geblaese.kasten', 'motor.kerze1', 'motor.kerze2'], bolts: () => KOPFMUTTERN, nm: 38, winkel: undefined, kreuz: 1, innen: 1, min: 20, preis: 76, nass: '', toolrein: '', hinweis: 'Zwei einfache Deckel mit Rippen und einem Loch für die Kerze. Ventile gibt es keine, also auch nichts einzustellen.', tun: { wenn: ((alt) => (c, j) => !zt(c) && (!alt || alt(c, j)))(S.kopf.teile.find((t) => t.id === 'kopf').tun.wenn) } });
  anders('kopf', 'dichtung', { nenn: 'Zylinderkopfdichtungen (Paar)', d: kopfdichtung, need: () => ['kopf.kopf'], min: 4, preis: 6, lager: 1, hinweis: 'Zwei Ringe, innen 82 Millimeter. Ist eine durch, pfeift und zischt es neben der Kerze.' });

  // ---------- Kurbelwelle auf der Werkbank ----------
  /* Beim Zweitakter ist das Kurbelgehäuse zugleich die Pumpe, die das Gemisch in den Zylinder drückt. Jeder Zylinder braucht seine eigene dichte Kammer.
     Zwischen beiden sitzt ein Labyrinthring, an den Enden sitzen Wellendichtringe, und zwei flache Drehschieber öffnen im richtigen Moment den Einlass. */
  const WY = 196;
  function wellengrund(c, j) {
    return grund('#b9bfba') + box(-10, 330, 380, 80, 4, '#8a6d4a') + L('M0 344H360M0 370H360', '#6f5537', 2, .6)
      + P(`M26 ${WY}H334V296Q334 318 312 318H48Q26 318 26 296Z`, ALU) + [1, 2].map((n) => { const x = n === 1 ? 246 : 114; return P(`M${x - 50} ${WY}H${x + 50}V262Q${x + 50} 292 ${x} 292T${x - 50} 262Z`, '#59646a') + P(`M${x - 42} ${WY}H${x + 42}V256Q${x + 42} 282 ${x} 282T${x - 42} 256Z`, '#39423f', 1); }).join('')
      + [40, 180, 320].map((x) => box(x - 12, WY, 24, 26, 3, '#8b969b')).join('') + wieder(6, (i) => schraube(36 + i * 57.600, 308, 4.4)) + T(114, 270, 'Kammer 2', 12, '#aab4b8') + T(246, 270, 'Kammer 1', 12, '#aab4b8');
  }
  const wange = (x) => box(x - 8, WY - 40, 16, 80, 2, STAHL);
  /** Gebaute Kurbelwelle: Zapfen und Wangen sind zusammengepresst, die Pleuel sitzen ungeteilt auf Rollen. Darum tauscht man sie nur komplett. */
  const wellenbild = () => box(4, WY - 9, 352, 18, 4, STAHL) + [[246, -1], [114, 1]].map(([x, s]) => wange(x - 26) + wange(x + 26) + box(x - 20, WY + s * 26 - 9, 40, 18, 4, '#aab4b8') + `<g transform="rotate(${s * 4} ${x} ${WY + s * 26})">${box(x - 8, WY + s * 26 - 118, 16, 104, 5, STAHL)}${disc(x, WY + s * 26 - 126, 16, STAHL)}${disc(x, WY + s * 26 - 126, 9, '#c9a24a', 1.2)}</g>` + disc(x, WY + s * 26, 17, STAHL) + disc(x, WY + s * 26, 10, '#8b969b', 1.2)).join('');
  const hauptlager = () => [[40, 1], [320, 1]].map(([x]) => box(x - 13, WY - 23, 26, 46, 4, '#dfe5e7') + [-14, 0, 14].map((y) => disc(x, WY + y, 5.4, '#8b969b')).join('')).join('');
  const labyrinth = () => box(166, WY - 26, 28, 52, 4, MESSING) + [173, 180, 187].map((x) => L(`M${x} ${WY - 24}v48`, O, 1.6)).join('');
  const drehschieber = () => [[70, '2'], [290, '1']].map(([x, n]) => `<ellipse cx="${x}" cy="${WY}" rx="8" ry="37" fill="#c98a4a" stroke="${O}" stroke-width="1.6"/><path d="M${x - 8} ${WY + 4}a8 37 0 0 0 16 0z" fill="#39423f"/>` + T(x, WY - 44, n, 13, '#23282b')).join('');
  const gehaeuseoberteil = () => P(`M26 ${WY}V96Q26 78 44 78H316Q334 78 334 96V${WY}Z`, ALU) + [246, 114].map((x) => disc(x, 122, 32, LOCH) + ring(x, 122, 34, 3, '#8b969b')).join('') + L(`M34 ${WY - 6}H326`, '#fff', 2, .4) + wieder(6, (i) => schraube(36 + i * 57.600, WY - 12, 4.8)) + box(152, 86, 56, 34, 5, '#8b969b') + disc(180, 103, 10, LOCH);
  const reiheb = eigeneTeile('block', [
    { id: 'hlager', name: 'Hauptlager der Kurbelwelle (Satz)', d: hauptlager, need: ['block.welle'], min: 45, preis: 42, fit: 'code', lager: 1, toolrein: 'presse', hinweis: 'Rollen- und Kugellager, keine Lagerschalen: Mit so wenig Öl käme eine Schale nie aus. Aufgezogen werden sie heiß, bei 100 Grad im Ölbad.' },
    { id: 'schieber', name: 'Drehschieber mit Druckfedern (Paar)', d: drehschieber, need: ['block.welle'], min: 20, preis: 26, fit: 'code', hinweis: 'Dünne Scheiben mit einem Fenster. Sie drehen mit der Welle und öffnen den Einlass genau in dem Moment, in dem unter dem Kolben Unterdruck herrscht.' },
    { id: 'laby', name: 'Labyrinthring in der Mitte', d: labyrinth, need: ['block.welle'], min: 15, preis: 14, fit: 'code', hinweis: 'Er trennt die beiden Kammern, ohne die Welle zu berühren: In seinen Rillen verwirbelt das Gas, statt durchzuströmen.' },
  ], ['welle', 'hdeckel']);
  szene(S.block, { bg: wellengrund, name: () => 'Kurbelwelle', ort: (c) => (zt(c) ? ['Kurbel\u00adwelle', 'Welle'] : ''), ordnung: (l) => { reiheb(l); return nach(l, ['welle', 'hlager', 'schieber', 'laby', 'hdeckel']); } });
  anders('block', 'welle', { nenn: 'Kurbelwelle mit Pleueln', d: wellenbild, need: () => ['block.hdeckel'], bolts: () => [], nm: undefined, min: 25, preis: 245, nass: '', hinweis: 'Sie ist aus einzelnen Stücken zusammengepresst, die Pleuel gehen nicht herunter. Ist ein Lager hin, kommt eine ganze Welle hinein, oder ein Spezialist presst sie auseinander und lagert sie neu.' });
  anders('block', 'hdeckel', { nenn: 'Kurbelgehäuse, obere Hälfte', d: gehaeuseoberteil, need: () => ['heben.motor', 'kopf.kolben1', 'kopf.kolben2', 'geblaese.kscheibe', 'geblaese.wdr', 'kupplung.schwung', 'kupplung.kwring', 'motor.vergaser'], bolts: () => Array.from({ length: 6 }, (_, i) => [36 + i * 57.6, WY - 12]), nm: 23, kreuz: 1, winkel: undefined, min: 40, preis: 165, nass: '', hinweis: 'Zwölf Schrauben halten die Hälften zusammen. Eine Dichtung gibt es nicht, nur einen dünnen Film Dichtlack.' });
  ohne('pleuel'); ohne('oel'); ohne('kuehl');

  // ---------- Der ganze Motorraum von oben ----------
  /* Dieselbe Anordnung wie in „Zündung & Vergaser“, nur kleiner: hinten der Tank, davor Vergaser und Ansaugdämpfer, vorn der Motor unter seinem Kühlluftgehäuse. Karosserie, Batterie und Front zeichnet motorraum.js. */
  const OX = { 1: 186, 2: 124 }, OS = { 1: [35, 62], 2: [35, 112] };
  function oben(c, j) {
    const m = (k) => da(j, `motor.${k}`), g = (k) => da(j, `geblaese.${k}`), motor = da(j, 'heben.motor');
    let s = '';
    // Heizung: vom Kühlluftgehäuse durch den Dämpfer zur Klappe in der Spritzwand
    const rohr = (d, w) => L(d, O, w + 3) + L(d, '#7d8a90', w) + `<path d="${d}" fill="none" stroke="#4a5458" stroke-width="${w}" stroke-dasharray="2 4"/>`;
    s += disc(74, 6, 11, NACHT) + disc(74, 6, 7, LOCH, 1) + (da(j, 'heizung.hdaempfer') ? rohr('M74 66V8', 13) + box(58, 62, 34, 26, 6, '#59646a') + wieder(3, (i) => L(`M66 ${68 + i * 7}h18`, '#3a4448', 2)) : '');
    // Tank an der Spritzwand, darunter der Benzinhahn
    s += m('tank') ? box(96, -4, 164, 46, 9, '#59666b') + L('M98 20H258', '#3f4a4e', 2.4) + L('M108 3H232', '#fff', 2, .25) + (m('tdeckel') ? disc(222, 16, 13, '#2b3235') + L('M215 16H229', '#59646a', 3.4) : disc(222, 16, 11, LOCH) + ring(222, 16, 12, 2, '#8b969b')) : box(100, 0, 156, 38, 7, '#22282b') + [108, 248].map((x) => schraube(x, 36, 3.4)).join('');
    if (m('hahn')) s += box(164, 43, 13, 9, 2, MESSING) + box(163, 52, 15, 14, 5, '#b9c4bd') + L('M177 47h15', O, 5) + L('M177 47h15', '#c6ced1', 3) + disc(194, 47, 4, '#c23a2d', 1);
    if (m('bschlauch')) s += hose('M164 62Q144 62 143 80', 5, '#7a6a3a');
    // Das Schaltrohr läuft vom Armaturenbrett über den Motor nach vorn zum Getriebe
    if (da(j, 'kupplung.seil')) s += L('M274 44V150', O, 8) + L('M274 44V150', '#aab4b8', 5.5) + box(268, 92, 12, 13, 3, GUMMI);
    if (motor) {
      s += box(80, 126, 150, 84, 8, ALU) + box(135, 104, 16, 26, 3, '#8b969b');
      if (da(j, 'abgas.kruemmer')) s += [1, 2].map((n) => hose(`M${OX[n]} 204V224`, 12, HEISS)).join('');
      s += g('kasten') ? P('M84 136Q84 124 96 124H214Q226 124 226 136V206H84Z', BLECH) + L('M92 131H218', '#fff', 1.6, .18) + L('M155 126V204', '#1b2022', 2) + [[91, 138], [91, 198], [219, 138], [219, 198]].map(([x, y]) => schraube(x, y, 2.8)).join('')
        : [1, 2].map((n) => { const x = OX[n]; return da(j, 'kopf.kopf') ? box(x - 24, 134, 48, 64, 8, '#8b969b') + wieder(6, (i) => L(`M${x - 26} ${141 + i * 10}h52`, i % 2 ? '#59646a' : '#c6ced1', 2.2)) + disc(x, 166, 10, ALU) : disc(x, 166, 25, '#8b969b') + disc(x, 166, 20, LOCH); }).join('');
      if (da(j, 'kopf.kopf')) s += [1, 2].map((n) => (m('zkabel') ? '' : disc(OX[n], 166, 11, LOCH) + (m(`kerze${n}`) ? sechseck(OX[n], 166, 7, '#59646a') + disc(OX[n], 166, 4, '#f1f2ee') : ''))).join('');
      if (g('rad')) s += box(60, 128, 22, 76, 6, '#59646a') + wieder(6, (i) => L(`M63 ${136 + i * 12}h16`, '#3a4448', 2.4));
      if (g('lima')) s += box(40, 184, 36, 34, 7, '#8b969b') + wieder(3, (i) => L(`M${49 + i * 9} 188v26`, '#59646a', 2));
      if (g('riemen')) s += box(52, 144, 7, 70, 3, '#1b1f21');
      s += box(24, 198, 18, 22, 5, ALU) + L('M28 202v14', '#fff', 1.6, .4); // Unterbrecher am Ende der Kurbelwelle
      if (da(j, 'heizung.wschlauch')) s += rohr('M96 128Q76 122 75 90', 13);
    } else s += '<rect x="84" y="122" width="146" height="92" rx="9" fill="#39423f" stroke="#f8f9f4" stroke-width="2.4" stroke-dasharray="8 6"/>' + L('M96 204H218', '#59646a', 5);
    if (da(j, 'kupplung.getriebe')) s += P('M230 134H292Q300 134 300 142V204Q300 212 292 212H230Z', ALU) + wieder(4, (i) => L(`M${244 + i * 14} 140V206`, '#8b969b', 2.4));
    if (motor && m('vergaser')) s += box(125, 100, 36, 8, 2, ALU) + box(128, 76, 30, 27, 5, ALU) + disc(158, 90, 8, '#59646a') + disc(143, 86, 7, '#8b969b', 1);
    if (m('schlauch')) s += hose('M160 90Q186 80 210 86', 15, GUMMI) + wieder(4, (i) => L(`M${176 + i * 8} ${77 - i * .4}l1.500 15`, '#3f4a4e', 1.6));
    if (m('luftfilter')) s += disc(238, 88, 30, NACHT) + ring(238, 88, 24, 1.8, '#4a5458') + `<path d="M219 78A21 21 0 0 1 235 67" fill="none" stroke="#fff" stroke-width="2.4" opacity=".25" stroke-linecap="round"/>` + sechseck(238, 88, 5.5);
    [1, 2].forEach((n) => { const [x, y] = OS[n]; if (m(`spule${n}`)) s += box(x - 10, y - 16, 20, 38, 6, '#1f2426') + box(x - 6, y - 22, 12, 8, 3, '#59372a') + box(x - 12, y + 3, 24, 6, 1.5, STAHL) + T(x, y + 19, n, 11); });
    if (m('zkabel')) s += [[1, 'M35 42Q104 26 118 104T186 164'], [2, 'M35 92Q82 86 92 128T124 164']].map(([n, d]) => (m(`spule${n}`) && motor ? L(d, O, 5) + L(d, '#56636a', 3) : '')).join('') + (motor ? [1, 2].map((n) => disc(OX[n], 166, 10, '#1b1f21') + ring(OX[n], 166, 6.5, 1.4, '#4a5458')).join('') : '');
    if (motor && da(j, 'abgas.vtopf')) s += box(76, 218, 186, 20, 9, HEISS) + L('M92 223H246', '#fff', 1.8, .2);
    // Hauptbremszylinder auf der Fahrerseite, ohne Verstärker
    return s + (weg(j, 'hydr.hbz') ? disc(296, 20, 8, LOCH) + disc(296, 20, 3, STAHL, 1) : box(288, 0, 16, 40, 4, ALU) + L('M296 40q-2 14 8 20M290 34q-10 10 -6 26', '#aab4b8', 2.4)) + (da(j, 'hydr.behaelter') ? box(283, 6, 26, 20, 5, '#e9ebe0') + disc(296, 16, 7, '#d9b23c') + L('M291 16h10', O, 1.6) : '');
  }

  window.Trabant = { oben, zt, anders, ohne, szene, eigen, nicht, lack, schraube, sechseck, KX, KY, SPULE, HAHN, VERG, TOPF, FAN, LIMA, KURBEL, RF, RS, RK, riemenweg, keilriemen, laufrad, rillen, luefterrad, kscheibe, lichtmaschine, kasten, leitblech, UB, PLATTE, LOECHER, platte, nockenbild, kontakt, schienen, kondensator, ZX, KOLBENY, kolben, kopfbild, topfbild, kabelweg, spule, band,
    kontaktbild: (n) => kontakt(n === 1 ? 1 : -1), nockenteil: () => nockenbild(), kolbenbild: (n, j) => kolben(n, !(j && j.raus.includes('kopf.ringe'))) }; // trabantpruef.js zeichnet diese drei so, wie der Fehler es verlangt
})();
