/* Luftfederung hinten mit Niveauregelung (Feld luftfeder am Auto, bisher nur der Mercedes S211).
   Hier steht die Luftversorgung: Kompressor, Trockner, Ventile, Leitungen, Relais, Höhensensor und Steuergerät. Die Luftfedern selbst
   sind ein Teil der Hinterachse (hachse.feder in achsen.js), denn dort sitzt bei den anderen Autos die Stahlfeder.
   niveau.druck ist kein Teil zum Anfassen, sondern der Druck in der Anlage: „ausbauen“ heißt mit dem Tester ablassen, „einbauen“ heißt wieder auffüllen.
   Alles, wo eine Leitung aufgeht, braucht ihn vorher weg.
   Nach Arbeiten an Luftfedern, Höhensensor oder Steuergerät steht j.nivAuf, bis die Höhe neu eingemessen ist.
   Das Feld nv am Fehler füttert Messungen, Bilder und Spiele, siehe werte(). Prüfungen und Fehler stehen in luftfaelle.js. */
window.Niveau = (() => {
  const { box, disc, ring, P, L, fins, grund } = Zeichne, O = '#23282b', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', GUMMI = '#2b3134', KUNST = '#30373a', LUFT = '#4f9dc4', MESSING = '#c9a24a';
  const hat = (c) => !!c.luftfeder, weg = (j, k) => !!j && j.raus.includes(k), z = (v) => Math.round(v * 10) / 10;

  /* Messwerte. Was am Fehler nicht im Feld nv steht, ist gesund.
        tief    mm, die das Heck links und rechts zu tief steht. luftfaelle.js gibt sie an die Standhöhe weiter         sinkt   mm, die es in einer Stunde links und rechts verliert
        blasen  wo Seifenlauge schäumt: balg ventil leitung trockner ablass    druck   bar, die der Kompressor schafft
        zeit    Sekunden bis dahin                 halt    bar, die danach in fünf Minuten verloren gehen
        strom   Ampere im Lauf                     volt    Spannung am Kompressor im Lauf
        relais  '' klebt schwarz                   fuehlt  gut starr aus springt = so folgt der Höhensensor
        horch   was man bei ausgeschalteter Zündung hört: '' oder laeuft      last  1 = hebt sich beladen wieder, 0 = bleibt unten, .5 = braucht ewig */
  const GESUND = { tief: [1, -2], sinkt: [0, 1], blasen: '', druck: 9.4, zeit: 11, halt: .1, strom: 32, volt: 13.2, relais: '', fuehlt: 'gut', horch: '', last: 1 };
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].nv && !Spiel.geloest(v)).map((v) => FEHLER[v.fehler].nv) : []);
  const werte = (j) => offen(j).reduce((w, n) => Object.assign(w, n), { ...GESUND });
  /** Das Steuergerät kennt die Höhe nicht mehr. Erst nach dem Einmessen steht das Heck wieder richtig. */
  const fremd = (j) => { j.nivAuf = true; j.done = j.done.filter((x) => x !== 'c:niveau.geraet'); };

  // ---------- Stücke ----------
  /** Luftfeder, von unten (0, 0) nach oben (0, −h): unten der Abrollkolben, darüber stülpt sich der Gummi. schlaff 0 bis 1 = ohne Luft, riss = porös an der Falte */
  function balg(h, { schlaff = 0, riss = 0, breit = 24 } = {}) {
    const b = breit * (1 - schlaff * .26), f = -h * (.34 - schlaff * .1), o = -h + 9, k = breit * .56;
    return P(`M${z(-k - 3)} 0H${z(k + 3)}L${z(k)} ${z(-h * .52)}H${z(-k)}Z`, '#8b969b') + box(z(-breit * .8), -5, z(breit * 1.6), 8, 2, STAHL)
      + P(`M${z(-breit)} ${z(o)}C${z(-b)} ${z(o + 10)} ${z(-b)} ${z(f - 26)} ${z(-b)} ${z(f - 8)}Q${z(-b)} ${z(f + 2)} ${z(-(b + k) / 2)} ${z(f + 2)}Q${z(-k)} ${z(f + 2)} ${z(-k)} ${z(f - 7)}H${z(k)}Q${z(k)} ${z(f + 2)} ${z((b + k) / 2)} ${z(f + 2)}Q${z(b)} ${z(f + 2)} ${z(b)} ${z(f - 8)}C${z(b)} ${z(f - 26)} ${z(b)} ${z(o + 10)} ${z(breit)} ${z(o)}Z`, GUMMI)
      + L(`M${z(-b + 6)} ${z(o + 12)}V${z(f - 12)}`, '#6b767a', 3, .7) + (schlaff ? L(`M${z(-b + 4)} ${z(o + 18)}q${z(b * .9)} 9 ${z(2 * b - 8)} -2M${z(-b + 3)} ${z(o + 34)}q${z(b)} -9 ${z(2 * b - 6)} 3`, '#0f1314', 2) : '')
      + (riss ? L(`M${z(-b + 3)} ${z(f - 6)}l5 -5l3 4l5 -6l3 5l5 -4M${z(b - 16)} ${z(f - 4)}l5 -5l3 5l4 -4`, '#c9b78f', 1.300) : '')
      + box(z(-breit - 2), z(-h), z(breit * 2 + 4), 10, 3, STAHL) + box(-5, z(-h - 8), 10, 9, 2, MESSING);
  }
  /** Druckleitung aus Kunststoff, innen blau, damit man ihr folgen kann */
  const rohr = (d) => L(d, O, 7.500) + L(d, LUFT, 4.500) + L(d, '#fff', 1.200, .45);
  const kabel = (d, w = 3.500, f = '#c23a2d') => L(d, O, w + 2) + L(d, f, w);
  /** Handgerät mit zwei Zeilen: Es zeigt, wie viel Druck in der Anlage ist. Auch für die elektrische Bremse. */
  const tester = (x, y, titel, wert, rot, kabelweg = '') => (kabelweg ? L(kabelweg, O, 6) + L(kabelweg, '#59656a', 3.500) : '') + box(x, y, 92, 58, 9, '#2f4f6b') + box(x + 7, y + 7, 78, 34, 4, rot ? '#5d1712' : '#183326') + `<text x="${x + 46}" y="${y + 19}" text-anchor="middle" font-size="10" fill="#dfe6e8">${titel}</text><text x="${x + 46}" y="${y + 36}" text-anchor="middle" font-size="17" font-weight="700" fill="${rot ? '#ff9a8c' : '#8fe3ad'}">${wert}</text>` + [18, 46, 74].map((d) => disc(x + d, y + 49.500, 4, '#dfe5e7', 1)).join('');

  // ---------- Bild ----------
  const RAD = 'M4 330Q4 316 16 316H40Q52 316 52 330V404H4Z', LINKS = [92, 372], RECHTS = [268, 372];
  function bild(c, j) {
    const leer = weg(j, 'niveau.druck'), feder = !weg(j, 'hachse.feder'), am = ([x, y]) => `<g transform="translate(${x} ${y})">${balg(78, { schlaff: leer ? 1 : 0, breit: 25 })}</g>`;
    return grund('#4d5654') + P('M-6 292Q60 268 180 268T366 292V262H-6Z', '#38424a', 0) + L('M-6 292Q60 268 180 268T366 292', '#6d7b80', 4)
      + P(RAD, '#1c2022') + `<g transform="translate(360 0) scale(-1 1)">${P(RAD, '#1c2022')}</g>` + box(52, 366, 256, 16, 6, '#59656a') + box(150, 340, 60, 40, 8, '#69757b')
      + (feder ? am(LINKS) + am(RECHTS) : '')
      + L('M64 392V352Q64 342 74 342H286Q296 342 296 352V392', O, 9) + L('M64 392V352Q64 342 74 342H286Q296 342 296 352V392', '#a5afb3', 6)
      + kabel('M46 236V112', 4.500) + kabel('M46 206V300', 4.500) + kabel('M262 176H236V204H200', 2.500, '#d9a02c') + kabel('M262 184H244V196H158V204', 2.500, '#3d8f5f') + kabel('M300 204V300H252', 2.500, '#3d6f95')
      + (leer ? tester(8, 306, 'Luftfederung', 'leer', 1) : '');
  }
  const kompressor = () => [[36, 124], [120, 128]].map(([x, y]) => box(x - 9, y - 6, 18, 14, 4, GUMMI)).join('') + box(20, 62, 82, 58, 12, '#59656a') + fins(34, 66, 58, 50, 8) + box(96, 56, 48, 68, 8, ALU) + disc(120, 98, 14, '#8d979b') + disc(120, 98, 5, '#59656a', 1) + box(102, 30, 36, 28, 4, ALU) + fins(106, 34, 28, 20, 5) + box(20, 78, 10, 24, 3, KUNST);
  const filter = (c, j) => L('M120 30V16H168', O, 11) + L('M120 30V16H168', '#3a4448', 8) + box(166, 4, 46, 26, 9, KUNST) + L('M176 10V24M184 10V24M192 10V24M200 10V24', offen(j).some((n) => n.staub) ? '#8a6a3a' : '#c9d2d0', 3);
  /** Aufgeschnitten gezeichnet: weiße Perlen sind trocken, gelbbraune sind nass */
  const trockner = (c, j) => { const nass = offen(j).some((n) => n.nass), f = nass ? '#b08a4a' : '#f0f2ec'; return box(136, 62, 30, 13, 3, STAHL) + box(162, 50, 118, 48, 15, KUNST) + box(176, 58, 90, 32, 6, '#14181a') + Array.from({ length: 24 }, (_, i) => disc(182 + (i % 12) * 7.100, 66 + Math.floor(i / 12) * 12 + (i % 3), 4.600, f, .8)).join('') + box(216, 97, 16, 10, 2, MESSING); };
  const ablass = () => box(280, 62, 12, 24, 2, ALU) + box(290, 50, 38, 46, 6, '#3d4a50') + fins(295, 55, 28, 36, 5, '#59656a') + box(298, 95, 22, 18, 4, GUMMI) + L('M303 113v6M309 113v8M315 113v6', '#9fb0b5', 1.600);
  const leitung = () => rohr('M224 106V170H180V232') + rohr('M156 254V276H92V292') + rohr('M204 254V276H268V292') + [[92, 288], [268, 288]].map(([x, y]) => box(x - 6, y - 4, 12, 9, 2, MESSING)).join('');
  const ventil = () => box(136, 226, 88, 30, 5, ALU) + [146, 190].map((x) => box(x, 198, 24, 30, 4, '#3d4a50') + L(`M${x + 5} 204h14M${x + 5} 210h14M${x + 5} 216h14`, '#59656a', 1.600) + box(x + 7, 192, 10, 7, 2, STAHL)).join('') + disc(144, 241, 4, '#8d979b', 1) + disc(216, 241, 4, '#8d979b', 1);
  const relais = (c, j) => box(26, 196, 40, 14, 3, '#20262a') + box(28, 160, 36, 38, 5, '#2f363a') + box(33, 166, 26, 18, 2, '#59656a') + `<path d="M37 178h7l8 -6M54 178h3" fill="none" stroke="${HL}" stroke-width="1.800"/>` + (offen(j).some((n) => n.relais === 'schwarz') ? L('M36 190h18', '#8a5a2c', 3, .8) : '');
  const HL = '#e8ece4';
  const sensor = () => box(222, 306, 34, 28, 5, KUNST) + disc(239, 320, 8, '#8d979b') + disc(239, 320, 3, '#dfe5e7', 1) + box(250, 312, 12, 14, 2, '#3d6f95');
  /** Hebel und Stange: So kommt die Bewegung vom Stabilisator zum Sensor. Gebrochen hängt der Hebel lose herunter. */
  const arm = (c, j) => (offen(j).some((n) => n.bruch) ? L('M239 320L222 323', O, 8) + L('M239 320L222 323', '#c9ced0', 5) + L('M214 334L204 352', O, 8) + L('M214 334L204 352', '#c9ced0', 5) : L('M239 320H204', O, 8) + L('M239 320H204', '#c9ced0', 5) + L('M204 320V342', O, 7) + L('M204 320V342', '#c9ced0', 4)) + disc(204, 342, 5, '#59656a') + (offen(j).some((n) => n.bruch) ? '' : disc(204, 320, 4.500, '#59656a'));
  const geraet = () => box(262, 148, 84, 58, 5, '#a9b3b7') + box(254, 160, 12, 34, 2, KUNST) + box(272, 156, 64, 22, 3, '#e6e0cf') + L('M278 163h40M278 170h28', '#59656a', 1.800) + disc(338, 154, 2.600, '#59656a', .8) + disc(338, 200, 2.600, '#59656a', .8);

  SCENES.niveau = {
    name: 'Luftfederung', lift: 1, wenn: hat, bg: bild,
    teile: [
      { id: 'geraet', name: 'Steuergerät der Niveauregelung', d: geraet, bolts: [[338, 154], [338, 200]], nm: 4, min: 30, preis: 310, fit: 'code', eingebaut: fremd, hinweis: 'Es sitzt im Fußraum vom Beifahrer. Es vergleicht die Höhe mit dem eingemessenen Wert und schickt Luft in die Federn oder lässt welche heraus.',
        tun: { id: 'niveau', label: 'Höhe neu einmessen', min: 15, tool: 'obd2', muss: 'nivlast', immer: 1, danach: 'Links und rechts gleich hoch, und das Steuergerät hat sich die Höhe gemerkt.' } },
      { id: 'sensor', name: 'Höhensensor', d: sensor, need: ['niveau.arm'], bolts: [[228, 311], [228, 329]], nm: 6, min: 15, preis: 72, fit: 'code', eingebaut: fremd, hinweis: 'Er misst über Hebel und Stange, wie weit die Karosserie über der Achse steht.', tun: { id: 'stecker', label: 'Stecker trocknen und reinigen', min: 15, stoff: 'reiniger', danach: 'Die Kontakte sind blank, die Dichtung sitzt, und innen ist ein wenig Fett gegen das Wasser.' } },
      { id: 'arm', name: 'Gestänge vom Höhensensor', d: arm, min: 10, preis: 24, fit: 'code', eingebaut: fremd, hinweis: 'Hebel und Stange aus Kunststoff, unten am Stabilisator eingehängt.' },
      { id: 'leitung', name: 'Druckleitungen', d: leitung, need: ['niveau.druck'], bolts: [[92, 288], [268, 288], [224, 106]], nm: 2, min: 40, preis: 38, fit: 'mm', hinweis: 'Dünne Rohre aus Kunststoff. Nur gerade abschneiden, nie knicken. Die Verschraubungen sind winzig, 2 Newtonmeter reichen.', tun: { id: 'kuerzen', label: 'Enden gerade schneiden und neu verschrauben', min: 25, lose: 1, danach: 'Beide Enden sind gerade und stecken bis zum Anschlag.' } },
      { id: 'ventil', name: 'Regelventile', d: ventil, need: ['niveau.druck', 'niveau.leitung'], bolts: [[144, 241], [216, 241]], nm: 6, min: 30, preis: 118, fit: 'code', hinweis: 'Zwei Ventile, eines je Luftfeder. Ohne Strom sind sie zu und halten die Luft in den Federn.' },
      { id: 'ablass', name: 'Ablassventil', d: ablass, need: ['niveau.druck'], bolts: [[286, 68], [286, 80]], nm: 4, min: 20, preis: 64, fit: 'code', hinweis: 'Es öffnet, wenn das Heck zu hoch steht. Die Luft strömt dabei rückwärts durch den Trockner und nimmt das Wasser wieder mit hinaus.' },
      { id: 'trockner', name: 'Trockner', d: trockner, need: ['niveau.druck', 'niveau.leitung', 'niveau.ablass'], bolts: [[150, 68]], nm: 8, min: 25, preis: 58, fit: 'code', hinweis: 'Eine Patrone voller Perlen, die Wasser aus der Luft saugen. Wasser in den Ventilen würde im Winter gefrieren.' },
      { id: 'kompr', name: 'Kompressor der Luftfederung', d: kompressor, need: ['niveau.druck', 'niveau.trockner', 'niveau.filter'], bolts: [[36, 124], [120, 128]], nm: 9, min: 60, preis: 390, fit: 'code', hinweis: 'Ein kleiner Kolben, der Luft auf bis zu 10 bar presst. Gebaut ist er für kurze Läufe, nicht für dauernd.', tun: { id: 'ader', label: 'Ader am Stecker erneuern', min: 25, stoff: 'verbinder', danach: 'Ein neues Stück Kabel, gut verpresst und ohne Knick.' } },
      { id: 'filter', name: 'Ansaugfilter vom Kompressor', d: filter, min: 6, preis: 14, fit: 'code' },
      { id: 'relais', name: 'Relais der Luftfederung', d: relais, min: 6, preis: 16, fit: 'code', hinweis: 'Beim Anlaufen gehen bis zu 100 Ampere durch seine Kontakte. Darum kommt mit jedem neuen Kompressor auch ein neues Relais.' },
      { id: 'druck', name: 'Druck in der Luftfederung', d: (c, j) => (weg(j, 'niveau.druck') ? tester(8, 306, 'Luftfederung', 'leer', 1) : tester(8, 306, 'Luftfederung', 'an', 0)), min: 8, preis: 0, tool: 'obd2', worte: ['Luft ablassen', 'Luft auffüllen'], hinweis: 'Bevor eine Leitung oder eine Luftfeder aufgeht, muss die Luft heraus. Das macht der Tester über die Ventile, nicht der Schraubenschlüssel an der Leitung.' },
    ],
  };

  const FEST = [
    ['Wagenboden', 'Darüber ist der Kofferraum.', 'M-6 294Q60 270 180 270T366 294V262H-6Z'],
    ['Luftfeder', 'Ein Balg aus Gummi voller Luft statt einer Feder aus Stahl. Unten stülpt er sich über einen Kolben und rollt beim Einfedern daran ab. Ausgebaut wird er bei der Hinterachse.', 'M66 294h52v80h-52ZM242 294h52v80h-52Z', { wenn: (c, j) => !weg(j, 'hachse.feder') }],
    ['Stabilisator', 'Er verbindet das linke mit dem rechten Rad, damit sich das Auto in der Kurve weniger neigt. Am Höhensensor zeigt er, wie weit die Achse eingefedert ist.', 'M64 392V352Q64 342 74 342H286Q296 342 296 352V392', { strich: 14 }],
    ['Hinterachse', 'Von hinten gesehen. Zerlegt wird sie bei der Hinterachse.', 'M52 366h256v16h-256Z'],
    ['Hinterachsgetriebe', 'Es hängt in der Mitte und verteilt die Kraft auf beide Hinterräder.', 'M150 340h60v40h-60Z'],
    ['Kabel der Ventile', 'Zwei dünne Leitungen vom Steuergerät. Fließt Strom, macht das Ventil auf seiner Seite auf.', 'M262 176H236V204H200M262 184H244V196H158V204', { strich: 12 }],
    ['Tester an der Luftfederung', 'Die Anlage ist leer. Hinten sitzt das Auto jetzt ganz unten auf den Anschlägen.', 'M8 306h92v58h-92Z', { wenn: (c, j) => weg(j, 'niveau.druck') }],
    ['Hinterrad', 'Auf der Hebebühne hängen die Räder herunter. Das merkt die Regelung und sperrt sich selbst, sonst würde sie alle Luft ablassen.', `${RAD}M356 330Q356 316 344 316H320Q308 316 308 330V404H356Z`],
    ['Pluskabel vom Kompressor', 'Es kommt über eine Sicherung mit 40 Ampere direkt von der Batterie. Dazwischen sitzt das Relais.', 'M46 124V236V300', { strich: 14, wenn: (c, j) => weg(j, 'niveau.relais') }],
  ];
  return { hat, werte, offen, fremd, balg, rohr, tester, FEST, GESUND };
})();
