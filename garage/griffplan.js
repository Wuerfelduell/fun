/* Welcher Handgriff gehört zu welchem Teil?
   raus  nach dem Lösen der Schrauben       vor   bevor das Teil eingesetzt wird
   statt ersetzt das Einschieben im Bild    nach  wenn alles fest ist       tun  Arbeit ohne neues Teil
   Ein Eintrag ist [Spiel, Angaben], eine Liste davon oder eine Funktion (j, c, neu). Teile ohne Eintrag: Schrauben drehen, ziehen, schieben. */
(() => {
  const ROST = ['#8a4b26', '#a5673c', '#6e3b1e'], RUSS = ['#2b211a', '#3d2c1e', '#1d1814'], alt = (j) => 2026 - j.jahr;
  const eintreiben = ['gleich', { bild: 'ring', titel: 'Simmerring eintreiben', text: 'Der Ring muss gerade in den Sitz. Schlag abwechselnd links und rechts auf den Eintreiber und schau auf die Schräglage.', gut: 'Bündig und gerade. Der bleibt dicht.' }];
  const heran = { trick: 'Mit den Schrauben heranziehen', trickText: 'Die Welle hat das ganze Gewicht getragen. Mitnehmerscheibe verbogen, das rächt sich.' };
  const abclipsen = (j) => ['druck', { bild: 'clip', farbe: j.farbe, titel: 'Stoßstange ausclipsen', text: 'An der Seite hängt sie noch in Rastnasen. Zieh langsam nach außen, bis sie nachgibt.', fest: 'Zu fest! So reißen die Rastnasen ab.', taste: 'Keil hineindrücken', gut: 'Klack, klack, klack. Alle Nasen heil.' }];
  const richten = (namen) => (j) => ['spalt', { farbe: j.farbe, ...(namen && { namen }) }];
  /** Blech am Scharnier: raus mit oder ohne angezeichneten Umriss, danach zeigt sich am Spalt, wie gut es wieder sitzt */
  const scharniere = (key, namen) => ({ raus: ['scharnier', { phase: 'raus' }], statt: ['scharnier', { phase: 'rein' }], nach: (j, c) => ['spalt', { farbe: j.farbe, namen: namen(c), start: Blech.spaltstart(j, key), gut: 'Der Spalt ist rundherum gleich breit.' }] });
  const einblechen = (form) => ({ tun: [['rostschnitt', { form }], ['lochpunkt', { form }]] });
  const montier = (t, x) => ['naht', { stil: 'montier', pfad: 'M180 84A112 112 0 1 1 179.900 84Z', titel: t, text: x, gut: 'Der Wulst ist über dem Rand.' }];

  const lampe = (typ) => ({ statt: ['fassung', { typ }] }), geo = Elektrik.geo;
  /** Ohne Airbag im Plan gibt es auch keinen im Lenkrad */
  const lenkrad = (j, c) => { const a = !!Elektrik.platz(c, 'airbag'); return ['folge', { titel: 'Lenkrad abnehmen', text: a ? 'Vor dem Hebel sitzt der Airbag. Der hat eine Sprengkapsel und eigene Kondensatoren. Tipp die Schritte in der richtigen Reihenfolge an.' : 'Dieses Auto hat noch keinen Airbag. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Lenkrad ist unten, und du weißt, wie es wieder draufgehört.',
    schritte: ['Räder geradeaus, Zündung aus', 'Batterie abklemmen', ...(a ? ['10 Minuten warten', 'Airbag lösen, mit dem Polster nach oben ablegen'] : ['Hupenknopf abziehen']), 'Stellung vom Lenkrad markieren, Mutter lösen, abziehen'],
    nein: ['', 'Erst die Räder geradeaus und Zündung aus. Mit abgeklemmter Batterie kannst du die Lenkung nicht mehr entsperren.', ...(a ? ['Warten hilft erst, wenn die Batterie ab ist.', 'Seine Kondensatoren haben noch Ladung für eine Zündung. Batterie ab und warten!'] : ['Die Hupe hängt an Dauerplus. Erst Strom weg.']), 'Da ist noch etwas davor.'] }]; };

  /** Eingestellt wird auf der Messbühne. Sitzen die Messköpfe noch nicht an den Rädern, kommen sie zuerst. */
  const vermessen = (spiel) => (j) => [...(j.messkopf ? [] : [['einmessen', {}]]), spiel];

  const anlern = ['anlern', { titel: 'Fensterheber anlernen', text: 'Zieh die Taste hoch, bis die Scheibe oben ansteht. Dort zwei Sekunden halten, loslassen und noch einmal zwei Sekunden halten.', gut: 'Gelernt. Ein kurzer Tipp, und sie fährt von selbst zu.' }];
  const folie = ['naht', { stoff: 'butyl', pfad: Tuer.FOLIE, titel: 'Dichtfolie einkleben', text: 'Leg eine Raupe Butyl rundherum, ohne Lücke. Durch jede Lücke kommt beim nächsten Regen Wasser. Beginn am gelben Punkt.', schnell: 'Langsamer! Die Raupe reißt ab.', gut: 'Rundherum dicht.' }];

  // ---------- Scheibe und Wischer ----------
  const Sb = Scheibe, rundum = (c, d) => ({ pfad: Sb.umriss(c, d), vb: Sb.ausschnitt(c) });
  /** Links hinauf, oben hinüber und rechts hinunter: dort sitzt die Leiste */
  const leiste = (c) => { const [bw, tw, t, b] = Sb.FORM[c.id]; return { pfad: Sb.stueck(c, .5, tw + Math.hypot(bw - tw, b - t) - 14, -4.5), vb: Sb.ausschnitt(c) }; };
  /** Ein Stück Rahmen dort, wo der Fehler sitzt */
  const amRand = (j, c, lang) => ({ pfad: Sb.stueck(c, Sb.stelle(c, j), lang, -4), vb: Sb.ausschnitt(c) });
  const kugel = (rein) => ['druck', { bild: 'kugel', rein, dauer: 1.8, titel: rein ? 'Stange auf die Kugel drücken' : 'Stange von der Kugel hebeln', text: rein ? 'Setz die Pfanne gerade auf die Kugel und drück, bis sie einrastet. Ein Tropfen Fett hilft.' : 'Die Stange vom Gestänge sitzt mit einer Pfanne auf der Kugel der Motorkurbel. Setz den Hebel dicht daneben an und drück mit Gefühl.', fest: 'Zu fest! Die Pfanne ist aus Kunststoff und reißt am Rand ein.', taste: rein ? 'Aufdrücken' : 'Hebeln', gut: rein ? 'Klack. Sie sitzt und dreht sich leicht.' : 'Plopp, und die Pfanne ist heil.' }];

  /** Danach ist Luft in der Leitung: Bremse entlüften */
  const entlueften = (text) => ['pedal', { stoff: 'dot4', titel: 'Bremse entlüften', ...(text && { text }) }];

  // ---------- Schaltgetriebe: Wo etwas sitzt, hängt von der Bauart ab ----------
  const G = Getriebe, orte = (c, l) => l.map((q) => G.punkt(c, q)), zug = (c, l) => `M${orte(c, l).map((q) => q.map((z) => Math.round(z)).join(' ')).join('L')}Z`;
  /** Passhülsen an der Kupplungsglocke */
  const huelsen = (c) => [84, 330].map((y) => G.am(c, ...(G.laengs(c) ? G.punkt(c, [11.5, y]) : [11.5, y])));
  const abziehen = (was, gut) => ['druck', { bild: 'abzieher', titel: `${was} abziehen`, text: 'Setz die Arme hinter das Teil und dreh die Spindel mit Gefühl. Gezogen wird immer am Innenring, sonst laufen die Kugeln Dellen in die Bahn.', fest: 'Zu fest! Ein Arm rutscht ab und zieht eine Kerbe in die Welle.', taste: 'Spindel drehen', gut: gut || 'Ab, und die Welle ist glatt geblieben.' }];
  /** Planetensatz der Automatik auf seine Verzahnung schieben */
  const A = Automat, planeten = (id) => (j, c) => { const [x, y, w] = A.reihe(c, id); return ['passen', { punkte: [[x + w / 2, y]], ruhig: 1, titel: 'Planetensatz einsetzen', text: 'Sonnenrad, Planetenräder und Hohlrad müssen zugleich ineinandergreifen. Halt ihn ruhig in der Mitte, dann finden die Zähne von selbst.', gut: 'Alle Zähne greifen. Er dreht sich mit einem Finger.' }]; };
  const klopfen = (c, stelle, titel, text) => ['hammer', { punkt: G.punkt(c, stelle), schlaege: 4, titel, text, fest: 'Zu fest! Das Gehäuse ist aus Aluminium und reißt an den Schraubenlöchern.', gut: 'Der Spalt geht auf.' }];
  const raupe = (pfad, titel) => ['naht', { stoff: 'dicht', pfad, titel, text: 'Zieh eine dünne Raupe rundherum, an den Schraubenlöchern innen vorbei. Zu dick, und der Rest schwimmt später im Öl. Beginn am gelben Punkt.', gut: 'Rundherum dünn und gleichmäßig.' }];
  const synchron = (was) => ({ raus: ['seeger', {}], vor: ['folge', { bild: G.synbild, vb: '0 0 300 128', titel: `${was} zusammensetzen`, text: 'Alles auf der Werkbank vorbereiten, bevor es auf die Welle geht. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Die Muffe gleitet, und die Ringe rasten ein.',
    schritte: ['Nabe so in die Schiebemuffe setzen, dass die Marken fluchten', 'Drei Sperrstücke in die Nuten der Nabe legen', 'Federringe um 120° versetzt einhängen', 'Synchronringe ölen und auflegen'],
    nein: ['', 'Die Sperrstücke liegen zwischen Nabe und Muffe. Die gehören zuerst zusammen.', 'Die Federn drücken die Sperrstücke nach außen. Noch fehlen sie.', 'Der Ring greift mit seinen Aussparungen über die Sperrstücke. Die müssen vorher festsitzen.'] }], statt: ['seeger', { rein: 1 }] });
  const kupplluft = ['pedal', { stoff: 'dot4', titel: 'Kupplung entlüften', text: 'Kupplung und Bremse teilen sich die Flüssigkeit. Pedal treten, Nippel öffnen, Nippel schließen, erst dann das Pedal loslassen. So lang, bis keine Blasen mehr kommen.', gut: 'Keine Blasen mehr. Die Kupplung trennt auf den ersten Zentimetern.' }];
  /** Twingo: Ein Zahnsegment am Pedal nimmt den Leerweg selbst heraus */
  const selbststeller = ['folge', { titel: 'Kupplungsseil einhängen', text: 'Dieses Auto stellt sein Seil am Pedal selbst nach. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Das Zahnsegment hat den Leerweg herausgenommen.',
    schritte: ['Zahnsegment am Pedal zurückdrehen und festhalten', 'Seil am Pedal einhängen', 'Seil am Ausrückhebel einhängen', 'Pedal zehnmal ganz durchtreten'], nein: ['', 'Erst Luft schaffen, sonst ist das neue Seil zu kurz.', 'Das Seil läuft vom Pedal zum Getriebe. Oben zuerst.', 'Noch hängt das Seil nicht an beiden Enden.'] }];
  const schaltung = (c) => (c.id === 'golf2' || G.laengs(c) ? ['Schaltgestänge', 'das Gestänge', 'die Stange'] : ['Schaltseile', 'die Seile', 'die Seile']);

  /** Der Einsatzfilter hat einen O-Ring am Deckel, die Filterdose eine Gummidichtung am Rand */
  const filterring = (j, c) => { const p = teil('oel.flansch').wenn(c); return ['naht', { stil: 'oel', pfad: `M214 ${92 - (p ? 27 : 32)}A${p ? '27 27' : '32 32'} 0 1 1 213.900 ${92 - (p ? 27 : 32)}Z`, vb: '104 -18 220 220', titel: p ? 'Dichtung vom neuen Filter einölen' : 'Neuen O-Ring einölen', text: p ? 'Mit dem Finger frisches Öl auf den Gummiring streichen, rundherum. Trocken verdreht er sich beim Anziehen und reißt.' : 'Der alte O-Ring bleibt nie am Deckel. Zieh den neuen auf und streich ihn rundherum mit frischem Öl ein.', gut: p ? 'Rundherum benetzt. Angezogen wird er nur handfest und ein Stück weiter.' : 'Rundherum benetzt, er gleitet in seinen Sitz.' }]; };

  // ---------- Riemen und Ketten: Weg und Handgriff richten sich nach dem Motor ----------
  const hand = (c) => (Triebe.MOTOR[c.id].riemen || {}).hand, wen = (c, an) => (an === 'servo' ? ['Lenkhilfe', 'die Pumpe der Lenkhilfe'] : hand(c) === 'rolle' ? ['Spannrolle', 'die Spannrolle'] : ['Lichtmaschine', 'die Lichtmaschine']);
  const ablassen = (c, an) => ['druck', { bild: 'spanner', dauer: 1.8, an, titel: 'Riemen abnehmen', gut: 'Riemen ist unten. Merk dir den Verlauf!', ...(!hand(c) ? { text: 'Drück den Spanner mit dem Schlüssel gegen seine Feder und halt ihn. Dann rutscht der Riemen von den Scheiben.', fest: 'Der Spanner ist am Anschlag. Weiter, und die Feder bricht.', taste: 'Spanner drücken' }
    : hand(c) === 'rolle' ? { text: 'Hier spannt eine Rolle mit Stellschraube. Dreh sie langsam zurück, bis der Riemen lose ist.', fest: 'Zu fest! Das Feingewinde der Stellschraube ist schnell rund.', taste: 'Zurückdrehen' }
      : { text: `Dieser Motor hat keinen automatischen Spanner. Die Schrauben sind locker: Drück ${wen(c, an)[1]} zum Motor hin, bis der Riemen lose ist.`, fest: 'Zu viel! Das Montiereisen drückt sich ins Alugehäuse.', taste: 'Hebeln' }) }];
  const riemenauf = (weg) => (j, c) => ['naht', { stil: 'riemen', pfad: Triebe.auflegen(c, 'riemen', weg), titel: 'Riemen auflegen', text: Triebe.MOTOR[c.id].riemen[weg].includes('-') ? 'Führ den Riemen um alle Scheiben. Wo er mit den Rippen aufliegt, ist die Scheibe gerillt. Glatte Rollen berührt er mit dem Rücken.' : 'Führ den Riemen um alle Scheiben. Beginn am gelben Punkt.', gut: 'Alle Rillen sitzen.' }];
  const stramm = (c, an) => (hand(c) ? ['stramm', { was: wen(c, an)[0], wen: wen(c, an)[1] }] : null);
  const auflegen = (c, gruppe, weg, titel, text, gut) => ['naht', { stil: gruppe === 'kette' ? 'kette' : 'riemen', pfad: Triebe.auflegen(c, gruppe, weg, weg === 'weg' && gruppe === 'zahn'), titel, text, gut }];
  const marken = (wieder) => ['steuern', { titel: wieder ? 'Steuerzeiten neu einstellen' : 'Marken decken', wieder }], zweimal = ['zweimal', {}];
  /** Zahnriemen spannen, wie es dieser Motor braucht */
  const spannen = (c) => ({
    golf2: [['verdreh', {}]], twingo: [['verdreh', {}]],
    mx5: [['folge', { titel: 'Riemen von der Feder spannen lassen', text: 'Hier spannt niemand von Hand, das macht eine Feder. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Nur die Feder hat gespannt, genau so soll es sein.',
      schritte: ['Kurbelwelle fast zwei Umdrehungen rechts herum drehen', 'Schraube der Spannrolle lösen', 'Rolle loslassen, die Feder spannt', 'Schraube festziehen'], nein: ['', 'Erst drehen, damit sich der Riemen in alle Zähne setzt.', 'Die Rolle ist noch festgeschraubt.', 'So bleibt der Riemen lose. Die Feder hat noch nicht gespannt.'] }]],
    octavia: [['folge', { titel: 'Räder lockern, bevor man spannt', text: 'Bei diesem Diesel sitzen zwei Räder in Langlöchern. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'So verteilt sich die Spannung auf den ganzen Riemen.',
      schritte: ['Rad der Nockenwelle eine Vierteldrehung lockern', 'Rad der Hochdruckpumpe eine Vierteldrehung lockern', 'Spannrolle spannen und festziehen', 'Beide Räder festziehen'], nein: ['', 'Fang bei der Nockenwelle an.', 'Mit festen Rädern spannst du nur ein Stück vom Riemen. Dann läuft die Rolle bald an ihren Anschlag.', 'Erst spannen, dann festziehen.'] }], ['zeiger', {}]],
    ptcruiser: [['druck', { bild: 'spanner', punkt: Triebe.MOTOR.ptcruiser.zahn.arm, bleibt: 1, dauer: 1.6, titel: 'Spanner freigeben', text: 'Der Spanner ist mit einem Stift gesichert. Drück ihn gegen die Feder und halt ihn, dann lässt sich der Stift herausziehen.', fest: 'Zu weit! Er schlägt am Anschlag an.', taste: 'Spanner drücken', gut: 'Stift draußen. Ab jetzt hält die Feder den Riemen stramm.' }]],
  }[c.id] || [['zeiger', {}]]);

  const PLAN = {
    'rad.radlager': {
      raus: ['druck', { bild: 'presse', titel: 'Radlager auspressen', text: 'Pump die Presse langsam. Halt den Druck im grünen Bereich, bis das Lager aus dem Sitz rutscht.', fest: 'Zu viel Druck! Das Lager verkantet im Gehäuse.', gut: 'Raus, ohne den Sitz zu zerkratzen.' }],
      vor: ['druck', { bild: 'presse', rein: 1, titel: 'Neues Lager einpressen', text: 'Nur am Außenring drücken. Geht die Kraft über die Kugeln, ist das neue Lager schon vor dem ersten Kilometer kaputt.', fest: 'Zu schnell! Schief angesetzt reißt der Sitz aus.', gut: 'Sitzt satt und gerade.' }] },
    'rad.nabe': {
      raus: ['druck', { bild: 'abzieher', titel: 'Nabe abziehen', text: 'Dreh die Spindel mit Gefühl. Die Arme müssen gerade ziehen, sonst verbiegst du den Flansch.', fest: 'Zu fest! Ein Arm rutscht ab.', taste: 'Spindel drehen', gut: 'Ab, und gerade geblieben.' }],
      tun: ['wisch', { feld: [180, 212, 50, 16], farbe: ROST, titel: 'Anlagefläche blank bürsten', text: 'Schrubb mit der Drahtbürste, bis alles blank ist. Schon 0,05 mm Rost lassen die Scheibe taumeln.', gut: 'Blankes Metall, die Scheibe liegt plan an.' }] },
    'rad.scheibe': {
      raus: (j) => (alt(j) > 7 && !j.neu['rad.scheibe'] ? ['hammer', { punkt: [180, 108], schlaege: 4, titel: 'Festgerostete Scheibe lösen', text: 'Sie klebt an der Nabe. Kurze Schläge mit dem Kunststoffhammer, rundum. Halten hebt, loslassen schlägt zu.', fest: 'Zu fest! So schlägst du ins Radlager.' }] : null),
      tun: ['naht', { stil: 'stahl', pfad: 'M180 93A119 119 0 1 1 179.900 93Z', titel: 'Rostrand abdrehen', text: 'Führ den Stahl ruhig einmal um den Rand. Nur der Grat soll weg, nicht die Lauffläche.', schnell: 'Langsamer! Der Stahl rattert und macht Riefen.', duenn: 'An einigen Stellen gerattert. Da sind jetzt Riefen.', gut: 'Der Grat ist weg.' }] },
    'rad.belag': { vor: ['druck', { bild: 'kolben', titel: 'Bremskolben zurückstellen', text: 'Der Kolben muss zurück, damit die dicken neuen Beläge Platz haben. Drück langsam und schau auf den Behälter: Die Flüssigkeit steigt.', fest: 'Zu schnell! Bremsflüssigkeit läuft über, die frisst sofort den Lack.', lob: 'Schön langsam. Der Kolben wandert.', gut: 'Kolben ganz zurück, kein Tropfen daneben.' }] },
    'rad.sattel': { nach: (j, c, neu) => (neu ? entlueften() : null) },
    'hydr.hbz': { nach: entlueften('Im neuen Zylinder steht noch Luft, und beim Abnehmen ist die Flüssigkeit herausgelaufen. Druck aufbauen, Nippel öffnen, Nippel schließen, erst dann das Pedal loslassen.') }, 'hydr.schlauch': { nach: entlueften() },
    'hydr.behaelter': { tun: [['folge', { titel: 'Bremsflüssigkeit wechseln', text: 'Tipp die Schritte in der richtigen Reihenfolge an, das weiteste Rad zuerst.', gut: 'Vom weitesten zum nächsten Rad. Manche Hersteller schreiben eine andere Folge vor, also vorher nachschauen.',
      schritte: ['Alte Flüssigkeit aus dem Behälter saugen', 'Frisches DOT 4 bis MAX einfüllen', 'Hinten rechts durchspülen', 'Hinten links durchspülen', 'Vorn rechts durchspülen', 'Vorn links durchspülen'],
      nein: ['', 'Sonst mischst du frische Flüssigkeit mit alter.', 'Zuerst muss frische Flüssigkeit im Behälter sein.', 'Hinten rechts ist weiter weg.', 'Die Leitungen nach hinten sind länger.', 'Vorn rechts ist noch weiter weg.'] }], entlueften('Ein Helfer tritt, du öffnest. Druck aufbauen, Nippel öffnen, Nippel schließen, erst dann das Pedal loslassen. So lang, bis es klar und ohne Blasen kommt.')] },
    'reifen.reifen': {
      raus: montier('Reifen abziehen', 'Setz den Montierkopf am gelben Punkt an und fahr einmal um die Felge.'),
      statt: montier('Reifen aufziehen', 'Wulst einseifen und mit dem Montierkopf einmal rundherum. Der Wulst gegenüber muss im Tiefbett liegen.'),
      nach: [['luft', { titel: 'Reifen füllen' }], ['wucht', { titel: 'Rad auswuchten' }]],
      tun: ['wucht', { titel: 'Rad auswuchten' }] },
    'reifen.felge': { tun: ['wisch', { feld: [180, 196, 112, 97], n: 62, farbe: ['#8a8f8c', '#a59a86', '#6f5a45'], titel: 'Felgenhorn schleifen', text: 'Rundherum am Rand schleifen. Unter der Korrosion kriecht die Luft durch.', gut: 'Glatt. Hier liegt der Wulst wieder dicht an.' }] },

    'fahrwerk.querlenker': { tun: vermessen(['stellen', { arbeit: 'sturz' }]), raus: (j, c) => (c.jeep ? [] : ['hammer', { punkt: [130, 300], schlaege: 5, titel: 'Traggelenk lösen', text: 'Der Konus klemmt im Achsschenkel. Leichte Prellschläge seitlich auf das Auge, nicht auf das Gewinde. Halten hebt, loslassen schlägt zu.', fest: 'Zu fest! Das Gewinde vom Gelenk staucht sich, und der Achsschenkel ist aus Alu.', gut: 'Plopp, der Konus ist frei.' }]) },
    'fahrwerk.antrieb': { raus: ['hammer', { punkt: [144, 254], schlaege: 4, titel: 'Antriebswelle austreiben', text: 'Die Verzahnung sitzt fest in der Nabe. Leichte Schläge mit dem Kunststoffhammer aufs Wellenende. Halten hebt, loslassen schlägt zu.', fest: 'Zu fest! Das Gewinde am Wellenende pilzt auf.', gut: 'Die Welle rutscht aus der Nabe.' }] },
    'fahrwerk.spur': {
      raus: ['druck', { bild: 'gelenk', titel: 'Spurstangenkopf abdrücken', text: 'Mach langsam Druck, bis der Konus mit einem Knack aufgeht. So bleibt die Manschette ganz.', fest: 'Zu viel! Der Abdrücker rutscht und kneift die Manschette.', taste: 'Anziehen', gut: 'KNACK. Der Konus ist offen.' }],
      tun: vermessen(['spurdreh', {}]) },
    'fahrwerk.federbein': { tun: vermessen(['stellen', { arbeit: 'sturz' }]), vor: (j, c) => (c.jeep || c.id === 't4' ? [] : ['gleich', { bild: 'feder', titel: 'Feder spannen', text: 'Spann beide Spindeln gleichmäßig. Die Feder will mit fünf Zentnern auseinander, wenn eine Seite nachgibt, wird sie zum Geschoss.', gut: 'Gerade gespannt, das Domlager passt drauf.' }]) },
    'lenkung.traeger': { tun: vermessen(['stellen', { arbeit: 'sturz' }]) }, 'lenkung.getriebe': { tun: ['druckstueck', {}] }, 'lenkung.schub': { tun: vermessen(['schubdreh', {}]) },
    'lenkung.lenkrad': { raus: lenkrad, tun: ['zahnsetz', {}] },
    'hachse.spurlenker': { tun: vermessen(['stellen', { arbeit: 'hspur' }]) }, 'hachse.federlenker': { tun: vermessen(['stellen', { arbeit: 'hsturz' }]) }, 'hachse.zapfen': { tun: ['keilwahl', {}] },

    'motor.drossel': { tun: (j, c) => ['wisch', { feld: [...Motorbau.drosselort(c), 24], n: 34, farbe: RUSS, titel: 'Drosselklappe reinigen', text: 'Der Ölkohlerand hält die Klappe einen Hauch offen. Wisch alles weg, danach wird sie neu angelernt.', gut: 'Blitzblank. Die Klappe schließt wieder satt.' }] },
    'motor.map': { tun: ['wisch', { bild: Motorbau.BILD.drucksensor, tropfen: 1, feld: [150, 112, 30], n: 26, farbe: ['#1a1512', '#2b211a'], titel: 'Öffnung spülen', text: 'Sprüh Reiniger in die Öffnung und tupf den schwarzen Schlamm heraus. Nie mit einem Draht hineinstochern, innen ist eine Haut so dünn wie Folie.', gut: 'Die Öffnung ist frei.' }] },
    'motor.saugrohr': { tun: ['wisch', { bild: Motorbau.BILD.flansch, feld: [150, 110, 132, 0, .32], n: 40, farbe: ['#54402a', '#7f6a52', '#2b211a'], titel: 'Alte Dichtung abkratzen', text: 'Der Flansch muss blank sein, dann hält die neue Dichtung. Wisch alles weg.', gut: 'Blank. Die neue Dichtung liegt in ihrer Nut.' }] },
    'motor.vergaser': { tun: [['wisch', { bild: Motorbau.BILD.duesen, tropfen: 1, feld: [150, 108, 128, 0, .62], n: 50, farbe: ['#8a5a2a', '#a06a30', '#6b4420'], titel: 'Düsen auswaschen', text: 'Alter Sprit wird zu Harz. Sprüh alle Teile ein und wisch sie sauber. Düsen bläst man aus, man bohrt nie darin herum.', gut: 'Durch jede Düse sieht man Licht.' }], ['leerlauf', {}]] },
    'motor.verteiler': { tun: ['zuendzeit', {}] },
    'motor.kanal': { tun: ['strahlen', {}] },
    'motor.zkabel': { statt: ['zuendfolge', {}] },
    'motor.nwsensor': { vor: (j, c) => (c.id === 'mx5' ? ['folge', { titel: 'Winkelsensor einsetzen', text: 'Er dreht mit der Nockenwelle mit, und seine Stellung bestimmt die Zündung. Tipp die Schritte in der richtigen Reihenfolge an.', schritte: ['Dichtring einölen', 'Nase und Nut zueinander drehen', 'Bis zum Anschlag hineinschieben', 'Auf den alten Strich verdrehen'], nein: ['Der Ring ist schon drin.', 'Trocken wird der Ring beim Hineinschieben gequetscht.', 'So trifft die Nase die Nut nicht. Mit Gewalt bricht sie.', 'Verdrehen kann man ihn erst, wenn er sitzt.'], gut: 'Sitzt, und der Strich passt. Prüf die Zündung zur Sicherheit mit dem Blitz.' }] : null) },
    ...Object.fromEntries(Zylinder.bis(8).map((n) => [`motor.kerze${n}`, { raus: (j, c) => (c.id === 'mustang' && !Object.keys(j.blick).some((k) => /^motor\.kerze/.test(k)) ? ['folge', { titel: 'Festgebackene Kerze lösen', text: 'Diese Kerzen sind aus zwei Teilen und reißen gern ab. Die untere Hälfte bleibt dann im Kopf stecken. Tipp die Schritte in der richtigen Reihenfolge an.', schritte: ['Motor ganz abkühlen lassen', 'Eine Achtelumdrehung lösen', 'Rostlöser in den Schacht sprühen', 'Eine Viertelstunde warten', 'Langsam vor und zurück herausdrehen'], nein: ['Er ist schon kalt.', 'Heiß reißt sie sofort.', 'Der Rostlöser kommt erst hinunter, wenn ein Spalt offen ist.', 'Warten bringt erst etwas, wenn der Rostlöser drin ist.', 'So reißt sie ab. Die Ölkohle hält sie noch fest.'], gut: 'Ganz heraus, in einem Stück. Die anderen gehen genauso.' }] : null) }])),
    'motor.lmm': { tun: (j, c) => ['wisch', { feld: [300, Motorbau.plan(c).A.y(88), 22], tabu: 34, n: 26, farbe: ['#5f5546', '#7a705e'], titel: 'Hitzdraht spülen', text: 'Sprüh von allen Seiten auf den Draht, aber komm nie in den roten Kreis. Der Draht ist dünner als ein Haar.', gut: 'Sauber, ohne ihn zu berühren.' }] },

    'motor.luftfilter': { vor: (j, c) => ['wisch', { feld: Motorbau.B(c).sprit === 'vergaser' ? [139, 62, 46] : [303, Motorbau.plan(c).A.y(37), 44, 0, .42], ohne: 1, n: 26, farbe: ['#8a7a5a', '#6b5a3c', '#4a5a34'], titel: 'Filterkasten auswischen', text: 'Laub und Sand liegen noch im Kasten. Was hier bleibt, saugt der Motor an.', gut: 'Sauber. Der neue Filter liegt rundum an.' }] },

    'luft.pollen': { statt: ['pfeil', { titel: 'Pollenfilter einsetzen' }] },
    'luft.verdampfer': { tun: ['wisch', { feld: [219, 230, 13, 0, 5.2], n: 36, farbe: ['#4a5236', '#5d6444', '#39422c'], titel: 'Verdampfer einschäumen', text: 'Führ die Sonde über alle Lamellen, von oben bis unten. Der Schaum löst den Film und läuft mit ihm durch den Ablauf hinaus.', gut: 'Überall Schaum. Eine Viertelstunde einwirken lassen, dann trocken blasen.' }] },
    'luft.ablauf': { tun: ['naht', { stil: 'draht', pfad: 'M66 350H196Q218 350 218 330V316', titel: 'Ablauf durchstoßen', text: 'Schieb den Draht von unten durch den Schlauch bis hinauf ins Gehäuse. Beginn am gelben Punkt.', gut: 'Ein Schwall Wasser, dann läuft es von selbst.' }] },
    'luft.geblaese': { tun: ['wisch', { feld: [146, 218, 32], n: 30, farbe: ['#8a5a2a', '#a5652a', '#6b5a3c'], titel: 'Lüfterrad ausputzen', text: 'Laub und Staub zwischen den Schaufeln herausholen. Eine einzige verklebte Schaufel macht eine Unwucht.', gut: 'Alle Schaufeln sind frei.' }] },

    'strom.masse': { tun: ['wisch', { feld: [60, 266, 22], n: 22, farbe: ['#8a5a36', '#6f9a7a', '#a5673c'], titel: 'Massepunkt blank machen', text: 'Rost und Grünspan leiten nicht. Schrubb, bis blankes Metall glänzt.', gut: 'Blank. Jetzt fließt der Strom wieder zurück.' }] },
    'strom.birne': { statt: ['birne', { titel: 'H7 einsetzen' }] }, 'strom.blinkv': lampe(4),
    'strom.scheinwerfer': { nach: ['licht', { titel: 'Scheinwerfer einstellen' }] },

    'leucht.lampe1': lampe(1), 'leucht.lampe2': lampe(2), 'leucht.lampe3': lampe(3), 'leucht.lampe4': lampe(4), 'sich.hebel': { raus: lenkrad },
    'leucht.masse': { tun: (j, c) => ['wisch', { feld: [...geo(c).masse, 21], n: 22, farbe: ['#8a5a36', '#a5673c', '#6e3b1e'], titel: 'Massepunkt blank machen', text: 'Rost leitet nicht. Schrubb Öse und Blech blank, danach kommt Fett drauf, damit es so bleibt.', gut: 'Blank. Jetzt findet der Strom nach Hause.' }] },
    'leucht.traeger': { tun: (j, c) => { const q = geo(c).k[4]; return ['wisch', { feld: [q.x + q.w / 2, q.y + q.h / 2, 25], n: 26, farbe: ['#6f9a7a', '#5b8a6a', '#8a7a52'], titel: 'Kontakte blank machen', text: 'Grünspan am Blinkerkontakt. Mit der kleinen Bürste herunter damit, dann den Kontakt ein wenig aufbiegen.', gut: 'Kupfer glänzt, und der Kontakt federt wieder.' }]; } },
    'leucht.kabel': { tun: ['kabel', { titel: 'Kabelstrang flicken', gut: 'Alle Adern verbunden und dicht verschrumpft.' }] },
    'leucht.tuelle': { tun: ['kabel', { n: 3, titel: 'Gebrochene Adern flicken', gut: 'Verbunden und dicht. Die Tülle kommt wieder drüber.' }] },

    'tuerin.verkl': {
      raus: ['clips', { titel: 'Verkleidung ausclipsen', text: 'Ringsum sitzen Clips. Schau auf den Spalt: Wo er schmal ist, hält einer. Setz den Keil dort an und heble.', gut: 'Ab, und alle Clips sind heil.' }],
      statt: ['clips', { rein: 1, titel: 'Verkleidung einclipsen', text: 'Drück sie an jedem Clip mit dem Handballen fest, bis es klackt.', gut: 'Sitzt rundum.' }] },
    'tuerin.kurbel': { raus: ['klammer', { titel: 'Federklammer lösen', text: 'Hinter der Kurbel sitzt eine Federklammer. Zieh den Lappen dahinter hin und her, bis sie herausspringt. Dann schnell sein!' }] },
    'tuerin.schalter': { tun: anlern }, 'tuerin.motor': { nach: (j, c, neu) => (neu && Tuer.automatik(c) ? anlern : null) },
    'tuerin.folie': { statt: folie, tun: folie },
    'tuerin.fuehr': { tun: (j, c) => ['wisch', { feld: c && /mini|mustang|mx5|p911|model3/.test(c.id) ? [70, 268, 14, 0, 5.4] : [42, 104, 14, 0, 4.4], n: 30, farbe: ['#8a7448', '#6f6248', '#a5936a'], titel: 'Führung reinigen', text: 'Reib den Sand aus der ganzen Führung. Danach kommt Silikonspray hinein.', gut: 'Sauber und wieder rutschig.' }] },
    'tuerin.heber': { statt: (j, c) => ['passen', { punkte: Tuer.schienen(c).flatMap((x) => [[x, 200], [x, 340]]), titel: 'Heber durch die Öffnung fädeln', text: 'Schieb ihn schräg durch das Loch im Blech, bis alle Gewinde über den Löchern stehen.', gut: 'Klack. Alle Löcher stehen übereinander.' }] },
    'tuerin.glas': { statt: (j, c) => ['passen', { punkte: Tuer.schienen(c).map((x) => [x, 217]), titel: 'Scheibe einsetzen', text: 'Lass sie von oben in die Führungen gleiten, bis sie auf dem Mitnehmer steht.', gut: 'Steht gerade in den Führungen.' }] },
    'tuerin.kabel': { tun: ['kabel', { titel: 'Adern in der Tülle flicken', gut: 'Alle Adern verbunden und dicht verschrumpft.' }] },

    'glas.frontscheibe': {
      raus: (j, c) => (Sb.gummi(c) ? ['naht', { stil: 'montier', ...rundum(c, 2), titel: 'Scheibe aus dem Gummi lösen', text: 'Fahr innen mit dem flachen Keil rundherum und drück die Lippe vom Gummi über das Blech. Einer hält außen die Scheibe. Beginn am gelben Punkt.', gut: 'Sie kippt heraus, ganz ohne Messer.' }] : ['schnitt', {}]),
      vor: (j, c) => (Sb.gummi(c) ? ['naht', { stil: 'draht', ...rundum(c, -3), titel: 'Schnur in die Nut legen', text: 'Leg eine Schnur in die Nut vom Gummi, einmal rundherum. Unten in der Mitte hängen beide Enden nach innen. Beginn am gelben Punkt.', gut: 'Liegt überall in der Nut.' }] : [['abziehen', {}], ['grundieren', {}], ['raupe', {}]]),
      statt: (j, c, neu) => (Sb.gummi(c) ? ['naht', { stil: 'riemen', ...rundum(c, -2), titel: 'Scheibe mit der Schnur einziehen', text: 'Einer drückt von außen, du ziehst innen langsam an der Schnur. Sie hebt die Lippe vom Gummi Stück für Stück über das Blech. Beginn am gelben Punkt.', gut: 'Die Lippe liegt rundherum innen über dem Blech.' }] : ['einsetzen', { neuteil: !!neu }]),
      tun: ['harz', {}] },
    'glas.gummi': { statt: (j, c) => ['naht', { stil: 'riemen', ...rundum(c, -2), titel: 'Gummi einpassen', text: 'Fang unten in der Mitte an und zieh ihn über jede Ecke. In den Ecken darf er nicht spannen, sonst rinnt es genau dort.', gut: 'Liegt in allen vier Ecken satt an.' }] },
    'glas.kleber': { tun: (j, c) => [['naht', { stil: 'stahl', ...amRand(j, c, 34), titel: 'Loses Stück herausschneiden', text: 'Schneid den alten Kleber hier bis auf festen Grund heraus. Beginn am gelben Punkt.', schnell: 'Langsamer! So rutscht das Messer in den Lack.', duenn: 'Ein paar lose Reste sind noch drin.', gut: 'Nur noch fester Kleber.' }], ['naht', { ...amRand(j, c, 46), titel: 'Frischen Kleber hineinlegen', text: 'Fang vor der Lücke an und hör erst dahinter auf. So greift das neue Stück über das alte.', schnell: 'Langsamer! Die Raupe reißt ab.', duenn: 'Stellenweise ist sie dünn. Glatt gestrichen reicht es noch.', gut: 'Bündig und ohne Loch.' }]] },
    'glas.rahmen': { tun: (j, c) => { const s = Sb.stelle(c, j), [x, y] = Sb.punkt(c, s, 3); return [['wisch', { feld: [x, y, 24], n: 28, farbe: ROST, titel: 'Rost wegschleifen', text: 'Alles Braune muss weg, auch das, was unter den Lack gekrochen ist. Bis es überall silbern glänzt.', gut: 'Blankes Blech.' }], ['naht', { stil: 'stahl', ...amRand(j, c, 34), titel: 'Zweimal grundieren', text: 'Zieh den Pinsel langsam über das blanke Blech. Dieser Grund lässt kein Wasser durch, einfacher Rostschutz schon. Beginn am gelben Punkt.', schnell: 'Langsamer! So deckt die Farbe nicht.', duenn: 'Ein paar Stellen schimmern noch durch.', gut: 'Dicht und glatt.' }]]; } },
    'glas.leiste': {
      raus: (j, c) => ['naht', { stil: 'montier', ...leiste(c), titel: Sb.gummi(c) ? 'Zierkeder herausziehen' : 'Leiste abziehen', text: 'Heb sie an einem Ende an und zieh sie rundherum flach ab. Wer steil zieht, knickt sie. Beginn am gelben Punkt.', gut: 'Ab, und nirgends geknickt.' }],
      statt: (j, c) => ['naht', { stil: 'riemen', ...leiste(c), titel: Sb.gummi(c) ? 'Zierkeder einziehen' : 'Leiste eindrücken', text: 'Drück sie mit dem Daumen Stück für Stück in ihre Nut. Beginn am gelben Punkt.', gut: 'Liegt überall bündig.' }] },
    'glas.fenster': { tun: ['wisch', { bild: Sb.fensterbild, tropfen: 1, feld: [150, 112, 74, 0, .7], n: 34, farbe: ['#eef1ea', '#dfe6df', '#f6f8f2'], titel: 'Glas vor der Kamera putzen', text: 'Der graue Film kommt aus dem Kunststoff im Auto. Wisch ihn mit einem weichen Tuch weg. Die Linse selbst nie berühren.', gut: 'Klar bis zum Rand.' }] },
    'glas.sensor': { statt: ['kissen', { titel: 'Regensensor andrücken' }], tun: ['kissen', {}] },
    'glas.kamera': { tun: ['tafel', {}] },
    'glas.ablauf': { tun: ['wisch', { feld: [38, 290, 27, 0, .8], n: 30, farbe: ['#6b5a2c', '#a5652a', '#8a6a2a', '#4a5236'], titel: 'Laub herausholen', text: 'Hol alles mit der Hand heraus, bis man das Loch sieht. Danach mit der Kanne nachspülen.', gut: 'Es gurgelt, und hinter dem Rad läuft es heraus.' }] },
    'glas.gestaenge': { tun: [['wisch', { bild: Sb.wellenbild, feld: [150, 112, 100, 0, .2], n: 34, farbe: ROST, titel: 'Welle blank schmirgeln', text: 'Die Welle ist aus ihrer Buchse gezogen. Schmirgle den Rost rundherum ab, bis sie silbern glänzt.', gut: 'Glatt wie neu.' }], ['naht', { stil: 'oel', bild: Sb.wellenbild, vb: '0 0 300 220', pfad: 'M52 112H248', titel: 'Welle fetten', text: 'Zieh das Fett dünn über die ganze Welle. Beginn am gelben Punkt.', gut: 'Sie gleitet in die Buchse und dreht sich mit zwei Fingern.' }]] },
    'glas.wmotor': { raus: kugel(0), nach: kugel(1), vor: (j, c, neu) => (neu ? ['folge', { bild: Sb.motorbild, vb: '0 0 300 128', titel: 'Motor in Ruhestellung bringen', text: 'Die Kurbel gehört in genau einer Stellung auf den Motor, sonst laufen die Wischer später über den Rand. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Er steht dort, wo die Wischer unten sind.',
      schritte: ['Neuen Motor am Stecker anschließen', 'Wischer einschalten und kurz laufen lassen', 'Ausschalten, bis er von selbst stehen bleibt', 'Erst jetzt die Kurbel aufsetzen und festziehen'], nein: ['', 'Ohne Strom rührt er sich nicht.', 'Er ist noch gar nicht gelaufen.', 'Niemand weiß noch, wo er stehen bleibt. Die Kurbel säße irgendwo.'] }] : null) },
    'glas.windlauf': { raus: ['druck', { bild: 'clip', farbe: '#39434a', dauer: 1.8, titel: 'Abdeckung ausclipsen', text: 'Sie steckt unter dem Rand der Scheibe in einer Nut. Zieh sie langsam nach vorn, bis eine Nase nach der anderen nachgibt.', fest: 'Zu fest! Alter Kunststoff bricht wie Keks.', taste: 'Keil hineindrücken', gut: 'Ab, in einem Stück.' }] },
    'glas.duese': { tun: ['strahl', {}] },
    'glas.arme': {
      raus: (j) => (alt(j) > 14 ? ['druck', { bild: 'abzieher', dauer: 1.8, titel: 'Arm vom Konus ziehen', text: 'Nach so vielen Wintern klebt der Arm auf seiner Welle. Setz den kleinen Abzieher an und dreh mit Gefühl.', fest: 'Zu fest! Der Arm ist aus Druckguss und bricht.', taste: 'Spindel drehen', gut: 'Knack, und er ist lose.' }] : null),
      statt: ['armwinkel', { phase: 'lage' }], tun: [['armwinkel', { phase: 'lage' }], ['armwinkel', { phase: 'lippe' }]] },
    'glas.blaetter': { tun: (j, c) => { const [, , t, b] = Sb.FORM[c.id]; return ['wisch', { feld: [180, (t + b) / 2 + 4, 112, 0, .46], n: 50, tropfen: 1, farbe: ['#eef3ee', '#e2ebe6', '#f7faf5'], titel: 'Scheibe und Lippen entfetten', text: 'Reib den Wachsfilm mit viel Reiniger herunter, bis das Wasser nicht mehr abperlt. Dann noch einmal mit dem Tuch über beide Lippen.', gut: 'Das Wasser läuft jetzt als glatter Film.' }]; } },

    'oel.filter': { vor: (j, c, neu) => (neu ? filterring(j, c) : null) },
    'oel.ablass': { tun: ['ringwahl', { titel: 'Dichtring aussuchen' }] },
    'oel.gewinde': { tun: ['schneiden', { titel: 'Gewindeeinsatz setzen', text: 'Dreh den Gewindeschneider mit dem Finger rechts herum hinein. Steigt die Kraft, dreh ein Stück zurück, damit der Span bricht.' }] },
    'oel.flansch': { tun: ['wisch', { feld: [214, 92, 28, 12], n: 26, farbe: ['#1b1f21', '#3a2a18', '#54402a'], titel: 'Filterflansch reinigen', text: 'Wisch die Dichtfläche rundherum ab und fühl mit dem Finger nach, ob noch etwas klebt.', gut: 'Blankes Metall, kein Gummi mehr.' }] },
    'oel.lager': { vor: (j, c, neu) => (neu ? ['quetsch', { titel: 'Lagerspiel messen', text: 'Ein Messfaden kommt auf den Zapfen. Deckel mit Drehmoment festziehen, wieder abnehmen und schauen, wie breit er gequetscht ist.' }] : null) },
    'oel.simmer': { statt: eintreiben }, 'kupplung.kwring': { statt: eintreiben },
    'oel.wanne': {
      statt: [['naht', { stoff: 'dicht', pfad: 'M196 132H284Q295 132 295 143V287Q295 311 271 311H121Q97 311 97 287V143Q97 132 108 132H190', titel: 'Dichtmasse auftragen', text: 'Zieh eine gleichmäßige Raupe, innen an den Schraubenlöchern vorbei. Beginn am gelben Punkt.', gut: 'Eine Raupe wie aus der Maschine.' }],
        ['passen', { punkte: [[106, 140], [286, 280]], leicht: 1, titel: 'Ölwanne ansetzen', text: 'Gerade hinaufführen und ruhig halten, bis die Löcher fluchten. Wer schiebt, verschmiert die Dichtmasse.', gut: 'Sitzt. Kein Schieben, kein Schmieren.' }]],
      tun: ['wisch', { feld: [196, 216, 82, 0, .75], n: 54, farbe: ['#1d1814', '#3a2a18', '#54402a'], titel: 'Ölsieb und Wanne auswaschen', text: 'Der Schlamm muss restlos raus, sonst setzt er das Sieb sofort wieder zu.', gut: 'Man könnte daraus essen. Theoretisch.' }] },

    'riemen.riemen': { raus: (j, c) => ablassen(c), statt: riemenauf('weg'), nach: (j, c) => stramm(c), tun: (j, c) => stramm(c) },
    'riemen.riemen2': { raus: (j, c) => ablassen(c, 'servo'), statt: riemenauf('weg2'), nach: (j, c) => stramm(c, 'servo'), tun: (j, c) => stramm(c, 'servo') },
    'riemen.lima': { tun: ['scheiben', { titel: 'Lichtmaschine ausrichten' }] },
    'zahn.nockenrad': { raus: ['druck', { bild: 'abzieher', titel: 'Nockenwellenrad abziehen', text: 'Langsam die Spindel drehen. Das Rad sitzt auf einem Konus und kommt mit einem Ruck.', fest: 'Zu fest! So brechen die Speichen.', taste: 'Spindel drehen', gut: 'Ab, ohne einen Zahn zu verlieren.' }] },
    'zahn.nwring': { statt: eintreiben },
    'zahn.zriemen': { vor: marken(), statt: (j, c) => auflegen(c, 'zahn', 'weg', 'Zahnriemen auflegen', 'Fang an der Kurbelwelle an und führ ihn zuerst über die gezogene Seite. Dort muss er straff liegen, die Spannrolle kommt zuletzt.', 'Alle Zähne greifen.'), nach: (j, c) => [...spannen(c), zweimal], tun: (j, c) => [marken(1), ...spannen(c), zweimal] },
    'zahn.zriemen2': { vor: (j, c) => (c.id === 't4' ? marken() : null), statt: (j, c) => auflegen(c, 'zahn', 'weg2', teil('zahn.zriemen2').nenn(c).replace('Zahnriemen', 'Riemen') + ' auflegen', 'Ein kurzer Riemen, aber er muss genauso sitzen. Beginn am gelben Punkt.', 'Alle Zähne greifen.'), nach: (j, c) => (c.id === 't4' ? zweimal : null), tun: [marken(1), zweimal] },
    'zahn.zspanner': { tun: (j, c) => [...spannen(c), zweimal] },
    'kette.kette': { vor: marken(), statt: (j, c) => { const t = Triebe.MOTOR[c.id].kette, l = ['weg3', 'weg2', 'weg'].filter((w) => t[w] && !(w === 'weg2' && t.agl)); return l.map((w, i) => auflegen(c, 'kette', w, l.length > 1 ? `Kette ${i + 1} von ${l.length} auflegen` : 'Kette auflegen', 'Die farbigen Glieder gehören auf die Marken der Räder. Beginn am gelben Punkt.', 'Liegt auf.')); }, nach: (j, c) => (Triebe.MOTOR[c.id].kette.sp ? null : zweimal), tun: [marken(1), zweimal] },
    'kette.spanner': { vor: ['druck', { bild: 'kspanner', titel: 'Spannerkolben zurückdrücken', text: 'Im Kolben steht Öl, und innen sitzt eine Raste. Drück ihn langsam hinein, bis der Sperrstift durch das Loch passt.', fest: 'Zu schnell! Das Öl kann nicht heraus, und der Kolben verkantet.', lob: 'Das Öl drückt sich heraus. Weiter so.', gut: 'Stift steckt. Erst wenn alles liegt, wird er gezogen.' }], nach: zweimal },
    'kette.deckel': { statt: (j, c) => ['naht', { stoff: 'dicht', pfad: Triebe.zug(Triebe.deckelrand(c, 9)), titel: 'Steuerdeckel abdichten', text: 'Zieh die Raupe in einem Zug, ohne Pause und ohne Lücke. Beginn am gelben Punkt.', gut: 'Lückenlos.' }] },

    'kuehl.thermostat': { statt: ['lage', { titel: 'Thermostat ausrichten', text: 'Das kleine Entlüftungsventil (gelb) muss nach oben zeigen. Sonst bleibt eine Luftblase hinter dem Thermostat, und er öffnet zu spät. Dreh es mit dem Finger.' }] },

    'abgas.flex': {
      raus: [['naht', { stil: 'stahl', pfad: 'M78 250V294', vb: '20 190 180 150', titel: 'Vorn durchtrennen', text: 'Führ die Trennscheibe gerade von oben nach unten.', schnell: 'Langsamer, die Scheibe klemmt!', duenn: 'Schräg geschnitten. Das macht das Schweißen schwerer.', gut: 'Gerader Schnitt.' }],
        ['naht', { stil: 'stahl', pfad: 'M148 250V294', vb: '60 190 180 150', titel: 'Hinten durchtrennen', text: 'Und jetzt hinten, genauso gerade.', schnell: 'Langsamer, die Scheibe klemmt!', duenn: 'Schräg geschnitten.', gut: 'Raus damit.' }]],
      nach: ['schweiss', { titel: 'Flexrohr einschweißen' }] },
    'abgas.kat': { tun: ['druck', { bild: 'tacho', dauer: 5.5, taste: 'Gas geben', titel: 'Partikelfilter freibrennen', text: 'Halt die Drehzahl im grünen Bereich. Der Motor spritzt dabei Diesel nach, bis der Filter über 600 °C heiß ist und der Ruß verbrennt.', fest: 'Zu viel Gas! Über 750 °C reißt der Filter innen.', lob: 'Heiß genug. Der Ruß wird weniger.', gut: 'Leer gebrannt. Lass ihn noch zwei Minuten im Leerlauf abkühlen.' }] },
    'abgas.rohr': { tun: ['schweiss', { titel: 'Riss im Mittelrohr schweißen' }] },
    'abgas.turbo': { vor: ['pegel', { titel: 'Turbo vorfüllen', text: 'Bis die Pumpe Öl liefert, dreht die Welle trocken. Träufle frisches Öl in den Zulauf bis zur grünen Marke, nicht darüber.' }] },

    'kupplung.scheibe': { vor: ['wisch', { feld: [136, 190, 74, 20], ohne: 1, n: 40, farbe: ['#6b5a3c', '#8a7a52'], titel: 'Schwungrad entfetten', text: 'Ein einziger Fettfinger, und die neue Kupplung rupft. Wisch die ganze Reibfläche ab.', gut: 'Fettfrei.' }],
      statt: ['passen', { punkte: [[150, 190]], ruhig: 1, titel: 'Kupplungsscheibe zentrieren', text: 'Schieb den Zentrierdorn genau ins Pilotlager und halt ihn dort. Sitzt die Scheibe außermittig, findet die Getriebewelle nicht hinein.', gut: 'Genau mittig.' }] },
    'kupplung.getriebe': { statt: (j, c) => ['passen', { ...heran, mit: /^(simmerg|ablassg)$/, punkte: huelsen(c), titel: 'Getriebe ansetzen', text: 'Das Getriebe schwingt am Heber. Bring beide Passhülsen zur Deckung und halt es ruhig.', gut: 'Es gleitet von selbst bis an den Block. So muss das sein.' }] },
    'kupplung.simmerg': { statt: eintreiben },
    'kupplung.glager': { statt: (j, c) => ['passen', { punkte: G.laengs(c) ? teil('kupplung.glager').bolts(c) : [[G.am(c, 286, 70)[0] + 34, G.am(c, 286, 70)[1] - 6]], titel: 'Getriebelager ansetzen', text: 'Heb das Getriebe millimeterweise an, bis die Löcher fluchten. Mit den Schrauben herangezogen wäre der neue Gummi gleich verspannt.', gut: 'Liegt ohne Spannung an.' }] },
    'kupplung.nehmer': { nach: (j, c, neu) => (c.id === 'golf2' ? ['kseil', {}] : c.id === 'twingo' ? selbststeller : neu || G.zentral(c) ? kupplluft : null), tun: ['kseil', {}] },
    'kupplung.seil': {
      raus: (j, c) => ['druck', { bild: 'kugel', titel: `${schaltung(c)[0]} abdrücken`, text: 'Am Hebel sitzt eine Kugelpfanne aus Kunststoff. Heble langsam, bis sie von der Kugel springt.', fest: 'Zu viel! Der Kunststoff knackt schon.', taste: 'Hebeln', gut: 'Plopp. Die Pfanne ist heil geblieben.' }],
      statt: (j, c) => { const [, das, die] = schaltung(c); return ['folge', { titel: 'Schaltung einstellen', text: `Hebel und Getriebe müssen beide in der Mitte stehen, bevor man ${das} festklemmt. Tipp die Schritte in der richtigen Reihenfolge an.`, gut: 'Der Hebel steht gerade, und jede Gasse ist, wo sie sein soll.',
        schritte: ['Getriebe in den Leerlauf stellen', `${die[0].toUpperCase() + die.slice(1)} auf die Kugeln drücken`, 'Schalthebel innen mit einem Dorn festhalten', 'Klemmung festziehen', 'Dorn ziehen und alle Gänge probieren'],
        nein: ['', 'Zuerst muss das Getriebe in der Mitte stehen.', 'Noch hängt am Getriebe nichts.', 'Der Hebel innen wackelt noch frei. So klemmst du ihn schief fest.', 'Steckt der Dorn noch, lässt sich der Hebel nicht bewegen. Erst klemmen, dann ziehen.'] }]; } },

    'schalt.deckel': { raus: (j, c) => klopfen(c, [G.laengs(c) ? 316 : 330, 92], 'Deckel lösen', 'Er klebt an der Dichtmasse. Leichte Prellschläge rundum. Mit dem Schraubenzieher zerkratzt du die Dichtfläche.'),
      vor: (j, c) => raupe(zug(c, G.laengs(c) ? [[302, 84], [302, 280], [324, 280], [344, 262], [344, 178], [344, 96], [330, 84]] : [[302, 84], [302, 284], [330, 282], [345, 262], [345, 100], [330, 84]]), 'Deckel abdichten') },
    'schalt.gehaeuse': { raus: (j, c) => klopfen(c, [280, 78], 'Gehäuse abheben', 'Zwei Passhülsen und die Dichtmasse halten es noch. Leichte Schläge rundum, damit es gerade hochkommt.'),
      vor: (j, c) => raupe(zug(c, G.laengs(c) ? [[102, 66], [278, 66], [292, 82], [292, 284], [280, 298], [102, 298]] : [[102, 66], [278, 66], [292, 82], [292, 284], [280, 298], [198, 298], [198, 346], [102, 346]]), 'Gehäuse abdichten'),
      statt: (j, c) => ['passen', { punkte: orte(c, [[104, 92], [104, 262]]), titel: 'Gehäuse aufsetzen', text: 'Alle Lager müssen zugleich in ihre Sitze. Halt es gerade, bis beide Passhülsen greifen. Klemmt es, liegt innen etwas falsch.', gut: 'Es senkt sich von selbst bis auf die Dichtfläche.' }] },
    'schalt.gang5': { raus: abziehen('Radsatz', 'Der Radsatz ist unten.'), statt: ['waermen', { was: 'Zahnrad' }] },
    'schalt.gabel': { statt: (j, c) => ['passen', { punkte: orte(c, G.bau(c).gabel.map(([x, unten, r]) => [x, unten ? G.A + r - 5 : G.E - r + 5])), titel: 'Schaltgabeln einsetzen', text: 'Beide Gabeln müssen zugleich in die Nuten der Schiebemuffen greifen. Halt sie ruhig, bis sie sitzen.', gut: 'Beide greifen in ihre Nut.' }] },
    'schalt.ewelle': { statt: (j, c) => ['passen', { punkte: orte(c, [[92, G.E], [282, G.E]]), titel: G.laengs(c) ? 'Hauptwelle einlegen' : 'Eingangswelle einlegen', text: 'Alle Zahnräder müssen gleichzeitig in ihre Gegenräder finden. Dreh und halt sie ruhig, bis beide Lager in den Sitzen liegen.', gut: 'Zahn in Zahn. Alles dreht sich mit einem Finger.' }] },
    'schalt.awelle': { statt: (j, c) => ['passen', { punkte: orte(c, [[92, G.A], [282, G.A]]), titel: G.laengs(c) ? 'Vorgelegewelle einlegen' : 'Abtriebswelle einlegen', text: 'Halt sie gerade, bis beide Lager in den Sitzen liegen.', gut: 'Liegt in beiden Sitzen.' }] },
    'schalt.schaltw': { nach: ['gaenge', { titel: 'Alle Gänge durchschalten' }], tun: (j, c) => ['passen', { punkte: orte(c, [[226, 47]]), ruhig: 1, titel: 'Kugel und Feder einsetzen', text: 'Ein Klecks Fett hält die Kugel auf der Feder. Führ beide genau in die Bohrung, sonst springt sie dir unter die Werkbank.', gut: 'Klick. Sie rastet.' }] },
    'schalt.dlager': { raus: abziehen('Lager', 'Beide Lager sind unten. Heb die Scheiben darunter auf.'), statt: ['vorspannen', {}] },
    'schalt.diff': { tun: ['folge', { vb: '0 0 300 128', bild: (o) => `${Griff.grundbild()}<g transform="translate(150 73) scale(.9) translate(-119 -300)">${teil('schalt.diff').d(o.c, o.j)}</g>`, titel: 'Tellerrad verschrauben', text: 'Statt Nieten kommen hochfeste Schrauben hinein. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Das hält jetzt länger als das restliche Auto.',
      schritte: ['Nietköpfe ausbohren', 'Nieten austreiben und das Tellerrad abnehmen', 'Alle Späne auswaschen', 'Tellerrad auf 100 °C wärmen und aufsetzen', 'Neue Schrauben mit Sicherungslack über Kreuz festziehen'],
      nein: ['', 'Solange die Köpfe dran sind, rührt sich keine Niete.', 'Es kommen noch mehr Späne. Erst alles bohren und austreiben.', 'Zwischen Rad und Korb liegen noch Späne. Damit läuft es unrund.', 'Das Tellerrad liegt noch nicht am Korb.'] }] },
    'wellen.elager': { raus: abziehen('Lager'), statt: ['waermen', { lager: 1, was: 'Lager' }] }, 'wellen.alager': { raus: abziehen('Lager'), statt: ['waermen', { lager: 1, was: 'Lager' }] },
    'wellen.syn34': synchron('Synchroneinheit'), 'wellen.syn12': synchron('Synchroneinheit'),
    'wellen.fest34': {
      raus: ['druck', { bild: 'presse', titel: 'Festräder abpressen', text: 'Sie sitzen mit Presssitz auf der Welle. Pump langsam und halt den Druck im grünen Bereich, bis sie rutschen.', fest: 'Zu viel Druck! Die Welle biegt sich durch.', gut: 'Mit einem Knall gelöst. So klingt ein Presssitz.' }],
      vor: ['druck', { bild: 'presse', rein: 1, titel: 'Festräder aufpressen', text: 'Gewärmt und geölt aufsetzen, dann langsam pressen, bis sie am Bund anliegen.', fest: 'Zu schnell! Schief angesetzt fressen sie sich in die Welle.', gut: 'Sitzen am Bund. Da rührt sich nichts mehr.' }] },
    'automatik.ausbau': { raus: ['fenster', {}], nach: ['fenster', { rein: 1 }],
      statt: ['passen', { ...heran, mit: /^(magnet|sensor|trs|schieber|platte|filter|wanne)$/, punkte: [[100.5, 106], [100.5, 274]], titel: 'Automatik ansetzen', text: '90 Kilo hängen am Getriebeheber. Bring beide Passhülsen zur Deckung und halt es ruhig.', gut: 'Bündig am Block, und der Wandler dreht sich dahinter frei.' }] },
    'automatik.glager': { statt: (j, c) => ['passen', { punkte: A.quer(c) ? [[331, 97]] : [[258, 341], [334, 341]], titel: 'Getriebelager ansetzen', text: 'Heb das Getriebe millimeterweise an, bis die Löcher fluchten. Mit den Schrauben herangezogen wäre der neue Gummi gleich verspannt.', gut: 'Liegt ohne Spannung an.' }] },
    'automatik.wanne': { statt: (j, c) => ['naht', { ...A.BILD.wanne, vb: '0 0 300 220', ...(A.nag(c)
      ? { stil: 'riemen', titel: 'Gummidichtung einlegen', text: 'Bei diesem Getriebe dichtet ein Gummi und keine Dichtmasse. Drück ihn rundherum in seine Nut, ohne dass er sich verdreht.', gut: 'Er liegt rundherum glatt.' }
      : { stoff: 'dicht', titel: 'ATF-Wanne abdichten', text: 'Dieses Getriebe hat ab Werk keine Papierdichtung, sondern eine Silikonraupe. Einmal rundherum, innen an den Löchern vorbei. Zu dick, und der Rest landet im Filter.', gut: 'Rundherum dicht.' }) }] },
    'automatik.filter': { vor: (j, c, neu) => (neu ? ['folge', { ...A.BILD.filter, titel: 'Filter wechseln', text: 'Am Hals dichtet ein O-Ring. Was dort Luft hereinlässt, saugt die Pumpe mit. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Ein Ring, geölt und gerade. So saugt die Pumpe nur Öl.',
      schritte: ['Den alten O-Ring aus der Bohrung fischen', 'Neuen O-Ring einölen und einsetzen', 'Filter gerade hineindrücken, bis er ansteht'], nein: ['', 'Dort steckt noch der alte. Zwei übereinander dichten nicht, und genau das passiert ständig.', 'Der Hals braucht erst seinen Ring.'] }] : null) },
    'automatik.schieber': { statt: (j, c) => ['passen', { punkte: A.punkte(c, j, [[172, 254]]), ruhig: 1, titel: 'Handschieber einfädeln', text: 'Im Schieberkasten steckt ein Schieber, den der Wählhebel bewegt. Er muss genau auf den Stift der Schaltwelle greifen, sonst steht er für immer auf derselben Stufe.', gut: 'Der Stift greift. Der Schieber geht mit dem Hebel mit.' }] },
    'automatik.stecker': { statt: ['naht', { ...A.BILD.huelse, stil: 'oel', vb: '0 0 300 220', titel: 'O-Ring einölen', text: 'Streich den neuen O-Ring rundherum mit ATF ein. Trocken reißt er beim Hineinschieben, und dann kriecht das Öl wieder ins Kabel.', gut: 'Rundherum benetzt, er gleitet hinein.' }] },
    'automatik.seil': { tun: ['wseil', {}] },
    'automatik.steuer': { tun: ['anlernen', { titel: 'Schaltungen neu anlernen' }] },
    'automatik.kabel': { tun: ['wisch', { bild: A.BILD.stifte, tropfen: 1, feld: [150, 106, 100, 0, .44], n: 44, farbe: ['#8f2029', '#7a1a22', '#a52a34'], titel: 'Öl aus dem Kabelsatz waschen', text: 'Sprüh die Stifte aus und wisch alles ab, was rot glänzt. Bleibt etwas zurück, leitet es weiter.', gut: 'Die Stifte sind trocken und glänzen.' }] },

    'atrieb.wandler': { statt: (j, c) => ['wandler', { titel: 'Wandler einsetzen', stelle: [0, A.ACHSE(c)[0] - 110] }] },
    'atrieb.pumpe': { raus: ['gleich', { bild: A.gleithaemmer, tasten: ['Zug links', 'Zug rechts'], titel: 'Ölpumpe herausziehen', text: 'Zwei Gleithämmer sind in die Pumpe geschraubt. Zieh abwechselnd links und rechts, damit sie gerade herauskommt.', schief: 'Schief! Sie verkantet und zerkratzt ihren Sitz.', gut: 'Gerade heraus. Der Sitz ist heil.' }],
      statt: (j, c) => ['passen', { punkte: [-33, 33].map((d) => [A.reihe(c, 'pumpe')[0] + 9, A.ACHSE(c)[0] + d * A.ACHSE(c)[1]]), titel: 'Ölpumpe einsetzen', text: 'Öl den großen Ring außen ein und setz sie gerade an. Alle Bohrungen müssen fluchten, mit den Schrauben zieht man sie nicht hinein.', gut: 'Bündig im Gehäuse.' }] },
    'atrieb.trommel': { statt: (j, c) => ['wandler', { titel: 'Kupplungen einfädeln', stelle: [0, A.ACHSE(c)[0] - 110], text: 'Leicht drücken und langsam im Kreis drehen. Jede der drei Kupplungen muss mit allen Lamellen auf ihre Nabe finden. Dann klackt es, dreimal.', sagt: ['Klack. Die erste Kupplung sitzt auf ihrer Nabe.', 'Klack. Die zweite auch.', 'Klack. Alle drei!'], gut: 'Ganz drin, und keine Lamelle ist verbogen.', schief: 'Beim Anschrauben der Pumpe hättest du die Lamellen zerdrückt.' }] },
    'atrieb.planv': { statt: planeten('planv') }, 'atrieb.planh': { statt: planeten('planh') },
    'atrieb.tdeckel': { raus: (j, c) => ['hammer', { punkt: A.quer(c) ? [318, 86] : [330, 116], schlaege: 4, titel: 'Deckel lösen', text: 'Er klebt an der Dichtmasse. Leichte Prellschläge rundum, dann geht der Spalt auf.', fest: 'Zu fest! Das Gehäuse ist aus Aluminium.', gut: 'Der Spalt geht auf.' }],
      vor: (j, c) => raupe(A.quer(c) ? 'M314 78H330Q347 80 348 100V274Q346 296 330 298H314V84' : 'M326 102H338L347 130V262L338 290H326V108', 'Deckel abdichten') },
    'atrieb.transfer': { raus: abziehen('Zahnrad', 'Beide Zahnräder sind unten. Heb die Scheiben auf, sie stellen das Lagerspiel ein.'), statt: ['waermen', { lager: 1, was: 'Lager' }] },
    'trommel.dicht': { raus: (j, c) => (A.nag(c) ? null : ['druck', { bild: 'federn', titel: 'Rückholfedern zusammendrücken', text: 'Unter dem Federteller warten sechs gespannte Federn. Press langsam, bis der Ring darüber frei liegt.', fest: 'Zu viel! Der Federteller verbiegt sich.', taste: 'Spindel drehen', gut: 'Der Ring ist heraus, und die Federn sind entspannt.' }]),
      statt: ['naht', { ...A.BILD.kolben, stil: 'oel', vb: '0 0 300 220', titel: 'Dichtlippen einölen', text: 'Streich die neuen Lippen rundherum mit ATF ein. Trocken klappen sie beim Einsetzen um, und dann leckt der Kolben vom ersten Tag an.', gut: 'Rundherum benetzt. Der Kolben gleitet mit zwei Fingern hinein.' }] },
    ...Object.fromEntries(Object.keys(A.PAKET).map((id) => [`${A.wo(id)}.${id}`, { raus: /^b[12]$/.test(id) ? null : ['naht', { ...A.BILD.ring, stil: 'montier', vb: '0 0 300 220', titel: 'Sicherungsring heraushebeln', text: 'Setz den Schraubenzieher am offenen Ende vom Ring an und arbeite dich rundherum, bis er aus der Nut springt.', gut: 'Heraus. Heb ihn auf: Seine Dicke stellt das Spiel ein.' }],
      statt: (j, c, neu) => (neu ? ['lamellen', { titel: `Lamellen ${A.PAKET[id].kurz} einbauen` }] : /^b[12]$/.test(id) ? null : ['naht', { ...A.BILD.ring, rein: 1, stil: 'montier', vb: '0 0 300 220', titel: 'Sicherungsring einsetzen', text: 'Drück den Ring rundherum in seine Nut. Steht er irgendwo heraus, schießt ihn der Kolben beim ersten Schalten weg.', gut: 'Er sitzt rundherum in der Nut.' }]) }])),

    'kopf.dichtung': { vor: ['wisch', { feld: [180, 97, 140, 0, .4], ohne: 1, n: 52, farbe: ['#54402a', '#7f6a52', '#2b211a'], titel: 'Dichtfläche reinigen', text: 'Alte Dichtungsreste runter, bis das Metall glänzt. Aber nie mit der Schleifscheibe, sonst ist die Fläche nicht mehr plan.', gut: 'Sauber und trocken, auch in den Gewindelöchern.' }] },
    'kopf.kipp': { tun: ['ventilspiel', { stell: 'schraube', titel: 'Ventilspiel einstellen' }] },
    'kopf.stoessel': { tun: ['ventilspiel', { stell: 'platte', titel: 'Plättchen tauschen' }] },
    'kopf.kopf': { statt: ['passen', { punkte: [[44, 43], [316, 151]], titel: 'Zylinderkopf aufsetzen', text: 'Gerade absenken, bis beide Passhülsen greifen. Wer den Kopf über die Dichtung schiebt, zerkratzt sie.', gut: 'Liegt satt auf.' }] },

    'karov.stoss': { raus: abclipsen }, 'karoh.stossh': { raus: abclipsen },
    'karo.haube': scharniere('karo.haube', () => ['zur Scheibe', 'zum Kotflügel']),
    'karo.klappe': { ...scharniere('karo.klappe', (c) => [/klappe|tür/.test(Aufsicht.artKlappe(c)) ? 'zum Dach' : 'zur Scheibe', 'zum Seitenteil']), tun: ['wachssonde', { zu: 1, titel: 'Abläufe öffnen und wachsen', gut: 'Alle drei Löcher offen, und innen liegt ein dünner Film.' }] },
    'karoh.schweller': einblechen('schweller'), 'karoh.seite': einblechen('seite'),
    'karov.kotfl': { nach: richten() }, 'karoh.tuerh': { nach: richten(['nach oben', 'nach hinten']) },
    'karov.tuer': { nach: richten(['nach oben', 'nach hinten']),
      tun: (j, c) => { const S = Karo.sicht(c, 1), q = Karo.fleck(c, 'tuer', 'unten'); return ['wisch', { feld: [S.tx + (q.x + 8) * S.s, S.ty + (q.y + 5) * S.s, 76, 0, .1], n: 30, farbe: ['#5b4a34', '#7a6a4c', '#4a5a34'], titel: 'Wasserabläufe freimachen', text: 'Bürste den Falz an der Unterkante ab, bis alle drei Löcher offen sind. Danach kommt Hohlraumwachs hinein.', gut: 'Es gurgelt, und das Wasser läuft heraus. Alle drei Löcher sind frei.' }]; } },
    'hv.luefter': { tun: ['wisch', { feld: [289, 107, 32], n: 34, farbe: ['#6b6258', '#8a8175', '#4f473e'], titel: 'Lüfter von Haaren befreien', text: 'Hundehaare, Flusen, Kekskrümel. Alles muss aus dem Lüfterrad.', gut: 'Aus den Haaren könnte man einen zweiten Hund bauen.' }] },
    'hv.stecker': { raus: ['folge', { titel: 'Spannungsfrei machen', text: 'Hier geht es um dein Leben. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Spannungsfrei bestätigt. Jetzt darfst du anfassen.',
      schritte: ['Zündung aus, Schlüssel weit weg legen', '12-V-Batterie abklemmen', 'Servicestecker ziehen und einstecken', '10 Minuten warten, Kondensatoren entladen', 'Zweipolig auf Spannungsfreiheit messen'],
      nein: ['', 'Ist die Zündung noch an, sind die Schütze geschlossen.', 'Erst muss das Steuergerät stromlos sein, sonst ziehst du unter Last. Lichtbogen!', 'Warten hilft erst, wenn getrennt ist.', 'Im Umrichter stehen noch mehrere Hundert Volt. Erst trennen und warten.'] }] },
  };

  const SAFT = { getr: ['Getriebeöl ablassen', 'Es riecht streng, das sind die Zusätze gegen Verschleiß. Schau dir dabei gleich den Magneten an.'], oel: ['Altöl ablassen', 'Öl ist im Grundwasser ein Albtraum.'], kuehl: ['Kühlmittel auffangen', 'Kühlmittel ist giftig und schmeckt für Tiere süß.'], atf: ['ATF ablassen', 'Die meisten Automatikgetriebe haben keine Ablassschraube. Man löst eine Ecke der Wanne, und dann kommen vier bis fünf Liter.'] };
  window.GRIFFPLAN = PLAN;
  /** Handspiele für ein Teil in dieser Phase, immer als Liste */
  window.HAND = (key, phase, j, neu) => {
    const c = CARS[j.car]; let l = (PLAN[key] || {})[phase]; if (typeof l === 'function') l = l(j, c, neu); l = !l ? [] : typeof l[0] === 'string' ? [l] : l;
    const n = teil(key).nass, [titel, wie] = teil(key).saft || SAFT[n] || []; if (phase === 'raus' && titel && !j.leer[n]) l = [['wanne', { titel, text: `${wie} Am Anfang schießt es weit heraus, dann fällt der Strahl zurück. Schieb die Wanne mit dem Finger mit.` }], ...l];
    return l;
  };
})();
