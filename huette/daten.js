/* Alles, was man nachschlagen kann: Anlagen, Regler, Teile, Störungsfälle, Produkte, Rohstoffe, Handbuch.
   Zahlen sind gerundete Richtwerte aus der Praxis, zum Lernen gedacht, keine Werksvorschrift. */
(function (raum) {
'use strict';
const LOS = 180; // Tonnen je Schmelze, die Rechengröße des ganzen Werks

/* Regler: [Schlüssel, Name, min, max, Schritt, Einheit, Anfangswert]
   je 'produkt': das Rezept gilt für jede Stahlsorte einzeln. je 'anlage': ein Wert für alles.
   Teile: leben in Betriebstagen, dauer in Stunden, lief in Tagen, preis in Tausend Euro */
const ANLAGE = {
  hafen: { name: 'Hafen', je: 'anlage', regler: [], energie: ['Strom', 'Fahrwerksbremse'],
    mess: { strom: ['Hubmotor, Strom', '210 A, ruhig'], seil: ['Seile, Sichtprüfung', 'keine Drahtbrüche'], spur: ['Fahrwerk, Schräglauf', '4 mm'], umr: ['Umrichter, Meldung', 'keine'] },
    teile: {
      seile: { name: 'Greiferseile', leben: 13, dauer: 5, gewerk: 'mech', hand: 'kreuz', preis: 28, lief: 2,
        fall: { klage: 'Der Greifer schließt schief und verliert Ladung.', b: { seil: '11 Drahtbrüche auf einer Schlaglänge', strom: '205 A, ruckelt beim Schließen' }, warum: 'Viele Drahtbrüche auf kurzer Länge heißt: Das Seil ist ablegereif. Es längt sich ungleich, deshalb schließen die Greiferschalen schief. Der Motor kann nichts dafür, sein Strom ist normal hoch.' } },
      fahrwerk: { name: 'Kranfahrwerk', leben: 24, dauer: 9, gewerk: 'mech', hand: 'richten', preis: 55, lief: 4,
        fall: { klage: 'Der Kran kreischt beim Fahren und bleibt stehen.', b: { spur: '31 mm', strom: '210 A am Hub, Fahrmotor am Anschlag' }, warum: 'Der Kran läuft schräg, der Spurkranz reibt an der Schiene. Das kreischt und bremst. Hub und Seile sind in Ordnung.' } },
      umrichter: { name: 'Umrichter Hubwerk', leben: 28, dauer: 4, gewerk: 'elek', hand: 'klemmen', preis: 70, lief: 5,
        fall: { klage: 'Das Hubwerk hebt nicht mehr, die Bremse bleibt zu.', b: { umr: 'Erdschluss Phase V', strom: '0 A' }, warum: 'Kein Strom am Motor und eine Erdschlussmeldung: Der Umrichter sperrt, um sich zu schützen. Die Bremse fällt ohne Strom ein, das ist Absicht und kein Bremsschaden.' } },
    } },
  baender: { name: 'Förderbänder', je: 'anlage', regler: [['band', 'Kokspellets-Band fährt', 0, 2, 1, '', 1]], energie: ['Strom', 'Spanngewicht'],
    mess: { lauf: ['Gurtlauf, Versatz', '12 mm'], schlupf: ['Trommel zu Gurt, Schlupf', '0,5 %'], rolle: ['Tragrollen, wärmste Stelle', '41 °C'], gurt: ['Gurt, Sichtprüfung', 'Deckplatte 9 mm'] },
    teile: {
      gurt: { name: 'Fördergurt', leben: 15, dauer: 8, gewerk: 'mech', hand: 'gurt', preis: 45, lief: 3,
        fall: { klage: 'Der Gurt läuft seitlich an und die Schieflaufwächter schalten ab.', b: { lauf: '95 mm, wandert bei jedem Umlauf an derselben Stelle', gurt: 'Verbindung schief, Deckplatte 3 mm' }, warum: 'Der Versatz kommt bei jedem Umlauf an derselben Gurtstelle. Also sitzt der Fehler im Gurt, in der Verbindung. Läge er an einer Rolle, würde der Gurt immer am selben Ort im Gerüst weglaufen.' } },
      rollen: { name: 'Tragrollen', leben: 18, dauer: 5, gewerk: 'mech', hand: 'gurt', preis: 18, lief: 1,
        fall: { klage: 'Unter dem Erzband riecht es verbrannt.', b: { rolle: '136 °C an Station 47', lauf: '38 mm, immer bei Station 47' }, warum: 'Eine Rolle ist fest, der Gurt schleift darüber und heizt sie auf. Bei Kohle und Koks ist das die häufigste Brandursache an Bändern.' } },
      trommel: { name: 'Antriebstrommel', leben: 26, dauer: 10, gewerk: 'mech', hand: 'richten', preis: 60, lief: 5,
        fall: { klage: 'Das Band bleibt beladen stehen, der Motor dreht weiter.', b: { schlupf: '34 %', gurt: 'Deckplatte 9 mm, Unterseite blank poliert' }, warum: 'Die Trommel dreht schneller als der Gurt: Der Reibbelag ist abgefahren. Der Gurt selbst ist noch dick genug.' } },
    } },
  sinter: { name: 'Sinteranlage', je: 'anlage', energie: ['Strom', 'Zündgas', 'Saugzug'],
    regler: [['v', 'Bandgeschwindigkeit', 1.5, 3.6, 0.1, 'm/min', 2.4], ['grus', 'Koksgrus', 3, 6.5, 0.1, '%', 4.6], ['bas', 'Basizität CaO/SiO₂', 1.2, 2.4, 0.1, '', 1.8]],
    mess: { unter: ['Unterdruck im Saugkasten', '150 mbar'], vib: ['Gebläselager, Schwingung', '2,1 mm/s'], zuend: ['Zündhaube, Temperatur', '1180 °C'], rost: ['Rostwagen, Spaltmaß', '6 mm'] },
    teile: {
      rost: { name: 'Rostwagen', leben: 16, dauer: 8, gewerk: 'mech', hand: 'naht', preis: 40, lief: 3,
        fall: { klage: 'Unter dem Band liegt glühender Sinter, die Leistung bricht ein.', b: { rost: '22 mm, Roststäbe fehlen', unter: '95 mbar' }, warum: 'Durch fehlende Roststäbe fällt Mischung durch und Falschluft strömt nach. Deshalb sinkt der Unterdruck, obwohl das Gebläse ruhig läuft.' } },
      geblaese: { name: 'Saugzug-Lager', leben: 22, dauer: 10, gewerk: 'mech', hand: 'richten', preis: 75, lief: 5,
        fall: { klage: 'Der Unterdruck schwankt, der Boden zittert.', b: { vib: '11,8 mm/s, vor allem doppelte Drehfrequenz', unter: '120 mbar, schwankt' }, warum: 'Starke Schwingung bei der doppelten Drehfrequenz deutet auf eine schlecht ausgerichtete Kupplung. Eine reine Unwucht würde sich bei der einfachen Drehfrequenz zeigen.' } },
      haube: { name: 'Zündhaube', leben: 25, dauer: 14, gewerk: 'feuer', hand: 'spritzen', preis: 50, lief: 4,
        fall: { klage: 'Die obere Schicht kommt roh und staubig vom Band.', b: { zuend: '890 °C, Mantel außen 210 °C' }, warum: 'Die Haube wird innen nicht mehr heiß, dafür außen: Die Ausmauerung ist weg. Ohne Zündung brennt der Koksgrus in der obersten Schicht nicht an.' } },
    } },
  hochofen: { name: 'Hochofen', je: 'anlage', energie: ['Heißwind', 'Gichtgas', 'Kühlwasser', 'Kohlenstaub'],
    regler: [['wind', 'Windmenge', 60, 115, 1, '%', 95], ['koks', 'Koksrate', 280, 440, 5, 'kg/t', 355], ['kohle', 'Kohlenstaub', 0, 200, 5, 'kg/t', 130], ['hw', 'Heißwind', 1000, 1230, 10, '°C', 1120], ['sinter', 'Sinter im Möller', 40, 85, 1, '%', 62]],
    mess: { wasser: ['Blasformen, Wasserverlust', '0 l/min'], gas: ['Gichtgas, Wasserstoff', '3,5 %'], loch: ['Stichlochlänge', '3,1 m'], hw: ['Winderhitzer, Kuppel', '1340 °C'], gicht: ['Gichtdruck', '2,4 bar'] },
    teile: {
      blasform: { name: 'Blasformen', leben: 17, dauer: 7, gewerk: 'mech', hand: 'kreuz', preis: 65, lief: 3,
        fall: { klage: 'Aus einer Windform kommt Dampf, eine Stelle im Ofen wird dunkel.', b: { wasser: '46 l/min an Form 14', gas: '6,8 %' }, warum: 'Wasser läuft aus der Kupferform in den Ofen und zerfällt zu Wasserstoff. Beides zusammen, Wasserverlust und viel Wasserstoff im Gichtgas, ist eindeutig. Weiterfahren kühlt den Herd aus.' } },
      stichloch: { name: 'Stichloch', leben: 11, dauer: 6, gewerk: 'feuer', hand: 'abstich', preis: 30, lief: 1,
        fall: { klage: 'Der Abstich spritzt und läuft viel zu schnell aus.', b: { loch: '1,9 m, ausgewaschen' }, warum: 'Das Stichloch ist zu kurz. Es braucht frische Stopfmasse in mehreren Abstichen, damit sich innen wieder ein Pilz aufbaut. Zu kurz heißt auch: Der Herdmantel wird dort heiß.' } },
      winderhitzer: { name: 'Winderhitzer', leben: 27, dauer: 16, gewerk: 'feuer', hand: 'spritzen', preis: 95, lief: 6,
        fall: { klage: 'Der Heißwind wird nicht mehr heiß genug.', b: { hw: '1090 °C, Brennerschacht glüht außen' }, warum: 'Die Kuppel bleibt kalt und der Brennerschacht ist außen heiß: Das Mauerwerk zwischen Brennschacht und Gitterschacht ist undicht, das Gas nimmt die Abkürzung.' } },
      gicht: { name: 'Gichtverschluss', leben: 24, dauer: 10, gewerk: 'mech', hand: 'naht', preis: 80, lief: 5,
        fall: { klage: 'Oben zischt es, der Ofen hält den Druck nicht.', b: { gicht: '1,1 bar', gas: '3,4 %' }, warum: 'Der Druck fehlt nur oben, das Gas selbst ist normal zusammengesetzt. Also ist kein Wasser im Ofen, sondern die Dichtklappe am Gichtverschluss undicht.' } },
    } },
  stahlwerk: { name: 'Stahlwerk', je: 'produkt', energie: ['Sauerstoff', 'Strom', 'Kippantrieb', 'Argon'],
    regler: [['mg', 'Entschwefelung', 0, 1.6, 0.1, 'kg/t', 0.6], ['schrott', 'Schrott', 5, 30, 1, '%', 18], ['o2', 'Sauerstoff', 46, 58, 0.5, 'm³/t', 52], ['beh', 'Behandlung', 0, 2, 1, '', 0]],
    mess: { mantel: ['Tiegel, Außenmantel', '260 °C'], lanze: ['Lanze, Kühlwasser hin/rück', '22 / 34 °C'], kipp: ['Kippantrieb, Schwingung', '1,4 mm/s'], laser: ['Reststärke der Ausmauerung', '520 mm'] },
    teile: {
      futter: { name: 'Tiegelausmauerung', leben: 14, dauer: 12, gewerk: 'feuer', hand: 'spritzen', preis: 85, lief: 3,
        fall: { klage: 'Am Tiegel ist ein Fleck, der im Dunkeln rot leuchtet.', b: { mantel: '640 °C am Badspiegel', laser: '95 mm am Badspiegel' }, warum: 'Am Badspiegel greift die Schlacke am stärksten an. Heißer Mantel und dünne Restwand passen zusammen. Noch eine Schmelze und der Stahl steht in der Grube.' } },
      lanze: { name: 'Sauerstofflanze', leben: 13, dauer: 3, gewerk: 'mech', hand: 'kreuz', preis: 22, lief: 1,
        fall: { klage: 'Die Schmelze kocht über, die Lanze wurde notgezogen.', b: { lanze: '22 / 61 °C', laser: '510 mm' }, warum: 'Das Rückwasser ist viel zu heiß: Der Lanzenkopf ist abgebrannt, der Strahl trifft unsauber. Kommt dort Wasser in den Stahl, wird es lebensgefährlich, darum die Notabschaltung.' } },
      kippen: { name: 'Kippantrieb', leben: 28, dauer: 14, gewerk: 'mech', hand: 'richten', preis: 110, lief: 6,
        fall: { klage: 'Der Tiegel ruckt beim Kippen.', b: { kipp: '9,5 mm/s, Stöße im Takt des Ritzels' }, warum: 'Stöße im Takt eines Ritzels kommen aus der Verzahnung. Ausrichten und das Ritzel tauschen hilft, am Tiegel selbst fehlt nichts.' } },
    } },
  strang: { name: 'Stranggießanlage', je: 'produkt', energie: ['Strom', 'Hydraulik', 'Kühlwasser'],
    regler: [['vg', 'Gießgeschwindigkeit', 0.7, 1.7, 0.05, 'm/min', 1.15], ['kuehl', 'Brammen danach', 0, 2, 1, '', 1]],
    mess: { waerme: ['Kokille, Wärmestrom', '1,5 MW/m²'], reib: ['Kokille, Reibkraft', '18 kN'], maul: ['Maulweite Segment 6', '−0,1 mm'], vert: ['Verteiler, Außenhaut', '170 °C'] },
    teile: {
      kokille: { name: 'Kokille', leben: 13, dauer: 6, gewerk: 'mech', hand: 'kreuz', preis: 70, lief: 3,
        fall: { klage: 'Die Durchbruchwarnung hat ausgelöst, der Strang steht.', b: { reib: '52 kN', waerme: '0,9 MW/m², ungleich' }, warum: 'Hohe Reibung und ungleiche Wärmeabfuhr: Die Kupferplatten sind verschlissen, die Strangschale klebt an der Kokille und reißt.' } },
      segment: { name: 'Strangsegment', leben: 20, dauer: 11, gewerk: 'mech', hand: 'richten', preis: 90, lief: 5,
        fall: { klage: 'Die Brammen haben in der Mitte eine dunkle Linie, das Ausziehen geht schwer.', b: { maul: '+2,6 mm', reib: '19 kN' }, warum: 'Segment 6 steht offen. Der Strang baucht dort aus und saugt angereicherte Restschmelze in die Mitte. Das ist die Kernseigerung. Die Kokille ist unauffällig.' } },
      verteiler: { name: 'Verteilerausmauerung', leben: 12, dauer: 7, gewerk: 'feuer', hand: 'spritzen', preis: 35, lief: 2,
        fall: { klage: 'Der Verteiler glüht außen an einer Ecke.', b: { vert: '480 °C', waerme: '1,5 MW/m²' }, warum: 'Heiße Außenhaut heißt: Das Feuerfestmaterial innen ist durch. Kokille und Strang laufen dabei noch völlig normal.' } },
    } },
  wasser: { name: 'Kühlbecken', je: 'anlage', regler: [['pumpen', 'Pumpen in Betrieb', 1, 4, 1, '', 3]], energie: ['Strom', 'Wasserdruck'],
    mess: { druck: ['Netzdruck', '5,2 bar'], strom: ['Pumpenmotor', '340 A'], dp: ['Filter, Druckverlust', '0,3 bar'], luft: ['Kühlturm, Luftstrom', '100 %'] },
    teile: {
      pumpe: { name: 'Kühlwasserpumpe', leben: 21, dauer: 6, gewerk: 'mech', hand: 'richten', preis: 38, lief: 3,
        fall: { klage: 'Der Wasserdruck bricht ein, es prasselt in der Pumpe.', b: { druck: '3,0 bar', strom: '255 A, schwankt' }, warum: 'Zu wenig Druck bei zu wenig Strom: Die Pumpe fördert kaum noch, das Prasseln sind platzende Dampfblasen am zerfressenen Laufrad. Bei vollem Filter wäre der Druckverlust hoch.' } },
      filter: { name: 'Zunderfilter', leben: 11, dauer: 4, gewerk: 'mech', hand: 'schaben', preis: 9, lief: 1,
        fall: { klage: 'Überall fehlt Kühlwasser, die Pumpen laufen aber.', b: { dp: '2,1 bar', druck: '3,3 bar hinter dem Filter' }, warum: 'Zunder und Öl aus den Walzwerken haben den Filter zugesetzt. Der Druck geht erst im Filter verloren, davor ist er normal.' } },
      turm: { name: 'Kühlturmventilator', leben: 26, dauer: 5, gewerk: 'elek', hand: 'klemmen', preis: 32, lief: 3,
        fall: { klage: 'Das Beckenwasser wird immer wärmer.', b: { luft: '0 %', druck: '5,2 bar' }, warum: 'Druck und Menge stimmen, nur die Wärme geht nicht weg. Ohne Luftstrom im Kühlturm verdunstet kaum Wasser, und genau das kühlt.' } },
    } },
  bb: { name: 'Breitband', je: 'produkt', energie: ['Strom', 'Hydraulik', 'Ofengas', 'Kühlwasser'],
    regler: [['ofen', 'Stoßofen', 1150, 1290, 5, '°C', 1230], ['v', 'Walzgeschwindigkeit', 6, 14, 0.5, 'm/s', 10], ['kuehl', 'Kühlstrecke', 0, 100, 1, '%', 50]],
    mess: { profil: ['Bandprofil', '35 µm'], temp: ['Haspeltemperatur quer', '±9 °C'], dorn: ['Haspeldorn, Spreizdruck', '120 bar'], kraft: ['Walzkraft letztes Gerüst', '11 MN'] },
    teile: {
      walzen: { name: 'Arbeitswalzen', leben: 7, dauer: 2, gewerk: 'mech', hand: 'walze', preis: 20, lief: 1,
        fall: { klage: 'Das Band wird wellig und verläuft in der Fertigstraße.', b: { profil: '105 µm, Kante fällt stark ab', kraft: '13 MN' }, warum: 'Verschlissene Arbeitswalzen drücken ihr ausgeschliffenes Profil ins Band. Darum werden sie so oft gewechselt.' } },
      dues: { name: 'Düsen der Kühlstrecke', leben: 15, dauer: 6, gewerk: 'mech', hand: 'schaben', preis: 15, lief: 1,
        fall: { klage: 'Der Bund ist streifig verfärbt und fällt ungleich hart aus.', b: { temp: '±64 °C, warme Streifen', profil: '34 µm' }, warum: 'Warme Streifen längs im Band heißen: Einzelne Düsen sind verstopft. Das Profil ist gut, also liegt es nicht an den Walzen.' } },
      haspel: { name: 'Haspeldorn', leben: 23, dauer: 9, gewerk: 'mech', hand: 'kreuz', preis: 85, lief: 5,
        fall: { klage: 'Die ersten Windungen rutschen, der Bund wird zum Teleskop.', b: { dorn: '46 bar', temp: '±8 °C' }, warum: 'Der Dorn spreizt nicht mehr, der Bandanfang hat keinen Halt. Der Rest der Straße ist in Ordnung.' } },
    } },
  gb: { name: 'Grobblech', je: 'produkt', energie: ['Strom', 'Hydraulik', 'Ofengas', 'Kühlwasser'],
    regler: [['ofen', 'Stoßofen', 1100, 1250, 5, '°C', 1170], ['pause', 'Warten vor dem Fertigwalzen', 0, 14, 0.5, 'min', 3], ['acc', 'Kühlung nach dem Walzen', 0, 100, 1, '%', 0]],
    mess: { eben: ['Ebenheit', '4 mm auf 2 m'], quer: ['Kühlbalken, Verteilung', '±5 %'], ofen: ['Ofen, Außenwand', '95 °C'], dicke: ['Dickenabweichung quer', '0,1 mm'] },
    teile: {
      walzen: { name: 'Quartowalzen', leben: 12, dauer: 5, gewerk: 'mech', hand: 'walze', preis: 45, lief: 3,
        fall: { klage: 'Die Bleche sind in der Mitte dicker als am Rand.', b: { dicke: '0,9 mm', eben: '9 mm auf 2 m' }, warum: 'Der Ballen der Walzen ist in der Mitte abgenutzt. Das Blech bekommt dort weniger Druck und bleibt dicker.' } },
      kuehlbalken: { name: 'Kühlbalken', leben: 17, dauer: 6, gewerk: 'mech', hand: 'schaben', preis: 24, lief: 2,
        fall: { klage: 'Die Bleche verziehen sich nach dem Kühlen wie eine Schüssel.', b: { quer: '±41 %, linke Seite zu', eben: '38 mm auf 2 m', dicke: '0,1 mm' }, warum: 'Kommt auf einer Seite weniger Wasser, zieht sich das Blech ungleich zusammen. Gewalzt wurde es richtig, die Dicke stimmt.' } },
      ofen: { name: 'Ofenausmauerung', leben: 26, dauer: 16, gewerk: 'feuer', hand: 'spritzen', preis: 70, lief: 5,
        fall: { klage: 'Die Brammen kommen mit kalten Kanten aus dem Ofen.', b: { ofen: '310 °C an Zone 3', quer: '±5 %' }, warum: 'Die Wärme geht durch die Wand statt in die Bramme. Zone 3 ist außen dreimal so heiß wie sonst.' } },
    } },
  kw: { name: 'Kaltwalzwerk', je: 'produkt', energie: ['Strom', 'Hydraulik', 'Säure', 'Schutzgas'],
    regler: [['v', 'Beizgeschwindigkeit', 60, 200, 5, 'm/min', 120], ['bieg', 'Walzenbiegung', 0, 100, 1, '%', 35], ['glueh', 'Glühtemperatur', 620, 760, 5, '°C', 690], ['dress', 'Dressiergrad', 0, 2.5, 0.1, '%', 0.5]],
    mess: { saeure: ['Beizbad, freie Säure', '180 g/l'], rau: ['Bandoberfläche, Rauheit', '1,1 µm'], gas: ['Haubenofen, Sauerstoff im Schutzgas', '< 5 ppm'], leck: ['Säurewanne, Leckmelder', 'trocken'] },
    teile: {
      walzen: { name: 'Arbeitswalzen', leben: 8, dauer: 2, gewerk: 'mech', hand: 'walze', preis: 24, lief: 1,
        fall: { klage: 'Auf dem Band wiederholt sich alle 1,9 Meter ein Abdruck.', b: { rau: '0,4 µm, Abdruck periodisch' }, warum: 'Ein Fehler mit festem Abstand kommt von einer Walze. 1,9 Meter ist der Umfang einer Walze mit etwa 600 mm Durchmesser: Umfang gleich Durchmesser mal 3,14.' } },
      wanne: { name: 'Beizwanne', leben: 20, dauer: 9, gewerk: 'mech', hand: 'naht', preis: 48, lief: 4,
        fall: { klage: 'Der Säurestand sinkt und das Band kommt mit Zunderresten.', b: { leck: 'nass, Becken 2', saeure: '95 g/l' }, warum: 'Der Leckmelder ist nass, also fehlt Säure, weil sie wegläuft. Die Auskleidung muss neu verschweißt werden.' } },
      haube: { name: 'Glühhaube', leben: 23, dauer: 8, gewerk: 'mech', hand: 'kreuz', preis: 52, lief: 4,
        fall: { klage: 'Die Bunde kommen mit blauen Rändern aus der Glühe.', b: { gas: '410 ppm', rau: '1,1 µm' }, warum: 'Blaue Ränder sind Anlassfarben: Bei hoher Temperatur kam Luft ans Band. Die Dichtung der Haube ist undicht. Mit Wasserstoff im Ofen ist das auch eine Explosionsgefahr.' } },
    } },
  zn: { name: 'Verzinkung', je: 'produkt', energie: ['Strom', 'Schutzgas', 'Zinktopf-Heizung', 'Druckluft'],
    regler: [['glueh', 'Glühofen', 700, 870, 5, '°C', 750], ['v', 'Bandgeschwindigkeit', 60, 180, 5, 'm/min', 120], ['druck', 'Abstreifdruck', 80, 700, 5, 'mbar', 300]],
    mess: { auflage: ['Zinkauflage quer', '±4 g/m²'], bad: ['Zinkbad', '460 °C'], schwing: ['Band im Bad, Schwingung', '1 mm'], ind: ['Induktor, Strom', '1900 A'] },
    teile: {
      rolle: { name: 'Sinkrolle', leben: 9, dauer: 6, gewerk: 'mech', hand: 'walze', preis: 36, lief: 2,
        fall: { klage: 'Das Band flattert und zeigt Querstreifen.', b: { schwing: '8 mm, im Takt der Rolle', bad: '460 °C' }, warum: 'Flüssiges Zink frisst Lager und Rolle im Bad an. Die Rolle schlägt, das Band schwingt vor der Düse vor und zurück, und es entstehen Streifen quer zum Band.' } },
      duese: { name: 'Abstreifdüse', leben: 11, dauer: 2, gewerk: 'mech', hand: 'schaben', preis: 12, lief: 1,
        fall: { klage: 'Auf dem Band ist ein dicker Zinkstreifen, genau in Laufrichtung.', b: { auflage: '±38 g/m², eine Stelle', schwing: '1 mm' }, warum: 'Ein Streifen längs im Band heißt: Die Düse ist an einer Stelle mit Zinkspritzern zu. Quer verlaufende Streifen kämen von der Rolle.' } },
      induktor: { name: 'Topf-Induktor', leben: 27, dauer: 10, gewerk: 'elek', hand: 'klemmen', preis: 90, lief: 6,
        fall: { klage: 'Im Zinktopf wird das Zink zäh, Schlacke setzt sich ab.', b: { bad: '434 °C', ind: '0 A' }, warum: 'Der Induktor bekommt keinen Strom, das Bad kühlt aus. Zink wird bei 419 °C fest. Friert der Topf ein, ist er verloren.' } },
    } },
  fb: { name: 'Beschichtung', je: 'produkt', energie: ['Strom', 'Ofengas', 'Lösemitteldämpfe'],
    regler: [['lack', 'Lackauftrag', 10, 40, 1, 'µm', 20], ['ofen', 'Ofen', 200, 320, 5, '°C', 250], ['v', 'Bandgeschwindigkeit', 40, 120, 5, 'm/min', 80]],
    mess: { schicht: ['Schichtdicke quer', '±1 µm'], luft: ['Ofen, Umluft', '100 %'], ex: ['Lösemittel in der Abluft', '15 % UEG'], walze: ['Lackierwalze, Härte', '55 Shore A'] },
    teile: {
      lackwalze: { name: 'Lackierwalze', leben: 9, dauer: 2, gewerk: 'mech', hand: 'walze', preis: 14, lief: 1,
        fall: { klage: 'Im Lack sind feine Rillen und kahle Stellen.', b: { schicht: '±9 µm', walze: '71 Shore A, Schnitte' }, warum: 'Der Gummibezug ist hart und eingeschnitten. Er nimmt den Lack nicht mehr gleichmäßig mit.' } },
      umluft: { name: 'Umluftventilator', leben: 21, dauer: 6, gewerk: 'mech', hand: 'richten', preis: 34, lief: 3,
        fall: { klage: 'Der Lack klebt noch, obwohl der Ofen heiß meldet.', b: { luft: '37 %', schicht: '±1 µm' }, warum: 'Der Ofen ist heiß, aber ohne Umluft kommt die Wärme nicht ins Band. Entscheidend ist die Temperatur, die das Metall erreicht, nicht die des Ofens.' } },
      nachbrand: { name: 'Nachverbrennung', leben: 25, dauer: 7, gewerk: 'elek', hand: 'klemmen', preis: 58, lief: 4,
        fall: { klage: 'Die Gaswarnung hat die Linie abgeschaltet.', b: { ex: '46 % UEG', luft: '100 %' }, warum: 'Die Lösemitteldämpfe werden nicht mehr verbrannt und reichern sich an. UEG ist die untere Explosionsgrenze. Bei 100 % reicht ein Funke, abgeschaltet wird lange vorher.' } },
    } },
  kraft: { name: 'Kraftwerk', je: 'anlage', regler: [['last', 'Dampfleistung', 0, 100, 5, '%', 50], ['fahr', 'Wenn Strom teuer ist', 0, 1, 1, '', 0]], energie: ['Strom', 'Gichtgas', 'Dampf'],
    mess: { dampf: ['Frischdampf', '520 °C, 80 bar'], speise: ['Wasserverlust im Kessel', '0,4 t/h'], schwing: ['Turbinenwelle', '34 µm'], dicht: ['Gasbehälter, CO außen', '0 ppm'] },
    teile: {
      kessel: { name: 'Dampfkessel', leben: 23, dauer: 14, gewerk: 'mech', hand: 'naht', preis: 85, lief: 4,
        fall: { klage: 'Der Dampf wird nicht mehr heiß genug.', b: { dampf: '455 °C, 71 bar', speise: '6 t/h' }, warum: 'Es fehlen Temperatur, Druck und Wasser zugleich. Ein Überhitzerrohr ist gerissen. Bei einem Turbinenschaden käme der Dampf noch heiß an.' } },
      turbine: { name: 'Turbinenlager', leben: 27, dauer: 16, gewerk: 'mech', hand: 'richten', preis: 120, lief: 6,
        fall: { klage: 'Der Turbinenschutz hat ausgelöst.', b: { schwing: '148 µm' }, warum: 'Die Welle schwingt weit über dem Grenzwert, der Dampf ist völlig normal. Das Lager hat Spiel, die Welle liegt nicht mehr in der Mitte.' } },
      gasometer: { name: 'Gasbehälter-Dichtung', leben: 25, dauer: 10, gewerk: 'mech', hand: 'kreuz', preis: 45, lief: 3,
        fall: { klage: 'Der Gaswarner am Behälter schlägt an.', b: { dicht: '310 ppm CO am Deckel' }, warum: 'Hochofengas besteht zu gut einem Fünftel aus Kohlenmonoxid. Man riecht es nicht, und 300 ppm machen in wenigen Stunden bewusstlos. Deshalb hängt dort ein Warner.' } },
    } },
  eaf: { name: 'Elektroofen', je: 'anlage', kauf: 'eaf', regler: [['hbi', 'Eisenschwamm (HBI)', 0, 60, 5, '%', 20], ['mw', 'Schmelzleistung', 50, 100, 5, '%', 85]], energie: ['Hochspannung', 'Sauerstoff', 'Hydraulik', 'Kühlwasser'],
    mess: { strom: ['Elektrodenstrom', '92 kA je Phase'], wand: ['Kühlwasser der Wände', '46 °C'], boden: ['Herdboden außen', '210 °C'], oel: ['Trafoöl', 'kein Gas gelöst'] },
    teile: {
      elektrode: { name: 'Graphitelektroden', leben: 7, dauer: 3, gewerk: 'mech', hand: 'kreuz', preis: 30, lief: 1,
        fall: { klage: 'Der Ofen brummt schief, ein Stück Graphit schwimmt im Bad.', b: { strom: '0 kA auf Phase 2, sonst 95 kA' }, warum: 'Eine Phase ist stromlos: Diese Elektrode ist abgebrochen, meist weil Schrott beim Einschmelzen nachgerutscht ist.' } },
      herd: { name: 'Herdausmauerung', leben: 16, dauer: 13, gewerk: 'feuer', hand: 'spritzen', preis: 80, lief: 3,
        fall: { klage: 'Beim Abstich fehlen zwei Tonnen Stahl.', b: { boden: '470 °C', wand: '47 °C' }, warum: 'Der Stahl steckt in der Ausmauerung. Der heiße Boden zeigt, wo sie dünn geworden ist.' } },
      trafo: { name: 'Ofentrafo', leben: 28, dauer: 9, gewerk: 'elek', hand: 'klemmen', preis: 140, lief: 6,
        fall: { klage: 'Der Ofen bekommt nur noch die halbe Leistung.', b: { oel: '96 °C, Wasserstoff gelöst', strom: '51 kA auf allen Phasen' }, warum: 'Alle drei Phasen sind gleich schwach, also liegt es nicht an einer Elektrode. Heißes Öl mit gelöstem Wasserstoff heißt, dass die Wicklung überlastet ist.' } },
    } },
  bahn: { name: 'Werkbahn', je: 'anlage', regler: [], energie: ['Fahrleitung', 'Druckluft', 'Gleissperre'],
    mess: { zunge: ['Weiche 12, Zungenspalt', '1 mm'], rad: ['Radsatz, Spurmaß', '1410 mm'], stell: ['Stellwerk, Meldung', 'alle Weichen in Endlage'], lager: ['Achslager, wärmstes', '44 °C'] },
    teile: {
      weiche: { name: 'Weichenzunge', leben: 24, dauer: 6, gewerk: 'mech', hand: 'naht', preis: 26, lief: 3,
        fall: { klage: 'Ein Wagen ist an der Weiche 12 aufgeklettert.', b: { zunge: '9 mm, Zunge ausgebrochen', stell: 'Weiche 12 ohne Endlage' }, warum: 'Die Zunge liegt nicht an. Das Stellwerk meldet zu Recht keine Endlage, es ist nicht selbst kaputt.' } },
      radsatz: { name: 'Radsatz', leben: 21, dauer: 7, gewerk: 'mech', hand: 'richten', preis: 30, lief: 3,
        fall: { klage: 'Ein Pfannenwagen raucht an der Achse.', b: { lager: '148 °C', rad: '1410 mm' }, warum: 'Ein Heißläufer: Das Achslager hat keinen Schmierfilm mehr. Mit 160 Tonnen flüssigem Eisen darüber muss der Wagen sofort heraus.' } },
      stellwerk: { name: 'Stellwerk', leben: 28, dauer: 4, gewerk: 'elek', hand: 'klemmen', preis: 44, lief: 4,
        fall: { klage: 'Alle Signale stehen auf Halt.', b: { stell: 'keine Rückmeldung, Klemmleiste X3 tot', zunge: '1 mm' }, warum: 'Alle Weichen gleichzeitig ohne Meldung: Dann ist die gemeinsame Leitung schuld, nicht jede einzelne Weiche.' } },
    } },
};

const BEHANDLUNG = ['keine', 'Pfannenofen', 'Vakuum'], KUEHLART = ['warm weiter', 'Kühlbecken', 'Haube'], BANDWAHL = ['nur Koks', 'im Wechsel', 'nur Pellets'];
ANLAGE.stahlwerk.regler[3].wahl = BEHANDLUNG; ANLAGE.strang.regler[1].wahl = KUEHLART; ANLAGE.baender.regler[0].wahl = BANDWAHL; ANLAGE.kraft.regler[1].wahl = ['wie eingestellt', 'volle Leistung'];
ANLAGE.baender.regler[0][1] = 'Koks- und Pelletband';

/* Messwerte, die eine Sorte einhalten muss. nk = Nachkommastellen */
const WERT = {
  C: { name: 'Kohlenstoff', e: '%', nk: 3, hoch: 'Zu viel Kohlenstoff macht den Stahl hart und schlecht umformbar. Mit mehr Sauerstoff brennt mehr ab. Unter etwa 0,02 % kommt man nur im Vakuum.' },
  S: { name: 'Schwefel', e: '%', nk: 3, hoch: 'Schwefel bildet Mangansulfide, die sich beim Walzen zu Zeilen strecken. Quer dazu reißt der Stahl. Heraus kommt er vor dem Tiegel durch Entschwefeln und im Pfannenofen, kaum im Tiegel selbst. Viel hängt am Koks und an der Basizität der Hochofenschlacke.' },
  H: { name: 'Wasserstoff', e: 'ppm', nk: 1, hoch: 'Wasserstoff sammelt sich in dicken Blechen und sprengt innen Flocken auf. Im Vakuum geht er heraus, unter der Haube wandert er beim langsamen Abkühlen aus.' },
  CU: { name: 'Kupfer', e: '%', nk: 2, hoch: 'Kupfer aus Kabeln und Motoren im Schrott bleibt für immer im Stahl, kein Ofen bekommt es heraus. Es macht den Stahl beim Warmwalzen rissig und schlecht umformbar. Man kann nur verdünnen: sauberer Schrott, Eisenschwamm oder Roheisen.' },
  CO2: { name: 'CO₂ je Tonne', e: 't', nk: 1, hoch: 'Der Kunde hat CO₂-armen Stahl bestellt. Über Hochofen und Tiegel entstehen rund 1,9 Tonnen CO₂ je Tonne Stahl, im Elektroofen aus Schrott nur ein Bruchteil. Der Auftrag muss über den Elektroofen laufen.' },
  seig: { name: 'Kernseigerung', e: '', nk: 1, hoch: 'In der Brammenmitte hat sich Restschmelze angereichert. Dagegen helfen langsames Gießen, wenig Überhitzung und gut eingestellte Segmente.' },
  riss: { name: 'Risse an der Bramme', e: '', nk: 0, hoch: 'Der Stahl härtet auf, wenn die Bramme schroff im Wasser abkühlt, und reißt dabei. Solche Sorten gehen warm weiter oder kühlen unter der Haube.' },
  schale: { name: 'Oberflächenfehler', e: '', nk: 0, hoch: 'Die Bramme ging warm in den Ofen, niemand konnte sie ansehen und flämmen. Für Sichtflächen am Auto muss sie vorher abkühlen und geprüft werden.' },
  zunder: { name: 'Zunder', e: '', nk: 0, hoch: 'Über etwa 1265 °C im Ofen wächst dicker, klebriger Zunder, der eingewalzt wird.' },
  ET: { name: 'Endwalztemperatur', e: '°C', nk: 0, hoch: 'Zu heiß fertig gewalzt: Das Korn wächst wieder, der Stahl wird weicher und zäher Bruch wird unsicher. Kälterer Ofen, langsameres Band oder Warten senkt die Temperatur.', tief: 'Zu kalt fertig gewalzt: Ein Teil hat sich schon umgewandelt, das Gefüge wird ungleich und die Walzkraft steigt.' },
  HT: { name: 'Haspeltemperatur', e: '°C', nk: 0, hoch: 'Zu warm aufgewickelt: grobes Korn, dicker Zunder. Bei den mikrolegierten Sorten fehlt Festigkeit, bei weichem Kaltband aus der Haubenglühe scheidet sich das Aluminiumnitrid zu früh aus.', tief: 'Zu kalt aufgewickelt: Der Stahl wird zu hart. Bei der Tiefziehsorte aus dem Vakuum binden Titan und Niob dann den Reststickstoff und Kohlenstoff nicht grob genug ab.' },
  KR: { name: 'Abkühlrate', e: '°C/s', nk: 0, hoch: 'Zu schnell gekühlt: Es bildet sich härteres Gefüge als bestellt.', tief: 'Zu langsam gekühlt: Statt feinem, hartem Gefüge entstehen Ferrit und Perlit. Die Festigkeit fehlt.' },
  PR: { name: 'Bandprofil', e: 'µm', nk: 0, hoch: 'Das Band ist in der Mitte zu dick gegenüber der Kante. Das kommt von abgefahrenen Arbeitswalzen.' },
  BZ: { name: 'Beizgrad', e: '%', nk: 0, hoch: 'Zu lange in der Säure: Die Oberfläche ist angegriffen und rau. Schneller fahren.', tief: 'Zu kurz in der Säure: Zunderreste wurden eingewalzt. Dicker Zunder von heißem Haspeln braucht länger.' },
  PL: { name: 'Planheit', e: 'IU', nk: 0, hoch: 'Das Band hat Randwellen: Außen wurde es stärker gestreckt als in der Mitte. Dagegen wirkt mehr Walzenbiegung.', tief: 'Das Band beult in der Mitte: Dort wurde es stärker gestreckt. Die Walzenbiegung war zu hoch.' },
  GT: { name: 'Glühtemperatur', e: '°C', nk: 0, hoch: 'Zu heiß geglüht: Das Korn wird grob, die Oberfläche beim Umformen wie Orangenhaut. Beim Dualphasenstahl entsteht zu viel Austenit und das Verhältnis kippt.', tief: 'Zu kalt geglüht: Das kaltverfestigte Gefüge bildet sich nicht ganz neu, der Stahl bleibt hart. Schnelles Band wird im Ofen nicht warm genug.' },
  DG: { name: 'Dressiergrad', e: '%', nk: 1, hoch: 'Zu stark dressiert: Die Dehnung geht verloren, die man beim Glühen gewonnen hat.', tief: 'Zu wenig dressiert: Beim Umformen zeigen sich Fließfiguren, weil die Streckgrenze ausgeprägt bleibt.' },
  ZN: { name: 'Zinkauflage', e: 'g/m²', nk: 0, hoch: 'Zu viel Zink: Das kostet und schweißt sich schlecht. Mehr Druck an der Düse oder langsameres Band.', tief: 'Zu wenig Zink, die Sorte garantiert das Gewicht beider Seiten zusammen. Weniger Druck oder schnelleres Band zieht mehr mit.' },
  LS: { name: 'Lackschicht', e: 'µm', nk: 0, hoch: 'Zu dicker Lack kocht im Ofen, es gibt Blasen.', tief: 'Zu dünner Lack deckt nicht und schützt zu wenig. Eine abgenutzte Walze überträgt weniger, als eingestellt ist.' },
  PMT: { name: 'Bandtemperatur im Ofen', e: '°C', nk: 0, hoch: 'Überbrannt: Der Lack wird spröde und verändert den Farbton.', tief: 'Unterbrannt: Der Lack ist nicht vernetzt, bleibt weich und löst sich.' },
};

/* soll: [Wert, min, max]. d = Dicke am Ende der Warmstraße in mm. heikel = reißt im Kühlbecken. sicht = Oberfläche muss kalt geprüft werden */
const PRODUKT = {
  dd11: { name: 'DD11', art: 'Warmband', farbe: '#7d8f95', wege: ['bb'], d: 3, preis: 640, stufe: 0, wofuer: 'Weiches Warmband für Profile und Rohre', soll: [['S', null, .025], ['ET', 860, 910], ['HT', 570, 640], ['PR', null, 80], ['zunder', null, 0]] },
  s355j2: { name: 'S355J2+N', art: 'Grobblech 20 mm', farbe: '#8a6f5a', wege: ['gb'], d: 20, preis: 880, stufe: 0, wofuer: 'Normalisierend gewalzt für Brücken und Hallen', soll: [['S', null, .015], ['ET', 870, 925], ['KR', null, 3]] },
  s355mc: { name: 'S355MC', art: 'Warmband', farbe: '#5f7f9c', wege: ['bb'], d: 4, preis: 740, stufe: 1, wofuer: 'Fest und gut kantbar, für Lkw-Rahmen', soll: [['S', null, .01], ['ET', 830, 870], ['HT', 530, 590], ['PR', null, 70], ['zunder', null, 0]] },
  dc04: { name: 'DC04', art: 'Kaltband', farbe: '#a7b6bd', wege: ['bb', 'kw'], d: 2.8, preis: 850, stufe: 1, wofuer: 'Tiefziehblech für Waschmaschinen und Regale', soll: [['C', null, .05], ['S', null, .02], ['CU', null, .1], ['ET', 870, 920], ['HT', 530, 590], ['BZ', 85, 130], ['PL', -10, 10], ['GT', 675, 715], ['DG', .7, 1.2]] },
  dx51: { name: 'DX51D+Z200', art: 'Beschichtet', farbe: '#b4452f', wege: ['bb', 'kw', 'zn', 'fb'], d: 2.5, preis: 1290, stufe: 2, wofuer: 'Verzinkt und lackiert für Dächer und Fassaden', soll: [['S', null, .025], ['HT', 560, 640], ['BZ', 85, 130], ['PL', -12, 12], ['GT', 720, 775], ['ZN', 200, 225], ['LS', 23, 27], ['PMT', 224, 241]] },
  offshore: { name: 'S355G10+M', art: 'Grobblech 40 mm', farbe: '#4f6a60', wege: ['gb'], d: 40, preis: 1180, stufe: 2, wofuer: 'Für Windparks auf See, darf auch quer nicht reißen', soll: [['S', null, .005], ['H', null, 2.5], ['seig', null, 2], ['ET', 785, 840], ['KR', 5, 10]] },
  dx54: { name: 'DX54D+Z100', art: 'Verzinkt', farbe: '#c3cdd1', wege: ['bb', 'kw', 'zn'], d: 3, preis: 1080, stufe: 3, sicht: true, wofuer: 'Autotüren und Seitenwände, sehr tief gezogen', soll: [['C', null, .006], ['S', null, .012], ['CU', null, .05], ['schale', null, 0], ['ET', 895, 935], ['HT', 670, 730], ['BZ', 85, 130], ['PL', -8, 8], ['GT', 800, 840], ['ZN', 100, 118]] },
  hb400: { name: '400 HB', art: 'Grobblech 15 mm', farbe: '#3f474c', wege: ['gb'], d: 15, preis: 1350, stufe: 3, heikel: true, wofuer: 'Verschleißblech für Baggerschaufeln, direkt gehärtet', soll: [['S', null, .008], ['riss', null, 0], ['ET', 870, 930], ['KR', 25, null]] },
  dp600: { name: 'HCT600X+Z100', art: 'Dualphase verzinkt', farbe: '#d19a3a', wege: ['bb', 'kw', 'zn'], d: 3, preis: 1240, stufe: 4, heikel: true, sicht: true, wofuer: 'Crashteile im Auto: weicher Ferrit mit harten Inseln', soll: [['S', null, .006], ['riss', null, 0], ['schale', null, 0], ['ET', 860, 905], ['HT', 590, 650], ['BZ', 85, 130], ['PL', -8, 8], ['GT', 775, 800], ['ZN', 100, 118]] },
  s700mc: { name: 'S700MC', art: 'Warmband hochfest', farbe: '#5a4b7a', wege: ['bb'], d: 5, preis: 930, stufe: 5, wofuer: 'Für Kranausleger, doppelt so fest wie Baustahl', soll: [['S', null, .006], ['ET', 875, 915], ['HT', 580, 620], ['PR', null, 60], ['zunder', null, 0], ['seig', null, 1.8]] },
  zm120: { name: 'DX56D+ZM120', art: 'Zink-Magnesium', farbe: '#8fb5a8', wege: ['bb', 'kw', 'zn'], d: 2.8, preis: 1220, stufe: 5, sicht: true, wofuer: 'Außenhaut mit Magnesium im Zink, rostet viel langsamer', soll: [['C', null, .005], ['S', null, .01], ['CU', null, .05], ['schale', null, 0], ['ET', 895, 935], ['HT', 690, 730], ['BZ', 90, 125], ['PL', -6, 6], ['GT', 815, 845], ['ZN', 120, 134]] },
  x70: { name: 'L485ME (X70)', art: 'Grobblech 25 mm', farbe: '#2f5a5a', wege: ['gb'], d: 25, preis: 1490, stufe: 6, wofuer: 'Für Gas- und Wasserstoffleitungen, jeder Fehler wäre fatal', soll: [['S', null, .003], ['H', null, 2], ['seig', null, 1.5], ['CU', null, .12], ['ET', 775, 815], ['KR', 14, 22]] },
};
const STUFEN = [0, 7, 20, 40, 68, 105, 150]; // gute, versandte Schmelzen bis zur nächsten Stufe

const ROHSTOFF = {
  koks: { name: 'Koks', farbe: '#3a3d42', menge: 3200, platz: 9000, angebote: [
    { von: 'Kokerei an der Ruhr', preis: 345, tage: 3, q: 1, s: 0, text: 'Heißfestigkeit CSR 65, Schwefel 0,6 %' },
    { von: 'Kokerei in Schlesien', preis: 312, tage: 2, q: .955, s: .008, text: 'CSR 58, Schwefel 0,8 %' },
    { von: 'Schwarzmeerhafen', preis: 278, tage: 5, q: .9, s: .02, text: 'CSR 49, Schwefel 1,1 %, viel Feinanteil' }] },
  feinerz: { name: 'Feinerz', farbe: '#8c4a35', menge: 6500, platz: 16000, angebote: [
    { von: 'Brasilien über Constanța', preis: 104, tage: 5, q: 1, s: 0, text: 'Eisen 65 %, wenig Kieselsäure' },
    { von: 'Ukraine', preis: 91, tage: 3, q: .97, s: .001, text: 'Eisen 61 %' }] },
  pellets: { name: 'Pellets', farbe: '#6d5570', menge: 5200, platz: 12000, angebote: [
    { von: 'Schweden', preis: 158, tage: 4, q: 1, s: 0, text: 'Eisen 67 %, fest und rund' },
    { von: 'Ukraine', preis: 143, tage: 3, q: .97, s: .001, text: 'Eisen 63 %' }] },
  kohle: { name: 'Einblaskohle', farbe: '#24262b', menge: 1800, platz: 5000, angebote: [
    { von: 'Tschechien, mit der Bahn', preis: 205, tage: 1, q: 1, s: .001, bahn: true, text: 'fein und trocken' },
    { von: 'Übersee, mit dem Schiff', preis: 172, tage: 4, q: .97, s: .003, text: 'etwas feuchter' }] },
  hbi: { name: 'Eisenschwamm', kauf: 'eaf', farbe: '#565c60', menge: 1200, platz: 4000, angebote: [
    { von: 'Direktreduktion am Golf', preis: 395, tage: 5, q: 1, s: 0, text: 'HBI mit Erdgas erzeugt, frei von Kupfer' },
    { von: 'Direktreduktion in Texas', preis: 418, tage: 4, q: 1, s: 0, text: 'HBI, gleichmäßige Stücke' }] },
  schrott: { name: 'Schrott', farbe: '#7b7f7a', menge: 1400, platz: 4000, angebote: [
    { von: 'Stanzabfälle, mit der Bahn', preis: 355, tage: 1, q: 1, s: 0, bahn: true, text: 'sauber, frisch aus der Presserei' },
    { von: 'Schredder, mit dem Schiff', preis: 298, tage: 3, q: .97, s: .006, text: 'bringt Schwefel und Kupfer mit' }] },
};

const LINIE = {
  roheisen: { name: 'Roheisen', text: 'Hochofen zum Stahlwerk', fahrt: 25 },
  brammen: { name: 'Brammen', text: 'Strangguss und Becken zu den Walzwerken', fahrt: 32 },
  coils: { name: 'Coils', text: 'Breitband zum Kaltwalzwerk', fahrt: 30 },
  versand: { name: 'Versand', text: 'fertige Ware zum Kunden', fahrt: 45 },
};

const AUSBAU = {
  lok: { name: 'Weitere Lok', preis: .9, max: 3, text: 'Eine Lok mehr, frei einteilbar.' },
  pfanne: { name: 'Weiterer Pfannenwagen', preis: .7, max: 3, text: 'Mehr Puffer zwischen Hochofen und Stahlwerk.' },
  mech: { name: 'Schlossertrupp', preis: .5, max: 2, text: 'Ein Trupp mehr für mechanische Arbeiten.' },
  feuer: { name: 'Feuerfesttrupp', preis: .5, max: 1, text: 'Zweiter Trupp für Ausmauerungen.' },
  sensor: { name: 'Zustandsüberwachung', preis: 1.2, max: 1, text: 'Sensoren zeigen den Verschleiß jedes Teils in Prozent.' },
  dispo: { name: 'Einkaufsbüro', preis: 1.0, max: 1, text: 'Bestellt Rohstoffe nach, wenn sie unter die Meldemenge fallen. Du bestimmst Lieferant und Menge.' },
  kran: { name: 'Zweiter Hafenkran', preis: 1.6, max: 1, text: 'Schiffe werden doppelt so schnell entladen.' },
  eaf: { name: 'Elektroofen', preis: 6, max: 1, ab: 3, text: 'Schmilzt Schrott und Eisenschwamm mit Strom, unabhängig vom Hochofen. Öffnet Aufträge für CO₂-armen Stahl.' },
  lager: { name: 'Größere Zwischenlager', preis: 1.4, max: 1, text: 'Vor jeder Straße haben doppelt so viele Schmelzen Platz.' },
};
const GEWERK = { mech: 'Schlosser', elek: 'Elektriker', feuer: 'Feuerfest' };

const BUCH = [
  ['Vom Erz zum Blech', 'Feinerz ist zu fein für den Hochofen, es würde ihn verstopfen. Die Sinteranlage backt es mit Koksgrus und Kalk zu Stücken. Sinter, Pellets und Koks gehen über die Förderbänder in den Hochofen. Unten kommt flüssiges Roheisen heraus, mit gut 4 % Kohlenstoff. Im Tiegel brennt Sauerstoff den Kohlenstoff heraus: Jetzt ist es Stahl. Er wird zu Brammen gegossen und gewalzt: im Breitband zu Coils, im Grobblechwalzwerk zu Tafeln. Aus Coils macht das Kaltwalzwerk dünnes, glattes Blech, das verzinkt und lackiert werden kann.'],
  ['Sinteranlage', 'Oben wird gezündet, die Glut wandert beim Fahren nach unten. Der Durchbrandpunkt sagt, nach wie viel Prozent der Bandlänge sie unten ankommt. Knapp vor dem Ende ist ideal, etwa 88 bis 96 %. Über 97 % kommt roher Sinter vom Band. Ist er viel früher durch, verschenkst du Leistung. Mehr Koksgrus macht den Sinter fester, zu viel macht ihn glasig und schwer reduzierbar.'],
  ['Hochofen: Wärme', 'Koks, Kohlenstaub und Heißwind bringen die Wärme. Ob der Ofen warm genug ist, zeigen Silizium (das Stahlwerk will 0,3 bis 0,7 %) und die Roheisentemperatur (etwa 1450 bis 1510 °C, im Schnitt um 1480). Der Ofen reagiert langsam: Eine Änderung zeigt sich erst nach sechs bis acht Stunden ganz. Wer zu früh nachregelt, schaukelt ihn auf. Steht der Ofen, kühlt er aus, deshalb fährt man ihn vor einem Stillstand wärmer.'],
  ['Hochofen: Gas', 'Der Wind muss durch die ganze Schüttung nach oben. Koks hält sie offen. Weniger Koks, mehr Kohlenstaub, brüchiger Koks oder schwacher Sinter machen sie dichter, der Druckverlust steigt. Über 1,60 bar beginnt der Möller zu hängen und stürzt dann ruckartig nach. Das kühlt den Ofen.'],
  ['Hochofen: Herd', 'Roheisen läuft ständig in den Herd. Es kann nur heraus, wenn ein leerer Pfannenwagen am Abstich steht. Wird der Herd voll, steigt die Schlacke bis zu den Blasformen und verbrennt sie. Weniger Wind heißt weniger Roheisen.'],
  ['Tiegel', 'Heißes Roheisen mit viel Silizium bringt Wärme mit, Schrott kühlt. Mehr Sauerstoff macht heißer und senkt den Kohlenstoff. Der Stahl soll nach dem Blasen etwa 1650 bis 1680 °C haben. Ist er zu kalt, wird nachgeblasen, das kostet Zeit und Eisen. Zu heiß frisst die Ausmauerung.'],
  ['Pfannenofen und Vakuum', 'Der Pfannenofen heizt mit Strom genau auf Gießtemperatur und nimmt Schwefel heraus. Das Vakuum holt Kohlenstoff bis unter 0,005 % und Wasserstoff unter 2 ppm heraus, kühlt den Stahl aber um etwa 15 °C.'],
  ['Strangguss', 'Die Überhitzung sagt, wie viele Grad der Stahl über dem Erstarrungspunkt liegt. 20 bis 35 °C sind gut. Unter 10 °C friert der Ausguss ein. Viel Überhitzung und schnelles Gießen machen die Strangschale dünn, sie kann aufreißen: der Durchbruch. Beides verstärkt auch die Kernseigerung.'],
  ['Brammen abkühlen', 'Warm weiter spart Ofengas und Zeit, aber niemand sieht die Oberfläche. Im Kühlbecken geht es in vier Stunden, härtbare Sorten reißen dabei. Unter der Haube dauert es fünfzehn Stunden, dafür wandert Wasserstoff aus.'],
  ['Kühlwasser', 'Das Becken versorgt Hochofen, Strangguss und die Kühlstrecken. Warmes Wasser kühlt schlechter: Dann stimmt eine Einstellung nicht mehr, die gestern noch gepasst hat.'],
  ['Breitband', 'Die Endwalztemperatur steigt mit heißerem Ofen und schnellerem Band, dünnes Band kühlt mehr aus. Die Haspeltemperatur stellt die Kühlstrecke ein. Schnelles Band ist kürzer unter dem Wasser. Verstopfte Düsen kühlen weniger, als du einstellst.'],
  ['Grobblech', 'Normalisierend gewalzt (+N) heißt: um 900 °C fertig, dann an der Luft kühlen. Thermomechanisch (+M) heißt: warten, bis das Blech unter etwa 840 °C ist, dann fertig walzen und mit Wasser kühlen. Dicke Bleche verlieren die Wärme langsamer und kühlen auch im Wasser langsamer.'],
  ['Kaltwalzen', 'Zuerst beizt Salzsäure den Zunder weg. Dann wird das Band kalt auf ein Drittel gewalzt und dabei hart. Glühen macht es wieder weich, Dressieren nimmt die Fließfiguren. Bei der Planheit bedeuten Pluswerte Randwellen, Minuswerte Beulen in der Mitte. Walzen verändern sich im Betrieb, also wandert die Planheit.'],
  ['Verzinken', 'Das Band taucht in 460 °C heißes Zink. Zwei Luftdüsen blasen ab, was zu viel ist. Die Auflage wächst mit der Wurzel aus der Bandgeschwindigkeit und sinkt mit der Wurzel aus dem Druck. Z100 sind 100 g/m² auf beiden Seiten zusammen, etwa 7 µm je Seite, Z200 sind etwa 14 µm. An einer einzelnen Stelle darf es 15 % weniger sein.'],
  ['Beschichten', 'Der Lack vernetzt erst, wenn das Metall selbst heiß genug wird, üblich sind 200 bis 250 °C. Gemessen wird Grundierung (etwa 5 µm) und Decklack (etwa 20 µm) zusammen. Entscheidend sind Ofen und Geschwindigkeit zusammen. Ein Farbwechsel kostet eine Stunde.'],
  ['Freischalten', 'Vor jeder Arbeit an einer Anlage: abschalten, gegen Wiedereinschalten sichern, Restenergie ablassen. Jede Energieform einzeln, auch die, an die man nicht denkt: ein Spanngewicht, ein Speicher, ein Gas. Vergisst man eine, ist das ein Unfall.'],
  ['Stillstand planen', 'Die Trupps arbeiten nebeneinander, aber zwei Arbeiten eines Gewerks brauchen zwei Trupps. Die Reihenfolge entscheidet, wie lange die Anlage steht. Fehlt ein Ersatzteil, wartet die Arbeit. Vor einem Stillstand am Hochofen brauchen die Walzwerke Brammen auf Vorrat.'],
  ['Selbst fahren', 'Beim Blasen im Tiegel und beim Walzen im Grobblech kannst du eine Schmelze selbst übernehmen. Dann gilt für sie, was du fährst, nicht das Rezept. Die Flamme über dem Tiegel wird erst heller und fällt zusammen, sobald der Kohlenstoff fast weg ist.'],
  ['Gas und Strom', 'Aus dem Hochofen kommt Gichtgas, aus dem Tiegel Konvertergas. Damit heizen Winderhitzer und Stoßöfen, der Rest macht im Kraftwerk Strom. Der Gasbehälter puffert nur wenige Stunden. Ist er leer, wird teures Erdgas zugekauft, ist er voll, verbrennt das Gas an der Fackel. Strom ist morgens und abends am teuersten.'],
  ['Elektroofen', 'Drei Graphitelektroden schmelzen Schrott im Lichtbogen, das braucht rund 400 bis 500 kWh je Tonne. Im Schrott steckt Kupfer, das man nie mehr herausbekommt. Eisenschwamm verdünnt es. Aufträge für CO₂-armen Stahl gehen nur über diesen Ofen, sehr weiche Tiefziehsorten nur über den Hochofen. Bei den laufenden Aufträgen stellst du ein, welcher Ofen sie macht.'],
  ['Donau', 'Unter 250 cm Pegel fahren Schiffe nur halb beladen, über 600 cm ist die Schifffahrt gesperrt. Mit der Bahn geht nur, was dabeisteht.'],
];

/* Ziele: [Schlüssel, Name, Beschreibung, Prämie in Tausend Euro]. Geprüft wird in werk.js */
const ZIELE = [
  ['ware', 'Erste Ware', 'Liefere den ersten Auftrag vollständig aus.', 60], ['reihe10', 'Zehn am Stück', 'Zehn Schmelzen hintereinander bestehen die Prüfung.', 120],
  ['ofen24', 'Ruhige Hand am Ofen', 'Halte das Roheisen 24 Stunden zwischen 1465 und 1500 °C.', 100], ['nase', 'Gute Nase', 'Finde drei Störungen gleich beim ersten Versuch.', 120],
  ['ruhe', 'Drei Tage Ruhe', 'Drei Tage lang bricht nichts.', 200], ['hand', 'Meister seines Fachs', 'Liefere fünf Handgriffe als Meisterarbeit ab.', 120],
  ['blasen', 'Konvertermeister', 'Blas eine Schmelze selbst, die alle Stahlwerte einhält.', 80], ['walz', 'Walzmeister', 'Walz ein Grobblech selbst, das die Prüfung besteht.', 80],
  ['bunt', 'Farbe bekennen', 'Liefere beschichtetes Band aus.', 150], ['strom', 'Selbstversorger', 'Erzeuge einen ganzen Tag lang mindestens so viel Strom, wie das Werk braucht.', 100],
  ['sorten', 'Vollsortiment', 'Liefere neun verschiedene Sorten in guter Qualität.', 300], ['gross', 'Großauftrag', 'Liefere einen Auftrag mit mindestens acht Schmelzen pünktlich.', 250],
  ['gruen', 'Grüner Stahl', 'Liefere einen CO₂-armen Auftrag aus dem Elektroofen.', 300], ['hundert', 'Hundertfach', 'Hundert gute Schmelzen.', 300], ['reihe40', 'Null Fehler', 'Vierzig Schmelzen hintereinander bestehen die Prüfung.', 500],
];

raum.Daten = { ZIELE, LOS, ANLAGE, WERT, PRODUKT, STUFEN, ROHSTOFF, LINIE, AUSBAU, GEWERK, BUCH, BEHANDLUNG, KUEHLART, BANDWAHL };
})(typeof window === 'undefined' ? globalThis : window);
