/* Der Citroën 2CV6 Club: ein Boxer mit zwei Zylindern vor der Vorderachse, gekühlt von Luft und Öl.
   Zylinder heißen hier links und rechts, so wie man im Auto sitzt. Steht man vor der Haube, ist es umgekehrt: links im Bild liegt der rechte.
   Baugruppen, die es auch anderswo gibt, behalten ihre Kennung und bekommen hier ein eigenes Bild und eigene Teile:
     motor     Zündung & Vergaser, von vorn oben             geblaese  Lüfter, Ölkühler und Keilriemen, von vorn
     zvert     Unterbrecher hinter dem Lüfterrad             vergas    Doppelvergaser auf der Werkbank
     kopf      Köpfe, Zylinder und Kolben im Schnitt         block     Gehäuse, Kurbelwelle und Nockenwelle auf der Werkbank
     oel       Ölfilter, Überdruckventil und Entlüftung, von unten
   Wie beim Käfer (kaefer.js) wirkt alles nur für dieses Auto, siehe sonder.js. Fahrwerk, Bremsen, Getriebe, Auspuff, Heizung und Strom stehen in enterest.js. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, gear, grund, marke } = Zeichne, S = SCENES, T = Motorbau.T, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', NACHT = '#262c2f', LOCH = '#15181a', BLECH = '#7f8b90', MESSING = '#c9a24a', GUMMI = '#22282b', BENZIN = '#d9b45a', OEL = '#a8782c', PAPPE = '#b59a72', KUNST = '#e4e2d6';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k), da = (j, k) => !weg(j, k), nach = (...ids) => (l) => ids.map((id) => l.find((t) => t.id === id)).filter(Boolean);
  const hat = (c) => !!c && !!c.ente, sechseck = (x, y, r, f = STAHL) => P(Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${z(x + r * Math.cos(i * 1.0472))} ${z(y + r * Math.sin(i * 1.0472))}`).join('') + 'Z', f);
  const schraube = (x, y, r = 4) => disc(z(x), z(y), r, '#c6ced1', 1) + `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r * .4)}" fill="#59646a"/>`;
  const { anders, arbeit, ohne, szene, eigen, nicht, eigeneTeile } = Sonder(hat, 'Ente'), lack = (c, j, t = 1) => Raum.ton(Raum.hell((j && j.farbe) || c.farben[0]), t);
  const SEITE = { 1: 'links', 2: 'rechts' };
  /** Dickes Rohr mit Rand und Glanz */
  const rohr = (d, w, f = ALU) => L(d, O, w + 3.4) + L(d, f, w) + L(d, '#fff', w * .22, .28);
  /** Schlauch aus Wellpappe, wie er die warme Luft führt */
  const pappe = (d, w) => L(d, O, w + 3.4) + L(d, PAPPE, w) + `<path d="${d}" fill="none" stroke="#8a7350" stroke-width="${w}" stroke-dasharray="2.4 5"/>`;

  // ---------- Zündung und Vergaser, von vorn oben ----------
  /* Oben ist die Spritzwand, unten der Lüfter. Die Zylinder stecken unter Blechen, durch die der Lüfter die Luft drückt. Nur die Kerzen schauen heraus. */
  const KX = { 1: 276, 2: 84 }, KY = 226, VERG = [180, 164], SPULE = [98, 314], PUMPE = [238, 298];
  function innenraum(c, j, unten = 406) {
    const seite = lack(c, j, .62), kante = lack(c, j, .84);
    return grund('#454e4c') + P(`M-6 -6H34Q26 120 34 220T62 ${unten}H-6Z`, seite) + L(`M34 -6Q26 120 34 220T62 ${unten}`, kante, 4) + P(`M366 -6H326Q334 120 326 220T298 ${unten}H366Z`, seite) + L(`M326 -6Q334 120 326 220T298 ${unten}`, kante, 4) + box(-6, -8, 372, 18, 0, seite);
  }
  /** Zylinder ohne Blech: Rippen, der Kopf und außen der Ventildeckel */
  const zylinderoben = (j, n) => { const s = n === 1 ? 1 : -1, x = 180 + s * 40, gr = (a, w, y, h, r, f) => box(s > 0 ? x + a : x - a - w, y, w, h, r, f); return (weg(j, `kopf.zyl${n}`) ? gr(0, 10, 196, 60, 3, LOCH) : gr(0, 44, 196, 60, 3, '#8b969b') + wieder(5, (i) => gr(5 + i * 8, 3, 190, 72, 1, i % 2 ? '#59646a' : '#c6ced1')))
    + (weg(j, `kopf.kopf${n}`) ? '' : gr(44, 46, 188, 76, 5, ALU) + wieder(4, (i) => gr(49 + i * 10, 3, 184, 84, 1, '#8b969b')) + (weg(j, 'kopf.deckel') ? gr(90, 10, 196, 60, 2, '#8b969b') : gr(90, 26, 186, 80, 9, BLECH))); };
  const blech = (j, n) => { const s = n === 1 ? 1 : -1, m = (x) => 180 + s * x; return P(`M${m(40)} 182H${m(122)}Q${m(134)} 182 ${m(134)} 194V262Q${m(134)} 276 ${m(122)} 276H${m(40)}Z`, BLECH) + L(`M${m(44)} 189H${m(120)}`, '#fff', 2.4, .3) + L(`M${m(66)} 200V262`, 'rgba(0,0,0,.25)', 2) + disc(KX[n], KY, 18, LOCH) + ring(KX[n], KY, 19, 3, GUMMI) + (weg(j, 'kopf.deckel') ? '' : box(s > 0 ? m(134) : m(158), 192, 24, 68, 9, '#6b777c') + schraube(m(149), 226, 5)); };
  function motorgrund(c, j) {
    let s = innenraum(c, j) + rohr('M30 104H330', 18, '#59666b'); // Rohr der Vorderachse
    if (da(j, 'kupplung.getriebe')) s += P('M146 8H214L224 132H136Z', ALU) + wieder(3, (i) => L(`M${162 + i * 18} 16V120`, '#8b969b', 2.6)) + rohr('M180 24V-10', 6, STAHL);
    s += [-1, 1].map((q) => (weg(j, 'ibrems.scheibe') ? '' : box(180 + q * 62 - 4, 32, 8, 88, 2, STAHL) + box(180 + q * 62 - 13, 40, 26, 34, 4, GUSS)) + (weg(j, 'fahrwerk.antrieb') && q > 0 ? '' : rohr(`M${180 + q * 70} 78H${180 + q * 146}`, 9, '#8d989d'))).join('');
    if (weg(j, 'heben.motor')) return s + box(78, 146, 204, 196, 16, '#39423f') + T(180, 246, 'Der Motor ist ausgebaut.', 14);
    s += [1, 2].map((n) => (da(j, `heizung.schlauch${n}`) ? pappe(`M${n === 1 ? 300 : 60} 188V70Q${n === 1 ? 300 : 60} 40 ${n === 1 ? 272 : 88} 26V-8`, 22) : '')).join('');
    s += box(136, 146, 88, 150, 10, ALU) + L('M180 150V292', 'rgba(0,0,0,.35)', 2) + [160, 216, 274].map((y) => schraube(146, y, 3.4) + schraube(214, y, 3.4)).join('');
    s += [1, 2].map((n) => (weg(j, 'geblaese.kasten') ? zylinderoben(j, n) : blech(j, n))).join('');
    if (da(j, 'geblaese.kasten')) s += P('M76 344Q76 292 104 292H256Q284 292 284 344V410H76Z', BLECH) + L('M88 346Q88 304 108 302H252', '#fff', 3, .25) + [[96, 372], [264, 372]].map(([x, y]) => schraube(x, y, 4)).join('') + (weg(j, 'geblaese.rad') ? box(104, 384, 152, 26, 3, LOCH) : box(104, 384, 152, 26, 3, '#4a5458') + wieder(11, (i) => L(`M${112 + i * 14} 386l-5 22`, KUNST, 6)));
    else s += box(150, 296, 60, 60, 6, ALU);
    return s + (weg(j, 'strom.batterie') ? box(46, 34, 52, 52, 4, '#39423f') : box(46, 34, 52, 52, 5, NACHT) + disc(58, 46, 4.6, STAHL) + disc(86, 46, 4.6, '#c23a2d')) + (weg(j, 'hydr.behaelter') ? '' : box(272, 40, 34, 38, 5, '#e9ebe0') + `<rect x="275" y="54" width="28" height="21" rx="3" fill="#58b368"/>` + box(277, 32, 24, 11, 3, '#58b368')); // Batterie und LHM-Behälter
  }
  const saugrohr = () => [1, 2].map((n) => { const s = n === 1 ? 1 : -1; return rohr(`M180 176Q${180 + s * 50} 176 ${180 + s * 70} 190T${180 + s * 112} 204`, 15) + box(180 + s * 112 - 9, 194, 18, 20, 3, ALU); }).join('') + box(154, 172, 52, 16, 4, ALU) + [160, 200].map((x) => schraube(x, 180, 3.6)).join('');
  const SBOLZEN = [[68, 204], [292, 204]];
  /** Mechanische Benzinpumpe: Ein Exzenter der Nockenwelle drückt ihren Hebel */
  const pumpe = () => { const [x, y] = PUMPE; return P(`M${x - 24} ${y - 16}H${x + 4}V${y + 16}H${x - 24}Z`, ALU) + disc(x + 8, y, 19, '#aab4b8') + ring(x + 8, y, 14, 1.6, 'rgba(0,0,0,.35)') + rays(x + 8, y, 6, () => '<circle cy="-16" r="2.2" fill="#59646a"/>') + disc(x + 8, y, 6, '#c6ced1') + box(x + 2, y - 30, 7, 12, 2, STAHL) + box(x + 24, y + 6, 12, 7, 2, STAHL) + [-11, 11].map((d) => schraube(x - 17, y + d, 3.6)).join(''); };
  const PBOLZEN = [[PUMPE[0] - 17, PUMPE[1] - 11], [PUMPE[0] - 17, PUMPE[1] + 11]];
  const bschlauch = () => hose(`M${PUMPE[0] + 5} ${PUMPE[1] - 30}Q${PUMPE[0] + 6} 232 210 170`, 6, '#7a6a3a') + hose(`M${PUMPE[0] + 36} ${PUMPE[1] + 9}Q318 318 316 380`, 6, '#7a6a3a') + box(PUMPE[0], PUMPE[1] - 34, 10, 6, 1.5, '#c6ced1') + box(205, 166, 9, 9, 1.5, '#c6ced1');
  const vergaser = () => { const [x, y] = VERG; return box(x - 36, y - 26, 72, 40, 6, ALU) + [-16, 16].map((a) => disc(x + a, y - 8, 13, '#8b969b') + disc(x + a, y - 8, 9.5, LOCH) + L(`M${x + a - 9} ${y - 8}h18`, MESSING, 2.4)).join('') + box(x + 34, y - 18, 16, 24, 3, '#8b969b') + L(`M${x - 38} ${y - 4}h-16l-4 -14`, O, 6) + L(`M${x - 38} ${y - 4}h-16l-4 -14`, '#c6ced1', 3.4) + [[-30, -20], [30, -20], [-30, 8], [30, 8]].map(([a, b]) => schraube(x + a, y + b, 3.4)).join(''); };
  const VBOLZEN = [[VERG[0] - 30, VERG[1] - 20], [VERG[0] + 30, VERG[1] - 20], [VERG[0] - 30, VERG[1] + 8], [VERG[0] + 30, VERG[1] + 8]];
  const filter = () => { const [x, y] = [180, 128]; return hose('M216 150Q256 160 262 128', 20, NACHT) + disc(x, y, 50, NACHT) + ring(x, y, 42, 2.4, '#4a5458') + ring(x, y, 24, 2, '#3a4246') + `<path d="M${x - 34} ${y - 16}A38 38 0 0 1 ${x - 6} ${y - 37}" fill="none" stroke="#fff" stroke-width="3.4" opacity=".25" stroke-linecap="round"/>` + sechseck(x, y, 9) + rays(x, y, 3, () => box(-6, -53, 12, 9, 2, '#aab4b8')); };
  /** Eine Spule mit zwei Ausgängen: Es funkt immer an beiden Kerzen zugleich */
  const spule = () => { const [x, y] = SPULE; return box(x - 34, y - 14, 68, 32, 6, '#1f2426') + L(`M${x - 26} ${y - 7}h52`, '#fff', 2.4, .18) + [-1, 1].map((s) => box(x + s * 40 - 7, y - 8, 14, 18, 4, '#59372a')).join('') + [-20, 20].map((d) => schraube(x + d, y + 22, 3.6)).join('') + box(x - 27, y + 17, 54, 4, 1, STAHL) + T(x, y + 9, '12 V', 12) + L(`M${x + 6} ${y - 14}q6 -14 26 -10`, '#3f8a4c', 3); };
  const KBOLZEN = [[SPULE[0] - 20, SPULE[1] + 22], [SPULE[0] + 20, SPULE[1] + 22]];
  const draht = (d) => L(d, O, 7) + L(d, '#2f373b', 4.8) + L(d, '#fff', 1, .3);
  const KABEL = { 2: `M${SPULE[0] - 44} ${SPULE[1]}Q34 306 40 262T${KX[2]} ${KY}`, 1: `M${SPULE[0] + 44} ${SPULE[1]}Q196 330 214 300T${KX[1]} ${KY}` };
  const stecker = (n) => disc(KX[n], KY, 15, '#1b1f21') + ring(KX[n], KY, 10, 2, '#4a5458') + disc(KX[n], KY, 3.4, '#59646a', 1);
  const zuendkabel = () => [2, 1].map((n) => draht(KABEL[n]) + disc(SPULE[0] + (n === 1 ? 44 : -44), SPULE[1], 6.5, '#1b1f21') + stecker(n)).join('');
  const kerze = (c, j, n) => { const x = KX[n]; return sechseck(x, KY, 11, '#59646a') + disc(x, KY, 6.4, '#f1f2ee') + disc(x, KY, 2.4, STAHL, 1) + (weg(j, 'motor.zkabel') ? T(x, KY + 36, SEITE[n], 13, '#e8ece9') + marke(j, `motor.kerze${n}`, x, KY + 48, 60) : ''); };

  const reihem = eigeneTeile('motor', [
    { id: 'saugrohr', name: 'Saugrohr mit Vorwärmung', d: saugrohr, need: () => ['motor.vergaser', 'geblaese.kasten'], bolts: () => SBOLZEN, nm: 14, min: 35, preis: 88, fit: 'code', hinweis: 'Zwei lange Arme bringen das Gemisch zu den Köpfen. In der Mitte streift heißes Abgas vorbei, sonst schlägt sich das Benzin an den kalten Wänden nieder.' },
    { id: 'benzinp', name: 'Benzinpumpe', d: pumpe, need: () => ['motor.bschlauch'], bolts: () => PBOLZEN, nm: 12, min: 20, preis: 29, fit: 'code', lager: 1, hinweis: 'Eine Membran, zwei kleine Ventile, sonst nichts. Bewegt wird sie von der Nockenwelle, ein kurzer Stößel sitzt dazwischen.' },
    { id: 'bschlauch', name: 'Benzinschläuche', d: bschlauch, need: () => [], min: 5, preis: 6, fit: 'mm', lager: 1, norm: 1, hinweis: 'Einer kommt vom Tank, einer geht zum Vergaser. Alter Gummi reißt am liebsten genau unter der Schelle.' },
    { id: 'vergaser', name: 'Doppelvergaser 26/35', d: vergaser, need: () => ['motor.luftfilter', 'motor.bschlauch'], bolts: () => VBOLZEN, nm: 14, min: 25, preis: 285, fit: 'code', hinweis: 'Zwei Schächte in einem Gehäuse. Im Alltag arbeitet nur der kleine mit 26 mm, der große mit 35 mm kommt erst dazu, wenn man das Gas fast durchtritt.' },
    { id: 'luftfilter', name: 'Luftfilter im Gehäuse', d: filter, need: () => [], bolts: () => [[180, 128]], nm: 5, min: 5, preis: 11, fit: 'code', lager: 1, hinweis: 'Ein schwarzer Topf mitten über dem Motor. Darunter sitzt der Vergaser.' },
    ...[1, 2].map((n) => ({ id: `kerze${n}`, name: `Zündkerze ${SEITE[n]}`, d: (c, j) => kerze(c, j, n), need: () => ['motor.zkabel'], bolts: () => [[KX[n], KY]], nm: 20, min: 6, preis: 5, hinweis: `Sie sitzt oben im ${n === 1 ? 'linken' : 'rechten'} Kopf und bekommt bei jeder Umdrehung einen Funken, auch beim Auspuffen. Elektrodenabstand 0,6 bis 0,7 mm.` })),
    { id: 'spule1', name: 'Zündspule mit zwei Ausgängen', d: spule, need: () => ['motor.zkabel'], bolts: () => KBOLZEN, nm: 5, min: 10, preis: 46, fit: 'code', lager: 1, hinweis: 'Eine Spule für beide Zylinder. An jedem Ende geht ein Kabel weg, und der Funke läuft über beide Kerzen im Kreis.' },
    { id: 'zkabel', name: 'Zündkabel mit Steckern (Paar)', d: zuendkabel, need: () => [], min: 4, preis: 18, fit: 'code', lager: 1, hinweis: 'Der Strom für beide Kerzen läuft durch beide Kabel. Ist eines unterbrochen, muss der Funke irgendwo über, oder er bleibt auf beiden Seiten aus.' },
  ]);
  szene(S.motor, { name: 'Zündung & Vergaser', ort: ['Zündung & Vergaser', 'Zündung'], bg: motorgrund, ordnung: reihem });

  // ---------- Lüfter, Ölkühler und Keilriemen, von vorn ----------
  /* Man steht vor dem Auto, der Kühlergrill ist herunten. Der Lüfter sitzt fest auf dem Ende der Kurbelwelle, darum gibt es keinen Riemen, der ihn im Stich lassen könnte.
     Hinter ihm liegen der Ölkühler, der Unterbrecher und der kurze Keilriemen zur Lichtmaschine. */
  const KW = [180, 178], NW = [180, 246], LIMA = [92, 96], RK = 32, RL = 20, FAN = 98;
  function band(kreise) {
    const n = kreise.length, u = kreise.map(([x, y, r], i) => { const [a, b, q] = kreise[(i + 1) % n], dx = a - x, dy = b - y, l = Math.hypot(dx, dy), s = (r - q) / l, k = Math.sqrt(1 - s * s); return [dy / l * k + dx / l * s, -dx / l * k + dy / l * s]; });
    return kreise.map(([x, y, r], i) => { const p = u[(i + n - 1) % n], q = u[i]; return `${i ? 'L' : 'M'}${z(x + r * p[0])} ${z(y + r * p[1])}A${r} ${r} 0 ${n === 2 && r > 25 ? 1 : 0} 1 ${z(x + r * q[0])} ${z(y + r * q[1])}`; }).join('') + 'Z';
  }
  const riemenweg = (v = 0) => band([[LIMA[0] + v * .6, LIMA[1] + v * .6, RL - 2], [...KW, RK - 3]]);
  const keilriemen = () => { const d = riemenweg(); return `<path d="${d}" fill="none" stroke="${O}" stroke-width="12"/><path d="${d}" fill="none" stroke="#30383c" stroke-width="9"/><path d="${d}" fill="none" stroke="#6b767a" stroke-width="1.6" opacity=".7"/>`; };
  const rillen = (x, y, r, f = STAHL) => disc(x, y, r, '#30383c') + disc(x, y, z(r * .88), f) + ring(x, y, z(r * .72), 1.4, 'rgba(0,0,0,.3)');
  /** Der Motor von vorn, ohne alles, was in dieser Baugruppe selbst ein Teil ist */
  function vornmotor(j) {
    const zylinder = (n) => { const q = n === 1 ? 1 : -1, b = (a, w, y, h, r, f) => box(q > 0 ? 180 + a : 180 - a - w, y, w, h, r, f); return (weg(j, `kopf.zyl${n}`) ? '' : b(52, 42, 152, 76, 3, '#8b969b') + wieder(5, (i) => b(57 + i * 8, 3, 145, 90, 1, i % 2 ? '#59646a' : '#c6ced1'))) + (weg(j, `kopf.kopf${n}`) ? '' : b(94, 40, 140, 100, 6, ALU) + wieder(4, (i) => b(99 + i * 9, 3, 134, 112, 1, '#8b969b')) + (weg(j, 'kopf.deckel') ? '' : b(134, 18, 150, 80, 7, BLECH))); };
    return (weg(j, 'geblaese.kasten') ? zylinder(1) + zylinder(2) : '') + P('M124 122H236L244 214Q246 306 180 310Q114 306 116 214Z', ALU) + L('M180 214V306', 'rgba(0,0,0,.3)', 2) + [[134, 138], [226, 138], [130, 262], [230, 262]].map(([x, y]) => schraube(x, y, 4.4)).join('') + P('M112 92L140 124H168V100L128 72Z', GUSS) // Halter der Lichtmaschine
      + disc(...KW, 14, STAHL) + disc(...KW, 5, LOCH, 1);
  }
  function lueftergrund(c, j) {
    const seite = lack(c, j, .62);
    let s = grund('#454e4c') + P('M-6 -6H366V30Q250 14 180 14T-6 34Z', seite) + L('M-6 34Q110 14 180 14T366 30', lack(c, j, .84), 4) + P('M-6 60Q34 80 30 190T56 406H-6Z', seite) + P('M366 60Q326 80 330 190T304 406H366Z', seite) + box(-6, 372, 372, 34, 0, '#4b575c') + L('M-6 378H366', '#6d7a7e', 3);
    return s + vornmotor(j);
  }
  /** Der Kasten mit dem Unterbrecher sitzt auf der Nase der Nockenwelle, zerlegt wird er in seiner eigenen Baugruppe */
  const zuendkasten = (c, j) => (weg(j, 'zvert.platte') ? disc(...NW, 12, STAHL) : disc(...NW, 27, ALU) + (weg(j, 'zvert.deckel') ? disc(...NW, 21, '#8b969b') + box(NW[0] + 6, NW[1] - 4, 11, 8, 2, '#c9853f') + disc(...NW, 6, STAHL) : disc(...NW, 22, GUMMI) + ring(...NW, 15, 1.6, '#4a5458')) + hose(`M${NW[0] + 24} ${NW[1] + 10}Q236 300 312 288`, 5, '#3f8a4c'));
  const lichtmaschine = () => { const [x, y] = LIMA; return P(`M${x - 6} ${y + 26}L${x + 32} ${y + 14}L${x + 46} ${y + 30}L${x + 4} ${y + 48}Z`, '#8b969b') + disc(x, y, 40, '#8b969b') + rays(x, y, 10, () => '<path d="M-5 -36a36 36 0 0 1 10 0l-2 10a26 26 0 0 0 -6 0z" fill="#1b1f21" stroke="#23282b" stroke-width="1.2"/>') + ring(x, y, 39, 3, '#c6ced1') + rillen(x, y, RL) + sechseck(x, y, 8) + schraube(x + 38, y + 24, 4.6) + schraube(x - 26, y - 34, 4.6) + box(x - 46, y - 16, 14, 13, 2, NACHT) + hose(`M${x - 44} ${y - 10}Q26 70 14 40`, 6, '#c23a2d'); };
  const LBOLZEN = [[LIMA[0] + 38, LIMA[1] + 24], [LIMA[0] - 26, LIMA[1] - 34]];
  const HOHL = [[104, 142], [256, 142]];
  /** Zwei dünne Stahlrohre bringen das Öl zu den Kipphebeln. Sie liegen im Fahrtwind und rosten. */
  const oelrohre = (c, j) => [-1, 1].map((s) => { const x = 180 + s * 76; return L(`M${180 + s * 26} 128V112Q${180 + s * 26} 100 ${180 + s * 40} 104L${x} 142`, O, 7) + L(`M${180 + s * 26} 128V112Q${180 + s * 26} 100 ${180 + s * 40} 104L${x} 142`, '#a9977c', 4.2) + sechseck(x, 142, 8, MESSING) + disc(x, 142, 2.4, LOCH, 1) + sechseck(180 + s * 26, 130, 7, MESSING); }).join('');
  const kuehler = () => box(140, 60, 176, 38, 6, '#59646a') + wieder(20, (i) => L(`M${149 + i * 8.300} 56V102`, i % 2 ? '#aab4b8' : '#c6ced1', 3.4)) + box(136, 66, 12, 26, 3, ALU) + box(308, 66, 12, 26, 3, ALU) + rohr('M154 100V126', 8, ALU) + rohr('M206 100V126', 8, ALU) + sechseck(154, 124, 8, MESSING) + sechseck(206, 124, 8, MESSING);
  const OBOLZEN = [[154, 124], [206, 124]];
  const kasten = () => `<path d="M30 74Q30 44 60 44H300Q330 44 330 74V290Q330 336 284 340H76Q30 336 30 290Z M${KW[0] - FAN - 8} ${KW[1]}a${FAN + 8} ${FAN + 8} 0 1 0 ${2 * FAN + 16} 0a${FAN + 8} ${FAN + 8} 0 1 0 ${-2 * FAN - 16} 0Z" fill="${BLECH}" fill-rule="evenodd" stroke="${O}" stroke-width="1.8"/>` + ring(...KW, FAN + 8, 4, '#59646a') + L('M42 82Q42 56 66 56H290', '#fff', 3, .28) + GEHAEUSE.map(([x, y]) => schraube(x, y, 4.4)).join('') + L('M60 312H300', 'rgba(0,0,0,.18)', 3);
  const GEHAEUSE = [[48, 62], [312, 62], [44, 300], [316, 300], [110, 330], [250, 330]];
  /** Neun Flügel aus Kunststoff. In der Mitte steckt die Klaue für die Andrehkurbel. */
  const laufrad = (f = KUNST) => disc(...KW, FAN, '#2b3235', 0) + rays(...KW, 9, () => `<path d="M-12 -30L-7 ${-FAN + 4}Q20 ${-FAN} 34 ${-FAN + 16}L14 -26Z" fill="${f}" stroke="#23282b" stroke-width="1.6"/><path d="M0 ${-FAN + 9}Q16 ${-FAN + 8} 27 ${-FAN + 19}" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>`) + ring(...KW, FAN, 2.4, '#30383c') + disc(...KW, 35, f) + ring(...KW, 27, 2, 'rgba(0,0,0,.25)');
  const luefterrad = () => laufrad() + sechseck(...KW, 17) + disc(...KW, 9, '#aab4b8') + `<path d="M${KW[0] - 6} ${KW[1] - 6}h12v5h-5v7h-7z" fill="#59646a"/>`;
  const gitter = () => [26, 46, 66, 86, 104].map((r) => ring(...KW, r, 3.4, O) + ring(...KW, r, 1.8, '#aab4b8')).join('') + rays(...KW, 6, () => '<path d="M0 -20V-108" stroke="#23282b" stroke-width="3.6"/><path d="M0 -20V-108" stroke="#c6ced1" stroke-width="2"/>') + GITTER.map(([x, y]) => schraube(x, y, 4.4)).join('') + `<circle cx="${KW[0]}" cy="${KW[1]}" r="100" fill="#000" fill-opacity="0"/>`;
  const GITTER = [[180, 70], [86, 232], [274, 232]];
  const simmer = () => disc(...KW, 25, '#59646a') + ring(...KW, 20, 7, '#5f4632') + disc(...KW, 14, STAHL) + disc(...KW, 5, LOCH, 1);
  const reiheg = eigeneTeile('geblaese', [
    { id: 'simmer', name: 'Dichtring vorn an der Kurbelwelle', d: simmer, need: () => ['geblaese.riemen'], min: 20, preis: 9, fit: 'mm', lager: 1, norm: 1, tool: 'hebel', toolrein: 'eintreiber', hinweis: 'Er hält das Öl im Gehäuse. Wird er undicht, schleudert der Lüfter das Öl genau in den Ölkühler, und dort klebt dann der Staub.' },
    { id: 'lima', name: 'Drehstromlichtmaschine', d: lichtmaschine, need: () => ['geblaese.kasten', 'geblaese.riemen', 'strom.batterie'], bolts: () => LBOLZEN, nm: 25, min: 30, preis: 138, fit: 'code', hinweis: 'Seit 1970 liefert sie Drehstrom, 390 Watt. Zwei kleine Kohlen gleiten auf den Schleifringen, und die sind irgendwann zu kurz.', tun: { id: 'kohlen', label: 'Kohlen der Lichtmaschine ersetzen', min: 30, lose: 1, kosten: 9, danach: 'Die neuen Kohlen stehen weit heraus und federn frei.' } },
    { id: 'riemen', name: 'Keilriemen', d: keilriemen, need: () => ['geblaese.rad'], bolts: () => [], nm: undefined, min: 8, preis: 7, fit: 'mm', lager: 1, norm: 1, hinweis: 'Ein kurzer Riemen, er treibt nur die Lichtmaschine. Reißt er, geht zwar die Ladelampe an, aber gekühlt wird weiter.' },
    { id: 'oelrohre', name: 'Ölrohre zu den Köpfen (Paar)', d: oelrohre, need: ['geblaese.kasten'], bolts: () => HOHL, nm: 11, min: 25, preis: 26, fit: 'code', lager: 1, hinweis: 'Zwei dünne Stahlrohre für die Kipphebel. Ihre Hohlschrauben sitzen in Aluminium, darum bekommen sie nur 11 Newtonmeter und neue Kupferringe.' },
    { id: 'kuehler', name: 'Ölkühler', d: kuehler, need: () => ['geblaese.kasten'], bolts: () => OBOLZEN, nm: 12, min: 30, preis: 128, fit: 'code', lager: 1, nass: 'oel', hinweis: 'Das ganze Öl läuft hier durch, ohne Thermostat. Der Motor kühlt sich zu einem guten Teil mit Öl. Im Winter hängt man darum eine Abdeckung vor den Grill.', tun: { id: 'reinigen', label: 'Rippen einsprühen und durchblasen', min: 25, lose: 1, stoff: 'reiniger', danach: 'Man sieht durch jedes Feld hindurch.' } },
    { id: 'kasten', name: 'Lüftergehäuse', d: kasten, need: () => ['geblaese.rad', 'motor.spule1'], bolts: () => GEHAEUSE, nm: 6, min: 25, preis: 74, fit: 'code', tool: undefined, hinweis: 'Es leitet die Luft vom Lüfter durch die Bleche um beide Zylinder, zur Heizung und zu den vorderen Bremsen.' },
    { id: 'rad', name: 'Lüfterrad', d: luefterrad, need: () => ['geblaese.gitter'], bolts: () => [KW], nm: 50, min: 20, preis: 38, fit: 'code', tool: 'abzieher', toolrein: '', hinweis: 'Es sitzt auf einem Kegel direkt an der Kurbelwelle, eine Schraube in der Mitte zieht es fest. In seiner Nabe steckt die Klaue für die Andrehkurbel.' },
    { id: 'gitter', name: 'Schutzgitter vor dem Lüfter', d: gitter, bolts: GITTER, nm: 4, min: 5, preis: 14, fit: 'code', hinweis: 'Ohne Gitter reicht ein loser Ärmel. Der Lüfter dreht immer, wenn der Motor dreht.', tun: { id: 'frei', label: 'Grill und Gitter frei räumen', min: 5, immer: 1, danach: 'Vorn kommt überall Luft hinein.' } },
  ]);
  szene(S.geblaese, { bg: lueftergrund, ebene: { vor: 'kuehler', d: zuendkasten }, name: () => 'Lüfter & Ölkühler', ort: (c) => (hat(c) ? ['Lüfter & Ölkühler', 'Lüfter'] : ''), ordnung: reiheg });

  // ---------- Unterbrecher hinter dem Lüfterrad ----------
  /* Die Nockenwelle dreht halb so schnell wie die Kurbelwelle, dafür hat der Nocken zwei Spitzen. So öffnet der eine Kontakt bei jeder Umdrehung der Kurbelwelle einmal, und beide Kerzen funken zugleich.
     Eine davon zündet, die andere funkt in den Auspufftakt. Einen Verteiler braucht das nicht. */
  const UB = [180, 214], [UX, UY] = UB, KASTEN = 112, LANG = [[-101, 34], [101, -34]], DSCHR = [[0, -92], [-80, 54], [80, 54]];
  function ubgrund(c, j) {
    return grund('#39423f') + P('M40 -6H320L336 130Q344 330 180 372Q16 330 24 130Z', ALU) + L('M180 330V368', 'rgba(0,0,0,.3)', 2.4) + [[52, 40], [308, 40], [44, 250], [316, 250]].map(([x, y]) => schraube(x, y, 6)).join('')
      + (weg(j, 'geblaese.riemen') ? '' : L('M150 -6L166 44M210 -6L196 44', '#30383c', 13)) + disc(180, 46, 40, '#59646a') + P('M160 46L166 20H194L200 46L194 72H166Z', STAHL) + disc(180, 46, 13, '#aab4b8') + disc(180, 46, 7, LOCH, 1) + T(276, 68, 'Kurbelwelle', 14, '#46525a')
      + disc(UX, UY, 60, '#8b969b') + disc(UX, UY, 24, '#2a2f32') + disc(UX, UY, 17, STAHL) + disc(UX, UY, 6, LOCH) + LANG.map(([a, b]) => disc(UX + a, UY + b, 5, LOCH, 1)).join('');
  }
  /** Der Kasten hängt an zwei Schrauben in Langlöchern. Verdreht man ihn, öffnet der Kontakt früher oder später */
  const platte = () => disc(UX, UY, KASTEN, ALU) + disc(UX, UY, KASTEN - 13, '#8b969b') + ring(UX, UY, KASTEN - 19, 1.6, 'rgba(0,0,0,.3)') + disc(UX, UY, 38, '#59646a') + LANG.map(([a, b]) => { const w = Math.atan2(b, a) * 57.3 + 90; return `<g transform="translate(${UX + a} ${UY + b}) rotate(${z(w)})">${box(-15, -6, 30, 12, 6, LOCH)}</g>` + sechseck(UX + a, UY + b, 7.500); }).join('') + DSCHR.map(([a, b]) => disc(UX + a, UY + b, 5.500, '#aab4b8', 1.2) + disc(UX + a, UY + b, 2.4, LOCH, 0)).join('');
  /** Nocken mit zwei Spitzen, dahinter die Fliehgewichte. w = Verdrehung in Grad, auf = so weit stehen die Gewichte draußen */
  const nockenbild = (w = 0, auf = 0) => [30, 210].map((g) => `<g transform="translate(${UX} ${UY}) rotate(${g})"><g transform="translate(0 ${z(-auf)})">${P('M-32 -8Q-30 -35 0 -37Q16 -37 20 -29Q0 -27 -12 -16Z', '#6b767a')}</g></g>`).join('') + `<g transform="translate(${UX} ${UY}) rotate(${w})"><path d="M-23 0Q-24 -17 -13 -27Q0 -38 13 -27Q24 -17 23 0Q24 17 13 27Q0 38 -13 27Q-24 17 -23 0Z" fill="url(#mStahl)" stroke="${O}" stroke-width="1.8"/></g>` + sechseck(UX, UY, 10) + disc(UX, UY, 3.6, '#59646a', 1);
  /** Der Kontakt. spalt = Abstand im Bild, farbe der beiden Plättchen. Der Klotz aus Pertinax läuft auf dem Nocken */
  const kontaktbild = (spalt = 1, farbe = '#dfe5e7') => `<g transform="translate(${UX} ${UY})">${P('M-94 -50L-66 -56L-60 -48H-38V-40H-56L-62 -20L-88 -16Z', '#aab4b8')}${L('M-82 -38l12 -4', LOCH, 6)}${schraube(-76, -40, 5)}${schraube(-74, -24, 3.6)}${box(-54, -53, 15, 6, 1, farbe)}<g transform="rotate(${z(spalt * .44)} 78 -44)">${box(-54, -60, 15, 6, 1, farbe)}${P('M-58 -67H-36L10 -62L74 -56Q90 -54 90 -43Q89 -32 74 -33L8 -49L-34 -60H-58Z', '#c9853f')}${P('M-9 -52L11 -51L8 -37Q0 -34 -7 -37Z', '#5f4632')}</g>${disc(78, -44, 8, STAHL)}${disc(78, -44, 3.4, '#59646a', 1)}${L('M84 -40Q106 -24 94 2', '#c6ced1', 3.2)}${schraube(94, 6, 4.6)}</g>` + L(`M${UX + 94} ${UY + 6}Q${UX + 122} ${UY + 60} ${UX + 172} ${UY + 74}`, O, 7) + L(`M${UX + 94} ${UY + 6}Q${UX + 122} ${UY + 60} ${UX + 172} ${UY + 74}`, '#3f8a4c', 4.4);
  const kondensator = () => hose(`M92 336L112 300Q182 328 242 284T${UX + 94} ${UY + 8}`, 4, '#1f2426') + box(56, 326, 42, 56, 10, STAHL) + box(46, 344, 62, 11, 2, '#8b969b') + schraube(102, 349, 4.4) + T(77, 372, '0,22', 12, '#23282b');
  const deckel = () => disc(UX, UY, KASTEN - 3, GUMMI) + ring(UX, UY, KASTEN - 20, 4, '#3a4246') + ring(UX, UY, 46, 2, '#3a4246') + `<path d="M${UX - 84} ${UY - 36}A92 92 0 0 1 ${UX - 20} ${UY - 90}" fill="none" stroke="#fff" stroke-width="5" opacity=".2" stroke-linecap="round"/>` + DSCHR.map(([a, b]) => schraube(UX + a, UY + b, 6)).join('') + T(UX, UY + 6, 'Unterbrecher', 17, '#8d979b');
  const reihez = eigeneTeile('zvert', [
    { id: 'platte', name: 'Unterbrecherkasten', d: platte, need: () => ['zvert.deckel', 'zvert.kontakt1', 'zvert.kond1', 'zvert.nocken'], bolts: () => LANG.map(([a, b]) => [UX + a, UY + b]), nm: 10, min: 15, preis: 64, fit: 'code', hinweis: 'Zwei Schrauben in Langlöchern. Dreht man den ganzen Kasten, zündet der Motor früher oder später.', tun: { id: 'zeit', label: 'Zündzeitpunkt mit Dorn und Prüflampe einstellen', min: 25, immer: 1, tool: 'multi', danach: 'Der Kontakt öffnet genau 8° vor dem oberen Totpunkt.' } },
    { id: 'nocken', name: 'Nocken mit Fliehgewichten', d: () => nockenbild(), need: () => ['zvert.kontakt1'], bolts: () => [UB], nm: 10, min: 12, preis: 34, fit: 'code', hinweis: 'Er steckt auf der Nockenwelle und hat zwei Spitzen, für jede Umdrehung der Kurbelwelle eine. Die Gewichte verdrehen ihn bei Drehzahl nach früh.', tun: { id: 'richten', label: 'Fliehgewichte gängig machen, Nocken fetten', min: 12, immer: 1, tool: '', danach: 'Die Gewichte schnappen leicht zurück, und auf der Laufbahn liegt ein Hauch Fett.' } },
    { id: 'kond1', name: 'Kondensator', d: kondensator, need: () => ['zvert.deckel'], bolts: () => [[102, 349]], nm: 2, min: 5, preis: 8, fit: 'code', lager: 1, hinweis: 'Er schluckt den Strom, der beim Öffnen sonst als Funke am Kontakt überspringt. Seine Größe ist 0,22 Mikrofarad.' },
    { id: 'kontakt1', name: 'Unterbrecherkontakt', d: () => kontaktbild(), need: () => ['zvert.deckel'], bolts: () => [[UX - 76, UY - 40]], nm: 2, min: 10, preis: 9, fit: 'code', lager: 1, hinweis: 'Es gibt nur einen für beide Zylinder. Mit dem Abstand verschiebt sich auch der Zündzeitpunkt, darum stellt man zuerst den Kontakt ein und dann den Kasten.', tun: { id: 'abstand', label: 'Kontakt säubern, Abstand einstellen', min: 10, tool: 'lineal', immer: 1, danach: 'Auf beiden Nockenspitzen passt die Lehre mit 0,40 mm saugend hindurch.' } },
    { id: 'deckel', name: 'Deckel mit Gummischutz', d: deckel, need: () => ['geblaese.rad'], bolts: () => DSCHR.map(([a, b]) => [UX + a, UY + b]), nm: 2, min: 4, preis: 7, fit: 'code', lager: 1, hinweis: 'Er hält Regenwasser und Staub fern, die der Lüfter genau hierher bläst.' },
  ]);
  szene(S.zvert, { bg: ubgrund, ordnung: reihez, name: () => 'Unterbrecher', ort: (c) => (hat(c) ? ['Unter\u00adbrecher', 'Kontakte'] : '') });

  // ---------- Vergaser auf der Werkbank ----------
  /* Im Schnitt: Die Luft fällt von oben durch zwei Schächte. Links der kleine für jeden Tag, rechts der große, den das Gestänge erst auf den letzten Millimetern vom Gaspedal öffnet. */
  const SCH = { 1: [176, 20, 12, 18], 2: [246, 27, 17, 25] };
  const schacht = (n) => { const [x, o, v, u] = SCH[n]; return `<path d="M${x - o} 108V130Q${x - o} 144 ${x - v} 158V170Q${x - u} 190 ${x - u} 208V308H${x + u}V208Q${x + u} 190 ${x + v} 170V158Q${x + o} 144 ${x + o} 130V108Z" fill="#e3e7dc" stroke="${O}" stroke-width="1.4"/>` + L(`M${x - v - 14} 164H${x}`, '#59646a', 7) + L(`M${x - v - 14} 164H${x + 1}`, BENZIN, 3.6); };
  function vergasgrund(c, j) {
    return grund('#b9bfba') + box(-10, 344, 380, 70, 4, '#8a6d4a') + L('M0 356H360M0 378H360', '#6f5537', 2, .6)
      + P('M48 112H326V250H292V312H136V262H48Z', '#a9b3b7') + `<path d="M58 124H142V236H58Z" fill="#dfe3da" stroke="${O}" stroke-width="1.4"/><path d="M60 160H140V234H60Z" fill="${BENZIN}" fill-opacity=".55"/>` + schacht(1) + schacht(2)
      + L('M76 248V256H148V170H164', '#59646a', 6) + L('M76 248V256H148V170H164', BENZIN, 3) + L('M116 248V262H212V172H226', '#59646a', 6) + L('M116 248V262H212V172H226', BENZIN, 3) // Wege von den Hauptdüsen in die Lufttrichter
      + box(128, 306, 172, 14, 2, '#8b969b') + T(74, 46, 'Luft', 13, '#46525a') + L('M104 28V58M96 50l8 9l8 -9', '#3d5f7d', 3.4) + T(306, 334, 'zum Motor', 13, '#46525a', 'end');
  }
  const vschwimmer = () => box(66, 148, 68, 44, 14, '#d9c79a') + L('M80 160H120', '#fff', 2.4, .5) + L('M100 148V136', MESSING, 4);
  const vnadel = () => box(86, 112, 28, 13, 3, MESSING) + P('M92 125h16l-5 13h-6z', STAHL, 1.2) + `<rect x="78" y="104" width="44" height="38" fill="#000" fill-opacity="0"/>`;
  const duese = (x, y, n, name) => box(x - 9, y - 15, 18, 30, 3, MESSING) + L(`M${x - 6} ${y + 9}h12`, O, 2) + T(x, y + 3, name, 13, '#23282b') + `<rect x="${x - 18}" y="${y - 20}" width="36" height="54" fill="#000" fill-opacity="0"/>`;
  const vleer = () => box(196, 118, 16, 30, 3, MESSING) + L('M199 123h10', O, 2) + L('M204 148V286H194', '#59646a', 5) + L('M204 148V286H194', BENZIN, 2.4) + `<rect x="190" y="110" width="28" height="60" fill="#000" fill-opacity="0"/>`;
  const vmembran = () => P('M288 184H306L322 194V238L306 248H288Z', ALU) + `<path d="M306 188Q298 216 306 244" fill="none" stroke="#5f4632" stroke-width="4"/>` + L('M322 216H338L346 280', O, 8) + L('M322 216H338L346 280', '#c6ced1', 5) + disc(338, 216, 5, STAHL) + L('M288 200H274V132', '#59646a', 5) + L('M288 200H274V132H262', MESSING, 3) + [[296, 192], [296, 240]].map(([x, y]) => schraube(x, y, 3.4)).join('');
  /** Drosselklappe einer Stufe. w = Öffnung in Grad */
  const klappenbild = (n, w = 0) => { const [x, , , u] = SCH[n]; return `<g transform="rotate(${-12 - w} ${x} 284)">${box(x - u + 1, 281, 2 * u - 2, 6, 2, MESSING)}</g>` + disc(x, 284, 7.500, STAHL) + disc(x, 284, 2.6, LOCH, 1) + `<rect x="${x - u}" y="262" width="${2 * u}" height="44" fill="#000" fill-opacity="0"/>`; };
  const vdeckel = () => `<path d="M40 82H330V112H40Z M${SCH[1][0] - 20} 82V112H${SCH[1][0] + 20}V82Z M${SCH[2][0] - 27} 82V112H${SCH[2][0] + 27}V82Z" fill="url(#mAlu)" fill-rule="evenodd" stroke="${O}" stroke-width="1.8"/>` + box(36, 108, 298, 6, 1, '#d8cdb4') + `<g transform="rotate(-24 ${SCH[1][0]} 74)">${box(SCH[1][0] - 19, 71, 38, 6, 2, '#c6ced1')}</g>` + P(`M${SCH[1][0] - 20} 82V54H${SCH[1][0] - 26}V82ZM${SCH[1][0] + 20} 82V54H${SCH[1][0] + 26}V82Z`, ALU) + disc(SCH[1][0], 74, 6, STAHL) + L(`M${SCH[1][0]} 74L${SCH[1][0] + 30} 40`, O, 7) + L(`M${SCH[1][0]} 74L${SCH[1][0] + 30} 40`, '#c6ced1', 4.4) + disc(SCH[1][0] + 30, 40, 5, MESSING) + L(`M${SCH[1][0] + 34} 38Q280 18 344 22`, O, 6) + L(`M${SCH[1][0] + 34} 38Q280 18 344 22`, '#59646a', 3.4) + VDSCHR.map(([x, y]) => schraube(x, y, 4.4)).join('') + box(20, 90, 24, 12, 3, MESSING);
  const VDSCHR = [[54, 97], [140, 97], [208, 97], [312, 97]];
  const reihev = eigeneTeile('vergas', [
    { id: 'klappe', name: 'Drosselklappe der ersten Stufe', d: () => klappenbild(1), need: () => ['motor.vergaser'], bolts: () => [[SCH[1][0], 284]], nm: 2, min: 35, preis: 19, fit: 'code', hinweis: 'Ihre Welle bewegt sich bei jedem Gasgeben. Ist sie ausgeschlagen, saugt der Motor an ihr vorbei Nebenluft.' },
    { id: 'klappe2', name: 'Drosselklappe der zweiten Stufe', d: () => klappenbild(2), need: () => ['motor.vergaser'], bolts: () => [[SCH[2][0], 284]], nm: 2, min: 35, preis: 19, fit: 'code', hinweis: 'Sie öffnet erst, wenn die erste schon weit offen ist. Wer nie Vollgas gibt, bewegt sie nie, und dann klemmt sie irgendwann.', tun: { id: 'gaengig', label: 'Zweite Stufe reinigen und gängig machen', min: 15, immer: 1, stoff: 'reiniger', danach: 'Bei Vollgas stehen jetzt beide Klappen senkrecht, und beim Loslassen schnappen sie zu.' } },
    { id: 'lduese', name: 'Leerlaufdüse', d: vleer, need: () => ['motor.vergaser'], min: 5, preis: 5, fit: 'code', lager: 1, tool: '', hinweis: 'Ihr Loch ist nicht einmal einen halben Millimeter weit. Ein Körnchen aus dem Tank genügt, und der Motor stirbt an jeder Kreuzung.', tun: { id: 'ausblasen', label: 'Mit Luft ausblasen', min: 6, lose: 1, tool: 'kompri', danach: 'Durch die Bohrung sieht man wieder das Licht.' } },
    { id: 'hduese', name: 'Hauptdüse der ersten Stufe', d: () => duese(76, 236, 1, '1'), need: () => ['vergas.deckel', 'vergas.schwimmer'], min: 5, preis: 5, fit: 'code', lager: 1, hinweis: 'Durch sie kommt das Benzin bei normaler Fahrt. Nie mit Draht hineinfahren, das weitet sie.', tun: { id: 'ausblasen', label: 'Mit Luft ausblasen', min: 6, lose: 1, tool: 'kompri', danach: 'Durch die Bohrung sieht man wieder das Licht.' } },
    { id: 'hduese2', name: 'Hauptdüse der zweiten Stufe', d: () => duese(116, 236, 2, '2'), need: () => ['vergas.deckel', 'vergas.schwimmer'], min: 5, preis: 5, fit: 'code', lager: 1, hinweis: 'Sie arbeitet nur bei Vollgas. Beide Hauptdüsen haben dasselbe Gewinde und lassen sich vertauschen.', tun: { id: 'einsortieren', label: 'Beide Hauptdüsen nach ihrer Zahl einsetzen', min: 4, lose: 1, offen: ['vergas.hduese'], danach: 'Jede Düse sitzt wieder in ihrer Stufe.' } },
    { id: 'schwimmer', name: 'Schwimmer', d: vschwimmer, need: () => ['vergas.deckel'], min: 5, preis: 14, fit: 'code', hinweis: 'Er hebt sich mit dem Benzin und drückt die Nadel zu. Hat er ein Loch, geht er unter, und die Kammer läuft über.', tun: { id: 'stand', label: 'Schwimmerstand einstellen', min: 12, immer: 1, danach: 'Das Benzin steht genau so hoch, wie es soll.' } },
    { id: 'nadel', name: 'Schwimmernadelventil', d: vnadel, need: () => ['vergas.deckel'], min: 6, preis: 9, fit: 'code', lager: 1, tool: '', hinweis: 'Es sperrt den Zulauf, sobald die Kammer voll ist.' },
    { id: 'membran', name: 'Membran der Beschleunigerpumpe', d: vmembran, need: () => ['motor.vergaser'], bolts: () => [[296, 192], [296, 240]], nm: 2, min: 12, preis: 9, fit: 'code', lager: 1, hinweis: 'Bei jedem Tritt aufs Gas spritzt sie einen kleinen Schluck Benzin in den Schacht, rund 0,7 Kubikzentimeter. Ohne ihn hustet der Motor beim Anfahren.' },
    { id: 'deckel', name: 'Vergaserdeckel mit Starterklappe', d: vdeckel, need: () => ['motor.vergaser'], bolts: () => VDSCHR, nm: 3, min: 8, preis: 26, fit: 'code', hinweis: 'Die Starterklappe sitzt nur über dem kleinen Schacht. Zieht man am Knopf im Armaturenbrett, macht sie ihn zu, und der Motor saugt fast nur Benzin.', tun: { id: 'einhaengen', label: 'Starterzug einhängen und einstellen', min: 12, immer: 1, danach: 'Ist der Knopf drinnen, steht die Klappe ganz offen. Ist er heraußen, ist sie ganz zu.' } },
  ]);
  szene(S.vergas, { bg: vergasgrund, ordnung: reihev });

  // ---------- Köpfe, Zylinder und Kolben: der ganze Boxer im Schnitt, von vorn ----------
  /* Beide Kolben laufen immer gegengleich, darum heben sich ihre Kräfte fast auf. Zwischen Kopf und Zylinder liegt keine Dichtung: Metall liegt auf Metall, eingeschliffen wie ein Ventil in seinem Sitz.
     Die Nockenwelle liegt unter der Kurbelwelle. Ihre Stoßstangen laufen in dünnen Rohren unter den Zylindern nach außen. */
  const MITTE = [180, 190], ENG = .95, seite = (n, s) => `<g transform="matrix(${n === 1 ? ENG : -ENG} 0 0 1 ${z(180 - (n === 1 ? 180 : -180) * ENG)} 0)">${s}</g>`, mx = (n, x) => z(180 + (n === 1 ? 1 : -1) * (x - 180) * ENG);
  const NOCK = [180, 268], rippen = (x0, n, w, y, h) => wieder(n, (i) => box(x0 + i * w, y, z(w * .5), h, 1, i % 2 ? '#aab4b8' : '#c6ced1'));
  function kopfgrund(c, j) {
    const [x, y] = MITTE;
    return grund('#454e4c') + P('M-6 -6H366V34Q250 18 180 18T-6 38Z', lack(c, j, .62)) + L('M-6 38Q110 18 180 18T366 34', lack(c, j, .84), 4)
      + (da(j, 'motor.saugrohr') ? [1, 2].map((n) => seite(n, rohr('M180 78Q236 78 268 96T302 134', 15))).join('') + box(148, 68, 64, 18, 4, ALU) + (da(j, 'motor.vergaser') ? box(152, 40, 56, 30, 5, ALU) + disc(180, 34, 26, NACHT) : '') : '')
      + P('M142 118H218V292H250V326Q250 338 238 338H122Q110 338 110 326V292H142Z', '#b4bdc1') + `<path d="M152 128H208V300H238V322H122V300H152Z" fill="#59646a" stroke="${O}" stroke-width="1.2"/><path d="M122 306H238V322H122Z" fill="${OEL}"/>` + rippen(118, 21, 6, 338, 12)
      + disc(x, y, 34, '#6b767a') + disc(x, y, 12, STAHL) + disc(...NOCK, 13, STAHL) + P(`M${NOCK[0] - 12} ${NOCK[1] - 5}Q${NOCK[0]} ${NOCK[1] - 30} ${NOCK[0] + 12} ${NOCK[1] - 5}Z`, STAHL) + disc(...NOCK, 5, '#59646a', 1)
      + [1, 2].map((n) => seite(n, box(196, 256, 20, 13, 3, STAHL) + (weg(j, `kopf.kolben${n}`) ? L('M192 190L232 204', O, 13) + L('M192 190L232 204', '#aab4b8', 10) + disc(234, 205, 9, STAHL) + disc(234, 205, 4.6, LOCH, 1) : L('M192 190H248', O, 13) + L('M192 190H248', '#aab4b8', 10)) + disc(192, 190, 11, '#aab4b8') + disc(192, 190, 5, '#59646a', 1) + (weg(j, `kopf.zyl${n}`) ? box(212, 154, 8, 72, 1, LOCH) + (weg(j, `kopf.rohre${n}`) ? disc(218, 262, 6, LOCH, 1.2) : '') : ''))).join('')
      + T(324, 300, 'links', 14, '#e8ece9') + T(36, 300, 'rechts', 14, '#e8ece9');
  }
  /** Kolben im Schnitt mit seinen drei Ringen. f = Farbe, frei = so viel weniger Durchmesser */
  const kolben = (n, f = ALU, ringe = '#59646a') => seite(n, P('M236 160H266Q271 160 271 165V215Q271 220 266 220H236V206H240V174H236Z', f) + [256, 261, 266].map((x, i) => box(x, 158, i === 2 ? 2 : 2.6, 64, .5, ringe, 0)).join('') + disc(247, 190, 8, STAHL) + disc(247, 190, 4, '#59646a', 1));
  const zylinder = (n) => seite(n, `<path d="M218 146H284V158H218ZM218 222H284V234H218Z" fill="${GUSS}" stroke="${O}" stroke-width="1.6"/>` + wieder(8, (i) => box(221 + i * 8, 130, 4, 18, 1, '#8b969b') + box(221 + i * 8, 232, 4, 18, 1, '#8b969b')) + box(212, 142, 8, 96, 1, '#8b969b'));
  /** Zylinderkopf im Schnitt mit beiden Ventilen. Auslass unten, Einlass oben */
  const kopfbild = (n) => seite(n, P('M284 134H292V120H312V134H322Q330 134 330 142V238Q330 246 322 246H312V262H292V246H284V223Q302 214 302 190Q302 166 284 157Z', ALU) + L('M302 122V146Q302 158 296 166', LOCH, 7) + L('M302 260V234Q302 222 296 214', '#4a3a30', 7) + [[1, 168, 158], [-1, 212, 222]].map(([, a, b]) => L(`M298 ${a}L334 ${b}`, O, 5) + L(`M298 ${a}L334 ${b}`, '#dfe5e7', 3) + L(`M291 ${a - (b - a) * .1 - 9}L297 ${a - (b - a) * .1 + 9}`, O, 6) + L(`M291 ${a - (b - a) * .1 - 9}L297 ${a - (b - a) * .1 + 9}`, '#aab4b8', 3.4)).join('') + rippen(286, 6, 7, 112, 9) + rippen(286, 6, 7, 260, 9) + KMUTTERN.map(([x, y]) => sechseck(x, y, 5.500)).join(''));
  const KMUTTERN = [[289, 142], [321, 142], [307, 240]];
  const stossrohr = (n) => seite(n, L('M216 264L290 252', O, 14) + L('M216 264L290 252', '#8b969b', 11) + L('M220 261L286 250', '#fff', 1.8, .35) + box(214, 257, 8, 15, 3, '#5f4632') + box(284, 245, 8, 15, 3, '#5f4632'));
  const stangenbild = (n) => seite(n, L('M214 264L338 244', O, 5.600) + L('M214 264L338 244', '#dfe5e7', 3.4) + disc(338, 244, 4, STAHL));
  const kippbild = (n, spiel = 0) => seite(n, box(330, 152, 7, 96, 2, '#8b969b') + `<g transform="translate(${spiel} 0)">` + P('M334 250Q328 238 334 228L340 206L334 158Q332 150 340 150L346 156L350 206L346 240Q344 252 334 250Z', STAHL) + '</g>' + disc(343, 206, 6.500, '#8b969b') + disc(343, 206, 2.4, LOCH, 0) + sechseck(341, 240, 5, MESSING));
  const deckelbild = (n) => seite(n, P('M328 146H340Q356 150 356 176V222Q356 250 340 254H328Z', BLECH) + box(325, 144, 5, 112, 1, '#5f4632') + L('M345 162Q350 170 350 186V210', '#fff', 2.4, .35) + sechseck(354, 200, 6.500));
  const paar = (fn) => () => fn(1) + fn(2), beidseits = (l) => [1, 2].flatMap((n) => l.map(([x, y]) => [mx(n, x), y]));
  const reihek = eigeneTeile('kopf', [
    ...[1, 2].flatMap((n) => [
      { id: `kolben${n}`, name: `Kolben ${SEITE[n]} mit Ringen`, d: () => kolben(n), need: () => [`kopf.zyl${n}`], min: 25, preis: 78, fit: 'mm', tool: 'seeger', toolrein: 'kolben', hinweis: 'Der Bolzen steckt zwischen zwei Sicherungsringen. Kolben und Zylinder kauft man als Paar, sie sind nach Klassen sortiert.' },
      { id: `rohre${n}`, name: `Stößelrohre ${SEITE[n]} mit Dichtungen`, d: () => stossrohr(n), need: () => [`kopf.kopf${n}`], min: 15, preis: 14, fit: 'code', lager: 1, hinweis: 'Zwei dünne Rohre unter dem Zylinder. Durch sie laufen die Stoßstangen, und das Öl vom Kopf fließt darin zurück. An den Enden sitzen Gummis, eine Feder drückt sie an.' },
      { id: `zyl${n}`, name: `Zylinder ${SEITE[n]}`, d: () => zylinder(n), need: () => [`kopf.kopf${n}`, `kopf.rohre${n}`], min: 20, preis: 118, fit: 'mm', hinweis: 'Ein Gussrohr mit Kühlrippen. Bohrung 74 Millimeter, bei 70 Millimeter Hub.' },
      { id: `kopf${n}`, name: `Zylinderkopf ${SEITE[n]}`, d: () => kopfbild(n), need: () => ['kopf.stangen', 'motor.saugrohr', 'geblaese.oelrohre', `heizung.tauscher${n}`], bolts: () => KMUTTERN.map(([x, y]) => [mx(n, x), y]), nm: 22, kreuz: 1, min: 40, preis: 295, fit: 'code', hinweis: 'Zwischen Kopf und Zylinder liegt keine Dichtung. Die Flächen sind aufeinander eingeschliffen. Zuerst zieht man die drei Muttern mit 10 Newtonmeter an, dann mit 22.', tun: { id: 'einschleifen', label: 'Kopf und Zylinder aufeinander einschleifen', min: 45, lose: 1, tool: '', stoff: 'reiniger', danach: 'Rundum liegt ein matter, geschlossener Ring. So dichtet es ohne Dichtung.' } },
    ]),
    { id: 'stangen', name: 'Stoßstangen (Satz)', d: paar(stangenbild), need: () => ['kopf.kipp'], min: 8, preis: 34, fit: 'code', hinweis: 'Vier dünne Stangen. Das rundere Ende gehört zum Kipphebel. Beim Einbau klebt man sie mit etwas Fett in die Rohre, sonst fallen sie heraus.' },
    { id: 'kipp', name: 'Kipphebel mit Achsen', d: () => kippbild(1) + kippbild(2), need: () => ['kopf.deckel'], bolts: () => beidseits([[343, 206]]), nm: 14, min: 15, preis: 92, fit: 'code', hinweis: 'Jeder Kopf hat zwei. An jedem Hebel sitzt eine Schraube mit Kontermutter, mit ihr stellt man das Spiel ein.' },
    { id: 'deckel', name: 'Ventildeckel (Paar)', d: paar(deckelbild), need: () => [], bolts: () => beidseits([[354, 200]]), nm: 6, min: 5, preis: 12, fit: 'code', lager: 1, hinweis: 'Zwei Deckel, wie Puddingformen, jeder mit einer einzigen Mutter. Gerechnet werden nur die beiden Dichtungen. Unter dem Auto steht jetzt besser eine Wanne.' },
  ]);
  arbeit('kopf', 'kipp', { danach: 'Alle vier Ventile haben wieder ihr Maß: 0,20 mm bei kaltem Motor.' });
  szene(S.kopf, { bg: kopfgrund, ebene: { vor: 'kolben1', d: () => '' }, ordnung: reihek, name: 'Köpfe & Zylinder', ort: ['Köpfe & Zylinder', 'Köpfe'] });

  // ---------- Kurbelgehäuse auf der Werkbank ----------
  /* Das Gehäuse ist in der Mitte senkrecht geteilt. Man legt es auf die rechte Hälfte, hebt die linke ab und schaut hinein: oben die Kurbelwelle, darunter die Nockenwelle. Links im Bild ist vorn. */
  const KA = 150, NA = 246, NOCKEN4 = [96, 122, 176, 202];
  function blockgrund(c, j) {
    if (da(j, 'heben.motor')) return grund('#b9bfba') + box(-10, 344, 380, 70, 4, '#8a6d4a') + L('M0 356H360M0 378H360', '#6f5537', 2, .6) + T(180, 190, 'Der Motor steckt noch im Auto.', 15, '#46525a');
    return grund('#b9bfba') + box(-10, 352, 380, 60, 4, '#8a6d4a') + L('M0 364H360M0 384H360', '#6f5537', 2, .6)
      + P('M54 64H300Q314 64 314 78V292Q314 336 276 338H92Q54 336 54 292Z', ALU) + P('M70 84H298V288Q298 320 268 320H100Q70 320 70 288Z', '#6b767a') + rippen(90, 28, 7, 338, 12)
      + [70, 268].map((x) => box(x, KA - 34, 30, 68, 5, '#aab4b8') + box(x + 2, KA - 15, 26, 30, 2, LOCH) + box(x, NA - 22, 30, 44, 4, '#aab4b8') + box(x + 2, NA - 11, 26, 22, 2, LOCH)).join('') + [[62, 74], [180, 74], [306, 84], [62, 326], [180, 330], [304, 320]].map(([x, y]) => disc(x, y, 4, LOCH, 1)).join('')
      + T(20, 60, 'vorn', 13, '#46525a', 'start') + T(346, 60, 'Schwungrad', 13, '#46525a', 'end');
  }
  const schalen = () => [70, 268].map((x) => box(x + 1, KA - 20, 28, 8, 2, MESSING) + box(x + 1, KA + 12, 28, 8, 2, MESSING)).join('');
  /** Kurbelwelle von der Seite, mit den beiden Pleueln. Alles ist verpresst, zerlegen kann man sie nicht */
  const kurbel = () => box(24, KA - 9, 90, 18, 2, STAHL) + box(12, KA - 6, 16, 12, 2, '#8b969b') + box(246, KA - 13, 72, 26, 2, STAHL) + box(312, KA - 32, 12, 64, 3, STAHL) + [[106, -1], [160, 0], [218, 1]].map(([x, s]) => box(x, KA - 42 + (s === -1 ? 0 : 0), 18, 84, 7, '#aab4b8')).join('') + [[124, -20], [178, 20]].map(([x, d]) => box(x, KA + d - 11, 36, 22, 2, STAHL) + box(x + 5, KA + d - 22, 26, 44, 9, '#8b969b') + disc(x + 18, KA + d, 14, '#c6ced1') + disc(x + 18, KA + d, 8, MESSING) + disc(x + 18, KA + d, 5.500, LOCH, 1)).join('') + box(240, KA - 32, 14, 64, 2, '#c6ced1') + wieder(9, (i) => L(`M240 ${KA - 28 + i * 7}h14`, O, 1.2, .6));
  const nockenwelle = () => box(28, NA - 8, 276, 16, 2, STAHL) + box(14, NA - 5, 16, 10, 1, '#8b969b') + NOCKEN4.map((x, i) => box(x, NA - (i % 2 ? 22 : 12), 15, 34, 5, '#c6ced1')).join('') + box(238, NA - 64, 16, 128, 2, '#aab4b8') + wieder(18, (i) => L(`M238 ${NA - 60 + i * 7}h16`, O, 1.2, .6)) + disc(246, NA - 58, 2.6, '#c23a2d', .8);
  const stoessel = (c, j) => [[NOCKEN4[2] + 7.500, NA + 32], [NOCKEN4[3] + 7.500, NA + 32], ...(weg(j, 'block.hdeckel') ? [[20, 342], [40, 342]] : [])].map(([x, y]) => disc(x, y, 9, '#dfe5e7') + disc(x, y, 4, '#8b969b', 1)).join(''); // zwei gehören in die abgehobene Hälfte und liegen auf der Bank
  const oelpumpe = () => P(`M8 ${NA - 30}H46Q52 ${NA - 30} 52 ${NA - 24}V${NA + 24}Q52 ${NA + 30} 46 ${NA + 30}H8Z`, ALU) + box(2, NA - 24, 9, 48, 2, '#8b969b') + [-20, 0, 20].map((d) => schraube(14, NA + d, 3.6)).join('') + T(33, NA + 5, 'Öl', 13, '#46525a');
  const kdeckel = () => P('M54 64H300Q314 64 314 78V292Q314 336 276 338H92Q54 336 54 292Z', ALU) + disc(142, 152, 56, '#8b969b') + disc(142, 152, 47, LOCH) + [[-46, -46], [46, -46], [0, 66]].map(([a, b]) => box(142 + a - 4, 152 + b - 4, 8, 8, 4, STAHL)).join('') + L('M70 250H298', 'rgba(0,0,0,.25)', 2.4) + [0, 1].map((i) => disc(NOCKEN4[i] + 7.500, NA + 32, 7, LOCH, 1.4)).join('') + rippen(214, 8, 10, 100, 100) + BSCHR.map(([x, y]) => schraube(x, y, 5)).join('') + L('M74 76H286', '#fff', 3, .3);
  const BSCHR = [[64, 78], [180, 76], [302, 78], [66, 300], [180, 326], [302, 296]];
  const reiheb = eigeneTeile('block', [
    { id: 'hlager', name: 'Hauptlager (Satz)', d: schalen, need: () => ['block.welle'], min: 25, preis: 64, fit: 'mm', hinweis: 'Zwei Lager tragen die ganze Welle. Sie halten lang, wenn das Öl sauber ist und der Ölkühler Luft bekommt.' },
    { id: 'nocken', name: 'Nockenwelle mit Zahnrad', d: nockenwelle, need: () => ['block.hdeckel', 'block.pumpe'], min: 20, preis: 168, fit: 'code', hinweis: 'Sie treibt die Ventile, die Benzinpumpe, die Ölpumpe und den Unterbrecher. Ihr Zahnrad hat doppelt so viele Zähne wie das der Kurbelwelle.', tun: { id: 'marken', label: 'Zahnräder auf ihre Marken setzen', min: 10, immer: 1, tool: '', danach: 'Der Punkt am kleinen Rad steht genau zwischen den zwei Punkten am großen.' } },
    { id: 'welle', name: 'Kurbelwelle mit Pleueln', d: kurbel, need: () => ['block.hdeckel'], min: 25, preis: 390, fit: 'code', hinweis: 'Welle und Pleuel sind kalt verpresst. Ist ein Lager hin, tauscht man sie im Ganzen.' },
    { id: 'stoessel', name: 'Stößel (vier Stück)', d: stoessel, need: () => ['block.nocken'], min: 10, preis: 44, fit: 'code', hinweis: 'Kleine Töpfe zwischen Nocken und Stange. Jeder kommt an seinen alten Platz zurück.' },
    { id: 'hdeckel', name: 'Linke Gehäusehälfte', d: kdeckel, need: () => ['heben.motor', 'kopf.kolben1', 'kopf.kolben2', 'kupplung.schwung', 'zvert.platte', 'oel.filter'], bolts: () => BSCHR, nm: 22, kreuz: 1, min: 45, preis: 0, hinweis: 'Auch zwischen den Hälften liegt keine Dichtung, nur eine hauchdünne Raupe Dichtmittel.' },
    { id: 'pumpe', name: 'Ölpumpe', d: oelpumpe, need: () => ['heben.motor', 'zvert.platte'], bolts: () => [-20, 0, 20].map((d) => [14, NA + d]), nm: 14, min: 25, preis: 96, fit: 'code', hinweis: 'Zwei Zahnräder in einem Gehäuse, vorn auf der Nockenwelle. Seitlich dürfen sie höchstens 0,10 Millimeter Luft haben.' },
  ]);
  szene(S.block, { bg: blockgrund, ordnung: reiheb, name: 'Kurbelgehäuse', ort: ['Kurbel\u00adgehäuse', 'Gehäuse'] });

  // ---------- Ölfilter, Überdruckventil und Entlüftung: der Motor von der linken Seite ----------
  const FILTER = [104, 252];
  function oelgrund(c, j) {
    const seiteL = lack(c, j, .62);
    return grund('#454e4c') + P('M-6 -6H366V26Q200 10 -6 42Z', seiteL) + L('M-6 42Q200 10 366 26', lack(c, j, .84), 4)
      + P('M52 108H300Q312 108 312 120V286Q312 322 280 324H84Q52 322 52 286Z', ALU) + box(300, 96, 60, 190, 4, GUSS) + rippen(74, 31, 7, 324, 14) + L('M60 214H306', 'rgba(0,0,0,.2)', 2)
      + (weg(j, 'geblaese.kasten') ? '' : P('M18 74H54V310H18Z', BLECH)) + [0, 1].map((i) => L(`M${166 + i * 32} 176L${160 + i * 40} 226`, O, 13) + L(`M${166 + i * 32} 176L${160 + i * 40} 226`, '#8b969b', 10)).join('')
      + box(118, 86, 128, 100, 6, '#8b969b') + wieder(12, (i) => L(`M112 ${92 + i * 8}H252`, '#c6ced1', 3)) + P('M136 100H228Q236 100 236 110V162Q236 174 224 174H140Q128 174 128 162V110Q128 100 136 100Z', BLECH) + sechseck(182, 138, 8) + T(182, 204, 'Zylinder links', 12, '#46525a')
      + disc(...FILTER, 24, '#8b969b') + disc(...FILTER, 9, LOCH, 1.2) + disc(236, 262, 9, LOCH) + disc(276, 236, 8, LOCH) + disc(182, 330, 10, LOCH) + box(252, 88, 34, 22, 3, '#8b969b');
  }
  const oelfilter = () => disc(...FILTER, 37, '#2f6fa8') + ring(...FILTER, 30, 2, 'rgba(255,255,255,.35)') + rays(...FILTER, 12, () => '<path d="M0 -36v7" stroke="#173a5a" stroke-width="3"/>') + disc(...FILTER, 14, '#e8ece9', 1) + T(FILTER[0], FILTER[1] + 5, 'ÖL', 12, '#173a5a');
  const ablass = () => sechseck(182, 334, 15) + ring(182, 334, 16, 2.4, '#c9853f') + disc(182, 334, 4, '#59646a', 1);
  const druckventil = () => sechseck(236, 262, 15) + disc(236, 262, 6, '#8b969b', 1.2) + ring(236, 262, 17, 2, '#c9853f');
  const schalter = () => sechseck(276, 236, 11, MESSING) + disc(276, 236, 6, NACHT) + L('M276 236Q306 226 346 198', O, 5.600) + L('M276 236Q306 226 346 198', '#3f8a4c', 3.2);
  /** Einfüllstutzen mit Peilstab und Entlüftung. Darin sitzt ein kleines Ventil aus Gummi, es lässt die Gase nur hinaus */
  const entlueft = () => P('M250 92V54Q250 44 260 44H280Q290 44 290 54V92Z', NACHT) + box(246, 34, 48, 14, 5, '#1b1f21') + L('M258 60V84M282 60V84', '#4a5458', 3) + hose('M250 62Q206 56 196 40T150 26', 10, '#30383c') + box(262, 22, 16, 13, 3, '#c9a24a');
  const reiheo = eigeneTeile('oel', [
    { id: 'ablass', name: 'Ölablassschraube mit Kupferring', d: ablass, need: () => [], bolts: () => [[182, 334]], nm: 35, min: 8, preis: 6, fit: 'mm', lager: 1, nass: 'oel', hinweis: 'Sie sitzt an der tiefsten Stelle. Hinein kommen 2,3 Liter, mit neuem Filter 2,7.' },
    { id: 'filter', name: 'Ölfilter', d: oelfilter, need: () => ['oel.ablass'], min: 8, preis: 8, fit: 'code', lager: 1, tool: 'oelset', toolrein: '', hinweis: 'Eine kleine Patrone, seit 1970 außen angeschraubt. Von Hand fest genügt.' },
    { id: 'schalter', name: 'Öldruckschalter', d: schalter, need: () => [], bolts: () => [[276, 236]], nm: 22, min: 8, preis: 12, fit: 'code', lager: 1, hinweis: 'Solange kein Druck da ist, verbindet er die Lampe mit Masse, und sie leuchtet.' },
    { id: 'regler', name: 'Überdruckventil mit Feder', d: druckventil, need: () => ['oel.ablass'], bolts: () => [[236, 262]], nm: 42, min: 12, preis: 16, fit: 'code', lager: 1, hinweis: 'Ein kleiner Kolben und eine Feder. Ist das Öl kalt und dick, lässt es den Überschuss zurück in die Wanne.', tun: { id: 'gaengig', label: 'Kolben reinigen und gängig machen', min: 12, lose: 1, stoff: 'reiniger', danach: 'Der Kolben gleitet von selbst in seine Bohrung.' } },
    { id: 'entlueft', name: 'Entlüftung mit Einfüllstutzen', d: entlueft, need: () => [], bolts: () => [[256, 88], [284, 88]], nm: 8, min: 12, preis: 48, fit: 'code', lager: 1, hinweis: 'Bei einem Boxer laufen beide Kolben zugleich nach innen und pressen die Luft im Gehäuse zusammen. Ein Ventil aus Gummi lässt sie hinaus, aber nicht mehr herein. So herrscht innen meist Unterdruck, und das Öl bleibt drinnen.' },
  ]);
  szene(S.oel, { bg: oelgrund, ordnung: reiheo, name: 'Ölkreislauf', ort: ['Ölkreislauf', 'Öl'] });

  // ---------- Motor ausbauen: von vorn gesehen, am Kran ----------
  const HL = [[126, 316], [234, 316]];
  function hebgrund(c, j) {
    const halb = (s) => `<g transform="translate(180 0) scale(${s} 1)">${P('M200 -10H132Q150 60 146 130T152 250H200Z', lack(c, j))}${P('M150 -10Q164 60 159 130T165 250H200V-10Z', lack(c, j, .55), 1)}</g>`;
    return grund('#39423f') + P('M30 20H330V300H30Z', '#48524f', 1) + (weg(j, 'kupplung.getriebe') ? '' : disc(180, 176, 62, '#8b969b') + disc(180, 176, 20, STAHL)) + halb(-1) + halb(1) + rohr('M20 330H340', 18, '#3a4347') + [84, 276].map((x) => box(x - 9, 330, 18, 80, 2, '#3a4347')).join('')
      + (weg(j, 'heben.lager') ? HL.map(([x]) => disc(x, 326, 5, LOCH, 1)).join('') + Kurbel.kran(c, j) : '') + (weg(j, 'heben.motor') ? T(180, 208, 'Der Motor steht auf der Werkbank.', 14) : '');
  }
  /** Der Motor hängt am Kran, so wie er gerade aussieht: mit oder ohne Lüfterkasten */
  const motorvorn = (c, j) => `<g transform="translate(180 186) scale(.82) translate(-180 -186)">${(weg(j, 'geblaese.lima') || !weg(j, 'geblaese.kasten') ? '' : lichtmaschine()) + vornmotor(j) + (weg(j, 'geblaese.kasten') ? '' : (weg(j, 'geblaese.rad') ? disc(...KW, FAN, LOCH) : '') + kasten() + (weg(j, 'geblaese.rad') ? '' : luefterrad()))}</g>`;
  const motorlager = () => HL.map(([x, y]) => P(`M${x - 18} 290H${x + 18}L${x + 11} 306H${x - 11}Z`, '#8b969b') + box(x - 16, y - 8, 32, 15, 5, GUMMI) + disc(x, y, 5, STAHL, 1)).join('');
  const motorkabel = () => hose('M44 40Q40 110 84 146', 6, '#1f2426') + hose('M52 34Q110 60 120 96', 5, '#c23a2d') + hose('M316 46Q306 110 268 146', 6, '#1f2426') + L('M308 36Q262 60 236 100', '#c6ced1', 2.6) + [[78, 138], [258, 138]].map(([x, y]) => box(x, y, 16, 12, 2, '#5f7a5c')).join('');
  const reihehb = eigeneTeile('heben', [
    { id: 'motor', name: 'Motor', d: motorvorn, need: () => ['kupplung.getriebe', 'heben.kabel', 'heben.lager', 'motor.luftfilter', 'motor.bschlauch', 'motor.zkabel', 'heizung.schlauch1', 'heizung.schlauch2', 'abgas.vtopf'], min: 40, preis: 1250, fit: 'code', hinweis: 'Neu heißt hier: ein überholter Austauschmotor. Er wiegt samt Lüfter so viel wie ein erwachsener Mensch, zwei Leute heben ihn auch ohne Kran.' },
    { id: 'lager', name: 'Vordere Motorlager', d: motorlager, need: () => [], bolts: () => HL, nm: 59, min: 20, preis: 26, fit: 'mm', lager: 1, hinweis: 'Zwei Gummiblöcke am vorderen Querrohr. Ein Boxer mit zwei Zylindern nickt im Leerlauf, das ist hier normal. Klopfen darf es nicht.' },
    { id: 'kabel', name: 'Kabel und Züge', d: motorkabel, need: () => [], min: 15, preis: 0, hinweis: 'Lichtmaschine, Zündspule, Anlasser, Öldruckschalter, dazu der Gaszug und der Starterzug.' },
  ]);
  szene(S.heben, { bg: hebgrund, ordnung: (l) => reihehb(l) });

  // ---------- Der Motorraum als Ganzes ----------
  /* Zwischen den beiden runden Kotflügeln steht der Motor so, wie man ihn auch in seiner Baugruppe sieht: oben die Spritzwand, unten der Lüfter. Darum ist es dieselbe Zeichnung, nur kleiner. */
  const RX = 57, RY = -10, RM = .628, tx = (x) => z(RX + RM * x), ty = (y) => z(RY + RM * y), recht = (x, y, b, h) => `M${x} ${y}h${b}v${h}h${-b}z`, feld = (x, y, b, h) => recht(tx(x), ty(y), z(b * RM), z(h * RM));
  function raum(c, j) {
    const f = Raum.hell((j && j.farbe) || c.farben[0]), d = (k) => da(j, `motor.${k}`), lampe = (x, s) => (s > 0 && weg(j, 'strom.scheinwerfer') ? disc(x, 232, 22, LOCH) : disc(x, 232, 22, STAHL) + disc(x, 232, 17, '#d5dfe1') + disc(x, 232, 10, '#eef6f6') + L(`M${x - 10} 222q9 -8 18 -2`, '#fff', 2.4));
    const fluegel = (s) => `<g transform="translate(170 0) scale(${s} 1)">${P('M94 -20L112 214Q140 246 166 232Q206 206 204 120Q202 40 176 -20Z', f)}${L('M184 14Q196 74 192 138', '#fff', 6, .3)}${L('M112 -18L128 206', 'rgba(0,0,0,.18)', 2.4)}</g>`;
    let s = '<rect x="-900" y="-900" width="2200" height="2200" fill="#aeb4ad"/>' + P('M-60 -60H400V-6Q170 -26 -60 -6Z', f);
    s += rohr('M30 252H310', 8, '#59666b') + `<g transform="translate(${RX} ${RY}) scale(${RM})">${motorgrund(c, j, 420)}${weg(j, 'heben.motor') ? '' : (d('saugrohr') ? saugrohr() : '') + (d('spule1') ? spule() : '') + (d('benzinp') ? pumpe() : '') + (d('vergaser') ? vergaser() : '') + (d('bschlauch') ? bschlauch() : '') + [1, 2].map((n) => (d(`kerze${n}`) ? sechseck(KX[n], KY, 11, '#59646a') + disc(KX[n], KY, 6.4, '#f1f2ee') : '')).join('') + (d('luftfilter') ? filter() : '') + (d('zkabel') ? zuendkabel() : '')}</g>`;
    return s + fluegel(-1) + fluegel(1) + lampe(32, -1) + lampe(308, 1) + rohr('M4 274H336', 11, STAHL) + [92, 248].map((x) => box(x - 7, 262, 14, 22, 4, STAHL)).join('');
  }
  const ZONEN = [
    ['kopf', 'Zylinder', feld(10, 180, 118, 100) + feld(232, 180, 118, 100), [tx(300), ty(250)]],
    ['motor', 'Zündung & Vergaser', feld(128, 74, 104, 144) + feld(54, 296, 98, 48), [170, ty(144)]],
    ['geblaese', 'Lüfter', feld(76, 348, 208, 62), [170, ty(376)]],
    ['ibrems', 'Bremsen vorn', feld(100, 26, 36, 70) + feld(224, 26, 36, 70), [168, ty(52)]],
    ['strom', 'Batterie', feld(40, 28, 58, 64) + recht(8, 208, 48, 48) + recht(284, 208, 48, 48), [tx(66), ty(96)]],
    ['hydr', 'LHM', feld(266, 26, 46, 58), [tx(292), ty(50)]],
    ['heizung', 'Heizung', feld(284, 88, 36, 90) + feld(40, 94, 36, 84), [tx(302), ty(102)]],
  ];
  const EXTRA = [['getriebe', feld(150, -4, 60, 28)]];

  // Kein Kühlwasser, und die Pleuel sind mit der Kurbelwelle verpresst
  ohne('kuehl'); ohne('pleuel');

  /** Für das Besprühen im Dunkeln: die Mitte jedes Zündkabels und vom Lüfter, hinter dem der Unterbrecher sitzt */
  const KABELMITTE = { 1: [214, 300], 2: [40, 262] }, LUEFTER = [180, 376];

  window.Ente = { hat, SPULE, KABELMITTE, LUEFTER, ZONEN, EXTRA, raum, SEITE, lack, vornmotor, motorvorn, hebgrund, luefterrad, laufrad, kasten, gitter, lichtmaschine, schraube, sechseck, riemenweg, KW, NW, FAN, KX, KY, spule, filter, UB, KASTEN, LANG, platte, nockenbild, kontaktbild, kondensator, klappenbild, SCH, kopfbild, kolben, zylinder, stossrohr, kippbild, kurbel, nockenwelle, FILTER, pappe, rohr, eigeneTeile, anders, arbeit, ohne, szene, eigen, nicht };
})();
