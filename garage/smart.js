/* Smart fortwo (Baureihe 450): der Dreizylinder im Heck mit zwei Kerzen je Zylinder, Krümmer und Turbolader in einem Guss, die Ladeluft,
   das Getriebe mit Schaltwalze und die beiden Elektromotoren, die kuppeln und schalten.
   Wie beim Käfer (kaefer.js) wirkt alles nur für dieses Auto, siehe sonder.js. Strom, Achse und Außenhaut stehen in smartrest.js.
   Gezeichnet ist der Motor so, wie man vom Sitz aus nach hinten in den Kofferraum schaut: oben ist hinten, links die Riemenseite (am Auto rechts), rechts das Getriebe. Zylinder 1 sitzt beim Riemen. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf, grund, marke } = Zeichne, MB = Motorbau, S = SCENES, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', KUPFER = 'url(#mKup)', NACHT = '#262c2f', LOCH = '#15181a', HEISS = '#8d7a68', GUMMI = '#2a3033', PLASTIK = '#30383c', STECKER = '#3f7f86';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k), da = (j, k) => !weg(j, k), T = MB.T;
  const sm = (c) => !!c && c.id === 'smart', ZYL = [1, 2, 3], drei = (fn) => ZYL.map(fn).join('');
  const schraube = (x, y, r = 4) => disc(z(x), z(y), r, '#c6ced1', 1) + `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r * .4)}" fill="#59646a"/>`;
  const strang = (d, w, f = HEISS) => L(d, O, w + 3) + L(d, f, w) + L(d, '#fff', z(w * .14), .25);
  const { anders, ohne, szene, eigen, nicht } = Sonder(sm, 'Smart');
  const ids = (s) => S[s].teile.map((t) => t.id), nach = (l, reihe) => reihe.map((id) => l.find((t) => t.id === id)).filter(Boolean);
  /** Neue Teile, die es nur hier gibt */
  const dazu = (s, ...neu) => neu.forEach((t) => S[s].teile.push({ ...t, wenn: sm }));

  // ---------- Zündung: drei Spulen hinten am Kopf, jede mit einem Kabel zur oberen und einem zur unteren Kerze ----------
  const MX = { 1: 65, 2: 139, 3: 213 }, OBEN = 144, UNTEN = 93, UX = (n) => MX[n] + 17, SX = (n) => MX[n] - 6, TOR = (n) => MX[n] - 16;
  const TURBINE = [276, 96], VERDICHTER = [318, 104];
  const laufrad = ([x, y], r) => disc(x, y, r, ALU) + disc(x, y, z(r * .46), '#3a4145') + rays(x, y, 7, () => `<path d="M0 ${z(-r * .42)}L4 ${z(-r * .14)}" stroke="#cfd6d8" stroke-width="1.800"/>`);
  /** Krümmer und Turbinengehäuse sind ein Stück. Zwischen seinen Rohren stecken die unteren Kerzen im Kopf */
  MB.AUSPUFF.smart = (c, K, E, v, j) => box(28, 82, 222, 26, 4, '#8b969b') + drei((n) => box(TOR(n) - 12, 88, 24, 14, 4, LOCH) + disc(UX(n), UNTEN, 11, '#59646a') + disc(UX(n), UNTEN, 6, LOCH, 1))
    + (da(j, 'abgas.turbo') ? drei((n) => strang(`M${TOR(n)} 100V72`, 17)) + box(30, 60, 222, 19, 9, HEISS) + strang('M244 70Q262 70 268 84', 18) + disc(...TURBINE, 22, HEISS) + disc(...TURBINE, 8, '#4a4038') + laufrad(VERDICHTER, 21)
      + (da(j, 'lade.tik') ? strang('M322 58V92', 18, GUMMI) : '') + (da(j, 'lade.druckrohr') ? strang('M334 114Q350 150 350 230V404', 14, '#4a5458') : '') : '');
  /** Spule mit Stecker links und zwei Türmen unten */
  const spule = (j, n) => { const x = SX(n), y = 32; return box(x - 36, y - 9, 13, 20, 3, STECKER) + box(x - 26, y - 21, 52, 38, 6, NACHT) + L(`M${x - 20} ${y - 15}h40`, '#fff', 2, .2) + [-12, 14].map((d) => box(x + d - 7, y + 15, 14, 12, 3, '#3a4246')).join('') + T(x, y + 5, n, 18) + marke(j, 'motor.spule' + n, x, y - 24, 50); };
  const draht = (d) => L(d, O, 7) + L(d, '#4f6f8f', 4.6) + L(d, '#fff', 1, .35), tuelle = (x, y, r) => disc(x, y, r, '#1b2022') + ring(x, y, z(r * .55), 1.6, '#59646a');
  const kabeloben = () => drei((n) => draht(`M${SX(n) - 12} 58C${MX[n] - 34} 78 ${MX[n] - 32} 122 ${MX[n]} ${OBEN}`) + tuelle(MX[n], OBEN, 12) + box(SX(n) - 19, 50, 14, 13, 3, '#1b2022'));
  const kabelunten = () => drei((n) => draht(`M${SX(n) + 14} 58Q${UX(n) + 8} 74 ${UX(n)} ${UNTEN}`) + tuelle(UX(n), UNTEN, 10) + box(SX(n) + 7, 50, 14, 13, 3, '#1b2022'));
  const kerze = (j, key, x, y, r) => disc(x, y, r, '#59646a') + disc(x, y, z(r * .58), '#f1f2ee') + disc(x, y, z(r * .22), STAHL, 1) + marke(j, key, x, y + (key.includes('ukerze') ? -18 : 24), 44);
  /** Ventil der Teillastentlüftung: vom Ventildeckel zum Saugrohr, mit einer Membran darin */
  const tlebild = () => hose('M150 190Q176 196 176 226', 8, GUMMI) + hose('M176 246V322', 8, GUMMI) + box(163, 222, 26, 26, 6, PLASTIK) + disc(176, 235, 8, '#1f2528') + ring(176, 235, 5, 1.4, '#59646a');

  szene(S.motor, { ordnung: (l) => nach(l, ['kwsensor', 'saugrohr', 'map', 'duese1', 'duese2', 'duese3', 'tle', 'kerze1', 'kerze2', 'kerze3', 'ukerze1', 'ukerze2', 'ukerze3', 'spule1', 'spule2', 'spule3', 'ukabel', 'zkabel', 'drossel', 'schlauch', 'luftfilter', 'unterdruck']) });
  ohne('motor', 'nwsensor');
  ZYL.forEach((n) => {
    anders('motor', 'spule' + n, { d: (c, j) => spule(j, n), need: ['motor.zkabel', 'motor.ukabel'], bolts: [[SX(n) - 20, 17], [SX(n) + 20, 17], [SX(n), 44]], nm: 8, preis: 39 });
    anders('motor', 'kerze' + n, { nenn: `Obere Zündkerze Zyl. ${n}`, d: (c, j) => kerze(j, 'motor.kerze' + n, MX[n], OBEN, 14), need: ['motor.zkabel'], bolts: [[MX[n], OBEN]], preis: 9 });
  });
  anders('motor', 'zkabel', { wenn: 1, nenn: 'Obere Zündkabel (3 Stück)', d: kabeloben, need: [], min: 6, preis: 24, hinweis: 'Drei Kabel, vom linken Turm jeder Spule zur oberen Kerze. Die Kerzenstecker sitzen fest. Mit einer breiten Zange zieht man am Stecker, nie am Kabel.' });
  dazu('motor',
    ...ZYL.map((n) => ({ id: 'ukerze' + n, name: `Untere Zündkerze Zyl. ${n}`, d: (c, j) => kerze(j, 'motor.ukerze' + n, UX(n), UNTEN, 11), need: ['motor.ukabel'], bolts: [[UX(n), UNTEN]], nm: 22, min: 14, preis: 9, fit: 'code', lager: 1, tool: 'kerzen', hinweis: 'Jeder Zylinder hat zwei Kerzen, und beide zünden zugleich. An die untere kommt man nur von hinten.' })),
    { id: 'ukabel', name: 'Untere Zündkabel (3 Stück)', d: kabelunten, need: ['karoh.prall'], min: 8, preis: 24, fit: 'code', lager: 1, hinweis: 'Vom rechten Turm jeder Spule zur unteren Kerze, gleich neben dem heißen Krümmer.' },
    { id: 'tle', name: 'Ventil der Teillastentlüftung', d: tlebild, need: [], bolts: [[158, 193], [176, 318]], min: 15, preis: 32, fit: 'code', lager: 1, hinweis: 'Bei wenig Gas saugt der Motor hier den Öldunst aus dem Kurbelgehäuse. Unter Ladedruck muss die Membran darin zu sein.' });
  // Die Luft kommt vom Ladeluftkühler, der rechts unten außerhalb vom Bild sitzt. Quer über den Schlauch laufen vier Falten
  const rippe = (t) => { const x = 286 + 20 * t + 66 * t * t, y = 214 + 108 * t - 42 * t * t, a = 20 + 132 * t, b = 108 - 84 * t, l = Math.hypot(a, b), u = -b / l * 13, w = a / l * 13; return L(`M${z(x - u)} ${z(y - w)}L${z(x + u)} ${z(y + w)}`, LOCH, 2.2); };
  anders('motor', 'schlauch', { nenn: 'Ladeluftrohr zur Drosselklappe', d: () => hose('M286 214Q296 268 372 280', 32, GUMMI) + [.46, .56, .66, .76].map(rippe).join(''), bolts: [[290, 232], [344, 276]], preis: 34 });
  anders('motor', 'unterdruck', { d: () => hose('M240 338Q268 346 274 372T300 408', 7, '#22282b') });

  // ---------- Zylinderkopf ----------
  /** Auf dem Ventildeckel sitzt ein kleiner Deckel. Darunter läuft der Kanal, durch den der Öldunst abzieht. zu = Ölschlamm darin */
  const KANAL = [116, 110, 84, 33], kanal = (zu) => box(...KANAL, 5, '#59646a') + box(KANAL[0] + 6, KANAL[1] + 7, KANAL[2] - 12, KANAL[3] - 14, 8, LOCH) + (zu ? P(`M${KANAL[0] + 14} 120Q${KANAL[0] + 34} 114 ${KANAL[0] + 46} 121T${KANAL[0] + 72} 122V132Q${KANAL[0] + 44} 136 ${KANAL[0] + 14} 131Z`, '#4a3620', 1) : '') + [126, 190].map((x) => disc(x, 126.5, 3, LOCH, 1)).join('');
  const kopfdeckel = S.kopf.teile.find((t) => t.id === 'deckel').d;
  anders('kopf', 'deckel', { d: (c, j) => kopfdeckel(c, j) + (weg(j, 'kopf.entl') ? kanal(!!Spiel.leidet(j, 'kanalzu') && !j.done.includes('c:kopf.entl')) : ''), need: ['motor.zkabel', 'motor.tle'], preis: 94 });
  dazu('kopf', { id: 'entl', name: 'Deckel der Entlüftung', d: () => box(...KANAL, 5, '#8b969b') + L(`M${KANAL[0] + 8} ${KANAL[1] + 6}h${KANAL[2] - 16}`, '#fff', 1.6, .3) + [126, 158, 190].map((x) => schraube(x, 126.5, 5)).join(''), need: ['motor.tle'], bolts: [[126, 126.5], [158, 126.5], [190, 126.5]], nm: 8, min: 8, preis: 14, fit: 'code', lager: 1, hinweis: 'Darunter läuft ein schmaler Kanal. Durch ihn zieht der Öldunst aus dem Kurbelgehäuse ab.',
    tun: { id: 'reinigen', label: 'Kanal ausspülen und durchblasen', min: 20, stoff: 'reiniger', lose: 1, danach: 'Der Kanal ist bis unten frei.' } });

  // ---------- Turbo und Auspuff ----------
  /* Blick auf die Auslassseite: oben der Kopf mit drei Kanälen und sieben Stehbolzen, darunter der Krümmer mit dem Turbo, unten der Schalldämpfer mit dem Kat. */
  const TX = [62, 138, 214], BOLZEN = [[38, 24], [100, 24], [176, 24], [238, 24], [100, 53], [176, 53], [238, 53]], TURB = [212, 166], VERD = [288, 170];
  const kanaele = () => TX.map((x) => box(x - 15, 31, 30, 18, 6, LOCH)).join('');
  const dichtblech = () => P('M28 16H252V60H28Z', '#b9c2c6') + kanaele() + BOLZEN.map(([x, y]) => disc(x, y, 5, KUPFER)).join('');
  const turbobild = () => TX.map((x) => strang(`M${x} 44V98`, 24)).join('') + P('M28 34H252V50H28Z', HEISS) + TX.map((x) => ring(x, 42, 0.1, 1, HEISS)).join('') + BOLZEN.map(([x, y]) => schraube(x, y, 5)).join('')
    + strang('M46 104H206Q214 104 214 130', 26) + disc(...TURB, 42, HEISS) + ring(...TURB, 30, 2, '#6a5a48') + disc(...TURB, 14, '#4a4038') + box(196, 200, 32, 20, 3, HEISS) + box(246, 148, 14, 42, 3, '#8b969b') + laufrad(VERD, 37) + ring(...VERD, 27, 1.6, '#59646a') + box(300, 126, 26, 20, 4, ALU);
  const hebel = () => L('M306 108L236 132', O, 6) + L('M306 108L236 132', '#c6ced1', 3.4) + box(228, 124, 12, 24, 4, STAHL) + schraube(234, 144, 4);
  const dosebild = () => hebel() + box(300, 116, 34, 14, 3, '#59646a') + disc(322, 104, 19, '#c9a227') + ring(322, 104, 12, 1.8, '#7a5f14') + box(318, 78, 8, 10, 2, NACHT);
  const topfbild = () => strang('M212 214V268', 30, '#8f8a80') + box(186, 208, 52, 13, 3, STAHL) + box(30, 262, 300, 108, 40, '#a9b3b7') + L('M56 280H304', '#fff', 5, .35) + [96, 266].map((x) => L(`M${x} 264V368`, '#7c878b', 4)).join('') + box(12, 300, 22, 32, 4, '#59646a') + box(326, 300, 22, 32, 4, '#59646a') + strang('M180 366V404', 26, '#c6ced1') + T(180, 326, 'KAT + SCHALLDÄMPFER', 13, '#59646a');
  szene(S.abgas, { bg: () => grund('#4d5654') + box(20, 8, 240, 58, 8, ALU) + kanaele() + BOLZEN.map(([x, y]) => disc(x, y, 3, LOCH, 1)).join(''), ordnung: (l) => nach(l, ['kruemmer', 'endtopf', 'sonde2', 'turbo', 'wasser', 'oelleitung', 'wdose', 'sonde1', 'schild']) });
  ohne('abgas', 'rohr', 'kat', 'flex', 'suv', 'ladeschlauch');
  anders('abgas', 'kruemmer', { nenn: 'Krümmerdichtung mit Stehbolzen', d: dichtblech, need: ['abgas.turbo'], bolts: undefined, nm: undefined, min: 35, preis: 29, hinweis: 'Ein geprägtes Blech und sieben dünne Bolzen im Zylinderkopf. Von der Hitze werden sie spröde.' });
  anders('abgas', 'endtopf', { nenn: 'Schalldämpfer mit Katalysator', d: topfbild, need: ['karoh.prall', 'abgas.sonde1', 'abgas.sonde2'], bolts: [[194, 214], [230, 214], [22, 316], [338, 316]], nm: 20, min: 30, preis: 285, hinweis: 'Kat und Schalldämpfer stecken in einer einzigen Trommel hinter der Stoßstange.' });
  anders('abgas', 'sonde2', { d: () => box(286, 236, 13, 30, 3, STAHL) + hose('M292 236Q296 214 352 214', 4, '#1f2426'), bolts: [[292, 258]], need: ['karoh.stossh'] });
  anders('abgas', 'sonde1', { d: () => box(166, 238, 32, 13, 3, STAHL) + hose('M166 244Q130 240 104 252T20 246', 4, '#1f2426'), bolts: [[190, 244]], need: ['karoh.stossh'] });
  anders('abgas', 'turbo', { nenn: 'Krümmer mit Turbolader', d: turbobild, need: ['abgas.schild', 'abgas.endtopf', 'abgas.oelleitung', 'abgas.wasser', 'abgas.wdose', 'lade.tik', 'lade.druckrohr'], bolts: BOLZEN, nm: 16, folge: 1, min: 80, preis: 640, fit: 'code', hinweis: 'Krümmer und Turbine sind aus einem Guss. Sieben kleine Muttern halten das Ganze am Kopf.' });
  anders('abgas', 'oelleitung', { nenn: 'Ölleitung zum Turbo', d: () => L('M352 34Q270 30 258 78T253 150', O, 7) + L('M352 34Q270 30 258 78T253 150', '#b08a4a', 4.5) + disc(253, 154, 8, KUPFER), need: ['abgas.schild'], bolts: [[253, 154], [340, 34]], nm: 10, preis: 34 });
  anders('abgas', 'schild', { nenn: 'Hitzeblech am Turbo', d: () => P('M30 78Q130 64 228 78L244 116Q258 150 250 192L176 210Q150 176 122 150L40 140Z', '#c6ced1') + L('M44 92Q130 78 218 92', '#fff', 3, .5) + [[60, 118], [120, 122], [180, 128], [196, 164], [206, 190]].map(([x, y]) => ring(x, y, 9, 1.6, '#8d979b')).join(''), need: ['karoh.prall'], bolts: [[42, 88], [216, 88], [44, 132], [238, 184]], nm: 8, preis: 38 });
  dazu('abgas',
    { id: 'wasser', name: 'Kühlwasserrohre am Turbo', d: () => ['M366 226Q296 238 256 190', 'M366 248Q280 258 244 194'].map((d) => L(d, O, 10) + L(d, '#a9b3b7', 7) + L(d, '#fff', 1.6, .45)).join('') + disc(256, 188, 7, KUPFER) + disc(243, 194, 7, KUPFER), need: ['abgas.schild'], bolts: [[256, 188], [243, 194]], nm: 19, min: 25, preis: 46, fit: 'code', nass: 'kuehl', hinweis: 'Das Wasser kühlt das Lager vom Turbo. An den Hohlschrauben sitzen Kupferringe, die nur einmal dichten.' },
    { id: 'wdose', name: 'Druckdose vom Wastegate', d: dosebild, need: ['abgas.schild'], bolts: [[306, 122], [328, 122]], nm: 8, min: 20, preis: 74, fit: 'code', hinweis: 'Eine Dose mit Membran und Feder. Drückt der Ladedruck sie auf, öffnet ihre Stange eine Klappe, und das Abgas strömt am Turbinenrad vorbei.', tun: { id: 'gaengig', label: 'Hebel lösen und gängig machen', min: 18, stoff: 'rost', danach: 'Der Hebel lässt sich mit einem Finger bewegen und schnappt zurück.' } });

  // ---------- Ladeluft: vom Luftfilter über Turbo und Ladeluftkühler zur Drosselklappe ----------
  /* Wieder von oben, hinten ist oben. Links der Motor mit dem Getriebe, rechts die Seitenwand mit dem Lufteinlass hinter der Fahrertür. */
  const LLK = [176, 150, 118, 140];
  const ladegrund = (c, j) => grund('#4d5654') + P('M-6 96H92V262H-6Z', ALU) + fins(0, 110, 84, 140, 9) + T(44, 184, 'GETRIEBE', 13, '#59646a') + P('M330 60H372V406H330Z', Raum.ton(Raum.hell((j && j.farbe) || c.farben[0]), .8)) + wieder(7, (i) => L(`M338 ${166 + i * 18}H364`, LOCH, 7))
    + box(262, 10, 92, 48, 7, '#33393c') + box(270, 17, 76, 34, 4, LOCH) + T(308, 39, 'FILTER', 12, '#8b969b') + (da(j, 'abgas.turbo') ? disc(18, 46, 26, HEISS) + disc(18, 46, 10, '#4a4038') + laufrad([66, 50], 28) : box(-6, 24, 96, 44, 5, '#33393c'))
    + disc(40, 330, 34, '#c6ced1') + disc(40, 330, 26, LOCH) + L('M16 330H64', '#d9a55a', 9) + (da(j, 'motor.schlauch') ? hose('M212 300Q206 344 150 342T40 330', 30, GUMMI) : '') + L('M300 150V292', '#1b1f21', 9) + L('M300 150V292', '#4f6f8f', 3);
  const lade = {
    tik: { name: 'Ansaugrohr vor dem Turbo', d: () => hose('M264 34Q210 20 172 40T66 50', 34, GUMMI) + wieder(4, (i) => L(`M${116 + i * 9} 30v34`, LOCH, 2.4)) + box(196, 48, 16, 20, 4, '#4a5458') + disc(66, 50, 20, '#1b2022'), bolts: [[76, 66], [254, 40]], nm: 8, min: 20, preis: 58, hinweis: 'Vom Luftfilter zum Turbo. Hier mündet auch der Schlauch, der bei Vollgas den Öldunst absaugt.' },
    druckrohr: { name: 'Rohr vom Turbo zum Ladeluftkühler', d: () => strang('M70 78Q84 122 140 118T214 158', 24, '#59656a') + box(202, 146, 30, 13, 3, '#8b969b') + box(56, 74, 28, 12, 3, '#8b969b'), bolts: [[60, 80], [226, 152]], min: 15, preis: 42 },
    llk: { name: 'Ladeluftkühler', d: () => box(LLK[0], LLK[1], LLK[2], LLK[3], 6, '#8b969b') + vf(LLK[0] + 8, LLK[1] + 20, LLK[2] - 16, LLK[3] - 40, 22) + box(LLK[0], LLK[1], LLK[2], 18, 5, '#a9b3b7') + box(LLK[0], LLK[1] + LLK[3] - 18, LLK[2], 18, 5, '#a9b3b7'), need: ['lade.luefter', 'lade.schacht', 'lade.druckrohr', 'motor.schlauch'], bolts: [[184, 159], [286, 159], [184, 281], [286, 281]], min: 25, preis: 92, hinweis: 'Der Turbo presst die Luft zusammen, dabei wird sie heiß. Hier gibt sie die Wärme ab, denn kühle Luft enthält mehr Sauerstoff.' },
    luefter: { name: 'Lüfter am Ladeluftkühler', d: () => box(186, 170, 98, 100, 12, NACHT) + disc(235, 220, 43, '#1c2123') + rays(235, 220, 6, () => '<path d="M-4 -12Q-16 -26 -9 -38Q8 -42 12 -34Q0 -24 5 -11Z" fill="#4c565a" stroke="#23282b"/>') + disc(235, 220, 13, '#5d686c') + box(196, 262, 22, 12, 3, STECKER), bolts: [[193, 177], [277, 177], [193, 263], [277, 263]], nm: 4, min: 12, preis: 66, hinweis: 'Ein eigener Elektrolüfter. Im Stau weht hinten sonst kein Fahrtwind.' },
    schacht: { name: 'Luftschacht zum Ladeluftkühler', d: () => P('M286 146L334 158V292L286 296Z', '#262c2f') + [0, 1, 2].map((i) => L(`M${296 + i * 11} ${154 + i * 2}V${290 - i}`, '#4a5458', 2)).join('') + box(286, 214, 48, 9, 2, '#3a4246'), bolts: [[294, 152], [326, 286]], nm: 8, min: 10, preis: 36, hinweis: 'Zwei Hälften aus Kunststoff. Direkt dahinter läuft der Kabelbaum zum Getriebe.' },
    taktv: { name: 'Taktventil für den Ladedruck', d: () => box(150, 66, 40, 26, 5, '#30383c') + box(186, 71, 14, 16, 3, STECKER) + [156, 170, 184].map((x) => box(x - 4, 90, 8, 10, 2, '#8b969b')).join(''), need: ['lade.tschlauch'], bolts: [[156, 72], [182, 72]], nm: 4, min: 10, preis: 58, hinweis: 'Es lässt einen Teil vom Druck ab, bevor er die Dose am Turbo erreicht. So darf der Ladedruck über die Kraft der Feder steigen.' },
    tschlauch: { name: 'Schläuche vom Taktventil (Satz)', d: () => [['M156 98Q150 128 112 112T84 74', '#b5402f'], ['M170 98Q166 140 100 140T44 96', '#b5402f'], ['M184 98Q198 104 204 68', '#3a67a0']].map(([d, f]) => L(d, O, 8) + L(d, '#262c2f', 5.4) + `<path d="${d}" fill="none" stroke="${f}" stroke-width="5.4" stroke-dasharray="3 9"/>`).join(''), need: [], min: 8, preis: 16, norm: 1, lager: 1, hinweis: 'Drei dünne Schläuche mit farbigen Streifen: vom Turbo zum Ventil, vom Ventil zur Druckdose und zurück ins Ansaugrohr.' },
  };
  const ladewenn = S.lade.wenn; S.lade.wenn = (c) => sm(c) || ladewenn(c);
  szene(S.lade, { bg: ladegrund, ordnung: (l) => nach(l, ['llk', 'schacht', 'luefter', 'druckrohr', 'tik', 'taktv', 'tschlauch']) });
  const ladeda = ids('lade');
  Object.entries(lade).forEach(([id, { name, need = [], fit = 'code', ...rest }]) => (ladeda.includes(id) ? anders('lade', id, { wenn: 1, nenn: name, need, fit, ...rest }) : dazu('lade', { id, name, need, fit, ...rest })));

  // ---------- Getriebe am Auto: Kupplung und Gänge bedienen zwei Elektromotoren ----------
  const G = Getriebe, ABT = 306; // Höhe vom Differential auf der Werkbank
  const drinnen = (j) => da(j, 'kupplung.getriebe'), stelle = (j, q, svg) => `<g transform="translate(${q[drinnen(j) ? 0 : 1].join(' ')})">${svg}</g>`, dort = (q, l) => (c, j) => l.map(([x, y]) => [x + q[drinnen(j) ? 0 : 1][0], y + q[drinnen(j) ? 0 : 1][1]]);
  /** Die abnehmbare Gehäusehälfte, dieselbe Zeichnung am Auto und auf der Werkbank */
  const haelfte = () => P('M94 56H300L312 70V248L330 268V342Q330 366 304 366H216Q196 366 196 346V292H94Z') + disc(262, ABT, 40, '#aab4b8') + ring(262, ABT, 26, 2, '#7c878b') + vf(112, 104, 180, 30, 8) + L('M108 126H304M108 236H304', O, 1.3, .35) + L('M112 92H296', '#fff', 2, .4) + `<g opacity=".55">${G.tx(196, 196, '6-GANG', 40, '#59656a')}</g>`;
  const HSCHRAUBEN = [[106, 68], [170, 66], [240, 66], [300, 90], [322, 290], [300, 356], [214, 340], [104, 150], [104, 280]];
  const aussen = (c, j) => (drinnen(j) ? `<g transform="translate(90 62) scale(.67)">${P('M10 30L92 54V354L10 380Z') + vf(24, 70, 62, 270, 4) + box(6, 26, 11, 360, 3) + [50, 128, 284, 362].map((y) => disc(11.5, y, 4.5, '#59646a')).join('') + haelfte()}</g>` : '');
  /* Wo die vier Anbauten sitzen: am Auto, und wenn das Getriebe draußen auf der Werkbank liegt, im grauen Feld rechts oben */
  const MOTOR = [[296, 100], [268, 52]], GPOS = [[299, 152], [270, 98]], DREHZ = [[196, 226], [314, 102]], AKT = [[112, 256], [264, 162]];
  const motorbild = () => box(-6, -2, 11, 40, 3, '#59646a') + box(4, 2, 50, 31, 12, NACHT) + L('M12 9h34', '#fff', 2, .2) + box(18, -8, 22, 12, 3, STECKER);
  const gposbild = () => disc(8, 12, 13, PLASTIK) + ring(8, 12, 7, 1.6, '#59646a') + box(18, 5, 18, 14, 3, STECKER);
  const drehbild = () => box(0, 4, 15, 22, 4, PLASTIK) + box(1, -7, 13, 13, 3, STECKER) + L('M15 20h8', O, 6) + L('M15 20h8', '#c6ced1', 3);
  /** Der Aktuator: Elektromotor, Schneckengetriebe und Druckstange. Seine drei Schrauben stecken in Langlöchern */
  const aktbild = () => [[2, 22], [36, 6], [24, 58]].map(([x, y]) => box(x - 10, y - 6, 20, 12, 6, '#59646a')).join('') + disc(24, 34, 25, ALU) + rays(24, 34, 8, () => '<path d="M0 -22V-14" stroke="#7c878b" stroke-width="2.4"/>') + disc(24, 34, 9, '#59646a') + box(40, 20, 50, 29, 12, NACHT) + L('M48 27h34', '#fff', 2, .2) + box(74, 8, 16, 14, 3, STECKER);
  const stangebild = (j) => stelle(j, AKT, P('M14 12L10 -14H26L30 10Z', '#1f2528') + [-8, -2, 4].map((y) => L(`M12 ${y}h15`, '#4a5458', 1.8)).join('') + L('M18 -14V-26', O, 8) + L('M18 -14V-26', '#c6ced1', 5) + disc(18, -28, 5.5, STAHL));
  const wenn1 = { wenn: 1 }, teilK = (id) => S.kupplung.teile.find((t) => t.id === id);
  /** Eine Arbeit, die es am selben Teil auch bei anderen Autos gibt: Beim Smart heißt sie anders */
  const jeAuto = (id, neu) => { const alt = teilK(id).tun; return Object.fromEntries(Object.entries(neu).map(([k, v]) => [k, (c, j) => { const w = sm(c) ? v : alt[k]; return typeof w === 'function' ? w(c, j) : w; }])); };
  /** Nach Arbeiten an Kupplung und Schaltung gilt nicht mehr, was das Steuergerät gelernt hat */
  const verlernt = (j) => { if (!sm(CARS[j.car])) return; j.lernAuf = true; j.done = j.done.filter((x) => x !== 'c:kupplung.geraet'); };
  szene(S.kupplung, { ...wenn1, name: 'Getriebe & Kupplungsaktuator', bg: (c, j) => grund('#59625f') + P('M-10 62H84Q96 62 96 74V300L82 318H-10Z', ALU) + P('M-10 318H78L70 352H-10Z') + L('M-10 96H96M-10 284H96', O, 1.3, .35)
    + (drinnen(j) ? '' : disc(110, 190, 20, '#33393c') + box(256, 36, 102, 214, 9, '#aab4b8') + G.tx(307, 244, 'am Getriebe', 14, '#33403a') + `<circle cx="${G.LUPE[0]}" cy="${G.LUPE[1]}" r="56" fill="#aab4b8" stroke="${O}" stroke-width="2.500"/>` + disc(...G.LUPE, 31, GUSS) + disc(...G.LUPE, 25, '#1f2427') + G.tx(G.LUPE[0], 393, 'Getriebe, Wellenseite', 15, '#e3e7dc')),
    ordnung: (l) => nach(l, ['kwring', 'schwung', 'ausruecker', 'getriebe', 'simmerg', 'ablassg', 'glager', 'schaltmotor', 'gpos', 'drehz', 'stange', 'nehmer', 'seil', 'welle', 'anlasser', 'geraet']) });
  ohne('kupplung', 'scheibe', 'druck');
  anders('kupplung', 'schwung', { nenn: 'Kupplung mit Schwungrad', d: (c, j) => (drinnen(j) ? '' : Zeichne.gear(140, 190, 88, 60, GUSS, .2) + disc(152, 190, 74, GUSS) + disc(152, 190, 54, '#aeb7ba') + rays(152, 190, 18, () => '<path d="M0 -52L0 -20" stroke="#4b5357" stroke-width="3"/>') + disc(152, 190, 16, '#33393c')), need: ['kupplung.getriebe'], bolts: [0, 1, 2].map((i) => [z(152 + Math.sin(i * 2.0944) * 65), z(190 - Math.cos(i * 2.0944) * 65)]), nm: 55, winkel: undefined, kreuz: undefined, min: 30, preis: 310, tool: 'getr', hinweis: 'Schwungrad, Scheibe und Druckplatte sind ein einziges Teil. Drei Schrauben halten es an der Kurbelwelle.' });
  anders('kupplung', 'ausruecker', { nenn: 'Ausrücklager mit Hebel', d: (c, j) => (drinnen(j) ? '' : L('M232 190L214 268', O, 17) + L('M232 190L214 268', '#8b969b', 13) + L('M230 200L216 258', '#fff', 2, .3) + disc(213, 272, 11, '#59646a') + disc(213, 272, 6, Spiel.leidet(j, 'kugelpfanne') && !j.neu['kupplung.ausruecker'] ? LOCH : '#d9d3c2') + disc(232, 190, 23, STAHL) + disc(232, 190, 12, NACHT)), bolts: [[232, 172], [232, 208]], nm: 10, min: 15, preis: 48, hinweis: 'Der Hebel drückt das Lager auf die Kupplung. An seinem Ende sitzt eine kleine Pfanne aus Kunststoff, in die die Druckstange vom Aktuator greift.' });
  anders('kupplung', 'getriebe', { nenn: 'Getriebe', d: aussen, need: ['kupplung.anlasser', 'kupplung.welle', 'kupplung.seil', 'kupplung.glager', 'abgas.endtopf', 'lade.llk', 'hachse.strebe'], preis: 890 });
  anders('kupplung', 'ablassg', { d: (c, j) => { const [x, y] = drinnen(j) ? [266, 301] : [G.LUPE[0] + 34, G.LUPE[1] + 34]; return disc(x, y, 9, STAHL) + P(`M${x - 4.5} ${y - 2.6}L${x} ${y - 5.2}L${x + 4.5} ${y - 2.6}V${y + 2.6}L${x} ${y + 5.2}L${x - 4.5} ${y + 2.6}Z`, '#30373b', 1); }, bolts: (c, j) => [drinnen(j) ? [266, 301] : [G.LUPE[0] + 34, G.LUPE[1] + 34]], nm: 35 });
  anders('kupplung', 'glager', { d: () => P('M212 102L220 84H264L272 102Z', '#59646a') + disc(242, 74, 19, GUSS) + disc(242, 74, 13, NACHT) + disc(242, 74, 5, STAHL), bolts: [[224, 95], [260, 95]], nm: 45, winkel: undefined });
  anders('kupplung', 'seil', { nenn: 'Kabelbaum am Getriebe', d: (c, j) => { const w = (d) => L(d, O, 7.5) + L(d, '#1f2426', 5) + L(d, '#6f8fae', 1.4, .8); return drinnen(j) ? w('M366 72Q330 66 326 92') + w('M346 72Q352 130 334 162') + w('M340 170Q300 214 212 220') + w('M250 214Q236 268 196 268') + [[312, 88], [316, 156], [196, 216], [184, 262]].map(([x, y]) => box(x, y, 20, 14, 3, '#1f2528')).join('') : ''; }, need: ['lade.schacht'], min: 25, preis: 118, fit: 'fin', hinweis: 'Vier Stecker: Aktuator, Schaltmotor, Schaltwalze und Drehzahl. Der Strang läuft direkt hinter dem Luftschacht vorbei.' }); // die Arbeit am Kabelbaum steht in smartrest.js
  anders('kupplung', 'welle', { need: ['hachse.rad', 'hachse.strebe'], preis: 158 });
  anders('kupplung', 'nehmer', { nenn: 'Kupplungsaktuator', d: (c, j) => stelle(j, AKT, aktbild()), need: [], bolts: dort(AKT, [[2, 22], [36, 6], [24, 58]]), nm: 10, folge: 1, min: 25, preis: 340, fit: 'fin', hinweis: 'Ein Elektromotor mit Schneckengetriebe. Er drückt die Kupplung, sobald der Computer schalten will. Seine drei Schrauben sitzen in Langlöchern.', tun: jeAuto('nehmer', { label: 'Vorspannung neu einstellen', wenn: () => true, danach: 'Er liegt mit 50 Newton am Hebel an, alle drei Schrauben sind fest.' }) });
  S.kupplung.teile.find((t) => t.id === 'nehmer').tun.macht = verlernt;
  dazu('kupplung',
    { id: 'stange', name: 'Druckstange mit Gummikappe', d: (c, j) => stangebild(j), need: ['kupplung.nehmer'], min: 6, preis: 19, fit: 'code', hinweis: 'Sie überträgt den Druck vom Aktuator auf den Hebel in der Glocke. Beide Enden sind Kugeln und brauchen Fett.', tun: { id: 'fetten', label: 'Kugeln und Schnecke fetten', min: 8, stoff: 'fett', lose: 1, danach: 'Beide Kugeln sitzen satt im Fett, die Schnecke läuft weich.' } },
    { id: 'schaltmotor', name: 'Schaltmotor', d: (c, j) => stelle(j, MOTOR, motorbild()), need: [], bolts: dort(MOTOR, [[0, 3], [0, 33]]), nm: 10, min: 18, preis: 186, fit: 'fin', hinweis: 'Er dreht die Schaltwalze, und die Walze schiebt der Reihe nach die Gänge hinein.' },
    { id: 'gpos', name: 'Geber der Schaltwalze', d: (c, j) => stelle(j, GPOS, gposbild()), need: [], bolts: dort(GPOS, [[2, 2], [2, 22]]), nm: 5, min: 12, preis: 74, fit: 'code', hinweis: 'Er misst den Winkel der Walze. Daran erkennt der Computer, welcher Gang gerade drin ist.' },
    { id: 'drehz', name: 'Drehzahlgeber am Getriebe', d: (c, j) => stelle(j, DREHZ, drehbild()), need: [], bolts: dort(DREHZ, [[20, 20]]), nm: 8, min: 10, preis: 32, fit: 'code', hinweis: 'Eine Spule mit einem Magneten. Er zählt die Zähne, die an seiner Spitze vorbeilaufen, und der Computer weiß so, wie schnell sich das Getriebe dreht.',
      tun: { id: 'spitze', label: 'Spitze vom Geber sauber wischen', min: 4, lose: 1, danach: 'Die Spitze ist blank.' } },
    { id: 'geraet', name: 'Steuergerät für Motor und Getriebe', bleibt: 1, d: () => box(112, 336, 104, 44, 5, '#4b565b') + fins(120, 342, 88, 20, 9) + box(122, 374, 36, 13, 3, STECKER) + box(168, 374, 36, 13, 3, NACHT), hinweis: 'Ein einziger Computer für Motor und Getriebe. Er kuppelt und schaltet. Wo die Kupplung greift und wo die Gänge sitzen, muss er lernen, und nach jeder Arbeit daran noch einmal.',
      tun: { id: 'ganglernen', label: 'Kupplung und Gänge anlernen', min: 15, tool: 'obd2', muss: 'ganglernen', immer: 1, klappt: (c, j) => !Smart.werte(j).lern, misslingt: (c, j) => Smart.LERN[Smart.werte(j).lern], danach: 'Alle drei Schritte fertig: Gänge gefunden, Nullpunkt gefunden, Schleifpunkt gespeichert.' } });
  ['getriebe', 'schwung', 'ausruecker', 'schaltmotor', 'gpos'].forEach((id) => { teilK(id).eingebaut = verlernt; });
  // Wer den Aktuator anschraubt, spannt ihn dabei gegen den Hebel. Also ist er danach auch eingestellt.
  teilK('nehmer').eingebaut = (j) => { verlernt(j); if (sm(CARS[j.car]) && !j.done.includes('c:kupplung.nehmer')) j.done.push('c:kupplung.nehmer'); };

  // ---------- Getriebe auf der Werkbank ----------
  const rohrwelle = (liste, y) => liste.map((e) => G.stueck(e, [1, 0, y])).join(''), bau = () => G.bau({ softip: 1 });
  const walze = () => G.lauf(100, 84, 198, 17, 'url(#gDunk)', 3) + [[131, 1], [177, -1], [247, 1]].map(([x, v]) => L(`M${x - 7 * v} 69q${12 * v} 6 ${7 * v} 15t${6 * v} 15`, '#e8eef0', 4) + L(`M${x - 7 * v} 69q${12 * v} 6 ${7 * v} 15t${6 * v} 15`, '#59646a', 1.4)).join('') + G.rad(298, 84, 11, 25, 0);
  /** Drei Gabeln: Ihr Zapfen läuft in der Nut der Walze, ihr Bogen greift in die Schiebemuffe */
  const gabeln = () => bau().gabel.map(([x, , r]) => { const y = G.A - r + 6; return P(`M${x - 9} 92h18v18l-5 9V${y}q7 24 1 ${z(r * .8)}h-10q-8 -12 -2 ${z(-r * .8)}V119l-2 -9z`, '#b9884a') + disc(x, 90, 6, STAHL); }).join('');
  const diffbild = () => G.lauf(202, ABT, 118, 12) + G.lauf(234, ABT, 26, 31, 'url(#gDunk)', 5) + G.rad(217, ABT, 18, 56, 3) + G.rad(259, ABT, 18, 44, 3) + [-18, 18].map((d) => disc(247, ABT + d, 3.6, '#c9d1d4', 1)).join('');
  const werkbank = S.schalt.bg;
  szene(S.schalt, { ...wenn1, bg: (c, j) => werkbank(c, j) + P('M94 292H196V346Q196 366 216 366H304Q330 366 330 342V324H94Z', '#8b969b') + L('M100 340H190M206 352H320', '#59646a', 2), ordnung: (l) => nach(l, ['dlager', 'diff', 'awelle', 'ewelle', 'rueck', 'gabel', 'schaltw', 'gehaeuse']) });
  ohne('schalt', 'gang5', 'deckel');
  anders('schalt', 'dlager', { d: (c, j) => G.lager(200, ABT, 13, 27, 12) + (weg(j, 'schalt.diff') ? G.lager(224, 349, 13, 27, 12) : G.lager(284, ABT, 13, 27, 12)) });
  anders('schalt', 'diff', { nenn: 'Differential mit zwei Achsrädern', d: diffbild, preis: 460, hinweis: 'Zwei Zahnräder verschiedener Größe. Das große gehört zu den Gängen 1 bis 3, das kleine zu 4 bis 6.' });
  anders('schalt', 'awelle', { nenn: 'Zwischenwelle', d: () => rohrwelle(bau().aus, G.A) });
  anders('schalt', 'ewelle', { d: () => rohrwelle(bau().ein, G.E) });
  anders('schalt', 'rueck', { d: () => G.lauf(158, 172, 44, 5) + G.rad(168, 172, 17, 15, 0), bolts: [[196, 172]] });
  anders('schalt', 'gabel', { nenn: 'Schaltgabeln (3 Stück)', d: gabeln, need: ['schalt.schaltw'], bolts: undefined, nm: undefined });
  anders('schalt', 'schaltw', { nenn: 'Schaltwalze', d: walze, need: ['schalt.gehaeuse'], bolts: [[108, 84], [290, 84]], nm: 10, preis: 124, tun: { wenn: (c) => !sm(c) }, hinweis: 'Sie dreht sich wie die Walze einer Spieluhr. Drei Nuten sind hineingefräst, und jede schiebt eine Gabel hin und her.' });
  anders('schalt', 'gehaeuse', { nenn: 'Gehäusehälfte', d: haelfte, need: ['kupplung.getriebe'], bolts: HSCHRAUBEN, nass: 'getr' });

  // ---------- Die beiden Wellen ----------
  const wellenteil = (id, need, neu) => ({ d: (c, j) => (weg(j, G.eintrag({ softip: 1 }, id)[0] === 'ein' ? 'schalt.ewelle' : 'schalt.awelle') ? G.stueck(G.eintrag({ softip: 1 }, id)[1], G.GROSS(c)[G.eintrag({ softip: 1 }, id)[0]]) : ''), need: ['schalt.awelle', ...(need ? [`wellen.${need}`] : [])], ...neu });
  szene(S.wellen, { ...wenn1, ordnung: (l) => nach(l, ['rad1', 'syn12', 'rad2', 'syn34', 'rad3', 'ritz1', 'syng', 'ritz2', 'elager', 'alager']) });
  ohne('wellen', 'rad4', 'fest34');
  anders('wellen', 'rad1', { nenn: 'Losrad 1. und 4. Gang', need: ['schalt.awelle', 'wellen.syn12'] });
  anders('wellen', 'syn12', { nenn: 'Schiebemuffe 1/4 und 2/5', need: ['schalt.awelle', 'wellen.rad2'] });
  anders('wellen', 'rad2', { nenn: 'Losrad 2. und 5. Gang', need: ['schalt.awelle', 'wellen.syn34'] });
  anders('wellen', 'syn34', { nenn: 'Schiebemuffe 3/6 und Rückwärtsgang', need: ['schalt.awelle', 'wellen.rad3'] });
  anders('wellen', 'rad3', { nenn: 'Losrad 3. und 6. Gang', need: ['schalt.awelle', 'wellen.ritz1'] });
  anders('wellen', 'alager', { nenn: 'Lager der Zwischenwelle' });
  dazu('wellen',
    { id: 'ritz1', name: 'Kleines Ritzel, Gänge 1 bis 3', ...wellenteil('ritz1', 'syng'), min: 12, preis: 96, fit: 'code' },
    { id: 'syng', name: 'Gruppenmuffe', ...wellenteil('syng', 'ritz2'), min: 20, preis: 112, fit: 'code', tool: 'seeger', hinweis: 'Sie verbindet die Welle mit dem kleinen oder mit dem großen Ritzel. So werden aus drei Radpaaren sechs Gänge.' },
    { id: 'ritz2', name: 'Großes Ritzel, Gänge 4 bis 6', ...wellenteil('ritz2', 'alager'), min: 12, preis: 104, fit: 'code' });

  window.Smart = { sm, jeAuto, MX, OBEN, UNTEN, UX, SX, strang, schraube, laufrad, spule, tuelle, draht };
})();
