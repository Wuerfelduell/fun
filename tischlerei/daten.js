/* Daten: Mängel, Werkzeugwand, Maschinen, Möbel mit ihren Arbeiten, Handbuch. Quellen stehen in der README. */
(() => {
  const { rnd, ri, wahl, zahl } = Hand;
  const { ARTEN } = Holz;

  /** t Titel, w warum das zählt, k Nacharbeit in €, bei: womit man es selbst findet: mass, blick, last oder nie */
  const MANGEL = {
    holz_feucht: { t: 'Holz zu feucht verarbeitet', w: 'In der geheizten Wohnung stellt sich Holz auf etwa 8 % ein, draußen auf 12 bis 15 %. Was feuchter verbaut wird, schwindet nachher, reißt oder zieht die Fugen auf. Dem Brett sieht man das nicht an, nur dem Messgerät.', k: 90, bei: 'nie' },
    holz_riss: { t: 'Endriss im Bauteil', w: 'Bretter trocknen an den Enden zuerst und reißen dort ein. Den Riss schneidet man großzügig weg, er läuft sonst weiter.', k: 60, bei: 'blick' },
    holz_ast: { t: 'Loser Ast im Holz', w: 'Ein Ast mit schwarzem Rand ist nicht mit dem Holz verwachsen und fällt irgendwann heraus. Kleine, fest verwachsene Äste stören dagegen nicht.', k: 45, bei: 'blick' },
    holz_krumm: { t: 'Verzogenes Brett verbaut', w: 'Hohl gewordene Bretter hobelt man gerade und verliert dabei viel Dicke. Vor dem Kauf über die Kante peilen zeigt es sofort.', k: 55, bei: 'mass' },
    holz_splint: { t: 'Splintholz sichtbar', w: 'Der helle Rand unter der Rinde ist weicher und bei vielen Holzarten für Insekten interessant. Er wird weggeschnitten.', k: 40, bei: 'blick' },
    jahrringe: { t: 'Jahrringe nicht abwechselnd gelegt', w: 'Ein Brett wird beim Trocknen auf der Seite hohl, die vom Kern weg zeigt. Liegen rechte und linke Seiten abwechselnd, gleicht sich das zu einer leichten Welle aus. Gleich gelegt wird die ganze Platte eine Schüssel.', k: 80, bei: 'nie' },
    faserwirr: { t: 'Fasern laufen gegeneinander', w: 'Die verleimte Platte muss man noch hobeln. Laufen die Bretter in verschiedene Richtungen, reißt immer eines davon aus.', k: 40, bei: 'blick' },
    saegekurz: { t: 'Ins gute Holz gesägt', w: 'Das Sägeblatt ist selbst 1 bis 3 mm breit. Man sägt neben dem Riss im Abfall, sodass der Strich gerade noch stehen bleibt.', k: 45, bei: 'mass' },
    saegeschief: { t: 'Schnitt verlaufen', w: 'Die Säge folgt der Hand. Verkantet man sie, läuft der Schnitt weg. Lange lockere Züge, und ein scharfes Blatt macht den Rest.', k: 35, bei: 'mass' },
    saegeflach: { t: 'Nicht durchgesägt', w: 'Die Zähne müssen oben ein Stück aus dem Brett herausschauen, sonst bleibt eine Haut stehen.', k: 30, bei: 'blick' },
    ausrisskante: { t: 'Ausgerissene Kante', w: 'Zu schneller Vorschub oder ein viel zu hohes Blatt reißt die Fasern an der Kante heraus, statt sie zu schneiden.', k: 35, bei: 'blick' },
    brand: { t: 'Brandspuren am Schnitt', w: 'Wer stehen bleibt, reibt statt zu schneiden. Das Holz verkohlt, die Schneide wird weich, und Leim hält auf der Kruste schlecht.', k: 25, bei: 'blick' },
    rueckschlag: { t: 'Rückschlag an der Kreissäge', w: 'Der Spaltkeil hält den Schnitt offen. Fehlt er, klemmt das Brett am hinteren Blattrand und fliegt nach vorne, schneller als man schauen kann.', k: 150, bei: 'nie' },
    finger: { t: 'Hand zu nah am Sägeblatt', w: 'Kommt die Hand näher als 12 cm ans Blatt, übernimmt der Schiebestock. Diesmal war es nur ein Schnitt und ein Nachmittag in der Ambulanz.', k: 200, bei: 'nie' },
    uneben: { t: 'Fläche nicht eben', w: 'Mit feinem Span weiterhobeln, bis das Haarlineal kein Licht mehr durchlässt. 0,3 mm spürt man schon mit der Hand.', k: 40, bei: 'mass' },
    fugeoffen: { t: 'Leimfuge klafft', w: 'Leim füllt keine Lücken. Die Kanten müssen so gerade sein, dass sie ohne Druck dicht aneinanderliegen.', k: 90, bei: 'blick' },
    ausriss: { t: 'Gegen die Faser gehobelt', w: 'Steigen die Fasern in Schubrichtung an, streicht das Eisen darüber. In der Gegenrichtung fährt es darunter und hebelt sie heraus. Bei wildem Wuchs hilft ein feiner Span und ein scharfes Eisen.', k: 45, bei: 'blick' },
    duenn: { t: 'Unter das Maß gehobelt', w: 'Dazuhobeln geht nicht. Kurz vor dem Riss auf den feinen Span wechseln.', k: 60, bei: 'mass' },
    lochflach: { t: 'Zapfen steht im Grund auf', w: 'Das Loch ist ein bis zwei Millimeter tiefer als der Zapfen lang ist. Dort sammelt sich Leim, und die Brüstung schließt dicht.', k: 60, bei: 'last' },
    lochdurch: { t: 'Durchgestemmt', w: 'Unter dem Loch müssen noch einige Millimeter Holz stehen bleiben.', k: 80, bei: 'blick' },
    kanteged: { t: 'Lochkante eingedrückt', w: 'An den Enden hebelt man nicht. Das Eisen drückt sonst die sichtbare Kante ein. Erst innen ausräumen, die Enden zuletzt senkrecht abstechen.', k: 25, bei: 'blick' },
    lochweit: { t: 'Loch über den Riss hinaus', w: 'Ein zu langes Loch sieht man neben dem Zapfen, und er hat seitlich keinen Halt.', k: 50, bei: 'blick' },
    lochausriss: { t: 'Rückseite ausgesplittert', w: 'Durchgehende Löcher stemmt man von beiden Seiten bis zur Mitte. Sonst platzt beim letzten Schlag die Rückseite weg.', k: 60, bei: 'blick' },
    zapfendick: { t: 'Zapfen zu dick', w: 'Der Zapfen bekommt ein Drittel der Holzdicke. Ist er dicker, bleiben neben dem Loch nur dünne Wangen stehen, und die platzen.', k: 90, bei: 'last' },
    zapfenduenn: { t: 'Zapfen zu dünn', w: 'Ein Drittel der Holzdicke ist die Regel. Dünner bricht der Zapfen selbst ab.', k: 90, bei: 'last' },
    schwalbsteil: { t: 'Schwalben zu schräg', w: 'Bei starker Schräge läuft die Faser an den Spitzen kurz aus, die Ecken brechen beim Zusammenstecken weg. Weichholz 1:6, Hartholz 1:8.', k: 60, bei: 'blick' },
    schwalbflach: { t: 'Schwalben zu gerade', w: 'Die Schräge hält die Verbindung auf Zug. Fast gerade Schwalben rutschen heraus. Weichholz 1:6, Hartholz 1:8.', k: 60, bei: 'last' },
    falschweg: { t: 'Falsches Stück weggesägt', w: 'Am Schwalbenbrett bleiben die breiten Schwalben stehen, dazwischen und an beiden Rändern fällt Holz weg. Deshalb kreuzt man den Abfall an, bevor man sägt.', k: 70, bei: 'mass' },
    bohrschief: { t: 'Schief gebohrt', w: 'Zwei schiefe Dübel zeigen in zwei Richtungen, dann geht die Verbindung nicht zusammen oder steht unter Spannung.', k: 50, bei: 'mass' },
    durchbohrt: { t: 'Durch die Sichtseite gebohrt', w: 'Klebeband am Bohrer oder ein Tiefenanschlag kostet nichts. Ein Loch in der Front kostet eine neue Front.', k: 120, bei: 'blick' },
    bohrflach: { t: 'Bohrloch zu flach', w: 'Der Dübel steht auf dem Grund auf und hält die Teile auseinander. Etwa 2 mm Luft muss bleiben, auch für den Leim.', k: 45, bei: 'last' },
    topfab: { t: 'Topf sitzt falsch', w: 'Zwischen Topfloch und Türkante bleiben 3 bis 6 mm. Weniger bricht aus, mehr, und die Tür schlägt beim Öffnen an.', k: 70, bei: 'mass' },
    fraesbruch: { t: 'Fräser abgebrochen', w: 'Tiefe Nuten fräst man in mehreren Durchgängen, höchstens etwa so tief wie der Fräser dick ist, bei kleinen Schäften 3 bis 6 mm.', k: 35, bei: 'nie' },
    gleichlauf: { t: 'Im Gleichlauf gefräst', w: 'Schiebt man mit der Drehrichtung, zieht sich die Fräse selbst ins Holz und läuft davon. Steht man vor dem Werkstück, geht es an der vorderen Kante von links nach rechts.', k: 45, bei: 'blick' },
    nutflach: { t: 'Nut nicht tief genug', w: 'Die Füllung steht dann im Grund auf und drückt den Rahmen auseinander.', k: 50, bei: 'mass' },
    leimsorte: { t: 'Falscher Leim', w: 'D2 löst sich, wenn es nass wird. In Küche und Bad nimmt man D3, für Fenster und draußen D4. Kontaktkleber ist für Beläge, tragende Verbindungen kriechen damit langsam auseinander.', k: 140, bei: 'nie' },
    leimmager: { t: 'Zu wenig Leim', w: 'Etwa 150 g je Quadratmeter, ein geschlossener dünner Film. Trockene Stellen in der Fuge halten gar nichts.', k: 80, bei: 'last' },
    leimvoll: { t: 'In Leim ertränkt', w: 'Was herausquillt, zieht in die Poren und gibt nach dem Ölen helle Flecken. Ein paar kleine Perlen an der Fuge sind richtig.', k: 35, bei: 'blick' },
    leimfalsch: { t: 'Etwas festgeleimt, das arbeiten muss', w: 'Massivholz wird im Sommer breiter und im Winter schmaler. Eine festgeleimte Füllung reißt in der Mitte oder sprengt den Rahmen. Sie liegt lose in der Nut.', k: 160, bei: 'nie' },
    offenzeit: { t: 'Leim war schon angetrocknet', w: 'Die offene Zeit von Holzleim liegt um zehn Minuten. Hat er eine Haut, klebt nur noch die Haut.', k: 90, bei: 'last' },
    schief: { t: 'Nicht im Winkel', w: 'Ein Rechteck ist genau dann rechtwinklig, wenn beide Diagonalen gleich lang sind. Eine Zwinge schräg fester ziehen schiebt den Rahmen zurecht, solange der Leim nass ist.', k: 85, bei: 'mass' },
    hohl: { t: 'Platte hohl verleimt', w: 'Zwingen auf nur einer Seite biegen die Fläche durch. Man setzt sie abwechselnd oben und unten und legt quer das Lineal auf.', k: 70, bei: 'mass' },
    fuge: { t: 'Fuge nicht geschlossen', w: 'Hartholz braucht mindestens 0,2 N/mm² Druck. Handfest angezogen ist eine Zwinge erst, wenn die Fuge überall dicht ist.', k: 75, bei: 'blick' },
    verhungert: { t: 'Fuge ausgepresst', w: 'Mit voller Kraft quetscht man den Leim heraus, und in der Fuge bleibt zu wenig.', k: 60, bei: 'last' },
    druck: { t: 'Druckstellen von den Zwingen', w: 'Ein Reststück als Zulage verteilt den Druck und bekommt die Delle ab.', k: 30, bei: 'blick' },
    rau: { t: 'Schleifriefen sichtbar', w: 'Grobes Papier holt die Höhen weg, jedes feinere nur die Riefen vom vorigen. Wer eine Körnung überspringt, poliert die Riefen blank. Im Streiflicht sieht man sie vor dem Ölen, danach sieht sie jeder.', k: 55, bei: 'blick' },
    querschliff: { t: 'Quer zur Faser geschliffen', w: 'Quer zerreißt das Korn die Fasern, das gibt Kratzer. Längs verschwinden dieselben Kratzer in der Maserung.', k: 45, bei: 'blick' },
    durchschliff: { t: 'Furnier durchgeschliffen', w: 'Furnier ist nur 0,6 mm dick. Mit 80er Papier ist man in einer halben Minute durch. Man fängt mit 150 oder feiner an und schleift wenig.', k: 260, bei: 'blick' },
    mittel: { t: 'Oberfläche passt nicht zur Nutzung', w: 'Schneidbretter brauchen ein lebensmittelechtes Öl, Lack platzt unter dem Messer ab. Draußen muss die Schicht Feuchte und Sonne aushalten.', k: 70, bei: 'nie' },
    flecken: { t: 'Stellen ohne Schutz', w: 'Ausgelassene Stellen saugen Wasser und bleiben hell.', k: 35, bei: 'blick' },
    klebrig: { t: 'Öl klebt', w: 'Was nach einer Viertelstunde noch glänzend obenauf steht, zieht nicht mehr ein. Es wird mit einem trockenen Lappen abgenommen, sonst härtet es zu einer klebrigen Haut.', k: 50, bei: 'blick' },
    laeufer: { t: 'Läufer im Lack', w: 'Zu viel Lack auf einmal läuft. Zwei dünne Schichten mit Zwischenschliff sind besser als eine dicke.', k: 55, bei: 'blick' },
    lappen: { t: 'Öllappen haben sich entzündet', w: 'Trocknende Öle geben Wärme ab. Im Knäuel kann sie nicht weg, der Lappen fängt nach Stunden von selbst Feuer. Ausgebreitet trocknen oder nass in eine dichte Blechdose.', k: 320, bei: 'nie' },
    fugenbild: { t: 'Türfugen ungleich', w: 'Die Seitenschraube oben und unten verschieden gedreht stellt die Tür gerade. Erst Winkel, dann Höhe, dann Tiefe.', k: 40, bei: 'blick' },
    tuertiefe: { t: 'Tür steht vor', w: 'Die Tiefenschraube holt die Tür an den Korpus. Steht eine Ecke vor, stimmt nur ein Band nicht.', k: 30, bei: 'blick' },
    zargelot: { t: 'Zarge nicht im Lot', w: 'Hängt die Bandseite schief, fällt die Tür von selbst auf oder zu.', k: 120, bei: 'mass' },
    zargeweit: { t: 'Zarge zu eng oder zu weit', w: 'Die lichte Breite muss oben und unten stimmen, sonst streift das Türblatt oder fällt am Schloss durch.', k: 130, bei: 'mass' },
    bauch: { t: 'Zarge vom Schaum eingedrückt', w: 'Montageschaum geht auf das Doppelte und mehr auf und drückt die Zarge nach innen. Türspreizen halten dagegen, und die Fuge wird nur zum Teil gefüllt.', k: 150, bei: 'mass' },
    schaumleer: { t: 'Zarge sitzt hohl', w: 'Wo hinter Band und Schloss nichts ist, wackelt die Zarge bei jedem Zuschlagen.', k: 60, bei: 'last' },
    unwaage: { t: 'Schränke nicht in einer Flucht', w: 'Eine Waage auf jedem Schrank reicht nicht, die Schränke können jeder für sich gerade und trotzdem verschieden hoch sein. Man richtet alle auf eine Linie.', k: 110, bei: 'mass' },
    furnierbild: { t: 'Furnierbild zerrissen', w: 'Blätter vom selben Stamm sind fast gleich. In der Reihenfolge vom Stapel und jedes zweite gestürzt, spiegelt sich das Muster an jeder Fuge.', k: 90, bei: 'blick' },
    blase: { t: 'Kürschner im Furnier', w: 'So heißen Stellen, an denen das Furnier nicht klebt. Man hört sie beim Abklopfen. Der Tischler schneidet sie auf, gibt Leim hinein und presst nach.', k: 70, bei: 'last' },
    gegenzug: { t: 'Platte zieht sich krumm', w: 'Leim und Furnier schwinden beim Trocknen und ziehen die Platte zu sich. Deshalb kommt auf die Rückseite immer das Gleiche.', k: 220, bei: 'nie' },
    haengt: { t: 'Fensterflügel hängt', w: 'Die Scheibe trägt den Flügel wie eine Strebe. Beim Dreh-Kipp-Fenster sitzt ein Tragklotz unten auf der Bandseite und einer schräg gegenüber oben auf der Griffseite.', k: 170, bei: 'last' },
    glasecke: { t: 'Klotz zu nah an der Glasecke', w: 'Zur Ecke bleiben etwa 100 mm. Dort ist die Scheibe am empfindlichsten und bricht unter Druck.', k: 190, bei: 'nie' },
    glaslose: { t: 'Scheibe kann wandern', w: 'Distanzklötze halten den Abstand zum Rahmen. Ohne sie rutscht das Glas bei jedem Kippen.', k: 80, bei: 'last' },
    klemmt: { t: 'Schublade klemmt', w: 'Graphit, Kreide oder einfach der Glanz zeigen, wo es reibt. Nur dort wird gehobelt.', k: 60, bei: 'last' },
    spiel: { t: 'Schublade wackelt', w: 'Eine gute Schublade hat ein paar Zehntelmillimeter Luft. Mehr, und sie verkantet beim Ziehen.', k: 55, bei: 'last' },
    trocken: { t: 'Laufflächen nicht gewachst', w: 'Kerzenwachs auf die Laufleisten, und Holz gleitet jahrelang auf Holz.', k: 15, bei: 'last' },
    masskurz: { t: 'Bauteil zu kurz', w: 'Erst rechnen, dann anreißen, dann noch einmal nachmessen. Länger wird es nicht mehr.', k: 80, bei: 'mass' },
    masslang: { t: 'Bauteil zu lang', w: 'Es passt nicht zwischen die anderen Teile und muss nachgeschnitten werden.', k: 35, bei: 'mass' },
    fuellungeng: { t: 'Füllung ohne Luft', w: 'Eine Füllung von 40 cm Breite wächst vom trockenen Winter zum feuchten Sommer um einige Millimeter. Ohne Luft in der Nut sprengt sie den Rahmen.', k: 150, bei: 'mass' },
    fuellungklein: { t: 'Füllung zu schmal', w: 'Schwindet sie im Winter, rutscht sie aus der Nut, und man sieht durch.', k: 110, bei: 'mass' },
    plattefest: { t: 'Tischplatte starr befestigt', w: 'Eine 90 cm breite Eichenplatte arbeitet übers Jahr um rund 9 mm. Nutklötze oder Schrauben in Langlöchern lassen sie wandern. Starr verschraubt oder verleimt reißt sie.', k: 480, bei: 'nie' },
    wandhalt: { t: 'Regal hält nicht an der Wand', w: 'In Gipskarton greift ein gewöhnlicher Dübel nicht, dort braucht es Hohlraumdübel oder eine Schraube in den Ständer. In Ziegel und Beton ist der Spreizdübel richtig.', k: 170, bei: 'last' },
    luftunten: { t: 'Tür streift am Boden', w: 'Unter dem Türblatt bleiben etwa 5 bis 8 mm über dem fertigen Boden.', k: 60, bei: 'last' },
    luftviel: { t: 'Spalt unter der Tür zu groß', w: 'Durch 15 mm Spalt kommt Licht, Lärm und Küchengeruch. Abgeschnitten ist abgeschnitten.', k: 90, bei: 'blick' },
    ausschnitteck: { t: 'Arbeitsplatte reißt am Ausschnitt', w: 'In einer scharfen Innenecke sammelt sich die ganze Spannung. In den Ecken wird zuerst gebohrt, dann von Loch zu Loch gesägt.', k: 160, bei: 'blick' },
    kanteroh: { t: 'Schnittkante quillt auf', w: 'Die Spanplatte unter der Beschichtung saugt Wasser wie ein Schwamm. Jede Schnittkante wird versiegelt, bevor das Becken hineinkommt.', k: 280, bei: 'nie' },
    kantescharf: { t: 'Lasur reißt an scharfen Kanten', w: 'An einer scharfen Kante zieht sich die nasse Schicht zurück und bleibt hauchdünn. Außen rundet man alle Kanten mit mindestens 2 mm.', k: 120, bei: 'blick' },
    schrittmass: { t: 'Schrittmaß passt nicht', w: 'Zwei Steigungen plus ein Auftritt sollen 59 bis 65 cm ergeben, das ist ein bequemer Schritt. Daneben stolpert man.', k: 900, bei: 'mass' },
    steigung: { t: 'Stufen zu hoch oder zu niedrig', w: 'Im Wohnhaus sind 14 bis 20 cm erlaubt.', k: 1200, bei: 'mass' },
    auftritt: { t: 'Auftritt zu schmal', w: 'Unter 23 cm findet der Fuß beim Hinuntergehen keinen Halt.', k: 900, bei: 'mass' },
    treppelang: { t: 'Treppe passt nicht in den Raum', w: 'Die Lauflänge ist die Zahl der Auftritte mal ihrer Tiefe. Auftritte gibt es einen weniger als Steigungen.', k: 1500, bei: 'mass' },
    glatt: { t: 'Stufen zu glatt', w: 'Auf der Treppe nimmt man einen Lack mit Rutschhemmung, in Socken wird es sonst gefährlich.', k: 180, bei: 'nie' },
  };

  /** Die Wand: was dort hängt. */
  const WAND = {
    holz: 'Holzlager', riss: 'Anreißen', saege: 'Säge', hobel: 'Hobel', eisen: 'Stemmeisen', bohrer: 'Bohrer', fraese: 'Oberfräse', leim: 'Leim', zwinge: 'Zwingen', papier: 'Schleifen', pinsel: 'Oberfläche', schrauber: 'Montage', pruef: 'Prüfen', stein: 'Schärfen',
  };
  const KLINGE = { hobel: ['Hobeleisen', 25], eisen: ['Stemmeisen', 25], saege: ['Handsäge', 0] };
  const MASCHINE = {
    fraese: { n: 'Oberfräse', p: 420, z: 'Für Nuten und Profile. Ohne sie geht das nicht, leihen reicht aber.' },
    kreis: { n: 'Tischkreissäge', p: 1250, z: 'Sägt gerade und schnell. Ersetzt die Handsäge beim Zuschnitt.' },
    exzenter: { n: 'Exzenterschleifer', p: 290, z: 'Schleift große Flächen doppelt so schnell und ohne Laufrichtung.' },
    abricht: { n: 'Hobelmaschine', p: 2400, z: 'Fügt und hobelt in einem Viertel der Zeit. Die Faserrichtung musst du trotzdem kennen.' },
    spritze: { n: 'Spritzpistole', p: 680, z: 'Für Lack und Lasur in gleichmäßigen Bahnen.' },
  };

  // ---------- Bausteine für die Arbeiten ----------
  const H = (S) => S.holz;
  const holz = (n, grund, o = {}) => ({ n: 'Holz aussuchen', w: 'holz', h: 1, spiel: 'auswahl', offen: 'Es liegt noch kein Holz da.', p: (S) => ({ art: H(S), n, soll: o.soll || 8, grund, schlecht: o.schlecht || 3 }), ...o });
  const kurzlang = (ab) => (ab < 0 ? 'masskurz' : 'masslang');
  const saegen = (n, was, nach, o = {}) => ({ n, w: 'saege', h: 1.5, spiel: 'saege', klinge: 'saege', nach, offen: 'Die Teile sind noch nicht zugeschnitten.', p: (S) => ({ art: H(S), was, schnitte: [{ oben: -40, unten: -40 + rnd(-7, 7), weg: -1 }, { oben: 46, unten: 46 + rnd(-7, 7), weg: 1 }].slice(0, o.zahl || 2) }), masch: { id: 'kreis', h: 0.5, spiel: 'kreis', p: (S) => ({ art: H(S), n: 2 }) }, ...o });
  const hobeln = (n, was, nach, o = {}) => ({ n, w: 'hobel', h: 2, spiel: 'hobel', klinge: 'hobel', nach, p: (S) => ({ art: H(S), was, fehl: o.fehl, wellen: o.wellen, hohl: Math.random() < 0.5 }), masch: { id: 'abricht', h: 0.5, wahl: true }, ...o });
  const leimen = (n, gut, frage, felder, nach, o = {}) => ({ n, w: 'leim', h: 0.5, eur: 6, spiel: 'leim', nach, offen: 'Es ist noch nichts eingestrichen.', p: (S) => ({ art: H(S), gut, frage, felder }), ...o });
  const zwingen = (n, p, nach, o = {}) => ({ n, w: 'zwinge', h: 0.5, spiel: 'zwingen', nach, trocken: 2, offen: 'Es ist noch nicht verleimt und gepresst.', p: (S) => ({ art: H(S), ...p }), ...o });
  const schleifen = (ziel, nach, o = {}) => ({ n: 'Schleifen', w: 'papier', h: 2, spiel: 'schleif', nach, offen: 'Es ist noch nicht geschliffen.', p: (S) => ({ art: H(S), ziel, furnier: o.furnier }), masch: { id: 'exzenter', h: 1, spiel: 'schleif', p: (S) => ({ art: H(S), ziel, furnier: o.furnier, maschine: true }) }, ...o });
  const oberfl = (gut, ess, nach, o = {}) => ({ n: 'Oberfläche behandeln', w: 'pinsel', h: 1, eur: 18, spiel: 'oberfl', nach, trocken: 8, offen: 'Die Oberfläche ist noch roh.', p: (S) => ({ art: H(S), gut, ess, spritze: Bude.G.wz.spritze }), ...o });
  const wahlA = (n, w, kopf, optionen, urteil, nach, o = {}) => ({ n, w, h: 0.5, kopf, wahl: optionen, urteil, nach, ...o });
  const einst = (nach) => ({ n: 'Türen einhängen und einstellen', w: 'schrauber', h: 1, spiel: 'einstellen', nach, offen: 'Die Tür hängt noch nicht.', p: (S) => ({ art: H(S) }) });
  const topf = (nach) => ({ n: 'Töpfe für die Scharniere bohren', w: 'bohrer', h: 0.5, eur: 14, spiel: 'bohren', nach, offen: 'Für die Scharniere ist nichts gebohrt.', p: (S) => ({ art: H(S), n: 2, tiefe: 13, dicke: 19, topf: true, was: 'Topfband 35 mm, der Topf ist 13 mm hoch.' }) });
  const FLACH = [{ n: 'Schmalkante', x: 40, y: 20, w: 56, h: 260, leim: true }, { n: 'Fläche', x: 130, y: 20, w: 150, h: 260, leim: false }];
  const ZAPFEN = [{ n: 'Zapfen', x: 20, y: 30, w: 120, h: 98, leim: true }, { n: 'Lochwände', x: 180, y: 30, w: 120, h: 98, leim: true }, { n: 'Sichtfläche', x: 20, y: 185, w: 280, h: 84, leim: false }];
  const zinkenlinien = () => { const l = []; for (let i = 0; i < 3; i++) { const x = -92 + i * 92; l.push({ oben: x - 7, unten: x + 7, weg: -1 }); l.push({ oben: x + 49, unten: x + 35, weg: 1 }); } return l; };

  /** Ein Auftrag: arb sind die Arbeiten. frei: steht nicht im Auftrag. nach: muss davor passiert sein. trocken: Stunden, bis es weitergehen kann. */
  const TYP = {
    brett: {
      n: 'Schneidbrett', stufe: 0, preis: 190, frist: 3, holz: ['ahorn', 'buche', 'nuss'], z: 'Ein schweres Brett aus vier verleimten Leisten. Es wird täglich gespült.',
      arb: {
        holz: holz(4, 'Für ein Schneidbrett in einer geheizten Küche.', { eur: 28 }),
        fuegen: hobeln('Leimkanten fügen', 'Die Schmalkanten müssen ohne Druck dicht aneinanderliegen.', ['holz'], { fehl: 'fugeoffen', offen: 'Die Kanten sind noch sägerau.' }),
        legen: { n: 'Leisten zueinander legen', w: 'riss', h: 0.5, spiel: 'legen', nach: ['holz'], offen: 'Die Leisten liegen noch durcheinander.', p: (S) => ({ art: H(S), n: 4 }) },
        leim: leimen('Leisten einstreichen', ['d3', 'd4'], 'Das Brett steht oft im Wasser.', FLACH, ['fuegen', 'legen']),
        press: zwingen('Fläche pressen', { flach: true }, ['leim']),
        eben: hobeln('Fläche abrichten', 'Die verleimte Fläche wird eben gehobelt.', ['press'], { wellen: 2, offen: 'Die Fläche ist noch wellig vom Verleimen.' }),
        form: saegen('Auf Länge sägen', 'Beide Enden kommen auf Maß.', ['press']),
        schleif: schleifen(180, ['eben', 'form']),
        oel: oberfl(['speise'], 'Auf dem Brett wird Brot geschnitten.', ['schleif']),
      },
    },
    hocker: {
      n: 'Hocker', stufe: 0, preis: 360, frist: 5, holz: ['buche', 'eiche'], z: 'Vier Beine, vier Zargen, gestemmte Zapfen. Der Sitz soll 45 cm hoch sein.',
      arb: {
        holz: holz(3, 'Für Beine und Zargen, der Hocker steht im Wohnzimmer.', { eur: 34 }),
        mass: { n: 'Beine anreißen', w: 'riss', h: 0.5, spiel: 'mass', nach: ['holz'], offen: 'Die Beine sind noch nicht angerissen.', p: (S) => ({ art: H(S), kopf: 'Sitzhöhe 450 mm, der Sitz selbst ist 28 mm dick.', l: [{ n: 'Wie lang wird das Bein?', soll: 422, tol: 1, m: kurzlang }] }) },
        schnitt: saegen('Teile zuschneiden', 'Beine und Zargen ablängen.', ['mass']),
        dicke: wahlA('Zapfen festlegen', 'riss', 'Die Zargen sind 24 mm dick.', [['4', '4 mm dick', 'viel Holz bleibt an den Wangen'], ['8', '8 mm dick', 'ein Drittel der Zarge'], ['14', '14 mm dick', 'mehr als die Hälfte']], (o) => (o === '4' ? [{ id: 'zapfenduenn', wert: '4 mm bei 24 mm Holz' }] : o === '14' ? [{ id: 'zapfendick', wert: '14 mm bei 24 mm Holz' }] : []), ['holz'], { offen: 'Die Zapfen sind noch nicht angerissen.' }),
        loch: { n: 'Zapfenlöcher stemmen', w: 'eisen', h: 3, spiel: 'stemmen', klinge: 'eisen', nach: ['schnitt', 'dicke'], offen: 'In den Beinen sind noch keine Löcher.', p: (S) => ({ art: H(S), zapfen: 30, dicke: 45, was: 'Das Bein ist 45 mm dick.' }) },
        zapfen: saegen('Zapfen sägen', 'Die Wangen am Zapfen absägen.', ['schnitt', 'dicke'], { offen: 'An den Zargen sind noch keine Zapfen.', masch: null, p: (S) => ({ art: H(S), was: 'Die Wangen am Zapfen absägen.', kurz: true, schnitte: [{ oben: -34, unten: -34, weg: -1 }, { oben: 34, unten: 34, weg: 1 }] }) }),
        leim: leimen('Zapfen einstreichen', ['d2', 'd3', 'd4'], 'Der Hocker steht im Wohnzimmer.', ZAPFEN, ['loch', 'zapfen']),
        press: zwingen('Gestell pressen', { b: 340, h: 420 }, ['leim']),
        schleif: schleifen(180, ['press']),
        oel: oberfl(['hartoel', 'lack'], 'Auf dem Hocker sitzt jeden Tag jemand.', ['schleif']),
      },
    },
    regal: {
      n: 'Wandregal', stufe: 0, preis: 330, frist: 4, holz: ['kiefer', 'fichte', 'buche'], z: 'Ein gedübeltes Regal für Kochbücher. Außen 900 mm breit, die Seiten sind 20 mm dick.',
      arb: {
        holz: holz(3, 'Leimholz für Böden und Seiten, Küche mit Heizung.', { eur: 42 }),
        mass: { n: 'Böden anreißen', w: 'riss', h: 0.5, spiel: 'mass', nach: ['holz'], offen: 'Die Böden sind noch nicht angerissen.', p: (S) => ({ art: H(S), kopf: 'Außen 900 mm breit. Die Böden stehen zwischen den Seiten, jede ist 20 mm dick.', l: [{ n: 'Wie lang wird ein Boden?', soll: 860, tol: 1, m: kurzlang }] }) },
        schnitt: saegen('Böden und Seiten zuschneiden', 'Böden auf Länge.', ['mass']),
        duebel: { n: 'Dübellöcher in die Seiten bohren', w: 'bohrer', h: 1, eur: 4, spiel: 'bohren', nach: ['schnitt'], offen: 'Es sind noch keine Dübellöcher gebohrt.', p: (S) => ({ art: H(S), n: 4, tiefe: 14, dicke: 20, was: 'Dübel 8 × 40 mm. In der Seite sollen sie 12 mm stecken, dazu 2 mm Luft.' }) },
        leim: leimen('Dübel und Böden einstreichen', ['d2', 'd3', 'd4'], 'Regal für die Küchenwand, trocken.', [{ n: 'Bodenkante mit Dübeln', x: 20, y: 40, w: 280, h: 56, leim: true, stirn: true }, { n: 'Bodenfläche', x: 20, y: 150, w: 280, h: 120, leim: false }], ['duebel']),
        press: zwingen('Regal pressen', { b: 900, h: 640 }, ['leim']),
        schleif: schleifen(180, ['press']),
        oel: oberfl(['hartoel', 'lack', 'speise'], 'Kochbücher und Gewürze stehen darauf.', ['schleif']),
        wand: wahlA('An die Wand hängen', 'schrauber', (S) => `Die Wand klingt ${S.wand === 'gips' ? 'beim Klopfen hohl, das Bohrmehl ist weiß und fein' : 'dumpf, das Bohrmehl ist rot und körnig'}. Das volle Regal wiegt 35 kg.`, [['spreiz', 'Spreizdübel 8 mm', 'drückt sich im Loch fest'], ['hohl', 'Hohlraumdübel aus Metall', 'klappt hinter der Wand auf'], ['nagel', 'Vier lange Nägel', 'schnell gemacht']], (o, S) => (o === (S.wand === 'gips' ? 'hohl' : 'spreiz') ? [] : [{ id: 'wandhalt', wert: S.wand === 'gips' ? 'Wand aus Gipskarton' : 'Wand aus Ziegel' }]), ['oel'], { h: 1, eur: 8 }),
      },
    },
    schranktuer: {
      n: 'Rahmentür für einen Bauernschrank', stufe: 1, preis: 640, frist: 5, holz: ['fichte', 'kiefer', 'eiche'], z: 'Ein Rahmen mit einer Füllung aus Massivholz. Die alte ist in der Mitte gerissen.',
      arb: {
        holz: holz(4, 'Für Rahmen und Füllung, der Schrank steht im geheizten Zimmer.', { eur: 58 }),
        mass: { n: 'Rahmen und Füllung anreißen', w: 'riss', h: 0.5, spiel: 'mass', nach: ['holz'], offen: 'Rahmen und Füllung sind noch nicht angerissen.', p: (S) => ({ art: H(S), kopf: 'Tür außen 500 mm breit, Rahmenhölzer 70 mm, die Nut ist 10 mm tief.', l: [{ n: 'Wie breit ist der Rahmen im Licht?', soll: 360, tol: 1, m: kurzlang }, { n: 'Wie breit wird die Füllung?', soll: 375, tol: 2.6, m: (ab) => (ab > 0 ? 'fuellungeng' : 'fuellungklein') }] }) },
        schnitt: saegen('Rahmen und Füllung zuschneiden', 'Rahmenhölzer ablängen.', ['mass']),
        nut: { n: 'Nut in den Rahmen fräsen', w: 'fraese', h: 1, spiel: 'fraese', braucht: 'fraese', nach: ['schnitt'], offen: 'Im Rahmen ist noch keine Nut.', p: (S) => ({ art: H(S), tiefe: 10, breit: 10, was: 'Nut für die Füllung, 8 mm breit.' }) },
        loch: { n: 'Schlitze stemmen', w: 'eisen', h: 3, spiel: 'stemmen', klinge: 'eisen', nach: ['schnitt'], offen: 'Die Schlitze fehlen noch.', p: (S) => ({ art: H(S), durch: true, zapfen: 60, dicke: 60, was: 'Die Schlitze gehen ganz durch das 60 mm breite Holz.' }) },
        zapfen: saegen('Zapfen sägen', 'Die Wangen am Zapfen absägen.', ['schnitt'], { offen: 'An den Querhölzern sind noch keine Zapfen.', masch: null, p: (S) => ({ art: H(S), was: 'Die Wangen am Zapfen absägen.', kurz: true, schnitte: [{ oben: -30, unten: -30, weg: -1 }, { oben: 30, unten: 30, weg: 1 }] }) }),
        leim: leimen('Rahmen einstreichen', ['d2', 'd3', 'd4'], 'Die Tür gehört in ein trockenes Zimmer.', [{ n: 'Zapfen', x: 20, y: 30, w: 120, h: 88, leim: true }, { n: 'Schlitz', x: 180, y: 30, w: 120, h: 88, leim: true }, { n: 'Kante der Füllung in der Nut', x: 20, y: 175, w: 280, h: 58, leim: false }], ['nut', 'loch', 'zapfen']),
        press: zwingen('Rahmen pressen', { b: 500, h: 1200 }, ['leim']),
        topf: topf(['press']),
        schleif: schleifen(180, ['press']),
        oel: oberfl(['hartoel', 'lack'], 'Bauernschrank im Schlafzimmer.', ['schleif', 'topf']),
        einst: einst(['oel']),
      },
    },
    kommode: {
      n: 'Schublade für eine alte Kommode', stufe: 1, preis: 720, frist: 5, holz: ['nuss', 'eiche', 'kiefer'], z: 'Gezinkt wie das Original. Die Schublade muss in das alte Fach passen.',
      arb: {
        holz: holz(4, 'Für Front und Seiten, die Kommode steht im Schlafzimmer.', { eur: 64 }),
        schnitt: saegen('Seiten zuschneiden', 'Seiten und Front ablängen.', ['holz']),
        riss: { n: 'Schwalben anreißen', w: 'riss', h: 1, spiel: 'zinken', nach: ['schnitt'], offen: 'Die Schwalben sind noch nicht angerissen.', p: (S) => ({ art: H(S), hart: ARTEN[H(S)].hart, holz: ARTEN[H(S)].n, n: 4 }) },
        zinken: saegen('Schwalben sägen', 'Sechs schräge Schnitte.', ['riss'], { h: 2, offen: 'Die Schwalben sind noch nicht ausgesägt.', masch: null, p: (S) => ({ art: H(S), was: 'Entlang der Schwalben, immer im Abfall.', kurz: true, schnitte: zinkenlinien() }) }),
        aus: { n: 'Zwischenräume ausstemmen', w: 'eisen', h: 2, spiel: 'stemmen', klinge: 'eisen', nach: ['zinken'], offen: 'Zwischen den Schwalben steckt noch der Abfall.', p: (S) => ({ art: H(S), durch: true, zapfen: 44, dicke: 44, was: 'Den Abfall zwischen den Schwalben heraus, stark vergrößert.' }) },
        nut: { n: 'Nut für den Boden fräsen', w: 'fraese', h: 1, spiel: 'fraese', braucht: 'fraese', nach: ['schnitt'], offen: 'Für den Boden ist noch keine Nut da.', p: (S) => ({ art: H(S), tiefe: 7, breit: 8, was: 'Nut für den 6-mm-Boden.' }) },
        leim: leimen('Zinken einstreichen', ['d2', 'd3', 'd4'], 'Eine Schublade voller Wäsche.', [{ n: 'Schwalben', x: 20, y: 30, w: 120, h: 98, leim: true }, { n: 'Zinken', x: 180, y: 30, w: 120, h: 98, leim: true }, { n: 'Boden aus Massivholz', x: 20, y: 185, w: 280, h: 84, leim: false }], ['aus', 'nut']),
        press: zwingen('Schublade pressen', { b: 760, h: 420 }, ['leim']),
        passen: { n: 'Schublade einpassen', w: 'hobel', h: 1.5, spiel: 'passen', klinge: 'hobel', nach: ['press'], offen: 'Die Schublade ist noch nicht eingepasst.', p: (S) => ({ art: H(S) }) },
        schleif: schleifen(180, ['press'], { n: 'Front schleifen' }),
        oel: oberfl(['hartoel', 'lack'], 'Front einer Kommode von 1890.', ['schleif', 'passen'], { n: 'Front behandeln' }),
      },
    },
    tisch: {
      n: 'Esstisch', stufe: 1, preis: 2300, frist: 9, holz: ['eiche', 'nuss', 'buche'], z: 'Massive Platte, 90 cm breit, zwei Meter lang. Er soll drei Generationen halten.',
      arb: {
        holz: holz(5, 'Bohlen für Platte und Gestell, Esszimmer mit Fußbodenheizung.', { eur: 420, schlecht: 4 }),
        legen: { n: 'Bohlen zueinander legen', w: 'riss', h: 0.5, spiel: 'legen', nach: ['holz'], offen: 'Die Bohlen liegen noch durcheinander.', p: (S) => ({ art: H(S), n: 5 }) },
        fuegen: hobeln('Leimkanten fügen', 'Zwei Meter lange Kanten, sie müssen dicht sein.', ['holz'], { h: 3, fehl: 'fugeoffen', offen: 'Die Kanten sind noch sägerau.' }),
        leimp: leimen('Plattenfugen einstreichen', ['d2', 'd3', 'd4'], 'Esstisch im Esszimmer.', FLACH, ['legen', 'fuegen'], { offen: 'Die Plattenfugen sind noch trocken.' }),
        pressp: zwingen('Platte pressen', { flach: true }, ['leimp'], { offen: 'Die Platte ist noch nicht verleimt.' }),
        eben: hobeln('Platte abrichten', 'Die ganze Platte wird eben gehobelt.', ['pressp'], { h: 4, wellen: 2, offen: 'Die Platte ist noch nicht eben.' }),
        mass: { n: 'Zargen anreißen', w: 'riss', h: 0.5, spiel: 'mass', nach: ['holz'], offen: 'Die Zargen sind noch nicht angerissen.', p: (S) => ({ art: H(S), kopf: 'Gestell außen 780 mm breit, die Beine sind 80 mm dick. An jedem Ende kommt ein Zapfen von 50 mm dazu.', l: [{ n: 'Wie lang wird die kurze Zarge mit Zapfen?', soll: 720, tol: 1, m: kurzlang }] }) },
        schnitt: saegen('Beine und Zargen zuschneiden', 'Zargen ablängen.', ['mass']),
        loch: { n: 'Zapfenlöcher in die Beine stemmen', w: 'eisen', h: 4, spiel: 'stemmen', klinge: 'eisen', nach: ['schnitt'], offen: 'In den Beinen sind noch keine Löcher.', p: (S) => ({ art: H(S), zapfen: 50, dicke: 80, was: 'Das Bein ist 80 mm dick.' }) },
        zapfen: saegen('Zapfen an die Zargen sägen', 'Die Wangen am Zapfen absägen.', ['schnitt'], { offen: 'An den Zargen sind noch keine Zapfen.', masch: null, p: (S) => ({ art: H(S), was: 'Die Wangen am Zapfen absägen.', kurz: true, schnitte: [{ oben: -36, unten: -36, weg: -1 }, { oben: 36, unten: 36, weg: 1 }] }) }),
        leim: leimen('Gestell einstreichen', ['d2', 'd3', 'd4'], 'Das Tischgestell.', ZAPFEN, ['loch', 'zapfen']),
        press: zwingen('Gestell pressen', { b: 780, h: 1700 }, ['leim'], { offen: 'Das Gestell ist noch nicht verleimt.' }),
        platte: wahlA('Platte auf dem Gestell befestigen', 'schrauber', 'Die Platte ist aus massivem Holz und 90 cm breit.', [['leim', 'Rundum aufleimen', 'hält ein Leben lang'], ['schraub', 'Durch die Zargen fest verschrauben', 'zwölf kräftige Schrauben'], ['klotz', 'Mit Nutklötzen halten', 'Klötze greifen lose in eine Nut der Zarge']], (o) => (o === 'klotz' ? [] : [{ id: 'plattefest', wert: o === 'leim' ? 'rundum verleimt' : 'fest verschraubt' }]), ['press', 'eben'], { h: 1, eur: 12, offen: 'Die Platte liegt noch nicht auf dem Gestell.' }),
        schleif: schleifen(180, ['platte'], { h: 3 }),
        oel: oberfl(['hartoel', 'lack'], 'Es wird gegessen, gemalt und auch einmal Rotwein verschüttet.', ['schleif'], { h: 2, eur: 45 }),
      },
    },
    zimmertuer: {
      n: 'Zimmertür einbauen', stufe: 1, preis: 690, frist: 3, holz: ['buche', 'ahorn', 'eiche'], z: 'Neue Zarge, neues Türblatt. Der Boden ist um einen Belag höher geworden.',
      arb: {
        zarge: { n: 'Zarge setzen und schäumen', w: 'schrauber', h: 2, eur: 22, spiel: 'zarge', trocken: 4, offen: 'Die Zarge steht noch nicht fest.', p: (S) => ({ art: H(S), breite: 811 }) },
        mass: { n: 'Türblatt anreißen', w: 'riss', h: 0.5, spiel: 'mass', nach: ['zarge'], offen: 'Am Türblatt ist noch nichts angerissen.', p: (S) => ({ art: H(S), kopf: `Vom fertigen Boden bis zur Unterkante des unteren Bandes sind es ${S.x.boden} mm. Am Türblatt sind es von dort bis unten ${S.x.blatt} mm.`, l: [{ n: 'Wie viel muss unten ab?', soll: S.x.blatt - S.x.boden + 6.5, tol: 1.6, m: (ab) => (ab < 0 ? 'luftunten' : 'luftviel') }] }) },
        kuerzen: saegen('Türblatt kürzen', 'Ein Schnitt quer über das Türblatt. Der Abfall liegt rechts.', ['mass'], { zahl: 1, offen: 'Das Türblatt ist noch nicht gekürzt.', p: (S) => ({ art: H(S), was: 'Quer über das Türblatt. Abfall ist schraffiert.', schnitte: [{ oben: 20, unten: 20 + rnd(-6, 6), weg: 1 }] }) }),
        schleif: schleifen(240, ['kuerzen'], { n: 'Schnittkante schleifen', h: 0.5 }),
        lack: oberfl(['lack', 'hartoel'], 'Kante eines Türblatts im Wohnzimmer.', ['schleif'], { n: 'Schnittkante versiegeln', h: 0.5, eur: 8, trocken: 3 }),
        einst: { ...einst(['lack', 'zarge']), n: 'Türblatt einhängen und einstellen' },
      },
    },
    fenster: {
      n: 'Holzfenster', stufe: 2, preis: 1450, frist: 8, holz: ['kiefer', 'eiche'], z: 'Ein Dreh-Kipp-Flügel für die Wetterseite, der alte ist unten verfault.',
      arb: {
        holz: holz(4, 'Für ein Fenster auf der Wetterseite.', { eur: 130, soll: 13, schlecht: 4 }),
        schnitt: saegen('Rahmenhölzer zuschneiden', 'Hölzer ablängen.', ['holz']),
        profil: { n: 'Falz fräsen', w: 'fraese', h: 2, spiel: 'fraese', braucht: 'fraese', nach: ['schnitt'], offen: 'Der Falz für das Glas fehlt noch.', p: (S) => ({ art: H(S), tiefe: 18, breit: 22, was: 'Falz für das Isolierglas.' }) },
        loch: { n: 'Schlitze stemmen', w: 'eisen', h: 3, spiel: 'stemmen', klinge: 'eisen', nach: ['schnitt'], offen: 'Die Schlitze fehlen noch.', p: (S) => ({ art: H(S), durch: true, zapfen: 66, dicke: 66, was: 'Durchgehender Schlitz im 66 mm breiten Holz.' }) },
        zapfen: saegen('Zapfen sägen', 'Die Wangen am Zapfen absägen.', ['schnitt'], { offen: 'Es sind noch keine Zapfen da.', masch: null, p: (S) => ({ art: H(S), was: 'Die Wangen am Zapfen absägen.', kurz: true, schnitte: [{ oben: -30, unten: -30, weg: -1 }, { oben: 30, unten: 30, weg: 1 }] }) }),
        leim: leimen('Flügel einstreichen', ['d4'], 'Das Fenster bekommt Schlagregen und Sommerhitze ab.', ZAPFEN, ['profil', 'loch', 'zapfen']),
        press: zwingen('Flügel pressen', { b: 1000, h: 1300 }, ['leim']),
        kante: wahlA('Kanten bearbeiten', 'papier', 'Alle Außenkanten sind noch scharf vom Fräser.', [['scharf', 'So lassen', 'sieht sauber aus'], ['zwei', 'Mit 2 mm Radius runden', 'leicht rund'], ['brechen', 'Einmal kurz mit Papier drüber', 'nur entgratet']], (o) => (o === 'zwei' ? [] : [{ id: 'kantescharf', wert: o === 'scharf' ? 'scharf gelassen' : 'unter 1 mm Radius' }]), ['press'], { offen: 'Die Kanten sind noch scharf vom Fräser.' }),
        schleif: schleifen(120, ['press']),
        lasur: oberfl(['lasur'], 'Wetterseite, viel Regen und Sonne.', ['schleif', 'kante'], { h: 2, eur: 40, trocken: 12 }),
        glas: { n: 'Glas einsetzen und verklotzen', w: 'schrauber', h: 1, eur: 210, spiel: 'klotz', nach: ['lasur'], offen: 'Das Glas ist noch nicht drin.', p: (S) => ({ band: S.x.band }) },
        einst: { ...einst(['glas']), n: 'Flügel einhängen und einstellen' },
      },
    },
    sideboard: {
      n: 'Furniertes Sideboard', stufe: 2, preis: 3400, frist: 11, holz: ['nuss', 'eiche'], z: 'Zwei Türen mit durchlaufendem Furnierbild. Auf keiner Fuge darf das Muster brechen.',
      arb: {
        holz: { ...holz(3, 'Anleimer aus Massivholz, dazu Trägerplatten und ein Furnierpaket.', { eur: 380 }), n: 'Platten und Anleimer aussuchen' },
        schnitt: saegen('Platten zuschneiden', 'Platten auf Maß.', ['holz']),
        furnier: { n: 'Furnier fügen und auflegen', w: 'leim', h: 3, spiel: 'furnier', nach: ['schnitt'], trocken: 3, offen: 'Die Fronten sind noch nicht furniert.', p: (S) => ({ art: H(S) }) },
        rueck: wahlA('Rückseite der Türen', 'leim', 'Die Vorderseite bekommt Furnier. Die Innenseite sieht man nur bei offener Tür.', [['roh', 'Roh lassen', 'spart Furnier'], ['farbe', 'Nur lackieren', 'sieht ordentlich aus'], ['gleich', 'Genauso furnieren', 'gleiches Furnier, gleicher Leim']], (o) => (o === 'gleich' ? [] : [{ id: 'gegenzug', wert: o === 'roh' ? 'Rückseite roh' : 'Rückseite nur lackiert' }]), ['schnitt'], { offen: 'Die Rückseiten der Türen sind noch nicht fertig.' }),
        duebel: { n: 'Korpus dübeln', w: 'bohrer', h: 2, eur: 6, spiel: 'bohren', nach: ['schnitt'], offen: 'Der Korpus ist noch nicht gebohrt.', p: (S) => ({ art: H(S), n: 4, tiefe: 14, dicke: 19, was: 'Dübel 8 × 40 mm. In der Seite sollen sie 12 mm stecken, dazu 2 mm Luft.' }) },
        leim: leimen('Korpus einstreichen', ['d2', 'd3', 'd4'], 'Sideboard im Wohnzimmer.', [{ n: 'Bodenkante mit Dübeln', x: 20, y: 40, w: 280, h: 56, leim: true, stirn: true }, { n: 'Furnierte Fläche', x: 20, y: 150, w: 280, h: 120, leim: false }], ['duebel']),
        press: zwingen('Korpus pressen', { b: 1600, h: 700 }, ['leim']),
        topf: topf(['furnier', 'rueck']),
        schleif: schleifen(240, ['furnier', 'press'], { furnier: true, n: 'Furnier schleifen' }),
        lack: oberfl(['lack', 'hartoel'], 'Gläser und Vasen stehen darauf.', ['schleif', 'topf'], { h: 2, eur: 60 }),
        einst: einst(['lack']),
      },
    },
    kueche: {
      n: 'Küchenzeile', stufe: 2, preis: 5200, frist: 9, holz: ['ahorn', 'eiche', 'buche'], z: 'Drei Unterschränke auf einem Altbauboden, Arbeitsplatte mit eingelassenem Becken.',
      arb: {
        holz: { ...holz(4, 'Leimholz für die Fronten in einer Küche.', { eur: 520 }), n: 'Fronten aussuchen' },
        schnitt: saegen('Fronten zuschneiden', 'Fronten auf Maß.', ['holz']),
        topf: topf(['schnitt']),
        schleif: schleifen(180, ['schnitt'], { n: 'Fronten schleifen' }),
        oel: oberfl(['hartoel', 'lack'], 'Küchenfronten, es wird gekocht und gewischt.', ['schleif', 'topf'], { n: 'Fronten behandeln', eur: 48 }),
        waage: { n: 'Unterschränke ausrichten', w: 'schrauber', h: 2, eur: 900, spiel: 'waage', offen: 'Die Schränke stehen noch schief.', p: (S) => ({ art: H(S), n: 3 }) },
        massp: { n: 'Arbeitsplatte anreißen', w: 'riss', h: 0.5, spiel: 'mass', nach: ['waage'], offen: 'Auf der Arbeitsplatte ist noch nichts angerissen.', p: (S) => ({ art: H(S), kopf: `Das Becken ist außen ${S.x.becken} mm breit und liegt rundum 12 mm auf.`, l: [{ n: 'Wie breit wird der Ausschnitt?', soll: S.x.becken - 24, tol: 2, m: (ab) => (ab < 0 ? 'masskurz' : 'masslang') }] }) },
        ecke: wahlA('Ausschnitt vorbereiten', 'bohrer', 'Vier Ecken sind angezeichnet.', [['spitz', 'Direkt mit der Säge eintauchen', 'schöne scharfe Ecken'], ['loch', 'In jede Ecke zuerst ein Loch bohren', '12 mm Durchmesser']], (o) => (o === 'loch' ? [] : [{ id: 'ausschnitteck', wert: 'scharfe Innenecken' }]), ['massp'], { offen: 'Die Ecken des Ausschnitts sind noch nicht vorbereitet.' }),
        ausschnitt: saegen('Ausschnitt sägen', 'Am Riss entlang, der Abfall liegt innen.', ['ecke'], { h: 1, masch: null, offen: 'Der Ausschnitt fehlt noch.', p: (S) => ({ art: H(S), was: 'Am Riss entlang, der Abfall liegt innen.', schnitte: [{ oben: -56, unten: -56, weg: 1 }, { oben: 56, unten: 56, weg: -1 }] }) }),
        becken: wahlA('Becken einsetzen', 'schrauber', 'Die Schnittkante ist rohe Spanplatte. Das Becken bringt ein eigenes Dichtband mit.', [['gleich', 'Becken einsetzen, Dichtband genügt', 'spart eine Stunde'], ['siegel', 'Schnittkante erst versiegeln', 'mit Lack oder Silikon rundum']], (o) => (o === 'siegel' ? [] : [{ id: 'kanteroh', wert: 'Schnittkante roh' }]), ['ausschnitt'], { h: 1, eur: 190, offen: 'Das Becken fehlt noch.' }),
        einst: einst(['oel', 'waage']),
      },
    },
    treppe: {
      n: 'Gerade Holztreppe', stufe: 3, preis: 9800, frist: 14, holz: ['buche', 'eiche'], z: 'Zwei Wangen, eingestemmte Stufen, Einbau im Neubau.',
      arb: {
        plan: { n: 'Treppe berechnen', w: 'riss', h: 1, spiel: 'treppe', offen: 'Die Treppe ist noch nicht berechnet.', p: (S) => ({ hoehe: S.x.hoehe, platz: S.x.platz }) },
        holz: holz(5, 'Für Wangen und Stufen in einem geheizten Haus.', { eur: 1900, schlecht: 4 }),
        schnitt: saegen('Stufen zuschneiden', 'Stufen ablängen.', ['holz', 'plan'], { h: 4 }),
        fuegen: hobeln('Wangen abrichten', 'Vier Meter Wange, gerade wie eine Schnur.', ['holz'], { h: 4, wellen: 2, offen: 'Die Wangen sind noch krumm.' }),
        nut: { n: 'Stufen in die Wangen einlassen', w: 'fraese', h: 6, spiel: 'fraese', braucht: 'fraese', nach: ['fuegen', 'plan'], offen: 'In den Wangen fehlen die Taschen für die Stufen.', p: (S) => ({ art: H(S), tiefe: 15, breit: 26, was: 'Taschen für die Stufen, 15 mm tief.' }) },
        schleif: schleifen(120, ['schnitt', 'fuegen'], { n: 'Stufen schleifen', h: 4 }),
        leim: leimen('Stufen einstreichen', ['d2', 'd3', 'd4'], 'Treppe im Wohnhaus, trocken.', [{ n: 'Stufenende', x: 20, y: 40, w: 280, h: 60, leim: true, stirn: true }, { n: 'Trittfläche', x: 20, y: 160, w: 280, h: 110, leim: false }], ['nut', 'schleif'], { h: 1, eur: 20 }),
        press: zwingen('Wangen und Stufen spannen', { b: 900, h: 3800 }, ['leim'], { h: 2, trocken: 8 }),
        lack: oberfl(['lack', 'hartoel'], 'Hier läuft die ganze Familie in Socken.', ['press'], { h: 3, eur: 120, trocken: 12 }),
        rutsch: wahlA('Trittflächen', 'pinsel', 'Zum Schluss kommt die letzte Schicht auf die Stufen.', [['glanz', 'Hochglanz', 'spiegelt schön'], ['hemm', 'Matt mit Rutschhemmung', 'fühlt sich leicht rau an'], ['wachs', 'Bohnerwachs', 'riecht nach früher']], (o) => (o === 'hemm' ? [] : [{ id: 'glatt', wert: o === 'glanz' ? 'Hochglanzlack' : 'Bohnerwachs' }]), ['lack'], { h: 2, eur: 60, trocken: 8, offen: 'Auf den Stufen fehlt die letzte Schicht.' }),
        einbau: { n: 'Treppe einbauen und ausrichten', w: 'schrauber', h: 5, eur: 80, spiel: 'waage', nach: ['rutsch'], p: (S) => ({ art: H(S), n: 3 }) },
      },
    },
  };
  /** Prüfungen gibt es bei jedem Auftrag. art: welche Mängel sie zeigen. */
  const PRUEF = {
    p_mass: { n: 'Nachmessen mit Winkel und Lineal', w: 'pruef', h: 0.5, art: 'mass', frei: true },
    p_blick: { n: 'Im Streiflicht ansehen', w: 'pruef', h: 0.5, art: 'blick', frei: true },
    p_last: { n: 'Rütteln, klopfen, belasten', w: 'pruef', h: 0.5, art: 'last', frei: true },
  };
  Object.values(TYP).forEach((T) => Object.assign(T.arb, PRUEF));

  const STUFEN = [[0, 'Lehrling im ersten Jahr', 1], [30, 'Geselle', 2], [90, 'Altgeselle', 3], [190, 'Tischlermeisterwerkstatt', 3], [340, 'Haus- und Hoftischlerei', 4]];
  const KUNDEN = ['Frau Ahorner', 'Herr Pichler', 'Familie Özdemir', 'Frau Wimmer', 'Herr Nowak', 'Café Zirbe', 'Familie Leitner', 'Frau Kovač', 'Herr Brandl', 'Pfarrhof Sankt Veit', 'Frau Sommer', 'Herr Tran', 'Kindergarten Kastanie', 'Frau Eder', 'Herr Moosbrugger', 'Wirtshaus zum Hobel'];
  function neuerAuftrag(typ) {
    const T = TYP[typ];
    const x = { boden: ri(180, 220), band: wahl(['links', 'rechts']), becken: wahl([560, 600, 780, 860]), hoehe: wahl([266, 272, 280, 288]) };
    x.blatt = x.boden + ri(6, 19);
    x.platz = Math.round((Math.round(x.hoehe / 18.2) - 1) * 27.5 / 5) * 5;
    return { id: Math.random().toString(36).slice(2, 9), art: 'bau', typ, n: T.n, kunde: wahl(KUNDEN), holz: wahl(T.holz), preis: Math.round(T.preis * rnd(0.92, 1.12) / 10) * 10, frist: T.frist, kosten: 0, a: {}, x, wand: wahl(['gips', 'ziegel']) };
  }

  const tab = (z) => `<table>${z.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`;
  const BUCH = [
    ['Holz und Feuchte', `<p>Holz nimmt Wasser aus der Luft auf und gibt es wieder ab, bis es zum Raum passt. Quer zur Faser wird es dabei breiter und schmaler, längs so gut wie nie.</p>${tab([['Geheizter Raum', 'um 8 %'], ['Fenster, Haustür', '12 bis 15 %'], ['Offen draußen', '15 bis 18 %'], ['Leim hält schlecht ab', '15 %']])}<p>Je Prozent Feuchte ändert sich die Breite so, bei liegenden Jahrringen:</p>${tab([['Fichte, Kiefer, Eiche', '0,36 %'], ['Buche', '0,41 %'], ['Stehende Jahrringe', 'etwa die Hälfte']])}<p>Beispiel: 900 mm Eiche, 3 % Unterschied: 900 × 3 × 0,0036 = 9,7 mm. Dafür muss Luft da sein.</p>`],
    ['Rechte und linke Seite', '<p>Die rechte Seite eines Bretts zeigt zum Kern. Beim Trocknen wollen die Jahrringe sich strecken, dabei wird die linke Seite hohl. Am Stirnholz sieht man, wohin die Bögen zeigen. Für Flächen legt man die Seiten abwechselnd und zeichnet ein Schreinerdreieck darüber, dann kommt nichts mehr durcheinander.</p>'],
    ['Sägen', '<p>Das Blatt hat eine Breite, die Schnittfuge. Der Riss bleibt stehen, gesägt wird daneben im Abfall. An der Kreissäge steht das Blatt knapp einen Zentimeter über dem Holz, Spaltkeil und Haube bleiben dran. Kommt die Hand näher als 12 cm ans Blatt, nimmt man den Schiebestock.</p>'],
    ['Hobeln', '<p>An der Kante des Bretts sieht man, wohin die Fasern steigen. Gehobelt wird so, wie sie ansteigen, wie über ein Fell, das man glatt streicht. Der Hobel nimmt zuerst nur die Höhen. Erst wenn der Span über die ganze Länge kommt, ist die Fläche eben.</p>'],
    ['Zapfen und Löcher', `${tab([['Dicke des Zapfens', '⅓ der Holzdicke'], ['Loch tiefer als Zapfen', '1 bis 2 mm'], ['Durchgehendes Loch', 'von beiden Seiten stemmen']])}<p>Eine Eisenbreite auf einmal, dann die Nachbarstelle, dann aushebeln. An den Enden des Lochs hebelt man nicht.</p>`],
    ['Schwalbenschwanz', `${tab([['Weichholz (Fichte, Kiefer)', '1:6'], ['Hartholz (Eiche, Buche, Nuss)', '1:8']])}<p>1:6 heißt: auf 6 mm Länge 1 mm zur Seite. Am Rand liegt immer ein halber Zinken, dort fällt am Schwalbenbrett Holz weg.</p>`],
    ['Fräsen', '<p>Von oben gesehen dreht der Fräser im Uhrzeigersinn. Geschoben wird gegen die Drehung, der Fräser drückt sich dann an den Anschlag. In kleinen Stufen tiefer werden, nicht stehen bleiben, nicht rasen.</p>'],
    ['Leim', `${tab([['D2', 'innen, trocken'], ['D3', 'Küche und Bad, kurz nass'], ['D4', 'Fenster und außen'], ['Menge', 'etwa 150 g/m²'], ['Offene Zeit', 'etwa 10 Minuten'], ['Druck bei Hartholz', 'ab 0,2 N/mm²']])}<p>Füllungen und massive Böden bleiben ohne Leim, sie müssen sich bewegen können. In der Nut bekommen sie auf jeder Seite 2 bis 3 mm Luft.</p>`],
    ['Pressen', '<p>Zulagen unterlegen. Bei Rahmen beide Diagonalen messen: gleich lang heißt rechter Winkel. Bei Flächen die Zwingen abwechselnd oben und unten ansetzen.</p>'],
    ['Schleifen', '<p>80, 120, 180, bei Lack noch 240, keine Stufe auslassen. Immer mit der Faser. Zum Schluss flaches Licht von der Seite. Bei Furnier fängt man fein an und hört früh auf.</p>'],
    ['Öl und Lack', '<p>Öl satt auftragen, eine Viertelstunde warten, dann alles abnehmen, was noch steht. Lack in dünnen, gleichmäßigen Bahnen. Öllappen niemals zusammengeknüllt liegen lassen, sie können sich selbst entzünden.</p>'],
    ['Topfbänder', `${tab([['Topf', '35 mm'], ['Tiefe', '13 mm'], ['Rand bis zur Türkante', '3 bis 6 mm']])}<p>Drei Schrauben: Seite, Tiefe, Höhe. Oben und unten verschieden gedreht, dreht sich die Tür.</p>`],
    ['Zarge und Fenster', '<p>Zarge zuerst ins Lot, dann die lichte Breite oben und unten, dann Spreizen, dann erst Schaum. Beim Dreh-Kipp-Fenster trägt die Scheibe den Flügel: Tragklotz unten beim Band, Tragklotz oben beim Griff, Distanzklötze an den anderen Stellen, rund 100 mm von der Ecke.</p>'],
    ['Treppe', `${tab([['2 × Steigung + Auftritt', '59 bis 65 cm'], ['Steigung', '14 bis 20 cm'], ['Auftritt', 'ab 23 cm'], ['Lauflänge', '(Steigungen − 1) × Auftritt']])}<p>Jede Treppe hat einen Auftritt weniger als Steigungen, der letzte Schritt landet auf dem oberen Boden.</p>`],
    ['Schärfen', '<p>Hobel- und Stemmeisen haben 25° bis 30°. Den Winkel ruhig halten, bis über die ganze Schneide ein Grat steht, fein abziehen, dann die Spiegelseite ganz flach auflegen und den Grat abnehmen. Stumpfe Eisen brauchen Kraft, reißen aus und rutschen ab.</p>'],
  ];

  window.Daten = { MANGEL, WAND, KLINGE, MASCHINE, TYP, STUFEN, KUNDEN, BUCH, neuerAuftrag };
})();
