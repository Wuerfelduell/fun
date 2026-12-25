/* Was am RX-8 rund um den Wankelmotor anders ist: Ölfilter oben und geklebte Wanne unten, zwei Lüfter und zwei Ölkühler, drei Auslässe mit Sekundärluftpumpe,
   ein Schwungrad an einer einzigen Mutter, der Pedalbock der Kupplung und die hinteren Türen, die nach hinten aufgehen.
   Lädt nach kabine.js. Werkzeuge dafür: sonder.js, Bausteine: wankel.js und wankelmotor.js. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, gear, vf, grund } = Zeichne, W = Wankel, { anders, ohne, szene, schraube } = W, S = SCENES, T = Motorbau.T, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', LOCH = '#15181a', NACHT = '#262c2f', HEISS = '#8d7a68', KANTE = '#3a3f42';
  const weg = (j, k) => !!j && j.raus.includes(k), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), nurHier = { wenn: W.wankel };

  // ---------- Ölwanne & Filter ----------
  /* Oben im Bild sieht man auf den Halter vom Ölfilter, darunter den Motor von unten. Vorn ist links. */
  const WANNE = [[62, 150], [158, 147], [256, 150], [62, 246], [256, 246], [62, 342], [158, 345], [256, 342]];
  const PAKET = [[60, 34, 0], [94, 46, 1], [140, 36, 0], [176, 46, 1], [222, 36, 0]];
  const oelgrund = () => grund('#59625f') + T(16, 22, 'Oben auf dem Motor', 13, '#e6ebe8', 'start') + box(110, 32, 226, 74, 9, ALU) + L('M122 42H324', '#fff', 1.800, .4) + L('M0 113H360', '#3c4549', 1.600) + T(16, 129, 'Von unten', 13, '#e6ebe8', 'start')
    + box(28, 164, 34, 176, 5, ALU) + box(256, 146, 110, 210, 12, ALU) + wieder(5, (i) => L(`M268 ${176 + i * 36}h92`, '#7c878b', 3)) + PAKET.map(([x, b, alu]) => box(x, 156, b, 192, 2, alu ? ALU : GUSS)).join('')
    + [[102, 196, 30, 108], [184, 196, 30, 108], [148, 226, 20, 50]].map(([x, y, b, h]) => box(x, y, b, h, 12, '#1c2123')).join('') // Fenster, durch die das Öl in die Wanne zurückläuft
    + L('M44 252H128', O, 15) + L('M44 252H128', '#8d979b', 11) + box(118, 226, 62, 52, 8, STAHL) + vf(124, 232, 50, 40, 9) + L('M126 252h46M149 232v40', '#59646a', 1.400);
  const wanne = () => P('M48 138H270V356H48Z', '#2f373b') + L('M56 146H262', '#fff', 1.600, .2) + box(82, 172, 154, 152, 14, '#3a4347') + L('M94 182H224', '#fff', 2, .2) + wieder(4, (i) => L(`M98 ${206 + i * 26}h122`, '#2b3236', 3)) + disc(196, 270, 19, '#59646a') + WANNE.map(([x, y]) => schraube(x, y, 4)).join('');
  szene(S.oel, { bg: oelgrund });
  ohne('oel', 'kfilter', 'simmer', 'lager');
  anders('oel', 'wanne', { d: wanne, nenn: 'Ölwanne', bolts: () => WANNE, nm: 10, min: 60, preis: 88, hinweis: 'Eine Dichtung gibt es nicht, nur eine Raupe aus Dichtmasse rundum. Ist sie aufgetragen, muss die Wanne in fünf Minuten sitzen. Aus dieser Fuge ölen viele RX-8.', tun: { label: (c) => (W.wankel(c) ? 'Dichtfläche blank schaben, Sieb auswaschen' : 'Ölsieb und Wanne auswaschen') } });
  const hoch = (id) => { const alt = S.oel.teile.find((t) => t.id === id).d; return (c, j) => `<g transform="translate(0 -22)">${alt(c, j)}</g>`; };
  anders('oel', 'flansch', { d: hoch('flansch') });
  anders('oel', 'filter', { d: hoch('filter'), bolts: () => [[214, 70]], need: () => [], hinweis: 'Er steht aufrecht oben auf dem Motor. Beim Abschrauben läuft das Öl aus ihm in den Motor zurück.' });
  anders('oel', 'schalter', { d: hoch('schalter'), bolts: () => [[307, 70]], need: () => [] });
  anders('oel', 'schutz', { d: () => P('M22 136H338V360L312 390H48L22 360Z', '#30373a') + vf(52, 160, 256, 80, 12) + vf(52, 266, 256, 96, 12), bolts: () => [[36, 150], [324, 150], [36, 352], [324, 352], [180, 380]] });

  // ---------- Kühlung ----------
  const LUEFTER = [118, 242];
  const rad = (x) => disc(x, 204, 57, '#1c2123') + rays(x, 204, 7, () => '<path d="M-4 -14Q-17 -34 -9 -53Q9 -54 13 -48Q0 -32 5 -13Z" fill="#4c565a" stroke="#23282b"/>') + disc(x, 204, 16, '#5d686c');
  const oelkuehler = (x) => box(x, 336, 104, 52, 6, '#8f9a9f', fins(x + 5, 340, 94, 44, 8)) + box(x - 3, 340, 8, 44, 3, '#59646a') + box(x + 99, 340, 8, 44, 3, '#59646a');
  const nahKuehl = (id, extra) => ({ id, ...nurHier, ...extra });
  anders('kuehl', 'luefter', { nenn: 'Lüfter (zwei Stück im Rahmen)', d: () => box(56, 104, 248, 200, 12, '#30373a') + LUEFTER.map(rad).join('') + L('M118 262V292M242 262V292', '#1f2426', 4), bolts: () => [[66, 114], [294, 114], [66, 294], [294, 294]], hinweis: 'Zwei elektrische Lüfter mit 30 Zentimetern. Der Kühler liegt schräg, und im Stand kommt ohne sie keine Luft durch.' });
  anders('kuehl', 'deckel', { d: () => disc(43, 14, 17, '#2f6fa8') + rays(43, 14, 10, () => '<path d="M0 -16v5" stroke="#173a5a" stroke-width="2.4"/>') });
  S.kuehl.teile.push(
    nahKuehl('oelleitung', { name: 'Ölleitungen zu den Kühlern (Satz)', d: () => ['M112 350H142Q152 350 152 362V404', 'M112 374H128Q138 374 138 386V404', 'M248 350H218Q208 350 208 362V404', 'M248 374H232Q222 374 222 386V404'].map((d) => L(d, O, 9) + L(d, '#8d979b', 5.600)).join('') + [[112, 350], [112, 374], [248, 350], [248, 374]].map(([x, y]) => disc(x, y, 6, '#d9b23c', 1.100)).join(''), bolts: [[112, 350], [112, 374], [248, 350], [248, 374]], nm: 61, min: 60, preis: 210, fit: 'code', nass: 'oel', hinweis: 'Sie laufen vorn unter dem Auto entlang. Salz frisst dort die Pressungen zwischen Rohr und Schlauch an.' }),
    nahKuehl('oelkuehler1', { name: 'Ölkühler links', d: () => oelkuehler(252), need: ['kuehl.oelleitung'], bolts: [[260, 332], [348, 332]], nm: 9, min: 30, preis: 265, fit: 'code', hinweis: 'Der Ölkreislauf kühlt auch die Läufer von innen. Darum hat der RX-8 zwei Kühler nur fürs Öl, in jeder Ecke der Stoßstange einen.' }),
    nahKuehl('oelkuehler2', { name: 'Ölkühler rechts', d: () => oelkuehler(4), need: ['kuehl.oelleitung'], bolts: [[12, 332], [100, 332]], nm: 9, min: 30, preis: 265, fit: 'code' }),
    nahKuehl('behaelter', { name: 'Ausgleichsbehälter mit Füllstandsgeber', d: () => box(8, 10, 70, 46, 12, '#e6ebe6') + L('M12 40h62', '#d06fa0', 9, .7) + box(30, 54, 26, 11, 3, NACHT) + hose('M54 60Q72 62 84 52', 3.600, '#1f2426'), need: ['kuehl.deckel'], bolts: [[14, 18], [72, 18]], nm: 9, min: 25, preis: 118, fit: 'code', nass: 'kuehl', hinweis: 'Unten im Behälter steckt ein Schwimmer mit Schalter. Er lässt sich nicht herausnehmen, getauscht wird alles zusammen.' }),
  );
  szene(S.kuehl, { ordnung: (l) => { const v = l.filter((t) => t.id !== 'deckel'); return [...v, l.find((t) => t.id === 'deckel')].filter(Boolean); } });

  // ---------- Abgas ----------
  const AUSLASS = [40, 114, 188];
  szene(S.abgas, { bg: () => grund('#4d5654') + [[16, 40, 0], [56, 42, 1], [98, 34, 0], [132, 42, 1], [174, 42, 0]].map(([x, b, alu]) => box(x, 20, b, 92, 2, alu ? ALU : GUSS)).join('') + AUSLASS.map((x) => box(x - 13, 78, 26, 26, 8, LOCH)).join('') });
  anders('abgas', 'kruemmer', { d: () => AUSLASS.map((x) => hose(`M${x} 108Q${x} 150 90 176`, 15, HEISS)).join('') + box(20, 96, 190, 16, 4, HEISS), bolts: () => [[24, 104], [76, 104], [152, 104], [206, 104]], hinweis: 'Drei Auslässe für zwei Läufer: In der Mitte blasen beide in denselben Kanal. Ein Wankel hat keine Auslassventile, darum ist sein Abgas heißer und lauter als bei anderen Benzinern.' });
  anders('abgas', 'kat', { hinweis: 'Unverbrannter Sprit verbrennt erst hier drin. Fällt eine Zündspule aus, schmilzt der Kat in wenigen Minuten.' });
  anders('abgas', 'schild', { tun: { id: 'festschrauben', label: 'Mit großen Scheiben neu festschrauben', min: 12, wenn: W.wankel, danach: 'Unter jeder Schraube liegt jetzt eine breite Scheibe, da reißt nichts mehr aus.' }, hinweis: 'Ein dünnes Blech zwischen dem heißen Auspuff und dem Boden. Rund um die Schrauben rostet es zuerst.' });
  S.abgas.teile.push({ id: 'slpumpe', ...nurHier, name: 'Sekundärluftpumpe', d: () => hose('M250 88Q228 92 218 104', 12, '#30373a') + box(246, 58, 82, 46, 15, '#30373a') + L('M258 68H314', '#fff', 1.800, .22) + box(322, 68, 28, 26, 5, NACHT) + hose('M344 70Q354 40 338 22', 4, '#1f2426') + [[258, 50], [312, 50]].map(([x, y]) => box(x - 6, y - 2, 12, 12, 2, STAHL)).join(''), bolts: [[258, 54], [312, 54]], nm: 9, min: 25, preis: 295, fit: 'code', hinweis: 'Nach dem Kaltstart bläst sie eine Minute lang frische Luft in den Auspuff. Der überschüssige Sprit verbrennt dort und heizt den Kat vor.' });

  // ---------- Schwungrad an einer Mutter ----------
  const SW = [136, 190], mutter = (r) => `<path d="M${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i * 60 + 30) / 57.296; return `${(SW[0] + r * Math.cos(a)).toFixed(1)} ${(SW[1] + r * Math.sin(a)).toFixed(1)}`; }).join('L')}Z" fill="#c6ced1" stroke="${O}" stroke-width="1.600"/>`;
  anders('kupplung', 'schwung', { d: (c, j) => (!weg(j, 'kupplung.getriebe') ? '' : gear(...SW, 88, 60, GUSS, .2) + ring(...SW, 60, 2, '#30373a') + disc(...SW, 34, '#69747a') + mutter(24) + disc(...SW, 11, '#59646a') + L(`M${SW[0] - 6} ${SW[1] - 6}L${SW[0] + 6} ${SW[1] + 6}`, O, 1.600)), nenn: 'Schwungrad', bolts: () => [SW], nm: 440, winkel: undefined, kreuz: 0, min: 45, hinweis: 'Es sitzt auf einem Kegel und hängt an einer einzigen Mutter mit 54 Millimetern. Die hält mit über 400 Newtonmetern, das schafft kein Mensch ohne langen Hebel.' });

  anders('kupplung', 'kwring', { nenn: 'Dichtring hinten an der Exzenterwelle' });
  anders('riemen', 'daempfer', { nenn: 'Riemenscheibe der Exzenterwelle', hinweis: 'Eine einzige Schraube hält sie, mit über 300 Nm. Dahinter stecken lose das Ausgleichsgewicht, ein Zahnrad und das Drucklager.' });

  // ---------- Pedalbock ----------
  S.hydr.teile.push({ id: 'pedalbock', ...nurHier, name: 'Kupplungspedal mit Pedalbock', d: () => P('M318 62H352V104H340L336 128H322Z', '#4a5458') + L('M322 72H348', '#fff', 1.600, .22) + `<path d="M334 100Q346 190 336 268L326 300" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M334 100Q346 190 336 268L326 300" fill="none" stroke="#69747a" stroke-width="7.600" stroke-linecap="round"/>` + `<g transform="rotate(24 324 304)">${box(312, 292, 24, 34, 4, '#1f2426') + wieder(3, (i) => L(`M316 ${300 + i * 9}h16`, '#4a5458', 2))}</g>` + disc(334, 104, 7, STAHL), bolts: [[326, 68], [346, 68]], nm: 22, min: 70, preis: 138, fit: 'code', hinweis: 'Der Bock ist nur aus Blech gepunktet. Bei jedem Kupplungstritt biegt er sich ein wenig, und nach Jahren reißen die Schweißpunkte.' });

  // ---------- Hintere Tür ----------
  /* Von innen gesehen, das Heck ist links. Dort sitzen die Scharniere, rechts oben und rechts unten greifen zwei Schlösser in Dach und Schweller. */
  const TUER = 'M96 36H226Q262 40 276 66L286 120V352Q286 368 270 368H112Q96 368 96 352Z', HEBEL = [270, 214];
  const farbe = (c, j) => (j && j.farbe) || c.farben[0], dunkel = (f, t) => Raum.ton(Raum.hell(f), t);
  function tuergrund(c, j) {
    const f = farbe(c, j);
    return grund('#59625f') + box(-10, -6, 100, 412, 0, dunkel(f, .62)) + L('M90 -6V406', O, 2) + P('M300 -6H372V406H290L300 372Z', dunkel(f, .8)) + T(38, 214, 'Heck', 13, '#fff') + T(336, 214, 'vorn', 13, '#23282b') + P(TUER, dunkel(f, .92)) + P('M112 52H222Q250 56 258 74L264 122H112Z', '#7d9aa0') + L('M130 118L176 56M146 118L192 56', '#fff', 5, .28)
      + [[92, 88], [92, 300]].map(([x, y]) => box(x - 12, y - 14, 24, 28, 4, STAHL) + disc(x, y, 5, '#59646a', 1)).join('') + box(116, 140, 146, 206, 14, dunkel(f, .55)) + box(128, 152, 118, 78, 10, LOCH) + box(128, 246, 88, 84, 10, LOCH);
  }
  const seil = (d) => L(d, O, 6) + L(d, '#4a5458', 3.400);
  const tuerschloss = (x, y) => box(x - 17, y - 17, 34, 34, 5, '#8b969b') + `<path d="M${x + 17} ${y - 6}H${x + 2}Q${x - 6} ${y} ${x + 2} ${y + 6}H${x + 17}" fill="${LOCH}" stroke="${O}" stroke-width="1.300"/>` + disc(x - 9, y, 4, STAHL, 1) + disc(x + 9, y - 11, 2.600, '#59646a', .8) + disc(x + 9, y + 11, 2.600, '#59646a', .8);
  S.fluegel = {
    name: 'Hintere Tür', wenn: (c) => !!c.freestyle, bg: tuergrund,
    teile: [
      { id: 'gurt', name: 'Gurt mit Aufroller, vorn', d: () => hose('M150 150V262', 12, '#3a4145') + box(134, 262, 36, 46, 7, '#30373a') + disc(152, 285, 11, '#4a5458', 1) + L('M142 144h18', STAHL, 5), need: ['fluegel.pappe'], bolts: [[152, 318]], nm: 45, min: 25, preis: 148, fit: 'code', hinweis: 'Der Gurt vom Vordersitz steckt in der hinteren Tür. Darum darf man sie erst aufmachen, wenn vorn abgeschnallt ist.' },
      { id: 'zugo', name: 'Zug zum oberen Schloss', d: () => seil(`M${HEBEL[0] - 4} ${HEBEL[1] - 14}Q246 170 262 96`), need: ['fluegel.pappe'], min: 15, preis: 22, fit: 'code' },
      { id: 'zugu', name: 'Zug zum unteren Schloss', d: () => seil(`M${HEBEL[0] - 4} ${HEBEL[1] + 14}Q240 270 268 338`), need: ['fluegel.pappe'], min: 15, preis: 22, fit: 'code' },
      { id: 'schlosso', name: 'Oberes Türschloss', d: () => tuerschloss(262, 82), need: ['fluegel.pappe', 'fluegel.zugo'], bolts: [[271, 71], [271, 93]], nm: 22, min: 20, preis: 74, fit: 'code', tun: { id: 'fetten', label: 'Schloss reinigen und fetten', min: 12, stoff: 'fett', immer: 1, danach: 'Die Falle schnappt und springt wieder frei.' } },
      { id: 'schlossu', name: 'Unteres Türschloss', d: () => tuerschloss(268, 348), need: ['fluegel.pappe', 'fluegel.zugu'], bolts: [[277, 337], [277, 359]], nm: 22, min: 20, preis: 74, fit: 'code', tun: { id: 'fetten', label: 'Schloss reinigen und fetten', min: 12, stoff: 'fett', immer: 1, danach: 'Die Falle schnappt und springt wieder frei.' } },
      { id: 'griff', name: 'Öffner an der Türkante', d: () => box(HEBEL[0] - 11, HEBEL[1] - 26, 24, 52, 6, '#30373a') + box(HEBEL[0] - 6, HEBEL[1] - 18, 13, 36, 4, '#59646a') + L(`M${HEBEL[0]} ${HEBEL[1] - 10}v20`, '#c6ced1', 2.400), need: ['fluegel.pappe', 'fluegel.zugo', 'fluegel.zugu'], bolts: [[HEBEL[0], HEBEL[1] - 21], [HEBEL[0], HEBEL[1] + 21]], nm: 9, min: 12, preis: 38, fit: 'code', hinweis: 'Von außen gibt es keinen Griff. Der Öffner sitzt an der Kante und ist nur zu sehen, wenn die vordere Tür offen steht.' },
      { id: 'pappe', name: 'Türverkleidung hinten', d: () => box(104, 132, 152, 226, 16, KANTE) + L('M118 142H242', '#fff', 1.800, .2) + box(118, 214, 122, 34, 10, '#4b5257') + box(136, 142, 26, 8, 3, LOCH) + disc(180, 304, 30, '#2b3032') + rays(180, 304, 12, () => '<circle cy="-20" r="2.200" fill="#15181a"/><circle cy="-11" r="2.200" fill="#15181a"/>'), bolts: [[120, 150], [240, 344]], nm: 3, min: 12, preis: 0 },
    ],
  };

  Object.assign(W, { WANNE, TUER, LUEFTER, AUSLASS, tuergrund, tuerschloss });
})();
