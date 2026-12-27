/* Heizung für alle Autos mit Kühlwasser. Sie nimmt dem Kühlwasser Wärme ab und gibt sie an die Luft weiter, und es gibt zwei Arten, sie zu regeln:
   Luftseite   Durch den Heizungskühler fließt immer heißes Wasser, eine Klappe davor mischt kalte Luft dazu. Sie hängt an einem Stellmotor oder an einem Seilzug.
   Wasserseite Es gibt keine solche Klappe. Ein Ventil lässt mehr oder weniger heißes Wasser durch (E46, W124, S211). Der E90 hat beides.
   Die Baugruppe luft steht in kabine.js, hier kommen Schläuche, Ventil, Zusatzpumpe, Klappe, Stellmotor, Seilzug und elektrischer Zuheizer dazu, in der Baugruppe kuehl der Ausgleichsbehälter mit Silikatbeutel.
   Das Feld hz am Fehler füttert Messungen, Bilder und Spiele, siehe werte(). Prüfungen und Fehler stehen in heizfaelle.js, Handspiele in heizspiele.js. */
window.Heizung = (() => {
  const { box, disc, P, L, vf, rays } = Zeichne, O = '#23282b', KUNST = '#30373a', DUNKEL = '#1f2426', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', HEISS = '#d9694f', KUEHL = '#7fa9c8';
  const nenne = (r) => (c) => r.test(c.id), weg = (j, k) => !!j && !!j.raus && j.raus.includes(k);
  const hat = (c) => c.sprit !== 'E' && !schlicht(c);
  /** Nur ein Ventil und keine Temperaturklappe. W124 und S211 aus dem Gedächtnis. */
  const wasser = nenne(/^(e46|e30|w124|s211)$/), ventil = (c) => wasser(c) || /^(e90|ka)$/.test(c.id), umwaelz = nenne(/^(w124|s211)$/);
  const klappe = (c) => hat(c) && !wasser(c);
  /** Drehregler mit Seilzug statt Stellmotor. Aus dem Gedächtnis. */
  const seil = nenne(/^(golf2|golf4|ka|yaris|puchg|panda|clio|sprinter|twingo|p206|berlingo|astra|t4|jimny|niva|mx5|corsa|fabia|fiat500|duster|wrangler|smart|civic|v240)$/), motor = (c) => klappe(c) && !seil(c);
  /** Elektrischer Zuheizer hinter dem Heizungskühler: sparsame Diesel haben im Winter kaum Wärme übrig. Aus dem Gedächtnis, welche. */
  const zuheizer = nenne(/^(e90|zafira|octavia|superb|passat|duster|s211)$/);
  /** Ausgleichsbehälter mit einem Säckchen Silikat, VW-Gruppe rund um 2013 bis 2019 */
  const silikat = nenne(/^(golf7|octavia|superb)$/);
  /** Temperaturklappe aus Blech mit Löchern, über denen Schaumstoff klebt */
  const schaum = nenne(/^(golf4|t4)$/);

  /* Messwerte in °C. Was am Fehler nicht im Feld hz steht, ist gesund.
        vor rueck   Schlauch zum Heizungskühler und zurück, Motor warm, Heizung auf voll
        l r         Luft an den Düsen links und rechts, im Leerlauf      gas     dasselbe mit 3000 Umdrehungen      kalt   Regler ganz auf kalt
        motor       Kühlwasser am Thermostat nach zehn Kilometern
        lauf        Temperaturklappe: '' | klickt (Zahnrad kahl) | kurz (bleibt auf halbem Weg stehen) | lose (Seil ausgehängt)
        klick       Ventil: '' | zu | offen | tausch (Stecker mit der Pumpe vertauscht)
        zusatz      Ampere der Zusatzpumpe, -1 = läuft zur falschen Zeit
        gluck       '' | luft (gluckert beim Gasgeben) | gas (gluckert dauernd)
        pegel       gut | tief | rost | koerner | blasen
        strom       Ampere vom Zuheizer, höchste Stufe                   korn    '' | schaum = Brösel aus den Düsen */
  const GESUND = { vor: 83, rueck: 69, l: 58, r: 57, gas: 58, kalt: 14, motor: 89, lauf: '', klick: '', zusatz: 1, gluck: '', pegel: 'gut', strom: 75, korn: '' };
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].hz && !Spiel.geloest(v)).map((v) => FEHLER[v.fehler].hz) : []);
  /** nach im Feld hz: Werte, die gelten, sobald das genannte Teil neu ist */
  const danach = (j, n) => Object.entries(n.nach || {}).filter(([k]) => j.neu && j.neu[k]).map(([, w]) => w);
  const werte = (j) => offen(j).reduce((w, n) => Object.assign(w, n, ...danach(j, n)), { ...GESUND });
  /** Farbe vom Kühlwasser in diesem Auto, passend zur richtigen Sorte */
  const saft = (c) => (richtig(c, 'kuehl') === 'g48' ? ['blau', '#5b9bd0'] : ['rosa', '#d06fa0']);

  // ---------- Bild ----------
  const VOR = 'M90 296H74Q60 296 60 282V150Q60 132 42 132H-6', RUECK = 'M90 313H38Q22 313 22 297V186Q22 170 6 170H-6', DREH = [254, 174];
  const gummi = (d) => L(d, O, 15.500) + L(d, '#2a2f32', 12.500) + L(d, '#4a5458', 2);
  /** Kleiner Pfeil auf dem Schlauch: rot kommt heißes Wasser, blau geht es zurück */
  const richtung = (x, y, grad, f) => `<path d="M-5 -5L5 0L-5 5Z" fill="${f}" stroke="${O}" stroke-width=".8" transform="translate(${x} ${y}) rotate(${grad})"/>`;
  function schlaeuche(c, j) {
    const nass = werte(j).pegel === 'tief' && offen(j).some((n) => n.leck);
    return gummi(VOR) + gummi(RUECK) + richtung(20, 132, 0, HEISS) + richtung(60, 270, 90, HEISS) + richtung(22, 262, -90, KUEHL) + box(75, 287, 6, 18, 1.500, '#aab4b8') + box(75, 304, 6, 18, 1.500, '#aab4b8')
      + (nass ? P('M44 321q6 9 0 13t-6 -4t6 -9z', '#7fc48a', 1.200) + L('M34 316l9 -3', '#7fc48a', 3.500) : '');
  }
  const hventil = (c) => (umwaelz(c) ? L('M50 196Q44 184 54 178M69 196Q78 186 70 176', DUNKEL, 3) + box(40, 216, 40, 36, 5, ALU) + box(41, 194, 17, 26, 4, KUNST) + box(62, 194, 17, 26, 4, KUNST) + L('M45 200h9M66 200h9', '#8d979b', 2)
    : L('M36 208Q32 190 40 184', DUNKEL, 3) + box(46, 206, 29, 44, 5, ALU) + box(29, 208, 20, 32, 4, KUNST) + L('M33 215h12M33 221h12', '#8d979b', 2)) + disc(60, 240, 5, '#59646a', 1.200);
  const umwaelzpumpe = () => L('M78 150Q86 138 80 128', DUNKEL, 3) + box(64, 146, 21, 28, 5, KUNST) + disc(56, 160, 18, KUNST) + disc(56, 160, 11, '#59656a', 1.200) + rays(56, 160, 5, () => '<path d="M0 -2V-9" stroke="#aab4b8" stroke-width="2.400"/>');
  /** Wo die Klappe gerade steht: 0 = auf kalt, 1 = auf heiß. Der Regler steht im Bild auf heiß. */
  const stellung = (j) => ({ klickt: .06, lose: 0, kurz: .5 }[werte(j).lauf] ?? 1);
  function klappenbild(c, j) {
    const loch = schaum(c) && werte(j).korn, frisch = schaum(c) && j && j.done && j.done.includes('c:luft.klappe'), w = stellung(j) * 180;
    return `<g transform="translate(${DREH[0]} ${DREH[1]}) rotate(${w.toFixed(0)})">${box(-5.500, 0, 11, 26, 3, loch ? '#a9b3b7' : frisch ? '#dfe5e7' : '#7f97a1')}${loch ? '<circle cx="0" cy="10" r="2.800" fill="#14181a"/><circle cx="0" cy="19" r="2.800" fill="#14181a"/>' : ''}</g>${disc(...DREH, 5, STAHL, 1.200)}`;
  }
  const mischer = () => L('M254 142V172', O, 4.500) + L('M254 142V172', '#d8b45a', 2.400) + box(224, 119, 54, 25, 4, KUNST) + disc(254, 133, 7, '#59656a', 1.200) + L('M230 126h12M230 131h12', '#59646a', 2) + box(276, 124, 11, 14, 2, DUNKEL);
  /** Vom Drehregler durch das Armaturenbrett zum Hebel an der Klappe */
  function mischzug(c, j) {
    const lose = werte(j).lauf === 'lose', d = lose ? 'M246 129Q252 117 268 120H296Q322 122 326 144' : 'M262 141Q262 124 276 124H298Q322 124 326 144';
    return L('M254 140V172', O, 4.500) + L('M254 140V172', '#d8b45a', 2.400) + L(lose ? 'M254 142H258' : 'M254 142H263', '#aab4b8', 4) + L(d, O, 7.500) + L(d, '#4a5458', 4.500) + box(280, 117, 9, 14, 2, '#c9a24a') + (lose ? L('M246 129q-6 5 -3 12', '#aab4b8', 2.500) : '') + disc(327, 156, 13, KUNST) + disc(327, 156, 8, '#59656a', 1.200) + L('M327 156V146', '#e3e7dc', 2.500);
  }
  const zuheizbild = () => box(291, 178, 12, 122, 3, '#59656a') + Array.from({ length: 9 }, (_, i) => L(`M293.500 ${188 + i * 12}h7`, '#e0782e', 3)).join('') + box(288, 298, 18, 13, 3, DUNKEL) + L('M292 304h10', '#c23a2d', 3);

  const { teile } = SCENES.luft, vorne = (id, t) => teile.splice(teile.findIndex((x) => x.id === id), 0, t);
  vorne('heizer', { id: 'hschlauch', name: 'Heizungsschläuche', wenn: hat, d: schlaeuche, bolts: [[78, 296], [78, 313]], min: 30, preis: 34, fit: 'code', lager: 1, nass: 'kuehl', hinweis: 'Durch den einen kommt heißes Kühlwasser vom Motor, durch den anderen geht es zurück. Dazwischen liegt der Heizungskühler.',
    tun: { id: 'spuelen', label: 'Heizungskühler durchspülen', min: 60, lose: 1, danach: 'Zuerst kam es braun, dann klar. Jetzt läuft das Wasser in beide Richtungen frei durch.' } });
  vorne('verdampfer', { id: 'klappe', name: 'Temperaturklappe', wenn: klappe, d: klappenbild, need: ['luft.heizer'], bleibt: schaum, bolts: (c) => (schaum(c) ? [] : [[254, 174]]), nm: 2, min: 55, preis: 46, fit: 'fin', hinweis: (c) => `Steht sie oben, muss alle Luft durch den Heizungskühler. Steht sie unten, geht die Luft über ihn hinweg und bleibt kalt.${schaum(c) ? ' Sie ist aus Blech und hat Löcher, darüber klebt Schaumstoff.' : ''}`,
    tun: { id: 'bekleben', label: 'Alten Schaum abkratzen, Löcher zukleben', min: 70, wenn: schaum, danach: 'Alle Löcher sind mit Aluklebeband zu. Die Klappe hält die Luft wieder auf.' } });
  teile.push(
    { id: 'zuheizer', name: 'Elektrischer Zuheizer', wenn: zuheizer, d: zuheizbild, need: ['luft.handschuh'], bolts: [[297, 184], [297, 292]], nm: 2, min: 40, preis: 145, fit: 'fin', hinweis: 'Heizdrähte aus einem besonderen Stoff: Je heißer sie werden, desto weniger Strom lassen sie durch. So kann er sich nie selbst verbrennen.' },
    { id: 'mischer', name: 'Stellmotor der Temperaturklappe', wenn: motor, d: mischer, need: ['luft.handschuh'], bolts: [[230, 139], [272, 139]], nm: 2, min: 45, preis: 58, fit: 'fin', hinweis: 'Ein kleiner Motor mit viel Übersetzung aus Kunststoff. Ein Fühler darin meldet, wie weit die Klappe offen ist.',
      eingebaut: (j, neu) => { if (neu) j.done = j.done.filter((x) => x !== 'c:luft.mischer'); }, // ein neuer kennt seine Anschläge noch nicht
      tun: { id: 'endlage', label: 'Endanschläge anlernen', min: 10, tool: 'obd2', muss: 'klappenlauf', immer: 1, danach: 'Er ist einmal ganz zu und einmal ganz auf gefahren. Jetzt kennt das Steuergerät beide Enden.' } },
    { id: 'mischzug', name: 'Seilzug der Temperaturklappe', wenn: seil, d: mischzug, need: ['luft.handschuh'], min: 40, preis: 26, fit: 'fin', hinweis: 'Ein Draht in einer Hülle, vom Drehregler bis zum Hebel an der Klappe. Die Hülle muss fest geklemmt sein, sonst bewegt sich statt der Klappe nur die Hülle.',
      tun: { id: 'einhaengen', label: 'Einhängen und einstellen', min: 20, danach: 'Eingehängt und geklemmt. Die Klappe geht jetzt bis an beide Anschläge.' } },
    { id: 'hventil', name: 'Heizungsventil', nenn: (c) => (umwaelz(c) ? 'Heizungsventil, links und rechts getrennt' : 'Heizungsventil'), wenn: ventil, d: hventil, bolts: [[50, 246], [70, 246]], nm: 6, min: 40, preis: 96, fit: 'fin', nass: 'kuehl', hinweis: 'Eine Feder hält es offen, Strom macht es zu. Fällt der Strom aus, heizt die Heizung also voll. Im Winter ist das besser als umgekehrt.',
      tun: { id: 'stecker', label: 'Beide Stecker richtig anstecken', min: 10, wenn: umwaelz, danach: 'Der Stecker mit den zwei Farben laut Plan sitzt am Ventil, der andere an der Pumpe.' } },
    { id: 'umwaelz', name: 'Zusatzwasserpumpe', wenn: umwaelz, d: umwaelzpumpe, bolts: [[46, 176], [66, 176]], nm: 6, min: 35, preis: 88, fit: 'fin', nass: 'kuehl', hinweis: 'Eine kleine elektrische Pumpe nur für die Heizung. Im Leerlauf dreht die große Pumpe am Motor zu langsam, um das Wasser bis hierher zu drücken.' },
  );
  Object.assign(teile.find((t) => t.id === 'heizer'), { hinweis: 'Heißes Kühlwasser fließt durch, das Gebläse bläst Luft daran vorbei. Mehr ist eine Autoheizung nicht.' });

  // ---------- Kühlung: Ausgleichsbehälter mit Beutel, Entlüften ----------
  const kuehl = SCENES.kuehl.teile, dk = kuehl.findIndex((t) => t.id === 'deckel'), alt = kuehl[dk].d, nurDeckel = () => disc(43, 14, 17, '#2f6fa8') + rays(43, 14, 10, () => '<path d="M0 -16v5" stroke="#173a5a" stroke-width="2.400"/>');
  const beutel = (c, j) => { const riss = werte(j).pegel === 'koerner'; return box(8, 10, 70, 46, 12, '#e6ebe6') + L('M12 40h62', riss ? '#b98a86' : saft(c)[1], 12, .7) + P('M28 28h22l3 18q-14 5 -28 0z', '#f4f1e6', 1.200) + vf(29, 30, 20, 14, 5) + (riss ? L('M30 49h2M37 51h2M44 50h2M52 51h2M60 50h2M22 50h2', '#fbfbf6', 3.500) : ''); };
  kuehl[dk].d = (c, j) => (silikat(c) ? nurDeckel() : alt(c, j));
  kuehl[dk].tun = { id: 'entlueften', label: 'Auffüllen und Luft hinauslassen', min: 25, stoff: 'dest', muss: 'heizung', wenn: hat, danach: 'Voll bis MAX, und es kommen keine Blasen mehr. Die Heizungsschläuche sind beide heiß.' };
  kuehl.splice(dk, 0, { id: 'silikat', name: 'Ausgleichsbehälter mit Silikatbeutel', wenn: silikat, d: beutel, need: ['kuehl.deckel'], bolts: [[14, 34], [72, 34]], nm: 6, min: 25, preis: 42, fit: 'code', nass: 'kuehl', hinweis: 'In ihm hängt ein Säckchen mit Körnern, die nach und nach Rostschutz ins Wasser abgeben. Der Nachfolger kommt ohne Säckchen aus.' });

  return { hat, wasser, ventil, umwaelz, klappe, seil, motor, zuheizer, silikat, schaum, GESUND, offen, werte, saft, stellung, VOR, RUECK, HEISS, KUEHL };
})();
