/* Abgasreinigung mit AdBlue: Zeichnung, Teile und gesunde Werte. Prüfungen und Fehler stehen in adbluefaelle.js, die Spiele in adbluespiele.js.
   Schnitt durch das Auto von der Seite, vorn ist links: links das Abgas vom Turbolader bis zum Rohr nach hinten, rechts der Tank unter dem Kofferraum.
   Welches Auto so etwas hat, steht am Auto: adblue = Liter im Tank. */
window.Adblue = (() => {
  const { box, disc, ring, P, L } = Zeichne, O = '#23282b', STAHL = 'url(#mStahl)', KUNST = '#2b3236', BLAU = '#2f6fb5', SAFT = '#8fc1de', HEIZ = '#e8863a', WEISS = '#f3f5f1', GLUT = '#a79f95';
  const hat = (c) => !!c.adblue, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const weg = (j, k) => !!(j && j.raus && j.raus.includes(k)), neu = (j, k) => !!(j && j.neu && j.neu[k]), getan = (j, k) => !!(j && (j.done || []).includes(`c:${k}`)), heil = (j, k) => neu(j, k) || getan(j, k);

  /* stand   Liter laut Tester      inhalt   Liter, die wirklich drin sind      rest   Reichweite in km laut Tester      brix   Harnstoff in %, gesund 32,5      farbe   klar, truebe (Wasser aus der Leitung), oel (Diesel schwimmt oben)
     druck   in bar, zehn Sekunden nach dem Einschalten      weg   wie er kommt: gut, schwach (die Pumpe schafft nicht mehr), bricht (baut auf und fällt zusammen, sobald dosiert wird), faellt (rinnt irgendwo heraus), dreht (die Pumpe läuft, fördert aber nichts), steht (sie läuft nicht)
     menge   ml in einer Minute im Messbecher      strahl   gut, schief, tropft, nichts      nox   ppm vor und nach dem Kat bei 80 km/h, wie sie der Tester anzeigt      echt   ppm, die wirklich aus dem Motor kommen, wenn der vordere Sensor lügt      ohne   was hinten passiert, wenn man die Dosierung abschaltet: steigt, faellt (es war Ammoniak), starr (der Sensor rührt sich nie), hoch (es wirkt kaum), gleich (es wurde ohnehin nichts eingespritzt)
     heiz    Ω der Heizung im Tank und in der Leitung, 'OL' = unterbrochen      fuehler   kΩ vom Temperaturfühler im Tank      warm   Grad, um die der Tank in einer Minute wärmer wird
     kruste  wo weiße Krusten sitzen: '', duese, leitung, stecker      mischer   frei, zu      rueck   Sekunden, die er nach dem Abstellen die Leitung leer saugt
     zisch   der Deckel zischt beim Aufdrehen      klappe   gut, fest      volt   am Stecker vom Tank */
  const GESUND = { stand: 9, inhalt: 9, rest: 5200, brix: 32.5, farbe: 'klar', druck: 6.4, weg: 'gut', menge: 42, strahl: 'gut', nox: [260, 18], ohne: 'steigt', heiz: [4.6, 2.5], fuehler: 9.8, warm: 4, kruste: '', mischer: 'frei', rueck: 5, zisch: 0, klappe: 'gut', volt: 12.4 };
  const offen = (j) => (j ? Spiel.offene(j).map((v) => FEHLER[v.fehler].ad).filter(Boolean) : []), werte = (j) => Object.assign({}, GESUND, ...offen(j));

  /** Liter, die gerade im Tank sind */
  const inhalt = (c, j) => (j && j.leer && j.leer.harn ? 0 : j && j.fuell && j.fuell.harn ? c.adblue * .97 : Math.min(c.adblue, werte(j).inhalt));

  // ---------- Maße ----------
  const TANK = 'M196 154Q196 142 208 142H334Q346 142 346 154V262Q346 274 334 274H208Q196 274 196 262Z', EIN = 'M10 44H46Q80 44 80 80', AUS = 'M80 300V330Q80 362 112 362H372', LEITUNG = 'M232 300H196Q182 300 182 286V170Q182 146 158 146H130', KABEL = 'M336 300Q356 300 356 280V126Q356 98 330 98H258', STUTZEN = 'M332 50V78Q332 96 322 108V144';
  const rohr = (d, b = 28) => L(d, O, b + 4) + L(d, GLUT, b) + L(d, '#d5d0c8', b * .22, .55);
  const wabe = (x, y, w, h, n, f, s) => box(x, y, w, h, 2, f, `<path d="${wieder(n, (i) => `M${(x + w * (i + 1) / (n + 1)).toFixed(1)} ${y}v${h}`)}${wieder(Math.round(n * h / w), (i) => `M${x} ${(y + (i + 1) * w / (n + 1)).toFixed(1)}h${w}`)}" stroke="${s}" stroke-width="1" fill="none"/>`);
  const krumen = (l) => l.map(([x, y, r]) => disc(x, y, r, WEISS, 1)).join(''), schraube = (x, y, r = 5) => disc(x, y, r, STAHL, 1.2) + disc(x, y, r * .45, '#5d686d', 0);
  /** Gewellter Draht um eine Leitung */
  const wendel = (x, y1, y2, b, n, col, w = 2.6) => L(`M${x - b} ${y1}${wieder(n, (i) => `L${i % 2 ? x - b : x + b} ${(y1 + (y2 - y1) * (i + 1) / n).toFixed(1)}`)}`, col, w);

  // ---------- Was am Auto bleibt ----------
  function grund(c, j) {
    const f = (j && j.farbe) || '#7b8a92';
    return `<path d="M-40 -10H400V410H-40Z" fill="#3d4744"/><path d="M-40 -10H400V8H-40Z" fill="${CarArt.mix(f, '#10161a', .35)}"/><path d="M-40 8H400" stroke="${O}" stroke-width="2"/><path d="M-40 388H400V410H-40Z" fill="#2c3331"/>`
      + rohr('M-30 44H12') + rohr(EIN) + P('M64 74H96L126 96H34Z', GLUT, 1.6) + box(34, 94, 92, 44, 5, GLUT) + wabe(44, 101, 72, 30, 12, '#6f655b', '#978b7f') + P('M34 138H126L104 160H56Z', GLUT, 1.6) // Rohr vom Turbolader, Oxidationskat
      + `<path d="M54 158H106V190H54Z" fill="#4a443e" stroke="${O}" stroke-width="1.6"/>` + P('M56 188H104L132 206H28Z', GLUT, 1.6) + rohr(AUS, 24) + box(28, 204, 104, 84, 5, GLUT) + wabe(38, 212, 84, 68, 17, '#8a7446', '#b19a63') + P('M28 288H132L96 308H64Z', GLUT, 1.6)
      + box(274, 12, 80, 44, 9, '#1c2326') + disc(296, 34, 14, '#15191b', 2) + `<path d="M288 34h16" stroke="#4b555a" stroke-width="4" stroke-linecap="round"/>`;
  }
  const stutzen = () => L(STUTZEN, O, 17) + L(STUTZEN, '#3a4449', 13) + disc(332, 34, 13, '#1a2124', 2) + ring(332, 34, 9, 3, BLAU);
  const deckel = (c, j) => (werte(j).zisch && !neu(j, 'adblue.deckel') ? `<path d="M320 24q12 -9 24 0" stroke="${WEISS}" stroke-width="4" fill="none" stroke-linecap="round"/>` : '') + disc(332, 34, 14, BLAU, 2) + `<path d="M324 34h16" stroke="#cfe2f3" stroke-width="4" stroke-linecap="round"/>`;
  function tank(c, j) {
    const w = werte(j), n = inhalt(c, j), y = 264 - n / c.adblue * 106, oel = w.farbe === 'oel' && !getan(j, 'adblue.stutzen'), voll = n > .3;
    return `<path d="${TANK}" fill="${KUNST}" stroke="${O}" stroke-width="2"/><path d="M206 158Q206 152 212 152H330Q336 152 336 158V258Q336 264 330 264H212Q206 264 206 258Z" fill="#465259"/>`
      + (voll ? `<path d="M206 ${y.toFixed(1)}H336V258Q336 264 330 264H212Q206 264 206 258Z" fill="${w.farbe === 'truebe' ? '#a9b6a8' : SAFT}"/>${oel ? `<path d="M206 ${y.toFixed(1)}H336v7H206Z" fill="#c9a23c"/>` : ''}<path d="M206 ${y.toFixed(1)}H336" stroke="#fff" stroke-width="1.600" opacity=".7"/>` : '')
      + box(250, 180, 32, 84, 4, 'rgba(38,46,50,.72)') + wendel(266, 190, 256, 11, 9, HEIZ) + box(294, 176, 9, 88, 3, 'rgba(230,236,232,.75)') + `<path d="M298.500 254V192" stroke="${BLAU}" stroke-width="2" stroke-dasharray="3 4"/>` + box(240, 260, 70, 12, 3, '#59656b')
      + [[204, 150], [338, 150], [204, 266], [338, 266]].map(([x, z]) => schraube(x, z)).join('');
  }
  const filter = () => box(256, 272, 26, 14, 3, '#e4ddc6', wieder(4, (i) => `<path d="M${261 + i * 5} 273v12" stroke="#a99f80" stroke-width="1.200"/>`));
  const pumpe = () => box(232, 282, 74, 38, 6, '#38434a') + disc(253, 301, 12, STAHL) + disc(285, 301, 12, STAHL) + `<path d="M253 295v12M249 303l4 4l4 -4M285 307v-12M281 299l4 -4l4 4" stroke="${O}" stroke-width="2" fill="none"/>`;
  const stecker = (c, j) => L(KABEL, O, 6) + L(KABEL, '#5a6469', 3.4) + box(304, 290, 34, 20, 3, '#23292c') + (werte(j).kruste === 'stecker' && !heil(j, 'adblue.stecker') ? krumen([[306, 290, 4], [312, 287, 3], [308, 312, 3.5], [316, 311, 3]]) : '');
  const leitung = (c, j) => L(LEITUNG, O, 12) + L(LEITUNG, '#1a2023', 9) + `<path d="${LEITUNG}" fill="none" stroke="${HEIZ}" stroke-width="7" stroke-dasharray="2 7"/>` + (werte(j).kruste === 'leitung' && !heil(j, 'adblue.leitung') ? krumen([[176, 226, 5], [186, 233, 6], [178, 240, 4], [188, 244, 3.5], [182, 252, 4.500], [181, 264, 3]]) : '');
  const duese = (c, j) => `<g transform="rotate(24 118 146)">${box(96, 139, 14, 14, 2, STAHL)}${box(108, 134, 24, 24, 4, '#5d6a70')}${box(114, 126, 12, 9, 2, '#23292c')}</g>` + (werte(j).kruste === 'duese' && !heil(j, 'adblue.duese') ? krumen([[98, 138, 4.500], [104, 152, 5], [97, 147, 3.500], [109, 158, 3]]) : '');
  const dichtring = () => `<g transform="rotate(24 118 146)">${box(103, 132, 5, 28, 2, '#c98a4b')}</g>`;
  function mischer(c, j) {
    const m = getan(j, 'adblue.mischer') ? 'frei' : werte(j).mischer;
    return `<path d="M58 164l11 10l-11 10M71 164l11 10l-11 10M84 164l11 10l-11 10" stroke="#d3d8da" stroke-width="3.400" fill="none" stroke-linejoin="round"/>` + (m === 'frei' ? '' : krumen(m === 'zu' ? [[62, 170, 7], [73, 178, 8], [85, 170, 8], [96, 179, 7], [66, 183, 5], [92, 166, 5], [79, 166, 5]] : [[90, 168, 5], [97, 176, 5], [88, 180, 4]]));
  }
  const nox = (x, y, kabel, bx, by) => L(kabel, O, 5) + L(kabel, '#5a6469', 3) + box(bx, by, 34, 20, 3, '#3a4a5e') + box(x - 5, y - 16, 10, 20, 2, STAHL) + box(x - 8, y - 24, 16, 10, 2, '#c9a45a');
  const klappe = (c, j) => box(144, 342, 36, 40, 4, '#8b8580') + (werte(j).klappe === 'fest' && !heil(j, 'adblue.klappe') ? L('M150 372L174 352', '#8a4a24', 5) + disc(162, 362, 5, '#8a4a24') : L('M146 362H178', '#d3d8da', 4) + disc(162, 362, 4.500, STAHL)) + box(146, 320, 32, 23, 4, '#2f383c') + box(157, 340, 10, 6, 1, STAHL);
  const stg = () => box(188, 74, 70, 44, 5, '#4a5a68') + `<path d="M196 82h54M196 110h54" stroke="#2c3740" stroke-width="2"/>` + box(204, 116, 38, 9, 2, '#23292c') + `<path d="M210 100l6 -8v16l6 -8l6 8v-16l6 8" stroke="${HEIZ}" stroke-width="2.400" fill="none" stroke-linejoin="round"/>`;
  const relais = () => box(200, 26, 30, 34, 3, '#2a3033') + `<path d="M207 34h16M207 41h16" stroke="#aab4b8" stroke-width="2"/>` + box(204, 58, 5, 8, 1, STAHL) + box(221, 58, 5, 8, 1, STAHL);

  // Zu ihr geht es über den Tank am Unterboden oder über einen Knopf bei Turbo & Abgas (karte.js, UNTER)
  SCENES.abgas.knopf = (j) => (hat(CARS[j.car]) ? ['grp', 'Zur AdBlue-Anlage', 'adblue'] : null);
  SCENES.adblue = {
    knopf: () => ['grp', 'Zu Turbo & Abgas', 'abgas'],
    name: 'Abgasreinigung mit AdBlue', wenn: hat, bg: grund, lift: 1,
    teile: [
      { id: 'nox1', name: 'Stickoxidsensor vor dem Kat', d: () => nox(28, 32, 'M34 14Q48 6 62 20', 60, 12), bolts: [[28, 14]], nm: 52, min: 20, preis: 285, fit: 'code', tool: 'sondennuss', hinweis: 'Er misst, was der Motor an Stickoxiden liefert. Seine Elektronik hängt fest am Kabel und wird mit getauscht.' },
      { id: 'mischer', name: 'Mischer', bleibt: 1, d: mischer, hinweis: 'Schräge Bleche im Rohr. An ihnen zerplatzen die Tropfen, und im heißen Abgas wird daraus Ammoniak.', tun: { id: 'freiheizen', label: 'Kristalle herausheizen', min: 45, tool: 'obd2', muss: 'laufen', danach: 'Bei über 500 Grad sind die Kristalle zu Gas geworden. Der Mischer ist blank.' } },
      { id: 'dicht', name: 'Dichtung am Dosierventil', d: dichtring, need: ['adblue.duese'], min: 5, preis: 9, lager: 1, fit: 'bau', hinweis: 'Ein Ring aus Metall und Grafit zwischen Ventil und Abgasrohr.' },
      { id: 'duese', name: 'Dosierventil', d: duese, bolts: [[112, 128]], nm: 8, min: 20, preis: 240, fit: 'code', hinweis: 'Ein Magnetventil mit zwei feinen Löchern. Es sprüht das AdBlue ins heiße Abgas und wird dabei mit Wasser gekühlt.', tun: { id: 'kristallbad', label: 'Kristalle mit warmem Wasser lösen', min: 20, lose: 1, danach: 'Harnstoff löst sich in Wasser. Beide Löcher sind frei.' } },
      { id: 'klappe', name: 'Abgasklappe mit Stellmotor', d: klappe, bolts: [[136, 350], [188, 374]], nm: 22, min: 35, preis: 210, fit: 'fin', hinweis: 'Sie staut das Abgas ein wenig auf. Zum Prüfen der Abgasreinigung macht sie zu, wenn das Auto ohne Gas rollt.', tun: { id: 'wellefrei', label: 'Welle mit Rostlöser gangbar machen', min: 25, stoff: 'rost', lose: 1, danach: 'Sie dreht sich wieder leicht, von Anschlag zu Anschlag.' } },
      { id: 'nox2', name: 'Stickoxidsensor nach dem Kat', d: () => nox(214, 350, 'M220 330Q230 322 242 332', 240, 325), bolts: [[214, 331]], nm: 52, min: 20, preis: 285, fit: 'code', tool: 'sondennuss', hinweis: 'Er misst, was vom Stickoxid übrig bleibt. Leider hält er auch Ammoniak dafür.' },
      { id: 'tank', name: 'AdBlue-Tank mit Heizung und Gebern', d: tank, need: ['adblue.pumpe'], bolts: [[204, 150], [338, 150], [204, 266], [338, 266]], nm: 20, min: 45, preis: 520, fit: 'fin', nass: 'harn', hinweis: 'Heizung, Füllstandsgeber und Temperaturfühler sind fest eingeschweißt. Einzeln gibt es sie nicht. Ein neuer muss angelernt werden.' },
      { id: 'filter', name: 'Filter der AdBlue-Pumpe', d: filter, need: ['adblue.pumpe'], min: 5, preis: 24, fit: 'bau', hinweis: 'Ein feines Sieb vor der Ansaugung.' },
      { id: 'pumpe', name: 'Pumpenmodul', d: pumpe, need: ['adblue.leitung', 'adblue.stecker'], bolts: [[238, 288], [300, 288], [269, 314]], nm: 5, min: 25, preis: 290, fit: 'code', nass: 'harn', hinweis: 'Zwei kleine Membranpumpen. Eine fördert zum Dosierventil, die andere saugt die Leitung nach dem Abstellen wieder leer. Ein neues muss angelernt werden.' },
      { id: 'leitung', name: 'Beheizte Leitung', d: leitung, min: 20, preis: 145, fit: 'fin', hinweis: 'Um den Schlauch ist ein Heizdraht gewickelt. Ohne ihn friert das AdBlue bei minus elf Grad ein.', tun: { id: 'loeten', label: 'Heizdraht flicken und abdichten', min: 30, stoff: 'verbinder', danach: 'Der Draht ist wieder ganz und die Stelle dicht eingeschrumpft.' } },
      { id: 'stecker', name: 'Stecker am Tank', d: stecker, min: 3, preis: 38, fit: 'bau', hinweis: 'Hier laufen Pumpe, Heizung und beide Geber zusammen.', tun: { id: 'reinigen', label: 'Ausspülen, trocknen, neue Dichtung', min: 15, lose: 1, stoff: 'spray', danach: 'Die Stifte sind blank, und die neue Dichtung sitzt.' } },
      { id: 'relais', name: 'Relais der AdBlue-Anlage', d: relais, min: 4, preis: 14, lager: 1, fit: 'bau', hinweis: 'Es versorgt Pumpe, Heizung und Temperaturfühler.' },
      { id: 'stg', name: 'Steuergerät der AdBlue-Heizung', d: stg, need: ['adblue.stecker'], bolts: [[194, 80], [252, 112]], nm: 4, min: 20, preis: 165, fit: 'code', hinweis: 'Es schaltet die Heizung im Tank und in der Leitung.', tun: { id: 'dosierlernen', label: 'Pumpe und Dosierung neu anlernen', min: 12, tool: 'obd2', immer: 1, danach: 'Angelernt. Der Zähler für die Restweite ist wieder frei.' } },
      { id: 'stutzen', name: 'Einfüllstutzen', d: stutzen, bleibt: 1, need: ['adblue.deckel'], fuellt: 'harn', hinweis: 'Er ist enger als der für Diesel, darum passt die Dieselpistole hier gar nicht hinein. Mehr als zehn Liter in der Minute schluckt er nicht, sonst spritzt es zurück.', tun: { id: 'leersaugen', label: 'Tank leer saugen', min: 12, macht: (j) => Spiel.ablassen('harn', j), danach: 'Leer bis auf den letzten Rest, und mit frischem AdBlue nachgespült.' } },
      { id: 'deckel', name: 'Deckel vom AdBlue-Tank', d: deckel, min: 1, preis: 16, lager: 1, fit: 'bau', hinweis: 'Er ist blau, damit niemand Diesel einfüllt. Ein kleines Ventil darin lässt Luft in den Tank.' },
    ],
  };

  const FEST = [
    ['Rohr vom Turbolader', 'Hier kommt das Abgas mit mehreren hundert Grad an.', 'M-10 26H50Q98 28 98 74H62Q62 60 44 60H-10Z'],
    ['Oxidationskat', 'Er verbrennt Kohlenmonoxid und unverbrannten Diesel. Zusammen mit dem Partikelfilter ist er ein Teil, abgebaut wird er beim Auspuff.', 'M34 76H126V160H34Z'],
    ['Partikelfilter mit SCR-Schicht', 'Im selben Filter sammelt sich der Ruß, und das Ammoniak macht aus Stickoxiden Stickstoff und Wasser. Abgebaut wird er beim Auspuff.', 'M28 192H132V308H28Z'],
    ['Rohr zum Endtopf', 'Ab hier ist das Abgas sauber.', 'M66 306H96V332Q96 348 112 348H370V376H108Q66 374 66 332Z'],
    ['Tankdeckel für Diesel', 'Der schwarze ist für Diesel, der blaue für AdBlue. Schon ein Schluck Diesel im falschen Tank macht die Dichtungen kaputt.', 'M280 20h32v28h-32Z'],
    ['Kofferraumboden', 'Darüber liegt der Kofferraum. Steuergerät und Relais sitzen dahinter in der Seitenwand.', 'M130 10H270V70H130Z'],
  ];
  return { hat, werte, GESUND, FEST, SAFT, inhalt, weg, neu, getan, heil };
})();
