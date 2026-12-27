/* Drei Klassiker: was an BMW E30, Ford Ka und Puch G anders ist als überall sonst. Hier stehen Teile, Bilder und Zustand. Prüfungen und Fehler stehen in klassikerfaelle.js, die Spiele in klassikerspiele.js.
     BMW E30   Baugruppen „Kombiinstrument“ (kombi) und dasselbe von hinten auf der Werkbank (kplatte), runde Diagnosedose im Motorraum, Stecker vom Tachogeber am Differential, Ausrückgabel, Luftmengenmesser mit Schleifbahn
     Ford Ka   Drosselklappenpoti, Ölwanne, die mit dem Block eine Ebene bilden muss
     beide     Leerlaufsteller (sonst hat ihn nur der Civic)
     Puch G    Baugruppe „Differentialsperren“ (sperre), Querrohr hinten unter dem Tank
   Dazu der Stecker am Gebläsewiderstand für alle Autos, deren Gebläse mit Drähten gebremst wird.
   Dieses Modul lädt nach allen Baugruppen und vor entepruef.js. */
window.Klassiker = (() => {
  const { box, disc, ring, P, L } = Zeichne, O = '#23282b', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', GUSS = 'url(#mGuss)', KUNST = '#1d2224', NACHT = '#14181a', HELL = '#dfe8e2', MESSING = '#c9a04e', KUPFER = '#c98a4b', ROST = '#9c5a34', TIEFROST = '#5d2f1a', GRUEN = '#3fb25f', GELB = '#f2b632', ROT = '#d8402f', SAFT = '#d9b23c';
  const eines = (...l) => (c) => l.includes(c.id), E30 = eines('e30'), KA = eines('ka'), PUCH = eines('puchg'), STELLER = eines('e30', 'ka');
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const pol = (x, y, r, grad) => [z(x + r * Math.sin(grad / 57.2958)), z(y - r * Math.cos(grad / 57.2958))];
  const T = (x, y, t, g = 12, f = HELL, an = 'middle') => `<text x="${z(x)}" y="${z(y)}" text-anchor="${an}" font-size="${g}" font-weight="700" fill="${f}">${t}</text>`;
  const weg = (j, k) => !!(j && j.raus && j.raus.includes(k)), getan = (j, k) => !!(j && (j.done || []).includes(k)), neu = (j, k) => !!(j && j.neu && j.neu[k]);
  const teil = (key) => { const [s, id] = key.split('.'); return SCENES[s].teile.find((t) => t.id === id); };
  const leidet = (j, f) => { const v = j && Spiel.leidet(j, f); return !!v && !Spiel.geloest(v); };
  const bmw = Sonder(E30, 'BMW E30'), ka = Sonder(KA, 'Ford Ka'), steller = Sonder(STELLER, 'Leerlaufsteller');

  /* Messwerte. Was am Fehler nicht im Feld kl steht, ist gesund.
       bild     was die Anzeigen treiben: gut, akku (Drehzahl zittert, Verbrauch am Anschlag, Service rot), service (nur die Serviceleuchten), nadeln (Tank und Temperatur falsch), drehzahl (zu hoch), tacho (steht), belag (Lampe flackert)
       upm      Drehzahl im Leerlauf: [am Stroboskop, am Instrument]
       akku     Spannung der zwei Akkus nach einer Viertelstunde im Gefrierfach
       masse    Temperaturnadel mit der Geberleitung auf Masse: 'voll' oder 'halb'
       mutter   Messingmuttern hinten: 'fest' oder 'lose'
       signal   Tachosignal: [am Geber, oben am Instrument]
       klopf    Klopfen ans Armaturenbrett: 'ruhig' oder 'flackert'
       summt    Leerlaufsteller mit Zündung: 'summt', 'steht' (summt, der Schieber klebt) oder 'still'
       deckel   Öldeckel im Leerlauf auf: 'stirbt' (gesund) oder 'gleich' (er bekommt schon woanders Luft)
       bahn     bei wie viel Prozent Öffnung die Spannung vom Geber einbricht, 0 = nirgends
       hub      der Zylinder, dessen Einlassventil nicht aufgeht, 0 = keiner
       mulde    um wie viele Millimeter die Fühlerlehre am Kipphebel von Zylinder wo lügt
       gabel    Ausrückgabel: 'gerade' oder 'kippt'
       buendig  Stufe zwischen Block und Ölwanne in Millimetern, 0 = eine Ebene
       zug      Hebel der hinteren Sperre: 'gut', 'stein' (rührt sich nicht), 'weich' oder 'leer'
       rad      Hinterrad mit der Sperre [eingelegt, wieder herausen]: 1 steht, 0 dreht allein
       schalt   Ohm am gedrückten Schalter der roten Lampe, 0 = keine Verbindung
       halte    wie viele Minuten die Sperre eingelegt bleibt, 60 = so lang man will
       press    Sperrzylinder mit Druckluft: 1 schiebt und geht zurück, 0 rührt sich nicht, 'draussen' geht nicht zurück */
  const GESUND = { bild: 'gut', upm: [750, 750], akku: [1.24, 1.23], masse: 'voll', mutter: 'fest', signal: [1, 1], klopf: 'ruhig', summt: 'summt', deckel: 'stirbt', bahn: 0, hub: 0, mulde: 0, wo: 0, gabel: 'gerade', buendig: 0, zug: 'gut', rad: [1, 0], schalt: .2, halte: 60, press: 1 };
  const werte = (j) => Object.assign({}, GESUND, ...Spiel.offene(j).map((v) => { const k = FEHLER[v.fehler].kl; return typeof k === 'function' ? k(CARS[j.car], v) : k; }).filter(Boolean));

  // ---------- BMW E30: Kombiinstrument ----------
  /** Das Instrument von vorn, 300 breit und 150 hoch. d: tank, temp und l (Verbrauch) von 0 bis 1, kmh, upm, si (Zahl der grünen Punkte), oel und insp (gelb, rot), belag (0 bis 1) */
  function anzeigen(d = {}) {
    const v = { tank: 0, temp: 0, l: 0, kmh: 0, upm: 0, si: 0, oel: 0, insp: 0, belag: 0, ...d }, nadel = (x, y, r, g, b = 2.6) => L(`M${pol(x, y, r * .22, g + 180).join(' ')}L${pol(x, y, r, g).join(' ')}`, '#ff7a3c', b);
    const skala = (x, y, r, a, e, n, gross = 1) => wieder(n + 1, (i) => { const g = a + (e - a) * i / n; return L(`M${pol(x, y, r, g).join(' ')}L${pol(x, y, r - (i % gross ? 3.5 : 6.5), g).join(' ')}`, '#e8ece9', i % gross ? 1 : 1.8); });
    const klein = (x, w, links, rechts) => disc(x, 74, 29, '#1f2528', 1.6) + skala(x, 74, 26, -60, 60, 4) + T(x - 17, 92, links[0], 10, links[1]) + T(x + 17, 92, rechts[0], 10, rechts[1]) + nadel(x, 78, 24, -60 + 120 * Math.max(0, Math.min(1, w))) + disc(x, 78, 4, '#59646a', 1);
    const lampe = (x, an, f, t) => `<circle cx="${x}" cy="132" r="5.5" fill="${an ? f : '#2b3236'}" stroke="${O}" stroke-width="1"${an ? '' : ' opacity=".9"'}/>${an ? `<circle cx="${x}" cy="132" r="9" fill="${f}" opacity=".25"/>` : ''}${t ? T(x, 147, t, 8, an ? f : '#7d898e') : ''}`;
    return box(0, 0, 300, 154, 14, NACHT, 2.4) + klein(34, v.tank, ['0', '#ff9a7a'], ['1', '#e8ece9']) + klein(266, v.temp, ['C', '#7fc4e8'], ['H', '#ff9a7a'])
      + disc(106, 64, 42, '#1f2528', 1.6) + skala(106, 64, 39, -130, 130, 12, 2) + wieder(7, (i) => { const [x, y] = pol(106, 64, 26, -130 + i * 43.33); return T(x, y + 3, String(i * 40), 8.5); }) + T(106, 88, 'km/h', 8.5, '#aeb9bd') + nadel(106, 64, 35, -130 + 260 * Math.min(240, v.kmh) / 240) + disc(106, 64, 5, '#59646a', 1)
      + disc(194, 64, 42, '#1f2528', 1.6) + skala(194, 64, 39, -130, 130, 14, 2) + `<path d="M${pol(194, 64, 37, 100).join(' ')}A37 37 0 0 1 ${pol(194, 64, 37, 130).join(' ')}" fill="none" stroke="${ROT}" stroke-width="4"/>` + wieder(8, (i) => { const [x, y] = pol(194, 64, 27, -130 + i * 37.14); return T(x, y + 3, String(i), 8.5); }) + T(194, 54, 'x1000', 7.5, '#aeb9bd')
      + `<path d="M${pol(194, 74, 25, -48).join(' ')}A25 25 0 0 0 ${pol(194, 74, 25, 48).join(' ')}" fill="none" stroke="none"/>` + L(`M176 97Q194 107 212 97`, '#8d979b', 1.4) + T(170, 100, '0', 7.5) + T(219, 100, '20', 7.5) + L(`M${z(177 + 34 * Math.max(0, Math.min(1, v.l)))} 94v9`, '#ff7a3c', 2.4) + nadel(194, 64, 35, -130 + 260 * Math.min(7000, v.upm) / 7000) + disc(194, 64, 5, '#59646a', 1)
      + wieder(5, (i) => lampe(92 + i * 13, i < v.si, GRUEN, '')) + lampe(166, v.oel, GELB, 'OIL') + lampe(200, v.insp, ROT, 'INSPECTION') + `<g opacity="${.35 + .65 * v.belag}"><circle cx="44" cy="132" r="7" fill="none" stroke="${v.belag > .3 ? GELB : '#59646a'}" stroke-width="2.4"/><path d="M34 126a12 12 0 0 0 0 12M54 126a12 12 0 0 1 0 12" fill="none" stroke="${v.belag > .3 ? GELB : '#59646a'}" stroke-width="2"/></g>`;
  }
  const cockpitgrund = () => box(-6, -6, 372, 412, 0, '#474d4c', 0) + P('M-6 -6H366V66Q180 26 -6 66Z', '#8fa3a8') + P('M-6 62Q180 22 366 62V404H-6Z', '#2f3639') + P('M12 270Q8 100 34 74Q60 54 180 52T326 74Q352 100 348 270Z', '#23292c') + box(18, 262, 324, 26, 8, '#1a1f21') + box(20, 304, 92, 60, 8, '#39434a') + wieder(4, (i) => L(`M30 ${318 + i * 10}H102`, '#23292c', 3)) + box(250, 304, 92, 60, 8, '#39434a') + box(262, 316, 68, 16, 4, '#23292c') + disc(278, 350, 6, '#59646a') + disc(314, 350, 6, '#59646a')
    + `<g><path d="M66 404A126 126 0 0 1 294 404" fill="none" stroke="${O}" stroke-width="24"/><path d="M66 404A126 126 0 0 1 294 404" fill="none" stroke="#1a1f21" stroke-width="19"/><path d="M74 392A120 120 0 0 1 286 392" fill="none" stroke="#fff" stroke-width="2" opacity=".18"/></g>` + box(150, 284, 60, 92, 10, '#1f2528');
  const loch = () => box(34, 96, 292, 148, 12, '#0f1315', 2) + L('M70 120Q96 170 84 236M182 112Q196 176 178 240M284 118Q262 172 280 238', '#3d5f7d', 6) + box(60, 156, 34, 18, 3, '#3f7fb5', 1.4) + box(164, 164, 34, 18, 3, '#e3e7dc', 1.4) + box(256, 158, 34, 18, 3, '#e0b93c', 1.4);
  SCENES.kombi = {
    name: 'Kombiinstrument', wenn: E30, bg: () => cockpitgrund() + loch(),
    teile: [
      { id: 'geraet', name: 'Kombiinstrument', d: () => `<g transform="translate(30 94)">${anzeigen()}</g>`, need: ['kombi.blende'], bolts: [[64, 102], [296, 102]], min: 25, preis: 320, fit: 'code', gruppen: ['kplatte'], hinweis: 'Zwei Schrauben oben, dann kippt es nach vorn heraus. Hinten stecken drei Stecker: ein blauer, ein weißer und ein gelber. Ausgebaut kommt es auf die Werkbank.' },
      { id: 'codier', name: 'Codierstecker', d: () => box(158, 70, 44, 22, 4, '#e3e7dc', 1.8) + box(164, 75, 32, 9, 2, '#c23a2d', 1) + wieder(4, (i) => L(`M${167 + i * 9} 92v5`, '#8d979b', 3)), need: ['kombi.blende'], min: 4, preis: 38, fit: 'mm', lager: 1, hinweis: 'Ein kleiner Stecker sagt dem Instrument, wie viele Zylinder der Motor hat. Danach rechnet es die Zündfunken in Umdrehungen um.' },
      { id: 'blende', name: 'Blende über den Instrumenten', d: () => P('M26 100Q30 66 70 60Q180 50 290 60Q330 66 334 100L322 108H38Z', '#39434a', 2) + L('M44 92Q48 74 74 70Q180 61 286 70Q312 74 316 92', '#fff', 2, .16), bolts: [[92, 98], [268, 98]], min: 6, preis: 46, fit: 'fin', lager: 1, hinweis: 'Zwei Schrauben von unten, dann lässt sie sich herausziehen.' },
    ],
  };

  // ---------- Kombiinstrument von hinten, auf der Werkbank ----------
  /** Leiterfolie: dünnes Kupfer in brauner Folie, aufgesteckt auf die Bolzen der Anzeigen */
  const folie = () => P('M44 138H316V206H284V292H226V228H138V292H76V206H44Z', '#a8733a', 1.6) + `<g fill="none" stroke="#e2b26a" stroke-width="2.2" opacity=".85"><path d="M60 146V196M70 146V200H92V282M106 146V214H150M118 146V204H232M176 146V194M190 146V188H246V282M206 146V218M256 146V200H272V282M300 146V198"/></g>`;
  const schraubbolzen = (x, y, lose) => (lose ? disc(x, y, 9, '#7a5a2a', 1.4) : '') + disc(x, y, 6.5, MESSING, 1.4) + disc(x, y, 2.4, '#6b5324', .8);
  const muttern = [[86, 168], [116, 168], [101, 194], [250, 168], [280, 168], [265, 194]];
  const akkubild = (c, j) => { const alt = leidet(j, 'klakku') && !neu(j, 'kplatte.akku'); return [152, 192].map((x) => box(x, 238, 26, 44, 6, '#e0c23c', 1.8) + box(x + 7, 233, 12, 7, 2, '#c9d0cc', 1.4) + T(x + 13, 264, '+', 13, O) + (alt ? P(`M${x + 2} 276q6 -9 12 -3t11 -2v13q-8 6 -14 3t-9 1z`, '#e9f0ea', 1) + P(`M${x + 6} 281q5 -4 9 0t8 0`, 'none', 1) : '')).join(''); };
  SCENES.kplatte = {
    name: 'Instrument auf der Werkbank', bank: 1, wenn: E30, offen: (j) => weg(j, 'kombi.geraet'), knopf: () => ['grp', 'Zurück ins Auto', 'kombi'],
    bg: () => Getriebe.bank(384) + P('M22 128Q22 104 48 102H312Q338 104 338 128V306Q336 332 308 334H52Q24 332 22 306Z', '#e4e6de', 2.4) + P('M36 132Q36 118 52 116H308Q324 118 324 132V302Q322 318 306 320H54Q38 318 36 302Z', '#cfd3c9', 1.4) + box(58, 88, 54, 26, 4, '#3f7fb5', 1.8) + box(152, 88, 54, 26, 4, '#f4f5f0', 1.8) + box(248, 88, 54, 26, 4, '#e0b93c', 1.8) + [58, 152, 248].map((x) => wieder(8, (i) => L(`M${x + 6 + i * 6} 95v11`, '#59646a', 2.2))).join('') + folie() + [[52, 246], [52, 278], [308, 246], [308, 278]].map(([x, y]) => disc(x, y, 8, '#3f7fb5', 1.4) + L(`M${x - 4} ${y}h8`, HELL, 2)).join(''),
    teile: [
      { id: 'si', name: 'Platine der Serviceanzeige', d: () => box(136, 218, 96, 92, 4, '#3f7a56', 1.8) + box(146, 288, 34, 14, 2, KUNST, 1.2) + box(192, 288, 28, 14, 2, KUNST, 1.2) + L('M146 226H172M196 226H222M184 240V284M140 286H226', '#8fd0a4', 1.6) + disc(142, 224, 2.6, '#c6ced1', .8) + disc(226, 224, 2.6, '#c6ced1', .8), need: ['kplatte.akku'], bolts: [[142, 304], [226, 304]], min: 15, preis: 168, fit: 'code', hinweis: 'Sie zählt, wie viel Benzin der Motor seit dem letzten Service verbrannt hat, und schaltet die grünen Punkte aus, einen nach dem anderen. Auch Drehzahl und Verbrauch laufen über sie.' },
      { id: 'akku', name: 'Akkus der Serviceanzeige (zwei Stück)', d: akkubild, need: [], min: 25, preis: 16, fit: 'mm', hinweis: 'Zwei eingelötete Akkus halten den Zählerstand, wenn das Auto ohne Strom steht. Mit den Jahren werden sie müde, und irgendwann laufen sie aus. Die Lauge frisst dann die Leiterbahnen.' },
      { id: 'mutter', name: 'Messingmuttern an Tankuhr und Temperaturanzeige', bleibt: 1, d: (c, j) => { const lose = leidet(j, 'klmutter') && !getan(j, 'c:kplatte.mutter'); return muttern.map(([x, y], i) => schraubbolzen(x, y, lose && i % 2 === 0)).join(''); }, hinweis: 'Sie halten die Anzeigen fest und leiten zugleich ihren Strom. Ist eine locker, fehlt der Nadel ein Teil davon.', tun: { id: 'festschrauben', label: 'Messingmuttern reinigen und festziehen', min: 8, immer: 1, danach: 'Alle sechs Muttern sind blank und handfest. Mehr verträgt das Messing nicht.' } },
      { id: 'widerstand', name: 'Widerstand der Belaglampe', bleibt: 1, d: (c, j) => { const riss = leidet(j, 'klloet') && !getan(j, 'c:kplatte.widerstand'); return L('M52 220H66M96 220H110', '#c6ced1', 2.6) + box(64, 213, 34, 14, 5, '#d9c39a', 1.6) + L('M71 214v12', '#c23a2d', 3) + L('M78 214v12', '#c23a2d', 3) + L('M85 214v12', '#7a4a24', 3) + [52, 110].map((x) => disc(x, 220, 5, '#c6ced1', 1.2) + (riss ? ring(x, 220, 5, 1.6, '#2b1c10') : '')).join(''); }, hinweis: '220 Ohm. Er macht den Strom für die Lampe klein, die abgefahrene Bremsbeläge meldet. Zwei Lötstellen halten ihn, und jedes Schlagloch rüttelt daran.', tun: { id: 'loeten', label: 'Lötstellen nachlöten', min: 15, immer: 1, danach: 'Beide Lötstellen glänzen wieder wie kleine Kegel.' } },
    ],
  };

  /** Runde Diagnosedose mit Deckel, vorn im Motorraum */
  const dosenbild = () => disc(42, 44, 31, KUNST, 2.2) + disc(42, 44, 26, '#39434a', 1.4) + ring(42, 44, 28.5, 1.4, '#59646a') + [...Array(12)].map((_, i) => { const [x, y] = pol(42, 44, 19, i * 30 + 15); return disc(x, y, 2.7, MESSING, .8); }).join('') + [...Array(7)].map((_, i) => { const [x, y] = pol(42, 44, 10.5, i * 51.4); return disc(x, y, 2.7, MESSING, .8); }).join('') + disc(42, 44, 2.7, MESSING, .8) + box(36, 11, 12, 6, 2, '#59646a', 1) + L('M70 58Q88 66 92 84', O, 5);
  SCENES.strom.teile.push({ id: 'dose', name: 'Runde Diagnosedose', wenn: E30, bleibt: 1, d: dosenbild, hinweis: 'Zwanzig Stifte unter einem Schraubdeckel. Der Händler steckte hier sein Prüfgerät an. Wer weiß, welche Stifte er verbinden muss, stellt damit auch ohne Gerät die Serviceanzeige zurück.',
    tun: { id: 'sirueck', label: 'Serviceanzeige zurückstellen', min: 5, immer: 1, danach: (c) => 'Im Tacho stehen fünf grüne Punkte nebeneinander. Gelb und Rot sind aus.' } });

  /** Der Öldeckel sitzt auf dem Ventildeckel. Ist er ab, schaut man in ein schwarzes Loch. */
  SCENES.motor.teile.push({ id: 'oelkappe', name: 'Öldeckel mit Dichtring', wenn: E30, d: () => disc(80, 159, 11, '#5a3b2c', 1.6) + disc(80, 159, 8.6, KUNST, 1.2) + L('M74 159h12', '#8b969b', 2.6), need: [], min: 1, preis: 9, fit: 'fin', lager: 1, norm: 1, hinweis: 'Eine halbe Drehung, und er ist ab. Unter ihm liegt ein Gummiring. Der Raum darunter hängt am Saugrohr, darum muss er dicht sein.' });

  /** Stecker vom Tachogeber hinten am Differential, in der Lupe */
  function geberlupe(c, j) {
    const gruen = leidet(j, 'kltacho') && !getan(j, 'c:strang.tacho'), [x, y] = [298, 128];
    return L(`M${x - 26} ${y + 34}L194 352`, O, 1.6) + disc(x, y, 42, '#c9d0cb', 2.4) + P(`M${x - 40} ${y + 12}Q${x} ${y - 4} ${x + 40} ${y + 12}L${x + 33} ${y + 26}Q${x} ${y + 50} ${x - 33} ${y + 26}Z`, ALU, 1.6) + disc(x, y + 14, 11, '#59646a', 1.6) + box(x - 9, y - 20, 18, 30, 4, KUNST, 1.8) + L(`M${x} ${y - 20}Q${x + 2} ${y - 34} ${x + 22} ${y - 34}`, KUNST, 5) + (gruen ? disc(x - 6, y + 4, 4, '#5fae8b', .8) + disc(x + 5, y + 7, 3.4, '#5fae8b', .8) + disc(x + 1, y + 1, 2.6, '#8fd0b4', .6) : '');
  }
  SCENES.strang.teile.push({ id: 'tacho', name: 'Stecker vom Tachogeber', wenn: E30, bleibt: 1, d: geberlupe, hinweis: 'Dieses Auto hat keine Tachowelle. Ein Geber hinten im Deckel vom Differential zählt mit und schickt Impulse nach vorn. Sein Stecker hängt mitten im Spritzwasser.',
    tun: { id: 'steckerkur', label: 'Neuen Stecker und dreißig Zentimeter Kabel einsetzen', min: 30, kosten: 14, stoff: 'verbinder', immer: 1, danach: 'Das schwarz gewordene Stück Kabel ist weg. Der neue Stecker ist mit Fett gefüllt, damit kein Wasser mehr hineinkommt.' } });

  // Die Ausrückgabel sitzt hinter dem Ausrücklager. Eine dünne Klammer hält sie auf ihrem Kugelbolzen.
  bmw.werk('kupplung', 'ausruecker', { id: 'klammer', label: 'Neue Halteklammer an die Ausrückgabel', min: 15, kosten: 6, lose: 1, danach: 'Die Gabel sitzt wieder auf ihrer Kugel, und die neue Klammer hält sie dort. Ein wenig Fett auf Kugel und Gabelspitzen.' });
  bmw.werk('motor', 'lmm', { id: 'schleifer', label: 'Schleifer um einen Millimeter versetzen', min: 25, lose: 1, stoff: 'kleber', danach: 'Der Schleifer läuft jetzt neben der alten Rille, auf frischer Kohle. Der Deckel ist wieder dicht aufgeklebt.' });

  // ---------- Leerlaufsteller: am BMW neben dem Gummibalg, am Ka daneben auf dem Saugrohr ----------
  const [civicsteller] = [teil('motor.llventil')];
  const stellerbild = (c) => (E30(c)
    ? L('M284 128H266', O, 13) + L('M284 128H266', '#2b3134', 9) + box(252, 104, 20, 50, 7, STAHL, 1.8) + L('M257 110V148', '#fff', 2.4, .5) + box(255, 90, 14, 15, 3, KUNST, 1.6) + L('M262 154V190Q262 204 272 208', O, 11) + L('M262 154V190Q262 204 272 208', '#2b3134', 7)
    : L('M312 232H326', O, 13) + L('M312 232H326', '#2b3134', 9) + box(322, 212, 34, 40, 7, STAHL, 1.8) + L('M328 218V246', '#fff', 2.4, .5) + box(330, 196, 18, 17, 3, KUNST, 1.6) + L('M338 252V276Q338 288 322 290', O, 11) + L('M338 252V276Q338 288 322 290', '#2b3134', 7));
  steller.anders('motor', 'llventil', { wenn: true, nenn: 'Leerlaufsteller', d: stellerbild, need: ['motor.schlauch'], bolts: (c) => (E30(c) ? [[262, 98]] : [[339, 204]]), nm: 6, min: 15, preis: (c) => (E30(c) ? 148 : 74), hinweis: (c) => (E30(c) ? 'Im silbernen Zylinder dreht sich ein kleiner Schieber und lässt an der geschlossenen Drosselklappe vorbei gerade so viel Luft durch, wie der Motor im Stand braucht. Solange die Zündung an ist, summt er.' : 'Ein Magnet öffnet und schließt hier einen Kegel, viele Male in der Sekunde. So bekommt der Motor im Stand seine Luft, denn die Drosselklappe ist dann zu.') });
  steller.arbeit('motor', 'llventil', { danach: 'Aus dem Handgelenk geschwenkt, klappert es innen wieder frei hin und her.' });
  if (!civicsteller) throw new Error('Leerlaufventil vom Civic fehlt');

  // ---------- Ford Ka ----------
  SCENES.motor.teile.push({ id: 'poti', name: 'Drosselklappenpoti', wenn: KA, d: () => box(316, 172, 24, 34, 4, KUNST, 1.8) + box(338, 180, 12, 16, 3, '#59646a', 1.4) + disc(328, 189, 5, '#59646a', 1.2) + L('M348 188Q358 188 358 172', O, 4), need: [], bolts: [[323, 176], [333, 202]], nm: 2, min: 8, preis: 34, fit: 'code', lager: 1, hinweis: 'Es sitzt auf der Achse der Drosselklappe und meldet dem Steuergerät, wie weit sie offen ist. Innen läuft ein Schleifer auf einer Bahn aus Kohle.' });
  ka.werk('oel', 'wanne', { id: 'buendig', label: 'Lösen und bündig zum Block ausrichten', min: 35, tool: 'lineal', stoff: 'dicht', immer: 1, danach: 'Das Haarlineal liegt über Block und Wanne satt auf. Erst jetzt sind die Schrauben fest, von der Mitte nach außen.' });

  // ---------- Stecker am Gebläsewiderstand ----------
  const REGLER = (c) => FEHLER.vorwid.nur(c);
  Sonder(REGLER, 'Gebläsewiderstand').werk('luft', 'widerstand', { id: 'steckerkur', label: 'Neuen Stecker mit Kabeln ansetzen', min: 25, kosten: 12, stoff: 'verbinder', immer: 1, danach: 'Der geschmolzene Stecker ist weg. Der neue sitzt stramm, und jeder Kontakt federt.' });

  // ---------- Puch G: Querrohr hinten ----------
  const querbild = (c, j) => { const faul = leidet(j, 'klquer') && !getan(j, 'c:tank.quer'); return box(-6, 322, 296, 26, 4, '#59646a', 2) + L('M-4 328H286', '#fff', 2, .22) + [70, 180].map((x) => box(x - 9, 304, 18, 24, 3, '#4d585d', 1.6)).join('') + (faul ? P('M96 322q14 -4 30 2t34 -2q12 6 8 14t-22 10q-20 4 -36 -2t-14 -22z', ROST, 1) + P('M112 330q10 -5 18 1t18 0q4 6 -5 9t-19 1t-12 -11z', TIEFROST, .8) + disc(134, 336, 5, '#120d0a', .8) : getan(j, 'c:tank.quer') ? box(92, 321, 80, 28, 3, '#7d898e', 1.6) + L('M92 321V349M172 321V349', '#c6ced1', 3) : ''); };
  SCENES.tank.teile.push({ id: 'quer', name: 'Querrohr hinten', wenn: PUCH, bleibt: 1, d: querbild, need: ['tank.tank'], hinweis: 'Es verbindet die zwei Längsträger. An ihm hängen der Tank und die Anhängekupplung. Zwischen Tank und Rohr trocknet nasser Schmutz nie ganz ab.',
    tun: { id: 'einschweissen', label: 'Morsches herausschneiden und Stück einschweißen', min: 180, tool: 'schweiss', kosten: 60, danach: 'Das neue Stück sitzt bündig im alten Rohr und ist rundherum durchgeschweißt. Außen Grundierung und Lack, innen Wachs.' } });

  // ---------- Puch G: Differentialsperren ----------
  const HX = 8, dreck = (j, f, was) => leidet(j, f) && !was;
  const leitung = (d, f) => L(d, O, 6.5) + L(d, f, 3.8), knauf = (x) => L(`M${x} 100V54`, O, 9) + L(`M${x} 100V54`, '#aeb9bd', 6) + disc(x, 44, 15, KUNST, 2.2) + `<path d="M${x - 8} 38a10 10 0 0 1 12 -3" fill="none" stroke="#fff" stroke-width="2.2" opacity=".35"/>`;
  function sperrgrund(c, j) {
    const leer = leidet(j, 'klsperrleck') && !(neu(j, 'sperre.leitungh') && getan(j, 'c:sperre.entl')), an = 0;
    return box(-6, -6, 372, 412, 0, '#5b6663', 0) + P('M-6 -6H366V122Q180 140 -6 122Z', '#39434a') + P('M-6 118Q180 136 366 118V128Q180 146 -6 128Z', '#2b3134', 1.4)
      // zwei rote Lampen im Armaturenbrett
      + box(254, 14, 94, 52, 8, '#23292c', 1.8) + [278, 324].map((x, i) => disc(x, 34, 9, an ? ROT : '#5a2a26', 1.4) + T(x, 58, i ? 'hinten' : 'vorn', 10, '#aeb9bd')).join('')
      // Vorratsbehälter
      + box(20, 42, 44, 58, 7, '#e8ece4', 1.8) + (leer ? box(24, 90, 36, 7, 3, SAFT, 0) : box(24, 62, 36, 35, 4, SAFT, 0)) + box(30, 32, 24, 12, 3, KUNST, 1.6) + L('M22 60h10M22 88h10', '#59646a', 1.6) + leitung('M42 100V118H84', '#c9a24a')
      // Rahmenträger
      + box(-6, 156, 372, 22, 0, '#434d51', 1.8) + L('M-6 161H366', '#fff', 1.6, .14)
      // Hinterachse, aufgeschnitten
      + box(-6, 316, 96, 18, 2, '#7d898e', 1.8) + box(262, 316, 104, 18, 2, '#7d898e', 1.8) + P('M52 302Q74 300 84 278Q104 250 158 248T236 276Q248 300 272 302V348Q248 350 236 372Q212 398 158 398T84 372Q74 350 52 348Z', GUSS, 2.2) + P('M82 304Q96 266 158 262Q220 266 234 304V344Q220 384 158 386Q96 384 82 344Z', '#23292c', 1.6)
      + Zeichne.gear(136, 326, 46, 22, '#8d979b', .32) + disc(136, 326, 24, STAHL, 1.8) + [45, 135, 225, 315].map((g) => { const [x, y] = pol(136, 326, 17, g); return disc(x, y, 4, '#59646a', 1); }).join('') + box(172, 316, 90, 18, 2, STAHL, 1.6) + box(-6, 320, 100, 10, 1, STAHL, 1.4);
  }
  const muffe = (c, j) => { const alt = dreck(j, 'klsperrhaengt', getan(j, 'c:sperre.muffe')), x = alt ? 184 : 196; return box(x, 302, 26, 46, 4, alt ? ROST : '#aeb9bd', 1.8) + box(x + 9, 300, 9, 50, 2, alt ? TIEFROST : '#59646a', 1.2) + wieder(4, (i) => box(x - 6, 306 + i * 11, 7, 6, 1, alt ? ROST : '#aeb9bd', 1)); };
  const zylinderh = (c, j) => { const faul = dreck(j, 'klsperrfest', neu(j, 'sperre.zylh')), x = dreck(j, 'klsperrhaengt', getan(j, 'c:sperre.muffe')) ? -12 : 0; return P(`M${204 + x} 224H${216 + x}V306H${204 + x}Z`, '#c6ced1', 1.6) + box(196, 218, 44, 13, 2, STAHL, 1.6) + box(232, 206, 66, 38, 5, ALU, 2) + (faul ? P('M236 230q14 -6 26 0t30 2v10h-56z', ROST, 0) + L('M244 238q12 -5 22 0', TIEFROST, 2.4) : '') + box(252, 196, 14, 12, 2, '#8d979b', 1.4); };
  const schalterbild = (x, y, gruen) => box(x, y, 20, 16, 3, KUNST, 1.6) + box(x - 8, y + 3, 9, 10, 1, MESSING, 1.2) + L(`M${x + 20} ${y + 8}Q${x + 38} ${y + 6} ${x + 40} ${y - 24}V184`, O, 3.4) + (gruen ? disc(x + 1, y + 5, 3.4, '#5fae8b', .7) + disc(x - 4, y + 11, 2.8, '#8fd0b4', .6) : '');
  SCENES.sperre = {
    name: 'Differentialsperren', wenn: PUCH, bg: sperrgrund, knopf: () => ['grp', 'Zum Antriebsstrang', 'strang'],
    teile: [
      { id: 'muffe', name: 'Schiebemuffe der hinteren Sperre', bleibt: 1, d: muffe, need: ['sperre.zylh'], hinweis: 'Ihre Zähne greifen in das Gehäuse vom Differential. Dann drehen sich beide Hinterräder gleich schnell. Sie geht nur hinein, wenn Zahn und Lücke gerade zueinander schauen.', tun: { id: 'gangbar', label: 'Schiebemuffe gangbar machen', min: 60, stoff: 'rost', danach: 'Sie gleitet wieder mit einem Finger über die Zähne. Rost und Schlamm sind heraußen, frisches Achsöl ist drin.' } },
      { id: 'zylv', name: 'Sperrzylinder vorn', d: () => disc(48, 232, 42, '#c9d0cb', 2.2) + box(26, 220, 40, 24, 4, ALU, 1.8) + box(14, 227, 14, 9, 1, STAHL, 1.4) + box(40, 212, 10, 9, 2, '#8d979b', 1.2) + T(48, 264, 'vorn', 11, O), need: ['sperre.schalterv', 'sperre.leitungv'], bolts: [[31, 225], [61, 225], [31, 239], [61, 239]], nm: 10, min: 25, preis: 246, fit: 'fin', hinweis: 'Er sitzt an der Vorderachse und schiebt dort dieselbe Art von Muffe. Vorn sperrt man nur, wenn hinten allein nicht reicht, denn dann lässt sich das Auto kaum noch lenken.' },
      { id: 'schalterv', name: 'Schalter für die rote Lampe, vorn', d: () => box(68, 224, 16, 14, 3, KUNST, 1.6) + box(62, 227, 7, 8, 1, MESSING, 1.1), need: [], bolts: [[65, 231]], nm: 20, min: 8, preis: 48, fit: 'mm', lager: 1, hinweis: 'Der Kolben drückt auf ihn, sobald die Sperre ganz drin ist.' },
      { id: 'zylh', name: 'Sperrzylinder hinten', d: zylinderh, need: ['sperre.schalterh', 'sperre.leitungh'], bolts: [[238, 212], [292, 212], [238, 238], [292, 238]], nm: 10, min: 30, preis: 246, fit: 'fin', hinweis: 'Vier kleine Schrauben halten ihn an der Achse. Sein Kolben hat nur einen Zentimeter Weg und schiebt über eine Gabel die Muffe. Wer die Sperre nie benutzt, dem rostet er fest.' },
      { id: 'schalterh', name: 'Schalter für die rote Lampe, hinten', d: (c, j) => schalterbild(306, 216, dreck(j, 'klsperrlampe', neu(j, 'sperre.schalterh'))), need: [], bolts: [[302, 224]], nm: 20, min: 8, preis: 48, fit: 'mm', lager: 1, hinweis: 'Der Kolben drückt auf ihn, sobald die Sperre ganz drin ist. Erst dann leuchtet im Armaturenbrett die rote Lampe.' },
      { id: 'leitungv', name: 'Leitung nach vorn', d: () => leitung('M118 138V150H46V212', '#c9a24a'), need: [], min: 25, preis: 26, fit: 'mm', hinweis: 'Ein dünnes Stahlrohr am Rahmen entlang, wie bei der Bremse.' },
      { id: 'leitungh', name: 'Leitung nach hinten', d: (c, j) => leitung('M178 138V167H259V198', dreck(j, 'klsperrleck', neu(j, 'sperre.leitungh')) ? ROST : '#c9a24a') + (dreck(j, 'klsperrleck', neu(j, 'sperre.leitungh')) ? disc(218, 167, 5, TIEFROST, .8) + P('M214 172q4 10 0 16q-6 2 -5 -6z', SAFT, .8) : ''), need: [], min: 25, preis: 28, fit: 'mm', hinweis: 'Ein dünnes Stahlrohr am Rahmen entlang, wie bei der Bremse. Hinter der Halterung bleibt Salz liegen.' },
      { id: 'geber', name: 'Geberblock mit zwei Zylindern', d: () => knauf(118) + knauf(178) + box(84, 100, 128, 40, 6, ALU, 2) + box(94, 108, 48, 24, 4, '#8d979b', 1.4) + box(154, 108, 48, 24, 4, '#8d979b', 1.4) + T(118, 80, 'V', 13, HELL) + T(178, 80, 'H', 13, HELL), need: [], bolts: [[90, 134], [206, 134]], nm: 25, min: 30, preis: 325, fit: 'fin', hinweis: 'Zwei Knöpfe neben dem Schalthebel, unter jedem ein kleiner Hydraulikzylinder. Zieht man am Knopf, drückt er Bremsflüssigkeit zur Achse. Zuerst sperrt man hinten, dann vorn.' },
      { id: 'atmung', name: 'Entlüftungsschlauch der Hinterachse', d: (c, j) => { const ab = dreck(j, 'klsperrhaengt', neu(j, 'sperre.atmung')), d = ab ? 'M150 250V232' : 'M150 250V212Q150 196 134 196H102V182'; return L(d, O, 9) + L(d, '#2b3134', 5.6) + box(144, 244, 12, 9, 2, MESSING, 1.2) + (ab ? P('M143 236q7 -8 14 0v8h-14z', '#6b4a35', .8) : ''); }, need: [], min: 10, preis: 9, fit: 'mm', lager: 1, norm: 1, hinweis: 'Wird die Achse warm, braucht die Luft darin mehr Platz. Der Schlauch lässt sie hoch oben am Rahmen heraus und hinein. Fehlt er, saugt die Achse beim Abkühlen Wasser an.' },
      { id: 'entl', name: 'Entlüftungsschraube am Sperrzylinder', bleibt: 1, wenn: (c, j) => !weg(j, 'sperre.zylh'), d: () => box(278, 192, 10, 15, 2, '#c6ced1', 1.4) + disc(283, 190, 4, '#8d979b', 1.2), need: [], hinweis: 'Luft lässt sich zusammendrücken, Flüssigkeit nicht. Ist eine Blase in der Leitung, geht der ganze Zug am Knopf in die Blase.', tun: { id: 'entlueften', label: 'Sperrenkreis entlüften', min: 20, stoff: 'dot4', immer: 1, muss: 'klknopf', danach: 'Frische Bremsflüssigkeit im Behälter, im Schlauch keine Blasen mehr. Der Knopf hat einen festen Druckpunkt.' } },
    ],
  };
  { const alt = SCENES.strang.knopf; SCENES.strang.knopf = (j) => (PUCH(CARS[j.car]) ? [['grp', 'Verteilergetriebe', 'vtg'], ['grp', 'Sperren', 'sperre']] : alt(j)); }

  const FEST = {
    kombi: [
      ['Lenkrad', 'Das Kombiinstrument kommt oben an ihm vorbei heraus. Das Lenkrad kann dranbleiben, wenn man es ganz nach unten stellt.', 'M52 404A140 140 0 0 1 308 404H282A114 114 0 0 0 78 404Z', { vor: 'geraet' }],
      ['Loch im Armaturenbrett', 'Hier hängen die drei Stecker vom Instrument: der blaue, der weiße und der gelbe. Verwechseln kann man sie nicht, jeder passt nur an eine Stelle.', 'M34 96H326V244H34Z', { vor: 'geraet' }],
      ['Windschutzscheibe', 'Zwischen Scheibe und Instrument liegt die Haube, die die Sonne abhält.', 'M-4 -4H364V58Q180 20 -4 58Z', { vor: 'geraet' }],
    ],
    kplatte: [
      ['Drei Stecker', 'Blau, weiß und gelb. Über sie kommt alles herein: Drehzahl, Tempo, Tankgeber, Temperatur und jede einzelne Warnlampe.', 'M54 84H306V116H54Z', { vor: 'si' }],
      ['Leiterfolie', 'Statt Kabeln liegt hier eine Folie mit Kupferbahnen, dünn wie Papier. Wer mit dem Schraubendreher abrutscht, schneidet eine durch.', 'M44 138H316V206H284V292H236V216H132V292H76V206H44Z', { vor: 'si' }],
      ['Lampenfassungen', 'Eine Vierteldrehung, und die Lampe kommt samt Fassung heraus. Hier sitzen die Beleuchtung und die Warnlampen.', 'M40 236H64V290H40ZM296 236H320V290H296Z', { vor: 'si' }],
      ['Gehäuse', 'Vorn das Glas, hinten dieser weiße Deckel. Die Anzeigen selbst sind an Bolzen durch ihn hindurch festgeschraubt.', 'M22 128Q22 104 48 102H312Q338 104 338 128V306Q336 332 308 334H52Q24 332 22 306Z'],
    ],
    sperre: [
      ['Vorratsbehälter', 'Bremsflüssigkeit DOT 4, dieselbe wie in der Bremse. Sie zieht mit den Jahren Wasser, und das lässt die Zylinder rosten. Fehlt hier etwas, ist irgendwo ein Leck, denn verbraucht wird sie nicht.', 'M18 30H66V104H18Z', { vor: 'muffe' }],
      ['Rote Lampen', 'Je eine für die vordere und die hintere Sperre. Sie leuchten nur, solange die Sperre wirklich eingerastet ist, nicht schon, wenn jemand am Hebel zieht.', 'M254 14H348V66H254Z', { vor: 'muffe' }],
      ['Längsträger', 'Der Rahmen vom Auto. An ihm laufen die Leitungen nach vorn und nach hinten.', 'M-4 156H364V178H-4Z', { vor: 'muffe' }],
      ['Differential', 'Es lässt die Räder in der Kurve verschieden schnell drehen. Im Schlamm hat das einen Haken: Das Rad, das durchdreht, bekommt alles. Darum kann man es bei diesem Auto sperren.', 'M90 326a46 46 0 1 0 92 0a46 46 0 1 0 -92 0Z', { vor: 'muffe' }],
      ['Hinterachse', 'Ein Gussgehäuse voll Öl. Hier ist es aufgeschnitten, damit man Differential und Schiebemuffe sieht.', 'M52 302Q74 300 84 278Q104 250 158 248T236 276Q248 300 272 302V348Q248 350 236 372Q212 398 158 398T84 372Q74 350 52 348Z'],
      ['Fahrerraum', 'Oben die zwei Hebel und die Lampen, darunter der Rahmen, ganz unten die Hinterachse.', 'M-4 -4H364V122Q180 140 -4 122Z'],
    ],
  };
  return { E30, KA, PUCH, STELLER, REGLER, GESUND, werte, eines, leidet, anzeigen, pol, T, FEST };
})();
