/* Hydropneumatik (Feld hydropneu am Auto, bisher nur der Citroën Xantia). Eine Pumpe am Motor hält einen Kreis mit grünem Öl (LHM) unter Druck.
   Davon leben Federung, Bremse und Lenkhilfe. An jedem Rad sitzt statt Feder und Stoßdämpfer ein Zylinder mit einer Kugel: oben Stickstoff, unten Öl.
   Hier steht die Baugruppe hydro, von oben gesehen, die Front ist oben. Was an Achsen, Bremse und Riementrieb dadurch anders ist, steht darunter.
   Die Pumpe selbst gehört zum Riementrieb (riemen.servo), dort sitzt bei anderen Autos die Lenkhilfe. Die Zylinder stehen bei den Achsen (achsen.js).
   hydro.druck ist kein Teil zum Anfassen, sondern der Druck im Kreis: „ausbauen“ heißt die Schraube am Druckregler öffnen, „einbauen“ heißt zudrehen und den Motor pumpen lassen.
   Alles, wo eine Leitung oder eine Kugel aufgeht, braucht ihn vorher weg.
   Das Feld hy am Fehler füttert Messungen, Bilder und Spiele, siehe werte(). Prüfungen und Fehler: hydrofaelle.js. Handspiele: hydrospiele.js. */
window.Hydro = (() => {
  const { box, disc, ring, P, L, grund } = Zeichne, O = '#23282b', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', GUMMI = '#2b3134', KUNST = '#30373a', LHM = '#58b368', KUGEL = '#4d6b58', HELL = '#eef1ea';
  const ist = (c) => !!c.hydropneu, weg = (j, k) => !!j && j.raus.includes(k), z = (v) => Math.round(v * 10) / 10;

  /* Die sechs Kugeln: Gasdruck in bar ab Werk und Bohrung vom Dämpferventil in mm (0 = ohne Ventil). Der Druck ist außen eingeschlagen.
     v = vorn, h = hinten, sp = Hauptspeicher am Druckregler, se = Speicher der Senksperre */
  const SOLL = { v: [55, 1.5], h: [40, 1.25], sp: [62, 0], se: [50, 0] };
  const KUGELN = { kugelv1: 'v', kugelv2: 'v', kugelh1: 'h', kugelh2: 'h', speicher: 'sp', senkkugel: 'se' };

  /* Messwerte. Was am Fehler nicht im Feld hy steht, ist gesund.
        gas      bar in jeder Kugel                 falsch   { teil: bar } = dort sitzt eine Kugel für ein anderes Auto, eingeschlagen ist dieser Druck
        takt     Sekunden von einem Klick des Druckreglers bis zum nächsten, im Leerlauf, nichts betätigt      tief   dasselbe in der tiefsten Stellung, dort sind beide Höhenkorrektoren zu
        lade     Sekunden, in denen die Pumpe von 145 auf 170 bar kommt
        rueck    ml je Minute aus den fünf dünnen Rücklaufschläuchen: Bremsventil, Höhenkorrektor vorn, Höhenkorrektor hinten, Federzylinder vorn, Senksperre
        hub      Sekunden von ganz unten bis ganz oben, vorn und hinten. 0 = kommt nicht hoch
        sinkt    mm, die das Auto in einer Stunde vorn und hinten verliert, der Motor steht                    steht    mm neben der richtigen Höhe, vorn und hinten
        korr     hinterer Höhenkorrektor von Hand: '' folgt nach zwei Sekunden | fest (rührt sich nicht) | lose (die Stange hängt neben dem Hebel)
        leck     wo es grün tropft: '' | ruecklauf | rohr | zylinder | pumpe
        blasen   1 = Luftblasen im Behälter         sieb     1 = die Siebe im Behälter sind zu
        farbe    gruen | braun | rot (falsches Öl)  stand    1 = es fehlt Öl
        ecke     Ecken, die sich beim Drücken nicht rühren: vl vr hl hr      halb   Ecken, die nur halb so weit nachgeben      hupf   Ecken, die nach dem Loslassen nachschaukeln
        reserve  kräftige Tritte auf die Bremse, die nach dem Abstellen noch mit Hilfe gehen */
  const GESUND = { gas: { kugelv1: 54, kugelv2: 53, kugelh1: 39, kugelh2: 39, speicher: 60, senkkugel: 49 }, falsch: {}, takt: 58, tief: 64, lade: 4.8, rueck: [1, 1, 2, 1, 1], hub: [9, 7], sinkt: [2, 3], steht: [1, -1], korr: '', leck: '', blasen: 0, sieb: 0, farbe: 'gruen', stand: 0, ecke: [], halb: [], hupf: [], reserve: 14 };
  const mische = (l) => l.reduce((w, n) => Object.assign(w, n, { gas: { ...w.gas, ...n.gas }, falsch: { ...w.falsch, ...n.falsch } }), { ...GESUND });
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].hy && !Spiel.geloest(v)).map((v) => FEHLER[v.fehler].hy) : []);
  const werte = (j) => mische(offen(j));
  const neu = (j, k) => !!(j && j.neu && j.neu[`hydro.${k}`]), fertig = (j, k) => !!(j && (j.done || []).includes(`c:hydro.${k}`));
  /** Was auf dieser Kugel eingeschlagen ist */
  const bar = (j, k) => { const f = werte(j).falsch[k]; return f && !neu(j, k) ? f : SOLL[KUGELN[k]][0]; };

  // ---------- Stücke ----------
  /** Hochdruckleitung aus Stahl, innen grün, damit man ihr folgen kann */
  const rohr = (d) => L(d, O, 7) + L(d, '#9fb0a8', 4.500) + L(d, LHM, 1.600);
  /** Rücklaufschlauch ohne Druck: dünn und aus Gummi */
  const duenn = (d) => L(d, O, 5.500) + L(d, '#69757b', 3.200) + L(d, '#a7cfae', 1, .8);
  const schrift = (x, y, t, g = 11, f = HELL) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${g}" font-weight="700" font-family="Barlow Condensed" fill="${f}">${t}</text>`;
  /** Kugel von außen, eingeschlagen ist ihr Druck ab Werk */
  const kugel = (x, y, r, zahl) => disc(x, y, r, KUGEL) + ring(x, y, r - 5, 1.600, 'rgba(0,0,0,.35)') + `<path d="M${z(x - r * .62)} ${z(y - r * .1)}A${z(r * .64)} ${z(r * .64)} 0 0 1 ${z(x - r * .08)} ${z(y - r * .62)}" fill="none" stroke="#a9c4b1" stroke-width="3" stroke-linecap="round" opacity=".7"/>` + schrift(x, y + 5, zahl, 14);
  /** Das offene Gewinde, in dem die Kugel sitzt */
  const loch = (x, y) => disc(x, y, 15, STAHL) + disc(x, y, 10, '#15181a') + ring(x, y, 12.500, 1.600, '#59646a');

  // ---------- Bild ----------
  const ORT = { kugelv1: [74, 140, 23], kugelv2: [286, 140, 23], kugelh1: [98, 364, 22], kugelh2: [262, 364, 22], speicher: [236, 128, 21], senkkugel: [262, 274, 19] };
  const RADER = [[4, 92], [316, 92], [4, 306], [316, 306]], ZYLINDER = [[40, 130, 34], [286, 130, 34], [44, 354, 34], [282, 354, 34]];
  const STABI = ['M50 196V222Q50 234 62 234H298Q310 234 310 222V196', 'M52 384V356Q52 344 64 344H296Q308 344 308 356V384'];
  const BREMSROHR = 'M166 128H132V180H-6', ZULAUF = ['M158 210H74V163', 'M202 210H286V163', 'M226 238V262', 'M184 314H206V286', 'M196 272H122V334H98V344', 'M212 286V334H262V344'];
  const TROPFEN = (x, y) => `<path d="M${x} ${y}q5 8 0 11t-5 -4t5 -7z" fill="${LHM}" stroke="${O}" stroke-width="1"/>`;
  function bild(c, j) {
    const auf = weg(j, 'hydro.druck');
    return grund('#4d5654') + P('M88 -6H104V406H88ZM256 -6H272V406H256Z', '#3b454a', 0) + box(60, 172, 240, 16, 6, '#424d52', '') + box(60, 326, 240, 14, 6, '#424d52', '')
      + RADER.map(([x, y]) => box(x, y, 40, 84, 10, '#1c2022') + L(`M${x + 9} ${y + 10}v64M${x + 20} ${y + 10}v64M${x + 31} ${y + 10}v64`, '#31383b', 2)).join('')
      + box(112, 14, 124, 74, 10, '#5b6668') + box(122, 22, 104, 26, 6, '#69757b') + L('M126 62H222M126 74H222', '#4a5458', 3)
      + (weg(j, 'riemen.servo') ? '' : box(244, 24, 50, 38, 7, ALU) + [252, 262, 272, 282].map((x) => disc(x + 2, 34, 4, '#8d979b', 1)).join('') + box(294, 38, 10, 10, 2, STAHL)) + box(302, 18, 12, 50, 3, '#59646a') + L('M305 22V64M308 22V64M311 22V64', '#2b3134', 1.300)
      + STABI.map((d) => L(d, O, 9) + L(d, '#a5afb3', 6)).join('') + ZYLINDER.map(([x, y, w]) => box(x, y, w, 20, 5, STAHL)).join('')
      + ['kugelv1', 'kugelv2', 'kugelh1', 'kugelh2'].map((k) => loch(ORT[k][0], ORT[k][1])).join('') + [BREMSROHR, ...ZULAUF].map(rohr).join('')
      + (auf ? [[214, 158], [208, 168], [219, 166]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.600" fill="${LHM}" stroke="${O}" stroke-width=".8"/>`).join('') : '');
  }
  const teilkugel = (k) => (c, j) => kugel(...ORT[k], bar(j, k));
  const FARBE = { gruen: LHM, braun: '#7a5a2c', rot: '#b0453a' };
  const behaelter = (c, j) => {
    const w = werte(j), frisch = fertig(j, 'behaelter'), y = w.stand && !frisch ? 52 : 36;
    return box(18, 12, 70, 62, 10, '#d5dccb') + box(23, y, 60, 69 - y, 6, frisch ? LHM : FARBE[w.farbe], 'opacity=".85"') + L(`M26 ${y + 8}H80`, '#fff', 1.500, .4) + disc(52, 26, 13, '#2f7a45') + disc(52, 26, 6, LHM, 1) + box(82, 34, 9, 12, 2, KUNST) + [56, 62, 68, 74, 80].map((x) => box(x - 2.4, 72, 4.800, 6, 1, KUNST)).join('')
      + (w.blasen && !neu(j, 'saug') ? [[34, 54], [44, 61], [58, 52], [68, 59], [76, 50]].map(([x, q]) => `<circle cx="${x}" cy="${q}" r="3" fill="#fff" opacity=".7"/>`).join('') : '');
  };
  /** Zwei Siebe, in den Behälter eingehängt */
  const siebe = (c, j) => { const f = werte(j).sieb && !fertig(j, 'sieb') && !neu(j, 'sieb') ? '#6b5a3a' : '#e4e7dd'; return box(24, 14, 14, 24, 3, f) + box(66, 14, 14, 24, 3, f) + L('M27 20h8M27 26h8M27 32h8M69 20h8M69 26h8M69 32h8', '#7c878b', 1.500); };
  const saug = () => { const d = 'M88 40H100V8H272V26'; return L(d, O, 12) + L(d, GUMMI, 8.500) + L(d, '#59646a', 1.600, .7); };
  const kreuz = (x, y, schief) => `<path d="M${x - 3} ${y}h6M${x} ${y - 3}v6" stroke="${O}" stroke-width="1.500" ${schief ? `transform="rotate(45 ${x} ${y})"` : ''}/>`;
  const regler = (c, j) => box(164, 110, 50, 38, 5, ALU) + disc(176, 122, 5, '#8d979b', 1) + disc(176, 137, 5, '#8d979b', 1) + box(190, 116, 16, 26, 3, '#aab4b8') + (weg(j, 'hydro.druck') ? disc(206, 150, 6, '#c23a2d') + kreuz(206, 150, 1) : '');
  const HINTEN = 'M204 146V166H226V238H150V304';
  const hintenrohr = (c, j) => rohr(HINTEN) + box(144, 246, 12, 7, 2, '#c9a24a') + box(220, 196, 12, 7, 2, '#c9a24a') + (werte(j).leck === 'rohr' && !neu(j, 'rohr') ? disc(188, 238, 7, '#8a4a22', 1) + TROPFEN(188, 246) : '');
  const RUECK = ['M-6 90H56V78', 'M158 222H114V98H62V78', 'M140 318H108V102H68V78', 'M74 118V78', 'M194 278H118V92H80V78'];
  const ruecklauf = (c, j) => RUECK.map(duenn).join('') + duenn('M286 118V84H92') + (werte(j).leck === 'ruecklauf' && !neu(j, 'ruecklauf') ? TROPFEN(101, 104) : '');
  const korrektor = (x, y) => () => box(x, y, 44, 26, 4, ALU) + disc(x + 12, y + 13, 6, '#8d979b', 1) + box(x + 38, y + 8, 14, 10, 2, STAHL);
  const lose = (j) => werte(j).korr === 'lose' && !neu(j, 'gestaenge') && !fertig(j, 'gestaenge');
  /** Hebel und Stange zum Stabilisator. Lose hängt sie neben ihrem Kugelkopf. */
  const stange = (c, j) => { const d = lose(j) ? 'M172 324L190 336' : 'M172 324V344'; return L(d, O, 8) + L(d, '#c9ced0', 5) + disc(172, 324, 5.500, '#59656a') + (lose(j) ? disc(190, 336, 5.500, '#59656a') + disc(172, 344, 4, STAHL, 1) : disc(172, 344, 5.500, '#59656a')); };
  const senk = () => box(194, 260, 42, 28, 4, ALU) + box(188, 266, 8, 14, 2, STAHL) + disc(208, 274, 6, '#8d979b', 1) + disc(224, 274, 4, '#59646a', 1);

  const KUGELTEIL = { need: ['hydro.druck'], min: 12, preis: 34, fit: 'mm', lager: 1, tool: 'oelset' };
  const FEDER = 'Oben Stickstoff, unten Öl, dazwischen eine Haut aus Gummi. Das Gas ist die Feder, und ein kleines Ventil in der Öffnung ist der Stoßdämpfer. Der Druck ab Werk ist außen eingeschlagen.';
  SCENES.hydro = {
    name: 'Hydropneumatik', lift: 1, wenn: ist, bg: bild,
    teile: [
      { id: 'rohr', name: 'Druckleitung nach hinten', d: hintenrohr, need: ['hydro.druck'], bolts: [[204, 158], [150, 298]], nm: 9, min: 70, preis: 58, fit: 'bau', hinweis: 'Ein dünnes Rohr aus Stahl, das unter dem Boden nach hinten läuft. Bis zu 170 bar stehen darin.' },
      { id: 'zurpumpe', name: 'Druckleitung von der Pumpe', d: () => rohr('M262 60V96H188V110'), need: ['hydro.druck'], bolts: [[262, 66], [188, 104]], nm: 9, min: 25, preis: 32, fit: 'bau' },
      { id: 'ruecklauf', name: 'Rücklaufschläuche', d: ruecklauf, need: ['hydro.druck'], min: 40, preis: 26, fit: 'mm', lager: 1, hinweis: 'Dünne Schläuche ohne Druck. Sie bringen das Öl zurück, das an jedem Kolben ein wenig vorbeiläuft.' },
      { id: 'behaelter', name: 'Behälter für LHM', d: behaelter, need: ['hydro.sieb', 'hydro.saug', 'hydro.ruecklauf'], bolts: [[24, 68]], nm: 6, min: 20, preis: 64, fit: 'bau', hinweis: 'LHM ist ein grünes Mineralöl. Es zieht kein Wasser und frisst keinen Lack.', tun: { id: 'lhmneu', label: 'LHM wechseln', min: 45, stoff: 'lhm', muss: 'hylauf', immer: 1, danach: 'Hellgrün und klar, der Stand passt in der höchsten Stellung.' } },
      { id: 'sieb', name: 'Siebe im Behälter', d: siebe, min: 10, preis: 18, fit: 'mm', lager: 1, hinweis: 'Zwei feine Siebe, eines vor der Pumpe und eines im Rücklauf.', tun: { id: 'waschen', label: 'In Reiniger auswaschen und ausblasen', min: 15, lose: 1, stoff: 'reiniger', danach: 'Durch beide Siebe sieht man wieder durch.' } },
      { id: 'saug', name: 'Saugschlauch zur Pumpe', d: saug, bolts: [[90, 40], [272, 24]], nm: 3, min: 15, preis: 22, fit: 'mm', lager: 1, hinweis: 'Der dicke Schlauch vom Behälter zur Pumpe. Er steht nicht unter Druck, die Pumpe saugt daran.' },
      { id: 'regler', name: 'Druckregler', d: regler, need: ['hydro.druck', 'hydro.speicher', 'hydro.zurpumpe', 'hydro.rohr'], bolts: [[169, 115], [169, 143]], nm: 20, min: 45, preis: 148, fit: 'code', hinweis: 'Bei 145 bar schickt er das Öl in den Kreis, bei 170 bar zurück in den Behälter. Beim Umschalten klickt er.' },
      { id: 'speicher', name: 'Hauptspeicher', d: teilkugel('speicher'), ...KUGELTEIL, hinweis: 'Eine Kugel wie an den Rädern, nur ohne Dämpferventil. Sie hält Druck auf Vorrat, damit die Pumpe nicht dauernd arbeiten muss.' },
      { id: 'korrv', name: 'Höhenkorrektor vorn', d: korrektor(158, 200), need: ['hydro.druck'], bolts: [[162, 204], [198, 222]], nm: 12, min: 40, preis: 96, fit: 'code', hinweis: 'Ein Schieber, den der Stabilisator bewegt. Steht das Auto zu tief, lässt er Öl zu den Rädern, steht es zu hoch, lässt er welches ab.', tun: { id: 'hoehe', label: 'Höhe vorn einstellen', min: 25, muss: 'hylauf', immer: 1, danach: 'Vorn steht er so hoch, wie er soll.' } },
      { id: 'gestaenge', name: 'Stange vom Höhenkorrektor hinten', d: stange, min: 8, preis: 12, fit: 'mm', lager: 1, hinweis: 'Sie sagt dem Höhenkorrektor, wie weit die Hinterachse eingefedert ist.', tun: { id: 'einhaengen', label: 'Wieder einhängen', min: 10, wenn: (c, j) => !j || lose(j), danach: 'Der Kugelkopf ist eingeschnappt und lässt sich nicht mehr abziehen.' } },
      { id: 'korrh', name: 'Höhenkorrektor hinten', d: korrektor(140, 302), need: ['hydro.druck', 'hydro.gestaenge'], bolts: [[144, 306], [180, 324]], nm: 12, min: 40, preis: 96, fit: 'code', hinweis: 'Er arbeitet absichtlich träge. Sonst würde er bei jeder Bodenwelle Öl hin und her schicken.', tun: { id: 'gaengig', label: 'Hebel gängig machen', min: 25, immer: 1, stoff: 'rost', danach: 'Der Hebel geht mit einem Finger und kommt von selbst zurück.' } },
      { id: 'senk', name: 'Senksperre', d: senk, need: ['hydro.druck', 'hydro.senkkugel'], bolts: [[200, 264], [200, 284]], nm: 12, min: 35, preis: 118, fit: 'code', hinweis: 'Fällt der Druck, schließt sie die Leitungen zu den Rädern. Darum steht das Auto auch nach Tagen noch oben.' },
      { id: 'senkkugel', name: 'Speicher der Senksperre', d: teilkugel('senkkugel'), ...KUGELTEIL, hinweis: 'Eine kleine Reserve: Sie hält die Senksperre zu, bis die Pumpe wieder läuft. Ihr Gewinde passt an keine andere Stelle.' },
      { id: 'kugelv1', name: 'Federkugel vorn links', d: teilkugel('kugelv1'), ...KUGELTEIL, hinweis: FEDER },
      { id: 'kugelv2', name: 'Federkugel vorn rechts', d: teilkugel('kugelv2'), ...KUGELTEIL, hinweis: FEDER },
      { id: 'kugelh1', name: 'Federkugel hinten links', d: teilkugel('kugelh1'), ...KUGELTEIL, hinweis: FEDER },
      { id: 'kugelh2', name: 'Federkugel hinten rechts', d: teilkugel('kugelh2'), ...KUGELTEIL, hinweis: FEDER },
      { id: 'druck', name: 'Druck im Kreis', d: () => disc(206, 150, 8, STAHL) + kreuz(206, 150), min: 5, preis: 0, worte: ['Druck ablassen', 'Druck aufbauen'], hinweis: 'Eine kleine Schraube am Druckregler. Offen läuft das Öl zurück in den Behälter, und das Auto legt sich langsam auf seine Anschläge.' },
    ],
  };

  // ---------- Was dadurch am übrigen Auto anders ist ----------
  const { anders, ohne, nicht, eigen } = Sonder(ist, 'Hydropneumatik');
  anders('riemen', 'servo', { nenn: 'Hydraulikpumpe', need: ['riemen.riemen', 'hydro.druck', 'hydro.saug', 'hydro.zurpumpe'], min: 60, preis: 265, hinweis: 'Fünf kleine Kolben, vom Riemen angetrieben. Sie versorgt Federung, Bremse und Lenkhilfe zugleich.' });
  anders('fahrwerk', 'federbein', { nenn: 'Federzylinder vorn (Paar)', need: ['rad.rad', 'fahrwerk.koppel', 'hydro.druck', 'hydro.kugelv1', 'hydro.kugelv2'], min: 70, preis: 290, tool: undefined, hinweis: 'Ein glatter Kolben in einem glatten Rohr, dazwischen eine Dichtung. Er trägt das Auto, die Feder dazu sitzt in der Kugel obendrauf.' });
  anders('hachse', 'daempfer', { need: ['hachse.rad', 'hydro.druck', 'hydro.kugelh1', 'hydro.kugelh2'], min: 60, preis: 230, nm: 28, hinweis: 'Er liegt fast waagrecht und drückt vorn auf den kurzen Hebel der Schwinge.' });
  // Bremse: Der Fuß öffnet nur ein Ventil, den Druck liefert die Pumpe. Verstärker, Hauptzylinder und Bremsflüssigkeit gibt es nicht.
  ohne('hydr', 'bkv', 'uleitung', 'behaelter');
  anders('hydr', 'hbz', { nenn: 'Bremsventil', need: ['hydro.druck'], bolts: [[233, 124], [233, 216]], nm: 20, min: 50, preis: 215, fit: 'code', hinweis: 'Dein Fuß öffnet hier nur ein Ventil. Je fester du trittst, desto mehr Druck lässt es vom Speicher zu den Rädern. Darum geht das Pedal nur ein paar Millimeter weit.',
    d: () => rohr('M84 152V96Q84 84 72 84H-6') + duenn('M186 152V122Q186 110 174 110H-6') + box(64, 152, 166, 40, 7, ALU) + [96, 130, 164].map((x) => disc(x, 172, 9, '#8d979b') + disc(x, 172, 3.500, '#59646a', 1)).join('') + box(192, 158, 24, 28, 4, '#aab4b8') + box(227, 112, 10, 116, 2, STAHL) });
  anders('hydr', 'schlauch', { need: ['rad.rad', 'hydro.druck'] });
  anders('rad', 'sattel', { need: ['rad.rad', 'hydro.druck'] });

  const k = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const FEST = [
    ['Räder', 'Vorn ist oben. Das Auto steht hier, als würdest du von oben durch das Blech schauen.', RADER.map(([x, y]) => k(x, y, 40, 84)).join('')],
    ['Motor', 'Er treibt über den Riemen die Hydraulikpumpe an. Steht er, lebt das Auto von dem Druck, der noch im Speicher ist.', k(112, 14, 124, 74)],
    ['Hydraulikpumpe', 'Fünf kleine Kolben, vom Riemen angetrieben. Sie gehört zum Riementrieb.', k(244, 18, 70, 50), { wenn: (c, j) => !weg(j, 'riemen.servo') }],
    ['Federzylinder', 'Ein Kolben, der auf Öl steht. Drückt das Rad hinauf, schiebt er das Öl in die Kugel und das Gas gibt nach. Ausgebaut werden die Zylinder bei den Achsen.', ZYLINDER.map(([x, y, w]) => k(x, y, w, 20)).join('')],
    ['Stabilisator', 'Er verbindet links und rechts. An seiner Drehung merkt der Höhenkorrektor, wie hoch das Auto steht.', STABI.join(''), { strich: 16 }],
    ['Leitung zum Bremsventil', 'Sie geht durch die Spritzwand zum Pedal. Fällt der Druck, bekommt die Bremse vorn als Letzte keinen mehr.', BREMSROHR, { strich: 14 }],
    ['Leitungen zu den Zylindern', 'Von den Höhenkorrektoren gehen sie zu den Rädern. Die hintere Bremse bekommt ihren Druck aus der hinteren Federung: Je schwerer der Kofferraum, desto stärker bremst sie.', ZULAUF.join(''), { strich: 13 }],
    ['Offener Anschluss', 'Hier wird eine Kugel eingeschraubt, von Hand und mit einem neuen Dichtring. Das Öl drückt sie später von selbst fest.', ['kugelv1', 'kugelv2', 'kugelh1', 'kugelh2'].map((q) => o(ORT[q][0], ORT[q][1], 15)).join('')],
  ];
  return { ist, werte, offen, mische, bar, nicht, eigen, SOLL, KUGELN, GESUND, ORT, RUECK, FEST, kugel, loch, rohr, duenn, schrift, LHM, FARBE };
})();
