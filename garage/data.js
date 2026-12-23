/* Werkzeug, Betriebsstoffe, Ausbau, Leute. Preise in Euro, leih = Leihgebühr für einen Tag. */
(() => {
  window.TOOLS = {
    ratsche: { name: 'Ratschensatz', preis: 0, art: 'Hand', text: 'Dein Anfang. Geht für fast alles, nur eben Schraube für Schraube von Hand.' },
    lampe: { name: 'UV-Lampe & Kontrastmittel', preis: 35, leih: 5, art: 'Messen', text: 'Macht winzige Lecks sichtbar. Kontrastmittel einfüllen, laufen lassen, leuchten.' },
    stetho: { name: 'Mechaniker-Stethoskop', preis: 18, leih: 3, art: 'Messen', text: 'Lange Metallspitze an Gehäuse halten. So trennt man Lager, Stößel und Ventile nach Gehör.' },
    hammer: { name: 'Hammer-Satz (Stahl, Kupfer, Kunststoff)', preis: 24, leih: 3, art: 'Hand', text: 'Prellschläge lösen, was klemmt. Kunststoff für alles, was heil bleiben soll.' },
    refrakto: { name: 'Refraktometer', preis: 22, leih: 3, art: 'Messen', text: 'Ein Tropfen Kühlmittel aufs Prisma, und du liest den Frostschutz in °C ab.' },
    hebel: { name: 'Montiereisen', preis: 25, leih: 4, art: 'Hand', text: 'Gelenke und Gummilager belasten und das Spiel sehen, das man beim Wackeln am Rad nicht spürt.' },
    kerzen: { name: 'Zündkerzennuss', preis: 20, leih: 3, art: 'Hand', text: 'Dünnwandig, mit Gummieinsatz. Hält die Kerze, damit der Isolator nicht bricht.' },
    messuhr: { name: 'Messuhr & Messschieber', preis: 65, leih: 7, art: 'Messen', text: 'Für Bremsscheiben, Radnaben und alles, wo Hundertstel zählen.' },
    multi: { name: 'Multimeter mit Stromzange', preis: 55, leih: 6, art: 'Messen', text: 'Spannung immer unter Last messen, sonst sieht ein verrottetes Kabel gesund aus.' },
    bremstest: { name: 'Bremsflüssigkeitstester', preis: 45, leih: 6, art: 'Messen', text: 'Erhitzt einen Tropfen bis zum Sieden. Ansehen allein sagt wenig, auch helle Flüssigkeit kann voll Wasser sein.' },
    vakuum: { name: 'Unterdruckprüfer mit Handpumpe', preis: 38, leih: 5, art: 'Messen', text: 'Zeigt, wie stark der Motor saugt, und prüft Membranen, ohne dass er läuft.' },
    kolben: { name: 'Bremskolbenrücksteller', preis: 42, leih: 5, art: 'Hand', text: 'Drückt den Kolben gerade zurück, damit neue dicke Beläge passen.' },
    oelset: { name: 'Ölwanne & Filterschlüssel', preis: 45, leih: 5, art: 'Hand', text: 'Altöl auffangen, Filterdeckel ohne Schraubendreher-Gewalt öffnen.' },
    infra: { name: 'Infrarot-Thermometer', preis: 32, leih: 4, art: 'Messen', text: 'Temperatur aus der Ferne. Zeigt kalte Zonen im Kühler und klemmende Thermostate.' },
    riemenset: { name: 'Riemenlehre & Scheiben-Laser', preis: 58, leih: 7, art: 'Messen', text: 'Die Lehre zeigt, wie tief die Rippen abgefahren sind. Der Laser zeigt, welche Scheibe nicht in einer Linie steht.' },
    strobo: { name: 'Zündlichtpistole', preis: 48, leih: 6, art: 'Diagnose', text: 'Blitzt bei jeder Zündung auf die Kurbelwelle. So sieht man bei laufendem Motor, wann es wirklich zündet.' },
    gelenk: { name: 'Kugelgelenk-Abdrücker', preis: 48, leih: 6, art: 'Abzieher', text: 'Drückt Spurstangen und Traggelenke aus dem Konus, ohne die Manschette zu zerreißen.' },
    sondennuss: { name: 'Lambdasonden-Nuss', preis: 24, leih: 4, art: 'Hand', text: 'Geschlitzt fürs Kabel. Sonden sitzen heiß und fest.' },
    seeger: { name: 'Seegerringzangen-Satz', preis: 32, leih: 5, art: 'Hand', text: 'Für Sicherungsringe innen und außen, gerade und gewinkelt. Mit dem Schraubenzieher springt so ein Ring quer durch die Werkstatt.' },
    eintreiber: { name: 'Simmerring-Eintreiber', preis: 58, leih: 7, art: 'Pressen', text: 'Setzt Wellendichtringe gerade ein. Schief heißt undicht.' },
    endo: { name: 'Endoskop-Kamera', preis: 95, leih: 10, art: 'Messen', text: 'Durchs Kerzenloch in den Zylinder schauen, statt den Kopf abzunehmen.' },
    heber: { name: 'Rangierwagenheber & Böcke', preis: 140, leih: 12, art: 'Heben', text: 'Schluss mit dem Bordwagenheber. Arbeiten unter dem Auto gehen viel schneller.' },
    dreh: { name: 'Drehmomentschlüssel', preis: 90, leih: 8, art: 'Hand', text: 'Klickt bei erreichtem Moment. Ohne ihn ziehst du nach Gefühl an.' },
    winkel: { name: 'Drehwinkelscheibe', preis: 28, leih: 4, art: 'Hand', text: 'Dehnschrauben werden nach Moment noch um einen festen Winkel weitergedreht.' },
    obd: { name: 'Fehlerauslesegerät', preis: 160, leih: 15, art: 'Diagnose', text: 'Liest Fehlercodes. Ein Code nennt das Symptom, nicht das kaputte Teil.' },
    kompri: { name: 'Kompressions- & Druckverlusttester', preis: 85, leih: 9, art: 'Diagnose', text: 'Zeigt nicht nur, dass ein Zylinder undicht ist, sondern wohin die Luft verschwindet.' },
    druck: { name: 'Kraftstoff- & Öldruckprüfer', preis: 110, leih: 11, art: 'Diagnose', text: 'Das Manometer glaubt keinem Sensor.' },
    abdrueck: { name: 'Kühlsystem-Abdrückpumpe', preis: 120, leih: 12, art: 'Diagnose', text: 'Setzt das kalte System unter Druck. Prüft auch den Deckel.' },
    co2: { name: 'CO₂-Lecktester', preis: 60, leih: 7, art: 'Diagnose', text: 'Blaue Prüfflüssigkeit wird gelb, wenn Abgas im Kühlwasser ist.' },
    feder: { name: 'Federspanner', preis: 110, leih: 11, art: 'Pressen', text: 'Eine gespannte Fahrwerksfeder hat die Kraft einer halben Tonne. Nie ohne.' },
    akku: { name: 'Akku-Ratsche 12 V', preis: 180, leih: 16, art: 'Akku', text: 'Schrauben raus mit einem Druck statt mit vielen Schwüngen. Spart ein Viertel der Zeit.' },
    abzieher: { name: 'Abzieher-Satz (2- und 3-Arm, Gleithammer)', preis: 190, leih: 17, art: 'Abzieher', text: 'Holt Naben, Riemenräder und Antriebswellen runter, ohne sie zu verbiegen.' },
    gewinde: { name: 'Gewinde-Reparatursatz', preis: 65, leih: 8, art: 'Spezial', text: 'Bohrer, Gewindeschneider und Einsätze aus Stahldraht. Rettet ausgerissene Gewinde in Alu.' },
    arret: { name: 'Arretierwerkzeug Motorsteuerung', preis: 220, leih: 20, art: 'Spezial', text: 'Hält Kurbel- und Nockenwelle fest. Ein Zahn daneben reicht für krumme Ventile.' },
    rauch: { name: 'Rauchgenerator', preis: 240, leih: 20, art: 'Diagnose', text: 'Nebel in den Ansaugtrakt oder Auspuff. Wo es qualmt, ist das Loch.' },
    schlag: { name: 'Akku-Schlagschrauber 18 V', preis: 290, leih: 24, art: 'Akku', text: 'Alle Schrauben in einem Rutsch lösen. Zum Festziehen trotzdem den Drehmomentschlüssel.' },
    akkudreh: { name: 'Akku-Drehmomentschlüssel', preis: 780, leih: 38, art: 'Akku', text: 'Wert einstellen, Abzug halten: Er dreht ein und schaltet beim eingestellten Moment von selbst ab, von 4 bis 250 Nm. Einen falschen Wert zieht er genauso brav fest.' },
    induktion: { name: 'Induktionsheizgerät', preis: 380, leih: 28, art: 'Akku', text: 'Macht festgerostete Muttern in Sekunden glühend, ohne offene Flamme.' },
    lineal: { name: 'Haarlineal & Fühlerlehre', preis: 55, leih: 6, art: 'Messen', text: 'Prüft, ob ein Zylinderkopf plan ist, und misst Spalte, in die kein Messschieber kommt, etwa am Synchronring.' },
    lamelle: { name: 'Spezialsatz für Automatikgetriebe', preis: 340, leih: 28, art: 'Spezial', text: 'Federpresse, Montagehülsen und Lehren. Ohne ihn bekommt man die Kupplungspakete nicht heil auseinander, und das Lamellenspiel misst man auch damit.' },
    platte: { name: 'Heizplatte mit Temperaturfühler', preis: 85, leih: 9, art: 'Pressen', text: 'Wärmt Lager und Zahnräder auf rund 100 °C. Dann rutschen sie auf die Welle, und der Hammer bleibt liegen.' },
    presse: { name: 'Hydraulikpresse 20 t', preis: 460, leih: 32, art: 'Pressen', text: 'Radlager und Buchsen gerade ein- und auspressen. Hammer war gestern.' },
    getr: { name: 'Getriebeheber & Zentrierdorn', preis: 480, leih: 35, art: 'Heben', text: 'Trägt das Getriebe und zentriert die Kupplungsscheibe, sonst findet die Welle nicht rein.' },
    obd2: { name: 'Profitester mit Live-Daten & Oszilloskop', preis: 890, leih: 45, art: 'Diagnose', text: 'Gemischtrimm, Sondenbilder, Steuerzeiten und Getriebewerte in Echtzeit. Hier fängt echte Diagnose an.' },
    schweiss: { name: 'Schutzgas-Schweißgerät & Trennschleifer', preis: 430, leih: 28, art: 'Maschine', text: 'Auspuff heraustrennen und einschweißen. Batterie vorher abklemmen, Kohlenmonoxidmelder nicht vergessen.' },
    achs: { name: '3D-Achsmessgerät', preis: 2400, leih: 45, art: 'Maschine', text: 'Kameras und Tafeln an den Rädern. Zeigt Spur und Sturz auf die Winkelminute.' },
    montier: { name: 'Reifenmontier- & Wuchtmaschine', preis: 1300, leih: 25, art: 'Maschine', text: 'Eigene Reifen aufziehen. Geliehen heißt: der Reifenhändler nebenan macht es.' },
    klima: { name: 'Klimaservicegerät', preis: 1900, leih: 60, art: 'Maschine', text: 'Saugt Kältemittel ab, zieht Vakuum, füllt auf das Gramm genau.' },
    schicht: { name: 'Lackschichtdickenmesser', preis: 75, leih: 8, art: 'Messen', text: 'Misst durch den Lack bis aufs Blech. Zeigt Nachlackierungen und versteckten Spachtel, auf Kunststoff zeigt er nichts.' },
    tageslicht: { name: 'Tageslichtlampe', preis: 60, leih: 6, art: 'Lack', text: 'Zeigt Farben auch um 17 Uhr im Dezember so, wie sie draußen aussehen.' },
    ausbeul: { name: 'Ausbeul-Set (Hebel, Handfaust, Hammer)', preis: 95, leih: 10, art: 'Lack', text: 'Drückt und klopft Blech zurück. Ist der Lack heil, brauchst du danach nicht einmal Farbe.' },
    polier: { name: 'Poliermaschine', preis: 140, leih: 12, art: 'Lack', text: 'Holt Kratzer aus dem Klarlack und den Glanz zurück.' },
    exzenter: { name: 'Exzenterschleifer mit Absaugung', preis: 160, leih: 14, art: 'Lack', text: 'Schleift schneller und ohne Riefen. Ohne ihn geht es mit dem Schleifklotz.' },
    pistole: { name: 'Lackierpistole, Kompressor & Atemschutz', preis: 320, leih: 26, art: 'Lack', text: 'HVLP-Pistole mit drei Düsen. Dazu die Maske mit A2P3-Filter, denn Härter enthält Isocyanate.' },
    kabine: { name: 'Lackierkabine mit Heizung', preis: 4800, leih: 70, art: 'Lack', text: 'Gefilterte Luft und 60 °C. Klarlack ist in 40 Minuten hart statt morgen, und fast ohne Staub.' },
    hv: { name: 'Hochvolt-Ausrüstung & Schulung', preis: 2600, leih: 120, art: 'Spezial', text: 'Isolierte Werkzeuge, 1000-V-Handschuhe, zweipoliger Spannungsprüfer und der Schein dazu.' },
  };

  /** Betriebsstoffe. gebinde = Menge je Kauf */
  window.STOFFE = {
    o10w40: { name: 'Motoröl 10W-40', art: 'oel', ein: 'l', gebinde: 5, preis: 24, text: 'Teilsynthetisch, für ältere Motoren. Auch VW 505 00.' },
    oll: { name: 'Motoröl 5W-30 Longlife', art: 'oel', ein: 'l', gebinde: 5, preis: 42, text: 'Freigaben VW 504 00/507 00, BMW LL-04, dexos2. Aschearm für Partikelfilter.' },
    o5w40: { name: 'Motoröl 0W/5W-40', art: 'oel', ein: 'l', gebinde: 5, preis: 40, text: 'Freigaben MB 229.5, Porsche A40, passt auch für Fiat 5W-40.' },
    oa5: { name: 'Motoröl 5W-30 A5', art: 'oel', ein: 'l', gebinde: 5, preis: 38, text: 'Leichtlauföl nach ACEA A5, etwa für Volvo.' },
    oeco: { name: 'Motoröl 5W-20 EcoBoost', art: 'oel', ein: 'l', gebinde: 5, preis: 46, text: 'WSS-M2C948-B. Pflicht für Motoren, deren Zahnriemen im Öl läuft.' },
    ous: { name: 'Motoröl 5W-20/5W-30 US', art: 'oel', ein: 'l', gebinde: 5, preis: 39, text: 'MS-6395 für Chrysler und Jeep, auch für Fords US-V8.' },
    o0w20: { name: 'Motoröl 0W-20', art: 'oel', ein: 'l', gebinde: 5, preis: 44, text: 'Sehr dünn, für Hybride, deren Motor ständig startet und stoppt.' },
    atf4: { name: 'ATF+4', art: 'atf', ein: 'l', gebinde: 5, preis: 58, text: 'Für die Automatikgetriebe von Chrysler und Jeep. Mit einem anderen ATF rupft bei ihnen die Kupplung im Wandler.' },
    mb14: { name: 'ATF nach MB 236.14', art: 'atf', ein: 'l', gebinde: 5, preis: 72, text: 'Für die Fünfgang-Automatik 722.6 von Mercedes. Löst die älteren Freigaben dieses Getriebes ab.' },
    dex: { name: 'ATF Dexron III/Mercon', art: 'atf', auch: 'getr', ein: 'l', gebinde: 5, preis: 29, text: 'Verbreitetes Automatiköl, aber mit anderen Reibwerten als ATF+4 und das Öl von Mercedes. Manche Schaltgetriebe aus den USA laufen auch damit.' },
    gl4: { name: 'Schaltgetriebeöl 75W-90 GL-4', art: 'getr', ein: 'l', gebinde: 1, preis: 14, text: 'Für Schaltgetriebe mit Synchronringen aus Messing. Der Ring muss das Rad bremsen, also darf das Öl nicht zu gut schmieren.' },
    gl45: { name: 'Transaxle-Öl 75W-90 GL-4/GL-5', art: 'getr', ein: 'l', gebinde: 1, preis: 21, text: 'Für Getriebe, bei denen der Achsantrieb im selben Gehäuse sitzt, etwa Audi mit Längsmotor und Porsche 911. Schont das Messing und trägt trotzdem die Kegelräder.' },
    gl5: { name: 'Achsöl 75W-90 GL-5', art: 'getr', ein: 'l', gebinde: 1, preis: 11, text: 'Für Hinterachsen mit Kegelrädern. Doppelt so viel Schwefel und Phosphor gegen Fressen. Synchronringe aus Messing rutschen darin.' },
    oat: { name: 'Kühlmittel-Konzentrat OAT (rot/violett)', art: 'kuehl', ein: 'l', gebinde: 5, preis: 21, text: 'Silikatfrei oder silikatarm. VW-Gruppe, Opel, Ford, Renault, Fiat, Japaner, Tesla.' },
    g48: { name: 'Kühlmittel-Konzentrat G48/G05 (blau/gelb)', art: 'kuehl', ein: 'l', gebinde: 5, preis: 21, text: 'Mit Silikat. BMW, Mini, Mercedes, Volvo, Chrysler, Jeep.' },
    dest: { name: 'Destilliertes Wasser', art: 'wasser', ein: 'l', gebinde: 5, preis: 4, text: 'Zum Mischen mit Kühlmittel. Leitungswasser hinterlässt Kalk.' },
    kaelte: { name: 'Kältemittel R134a', art: 'klima', ein: 'kg', gebinde: 1, preis: 64, text: 'Wird gewogen, nicht nach Druck gefüllt.' },
    dot4: { name: 'Bremsflüssigkeit DOT 4', art: 'dose', ein: 'Flaschen', gebinde: 1, preis: 11, text: 'Zieht Wasser aus der Luft, darum nur frisch geöffnet verwenden. Frisst Lack.' },
    ringe: { name: 'Kupferringe, sortiert', art: 'dose', ein: 'Stück', gebinde: 20, preis: 8, text: 'Dichtringe für Ablassschrauben und Hohlschrauben. Jeder dichtet genau einmal.' },
    dicht: { name: 'Dichtmasse (Silikon, ölfest)', art: 'dose', ein: 'Tuben', gebinde: 1, preis: 9, text: 'Für Ölwannen und Steuerdeckel. Dünne Raupe, sonst landet der Rest im Ölsieb.' },
    rost: { name: 'Rostlöser', art: 'dose', ein: 'Dosen', gebinde: 3, preis: 14, text: 'Einsprühen, zehn Minuten warten. Löst, was der Winter verschweißt hat.' },
    reiniger: { name: 'Bremsenreiniger', art: 'dose', ein: 'Dosen', gebinde: 6, preis: 15, text: 'Entfettet alles. Ohne ihn keine saubere Arbeit an Bremse, Dichtflächen und Sensoren.' },
    sicher: { name: 'Sicherungssortiment', art: 'dose', ein: 'Stück', gebinde: 24, preis: 9, text: 'Flachsicherungen von 5 bis 40 Ampere. Beige 5, braun 7,5, rot 10, blau 15, gelb 20, klar 25, grün 30, orange 40.' },
    verbinder: { name: 'Quetschverbinder & Schrumpfschlauch', art: 'dose', ein: 'Sätze', gebinde: 4, preis: 12, text: 'Für geflickte Kabel. Der Kleber im Schlauch schmilzt mit und hält das Wasser draußen.' },
    klimarein: { name: 'Klimareiniger-Schaum', art: 'dose', ein: 'Dosen', gebinde: 2, preis: 17, text: 'Kommt mit einer Sonde direkt auf den Verdampfer. Duftspray im Fußraum überdeckt nur.' },
    spray: { name: 'Silikonspray', art: 'dose', ein: 'Anwendungen', gebinde: 6, preis: 8, text: 'Macht Gummi wieder rutschig. Öl und Fett lassen ihn aufquellen.' },
    butyl: { name: 'Butylband', art: 'dose', ein: 'Rollen', gebinde: 3, preis: 14, text: 'Klebt die Dichtfolie in der Tür fest. Bleibt jahrelang weich und hält das Wasser zurück.' },
    silikon: { name: 'Silikonentferner', art: 'lack', ein: 'Anwendungen', gebinde: 6, preis: 14, text: 'Entfettet vor jedem Spachteln und Spritzen. Ein Fingerabdruck reicht für einen Krater.' },
    papier: { name: 'Schleifpapier, P80 bis P2000', art: 'lack', ein: 'Bögen', gebinde: 8, preis: 16, text: 'Kleine Zahl ist grob. Von Stufe zu Stufe höchstens verdoppeln.' },
    band: { name: 'Lackierband & Abdeckpapier', art: 'lack', ein: 'Rollen', gebinde: 4, preis: 18, text: 'Für scharfe Kanten. Malerkrepp aus dem Baumarkt weicht im Lösemittel auf.' },
    spachtel: { name: 'Polyesterspachtel mit Härter', art: 'lack', ein: 'Portionen', gebinde: 3, preis: 19, text: 'Füllt bis zwei Millimeter auf blankem Blech. Zwei Prozent Härter, fünf Minuten Zeit.' },
    haft: { name: 'Haftvermittler für Kunststoff', art: 'lack', ein: 'Anwendungen', gebinde: 3, preis: 17, text: 'Ohne ihn blättert der Lack von der Stoßstange wie Sonnenbrand.' },
    fueller: { name: '2K-Füller mit Härter', art: 'lack', ein: 'Füllungen', gebinde: 3, preis: 34, text: 'Grau und dick. Schützt das Blech und schluckt Schleifriefen.' },
    klar: { name: '2K-Klarlack mit Härter', art: 'lack', ein: 'Füllungen', gebinde: 3, preis: 39, text: 'Macht den Glanz und hält UV-Licht ab. Zwei Teile Lack, ein Teil Härter.' },
    knete: { name: 'Reinigungsknete', art: 'lack', ein: 'Stück', gebinde: 5, preis: 16, text: 'Zieht Flugrost und Sprühnebel aus dem Lack, ohne ihn anzuschleifen.' },
    politur: { name: 'Politur', art: 'lack', ein: 'Anwendungen', gebinde: 5, preis: 24, text: 'Nimmt zwei, drei Mikrometer Klarlack weg und damit die feinen Kratzer.' },
  };
  const OEL = { '10W-40': 'o10w40', '10W-30': 'o10w40', 'VW 505 00': 'o10w40', 'VW 504 00': 'oll', 'VW 507 00': 'oll', 'BMW LL-04': 'oll', 'dexos2 5W-30': 'oll', '5W-40': 'o5w40', 'MB 229.5': 'o5w40', 'Porsche A40 0W-40': 'o5w40', 'ACEA A5 5W-30': 'oa5', 'WSS-M2C948-B': 'oeco', 'MS-6395 5W-30': 'ous', 'MS-6395 5W-20': 'ous', '5W-20': 'ous', '0W-20': 'o0w20' };
  /** Welcher Stoff gehört in dieses Auto? */
  window.richtig = (car, art) => (art === 'oel' ? OEL[car.oelspez] : art === 'atf' ? (car.id === 'w204' ? 'mb14' : 'atf4') : art === 'getr' ? { mustang: 'dex', a4: 'gl45', p911: 'gl45' }[car.id] || 'gl4' : art === 'klima' ? 'kaelte' : /BMW|Mini|Mercedes|Volvo|Chrysler|Jeep/.test(car.marke) ? 'g48' : 'oat');
  window.menge = (car, art) => (art === 'oel' ? car.oel : art === 'atf' ? (Automat.nag(car) ? 5 : 4) : art === 'getr' ? (/^(mustang|a4|p911)$/.test(car.id) ? 3 : 2) : art === 'klima' ? 0.55 : 5);
  window.KUEHLNAME = (car) => (window.richtig(car, 'kuehl') === 'g48' ? 'Hybrid-Kühlmittel G48/G05' : 'OAT-Kühlmittel');

  window.BUEHNEN = [
    { name: 'Boden', preis: 0, tempo: 1, text: 'Betonboden. Mit Wagenheber geht es, mit Rücken eher nicht.' },
    { name: 'Scherenbühne', preis: 750, tempo: .85, hub: 26, text: 'Gebraucht vom Reifenhändler. Kurzhub, hebt auf Kniehöhe. Gut für Räder, Bremsen und Fahrwerk.' },
    { name: 'Zwei-Säulen-Bühne', preis: 2300, tempo: .7, hub: 95, text: 'Volle Höhe, Unterboden frei. Damit machen Kupplung und Automatik wieder Spaß.' },
    { name: 'Zwei-Säulen-Bühne Pro', preis: 5200, tempo: .55, hub: 95, text: 'Mit Achsheber, LED-Licht und Druckluft an jeder Säule. Der Luxus der Großen.' },
  ];
  window.PLATZ = [0, 700, 2400, 5200]; // Arbeitsplatz 2, 3, 4
  window.HOF = [0, 150, 350, 700, 1200]; // Stellplätze auf dem Hof
  window.DEKO = {
    radio: { name: 'Altes Kofferradio', preis: 60, text: 'Gute Laune. Kunden warten einen Tag länger geduldig.' },
    boden: { name: 'Epoxidboden', preis: 420, text: 'Hellgrau, glänzend, in fünf Minuten gewischt.' },
    licht: { name: 'LED-Röhren', preis: 260, text: 'Wer sieht, was er tut, arbeitet 5 % schneller.' },
    neon: { name: 'Leuchtschild', preis: 750, text: 'Man findet dich jetzt auch nachts. Mehr Anfragen pro Tag.' },
    kaffee: { name: 'Siebträgermaschine', preis: 520, text: 'Kunden geben mehr Trinkgeld.' },
    hund: { name: 'Werkstatthund Bolzen', preis: 180, text: 'Schläft viel. Kann nichts. Unverzichtbar.' },
    pflanze: { name: 'Gummibaum', preis: 35, text: 'Überlebt sogar hier.' },
  };
  window.LEUTE = {
    jolanda: { name: 'Jolanda', rolle: 'Gesellin, Fahrwerk & Bremse', lohn: 95, tempo: 1, kann: ['rad', 'reifen', 'fahrwerk', 'hydr', 'luft', 'strom', 'sich', 'leucht', 'tuerin', 'oel', 'kuehl'], lvl: 2, haut: '#e2b08c', haar: '#5a2f1d', text: 'Baut schneller zusammen, als du zerlegen kannst. Redet dabei über Handball.' },
    ferdi: { name: 'Ferdi', rolle: 'Motorenmann', lohn: 120, tempo: .9, kann: ['motor', 'riemen', 'zahn', 'kette', 'kopf', 'abgas', 'oel', 'kuehl', 'luft', 'strom', 'sich'], lvl: 3, haut: '#f0c9a4', haar: '#c9c9c4', text: 'Vierzig Jahre Zylinderköpfe. Hört eine gelängte Kette durchs Telefon.' },
    walt: { name: 'Walt', rolle: 'Getriebe & US-Cars', lohn: 160, tempo: .8, kann: ['kupplung', 'schalt', 'wellen', 'automatik', 'atrieb', 'trommel', 'rad', 'riemen', 'kopf', 'kette', 'abgas', 'motor', 'oel', 'strom', 'fahrwerk', 'hv', 'kuehl', 'zahn', 'reifen', 'karov', 'karoh', 'sich', 'leucht', 'tuerin', 'hydr', 'luft'], lvl: 4, haut: '#9a6a48', haar: '#26201c', text: 'Kommt aus Detroit, blieb wegen der Knödel. Kann alles, kostet alles.' },
  };
  window.STUFEN = [
    { name: 'Hobbyschrauber', xp: 0, satz: 48 }, { name: 'Lehrling', xp: 45, satz: 60 }, { name: 'Geselle', xp: 150, satz: 74 },
    { name: 'Altgeselle', xp: 340, satz: 90 }, { name: 'Meister', xp: 640, satz: 106 }, { name: 'Legende', xp: 1100, satz: 125 },
  ];
  window.KUNDEN = ['Frau Brandl', 'Herr Yilmaz', 'Familie Oberhauser', 'Tina K.', 'Herr Novak', 'Frau Dr. Lang', 'Milan', 'Oma Hedwig', 'Herr Petrović', 'Sophie', 'Pfarrer Klein', 'Bäckerei Huber', 'Aylin', 'Herr Steiner', 'Frau Weiss', 'DJ Rico', 'Herr Fischer', 'Lena & Paul', 'Fahrschule Moser', 'Herr Okafor', 'Frau Szabó', 'Tobi', 'Notarin Graf', 'Herr Wimmer'];
})();
