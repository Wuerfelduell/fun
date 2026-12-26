/* Mehrere Fehler an einem Auto: Welche passen zusammen, woran merkt man einen, von dem der Kunde nichts gesagt hat, und der Rundgang, bei dem man ihn findet.
   Wie Prüfungen, Probefahrt und Rechnung mit mehreren umgehen, steht in game.js unter „Mehrere Fehler an einem Auto“.
   Neue Klage: ein Gebiet in GEBIET eintragen. Wenn man sie beim Rundgang sieht, auch in RUND, wenn man sie beim Fahren merkt, in FAHRT. */
(() => {
  const E = Elektrik, wuerfel = (l) => l[Math.floor(Math.random() * l.length)];

  // ---------- Was zusammenpasst ----------
  /* Zwei Fehler im selben Gebiet würden sich in den Messwerten widersprechen. Was hier nicht steht, liegt tief im Motor oder Getriebe. */
  const GEBIET = { hupe: 'hupe', odtot: 'schnellgang', odspringt: 'schnellgang', odhaengt: 'schnellgang', vorund: 'motor', vodurst: 'durst', startstopp: 'stopp', platten: 'rad', rdks: 'rad', bretthart: 'hydro', klickt: 'hydro', kommtnicht: 'hydro', gruenfleck: 'hydro', quietscht: 'bremse', rubbeln: 'bremse', handbremse: 'bremse', parkbremse: 'stellbremse', pedal: 'pedal', zieht: 'lenkung', schief: 'lenkung', abrieb: 'lenkung', spurauftrag: 'lenkung', zurueck: 'lenkung', lenkschwer: 'servo', schlaegt: 'lenkung', schwimmt: 'lenkung', poltert: 'achse', poltertheck: 'achse', knarrt: 'achse', brummt: 'lager', licht: 'licht', lampenass: 'licht', imstand: 'strom', blinker: 'licht', ruecklicht: 'licht', startetnicht: 'strom', adblue: 'harn', adbluetot: 'sperre', drehtnur: 'start', fenster: 'tuer', kurbelei: 'tuer', tuerzu: 'tuer', krach: 'tuer', schiebezu: 'stuer', schiebeschwer: 'stuer', schiebemotor: 'stuer', geblaese: 'luft', beschlag: 'luft', klima: 'klima', service: 'wartung', inspektion: 'wartung',
    klopft: 'kurbel', oelfresser: 'kurbel', motorfest: 'kurbel', ruckelt: 'motor', mager: 'motor', geht_aus: 'motor', kat: 'motor', ladedruck: 'motor', feucht: 'motor', stottert: 'motor', tickert: 'motor', dieselstart: 'motor', dieselruckelt: 'motor', warmstart: 'motor', gehtnichtaus: 'unterdruck', schwach: 'motor', heiss: 'wasser', wasserlampe: 'wasser', laut: 'auspuff', kupplung: 'kupplung', getrlaut: 'kupplung', getrkratzt: 'kupplung', getrspringt: 'kupplung', getrtot: 'kupplung', dreistriche: 'kupplung', schaltaerger: 'kupplung', abslampe: 'lager', automatik: 'kupplung', autorutscht: 'kupplung', autoruck: 'kupplung', autolaut: 'kupplung', autotot: 'kupplung', autowahl: 'kupplung', dsgruck: 'dkupp', dsgtot: 'dkupp', vibriert: 'antrieb', lastschlag: 'antrieb', rubbelt: 'antrieb', allradtot: 'antrieb', vtlaut: 'antrieb', gelaende: 'antrieb', oelleck: 'oel', oelsatt: 'oel', zahnriemen: 'zahn', oelbad: 'zahn', steuerzeit: 'zahn', pfeift: 'riemen', hv: 'hv', laedtnicht: 'laden', laedtlangsam: 'laden', steckerfest: 'laden', halbekraft: 'eantrieb', emahlt: 'eantrieb', keinready: 'eantrieb', reichweite: 'reichweite', scheibe: 'glas', assistent: 'glas', windlaut: 'glas', wischer: 'wisch', nassfuss: 'nass', zuheiss: 'kuehlluft', heizkalt: 'heizung', parkschaden: 'lack', rostblasen: 'lack', lackfalsch: 'lack', hagel: 'lack', pickerlrost: 'lack', haengt: 'niveau', brummtstehen: 'niveau', bremsmeldung: 'sbc', airbaglampe: 'airbag', heizkuehl: 'heizwasser', einpott: 'motor', klingelt: 'motor', saeuft: 'motor', blauqualm: 'motor', lahm: 'motor', klemmt: 'kurbel', warmluft: 'heizung', eintopf: 'motor', bergmuede: 'motor', benzindurst: 'motor', bergheiss: 'kuehlluft', eckequietscht: 'achse', eckehaengt: 'niveau', entwarm: 'heizung', schalthebel: 'kupplung', vtecweg: 'motor', leersaegt: 'motor', voltzahl: 'strom' };
  /* Gebiete, die einander die Prüfungen verfälschen: Mit leerer Batterie misst man an der Tür nichts Vernünftiges, und wer heiß wird, heizt auch anders. */
  const STOERT = {
    // Ohne Strom hupt nichts, und mit dem Airbag teilt sich die Hupe das Kabel ins Lenkrad
    hupe: 'strom start airbag licht nass hv laden eantrieb',
    // Ob der Motor an der Ampel ausgehen darf, hängt an Batterie, Bremse, Kupplung, Klimaanlage und Motorwärme. Was dort sonst noch fehlt, würde mitreden.
    stopp: 'strom start pedal wasser heizwasser klima luft kupplung dkupp motor riemen harn sperre unterdruck auspuff oel zahn tief',
    // Der Schnellgang teilt sich das Öl mit dem Getriebe und die Sicherung mit der Heckscheibe. Der Verbrauch hängt an Motor, Kühlung und Bremsen zugleich.
    schnellgang: 'strom start motor kurbel kupplung antrieb achse oel zahn tief luft', durst: 'motor strom start wasser heizwasser bremse pedal lager rad kurbel oel zahn riemen auspuff tief wartung',
    stellbremse: 'bremse pedal lager rad achse strom licht start hv laden eantrieb reichweite tuer', rad: 'lenkung lager', bremse: 'lenkung lager pedal', pedal: 'lenkung', lenkung: 'achse lager', achse: 'lager',
    // Schwer lenkt er sich auch mit wenig Luft, müder Batterie oder rutschendem Riemen, und messen kann man es nur, wenn der Motor läuft
    servo: 'lenkung achse lager rad strom start riemen hv laden eantrieb reichweite niveau sbc hydro kurbel oel tief pedal', lager: 'kupplung antrieb', antrieb: 'kupplung achse lenkung oel tief rad', strom: 'licht tuer stuer luft klima motor riemen hv wisch glas tief', stuer: 'tuer', glas: 'nass wisch', nass: 'luft tuer stuer wasser klima wisch tief', hv: 'tuer luft klima motor wasser auspuff kupplung oel zahn tief', luft: 'klima wasser wartung tief', klima: 'wasser tief',
    // Am Elektroauto hängt alles an derselben Batterie: Laden, Fahren, Heizen und Kühlen
    laden: 'hv eantrieb strom wasser reichweite', eantrieb: 'hv strom licht tuer luft klima wasser wisch glas antrieb lager reichweite', reichweite: 'hv rad bremse lenkung achse lager klima luft antrieb wasser',
    unterdruck: 'strom motor pedal kurbel kupplung oel zahn tief',
    // Die Doppelkupplung braucht Öl, Strom und einen Motor, der rund läuft. Sonst ruckt sie auch, wenn sie gesund ist.
    dkupp: 'oel zahn tief strom start motor lager antrieb wasser kurbel unterdruck wartung klima heizwasser',
    // Beim Käfer hängen Kühlung, Heizung, Lichtmaschine und Zündung am selben Riemen und an derselben Luft
    kuehlluft: 'motor strom riemen heizung auspuff oel kurbel wartung zahn tief', heizung: 'auspuff oel motor riemen tief kurbel',
    // Die Höhe hinten und die elektrische Bremse merkt man bei jeder Messung am Fahrwerk
    niveau: 'strom lenkung achse rad lager', sbc: 'strom bremse pedal lenkung rad lager tief', hydro: 'strom bremse lenkung achse rad lager riemen oel tief', airbag: 'strom nass hv',
    // Die Abgasreinigung misst man am laufenden, gesunden Motor. Mit Startsperre geht nur, was auch im Stehen geht.
    harn: 'strom start motor auspuff oel zahn riemen kurbel tief wasser wartung unterdruck', sperre: 'harn strom start motor wasser auspuff kupplung oel zahn riemen tief wartung klima heizwasser luft antrieb lager kurbel unterdruck servo',
    // Springt der Motor nicht an, findet man nur, was auch im Stehen auffällt
    start: 'strom motor wasser auspuff kupplung oel zahn riemen tief wartung klima hv heizwasser luft antrieb kurbel unterdruck niveau sbc hydro airbag',
    // Eine kalte Heizung misst man am Kühlwasser, an der Luft und am laufenden Motor
    heizwasser: 'wasser luft klima nass strom motor hv riemen zahn oel wartung kurbel tief',
    kurbel: 'strom motor wasser auspuff kupplung oel zahn riemen tief wartung klima hv', wartung: 'oel zahn tief wasser', motor: 'auspuff oel zahn tief kupplung', wasser: 'zahn oel tief', auspuff: 'tief', kupplung: 'oel zahn tief', oel: 'zahn tief', zahn: 'tief', riemen: 'zahn oel klima wasser tief' };
  const gebiet = (klage) => GEBIET[klage] || 'tief', stoert = (a, b) => a === b || `${STOERT[a] || ''} `.includes(`${b} `) || `${STOERT[b] || ''} `.includes(`${a} `);
  /** Alle Teile, die in einem Fehler vorkommen: Lösung, halbe Lösung und alles, was beim Ansehen etwas verrät. Gleiche Teile zählen als eines, gleich auf welchem Platz. */
  const teileVon = (f, c) => [...f.fix.flat(), ...(f.half || []), f.tausch, ...Object.keys(f.t || {}), ...Object.keys(f.beim || {}), ...Object.keys(f.dreht || {})].filter(Boolean).map((x) => ((c && c.statt) || {})[x] || x).map((x) => (x.startsWith('f:') ? x : x.replace(/^[a-z]:/, '').replace(/(\{n\}|\d)$/, '')));
  /* Diese Prüfungen dürfen zwei Befunde auf einmal zeigen. Bei allen anderen könnte man sie nicht auseinanderhalten. */
  const GEMEINSAM = ['probefahrt', 'obd', 'blinkcode', 'lichtrunde', 'sicherungen'];
  /** Können diese beiden Fehler am selben Auto c stecken, ohne dass Messwerte, Teile oder Befunde durcheinanderkommen? */
  function vertragen(a, b, c) {
    const f = FEHLER[a], g = FEHLER[b]; if (f.gesund || g.gesund || stoert(gebiet(f.c), gebiet(g.c))) return false; // wem nichts fehlt, dem fehlt auch sonst nichts
    const t = teileVon(g, c); return !teileVon(f, c).some((x) => t.includes(x)) && !Object.keys(f.b).some((p) => g.b[p] !== undefined && !GEMEINSAM.includes(p)) && !(f.durch && g.durch);
  }

  // ---------- Woran man es merkt ----------
  /** Beim Fahren */
  const FAHRT = { hupe: 'Einer nimmt dir den Vorrang. Du drückst auf die Hupe, und es kommt nicht, was kommen soll.', startstopp: 'An der Ampel tut Start-Stopp nicht, was es soll.', rdks: 'Nach ein paar Kilometern leuchtet im Tacho ein Reifen mit Rufzeichen.', adblue: 'Im Tacho steht: Kein Start in 800 km. Sonst fährt er wie immer.', schaltaerger: 'Zwischen den Gängen macht er seltsame Sachen, und das Auto nickt dazu.', dsgruck: 'Bei jedem Anfahren schüttelt er sich.', abslampe: 'Im Tacho leuchtet die ABS-Lampe.', lenkschwer: 'Beim Rangieren lässt sich das Lenkrad kaum drehen.', knarrt: 'Auf Bodenwellen quietscht und knarrt es unter dem Auto.', einpott: 'Er schüttelt sich, und die halbe Kraft fehlt.', klingelt: 'Am Berg klingelt es hell im Motor.', blauqualm: 'Im Rückspiegel steht eine dicke blaue Wolke.', lahm: 'Er zieht müde, und am Berg wird er immer langsamer.', warmluft: 'Mit der Heizung stimmt etwas nicht.', bretthart: 'Jeder Kanaldeckel kommt ungefedert an.', kommtnicht: 'Er liegt viel zu tief, und jede Bodenwelle schlägt durch.', schwach: 'Er kommt schwer vom Fleck, auch mit durchgetretenem Pedal.', dieselruckelt: 'Er läuft unrund und nagelt.', gehtnichtaus: 'Zurück in der Werkstatt ziehst du den Schlüssel ab, und der Motor läuft weiter.', stottert: 'Er läuft unrund und nimmt das Gas nicht sauber an.', quietscht: 'Beim Bremsen macht es ein Geräusch, das da nicht hingehört.', zuheiss: 'Nach einer halben Stunde riecht es hinten nach heißem Öl.', heizkalt: 'Mit der Heizung stimmt etwas nicht.', heizkuehl: 'Mit der Heizung stimmt etwas nicht.', rubbeln: 'Beim Bremsen zittert das ganze Auto.', parkbremse: 'Beim Abstellen blinkt im Tacho die Lampe der Parkbremse.', poltert: 'Über Bodenwellen poltert es vorn.', zieht: 'Lässt man das Lenkrad kurz los, zieht er zur Seite.', schief: 'Er fährt geradeaus, und das Lenkrad steht dabei schief.', zurueck: 'Nach der Kurve dreht sich das Lenkrad nicht von selbst zurück.', schlaegt: 'Bei 80 über eine Fuge, und das Lenkrad schlägt hin und her.', schwimmt: 'Auf der Geraden muss man dauernd nachlenken.', poltertheck: 'Auf schlechter Straße poltert es hinten.', haengt: 'Hinten hängt er durch und schlägt auf jeder Bodenwelle auf.', brummtstehen: 'An jeder Ampel brummt es unter dem Auto.', airbaglampe: 'Im Tacho leuchtet die Airbag-Lampe.', brummt: 'Ab 60 km/h brummt es, und es wird mit dem Tempo lauter.', vibriert: 'Ab 70 zittert der Boden unter den Füßen. Das Lenkrad ist dabei ruhig.', vtlaut: 'Mitten unter dem Auto heult es, und mit dem Tempo wird der Ton höher.', halbekraft: 'Am Berg steht „Leistung begrenzt“ im Display, und die halbe Kraft ist weg.', emahlt: 'Bei Tempo 40 mahlt etwas, wo bei einem Elektroauto Ruhe sein soll.', reichweite: 'Auf 20 Kilometern verliert er doppelt so viel Reichweite, wie er sollte.', lastschlag: 'Geht man vom Gas und wieder drauf, schlägt es unter dem Auto.', rubbelt: 'Beim Wenden mit vollem Einschlag rubbelt und ruckt er.', laut: 'Der Auspuff ist lauter, als er sein darf.', heiss: 'Nach einer Viertelstunde klettert die Temperaturanzeige.', klopft: (c) => (c.luftkuehl ? 'Hinten im Motor klopft es dumpf.' : 'Unter der Haube klopft es, sobald der Motor Last hat.'), kupplung: 'Mit der Kupplung stimmt etwas nicht.', getrlaut: 'Im Getriebe macht etwas Lärm, das da nicht hingehört.', getrkratzt: 'Beim Schalten kratzt es.', getrspringt: 'Mitten in der Fahrt springt ein Gang heraus.', automatik: 'Mitten in der Fahrt bleibt die Automatik im 2. Gang hängen.', autorutscht: 'Der Motor dreht hoch, und das Auto kommt nicht nach.', autoruck: 'Etwas rüttelt und ruckt, und der Motor ist es nicht.', autolaut: 'Unter dem Auto macht etwas Lärm, das da nicht hingehört.', ruckelt: 'Unter Gas ruckelt er, und die Motorleuchte blinkt.', pfeift: (c) => (c.luftkuehl ? 'Hinten im Motorraum pfeift und quietscht es.' : 'Unter der Haube pfeift und quietscht es.'), steuerzeit: 'Der Motor läuft nicht so, wie er soll.', windlaut: 'Ab 90 pfeift der Wind oben an der Scheibe.',
    eintopf: 'Sie tuckert auf einem Zylinder und kommt kaum vom Fleck.', bergheiss: 'Nach dem ersten Berg riecht es nach heißem Öl.', bergmuede: 'Am Berg wird sie immer langsamer, auch mit durchgetretenem Pedal.', benzindurst: 'An jeder Ampel riecht es nach Benzin.', eckequietscht: 'Bei jeder Bodenwelle quietscht oder knackt es unter ihr.', eckehaengt: 'Eine Ecke hängt tiefer als die anderen, und dort schlägt sie durch.', entwarm: 'Mit der Heizung stimmt etwas nicht.', schalthebel: 'Der Schalthebel geht nicht so, wie er soll.', vtecweg: 'Bis 5500 geht er brav, darüber kommt nichts mehr nach.', leersaegt: 'An jeder Ampel geht die Drehzahl von selbst auf und ab.', odtot: 'Auf der Landstraße dreht er viel zu hoch. Der Schnellgang kommt nicht.', odspringt: 'Der Schnellgang geht hinein und bleibt nicht.', odhaengt: 'Er ist immer im Schnellgang, sogar beim Wegfahren.', vorund: 'Er läuft unrund und nimmt das Gas nicht sauber an.', vodurst: 'Er fährt, aber der Zeiger der Tankuhr fällt beim Zuschauen.' };
  Object.entries(FAHRT).forEach(([k, t]) => { KLAGEN[k].fahrt = t; });
  /** Beim Rundgang: [Station, was man sieht]. Eine Funktion bekommt das Auto und den Fehler. laeuft: nur bei laufendem Motor. */
  const leuchte = ['cockpit', 'Die Motorleuchte brennt.'];
  const schluessel = (c) => `Schlüssel ${c.elv ? 'hineingedrückt' : 'gedreht'}`;
  const RUND = {
    hupe: (c, v) => ((FEHLER[v.fehler].hu || {}).ton || 'gut') !== 'gut' && ['cockpit', 'Kurz auf die Hupe getippt: So klingt keine gesunde.'],
    startstopp: (c, v) => !FEHLER[v.fehler].gesund && ['cockpit', 'Im Tacho steht ein durchgestrichenes A im Kreis.', 'laeuft'], platten: ['reifen', 'Vorn links fehlt Luft.'], rdks: (c, v) => !FEHLER[v.fehler].gesund && ['cockpit', 'Gelb leuchtet ein Reifen mit Rufzeichen.', 'laeuft'], zieht: (c, v) => v.fehler === 'schleichplatt' && ['reifen', 'Vorn rechts steht der Reifen flacher da als die anderen.'],
    lenkschwer: (c, v) => ({ servoleer: ['boden', 'Vorn unterm Auto glänzt ein Fleck. Motoröl ist das keines.'], servorohr: ['boden', 'Vorn unterm Auto glänzt ein Fleck. Motoröl ist das keines.'], luftschwer: ['reifen', 'Vorn stehen beide Reifen viel zu flach da.'] })[v.fehler] || (Lenkhilfe.motor(c) && (FEHLER[v.fehler].sv || {}).code !== undefined || v.fehler === 'epsgeraet' ? ['cockpit', 'Im Tacho leuchtet ein Lenkrad.', 'laeuft'] : null),
    schief: ['cockpit', 'Die Räder stehen gerade, das Lenkrad nicht.'], abrieb: ['reifen', 'Das Profil ist nicht gleichmäßig abgefahren.'],
    service: (c) => (Heft.anzeige(c) ? ['cockpit', 'Im Tacho leuchtet „Service fällig“.'] : ['haube', 'Am Öldeckel hängt der Zettel vom letzten Ölwechsel. Der ist lang her.']), inspektion: ['cockpit', 'Im Handschuhfach liegt das Serviceheft. Da ist etwas überfällig.'], zahnriemen: ['haube', 'Am Motor klebt der Zettel vom letzten Zahnriemen. Der ist lang her.'],
    ruckelt: ['cockpit', 'Die Motorleuchte blinkt.'], mager: leuchte, kat: leuchte, geht_aus: (c) => !schlicht(c) && leuchte, heizkalt: ['cockpit', 'Mit der Heizung stimmt etwas nicht.'], warmluft: ['cockpit', 'Mit der Heizung stimmt etwas nicht.', 'laeuft'], einpott: ['haube', 'Der Motor schüttelt sich und tuckert auf einem Zylinder.', 'laeuft'], heizkuehl: ['cockpit', 'Mit der Heizung stimmt etwas nicht.', 'laeuft'], ladedruck: leuchte, oeldruck: ['cockpit', 'Die rote Öllampe flackert.'], hv: ['cockpit', 'Im Display steht eine rote Warnung.'], startetnicht: (c) => ['cockpit', `${schluessel(c)}: Er springt nicht an.`], drehtnur: (c) => ['cockpit', `${schluessel(c)}: Der Anlasser dreht, aber der Motor läuft nicht.`], keinready: ['cockpit', 'Startknopf gedrückt: „READY“ kommt nicht.'], motorfest: (c) => ['cockpit', `${schluessel(c)}: Es macht einmal Klack, sonst nichts.`], klopft: ['haube', 'Unten im Motor klopft es.', 'laeuft'], oelfresser: ['haube', 'Am Messstab ist kaum noch Öl.'], getrtot: ['cockpit', 'Gang drin, Kupplung kommen lassen: Er rührt sich nicht.', 'laeuft'], dreistriche: ['cockpit', 'Im Display stehen drei Striche, wo der Gang stehen soll.'], abslampe: ['cockpit', 'Im Tacho leuchtet die ABS-Lampe.'],
    autotot: ['cockpit', 'Stufe D, Fuß von der Bremse: Er rührt sich nicht.', 'laeuft'], dsgtot: (c, v) => ['cockpit', { dunkel: 'Im Tacho bleibt die Ganganzeige dunkel.', blinkt: 'Im Tacho blinkt die Ganganzeige.' }[FEHLER[v.fehler].dq.anzeige] || 'Stufe D, Fuß von der Bremse: Er rührt sich nicht.', 'laeuft'], autorutscht: (c, v) => v.fehler === 'atfleitung' && ['boden', 'Unterm Getriebe glänzt ein roter Fleck.'], autowahl: (c, v) => ['cockpit', v.fehler === 'fahrstufe' ? 'Im Tacho leuchten alle Buchstaben vom Wählhebel zugleich.' : 'Mit dem Wählhebel stimmt etwas nicht.'],
    pedal: ['cockpit', 'Das Bremspedal fühlt sich anders an, als es soll.'], klima: ['cockpit', 'Die Klimaanlage bläst warm.', 'laeuft'], geblaese: ['cockpit', 'Das Gebläse tut nicht, was es soll.'], beschlag: ['cockpit', 'Die Scheiben beschlagen von innen.'],
    fenster: ['tuer', 'Mit dem Fenster an der Fahrertür stimmt etwas nicht.'], kurbelei: ['tuer', 'Das Fenster an der Fahrertür lässt sich kaum kurbeln.'], tuerzu: ['tuer', 'Mit dem Schloss der Fahrertür stimmt etwas nicht.'], krach: ['tuer', 'Aus dem Lautsprecher in der Fahrertür kommt nichts Gescheites.'],
    schiebezu: ['tuer', 'Hinten geht die Schiebetür nicht so auf, wie sie soll.'], schiebeschwer: ['tuer', 'Die Schiebetür läuft nicht so, wie sie soll.'], schiebemotor: ['tuer', 'Die elektrische Schiebetür tut nicht, was sie soll.'],
    pfeift: (c) => ['haube', c.luftkuehl ? 'Hinten am Riemen macht etwas Lärm.' : 'Vorn am Riemen macht etwas Lärm.', 'laeuft'], tickert: ['haube', 'Oben am Motor tickt etwas.', 'laeuft'], dieselstart: ['cockpit', 'Er orgelt lang, bis er anspringt.'], dieselruckelt: ['haube', 'Der Motor schüttelt sich im Leerlauf.', 'laeuft'], gehtnichtaus: ['cockpit', 'Schlüssel abgezogen, und der Motor läuft weiter.', 'laeuft'],
    oelleck: ['boden', 'Unterm Motor glänzt ein frischer Ölfleck.'], wasserweg: ['haube', 'Im Ausgleichsbehälter fehlt Kühlwasser.'], wasserlampe: ['cockpit', 'Im Tacho leuchtet das Zeichen fürs Kühlwasser.'], laut: ['boden', 'Unterm Auto röhrt und zischt es.', 'laeuft'],
    parkschaden: ['blech', 'Da hat jemand Spuren hinterlassen.'], rostblasen: ['blech', 'Unter dem Lack sitzen Blasen.'], lackfalsch: ['blech', 'Eine Stelle sieht anders aus als der Rest.'],
    scheibe: ['cockpit', 'In der Windschutzscheibe ist ein Sprung.'], wischer: ['cockpit', 'Mit den Wischern stimmt etwas nicht.'], nassfuss: ['cockpit', 'Der Teppich im Fußraum ist nass.'], assistent: ['cockpit', 'Im Tacho steht: Assistent nicht verfügbar.'],
    parkbremse: ['cockpit', 'Im Tacho blinkt die Lampe der Parkbremse.'], klickt: ['haube', 'Vorn klickt es alle paar Sekunden.', 'laeuft'], kommtnicht: ['reifen', 'Er liegt so tief, dass die Räder halb in den Kotflügeln verschwinden.'], gruenfleck: ['boden', 'Unterm Auto glänzt ein grüner, öliger Fleck.'],
    haengt: ['reifen', 'Hinten verschwinden die Räder halb im Radkasten, so tief steht er.'], brummtstehen: ['boden', 'Unterm Auto brummt etwas, und der Motor ist es nicht.'], bremsmeldung: ['cockpit', 'Im Display steht eine rote Meldung zur Bremse.'], airbaglampe: (c, v) => ['cockpit', v.fehler === 'attrappe' ? 'Die Airbag-Lampe geht erst aus, wenn der Motor läuft.' : 'Die Airbag-Lampe leuchtet.'],
    imstand: (c, v) => ({ luefterklebt: ['haube', 'Der Kühlerlüfter läuft, und der Schlüssel ist abgezogen.'], umluftklick: ['cockpit', 'Beim Einschalten klickt es hinter dem Handschuhfach.'], schildlose: ['boden', 'Unterm Auto hängt ein dünnes Blech schief.'], klimaklack: ['haube', 'Vorn am Riemen klackt es alle paar Sekunden.', 'laeuft'] })[v.fehler],
    lampenass: ['vorn', 'Im linken Scheinwerfer hängen innen Tropfen.'], adblue: ['cockpit', 'Im Tacho steht: Kein Start in 800 km.'], adbluetot: ['cockpit', 'Im Tacho steht: AdBlue nachfüllen, Start nicht möglich.'],
    eintopf: ['haube', 'Der Motor schüttelt sich und tuckert auf einem Zylinder.', 'laeuft'], benzindurst: ['haube', 'Unter der Haube riecht es nach Benzin.', 'laeuft'], eckehaengt: ['reifen', 'Eine Ecke steht tiefer da als die anderen.'], entwarm: ['cockpit', 'Mit der Heizung stimmt etwas nicht.', 'laeuft'], schalthebel: ['cockpit', 'Der Schalthebel geht nicht so, wie er soll.'],
    leersaegt: ['haube', 'Die Drehzahl geht auf und ab, und niemand gibt Gas.', 'laeuft'], voltzahl: ['cockpit', 'Im Zigarettenanzünder steckt ein Voltmeter und zeigt 12,5.', 'laeuft'],
    vorund: ['haube', 'Der Motor schüttelt sich im Leerlauf.', 'laeuft'], odhaengt: (c, v) => (FEHLER[v.fehler].od || {}).lampe === 'dauer' && ['cockpit', 'Im Tacho brennt die gelbe Lampe vom Schnellgang.'],
    hagel: ['blech', 'Das Auto hat Hagel abbekommen, lauter kleine Dellen.'], pickerlrost: ['boden', 'Unten am Schweller sitzen Rostblasen.'],
  };
  const STATION = { vorn: ['Licht vorn', 'alles hell'], haube: ['Haube', 'nichts Auffälliges'], cockpit: ['Cockpit', 'keine Warnlampe'], tuer: ['Tür', 'Fenster, Schloss und Radio gehen'], reifen: ['Reifen', 'Luft stimmt, Profil tief genug'], boden: ['Boden', 'trocken'], blech: ['Lack', 'nichts Auffälliges'], heck: ['Licht hinten', 'alles hell'] };
  const LICHTKLAGE = /^(licht|blinker|ruecklicht)$/;
  /** Was an jeder Station auffällt: { station: Text }, leer heißt in Ordnung */
  function befunde(j) {
    const c = CARS[j.car], off = Spiel.offene(j), steht = off.some((v) => /^(startetnicht|adbluetot|drehtnur|keinready|motorfest)$/.test(v.klage)), b = {}, dazu = (s, t) => { b[s] = b[s] ? `${b[s]} ${t}` : t; };
    off.forEach((v) => { const r = rund(c, v); if (r && !(steht && r[2])) dazu(r[0], r[1]); });
    if (c.id !== 'model3') E.auffaellig(j).forEach((t) => { if (/Abblend|vorn|: nichts/.test(t)) dazu('vorn', t); if (/hinten|Rück|Brems|Nebel|Kennz|dritte|: nichts/.test(t)) dazu('heck', t); });
    return b;
  }
  /** Wo nichts kaputt ist, fällt beim Rundgang auch nichts auf */
  const rund = (c, v) => { const r = RUND[v.klage]; return FEHLER[v.fehler].gesund ? null : typeof r === 'function' ? r(c, v) : r; };
  /** Zettel nach dem Rundgang: erst was auffällt, dann was gut ist, dann was man ausgelassen hat */
  function bericht(j, gesehen = Object.keys(STATION)) {
    const b = befunde(j), auf = gesehen.filter((s) => b[s]), gut = gesehen.filter((s) => !b[s]), rest = Object.keys(STATION).filter((s) => !gesehen.includes(s)), namen = (l) => Spiel.aufzaehlen(l.map((s) => STATION[s][0]));
    return [...auf.map((s) => (/^(Licht|Bremse|Blinker|Warn|Rück|Nebel)/.test(b[s]) ? b[s] : `${STATION[s][0]}: ${b[s]}`)), gut.length ? `${namen(gut)}: ${auf.length ? 'in Ordnung' : 'alles in Ordnung'}.` : '', rest.length ? `Nicht angeschaut: ${namen(rest)}.` : ''].filter(Boolean).join(' ');
  }
  /** Fehler, die beim Rundgang an diesen Stationen aufgefallen sind */
  function finde(j, gesehen = Object.keys(STATION)) {
    const c = CARS[j.car], b = befunde(j);
    Spiel.offene(j).forEach((v) => {
      if (LICHTKLAGE.test(v.klage)) { const s = gesehen.find((x) => /vorn|heck/.test(x) && b[x]); if (s) Spiel.entdecke(v, b[s]); return; }
      const r = rund(c, v); if (r && b[r[0]] && gesehen.includes(r[0])) Spiel.entdecke(v, r[1]);
    });
  }
  /** Was der Kunde am Telefon sagt, wenn man ihm noch etwas meldet */
  const ANTWORT = ['Ach, das habe ich ganz vergessen zu sagen! Machen Sie das bitte gleich mit.', 'Ehrlich? Das ist mir nie aufgefallen. Ja bitte, gleich mitmachen.', 'Besser jetzt als am Pannenstreifen. Machen Sie das mit.', 'Wenn er schon bei Ihnen steht, dann gleich alles.'];
  /** Womit der Kunde den nächsten Fehler einleitet */
  const UND = ['Und noch etwas:', 'Ach ja:', 'Fast vergessen:', 'Wenn er schon da ist:', 'Und das auch noch:'];
  const einleitung = (j, i) => UND[(j.id + i) % UND.length];

  // ---------- Ein Auto mit mehr als einem Fehler ----------
  /* Diese Klagen verschweigt der Kunde auch einmal, weil er sie nicht merkt, vergisst oder für normal hält. */
  const HEIMLICH = /^(hupe|startstopp|odtot|vodurst|adblue|rdks|lampenass|quietscht|knarrt|rubbeln|handbremse|poltert|poltertheck|zieht|schief|abrieb|schwimmt|brummt|laut|licht|blinker|ruecklicht|oelleck|service|inspektion|zahnriemen|pfeift|tickert|klopft|mager|kat|klima|geblaese|beschlag|fenster|kurbelei|tuerzu|krach|schiebezu|schiebeschwer|schiebemotor|getrlaut|getrkratzt|autorutscht|autoruck|autolaut|dsgruck|bretthart|klickt|gruenfleck|vibriert|vtlaut|lastschlag|rubbelt|emahlt|scheibe|nassfuss|wischer|windlaut|brummtstehen|airbaglampe|heizkuehl|klingelt|blauqualm|lahm|warmluft|schaltaerger|abslampe|parkbremse|bergmuede|benzindurst|eckequietscht|eckehaengt|entwarm|schalthebel|vtecweg|leersaegt)$/;
  const CHANCE = [.25, .32, .38, .42, .45];
  /** Weitere Fehler für eine neue Anfrage. L = Stufe des Spielers. Nach dem schwersten Fehler kommt nur noch Kleinkram dazu. */
  function wuerfeln(c, erster, L) {
    const G = Spiel.G, mehr = []; if (FEHLER[erster.fehler].gesund || G.fertig < 4 || (G.mehrfach && Math.random() > CHANCE[L - 1])) return mehr;
    const n = L > 2 && Math.random() < .25 ? 2 : 1, grenze = Math.min(L, Spiel.stufeVon(erster) > 3 ? 2 : 3);
    for (let i = 0; i < n; i++) {
      const heimlich = Math.random() < .4, da = [erster, ...mehr];
      const kand = Object.keys(FEHLER).filter((id) => { const f = FEHLER[id], k = KLAGEN[f.c]; return (f.lvl || k.lvl) <= grenze && k.nur(c) && (!f.nur || f.nur(c)) && (!heimlich || HEIMLICH.test(f.c)) && !(f.k && !Spiel.stellen(f, c).length) && Spiel.farben(f, c).length && da.every((v) => vertragen(v.fehler, id, c)); });
      if (!kand.length) break;
      // Erst das Fehlerbild wählen, dann den Fehler, am liebsten einen neuen
      const klage = wuerfel([...new Set(kand.map((id) => FEHLER[id].c))]), l = kand.filter((id) => FEHLER[id].c === klage), neu = l.filter((id) => !G.gelernt.includes(id)), v = Spiel.leiden(wuerfel(neu.length && Math.random() < .75 ? neu : l), c);
      mehr.push(heimlich ? v : { ...v, genannt: 1 });
    }
    if (mehr.length) G.mehrfach = 1; return mehr;
  }

  // ---------- Rundgang ums Auto ----------
  PROBEN.rundgang = { name: 'Rundgang ums Auto', min: 8, spiel: 'rundgang', soll: 'Alles leuchtet, nichts tropft, keine Warnlampe. Was man gleich sieht, muss der Kunde nicht noch einmal herbringen.', ok: (c, j) => bericht(j) };
  const { rahmen, schluss, vorbei, sag, tx, taste, reihe, takt, finger, enge, brumm, at, drehe } = Griff, { ring } = Zeichne, mitte = (l) => [l.reduce((a, p) => a + p[0], 0) / l.length, l.reduce((a, p) => a + p[1], 0) / l.length];
  /** Wo man hinleuchten muss, in Zentimetern am Auto */
  function orte(c) {
    const xf = c.fo, xr = c.fo + c.wb, tuer = c.doors[0], h = c.belt;
    return [['vorn', ...(c.round ? c.round.slice(0, 2) : mitte(c.front))], ['haube', xf + 8, h - 2], ['cockpit', tuer + 52, h + 14], ['tuer', tuer + 62, h - 30], ['reifen', xf, c.R], ['reifen', xr, c.R], ['boden', xf + 58, 3], ['blech', (tuer + 110 + xr) / 2, h - 20], ['heck', ...mitte(c.rear)]];
  }
  function rundgang(o) {
    const c = o.c, j = o.j, m = 280 / (c.L + 12), X = (x) => 10 + (x + 6) * m, Y = (y) => 138 - y * m, b = befunde(j), S = Object.keys(STATION), l = orte(c).map(([s, x, y]) => ({ s, x: enge(X(x), 14, 286), y: Y(y), t: 0 })), seh = [];
    const platt = Spiel.offene(j).some((v) => v.klage === 'platten') ? 'v' : null, fleck = /Ölfleck/.test(b.boden || '') ? `<ellipse cx="${X(c.fo + 58)}" cy="141" rx="24" ry="4.500" fill="#0b0d0e"/><ellipse cx="${X(c.fo + 52)}" cy="140" rx="9" ry="1.500" fill="#8f7a3a" opacity=".8"/>` : '';
    const svg = rahmen('rundgang', { text: 'Leuchte das Auto mit dem Finger ab und bleib kurz stehen, wo es etwas zu sehen gibt.', ...o }, `<rect width="300" height="220" fill="#4d5a57"/><path d="M0 132H300V220H0Z" fill="#8f968f"/>${fleck}<g transform="translate(${X(0)} 138) scale(${m})">${CarArt.draw(c.id, Karo.auto(j, { platt }))}</g>
<defs><radialGradient id="rgv"><stop offset=".5" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="rgm" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="160"><rect width="300" height="160" fill="#fff"/><circle id="rgl" r="44" fill="url(#rgv)"/></mask></defs><rect width="300" height="160" fill="#0a1216" opacity=".82" mask="url(#rgm)"/><path d="M0 160H300V220H0Z" fill="#24312b"/>
${l.map((p, i) => `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><circle r="10" fill="none" stroke="#f2b632" stroke-width="3" stroke-dasharray="0 63" transform="rotate(-90)" id="rr${i}"/><g id="rz${i}"></g></g>`).join('')}${S.map((s, i) => `<g id="rs${s}" opacity=".45">${tx(38 + i % 4 * 75, i < 4 ? 184 : 208, STATION[s][0], 16, '#fff')}</g>`).join('')}`, reihe(taste('Fertig geschaut')));
    let lx = 150, ly = 60, an = false; const zeig = () => at('#rgl', { cx: lx, cy: ly }); zeig();
    // Der Lichtkegel sitzt über dem Finger, sonst verdeckt ihn die Hand
    const hin = (p) => { lx = enge(p[0], 0, 300); ly = enge(p[1] - 24, 0, 158); an = true; zeig(); }; finger(svg, { ab: hin, zug: hin });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!an) return true;
      l.forEach((p, i) => {
        if (p.ok) return; const nah = Math.hypot(p.x - lx, p.y - ly) < 19; p.t = nah ? p.t + dt : Math.max(0, p.t - dt * 2); at(`#rr${i}`, { 'stroke-dasharray': `${enge(p.t / .5, 0, 1) * 63} 63` }); if (p.t < .5) return;
        p.ok = true; const s = p.s, ganz = l.every((q) => q.s !== s || q.ok), rot = ganz && b[s]; at(`#rr${i}`, { opacity: 0 }); document.querySelector(`#rz${i}`).innerHTML = `<circle r="9" fill="${rot ? '#c23a2d' : '#2f7a4a'}" stroke="#fff" stroke-width="1.500"/>${tx(0, 5.5, rot ? '!' : '✓', 15, '#fff')}`; Ton.klick(); brumm(15);
        if (!ganz) return; seh.push(s); const e = document.querySelector(`#rs${s}`); e.setAttribute('opacity', 1); if (rot) { e.querySelector('text').setAttribute('fill', '#ff9a8c'); Ton.pling(); }
        sag(b[s] ? (/^[A-ZÄÖÜ][^:.]{2,16}:/.test(b[s]) ? b[s] : `${STATION[s][0]}: ${b[s]}`) : `${STATION[s][0]}: ${STATION[s][1]}.`, b[s] ? 'rot' : 'gut');
      }); return true;
    });
    document.querySelector('#gk').onclick = () => { if (!seh.length) { Ton.nein(); return sag('Du hast noch nichts abgeleuchtet.', 'rot'); } o.gesehen = [...seh]; o.erg = bericht(j, S.filter((s) => seh.includes(s))); schluss(0, seh.length === S.length ? 'Einmal rundherum. Notiert.' : 'Notiert.'); };
  }
  Object.assign(Griff, { rundgang });

  /** Gesunde Ergebnisse, die bei manchen Fehlern in eigenen Worten stehen. An ihnen fällt kein zweiter Fehler auf, und neben einem kranken Befund bleiben sie weg. */
  const GESUND = new Set(['Alle vier 2,3 bar.', 'Er springt nicht an.', 'Der Anlasser dreht zu müde. So kommt kein Funke.', 'Er dreht nicht durch, also kommt auch kein Funke.', 'Alle vier 1,4 bar.', 'Kein Spiel.', 'Kein Spiel, alle Gelenke straff.', 'Kein Spiel an den Gelenken.', 'Alle Lager straff.', 'Die Augen der Blattfedern sitzen straff.', 'Schwingt einmal nach und steht.', 'Das Geräusch ändert sich beim Lenken kaum.',
    'Stand gut, Farbe normal.', 'Stand gut, frisches Öl, richtige Sorte.', 'Genau in der Mitte. Dem Motor fehlt nichts.', 'Stand richtig, rot und klar.', 'Leerlauf 1,6 bar, 2000 U/min 3,4 bar.', 'Ganz leichter Sog, wie es sein soll.', 'Leichter Sog, wie es sein soll.', 'Alle Zylinder unter 10 %.',
    'Überall feiner Kreuzschliff. Die Kolbenböden sind trocken.', 'Alle Wuchtgewichte sind da.', 'Vorn alles blank und in Ordnung.', 'Vorn alles in Ordnung.', 'Vorn außen 7 mm, innen 7 mm.', 'Links 96 °C, rechts 98 °C.', '0,03 mm Seitenschlag.', 'Dicht.', '12,5 V.', '14,4 V.', '0,1 V. Masse ist gut.',
    'Bricht auf 10,2 V ein, das ist in Ordnung.', 'Bleibt bei 10,7 V, der Anlasser dreht kräftig.', 'Warm ist nichts zu hören.', 'Genau richtig, das Öl ist frisch und hell.', 'Am Messstab dunkel und klar, kein Schleim.', 'Voll und noch ganz hell.', 'Hell und durchsichtig, gleichmäßig bis zum Rand.', 'Scharfer schwarzer Kern, der Rand ist glatt.']);
  const harmlos = (pid, t) => GESUND.has(t) || (typeof PROBEN[pid].ok === 'string' && t === PROBEN[pid].ok);
  window.Mehrere = { GEBIET, STATION, RUND, vertragen, wuerfeln, befunde, bericht, finde, einleitung, orte, harmlos, ANTWORT, HEIMLICH };
})();
