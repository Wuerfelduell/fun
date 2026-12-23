/* Mängel, Werkzeug, Stufen, Einbau-Aufträge und Handbuch. */
(() => {
  const { ri, wahl, zahl } = Hand;

  /** t Titel, k Abzug in Euro, w Erklärung, sicht: beim Rundgang zu sehen, offen: die Störung ist damit nicht behoben. */
  const MANGEL = {
    lotluecke: { t: 'Lötnaht hat Lücken', k: 140, w: 'Lot fließt nur dorthin, wo das Kupfer heiß genug ist. Rundum gleichmäßig wärmen, erst dann das Lot anhalten.' },
    verbrannt: { t: 'Flussmittel verbrannt', k: 90, sicht: 1, w: 'Schwarzes Flussmittel reinigt nicht mehr, darüber perlt das Lot ab. Flamme früher wegnehmen.' },
    ungepresst: { t: 'Verbindung nicht verpresst', k: 220, w: 'Hält vielleicht den ersten Tag. Pressfittings sind so gebaut, dass sie unverpresst tropfen, damit man es bei der Prüfung mit 3 bar merkt.' },
    einsteck: { t: 'Rohr nicht tief genug eingesteckt', k: 180, w: 'Der Strich am Rohr zeigt die Einstecktiefe. Sieht man noch viel Abstand, greift die Pressung nicht voll.' },
    schief: { t: 'Zange daneben angesetzt', k: 160, w: 'Die Pressbacke muss genau auf dem Wulst sitzen, dort liegt der Dichtring.' },
    rohrgrat: { t: 'Rohr nicht entgratet', k: 60, w: 'Der Grat schneidet beim Einstecken in den Dichtring. Innen macht er Wirbel, die das Kupfer angreifen.' },
    oval: { t: 'Rohr beim Schneiden gequetscht', k: 70, w: 'Schneidrad immer nur ein wenig nachstellen und dazwischen drehen.' },
    hanfrichtung: { t: 'Hanf gegen das Gewinde gewickelt', k: 110, w: 'Beim Aufschrauben schiebt die Muffe den Hanf dann heraus statt hinein. Immer in Einschraubrichtung wickeln, von vorne gesehen rechtsherum.' },
    hanfwenig: { t: 'Zu wenig Hanf', k: 90, w: 'Der Hanf quillt im Wasser und dichtet. Wo keiner ist, quillt nichts.' },
    hanfviel: { t: 'Zu viel Hanf', k: 60, sicht: 1, w: 'Ein dicker Wulst kann die Muffe sprengen, vor allem bei Messing.' },
    keinepaste: { t: 'Keine Dichtpaste', k: 40, w: 'Die Paste hält die Fasern im Gewinde und lässt sie gleiten.' },
    zurueck: { t: 'Zurückgedreht', k: 90, w: 'Eingehanfte Verbindungen dreht man nur vorwärts. Beim Zurückdrehen reißt der Hanf und es tropft.' },
    locker: { t: 'Zu wenig eingeschraubt', k: 110, w: 'Ein paar Gänge tragen weder Wasserdruck noch den Hebel, wenn jemand am Hahn zieht.' },
    krumm: { t: 'Schaut schief von der Wand', k: 50, sicht: 1, w: 'Mit der Hanfmenge plant man, wo die letzte Umdrehung endet.' },
    bergauf: { t: 'Abfluss läuft bergauf', k: 260, w: 'Abwasser fließt nur bergab, vom Anschluss bis zum Fallstrang.' },
    totstueck: { t: 'Blinde Rohrstücke', k: 120, w: 'In einem Stück ohne Entnahme steht das Wasser. Dort vermehren sich Keime.' },
    kreuzung: { t: 'Viele Kreuzungen', k: 60, w: 'Jede Kreuzung braucht Platz in der Tiefe und einen Bogen mehr.' },
    kaltstelle: { t: 'Kalte Stellen im Boden', k: 160, w: 'Wo kein Rohr liegt, bleibt der Boden kalt. Nachbessern geht nach dem Estrich nicht mehr.' },
    sack: { t: 'Wassersack in der Leitung', k: 160, offen: 1, w: 'In einem Stück mit Gegengefälle bleibt immer Schmutzwasser stehen.' },
    flach: { t: 'Zu wenig Gefälle', k: 90, w: 'Unter 1 % bleibt Festes liegen.' },
    steil: { t: 'Zu viel Gefälle', k: 60, w: 'Zu steil läuft das Wasser davon und lässt das Feste zurück.' },
    nichtgewartet: { t: 'Bei der Prüfung nicht gewartet', k: 90, w: 'Kleine Undichtheiten zeigen sich erst nach Minuten. Bei Trinkwasser gehören zehn Minuten ohne Druckabfall ins Protokoll. Bei der Fußbodenheizung liest man nach 30, 60 und 90 Minuten ab.' },
    pruefdruck: { t: 'Falscher Prüfdruck', k: 80, w: 'Trinkwasser wird mit dem 1,1-Fachen des höchsten Betriebsdrucks geprüft, das sind hier 11 bar. Bei der Fußbodenheizung sind es mindestens 4 und höchstens 6 bar.' },
    undicht: { t: 'Undicht und als dicht bestätigt', k: 380, w: 'Das Manometer war gefallen. Dann ist es nicht dicht, egal wie klein der Tropfen ist.' },
    mutterlocker: { t: 'Verschraubung nicht fest', k: 90, w: 'Erst anlegen, dann mit dem Schlüssel nachziehen.' },
    ueberdreht: { t: 'Verschraubung überdreht', k: 90, w: 'Die Dichtung wird zerquetscht oder das Gewinde reißt.' },
    dichtalt: { t: 'Alte Dichtung wieder verwendet', k: 70, w: 'Alte Dichtungen sind hart und haben den Abdruck vom alten Teil.' },
    verkehrt: { t: 'Verkehrt eingebaut', k: 180, sicht: 1, offen: 1, w: 'Der Pfeil am Gehäuse muss in Fließrichtung zeigen.' },
    verdreht: { t: 'Rohr verdreht', k: 110, w: 'Ohne zweiten Schlüssel dreht sich das Rohr mit und leidet an der nächsten Verbindung.' },
    siebdreck: { t: 'Sieb noch halb zu', k: 60, offen: 1, w: 'In ein paar Wochen ist es wieder ganz zu.' },
    schlauchluft: { t: 'Luft mit eingefüllt', k: 40, w: 'Ein leerer Füllschlauch schiebt zuerst seinen ganzen Inhalt Luft in die Anlage.' },
    zuwenig: { t: 'Zu wenig Druck', k: 60, sicht: 1, w: 'Der Fülldruck soll kalt etwa 0,3 bis 0,5 bar über dem Vordruck liegen. Sonst fehlt oben das Wasser.' },
    zuviel: { t: 'Zu viel Druck', k: 60, sicht: 1, w: 'Beim Heizen kommt noch etwas dazu, dann macht das Sicherheitsventil auf.' },
    restluft: { t: 'Noch Luft im Heizkörper', k: 60, offen: 1, w: 'Erst wenn nur mehr Wasser kommt, ohne Spucken, ist die Luft draußen.' },
    nassboden: { t: 'Wasser auf dem Parkett', k: 60, sicht: 1, w: 'Heizungswasser ist schwarz und macht Flecken.' },
    gegendruck: { t: 'Vordruck gegen Wasserdruck gemessen', k: 90, offen: 1, w: 'Steht auf der Wasserseite Druck, zeigt der Prüfer immer diesen an. Erst absperren und leeren.' },
    vordruckfalsch: { t: 'Vordruck passt nicht', k: 90, w: 'Zehn Meter Höhe sind ein bar, dazu 0,3 bar Reserve.' },
    unabgeglichen: { t: 'Heizkörper ungleich', k: 120, offen: 1, w: 'Nahe Heizkörper drosseln, bis alle Rückläufe gleich warm sind.' },
    allegedrosselt: { t: 'Überall gedrosselt', k: 50, w: 'Der weiteste Heizkörper soll offen bleiben, sonst arbeitet die Pumpe nur gegen Ventile.' },
    kurvefalsch: { t: 'Heizkurve passt nicht', k: 100, offen: 1, w: 'Zu kalt nur bei Frost: Neigung hinauf. Bei jedem Wetter zu kalt: Niveau hinauf.' },
    langgesucht: { t: 'Lange herumprobiert', k: 20, w: 'Wer nur eine Einstellung auf einmal ändert, sieht, was sie tut.' },
    siphondreck: { t: 'Siphon nicht sauber', k: 40, offen: 1, w: 'Der Rest fängt gleich wieder Haare.' },
    keilring: { t: 'Keilring verkehrt', k: 60, w: 'Die schmale Seite gehört zur Dichtfläche, sonst klemmt er nicht.' },
    siphonlocker: { t: 'Überwurfmutter lose', k: 50, sicht: 1, w: 'Handfest heißt: fest, soweit die Hand kommt.' },
    plastikbruch: { t: 'Überwurfmutter gesprungen', k: 40, w: 'Kunststoff nie mit Gewalt.' },
    nochzu: { t: 'Leitung noch nicht frei', k: 90, offen: 1, w: 'Ein Loch im Pfropfen reicht nicht, der Rest fängt sofort wieder Papier.' },
    knick: { t: 'Spirale verknotet', k: 50, w: 'Schieben ohne Kurbeln staut die Spirale im Bogen.' },
    dusche: { t: 'Küche geduscht', k: 90, w: 'Eckventile zu und Hebel öffnen, bevor man etwas aufschraubt.' },
    zapfen: { t: 'Kartusche sitzt schief', k: 80, offen: 1, w: 'Die Zapfen müssen in ihre Löcher, sonst sind kalt und warm vertauscht oder es tropft.' },
    korn: { t: 'Kalk im Sitz', k: 50, w: 'Ein Brösel unter der Dichtung reicht für einen tropfenden Hahn.' },
    ringfest: { t: 'Ring überdreht', k: 40, w: 'Dann geht der Hebel schwer.' }, ringlos: { t: 'Ring zu locker', k: 50, w: 'Dann rinnt es unter dem Hebel heraus.' },
    ueberlauf: { t: 'Spülkasten läuft über', k: 90, offen: 1, w: 'Steht das Wasser über dem Überlaufrohr, rinnt es ewig ins WC.' },
    spuelmenge: { t: 'Spülmenge falsch', k: 30, w: 'Zu wenig spült schlecht, zu viel kostet jeden Tag.' },
    wcbruch: { t: 'Keramik gesprungen', k: 260, sicht: 1, offen: 1, w: 'Abwechselnd und mit Gefühl anziehen. Keramik gibt nicht nach.' },
    wclocker: { t: 'WC wackelt', k: 90, w: 'Dann bricht die Manschette, und irgendwann die Keramik.' },
    wcschief: { t: 'WC hängt schief', k: 60, sicht: 1, w: 'Beide Muttern gleich weit anziehen.' },
    wchoehe: { t: 'WC in falscher Höhe', k: 60, sicht: 1, w: 'Im Vertrag stehen 42 cm bis zur Oberkante der Keramik.' },
    // aus Entscheidungen und Reihenfolge
    chemie: { t: 'Rohrreiniger im Siphon', k: 60, w: 'Er wird mit Fett zu Seife und hart wie Stein. Der nächste, der den Siphon öffnet, bekommt die Lauge ins Gesicht.' },
    druckfalsch: { t: 'Anlagendruck passt nicht', k: 60, w: 'Nach jeder Arbeit am Heizungswasser gehört der Druck kalt auf etwa 1,3 bis 1,5 bar.' },
    hahnzu: { t: 'Hahn zu gelassen', k: 70, w: 'Zum Suchen zugedreht und vergessen. Der Kunde ruft in einer Stunde an.' },
    ausgelassen: { t: 'Heizung ausgeschaltet gelassen', k: 80, w: 'Einschalten gehört zum Fertigwerden.' },
    hahnauf: { t: 'Wasser rinnt noch', k: 50, w: 'Ein Hahn war noch offen.' },
    keinschall: { t: 'Keine Schallschutzmatte', k: 60, w: 'Ohne Matte hört das Nebenzimmer jede Sitzung. Außerdem liegt die Keramik hart auf der Fliese und springt leichter.' },
    fugezu: { t: 'WC ringsum dicht verfugt', k: 40, w: 'Unten bleibt ein Stück offen. Sonst merkt niemand, wenn dahinter etwas undicht wird.' },
    dreckdrin: { t: 'Leitung nicht gespült', k: 70, w: 'Späne und Sand landen im Perlator und in der neuen Kartusche.' },
    nackt: { t: 'Leitungen ohne Dämmung', k: 150, w: 'Warmes Wasser verliert Wärme, kaltes wird lauwarm und schwitzt.' },
    kaltnackt: { t: 'Kaltleitung nicht gedämmt', k: 90, w: 'Neben einer Warmleitung wird kaltes Wasser über 20 °C warm. Das ist ungemütlich und unhygienisch.' },
    blind: { t: 'Vor der Druckprobe gedämmt', k: 70, w: 'Unter der Dämmung sieht man keinen Tropfen.' },
    ungeprueft: { t: 'Wand ohne Druckprobe geschlossen', k: 320, w: 'Was undicht ist, kommt jetzt durch die Fliesen.' },
    stagnation: { t: 'Gefüllt und stehen gelassen', k: 160, w: 'Drei Wochen stehendes Wasser in einer neuen Leitung ist der beste Start für Keime. Entweder mit Luft geprüft leer lassen oder regelmäßig spülen.' },
    ohnerand: { t: 'Kein Randstreifen', k: 180, w: 'Warmer Estrich dehnt sich aus. Ohne Streifen drückt er gegen die Wand und reißt, und der Trittschall geht ins ganze Haus.' },
    estrichblind: { t: 'Estrich ohne Druckprobe', k: 420, w: 'Eine undichte Stelle liegt jetzt unter sechs Zentimeter Estrich.' },
    estrichleer: { t: 'Estrich ohne Druck in den Rohren', k: 110, w: 'Mit Druck bleiben die Rohre in Form, und man sieht am Manometer sofort, wenn der Estrichleger eines trifft.' },
    zufrueh: { t: 'Estrich zu früh aufgeheizt', k: 340, w: 'Zementestrich braucht 21 Tage, Calciumsulfatestrich 7 Tage, bevor langsam aufgeheizt wird.' },
    zulange: { t: 'Baustelle steht herum', k: 60, w: 'So lange hätte es nicht gebraucht.' },
    zuklein: { t: 'Zu schwach gewählt', k: 340, w: '' }, zugross: { t: 'Viel zu groß gewählt', k: 220, w: '' },
    strom: { t: 'Unter Spannung gearbeitet', k: 200, w: 'Ein Schalter ist keine Sicherung. Abschalten, gegen Wiedereinschalten sichern, Spannung messen.' },
    duebel: { t: 'Dübel passt nicht zur Wand', k: 300, w: 'Ein voller 80-Liter-Boiler wiegt über 110 Kilo.' },
    gruppefalsch: { t: 'Sicherheitsgruppe falsch aufgebaut', k: 260, w: 'Reihenfolge im Kaltwasser: Absperrhahn, Rückflussverhinderer, Sicherheitsventil, Boiler. Zwischen Ventil und Boiler darf nichts sein, das man zudrehen kann.' },
    trockenbrand: { t: 'Heizstab trocken eingeschaltet', k: 240, w: 'Ohne Wasser glüht der Heizstab in Sekunden durch.' },
    zukuehl: { t: 'Boiler zu kühl eingestellt', k: 110, w: 'Zwischen 25 und 45 °C vermehren sich Legionellen, erst über 60 °C sterben sie rasch ab.' }, zuheiss: { t: 'Boiler zu heiß eingestellt', k: 60, w: 'Über 60 °C fällt viel mehr Kalk aus, und man verbrüht sich.' },
    ungespuelt: { t: 'Altes Netz nicht gespült', k: 190, w: 'Der schwarze Schlamm aus alten Heizkörpern setzt den Wärmetauscher der neuen Wärmepumpe zu.' },
    frost: { t: 'Leitung friert im Winter', k: 220, w: 'Innen absperren und entleeren können, mit Gefälle nach außen. Nur eine leere Leitung friert nicht.' },
    ruecksaug: { t: 'Kein Schutz gegen Rücksaugen', k: 170, w: 'Hängt der Schlauch im Pool und draußen bricht der Druck zusammen, saugt die Leitung Poolwasser ins Trinkwasser. Der Rohrbelüfter am Hahn schützt beim Gießen, für Poolwasser reicht er nicht. Da hilft nur Luft dazwischen: Das Schlauchende bleibt über dem Wasser.' },
  };

  const WERKZEUG = {
    presse: { n: 'Pressmaschine', p: 980, z: 'Presst Verbindungen in Sekunden, ohne Flamme.' },
    kamera: { n: 'Kanalkamera', p: 640, z: 'Zeigt, was im Rohr steckt und wie weit weg.' },
    waerme: { n: 'Wärmebildkamera', p: 560, z: 'Alle Heizkörper mit einem Blick.' },
    regal: { n: 'Regal für den Bus', p: 420, z: 'Platz für sechs Teile mehr.' },
  };
  /** [Ruf ab, Titel] */
  const STUFEN = [[0, 'Geselle'], [45, 'Altgeselle'], [120, 'Meister'], [240, 'Meister mit Warteliste']];

  const leck = (S, id) => (S.a[id] ? S.a[id].m.filter((m) => ['ungepresst', 'einsteck', 'schief', 'lotluecke', 'locker'].includes(m.id)).length : 0);
  /** Nach der Druckprobe sind gefundene Lecks repariert. */
  const dicht = (id) => (S, e) => { if (!e.m.some((m) => m.id === 'undicht' || m.id === 'nichtgewartet') && S.a[id]) S.a[id].m = S.a[id].m.filter((m) => !['ungepresst', 'einsteck', 'schief', 'lotluecke', 'locker'].includes(m.id)); };
  const nr = (S, id) => (S.a[id] ? S.a[id].nr : 0);
  const probe = (id, soll, was, text, min = 25) => ({ n: 'Druckprobe', min, nach: { [id]: text }, spiel: 'abdruecken', p: (S) => ({ soll, was, leck: Math.min(3, leck(S, id) + ri(0, 1)) }), nachher: dicht(id) });

  /** Eine Arbeit: nach = was vorher fertig sein muss, mit dem Satz, was im Weg ist. spiel und p, oder wahl und urteil.
      dazu(S) = Mängel aus der Reihenfolge. Was fachlich falsch, aber möglich ist, bleibt still erlaubt. */
  const BAU = {
    wc: { stufe: 0, n: 'WC tauschen', z: 'Altes Hänge-WC weg, neues hin. Oberkante 42 cm.', preis: 540, zeit: 190, a: {
      zu: { n: 'Wasser abdrehen, Kasten leer spülen', min: 5 },
      alt: { n: 'Altes WC abnehmen', min: 20, nach: { zu: 'Im Spülkasten ist noch Wasser.' } },
      matte: { n: 'Dahinter', min: 5, nach: { alt: 'Da hängt noch das alte WC.' }, wahl: [['ja', 'Schallschutzmatte zuschneiden', '9 €'], ['nein', 'Direkt auf die Fliese', 'spart Zeit']], urteil: (v) => (v === 'nein' ? [{ id: 'keinschall' }] : []) },
      haengen: { n: 'Neues WC hängen', min: 30, eur: 180, nach: { alt: 'Da hängt noch das alte WC.', matte: 'Es ist noch offen, was zwischen Fliese und Keramik kommt.' }, spiel: 'wc', p: (S) => ({ matte: S.a.matte.opt === 'ja' }) },
      kasten: { n: 'Spülkasten einstellen', min: 15, nach: { haengen: 'Zum Probespülen fehlt das WC.' }, spiel: 'kasten' },
      fuge: { n: 'Silikonfuge', min: 15, eur: 8, nach: { haengen: 'Es hängt noch kein WC da.' }, wahl: [['rund', 'Rundherum schließen', 'schaut am saubersten aus'], ['offen', 'Oben und seitlich, unten offen', 'man sieht die Fuge unten']], urteil: (v) => (v === 'rund' ? [{ id: 'fugezu' }] : []) } } },
    wt: { stufe: 0, n: 'Waschtisch erneuern', z: 'Neues Becken, neue Armatur, neue Eckventile.', preis: 620, zeit: 230, a: {
      zu: { n: 'Haupthahn zu, Leitung leeren', min: 10 },
      alt: { n: 'Alten Waschtisch abbauen', min: 20, nach: { zu: 'Auf der Leitung ist noch Druck.' } },
      eck: { n: 'Eckventile einhanfen', min: 25, eur: 16, nach: { alt: 'Davor hängt noch der alte Waschtisch.' }, spiel: 'hanf', p: () => ({ was: 'Eckventil', was2: 'der Abgang' }) },
      spuel: { n: 'Leitung', min: 5, nach: { eck: 'Dafür braucht es die Eckventile.' }, wahl: [['spuelen', 'Beide Ventile kurz in den Kübel spülen', 'fünf Minuten'], ['nein', 'Gleich anschließen', 'wird schon sauber sein']], urteil: (v) => (v === 'nein' ? [{ id: 'dreckdrin' }] : []) },
      armatur: { n: 'Becken und Armatur montieren', min: 40, eur: 190, nach: { alt: 'Davor hängt noch der alte Waschtisch.', eck: 'Die Schläuche brauchen Eckventile.' }, spiel: 'kartusche', dazu: (S) => (S.a.spuel ? [] : [{ id: 'dreckdrin' }]) },
      siphon: { n: 'Siphon anschließen', min: 15, eur: 18, nach: { armatur: 'Es fehlt noch das Becken.' }, spiel: 'siphon' } } },
    hk: { stufe: 0, n: 'Heizkörper tauschen', z: 'Raum braucht 1500 W. Der neue Kessel liefert nur mehr 55 °C hin und 45 °C zurück.', preis: 690, zeit: 220, a: {
      leer: { n: 'Absperren, Strang leeren', min: 20 },
      alt: { n: 'Alten Heizkörper abhängen', min: 20, nach: { leer: 'Da ist noch Wasser drin.' } },
      neu: { n: 'Neuen Heizkörper aussuchen und aufhängen', min: 40, eur: 230, nach: { alt: 'Der alte hängt noch.' }, wahl: [['1600', '1600 W laut Typenschild', 'wie der alte, 75/65 °C'], ['3000', '3000 W laut Typenschild', 'dicker, 75/65 °C'], ['5200', '5200 W laut Typenschild', 'der größte im Lager']], urteil: (v) => (v === '1600' ? [{ id: 'zuklein', wert: 'bringt bei 55/45 °C nur etwa 820 W' }] : v === '5200' ? [{ id: 'zugross', wert: 'bringt bei 55/45 °C etwa 2700 W' }] : []) },
      ventil: { n: 'Thermostatventil einhanfen', min: 25, eur: 26, nach: { leer: 'Da ist noch Wasser drin.' }, spiel: 'hanf', p: () => ({ was: 'Thermostatventil', was2: 'der Kopfanschluss' }) },
      fuell: { n: 'Anlage füllen', min: 15, nach: { neu: 'Das Rohr ist noch offen.', ventil: 'Das Rohr ist noch offen.' }, spiel: 'fuellen' },
      entl: { n: 'Entlüften', min: 10, nach: { fuell: 'Es ist noch kein Wasser drin.' }, spiel: 'entlueften' } } },
    garten: { stufe: 1, n: 'Gartenleitung', z: 'Neuer Außenhahn. Der Kunde füllt damit auch den Pool.', preis: 780, zeit: 260, a: {
      rohr: { n: 'Leitung durch die Wand löten', min: 60, eur: 45, spiel: 'loeten', p: () => ({ n: 2 }) },
      innen: { n: 'Absperrung im Keller', min: 20, eur: 22, wahl: [['leer', 'Kugelhahn mit Entleerung, Rohr fällt nach außen', ''], ['ohne', 'Einfacher Kugelhahn', ''], ['nix', 'Keine, der Außenhahn reicht', '']], urteil: (v) => (v === 'leer' ? [] : [{ id: 'frost' }]) },
      schutz: { n: 'Schutz vor Rücksaugen', min: 10, eur: 18, wahl: [['haengt', 'Rohrbelüfter mit Rückflussverhinderer', 'der Schlauch darf dann im Pool liegen'], ['ja', 'Rohrbelüfter mit Rückflussverhinderer', 'das Schlauchende bleibt trotzdem über dem Wasser'], ['nein', 'Braucht es nicht, Wasser fließt ja hinaus', '']], urteil: (v) => (v === 'ja' ? [] : [{ id: 'ruecksaug' }]) },
      aussen: { n: 'Außenhahn einhanfen', min: 25, eur: 65, nach: { rohr: 'Da ist noch kein Rohr.' }, spiel: 'hanf', p: () => ({ was: 'Außenhahn' }) },
      druck: probe('rohr', 11, 'Gartenleitung, Kupfer', 'Es gibt noch keine Leitung.') } },
    boiler: { stufe: 1, n: 'Elektroboiler tauschen', z: '', preis: 890, zeit: 260, neu: (S) => { S.z.wand = wahl(['Hohlziegel', 'Gipskarton auf Ständern', 'Beton']); S.text = `80 Liter, hängt auf ${S.z.wand}.`; }, a: {
      strom: { n: 'Strom', min: 10, wahl: [['aus', 'Sicherung aus, sperren, Spannung messen', ''], ['schalter', 'Schalter am Boiler ausdrehen', 'geht schneller']], urteil: (v) => (v === 'schalter' ? [{ id: 'strom' }] : []) },
      leer: { n: 'Wasser abdrehen, Boiler leeren', min: 30 },
      alt: { n: 'Alten Boiler abnehmen', min: 25, nach: { strom: 'Das Kabel hängt noch am Strom.', leer: 'Mit 80 Liter Wasser hebt den niemand.' } },
      haengen: { n: 'Neuen Boiler aufhängen', min: 35, eur: 330, nach: { alt: 'Da hängt noch der alte.' }, wahl: [['anker', 'Schwerlastanker', 'spreizt sich in vollem Material'], ['harz', 'Siebhülsen mit Injektionsmörtel', 'verkrallt sich in Hohlräumen'], ['traverse', 'Traverse, in den Ständern verschraubt', 'trägt das Gewicht auf die Ständer ab']], urteil: (v, S) => ({ Beton: ['anker', 'harz'], Hohlziegel: ['harz'], 'Gipskarton auf Ständern': ['traverse'] }[S.z.wand].includes(v) ? [] : [{ id: 'duebel', wert: `in ${S.z.wand}` }]) },
      gruppe: { n: 'Sicherheitsgruppe zusammenbauen', min: 25, eur: 48, wahl: [['richtig', 'Hahn, Rückflussverhinderer, Sicherheitsventil, Boiler', ''], ['hahn', 'Rückflussverhinderer, Sicherheitsventil, Hahn, Boiler', ''], ['ventil', 'Sicherheitsventil, Hahn, Rückflussverhinderer, Boiler', '']], urteil: (v) => (v === 'richtig' ? [] : [{ id: 'gruppefalsch' }]) },
      anschl: { n: 'Anschließen', min: 30, nach: { haengen: 'Der neue Boiler hängt noch nicht.', gruppe: 'Im Kaltwasser fehlt noch die Sicherheitsgruppe.' }, spiel: 'tausch', p: () => ({ was: 'Sicherheitsgruppe' }) },
      voll: { n: 'Füllen, bis am Warmhahn Wasser kommt', min: 15, nach: { anschl: 'Der Boiler ist noch nicht angeschlossen.' } },
      an: { n: 'Strom einschalten', min: 5, nach: { haengen: 'Der neue Boiler hängt noch nicht.' }, dazu: (S) => (S.a.voll ? [] : [{ id: 'trockenbrand' }]) },
      temp: { n: 'Temperatur einstellen', min: 5, nach: { haengen: 'Der neue Boiler hängt noch nicht.' }, wahl: [['45', '45 °C', 'spart Strom'], ['60', '60 °C', ''], ['80', '80 °C', 'reicht am längsten']], urteil: (v) => (v === '45' ? [{ id: 'zukuehl' }] : v === '80' ? [{ id: 'zuheiss' }] : []) } } },
    bad: { stufe: 1, n: 'Bad, Rohre neu', z: 'Vorwand mit Waschtisch, WC und Dusche. Danach wohnt drei Wochen niemand dort.', preis: 3400, zeit: 620, a: {
      plan: { n: 'Rohre verlegen', min: 180, eur: 260, spiel: 'verlegen' },
      press: { n: 'Verbindungen verpressen', min: 60, eur: 90, wz: ['presse'], nach: { plan: 'Es liegen noch keine Rohre.' }, spiel: 'pressen', p: () => ({ n: 3 }) },
      druck: probe('press', 11, 'Trinkwasserleitung, verpresst', 'Die Rohre stecken noch lose.'),
      daemm: { n: 'Dämmung', min: 40, eur: 70, nach: { plan: 'Es liegen noch keine Rohre.' }, wahl: [['alle', 'Warm dick, Kalt dünn', ''], ['warm', 'Nur die Warmleitung', ''], ['nix', 'Keine, liegt eh in der Wand', '']], urteil: (v) => (v === 'nix' ? [{ id: 'nackt' }] : v === 'warm' ? [{ id: 'kaltnackt' }] : []), dazu: (S) => (S.a.druck || S.a.daemm.opt === 'nix' ? [] : [{ id: 'blind' }]) },
      zu: { n: 'Vorwand schließen und verfliesen lassen', min: 90, eur: 620, nach: { press: 'Die Rohre stecken noch lose.' }, dazu: (S) => [...(S.a.druck ? [] : [{ id: 'ungeprueft' }]), ...(S.a.daemm ? [] : [{ id: 'nackt' }])] },
      haengen: { n: 'WC hängen', min: 30, eur: 180, nach: { zu: 'Die Wand ist noch offen.' }, spiel: 'wc', p: () => ({}) },
      warten: { n: 'Leitungen bis zum Einzug', min: 20, nach: { zu: 'Die Wand ist noch offen.' }, wahl: [['voll', 'Füllen und zudrehen', 'dann ist alles bereit'], ['leer', 'Leer lassen, erst beim Einzug füllen und spülen', ''], ['spuel', 'Füllen, alle drei Tage spülen lassen', 'der Hausmeister macht das']], urteil: (v) => (v === 'voll' ? [{ id: 'stagnation' }] : []) } } },
    fbh: { stufe: 2, n: 'Fußbodenheizung', z: '', preis: 4200, zeit: 780, neu: (S) => { S.z.estrich = wahl(['Zementestrich', 'Calciumsulfatestrich']); S.text = `Ein Heizkreis, danach kommt ${S.z.estrich}.`; }, a: {
      folie: { n: 'Dämmung und Folie auslegen', min: 60, eur: 240, wahl: [['rand', 'Mit Randstreifen an allen Wänden', ''], ['ohne', 'Dämmung bis knapp an die Wand', 'spart den Streifen']], urteil: (v) => (v === 'ohne' ? [{ id: 'ohnerand' }] : []) },
      rohr: { n: 'Heizrohr legen', min: 120, eur: 210, nach: { folie: 'Der Rohbeton liegt noch blank da.' }, spiel: 'fbh', p: () => ({ weg: 4 }) },
      anschl: { n: 'Am Verteiler anschließen', min: 40, eur: 60, wz: ['presse'], nach: { rohr: 'Da liegt noch kein Rohr.' }, spiel: 'pressen', p: () => ({ n: 2, was: 'Verbundrohr 16 mm' }) },
      druck: probe('anschl', 6, 'Fußbodenheizung', 'Das Rohr hängt noch nicht am Verteiler.', 105),
      estrich: { n: 'Estrich einbringen lassen', min: 90, eur: 780, nach: { rohr: 'Da liegt noch kein Rohr.', anschl: 'Das Rohr hängt noch nicht am Verteiler.' }, wahl: [['druck', 'Rohre dabei unter Druck lassen', ''], ['leer', 'Rohre vorher leeren', 'wegen dem Gewicht']], urteil: (v) => (v === 'leer' ? [{ id: 'estrichleer' }] : []), dazu: (S) => (S.a.druck ? [] : [{ id: 'estrichblind' }]) },
      heiz: { n: 'Aufheizen beginnen', min: 20, nach: { estrich: 'Es gibt noch keinen Estrich.' }, wahl: [['3', 'Nach 3 Tagen', 'der Maler wartet schon'], ['8', 'Nach 8 Tagen', ''], ['22', 'Nach 22 Tagen', '']], urteil: (v, S) => { const n = S.z.estrich[0] === 'Z' ? 21 : 7; return Number(v) < n ? [{ id: 'zufrueh', wert: `nach ${v} statt ${n} Tagen` }] : Number(v) > n + 10 ? [{ id: 'zulange', wert: `${v} Tage bei ${S.z.estrich}` }] : []; } },
      kurve: { n: 'Heizkurve einstellen', min: 20, nach: { heiz: 'Die Heizung ist noch nicht in Betrieb.' }, spiel: 'kurve', p: () => ({ flach: 1 }) } } },
    wp: { stufe: 2, n: 'Wärmepumpe statt Ölkessel', z: '', preis: 9800, zeit: 1100, neu: (S) => { S.z.kw = wahl([6, 8, 11]); S.z.oel = Math.round(S.z.kw * 2100 / 8.7 / 50) * 50; S.text = `Bisher ${S.z.oel} Liter Öl im Jahr, ohne Warmwasser. 280 Liter Wasser in der Anlage.`; }, a: {
      last: { n: 'Gerät aussuchen', min: 60, eur: 4600, wahl: (S) => [[4, 6, 8, 11, 14, 19].filter((x) => x === S.z.kw || x < S.z.kw * 0.76 || x > S.z.kw * 1.4)].flatMap((l) => { const i = l.indexOf(S.z.kw); return l.slice(Math.max(0, i - 1), i + 2); }).map((x) => [String(x), `${x} kW`, '']), urteil: (v, S) => (Number(v) < S.z.kw * 0.9 ? [{ id: 'zuklein', wert: `${v} kW, gebraucht werden etwa ${S.z.kw} kW` }] : Number(v) > S.z.kw * 1.2 ? [{ id: 'zugross', wert: `${v} kW, gebraucht werden etwa ${S.z.kw} kW` }] : []) },
      alt: { n: 'Ölkessel ausbauen', min: 180, eur: 350 },
      spuel: { n: 'Alte Heizkörper und Rohre', min: 60, nach: { alt: 'Der Ölkessel hängt noch dran.' }, wahl: [['spuelen', 'Durchspülen, bis klares Wasser kommt', ''], ['nein', 'Gleich weiterverwenden', 'haben ja vierzig Jahre funktioniert']], urteil: (v) => (v === 'nein' ? [{ id: 'ungespuelt' }] : []) },
      geraet: { n: 'Wärmepumpe aufstellen', min: 150, nach: { last: 'Es ist noch kein Gerät ausgesucht.', alt: 'Dort steht noch der Ölkessel.' } },
      rohre: { n: 'Leitungen löten', min: 90, eur: 180, nach: { geraet: 'Es steht noch kein Gerät da.' }, spiel: 'loeten', p: () => ({ n: 2 }), dazu: (S) => (S.a.spuel ? [] : [{ id: 'ungespuelt' }]) },
      magw: { n: 'Ausdehnungsgefäß aussuchen', min: 25, eur: 80, nach: { rohre: 'Es gibt noch keine Leitung dafür.' }, wahl: [['8', '8 Liter', 'passt schön in die Ecke'], ['25', '25 Liter', ''], ['140', '140 Liter', 'auf Nummer sicher']], urteil: (v) => (v === '8' ? [{ id: 'zuklein', wert: '8 l, gerechnet sind es etwa 14 l' }] : v === '140' ? [{ id: 'zugross', wert: '140 l, gerechnet sind es etwa 14 l' }] : []) },
      vor: { n: 'Vordruck einstellen', min: 20, nach: { magw: 'Es hängt noch kein Gefäß da.' }, spiel: 'vordruck', dazu: (S) => (S.a.fuell ? [{ id: 'gegendruck' }] : []) },
      fuell: { n: 'Anlage füllen', min: 25, nach: { rohre: 'Es gibt noch keine Leitungen.', magw: 'Der Anschluss fürs Gefäß ist noch offen.' }, spiel: 'fuellen' },
      abgl: { n: 'Hydraulischer Abgleich', min: 70, nach: { fuell: 'Ohne Wasser fließt nichts.' }, spiel: 'abgleich' },
      kurve: { n: 'Heizkurve einstellen', min: 20, nach: { fuell: 'Ohne Wasser heizt nichts.' }, spiel: 'kurve' } } },
  };
  Object.assign(MANGEL.zuklein, { w: 'Heizkörper: Bei 55/45 °C bringt er nur gut die Hälfte vom Typenschild. Wärmepumpe: Öl in Liter mal 8,7 durch 2100 Stunden ergibt die Heizlast in kW. Ausdehnungsgefäß: siehe Handbuch.' });
  Object.assign(MANGEL.zugross, { w: 'Kostet mehr, und eine zu große Wärmepumpe schaltet dauernd ein und aus. Das verkürzt ihr Leben.' });

  const NAMEN = ['Frau Aigner', 'Herr Wimmer', 'Familie Pichler', 'Frau Dr. Lehner', 'Herr Hofstätter', 'Frau Mayrhofer', 'Herr Kovacs', 'Familie Yilmaz', 'Frau Steindl', 'Herr Gruber', 'Frau Novak', 'Herr Ebner', 'Pension Alpenrose', 'Gasthaus zur Linde', 'Frau Brandstetter', 'Herr Reisinger'];
  const ORTE = ['Bachgasse 4', 'Am Anger 12', 'Kirchenweg 3', 'Hauptstraße 57', 'Obstgartenweg 9', 'Siedlung Süd 21', 'Mühlbach 2', 'Lindenallee 15', 'Hangweg 8'];

  const BUCH = [
    ['Heizung: Druck', '<p>Zehn Meter Wassersäule sind ein bar. Der Vordruck im Ausdehnungsgefäß ist die Höhe bis zum höchsten Heizkörper geteilt durch zehn, plus 0,3 bar. Gemessen wird er bei leerer Wasserseite.</p><p>Der Fülldruck liegt kalt 0,3 bis 0,5 bar darüber. Beim Heizen steigt er um etwa ein halbes bar. Das Sicherheitsventil öffnet bei 3 bar.</p>'],
    ['Heizung: Ausdehnungsgefäß', '<p>Auf einer Seite der Membran ist Wasser, auf der anderen Luft. Am kleinen Luftventil darf nur Luft kommen.</p><p>Größe: Ausdehnung plus Vorlage, mal (Enddruck + 1), durch (Enddruck − Vordruck). Bei 280 Litern und 50 °C dehnt sich das Wasser um rund 3 Liter, die Vorlage sind weitere 3. Enddruck 2,5 bar.</p>'],
    ['Heizung: Vorlauf, Rücklauf, Durchfluss', '<p>Ein Heizkörper mit genug Durchfluss ist oben heiß und unten etwa 10 Grad kühler. Oben heiß und unten kalt heißt: Es fließt zu wenig. Oben kalt und unten warm heißt: Oben steht Luft.</p><p>Wasser nimmt den leichtesten Weg. Beim Abgleich macht man ihn für die nahen Heizkörper schwerer.</p>'],
    ['Heizung: Heizkurve', '<p>Sie sagt, wie heiß der Vorlauf bei welcher Außentemperatur ist. Die Neigung wirkt vor allem bei Frost, das Niveau verschiebt alles gleich. Alte Heizkörper brauchen etwa 1,2, eine Fußbodenheizung etwa 0,4.</p><p>Heizkörper-Leistungen gelten meist für 75/65 °C. Bei 55/45 °C bleibt etwa die Hälfte.</p>'],
    ['Heizung: Leistung schätzen', '<p>Ein Liter Heizöl gibt im alten Kessel rund 8,7 kWh nutzbare Wärme. Ein Wohnhaus braucht seine volle Leistung etwa 2100 Stunden im Jahr. kWh durch Stunden ergibt kW.</p><p>Das ist ein Überschlag. War das Warmwasser im Verbrauch dabei, kommt zu viel heraus. Bestellt wird nach einer Heizlastberechnung Raum für Raum.</p>'],
    ['Wasser: Ruhedruck und Fließdruck', '<p>Ruhedruck misst man, wenn alles zu ist, Fließdruck bei offenem Hahn. Verstopfungen sieht man nur beim Fließen. Ein Druckminderer, der nicht mehr schließt, zeigt sich nur in Ruhe.</p>'],
    ['Wasser: Speicher', '<p>150 Liter Wasser werden beim Aufheizen von 10 auf 60 °C um etwa 2,5 Liter mehr. In die Leitung zurück können sie wegen des Rückflussverhinderers nicht.</p><p>Reihenfolge im Kaltwasser: Absperrhahn, Rückflussverhinderer, Sicherheitsventil mit 6 bar, Speicher. Kommt der Leitungsdruck den 6 bar nahe, gehört ein Druckminderer davor.</p>'],
    ['Wasser: Hygiene', '<p>Legionellen vermehren sich zwischen 25 und 45 °C, über 60 °C sterben sie rasch ab. Aus dem Speicher 60 °C, an den Hähnen und im Zirkulationsrücklauf mindestens 55 °C. Kaltwasser am besten unter 20 °C, höchstens 25 °C.</p><p>Hat das Labor etwas gefunden: Jeden Hahn 3 Minuten mit 70 °C oder 10 Minuten mit 65 °C spülen. Vorher alle warnen, daran verbrüht man sich. Stehendes Wasser vermeiden, Totleitungen direkt am Abzweig abtrennen.</p>'],
    ['Wasser: Lecks eingrenzen', '<p>Alle Hähne zu, Zähler beobachten. Dann einen Zweig nach dem anderen absperren. Steht der Zähler, liegt das Leck hinter dem Hahn, den man gerade zugedreht hat.</p>'],
    ['Druckprobe', '<p>Trinkwasser: 1,1-facher höchster Betriebsdruck, also meist 11 bar, zehn Minuten ohne Abfall. Pressverbindungen vorher mit 3 bar auf vergessene Pressungen prüfen. Fußbodenheizung mit 4 bis 6 bar, ablesen nach 30, 60 und 90 Minuten. Der Druck bleibt drauf, bis der Estrich liegt.</p><p>Geprüft wird, solange man noch alles sieht.</p>'],
    ['Abfluss', '<p>Anschlussleitungen ohne eigene Lüftung brauchen 1 bis 5 % Gefälle. Jeder Ablauf hat einen Geruchsverschluss mit Wasser. Der Fallstrang geht als Lüftung übers Dach, damit fallendes Wasser Luft nachziehen kann.</p><p>Stau zeigt sich immer beim tiefsten Ablauf oberhalb der Verstopfung.</p>'],
    ['Löten', '<p>Weichlot schmilzt um 230 °C. Trinkwasserleitungen aus Kupfer bis 28 mm werden nur weichgelötet oder verpresst, nie hartgelötet. Das Flussmittel zeigt die Hitze: erst milchig, dann goldgelb und flüssig, zu heiß wird es schwarz.</p>'],
    ['Einhanfen', '<p>Rechtsherum wickeln, von vorn auf das Gewinde gesehen, sechs bis zehn Lagen, dann Paste. Nach dem Festziehen nie zurückdrehen.</p>'],
    ['Estrich aufheizen', '<p>Zementestrich nach 21 Tagen, Calciumsulfatestrich nach 7 Tagen. Drei Tage mit 20 bis 25 °C Vorlauf, dann mindestens vier Tage mit der höchsten geplanten Temperatur. Alles ins Protokoll.</p>'],
    ['Gas', '<p>Gasgeruch: Fenster und Türen auf, keine Flamme, keinen Lichtschalter, kein Telefon im Haus. Gashahn zu, Nachbarn durch Klopfen warnen statt läuten, hinausgehen. Von draußen den Gasnotruf 128 anrufen.</p><p>An Gasleitung und Gasgerät arbeitet nur, wer dazu befugt ist. Das Gerät wird nach Vorgabe des Herstellers gewartet, meist mindestens alle zwei Jahre. Die ganze Anlage wird wiederkehrend überprüft, der Abstand hängt vom Bundesland ab: in Tirol höchstens 12 Jahre, in Wien 15.</p>'],
  ];
  window.Daten = { MANGEL, WERKZEUG, STUFEN, BAU, NAMEN, ORTE, BUCH, leck, nr };
})();
