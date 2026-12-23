/* Zweiter Datenteil: Heizung, Solar, Verteiler, Treppe, Keller, Außenanlage, Küche, die Leute im Betrieb und weitere Störungen.
   Hängt sich an Daten und Faelle an. Alte Baustellen behalten ihren Vertrag, weil Neues nur in neuen Auftragsarten vorkommt. */
(() => {
  const { ri, rnd, wahl, zahl } = Hand;

  Object.assign(Daten.MANGEL, {
    // Fußbodenheizung und Heizung
    heizluecke: { t: 'Kalte Stellen im Boden', w: 'Wo kein Rohr liegt, bleibt der Boden kalt. Eine Schlange oder Schnecke muss die ganze Fläche erreichen, ohne sich zu kreuzen.', k: 1100, bei: 'heiz' },
    leerrohr: { t: 'Heizrohr beim Estrich nicht unter Druck', w: 'Ein Loch von der Schaufel merkt man nur, wenn das Rohr gefüllt ist und das Manometer fällt. Danach liegt es unter 45 mm Estrich.', k: 900, bei: 'nie' },
    nichtgeheizt: { t: 'Belag auf nie aufgeheiztem Heizestrich', w: 'Heizestrich dehnt sich beim ersten Heizen. Das muss vor dem Belag passieren, sonst reißen Fliesen und Dielen schrumpfen. Zementestrich ruht vorher 21 Tage.', k: 2200, bei: 'nie' },
    zufrueh: { t: 'Estrich zu früh aufgeheizt', w: 'Zementestrich braucht 21 Tage, bevor er warm werden darf. Früher geheizt trocknet er oben schneller als unten, er reißt und wölbt sich.', k: 1800, bei: 'blick' },
    abgleich: { t: 'Heizung nicht abgeglichen', w: 'Durchfluss in Liter je Stunde = Heizlast in Watt : (1,16 × Spreizung in Kelvin). Dreht man ein Ventil zu, bekommen alle anderen mehr, deshalb zum Schluss noch einmal reihum nachsehen.', k: 700, bei: 'heiz' },
    wpgross: { t: 'Wärmepumpe viel zu groß', w: 'Der alte Kessel war fast immer zu groß, seine Leistung sagt nichts. Heizlast grob: Liter Öl × 10 kWh × Nutzungsgrad : 2.000 Stunden. Eine zu große Wärmepumpe schaltet ständig ein und aus und wird früh kaputt.', k: 3800, bei: 'heiz' },
    wpklein: { t: 'Wärmepumpe zu klein', w: 'An kalten Tagen springt der Heizstab ein, und der macht aus einer Kilowattstunde Strom nur eine Kilowattstunde Wärme.', k: 3200, bei: 'heiz' },
    wplaerm: { t: 'Wärmepumpe stört nachts den Nachbarn', w: 'Vor dem Schlafzimmerfenster zählt der Schall in der Nacht. In reinen Wohngebieten erlaubt die TA Lärm dort 35 dB(A). Freier Ausblas zur Straße und Abstand helfen am meisten.', k: 2100, bei: 'nie' },
    wpluft: { t: 'Wärmepumpe saugt ihre eigene kalte Luft an', w: 'In einer engen Ecke kommt die ausgeblasene Luft gleich wieder zurück. Die Anlage kühlt sich selbst ab, vereist und braucht mehr Strom.', k: 1700, bei: 'heiz' },
    vorlauf: { t: 'Vorlauf zu heiß eingestellt', w: 'Jedes Grad weniger Vorlauf spart etwa 2,5 % Strom. Mehr als 55 °C soll es auch am kältesten Tag nicht sein.', k: 500, bei: 'heiz' },
    // Verteiler
    sichgross: { t: 'Sicherung zu groß für die Leitung', w: 'Die Sicherung schützt das Kabel in der Wand. Ist sie zu groß, wird die Leitung heiß, bevor etwas auslöst. Übliche Obergrenzen: 1,5 mm² mit 16 A, 2,5 mm² mit 20 A.', k: 1400, bei: 'emess' },
    sichklein: { t: 'Sicherung zu klein für das Gerät', w: 'Strom = Leistung : Spannung, bei drei Phasen durch 3 × 230 V. Liegt der Wert über der Sicherung, fliegt sie bei jedem Gebrauch.', k: 300, bei: 'emess' },
    einfi: { t: 'Alles hängt an einem FI', w: 'Löst er aus, ist das ganze Haus dunkel. Die Kreise gehören auf mindestens zwei FI verteilt.', k: 400, bei: 'blick' },
    klemmlose: { t: 'Lockere Klemme im Verteiler', w: 'Eine lose Klemme hat viel Widerstand und wird unter Last glühend heiß. Verteilerbrände fangen oft so an.', k: 1200, bei: 'emess' },
    klemmueber: { t: 'Klemme überdreht', w: 'Zu fest quetscht die Schraube die Ader an oder das Gewinde reißt aus. Das Drehmoment steht auf dem Gerät.', k: 350, bei: 'emess' },
    // Treppe
    steigung: { t: 'Stufen zu hoch oder zu niedrig', w: 'Im Wohnhaus sind 14 bis 20 cm Steigung erlaubt. Steigung = Geschosshöhe : Zahl der Stufen.', k: 3200, bei: 'mass' },
    auftritt: { t: 'Stufen nicht tief genug', w: 'Unter 23 cm Auftritt findet der Fuß beim Hinuntergehen keinen Halt.', k: 2800, bei: 'mass' },
    schrittmass: { t: 'Treppe geht sich schlecht', w: 'Zwei Steigungen und ein Auftritt sollen zusammen einen Schritt ergeben: 59 bis 65 cm, am besten 63.', k: 1500, bei: 'mass' },
    treppelang: { t: 'Treppe steht vor der Tür', w: 'Lauflänge = (Stufen − 1) × Auftritt. Die oberste Stufe ist schon die Decke.', k: 2600, bei: 'blick' },
    stufenungleich: { t: 'Ungleiche Stufen', w: 'Mehr als 5 mm Unterschied, und man stolpert. Die Beine merken sich die erste Stufe.', k: 900, bei: 'mass' },
    gelaender: { t: 'Lücken im Geländer zu groß', w: 'Ein Kinderkopf darf nicht durchpassen: höchstens 12 cm Abstand zwischen den Stäben. Querstäbe laden zum Klettern ein.', k: 800, bei: 'mass' },
    // Keller
    grundbruch: { t: 'Fundament auf ganzer Länge freigelegt', w: 'Der Boden neben dem Fundament hält den Druck darunter gegen. Bei Altbauten mit flachem Fundament gräbt man deshalb in kurzen Abschnitten.', k: 5200, bei: 'mass' },
    kehle: { t: 'Keine Hohlkehle am Wandfuß', w: 'In der scharfen Innenecke reißt die Beschichtung. Eine gerundete Kehle aus Dichtmörtel, mindestens 4 cm breit, führt sie sanft um die Ecke.', k: 1700, bei: 'nie' },
    einlage: { t: 'Dickbeschichtung in einem Gang aufgetragen', w: 'Sie braucht zwei Arbeitsgänge und trocken mindestens 3 mm, bei drückendem Wasser 4 mm. An Kehlen und Kanten kommt ein Gewebe dazwischen.', k: 1900, bei: 'nie' },
    schutz: { t: 'Abdichtung ohne Schutzbahn', w: 'Beim Verfüllen drücken Steine Löcher in das Bitumen. Eine Noppenbahn oder Dämmplatte davor fängt das ab.', k: 1600, bei: 'nie' },
    fruehfuell: { t: 'Zu früh verfüllt', w: 'Die Dickbeschichtung war noch weich, die Erde schiebt sie ab. Zwei bis drei trockene Tage braucht sie, je nach Wetter mehr.', k: 1500, bei: 'nie' },
    setzung: { t: 'Boden sackt neben dem Haus', w: 'Lose verfüllte Erde setzt sich über Jahre. Alle 30 cm einbauen und verdichten.', k: 900, bei: 'blick' },
    draingefaelle: { t: 'Drainage läuft nicht ab', w: 'Auch ein Drainrohr braucht Gefälle, mindestens 0,5 cm je Meter, und einen Schacht zum Spülen.', k: 1100, bei: 'mass' },
    // Solar
    hakenneben: { t: 'Dachhaken nicht im Sparren', w: 'Nur im Sparren hält die Schraube den Windsog. In der Latte reißt sie beim ersten Sturm aus.', k: 2200, bei: 'nie' },
    verschattet: { t: 'Module im Kaminschatten', w: 'In einem Strang sind alle Module hintereinandergeschaltet. Eines im Schatten bremst mit, bis seine Bypassdioden es überbrücken. Dann fehlt es ganz.', k: 700, bei: 'blick' },
    stringvolt: { t: 'Strang mit zu hoher Spannung', w: 'Kalte Module haben mehr Spannung. Leerlaufspannung × (1 + 0,0028 × 35) gilt bei −10 °C, mal Zahl der Module. Über der Grenze stirbt der Wechselrichter am ersten klaren Wintermorgen.', k: 2600, bei: 'emess' },
    stringkurz: { t: 'Strang zu kurz', w: 'Der Wechselrichter braucht eine Mindestspannung, meist um 150 V. Ein paar einzelne Module erreichen sie an trüben Tagen nicht.', k: 500, bei: 'emess' },
    mc4: { t: 'Solarstecker verschiedener Hersteller gemischt', w: 'Sie passen zusammen, haben aber andere Toleranzen und Metalle. Der Übergang wird warm und kann das Dach anzünden.', k: 1300, bei: 'nie' },
    unangemeldet: { t: 'Anlage nicht angemeldet', w: 'Vor dem Anschluss muss der Netzbetreiber Bescheid wissen. In Deutschland kommt sie außerdem innerhalb eines Monats ins Marktstammdatenregister.', k: 600, bei: 'nie' },
    // Außen
    unterbau: { t: 'Unterbau zu dünn', w: 'Unter eine Terrasse gehören 15 bis 20 cm verdichteter Schotter. Auf Sand und Erde drückt der Frost die Steine hoch.', k: 2100, bei: 'nie' },
    pflastergef: { t: 'Wasser läuft zum Haus', w: 'Pflaster fällt 1 bis 2 cm je Meter vom Haus weg. Sonst steht der Regen an der Wand und im Keller.', k: 1900, bei: 'mass' },
    pflastersteil: { t: 'Terrasse zu schräg', w: 'Ab etwa 3 % merkt man das Gefälle am Tisch. 1 bis 2 % reichen für Regen.', k: 500, bei: 'mass' },
    fugeleer: { t: 'Fugen nicht gefüllt', w: 'Der Sand in den Fugen verkeilt die Steine miteinander. Ohne ihn wandern sie auseinander.', k: 400, bei: 'blick' },
    ungeruettelt: { t: 'Pflaster nicht abgerüttelt', w: 'Erst die Rüttelplatte drückt die Steine fest ins Bett. Sonst entstehen Fahrspuren und Kippelsteine.', k: 700, bei: 'blick' },
    steinkante: { t: 'Abgeplatzte Steinkanten', w: 'Ohne Sand in den Fugen schlagen die Steine beim Rütteln aneinander. Erst einkehren, dann rütteln, dann noch einmal einkehren.', k: 350, bei: 'blick' },
    randstein: { t: 'Kein fester Rand am Pflaster', w: 'Der äußere Stein hat nichts, wogegen er drückt. Randsteine sitzen deshalb in Beton mit einer Rückenstütze.', k: 800, bei: 'blick' },
    // Tapete und Küche
    tapschief: { t: 'Erste Tapetenbahn nicht im Lot', w: 'Alle weiteren Bahnen laufen der ersten nach. An der nächsten Tür sieht es jeder. Mit dem Lot anzeichnen, nie nach der Zimmerecke richten.', k: 350, bei: 'blick' },
    rapport: { t: 'Muster passt nicht zusammen', w: 'Beim geraden Ansatz sitzt dasselbe Motiv auf jeder Bahn gleich hoch. Beim Zuschneiden den Rapport dazurechnen.', k: 300, bei: 'blick' },
    stoss: { t: 'Naht der Tapete offen oder überlappt', w: 'Vliesbahnen werden auf Stoß geklebt, Kante an Kante.', k: 250, bei: 'blick' },
    blasen: { t: 'Blasen unter der Tapete', w: 'Von der Mitte zum Rand streichen, dann kommt die Luft heraus.', k: 200, bei: 'blick' },
    kleister: { t: 'Vliestapete eingeweicht', w: 'Vlies dehnt sich nicht und braucht keine Weichzeit, der Kleister kommt auf die Wand. Einweichen muss nur Papiertapete.', k: 200, bei: 'nie' },
    schrankschief: { t: 'Hängeschränke hängen schief', w: 'Über zwei Meter fallen schon 3 mm auf, und die Türen laufen nicht gleich.', k: 300, bei: 'mass' },
    duebelfalsch: { t: 'Dübel passt nicht zur Wand', w: 'Ein Spreizdübel braucht vollen Stein oder Beton. Im Lochziegel hält ein langer Dübel, der sich in mehreren Stegen verkrallt, in Gipskarton ein Hohlraumdübel aus Metall.', k: 1300, bei: 'nie' },
    schlagloch: { t: 'Wand mit Schlag aufgebrochen', w: 'Der Schlag zertrümmert die dünnen Stege im Lochziegel und den Gips. Dort nur drehend bohren.', k: 500, bei: 'nie' },
    lochflach: { t: 'Bohrloch zu flach', w: 'Das Loch muss etwa 1 cm tiefer sein als der Dübel, damit die Schraubenspitze Platz hat.', k: 400, bei: 'nie' },
    lochtief: { t: 'Viel zu tief gebohrt', w: 'Der Dübel rutscht nach hinten, und dahinter liegen vielleicht Leitungen. Klebeband am Bohrer zeigt die Tiefe.', k: 250, bei: 'nie' },
    lochstaub: { t: 'Bohrmehl im Loch', w: 'Auf Staub greift der Dübel nicht. Aussaugen dauert Sekunden.', k: 300, bei: 'nie' },
    schnittkante: { t: 'Arbeitsplatte quillt am Ausschnitt', w: 'Die Schnittkante ist nackte Spanplatte. Vor dem Einsetzen der Spüle mit Silikon oder Lack rundum versiegeln.', k: 900, bei: 'nie' },
  });

  Object.assign(Daten.WERKZEUG, {
    manometer: { n: 'Durchflussmesser für Heizungen', p: 480, z: 'zeigt Liter je Stunde an jedem Ventil' },
    platte: { n: 'Rüttelplatte', p: 890, z: 'verdichtet Schotter und Pflaster' },
    geruest: { n: 'Dachgerüst mit Aufzug', p: 4200, z: 'für Solarmodule' },
    fuchs: { n: 'Handkreissäge mit Schiene', p: 460, z: 'für Treppenwangen und Arbeitsplatten' },
  });
  Object.assign(Daten.GRUPPE, { treppe: 'Treppe', solar: 'Solar', keller: 'Keller', aussen: 'Terrasse', kueche: 'Küche' });

  const oel = (S) => S.oel * 10 * 0.8 / 2000;
  const A = Daten.ARBEIT, tage = (S, id) => Bau.G.tag - (S.a[id] ? S.a[id].tag : 0);
  Object.assign(A, {
    // Fußbodenheizung
    heizrohr: { n: 'Fußbodenheizung verlegen', spiel: 'heizrohr', h: 7, eur: 1250, nach: [['decken', 'Es regnet noch rein.'], ['pressen', 'Erst müssen die Wasserleitungen im Boden liegen.'], ['abwasser', 'Das Abwasserrohr im Boden fehlt noch.'], ['raus', 'Der alte Belag liegt noch da.']], zuerst: [['estrich', 'Darüber liegt schon der Estrich.']], p: () => ({}) },
    aufheizen: { n: 'Estrich aufheizen', h: 1, eur: 60, nach: [['estrich', 'Hier liegt noch kein Estrich.']], dazu: (S) => { const e = S.a.estrich, n = e.art === 'schnell' ? 3 : 21; return tage(S, 'estrich') < n ? [{ id: 'zufrueh', wert: `nach ${tage(S, 'estrich')} von ${n} Tagen Ruhe` }] : []; } },
    // Wärmepumpe
    kesselraus: { n: 'Alten Ölkessel ausbauen', spiel: 'raus', h: 7, eur: 380, einmal: true, p: () => ({ kg: 520, f: ['#b8452e', '#8995a0'], info: 'Kessel zerlegen und die Stücke hinaustragen.' }) },
    wpbestellen: { n: 'Wärmepumpe auslegen und bestellen', h: 1, eur: 0, liefer: 18, zuerst: [['wpstellen', 'Die Wärmepumpe steht schon.']], kopf: (S) => (S.oel ? `Das Haus braucht ${S.oel.toLocaleString('de-DE')} l Heizöl im Jahr. Der alte Kessel hat 24 kW und nutzt rund 80 % davon. Ungedämmt, also etwa 2.000 Volllaststunden.` : `Neues Haus, ${S.flaeche} m² Wohnfläche, Heizlast laut Planung 40 W je m².`), wahl: (S) => { const kw = Math.round(S.oel ? oel(S) : S.flaeche * 0.04); return [['klein', Math.max(3, Math.round(kw * 0.5))], ['passt', kw], ['gross', S.oel ? 24 : kw * 2 + 2]].map(([o, k]) => [o, `${k} kW`, 'Lieferzeit zweieinhalb Wochen, 9.400 €', 0, 9400]); }, urteil: (o) => (o === 'passt' ? [] : [{ id: o === 'gross' ? 'wpgross' : 'wpklein', wert: o === 'gross' ? 'mehr als das Doppelte der Heizlast' : 'halbe Heizlast' }]) },
    wpstellen: { n: 'Wärmepumpe aufstellen', h: 0, nach: [['wpbestellen', 'Es ist noch keine Wärmepumpe bestellt.'], ['decken', 'Das Dach ist noch offen.']], kopf: () => 'Wo soll das Außengerät hin?', wahl: (S) => { if (!S.wpplatz) S.wpplatz = [Hand.wahl(['strasse', 'garten']), ...Hand.misch(['schlaf', 'ecke', 'schacht']).slice(0, 2)]; return [['schlaf', 'Seitlich, zwei Meter vor dem Schlafzimmer der Nachbarn', 'kurzer Weg, 5 Stunden, 300 €', 5, 300], ['ecke', 'In die Nische zwischen Garage und Hauswand', 'man sieht sie nicht, 6 Stunden, 350 €', 6, 350], ['strasse', 'Frei vor die Giebelwand zur Straße', 'längere Leitung, 9 Stunden, 650 €', 9, 650], ['garten', 'Frei in den Garten, zwölf Meter bis zum nächsten Nachbarn', 'Graben von Hand, 7 Stunden, 520 €', 7, 520], ['schacht', 'In den großen Lichtschacht vor dem Keller', 'sehr leise, 8 Stunden, 700 €', 8, 700]].filter(([o]) => S.wpplatz.includes(o)); }, urteil: (o) => (['strasse', 'garten'].includes(o) ? [] : [o === 'schlaf' ? { id: 'wplaerm', wert: '46 dB(A) am Fenster, erlaubt 35' } : { id: 'wpluft', wert: 'Ansaugluft 6 K kälter als draußen' }]) },
    wprohre: { n: 'Heizungsrohre anschließen', spiel: 'pressen', h: 5, eur: 420, wz: ['presse'], nach: [['wpstellen', 'Es steht noch keine Wärmepumpe da.'], ['kesselraus', 'Der alte Kessel hängt noch an den Rohren.']], p: () => ({ was: 'Heizungsrohr 22 mm' }) },
    wpdruck: { n: 'Heizung abdrücken', h: 1, wz: ['pumpe'], nach: [['wprohre', 'Es ist noch nichts angeschlossen.']], prueft: ['wprohre'], art: 'druck' },
    abgleich: { n: 'Hydraulisch abgleichen', spiel: 'abgleich', h: 4, eur: 40, wz: ['manometer'], nach: [['wprohre', 'Die Heizung ist noch nicht angeschlossen.']], p: () => ({}) },
    kurve: { n: 'Heizkurve einstellen', h: 0.5, nach: [['wprohre', 'Die Heizung ist noch nicht angeschlossen.']], kopf: (S) => (S.a.heizrohr ? 'Fußbodenheizung. Welcher Vorlauf bei −12 °C draußen?' : 'Heizkörper, vor Jahren vergrößert. Welcher Vorlauf bei −12 °C draußen?'), wahl: (S) => [['tief', S.a.heizrohr ? '35 °C' : '52 °C', 'es dauert, bis es warm wird', 0, 0], ['mittel', S.a.heizrohr ? '43 °C' : '60 °C', 'mit etwas Reserve', 0, 0], ['hoch', S.a.heizrohr ? '50 °C' : '70 °C', 'wie beim alten Kessel', 0, 0]], urteil: (o) => (o === 'tief' ? [] : [{ id: 'vorlauf', wert: `${o === 'mittel' ? 'acht' : 'über 15'} Grad mehr als nötig` }]) },
    probelauf: { n: 'Heizung einen Tag beobachten', h: 8, nach: [['wprohre', 'Die Heizung ist noch nicht angeschlossen.']], prueft: ['heizrohr', 'abgleich', 'wpbestellen', 'wpstellen', 'kurve'], art: 'heiz' },
    // Verteiler und Solar
    sichern: { n: 'Verteiler bestücken', spiel: 'sichern', h: 5, eur: 520, nach: [['schlitzen', 'Es kommen noch keine Leitungen an.'], ['solar', 'Vom Dach kommt noch kein Kabel.']], p: (S) => ({ solar: !!S.a.solar }) },
    solar: { n: 'Solarmodule montieren', spiel: 'solar', h: 14, eur: 3900, wz: ['geruest'], nach: [['decken', 'Das Dach ist noch nicht gedeckt.']], p: (S) => ({ uoc: S.uoc, wr: S.wr }) },
    stecker: { n: 'Solarkabel anschließen', h: 0, nach: [['solar', 'Es liegen noch keine Module.']], kopf: () => 'An den Modulen hängen Stecker eines Herstellers. Im Auto liegt eine Schachtel von einem anderen. Die Verkäuferin sagte: „kompatibel“.', wahl: [['misch', 'Die aus dem Auto nehmen', '2 Stunden, 20 €', 2, 20], ['gleich', 'Die gleichen Stecker holen', '4 Stunden, 90 €', 4, 90]], urteil: (o) => (o === 'gleich' ? [] : [{ id: 'mc4', wert: 'zwei Hersteller an einer Verbindung' }]) },
    anmelden: { n: 'Papierkram für die Solaranlage', h: 0, wahl: [['ja', 'Beim Netzbetreiber anmelden und registrieren', 'eine Stunde', 1, 0], ['nein', 'Den Stecker reinmachen und nichts sagen', 'kostet nichts', 0, 0]], urteil: (o) => (o === 'ja' ? [] : [{ id: 'unangemeldet', wert: 'Einspeisung ohne Anmeldung' }]) },
    // Treppe
    treppealt: { n: 'Alte Treppe herausreißen', spiel: 'raus', h: 5, eur: 160, einmal: true, p: () => ({ kg: 340, f: ['#8a6238', '#a57a49'], info: 'Ausgetretene Stufen, jede knarzt.' }) },
    treppe: { n: 'Treppe rechnen und bauen', spiel: 'treppe', h: 14, eur: 1500, wz: ['fuchs'], nach: [['treppealt', 'Die alte Treppe steht noch da.'], ['decke', 'Oben fehlt noch die Decke.']], p: (S) => ({ hoehe: S.geschoss }) },
    gelaender: { n: 'Geländer bauen', h: 0, nach: [['treppe', 'Es gibt noch keine Treppe.']], wahl: [['quer', 'Vier Querstäbe, modern', '3 Stunden, 220 €', 3, 220], ['weit', 'Senkrechte Stäbe alle 16 cm', '4 Stunden, 280 €', 4, 280], ['eng', 'Senkrechte Stäbe mit 11 cm Zwischenraum', '6 Stunden, 390 €', 6, 390], ['glas', 'Füllung aus Verbundsicherheitsglas', '5 Stunden, 1.450 €', 5, 1450]], urteil: (o) => (o === 'eng' || o === 'glas' ? [] : [{ id: 'gelaender', wert: o === 'quer' ? 'wie eine Leiter' : '16 cm Zwischenraum' }]) },
    // Keller
    freilegen: { n: 'Kellerwand freilegen', h: 0, wz: ['bagger'], einmal: true, kopf: () => 'Bruchsteinfundament, kaum tiefer als der Kellerboden.', wahl: [['rundum', 'Alles auf einmal aufgraben', '9 Stunden, 700 €', 9, 700], ['stueck', 'In Abschnitten von gut einem Meter', '18 Stunden, 1.100 €', 18, 1100]], urteil: (o) => (o === 'stueck' ? [] : [{ id: 'grundbruch', wert: 'Wand hat sich um 6 mm gesetzt' }]) },
    kehle: { n: 'Wand reinigen, Wandfuß vorbereiten', h: 0, nach: [['freilegen', 'Davor liegt noch die Erde.']], zuerst: [['dickbesch', 'Darüber klebt schon das Bitumen.']], wahl: [['nix', 'Abfegen und grundieren', '3 Stunden, 60 €', 3, 60], ['kehle', 'Abfegen, Hohlkehle aus Dichtmörtel, grundieren', '7 Stunden, 180 €', 7, 180]], urteil: (o) => (o === 'kehle' ? [] : [{ id: 'kehle', wert: 'scharfe Innenecke' }]) },
    dickbesch: { n: 'Dickbeschichtung auftragen', spiel: 'glaetten', h: 9, eur: 780, nach: [['kehle', 'Die Wand ist noch voller Erde.']], zuerst: [['verfuellen', 'Davor liegt schon wieder Erde.']], p: () => ({ tol: 2.4, rgb: [74, 72, 82], frage: { kopf: '<b>Bitumendickbeschichtung</b><br>Mäßig feuchter Boden, Ziel trocken mindestens 3 mm.', gruppen: [{ id: 'g', name: 'Auftragen', opt: [['ein', 'In einem Gang, dafür dick'], ['zwei', 'In zwei Gängen, Gewebe an Kehle und Kanten']] }], urteil: (a) => (a.g === 'zwei' ? [] : [{ id: 'einlage', wert: 'ein Gang ohne Gewebe' }]) } }) },
    drainage: { n: 'Drainrohr verlegen', spiel: 'gefaelle', h: 6, eur: 420, nach: [['freilegen', 'Es ist noch nichts aufgegraben.']], zuerst: [['verfuellen', 'Davor liegt schon wieder Erde.']], p: () => ({ was: 'Drainrohr DN 100', ziel: 'Spülschacht', min: 0.5, ids: ['draingefaelle', 'draingefaelle', 'steil'] }) },
    schutzbahn: { n: 'Beschichtung schützen', h: 0, nach: [['dickbesch', 'Es ist noch nichts abgedichtet.']], zuerst: [['verfuellen', 'Davor liegt schon wieder Erde.']], wahl: [['noppen', 'Noppenbahn mit Vlies davorstellen', '3 Stunden, 260 €', 3, 260], ['nix', 'Ohne, das Bitumen ist ja dick', 'kostet nichts', 0, 0], ['xps', 'Dämmplatten für erdberührte Wände davorkleben', '7 Stunden, 1.180 €', 7, 1180]], urteil: (o) => (o !== 'nix' ? [] : [{ id: 'schutz', wert: 'Erde direkt am Bitumen' }]) },
    verfuellen: { n: 'Graben verfüllen', h: 0, wz: ['platte'], nach: [['schutzbahn', 'An der Wand fehlt noch etwas.'], ['drainage', 'Das Drainrohr fehlt noch.']], wahl: [['lagen', 'Alle 30 cm verdichten', '9 Stunden, 240 €', 9, 240], ['schnell', 'Alles hineinschieben', '3 Stunden, 120 €', 3, 120]], urteil: (o) => (o === 'lagen' ? [] : [{ id: 'setzung', wert: 'lose verfüllt' }]), dazu: (S) => (tage(S, 'dickbesch') < 2 ? [{ id: 'fruehfuell', wert: 'Beschichtung noch weich' }] : []) },
    // Terrasse
    auskoffern: { n: 'Auskoffern und Unterbau', h: 0, wz: ['platte'], nach: [['armieren', 'Davor steht noch das Gerüst.'], ['decken', 'Erst muss das Dach zu sein.']], zuerst: [['pflastern', 'Darüber liegt schon das Pflaster.']], wahl: [['sand', '10 cm tief, Sand hinein', '4 Stunden, 180 €', 4, 180], ['schotter', '30 cm tief, 20 cm Schotter in zwei Lagen verdichten', '10 Stunden, 620 €', 10, 620], ['strasse', '60 cm tief, 50 cm Schotter, wie für Lastwagen', '20 Stunden, 1.650 €', 20, 1650]], urteil: (o) => (o !== 'sand' ? [] : [{ id: 'unterbau', wert: 'nur Sand' }]) },
    randsteine: { n: 'Randsteine setzen', h: 0, nach: [['auskoffern', 'Hier ist noch Wiese.']], zuerst: [['pflastern', 'Das Pflaster liegt schon.']], wahl: [['beton', 'In Beton mit Rückenstütze', '6 Stunden, 280 €', 6, 280], ['lose', 'In den Splitt stellen', '2 Stunden, 140 €', 2, 140]], urteil: (o) => (o === 'beton' ? [] : [{ id: 'randstein', wert: 'lose gestellt' }]) },
    pflastern: { n: 'Terrasse pflastern', spiel: 'pflastern', h: 11, eur: 980, wz: ['platte'], nach: [['auskoffern', 'Hier ist noch Wiese.'], ['randsteine', 'Der Rand fehlt noch.']], p: () => ({}) },
    // Küche
    tapeteab: { n: 'Alte Tapete abkratzen', spiel: 'raus', h: 5, eur: 40, einmal: true, p: () => ({ kg: 35, f: ['#dcc99c', '#c79a5b'], info: 'Einweichen und in Streifen abziehen.' }) },
    tapezieren: { n: 'Neu tapezieren', spiel: 'tapezieren', h: 6, eur: 190, nach: [['tapeteab', 'Die alte Tapete klebt noch.']], zuerst: [['duebeln', 'Davor hängen schon die Schränke.']], p: () => ({}) },
    duebeln: { n: 'Hängeschränke aufhängen', spiel: 'duebeln', h: 4, eur: 45, nach: [['tapezieren', 'Dahinter gehört erst noch Tapete.']], p: (S) => ({ grund: S.grund, was: 'Hängeschränke' }) },
    platteein: { n: 'Arbeitsplatte einbauen', h: 0, wz: ['fuchs'], nach: [['tapezieren', 'Dahinter gehört erst noch Tapete.']], kopf: () => 'Der Ausschnitt für die Spüle ist gesägt.', wahl: [['roh', 'Spüle einsetzen, Dichtband liegt ja bei', '2 Stunden', 2, 0], ['dicht', 'Schnittkante rundum mit Silikon versiegeln, dann einsetzen', '3 Stunden, 15 €', 3, 15]], urteil: (o) => (o === 'dicht' ? [] : [{ id: 'schnittkante', wert: 'offene Spanplatte' }]) },
  });
  A.emess.prueft.push('sichern', 'solar');

  const HZ = ['wpbestellen', 'wpstellen', 'wprohre', 'wpdruck', 'abgleich', 'kurve', 'probelauf'], HP = HZ.filter((x) => x !== 'wpdruck' && x !== 'probelauf');
  Object.assign(Daten.TYP, {
    kuechebau: { n: 'Küche tapezieren und einbauen', art: 'Wohnung', bild: 'zimmer', stufe: 0, frist: 9, preis: 4600, z: 'Neue Tapete, Hängeschränke, Arbeitsplatte, eine Steckdose.', g: { wand: ['tapeteab', 'tapezieren'], kueche: ['duebeln', 'platteein'], strom: ['klemmen', 'emess'], pruef: ['rundgang'] }, plan: ['tapeteab', 'tapezieren', 'duebeln', 'platteein', 'klemmen'] },
    terrasse: { n: 'Terrasse anlegen', art: 'Haus', bild: 'haus', stufe: 0, frist: 9, preis: 6900, z: 'Unterbau, Randsteine, Pflaster. Der Regen soll weg vom Haus.', g: { aussen: ['auskoffern', 'randsteine', 'pflastern'], pruef: ['rundgang'] }, plan: ['auskoffern', 'randsteine', 'pflastern'] },
    treppenbau: { n: 'Neue Treppe', art: 'Haus', bild: 'haus', stufe: 0, frist: 10, preis: 7400, z: 'Die alte ist zu steil. Neu rechnen, sägen, einbauen.', g: { treppe: ['treppealt', 'treppe', 'gelaender'], wand: ['streichen'], pruef: ['rundgang'] }, plan: ['treppealt', 'treppe', 'gelaender', 'streichen'] },
    bungalow: { n: 'Bungalow bauen', art: 'Neubau', bild: 'haus', stufe: 1, frist: 95, preis: 78000, z: 'Ein Geschoss, Fußbodenheizung, Terrasse.', g: { grube: ['aushub'], platte: ['platte', 'nachbeh'], mauer: ['mauern'], dach: ['sparren', 'decken'], fenster: ['bestellen', 'fensterein', 'blower'], strom: ['schlitzen', 'klemmen', 'sichern', 'emess'], wand: ['putzen', 'streichen'], boden: ['heizrohr', 'estrich', 'aufheizen', 'cm', 'dielen'], aussen: ['auskoffern', 'randsteine', 'pflastern'], pruef: ['rundgang', 'klopfprobe'] }, plan: ['aushub', 'platte', 'mauern', 'sparren', 'decken', 'bestellen', 'fensterein', 'schlitzen', 'klemmen', 'sichern', 'putzen', 'streichen', 'heizrohr', 'estrich', 'aufheizen', 'dielen', 'auskoffern', 'randsteine', 'pflastern'] },
    heizung: { n: 'Ölkessel gegen Wärmepumpe', art: 'Haus', bild: 'haus', stufe: 1, frist: 32, preis: 22500, z: 'Richtig auslegen, aufstellen, anschließen, abgleichen.', g: { heizung: ['kesselraus', ...HZ], strom: ['sichern', 'emess'], pruef: ['rundgang'] }, plan: ['kesselraus', ...HP, 'sichern'] },
    solar: { n: 'Solaranlage aufs Dach', art: 'Haus', bild: 'haus', stufe: 1, frist: 8, preis: 11800, z: 'Mindestens 16 Module, Wechselrichter, eigener Stromkreis.', g: { solar: ['solar', 'stecker', 'anmelden'], strom: ['sichern', 'emess'], pruef: ['rundgang'] }, plan: ['solar', 'stecker', 'anmelden', 'sichern'] },
    kellerdicht: { n: 'Nassen Keller abdichten', art: 'Haus', bild: 'haus', stufe: 1, frist: 14, preis: 13200, z: 'Außen aufgraben, abdichten, Drainage, wieder zu.', g: { keller: ['freilegen', 'kehle', 'dickbesch', 'drainage', 'schutzbahn', 'verfuellen'], pruef: ['rundgang'] }, plan: ['freilegen', 'kehle', 'dickbesch', 'drainage', 'schutzbahn', 'verfuellen'] },
  });
  const nb = Daten.TYP.neubau;
  Daten.TYP.stadthaus = { ...nb, n: 'Energiehaus bauen', stufe: 3, frist: 160, preis: 214000, z: 'Zwei Geschosse mit Wärmepumpe, Fußbodenheizung, Solar, Treppe und Terrasse.', g: { ...nb.g, treppe: ['treppe', 'gelaender'], strom: ['schlitzen', 'klemmen', 'sichern', 'emess'], boden: ['heizrohr', 'estrich', 'aufheizen', 'cm', 'dielen'], heizung: HZ, solar: ['solar', 'stecker', 'anmelden'], aussen: ['auskoffern', 'randsteine', 'pflastern'], pruef: nb.g.pruef }, plan: [...nb.plan, 'treppe', 'gelaender', 'sichern', 'heizrohr', 'aufheizen', ...HP, 'solar', 'stecker', 'anmelden', 'auskoffern', 'randsteine', 'pflastern'] };

  const alt = Daten.neueBaustelle;
  Daten.neueBaustelle = (typ) => {
    const S = alt(typ), neu = Daten.TYP[typ].art === 'Neubau';
    return { ...S, oel: neu ? 0 : 50 * ri(42, 66), flaeche: 5 * ri(26, 36), geschoss: ri(262, 292), grund: wahl(['voll', 'loch', 'beton', 'gips']), uoc: Math.round(rnd(36.5, 41.5) * 10) / 10, wr: wahl([500, 550, 600]) };
  };

  // ---------- Leute ----------
  /** kann: Handgriffe ihres Fachs. lohn je Tag. pfusch: Wahrscheinlichkeit für einen Mangel. tempo: 1 = wie du. */
  // Einmalige Anschaffungen für den Betrieb. Was sie bewirken, steht in bau.js.
  Daten.AUSBAU = {
    transporter: { n: 'Großer Transporter', p: 9500, z: 'Alles in einer Fahrt dabei. Jede Arbeit geht rund ein Zehntel schneller.' },
    lager: { n: 'Lager mit Rahmenvertrag', p: 14000, z: 'Du kaufst palettenweise. Material kostet 12 % weniger.' },
    schule: { n: 'Lehrgänge für die Leute', p: 17000, z: 'Deine Leute machen nur noch halb so viele Fehler.' },
    buero: { n: 'Büro mit Bauleiterin', p: 28000, z: 'Eine Baustelle mehr läuft nebenher.' },
    kran: { n: 'Schnellbaukran', p: 48000, z: 'Mauern, Decken und Dächer gehen gut ein Drittel schneller.', fuer: ['mauern', 'mauernog', 'decke', 'sparren', 'decken', 'abdecken'] },
    muster: { n: 'Musterhaus', p: 85000, z: 'Wer es gesehen hat, zahlt für neue Aufträge 10 % mehr.' },
  };

  Daten.LEUTE = {
    toni: { n: 'Toni', b: 'Lehrling', kann: null, lohn: 95, pfusch: 0.45, tempo: 0.65, z: 'Macht alles gern, aber langsam. Wird mit jeder Arbeit besser.' },
    murat: { n: 'Murat', b: 'Maurer', kann: ['baggern', 'betonieren', 'mauern', 'abbrechen', 'pflastern', 'raus', 'estrich'], lohn: 235, pfusch: 0.1, tempo: 1.2, z: 'Rohbau, Estrich, Pflaster, Abbruch.' },
    ilse: { n: 'Ilse', b: 'Zimmerin', kann: ['sparren', 'decken', 'treppe', 'dielen', 'kleben', 'solar', 'folie', 'fenster'], lohn: 245, pfusch: 0.09, tempo: 1.15, z: 'Dach, Treppe, Dielen, Dämmung, Fenster, Solarmodule.' },
    goran: { n: 'Goran', b: 'Fliesenleger', kann: ['fliesen', 'rollen', 'silikon', 'glaetten', 'tapezieren', 'staender', 'schrauben', 'duebeln'], lohn: 230, pfusch: 0.12, tempo: 1.1, z: 'Bad, Putz, Farbe, Tapete, Trockenbau.' },
    selma: { n: 'Selma', b: 'Anlagenmechanikerin und Elektrikerin', kann: ['gefaelle', 'pressen', 'heizrohr', 'abgleich', 'schlitzen', 'klemmen', 'sichern'], lohn: 275, pfusch: 0.06, tempo: 1.2, z: 'Wasser, Heizung, Strom.' },
  };
  /** Womit fremde Arbeit schiefgeht, je Handgriff. Alles davon lässt sich mit einer Prüfung finden. */
  Daten.PFUSCH = {
    baggern: ['frost', 'sohle'], betonieren: ['kiesnest'], mauern: ['bindung', 'steinschief'], abbrechen: ['zuweit', 'nachbruch'], sparren: ['lotschnitt', 'kervetief'], decken: ['ziegelriss', 'lattweite'], kleben: ['kamin'], raus: [], estrich: ['uneben'], glaetten: ['wellig'], rollen: ['fleckig', 'ansatz'], fliesen: ['hohl', 'streifen'], silikon: ['fugenloch', 'eckfuge'], staender: ['achsmass'], schrauben: ['schraubweit', 'schraubtief'], folie: ['leck', 'daemmluecke'], dielen: ['versatz', 'stummel'], fenster: ['fensterschief', 'nurschaum'], schlitzen: ['schraeg', 'zone'], klemmen: ['pefalsch'], gefaelle: ['sack', 'gefaelle'], pressen: ['ungepresst', 'rohrgrat'], heizrohr: ['heizluecke'], abgleich: ['abgleich'], sichern: ['klemmlose', 'sichgross'], treppe: ['stufenungleich', 'schrittmass'], pflastern: ['pflastergef', 'fugeleer'], tapezieren: ['rapport', 'blasen'], duebeln: ['schrankschief'], solar: ['verschattet', 'stringvolt'],
  };

  // ---------- Störungen ----------
  Object.assign(Faelle.PRUEFUNG, {
    glas: { g: 'luft', n: 'Mit dem Finger über die beschlagene Scheibe', h: 0.5, normal: 'die Scheiben sind klar' },
    boden: { g: 'luft', n: 'Auf den Dachboden steigen', h: 0.5, normal: 'Holz trocken, 12 % Holzfeuchte' },
    wdruck: { g: 'wasser', n: 'Druck am Hausanschluss messen', h: 0.5, normal: '3,8 bar, nachts 4,0 bar' },
    warm: { g: 'wasser', n: 'Zeit bis zum warmen Wasser stoppen', h: 0.5, normal: 'nach 8 Sekunden 52 °C' },
    zange: { g: 'netz', n: 'Strom mit der Zange messen, alles läuft', h: 0.5, normal: 'kein Kreis über 9 A' },
    strang: { g: 'netz', n: 'Solaranlage: beide Stränge messen', h: 1, normal: 'keine Anlage da oder beide Stränge gleich' },
    regler: { g: 'heizung', n: 'Regler der Heizung auslesen', h: 0.5, normal: 'Heizkurve passt zum Haus, keine Störung' },
    kamin: { g: 'bau', n: 'Dachanschlüsse ansehen', h: 1, normal: 'Bleche und Ziegel dicht' },
  });
  Object.assign(Faelle.MASSNAHME, {
    scheibe: { g: 'luft', n: 'Isolierglasscheibe austauschen', h: 3, eur: 260, spiel: 'silikon', p: {}, heilt: ['glas'] },
    luke: { g: 'luft', n: 'Dachbodenluke abdichten und dämmen', h: 3, eur: 140, heilt: ['boden'] },
    minderer: { g: 'wasser', n: 'Druckminderer erneuern', h: 2, eur: 110, spiel: 'pressen', p: { was: 'Rohr am Hausanschluss' }, heilt: ['wdruck'] },
    zirku: { g: 'wasser', n: 'Zirkulationspumpe für Warmwasser tauschen', h: 2, eur: 190, heilt: ['warm'] },
    eigenkreis: { g: 'netz', n: 'Eigenen Stromkreis für die Waschmaschine legen', h: 6, eur: 160, wz: ['fraese'], spiel: 'schlitzen', p: { gesucht: true }, heilt: ['zange'] },
    mehramp: { g: 'netz', n: 'Stärkere Sicherung einbauen, 25 A', h: 0.5, eur: 12, heilt: [], mangel: 'sichgross' },
    solarst: { g: 'netz', n: 'Verschmorten Solarstecker ersetzen', h: 2, eur: 40, heilt: ['strang'] },
    wrneu: { g: 'netz', n: 'Wechselrichter austauschen', h: 3, eur: 1300, heilt: [] },
    heizkurve: { g: 'heizung', n: 'Heizkurve flacher stellen, Nachtabsenkung aus', h: 1, eur: 0, heilt: ['regler', 'vorl'] },
    blech: { g: 'bau', n: 'Kaminblech neu einfassen', h: 5, eur: 230, heilt: ['kamin'] },
    ziegelneu: { g: 'bau', n: 'Dachfläche neu decken', h: 16, eur: 2900, spiel: 'decken', p: { strecke: 594, decklaenge: [31.5, 34.5] }, heilt: [] },
  });
  Object.assign(Faelle.FALL, {
    sicherung: { stufe: 0, n: 'Waschtag, und alles ist aus', ort: [236, 150], preis: 1150, frist: 4, klage: 'Wenn die Waschmaschine heizt und ich mir einen Tee mache, fliegt die kleine Sicherung. Mein Schwager will einfach eine stärkere reinschrauben.', b: { zange: 'Küche und Bad zusammen auf einem B16: 18,8 A' }, loes: ['eigenkreis'], warum: 'Waschmaschine 2.200 W und Wasserkocher 2.100 W, zusammen durch 230 V sind 18,7 A auf einer 16er-Sicherung. Sie tut genau das Richtige. Mit 25 A würde die 1,5 mm² dünne Leitung in der Wand heiß werden. Die Waschmaschine bekommt ihren eigenen Kreis.' },
    blind: { stufe: 0, n: 'Fenster beschlägt und lässt sich nicht putzen', ort: [116, 100], preis: 690, frist: 5, klage: 'Eine Scheibe im Schlafzimmer ist jeden Morgen milchig. Ich wische innen, ich wische außen, der Nebel bleibt.', b: { glas: 'weder innen noch außen wegzuwischen, der Belag sitzt zwischen den Scheiben' }, loes: ['scheibe'], warum: 'Zwischen den Scheiben ist trockenes Gas. Wird der Rand undicht, zieht Luftfeuchte ein und schlägt sich innen nieder. Lüften ändert nichts, der Rahmen ist gesund: Man tauscht nur das Glas. Beschlag innen am Zimmer wäre zu feuchte Luft, Beschlag ganz außen ist sogar ein Zeichen für gute Dämmung.' },
    dachnebel: { stufe: 1, n: 'Schwarze Bretter auf dem Dachboden', ort: [180, 48], preis: 980, frist: 5, klage: 'Unterm Dach ist das Holz schwarz, dabei ist das Dach erst zwei Jahre alt und dicht. Oben im Bad ziehen wir gern die Luke auf, damit der Dampf weg kann.', b: { boden: '21 % Holzfeuchte, Reif an den Nägeln, am schlimmsten über der Luke', hygro: 'im Flur unter der Luke 21 °C, 58 % Luftfeuchte' }, loes: ['luke'], warum: 'Reif an den Nägeln heißt: Das Wasser kommt aus der Luft, nicht durch die Ziegel. Warme Badluft steigt durch die undichte Luke auf und wird an den kalten Brettern nass. Das neue Dach ist dichter als das alte, deshalb fällt es jetzt auf. Luke dicht, Dampf durchs Badfenster hinaus.' },
    druckhoch: { stufe: 0, n: 'Es schlägt in den Rohren', ort: [170, 214], preis: 620, frist: 4, klage: 'Wenn die Spülmaschine zumacht, knallt es im ganzen Haus. Und das Ventil am Boiler tropft neuerdings, auch wenn er nicht heizt.', b: { wdruck: '7,9 bar, nachts 8,6 bar' }, loes: ['minderer'], warum: 'Über 5 bar gehört ein Druckminderer ins Haus, und dieser hier lässt alles durch. Schließt ein Magnetventil schnell, knallt die Wassersäule gegen die Wand. Das Sicherheitsventil am Boiler öffnet bei rund 6 bis 10 bar, deshalb tropft es. Es ist nicht kaputt.' },
    kaltdusche: { stufe: 0, n: 'Ewig kaltes Wasser am Morgen', ort: [262, 104], preis: 590, frist: 4, klage: 'Früher kam sofort warmes Wasser, jetzt laufen erst eineinhalb Minuten kalt durch. Danach ist es schön heiß. Ist der Boiler hin?', b: { warm: 'nach 95 Sekunden 52 °C, die Zirkulationsleitung ist kalt' }, loes: ['zirku'], warum: 'Heiß wird es ja, der Boiler ist also in Ordnung. Nur steht in der langen Leitung kaltes Wasser. Eine kleine Pumpe lässt es im Kreis laufen, und die steht. Der kalte Rücklauf der Zirkulation verrät sie.' },
    kaminnass: { stufe: 1, n: 'Nasser Fleck neben dem Kamin', ort: [214, 58], preis: 1250, frist: 5, klage: 'Bei Wind von Westen tropft es neben dem Kamin. Der Dachdecker sagt, wir brauchen ein neues Dach, um 14.000 Euro.', b: { kamin: 'das Blech am Kamin ist oben aufgebogen, die Ziegel sind heil', boden: 'nur rund um den Kamin nass, sonst 13 % Holzfeuchte' }, loes: ['blech'], warum: 'Ein Dach tropft fast nie in der Fläche, sondern an den Anschlüssen: Kamin, Fenster, Rohr. Dass es nur bei Westwind und nur am Kamin nass wird, zeigt auf das Blech. Die Ziegel waren alle ganz.' },
    solarhalb: { stufe: 1, n: 'Solaranlage bringt nur die Hälfte', ort: [140, 58], preis: 860, frist: 5, klage: 'Seit März bringt die Anlage nur noch halb so viel. Geputzt haben wir schon. Der Verkäufer will uns einen neuen Wechselrichter andrehen.', b: { strang: 'Strang 1: 322 V, 8,4 A. Strang 2: 0 A, ein Stecker ist braun und verschmort' }, loes: ['solarst'], warum: 'Genau die Hälfte fehlt, also liefert einer von zwei Strängen nichts. Der andere läuft einwandfrei, damit ist der Wechselrichter gesund. Alle Module eines Strangs hängen hintereinander, ein einziger verschmorter Stecker schaltet sie alle ab.' },
    stromfress: { stufe: 1, n: 'Wärmepumpe frisst Strom', ort: [120, 206], preis: 540, frist: 4, klage: 'Fußbodenheizung, neue Wärmepumpe, und trotzdem 380 Euro Strom im Monat! Warm ist es, wir haben oft die Fenster offen.', b: { regler: 'Vorlauf 49 °C bei 3 °C draußen, Voreinstellung für Heizkörper', vorl: 'Fußbodenheizung 49 °C hin, 45 °C zurück' }, loes: ['heizkurve'], warum: 'Eine Fußbodenheizung braucht um die 35 °C. Hier läuft noch die Werkseinstellung für Heizkörper. Jedes Grad mehr kostet etwa 2,5 % Strom, 14 Grad also rund ein Drittel. Die Bewohner regeln mit dem Fenster.' },
  });

  // ---------- Handbuch ----------
  const tab = (kopf, ...z) => `<table><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${z.map((r) => `<tr>${r.map((q) => `<td>${q}</td>`).join('')}</tr>`).join('')}</table>`;
  Daten.BUCH.splice(-1, 0,
    ['Fußbodenheizung', '<p>Das Rohr liegt als Schlange oder Schnecke, ohne sich zu kreuzen, im Bad enger als im Wohnzimmer. Während der Estrich kommt, steht es unter Druck.</p><p>Zementestrich ruht 21 Tage, dann wird er langsam aufgeheizt, erst danach kommt der Belag. Restfeuchte höchstens 1,8 CM-%.</p>'],
    ['Wärmepumpe', '<p>Heizlast grob aus dem Verbrauch: Liter Öl × 10 kWh × Nutzungsgrad : Volllaststunden. Ungedämmt rund 2.000 Stunden, saniert um 1.500. Beispiel: 2.500 l × 10 × 0,8 : 2.000 = 10 kW. Die Leistung des alten Kessels sagt nichts.</p><p>Vorlauf so niedrig wie möglich, höchstens 55 °C. Fußbodenheizung kommt mit etwa 35 °C aus. Nachts sind in reinen Wohngebieten 35 dB(A) vor dem Fenster des Nachbarn erlaubt.</p>'],
    ['Hydraulischer Abgleich', '<p>Durchfluss in l/h = Heizlast in W : (1,16 × Spreizung in K). Beispiel: 870 W bei 10 K sind 870 : 11,6 = 75 l/h. Alle Ventile hängen an derselben Pumpe: Wer eines zudreht, gibt den anderen mehr.</p>'],
    ['Verteiler', `${tab(['Leitung', 'Sicherung höchstens'], ['1,5 mm²', '16 A'], ['2,5 mm²', '20 A'], ['6 mm²', '32 A'])}<p>Üblich bei guter Verlegung. In gedämmten Wänden oder gebündelt ist es weniger. Strom = Watt : 230 V, bei drei Phasen Watt : 690 V. Beispiel: 21.000 : 690 = 30 A.</p><p>Die Kreise auf mindestens zwei FI verteilen. Klemmen im Spiel mit 2,0 bis 2,5 Nm.</p>`],
    ['Treppe', `${tab(['Maß', 'Wohnhaus'], ['Steigung', '14 bis 20 cm'], ['Auftritt', 'mindestens 23 cm'], ['2 × Steigung + Auftritt', '59 bis 65 cm'], ['Unterschied der Stufen', 'höchstens 5 mm'])}<p>Steigung = Geschosshöhe : Stufen. Lauflänge = (Stufen − 1) × Auftritt. Beispiel: 280 cm : 16 = 17,5 cm, Auftritt 28 cm, Lauf 420 cm.</p>`],
    ['Keller von außen', '<p>Altes Fundament nur in Abschnitten freilegen. Hohlkehle mindestens 4 cm breit, Dickbeschichtung in zwei Gängen, trocken 3 mm, bei drückendem Wasser 4 mm. Trocknen lassen, Noppenbahn davor, in Lagen verfüllen. Drainrohr mindestens 0,5 cm Gefälle je Meter.</p>'],
    ['Pflaster', '<p>15 bis 20 cm Schotter in Lagen verdichten, darauf 3 bis 5 cm Splitt. Gefälle 1 bis 2 % vom Haus weg. Fugen 3 bis 5 mm. Erst Sand einkehren, dann abrütteln.</p>'],
    ['Solar', '<p>Leerlaufspannung steigt bei Kälte: U × (1 + 0,0028 × 35) bei −10 °C, wenn im Datenblatt −0,28 % je Grad steht. Beispiel: 38,0 V werden 41,7 V. Bei 600 V Grenze passen 600 : 41,7 = 14 Module in einen Strang. Haken gehören in die Sparren, Module aus dem Schatten.</p>'],
    ['Dübel und Tapete', `${tab(['Bohrmehl', 'Wand', 'Dübel'], ['rot, gleichmäßig', 'Vollziegel', 'Spreizdübel, mit Schlag'], ['rot, ruckt', 'Lochziegel', 'langer Rippendübel, ohne Schlag'], ['hellgrau, hart', 'Beton', 'Spreizdübel, mit Schlag'], ['weiß, dann leer', 'Gipskarton', 'Hohlraumdübel, ohne Schlag'])}<p>Loch 1 cm tiefer als der Dübel, dann aussaugen.</p><p>Vliestapete: Kleister an die Wand, erste Bahn nach dem Lot, dann Stoß an Stoß.</p>`]);
})();
