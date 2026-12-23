/* Störungen an den Liften: Messstellen, Arbeiten und Fälle.
   Mehrere Fälle haben dieselbe Meldung am Pult, nur die Messwerte trennen sie. */
const Stoerung = (() => {
  const R = (a, b, n = 0) => Number((a + Math.random() * (b - a)).toFixed(n)), K = (v, n = 1) => v.toFixed(n).replace('.', ',');
  const ORTE = { steuerung: 'Steuerung', antrieb: 'Antrieb', spannung: 'Spannstation', strecke: 'Stütze', fahrzeuge: 'Fahrzeuge', berg: 'Bergstation' };
  const schlepp = (l) => l.r.T.art === 'schlepp', kuppel = (l) => !!l.r.T.kuppel, gondel = (l) => l.r.T.art === 'gondel';

  /* Messungen. wert(z, l) ist der gesunde Befund, z sind die Zufallswerte dieses Falls. */
  const PRUEF = {
    speicher: { ort: 'steuerung', name: 'Störungsspeicher lesen', min: 1, wert: (z) => `Nur diese eine Meldung seit Betriebsbeginn, Uhrzeit ${z.uhr}.` },
    kette: { ort: 'steuerung', name: 'Sicherheitskreis durchmessen', min: 0, spiel: 'kette' },
    pult: { ort: 'steuerung', name: 'Messwerte am Pult ansehen', min: 1, wert: (z, l) => `Motor ${z.warm} °C, Seilspannung ${z.bar} bar, Fahrt ${K(l.r.T.v)} m/s vor dem Halt, Wind ${z.wind} km/h.` },
    strom: { ort: 'antrieb', name: 'Motorstrom im letzten Lauf', min: 2, wert: (z) => `${z.strom} A. Nennstrom ist ${z.nenn} A.` },
    ir: { ort: 'antrieb', name: 'Motorgehäuse mit Infrarot messen', min: 3, wert: (z) => `${z.warm - 3} °C am Gehäuse.` },
    luft: { ort: 'antrieb', name: 'Luftstrom am Motorlüfter fühlen', min: 2, wert: () => 'Kräftiger Luftstrom, das Blatt Papier fliegt weg.' },
    pt: { ort: 'antrieb', name: 'Widerstand des Temperaturfühlers', min: 4, wert: (z) => `${Math.round(100 + .3908 * z.warm)} Ω. Pt100: 0 °C sind 100 Ω, je Grad kommen 0,39 Ω dazu.` },
    spalt: { ort: 'antrieb', name: 'Luftspalt der Betriebsbremse messen', min: 5, wert: () => 'Links 0,60 mm, rechts 0,60 mm. Soll: 0,5 bis 0,7 mm.' },
    scheibe: { ort: 'antrieb', name: 'Drehzahl der Seilscheibe von Hand messen', min: 5, wert: (z, l) => `Im Probelauf entspricht sie ${K(l.r.T.v)} m/s am Umfang.` },
    seilv: { ort: 'antrieb', name: 'Messrad ans Seil halten', min: 4, wert: (z, l) => `Im Probelauf läuft das Seil mit ${K(l.r.T.v)} m/s.` },
    oelg: { ort: 'antrieb', name: 'Getriebeöl ansehen', min: 3, wert: () => 'Stand in der Mitte des Schauglases, honigfarben, keine Späne.' },
    netz: { ort: 'antrieb', name: 'Spannung nach den Hauptsicherungen', min: 3, wert: () => 'L1 231 V, L2 230 V, L3 232 V.' },
    trafo: { ort: 'antrieb', name: 'Spannung am Trafo', min: 5, wert: () => 'L1 232 V, L2 231 V, L3 232 V.' },
    hoer: { ort: 'antrieb', name: 'Getriebe mit dem Hörstab abhören', min: 4, wert: () => 'Gleichmäßiges Surren.' },
    druck: { ort: 'spannung', name: 'Manometer am Spannzylinder', min: 3, wert: (z) => `${z.bar} bar. Soll: 115 bis 125 bar.` },
    oelh: { ort: 'spannung', name: 'Ölstand der Hydraulik', min: 2, wert: () => 'Zwischen Minimum und Maximum.' },
    leitung: { ort: 'spannung', name: 'Schläuche und Boden absuchen', min: 4, wert: () => 'Alles trocken und staubig.' },
    weg: { ort: 'spannung', name: 'Stellung des Spannwagens', min: 2, wert: (z) => `${z.weg} % des Wegs ausgefahren.` },
    lage: { ort: 'strecke', name: 'Seillage ansehen', min: 6, wert: () => 'Das Seil liegt mittig in allen Rollen.' },
    stab: { ort: 'strecke', name: 'Bruchstab ansehen', min: 3, wert: () => 'Der Bruchstab ist ganz.' },
    rolle: { ort: 'strecke', name: 'Rollen und Gummifutter ansehen', min: 5, wert: () => 'Alle Rollen drehen frei, das Futter ist gleichmäßig dick.' },
    eis: { ort: 'strecke', name: 'Auf Eis absuchen', min: 3, wert: () => 'Etwas Raureif, sonst blank.' },
    protokoll: { ort: 'fahrzeuge', nur: kuppel, name: 'Protokoll der Klemmkraftmessung', min: 2, wert: () => 'Alle Fahrzeuge zwischen 96 und 103 % der Sollkraft.' },
    klemme: { ort: 'fahrzeuge', nur: kuppel, name: 'Gemeldetes Fahrzeug abstellen, Klemme prüfen', min: 8, wert: () => 'Klemmbacken sauber, beide Federpakete unversehrt.' },
    schiene: { ort: 'fahrzeuge', nur: kuppel, name: 'Messschiene in der Station ansehen', min: 3, wert: () => 'Blank und leichtgängig.' },
    tuerprot: { ort: 'fahrzeuge', nur: gondel, name: 'Protokoll der Türüberwachung', min: 2, wert: () => 'Alle Kabinen waren bei der Ausfahrt verriegelt.' },
    tuer: { ort: 'fahrzeuge', nur: gondel, name: 'Tür der gemeldeten Kabine ansehen', min: 5, wert: () => 'Schließt bündig und rastet hörbar ein.' },
    tuersch: { ort: 'fahrzeuge', nur: gondel, name: 'Näherungsschalter an der Ausfahrt messen', min: 4, wert: () => 'Abstand 4 mm. Die Lampe leuchtet bei jeder Kabine.' },
    topf: { ort: 'fahrzeuge', nur: schlepp, name: 'Federtöpfe der Gehänge prüfen', min: 5, wert: () => 'Alle Seile ziehen sich flott ein.' },
    windm: { ort: 'berg', name: 'Windmesser ansehen', min: 6, wert: () => 'Das Schalenkreuz dreht sich frei.' },
    windh: { ort: 'berg', name: 'Wind mit dem Handgerät messen', min: 4, wert: (z) => `${z.wind} km/h.` },
    halt: { ort: 'berg', name: 'Not-Halt-Taster ansehen', min: 3, wert: () => 'Der rote Pilz steht draußen, also nicht gedrückt.' },
    ende: { ort: 'berg', nur: schlepp, name: 'Endabschaltung am Ausstieg ansehen', min: 4, wert: () => 'Der Abschaltbügel steht in Ruhelage und federt zurück.' },
  };
  const TUN = {
    klemmefest: { ort: 'steuerung', name: 'Anschlussklemme nachziehen', min: 4, wahl: true, spiel: 'stell', p: { titel: 'Klemme festziehen', einheit: 'Nm', von: 0, soll: [1.1, 1.4], max: 2, bild: 'klemme', gang: .16, text: 'Schraubendreher im Kreis drehen. Zu fest reißt das Gewinde aus.' } },
    bruecke: { ort: 'steuerung', name: 'Sicherheitskreis überbrücken und weiterfahren', min: 2 },
    fuehler: { ort: 'antrieb', name: 'Temperaturfühler tauschen', min: 12, euro: 140, spiel: 'tausch', p: { titel: 'Fühler einbauen', teil: 'fuehler', schrauben: 1 } },
    filter: { ort: 'antrieb', name: 'Luftfilter des Motors tauschen', min: 8, euro: 95, spiel: 'tausch', p: { titel: 'Filtermatte einsetzen', teil: 'filter', schrauben: 2 } },
    bremse: { ort: 'antrieb', name: 'Luftspalt der Bremse einstellen', min: 10, spiel: 'stell', p: { titel: 'Bremse einstellen', einheit: 'mm', von: .1, soll: [.55, .65], max: 1.1, bild: 'bremse', gang: .055, text: 'Stellmutter im Kreis drehen, rechtsherum wird der Spalt größer.' } },
    motor: { ort: 'antrieb', name: 'Motor überholen lassen', min: 160, euro: 14000 },
    gfest: { ort: 'antrieb', name: 'Kupplung des Drehgebers festklemmen', min: 6, spiel: 'stell', p: { titel: 'Drehgeber klemmen', einheit: 'Nm', von: 0, soll: [3.6, 4.4], max: 6.5, bild: 'klemme', gang: .45, text: 'Schlüssel im Kreis drehen, bis die Kupplung sitzt.' } },
    scheibeneis: { ort: 'antrieb', name: 'Seilscheibe enteisen', min: 12, spiel: 'klopfen', p: { titel: 'Seilscheibe enteisen', bild: 'scheibe', n: 9 } },
    sicherung: { ort: 'antrieb', name: 'Hauptsicherung tauschen', min: 8, euro: 70, spiel: 'tausch', p: { titel: 'Sicherung einsetzen', teil: 'patrone', schrauben: 2 } },
    diesel: { ort: 'antrieb', name: 'Auf den Dieselantrieb umkuppeln', min: 18, euro: 150, spiel: 'zug', p: { titel: 'Kupplung einrücken', bild: 'wagen', soll: .68 } },
    deckel: { ort: 'antrieb', name: 'Getriebedeckel nachziehen', min: 6, spiel: 'stell', p: { titel: 'Deckelschrauben', einheit: 'Nm', von: 6, soll: [23, 27], max: 40, bild: 'klemme', gang: 2.4, text: 'Schlüssel im Kreis drehen. Zu fest drückt die Dichtung heraus.' } },
    goel: { ort: 'antrieb', name: 'Getriebeöl nachfüllen', min: 7, euro: 110 },
    lager: { ort: 'antrieb', name: 'Lager der schnellen Welle tauschen', min: 65, euro: 4800, spiel: 'tausch', p: { titel: 'Lager einbauen', teil: 'rolle', schrauben: 2 } },
    schlauch: { ort: 'spannung', name: 'Hydraulikschlauch tauschen', min: 16, euro: 260, spiel: 'tausch', p: { titel: 'Schlauch einbauen', teil: 'schlauch', schrauben: 2 } },
    oel: { ort: 'spannung', name: 'Öl nachfüllen und Druck aufpumpen', min: 7, euro: 60, spiel: 'pumpen', p: {} },
    setzen: { ort: 'spannung', name: 'Spannwagen nachsetzen', min: 22, spiel: 'zug', p: { titel: 'Spannwagen nachsetzen', bild: 'wagen', soll: .62 } },
    geber: { ort: 'spannung', name: 'Druckgeber tauschen', min: 9, euro: 240, spiel: 'tausch', p: { titel: 'Druckgeber einbauen', teil: 'geber', schrauben: 1 } },
    seilauf: { ort: 'strecke', name: 'Seil in die Rollen heben', min: 18, spiel: 'zug', p: { titel: 'Seil einheben', bild: 'seil', soll: .74 } },
    futter: { ort: 'strecke', name: 'Rollenfutter erneuern', min: 16, euro: 380, spiel: 'tausch', p: { titel: 'Neue Rolle einbauen', teil: 'rolle', schrauben: 2 } },
    stabneu: { ort: 'strecke', name: 'Bruchstab erneuern', min: 7, euro: 35, spiel: 'tausch', p: { titel: 'Bruchstab einsetzen', teil: 'stab', schrauben: 2 } },
    rolleis: { ort: 'strecke', name: 'Eis von den Rollen klopfen', min: 9, spiel: 'klopfen', p: { titel: 'Rollenbatterie enteisen', bild: 'rollen', n: 10 } },
    feder: { ort: 'fahrzeuge', nur: kuppel, name: 'Federpaket der Klemme tauschen', min: 20, euro: 900, spiel: 'tausch', p: { titel: 'Federpaket einbauen', teil: 'feder', schrauben: 2 } },
    schieneneis: { ort: 'fahrzeuge', nur: kuppel, name: 'Messschiene enteisen', min: 8, spiel: 'klopfen', p: { titel: 'Messschiene enteisen', bild: 'schiene', n: 8 } },
    tuereis: { ort: 'fahrzeuge', nur: gondel, name: 'Türführung enteisen', min: 7, spiel: 'klopfen', p: { titel: 'Türführung enteisen', bild: 'schiene', n: 8 } },
    tuerab: { ort: 'fahrzeuge', nur: gondel, name: 'Näherungsschalter einstellen', min: 7, spiel: 'stell', p: { titel: 'Schalter einstellen', einheit: 'mm', von: 11, soll: [3.5, 4.5], max: 14, bild: 'klemme', gang: .7, text: 'Linksherum rückt der Schalter näher an die Kabine.' } },
    topfneu: { ort: 'fahrzeuge', nur: schlepp, name: 'Bügel auswickeln, Federtopf tauschen', min: 16, euro: 620, spiel: 'tausch', p: { titel: 'Federtopf einbauen', teil: 'topf', schrauben: 2 } },
    windeis: { ort: 'berg', name: 'Windmesser enteisen', min: 9, spiel: 'klopfen', p: { titel: 'Windmesser enteisen', bild: 'wind', n: 6 } },
    haltaus: { ort: 'berg', name: 'Not-Halt entriegeln', min: 2 },
    endeis: { ort: 'berg', nur: schlepp, name: 'Endabschaltung enteisen', min: 7, spiel: 'klopfen', p: { titel: 'Abschaltbügel enteisen', bild: 'schiene', n: 7 } },
  };

  const KREIS = 'Sicherheitskreis offen';
  /* kette: Kontakt, an dem die 24 V enden. loes: alles davon muss erledigt sein. */
  const FALL = {
    stab: { meldung: (z) => `${KREIS}: Stütze ${z.st}`, kette: 'st', b: { stab: () => 'Der Bruchstab ist durchgeschlagen.', eis: () => 'Über den Rollen fehlt ein Eiszapfen, unten liegen die Brocken.' }, loes: ['stabneu'],
      warum: 'Der Bruchstab ist ein dünner Metallstab im Sicherheitskreis. Springt das Seil aus der Rolle, schlägt es ihn durch und die Bahn steht. Hier war es ein Eiszapfen, das Seil lag richtig. Ob das Seil liegt, muss man trotzdem an der Stütze ansehen, am Pult sehen beide Fälle gleich aus.' },
    seil: { meldung: (z) => `${KREIS}: Stütze ${z.st}`, kette: 'st', gesperrt: true, b: { lage: (z, l, g) => g.seilauf ? 'Das Seil liegt wieder in den Rollen.' : 'Das Seil liegt am Bordrand, neben der Rolle.', stab: (z, l, g) => g.stabneu ? 'Der neue Bruchstab ist ganz.' : 'Der Bruchstab ist durchgeschlagen.', rolle: (z, l, g) => g.futter ? 'Neue Rolle, dreht frei.' : 'Bei der dritten Rolle ist das Gummifutter auf einer Seite bis aufs Metall weg.' }, loes: ['seilauf', 'futter', 'stabneu'],
      warum: 'Einseitig abgelaufenes Futter führt das Seil nicht mehr, es wandert an den Bordrand und schlägt den Bruchstab durch. Nur das Seil einzuheben reicht nicht: Mit der alten Rolle liegt es bald wieder daneben. Und ohne neuen Bruchstab bleibt der Kreis offen.' },
    klemm: { meldung: () => KREIS, kette: 'zufall', b: {}, loes: ['klemmefest'],
      warum: 'Alle Sicherheitsschalter hängen hintereinander an 24 Volt. Ist einer offen, fehlt danach die Spannung. Wer in der Mitte zu messen beginnt, halbiert die Strecke jedes Mal und findet die Stelle mit drei Messungen. Hier war kein Schalter schuld, nur eine lose Klemme: Vibration lockert sie über die Saison.' },
    halt: { meldung: () => KREIS, kette: 'halt', b: { halt: () => 'Der rote Pilz ist eingedrückt. Daneben liegt ein Kinderhandschuh.' }, loes: ['haltaus'],
      warum: 'Die Spannung endete am Not-Halt der Bergstation. Dort hilft kein Schraubendreher: Der Taster rastet ein und muss vor Ort entriegelt werden, nachdem jemand nachgesehen hat, warum er gedrückt wurde.' },
    wind: { meldung: () => 'Windmessung unplausibel', kette: 'wind', b: { pult: (z, l) => `Motor ${z.warm} °C, Seilspannung ${z.bar} bar, Fahrt ${K(l.r.T.v)} m/s vor dem Halt, Wind 0 km/h seit 40 Minuten.`, windm: () => 'Das Schalenkreuz ist in einem Klumpen Raueis festgefroren.' }, loes: ['windeis'],
      warum: 'Null Wind auf einem Grat gibt es praktisch nie. Die Steuerung merkt das und hält an, weil sie ohne Messung einen Sturm nicht erkennen würde. Das Handgerät zeigt, dass es weht und das Gerät steht.' },
    pt: { meldung: (z) => `Motortemperatur ${z.heiss} °C, abgeschaltet`, b: { pult: (z) => `Motor ${z.heiss} °C, Seilspannung ${z.bar} bar, Wind ${z.wind} km/h.`, pt: (z) => `${Math.round(100 + .3908 * z.heiss)} Ω. Pt100: 0 °C sind 100 Ω, je Grad kommen 0,39 Ω dazu.` }, loes: ['fuehler'],
      warum: 'Das Pult rechnet den Widerstand in Grad um. Der Fühler meldete über 125 Grad, das Infrarot-Thermometer am Gehäuse nur gut 60. Der Motor war also kühl, der Fühler hatte durch Feuchtigkeit und einen Übergangswiderstand zu viel Ohm.' },
    filter: { meldung: (z) => `Motortemperatur ${z.heiss} °C, abgeschaltet`, b: { pult: (z) => `Motor ${z.heiss} °C, Seilspannung ${z.bar} bar, Wind ${z.wind} km/h.`, ir: (z) => `${z.heiss - 6} °C am Gehäuse.`, pt: (z) => `${Math.round(100 + .3908 * z.heiss)} Ω. Pt100: 0 °C sind 100 Ω, je Grad kommen 0,39 Ω dazu.`, luft: () => 'Kaum Luft. Das Blatt Papier bleibt hängen.' }, loes: ['filter'],
      warum: 'Der Motor war wirklich heiß, zog aber normalen Strom. Er musste also nicht mehr arbeiten als sonst, er wurde nur nicht gekühlt: Die Filtermatte war zu.' },
    bremse: { meldung: (z) => `Motortemperatur ${z.heiss} °C, abgeschaltet`, b: { pult: (z) => `Motor ${z.heiss} °C, Seilspannung ${z.bar} bar, Wind ${z.wind} km/h.`, ir: (z) => `${z.heiss - 5} °C am Gehäuse.`, pt: (z) => `${Math.round(100 + .3908 * z.heiss)} Ω. Pt100: 0 °C sind 100 Ω, je Grad kommen 0,39 Ω dazu.`, strom: (z) => `${Math.round(z.nenn * 1.31)} A. Nennstrom ist ${z.nenn} A.`, spalt: () => 'Links 0,60 mm, rechts 0,10 mm. Soll: 0,5 bis 0,7 mm.' }, loes: ['bremse'],
      warum: 'Heiß und zu viel Strom heißt: Etwas bremst. Rechts war der Luftspalt fast zu, der Belag schliff ständig an der Scheibe. Der Motor zog gegen die eigene Bremse.' },
    leck: { meldung: () => 'Seilspannung zu niedrig', b: { pult: (z, l, g) => `Motor ${z.warm} °C, Seilspannung ${g.oel ? z.bar : z.tief} bar, Wind ${z.wind} km/h.`, druck: (z, l, g) => g.oel ? (g.schlauch ? `${z.bar} bar. Soll: 115 bis 125 bar.` : `${z.bar} bar, sinkt aber zusehends.`) : `${z.tief} bar. Soll: 115 bis 125 bar.`, oelh: (z, l, g) => g.oel ? 'Zwischen Minimum und Maximum.' : 'Unter dem Minimum.', leitung: (z, l, g) => g.schlauch ? 'Der neue Schlauch ist trocken.' : 'Unter dem Druckschlauch steht eine ölige Lache.' }, loes: ['schlauch', 'oel'],
      warum: 'Der Spannzylinder hält das Seil straff. Wenig Druck, wenig Öl und eine Lache gehören zusammen: Der Schlauch war undicht. Nur aufzufüllen hätte bis zum Nachmittag gehalten.' },
    laengung: { meldung: () => 'Seilspannung zu niedrig', b: { pult: (z, l, g) => `Motor ${z.warm} °C, Seilspannung ${g.setzen ? z.bar : z.tief} bar, Wind ${z.wind} km/h.`, druck: (z, l, g) => g.setzen ? `${z.bar} bar. Soll: 115 bis 125 bar.` : `${z.tief} bar. Soll: 115 bis 125 bar.`, weg: (z, l, g) => g.setzen ? '48 % des Wegs ausgefahren.' : '100 %, der Spannwagen steht am Anschlag.' }, loes: ['setzen'],
      warum: 'Öl und Schläuche waren in Ordnung, aber der Spannwagen stand am Anschlag. Seile werden unter Last mit der Zeit länger. Ist der Weg aufgebraucht, kann der Zylinder nicht mehr nachziehen und man setzt den Wagen nach. Später wird das Seil gekürzt.' },
    geber: { meldung: () => 'Seilspannung zu niedrig', b: { pult: (z) => `Motor ${z.warm} °C, Seilspannung ${z.tief - 24} bar, Wind ${z.wind} km/h.` }, loes: ['geber'],
      warum: 'Zwei Messungen desselben Werts, zwei Ergebnisse: Das mechanische Manometer zeigte normalen Druck, das Pult viel zu wenig. Öl, Schläuche und Spannweg passten zum Manometer. Defekt war der elektrische Druckgeber.' },
    feder: { nur: kuppel, meldung: (z) => `Klemmkraft zu niedrig: Fahrzeug ${z.fz}`, b: { speicher: (z) => `Vier Einträge heute, jedes Mal Fahrzeug ${z.fz}.`, protokoll: (z) => `Fahrzeug ${z.fz}: 71, 70, 69, 68 %. Alle anderen zwischen 96 und 103 %.`, klemme: () => 'Eines der beiden Federpakete ist gebrochen.' }, loes: ['feder'],
      warum: 'Bei kuppelbaren Bahnen klemmt sich jedes Fahrzeug bei jeder Ausfahrt neu ans Seil, die Kraft wird jedes Mal gemessen. Immer dasselbe Fahrzeug mit fallenden Werten: Der Fehler fährt mit, also sitzt er in dieser Klemme.' },
    schiene: { nur: kuppel, meldung: (z) => `Klemmkraft zu niedrig: Fahrzeug ${z.fz}`, b: { speicher: (z) => `Fünf Einträge in 20 Minuten: Fahrzeug ${z.fz - 3}, ${z.fz - 2}, ${z.fz - 1}, ${z.fz}. Vorher nichts.`, protokoll: (z) => `Seit 20 Minuten alle Fahrzeuge zwischen 78 und 84 %, davor alle um 100 %.`, schiene: () => 'Festgetretener Schnee und Eis auf der Schiene.' }, loes: ['schieneneis'],
      warum: 'Wenn plötzlich alle Fahrzeuge hintereinander zu schwach messen, sind nicht alle Klemmen auf einmal kaputt. Falsch misst die eine Stelle, an der alle vorbeikommen: Eis auf der Messschiene.' },
    rutsch: { meldung: () => 'Abweichung zwischen Antrieb und Seil', b: { pult: (z, l) => `Motor ${z.warm} °C, Seilspannung ${z.bar} bar. Antriebsscheibe ${K(l.r.T.v)} m/s, Seil ${K(l.r.T.v * .72)} m/s.`, seilv: (z, l) => `Im Probelauf läuft das Seil mit ${K(l.r.T.v * .72)} m/s.` }, loes: ['scheibeneis'],
      warum: 'Die Scheibe drehte mit voller Fahrt, das Seil lief messbar langsamer. Es rutschte also wirklich durch: Eis im Futter der Seilscheibe nimmt ihm den Halt. Die Seilspannung war dabei in Ordnung.' },
    dreh: { meldung: () => 'Abweichung zwischen Antrieb und Seil', b: { pult: (z, l) => `Motor ${z.warm} °C, Seilspannung ${z.bar} bar. Antriebsscheibe ${K(l.r.T.v * .7)} m/s, Seil ${K(l.r.T.v)} m/s.` }, loes: ['gfest'],
      warum: 'Von Hand gemessen liefen Scheibe und Seil gleich schnell. Nur das Pult glaubte, die Scheibe sei langsamer. Dann stimmt der Drehgeber nicht: Seine kleine Kupplung rutschte auf der Welle.' },
    tuerspalt: { nur: gondel, meldung: (z) => `Tür nicht verriegelt: Kabine ${z.fz}`, b: { speicher: (z) => `Dreimal heute, jedes Mal Kabine ${z.fz}.`, tuerprot: (z) => `Kabine ${z.fz}: bei drei Ausfahrten offen. Alle anderen verriegelt.`, tuer: () => 'In der unteren Führung klemmt ein Eisbrocken. Ein Fingerbreit bleibt offen.' }, loes: ['tuereis'],
      warum: 'Immer dieselbe Kabine, also fährt der Fehler mit. Eis von den Skischuhen war in der Türführung festgefroren. Der Schalter an der Ausfahrt hat richtig gemeldet, die Tür war wirklich nicht zu.' },
    tuerschalt: { nur: gondel, meldung: (z) => `Tür nicht verriegelt: Kabine ${z.fz}`, b: { speicher: (z) => `Sechs Einträge in zehn Minuten: Kabine ${z.fz - 5} bis ${z.fz}, der Reihe nach.`, tuerprot: () => 'Seit zehn Minuten gilt jede Kabine an der Ausfahrt als offen, davor keine.', tuersch: () => 'Abstand 11 mm. Die Lampe bleibt dunkel. Soll: 4 mm.' }, loes: ['tuerab'],
      warum: 'Alle Kabinen nacheinander und die gemeldete Tür schließt tadellos: Dann liegt es an der Stelle, an der gemessen wird. Der Näherungsschalter hatte sich gelockert und sah die Verriegelung nicht mehr.' },
    phase: { meldung: () => 'Unterspannung, Antrieb gesperrt', b: { netz: () => 'L1 230 V, L2 231 V, L3 14 V.' }, loes: ['sicherung'],
      warum: 'Der Trafo lieferte alle drei Phasen, hinter den Sicherungen fehlte eine. Also lag der Fehler dazwischen. Auf zwei Phasen würde der Motor brummen, heiß werden und durchbrennen, darum sperrt die Steuerung.' },
    ausfall: { meldung: () => 'Unterspannung, Antrieb gesperrt', b: { netz: () => 'L1 0 V, L2 0 V, L3 0 V.', trafo: () => 'L1 0 V, L2 0 V, L3 0 V. Der Netzbetreiber meldet einen Baum in der Zuleitung.' }, loes: ['diesel'],
      warum: 'Schon am Trafo kam nichts an, die eigenen Sicherungen waren also unschuldig. Gegen einen Stromausfall hilft nur eine eigene Kraftquelle: Dafür steht der Diesel im Antriebsraum.' },
    oelmangel: { meldung: () => 'Getriebetemperatur zu hoch', b: { oelg: (z, l, g) => g.goel ? (g.deckel ? 'Stand in der Mitte des Schauglases, honigfarben. Am Deckel trocken.' : 'Stand in der Mitte. Am Deckel sickert schon wieder ein Tropfen.') : 'Stand unter der unteren Marke, sonst honigfarben. Am Deckel ein öliger Film.' }, loes: ['goel', 'deckel'],
      warum: 'Zu wenig Öl nimmt zu wenig Wärme mit. Das Öl war sauber und das Getriebe lief ruhig, es hatte also noch keinen Schaden. Verloren ging es am Deckel, darum gehören Nachfüllen und Nachziehen zusammen.' },
    lager: { meldung: () => 'Getriebetemperatur zu hoch', b: { oelg: () => 'Stand in der Mitte, aber grau und voll feiner Metallspäne.', hoer: () => 'Mahlen im Takt der schnellen Welle.' }, loes: ['lager'],
      warum: 'Genug Öl, aber Späne darin und ein Mahlen am Hörstab: Ein Wälzlager löst sich auf und reibt sich heiß. Neues Öl hätte nur die Spuren verwischt.' },
    endeis: { nur: schlepp, meldung: () => 'Endabschaltung Ausstieg ausgelöst', kette: 'ende', b: { ende: () => 'Der Abschaltbügel ist in ausgelenkter Stellung festgefroren.' }, loes: ['endeis'],
      warum: 'Die Endabschaltung hält den Lift an, wenn jemand den Ausstieg verpasst. Eingefroren bleibt sie ausgelöst, auch wenn niemand mehr daran hängt.' },
    topf: { nur: schlepp, meldung: () => 'Endabschaltung Ausstieg ausgelöst', kette: 'ende', b: { ende: () => 'Um den Abschaltbügel hat sich ein Schleppbügel samt Seil gewickelt.', topf: (z) => `Gehänge ${z.fz}: Das Seil bleibt draußen, die Feder ist gebrochen.` }, loes: ['topfneu'],
      warum: 'Nach dem Loslassen soll die Feder im Topf das Schleppseil einziehen. Ist sie gebrochen, pendelt der Bügel lang herum und fängt sich irgendwo. Den Bügel nur auszuwickeln hätte bis zur nächsten Runde gereicht.' },
  };
  const kontakte = (z, l) => ['Not-Halt Tal', 'Tür Antriebsraum', 'Überdrehzahl', `Stütze ${z.st}`, `Stütze ${z.st + 2}`, 'Windwächter', 'Not-Halt Berg', schlepp(l) ? 'Endabschaltung' : 'Einfahrt Berg'];

  function neu(l, S, zwang) {
    const zu = Object.keys(FALL).filter((k) => !FALL[k].nur || FALL[k].nur(l)), alt = S.letzte || [], w = Betrieb.wetterJetzt(S);
    let wahl = zu.filter((k) => !alt.includes(k) && !(w.temp > 1 && ['wind', 'schiene', 'rutsch', 'endeis', 'stab', 'tuerspalt'].includes(k)));
    if (!S.behoben && !alt.length) wahl = ['endeis', 'topf', 'filter'].filter((k) => zu.includes(k));   // sanfter Einstieg
    const f = zwang || wahl[Math.random() * wahl.length | 0] || 'klemm';
    S.letzte = [f, ...alt].slice(0, 6);
    const nenn = Math.round((60 + l.r.T.pph * .11 + l.r.hm * .35) / 10) * 10, st = Math.max(1, Math.min(l.r.stuetzen - 1, R(2, l.r.stuetzen)));
    const z = { st, warm: R(56, 68), heiss: R(124, 136), nenn, strom: Math.round(nenn * R(.86, .97, 2)), bar: R(117, 123), tief: R(82, 94), weg: R(38, 62), wind: Math.round(Betrieb.windJetzt(S, l.r.hb)), fz: R(6, 28), uhr: uhr(S.zeit) };
    const pos = { st: 3, wind: 5, halt: 6, ende: 7, zufall: R(1, 6) }[FALL[f].kette];
    return { art: 'panne', fall: f, z, um: S.zeit, bis: S.zeit, getan: {}, log: [], bruch: FALL[f].kette ? pos : 99, kosten: 0, umweg: 0, leer: false };
  }
  const uhr = (m) => `${m / 60 | 0}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
  const befund = (st, l, k) => { const F = FALL[st.fall], P = PRUEF[k]; return (F.b[k] && !(geloest(st) && F.b[k].length < 3) ? F.b[k] : P.wert)(st.z, l, st.getan); };
  const geloest = (st) => FALL[st.fall].loes.every((x) => st.getan[x]);
  const dauert = (st, S, min) => { st.bis = Math.max(st.bis, S.zeit) + min; };
  const meldung = (st, l) => FALL[st.fall].meldung(st.z, l);
  const istKreis = (st) => FALL[st.fall].kette !== undefined;
  const arbeiten = (l, ort, st) => Object.keys(TUN).filter((k) => TUN[k].ort === ort && (!TUN[k].nur || TUN[k].nur(l)) && (k !== 'bruecke' || istKreis(st)));
  const pruefungen = (l, ort) => Object.keys(PRUEF).filter((k) => PRUEF[k].ort === ort && (!PRUEF[k].nur || PRUEF[k].nur(l)));
  return { ORTE, PRUEF, TUN, FALL, neu, befund, geloest, dauert, meldung, istKreis, kontakte, arbeiten, pruefungen, uhr };
})();
