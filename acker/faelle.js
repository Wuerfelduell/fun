/* Was im Bestand schiefgehen kann.
   k      betroffene Kulturen
   b      BBCH-Fenster, in dem es auftreten kann; h: zusätzlich Fenster in Hoftagen
   p      Wahrscheinlichkeit, sobald wenn(f) zutrifft (f = Feld)
   kopf   Meldung beim Vorbeigehen; fehlt sie, findet man den Fall nur durch Nachsehen
   n      [von, bis, Schwelle]: ausgezählter Befall. Unter der Schwelle entsteht kein Schaden
   blick/lupe/spaten/gelb/ph/labor   Befunde, die vom Normalen abweichen (Text oder Funktion von n)
   bild   {pflanze, lupe, boden, wurzel, karte} für bilder.js
   heilt  Maßnahmen, die helfen (Mittel oder Arbeit); [] = im Bestand nichts zu retten
   wieder Tage nach einer Behandlung, ab denen der Fall erneut auftreten kann
   max    höchster Ertragsverlust (Anteil), dauer: Tage bis dahin
   warum  Erklärung im Erntebericht */
(() => {
  const F = {};
  const getreide = ['weizen', 'gerste', 'sgerste', 'roggen'];

  F.nmangel = {
    name: 'Stickstoffmangel', k: ['weizen', 'gerste', 'sgerste', 'raps', 'mais', 'ruebe', 'roggen', 'kartoffel'], b: [29, 55], p: 1,
    wenn: (f) => f.k.nfehlt > .5, kopf: 'steht auffallend hell da.',
    blick: 'Der ganze Bestand ist hellgrün. Die untersten Blätter sind gelb, von der Spitze her, die jungen noch grün.',
    labor: { N: 2.1 }, bild: { pflanze: 'alt', karte: 'hell' }, heilt: ['kas', 'harn', 'ssa'], bis: 59, dauer: 40, max: .06,
    warum: 'Stickstoff ist in der Pflanze beweglich. Fehlt er, zieht sie ihn aus den alten Blättern in die jungen, deshalb werden zuerst die unteren gelb. Der größte Teil des Verlusts steckt schon in der Zeile zur Stickstoffmenge.',
  };
  F.schwefel = {
    name: 'Schwefelmangel', k: ['raps'], b: [31, 60], p: .8, wenn: (f) => f.k.s < 20,
    kopf: 'ist oben heller als unten.',
    blick: 'Die jüngsten Blätter sind gelblich marmoriert und wölben sich wie Löffel. Die alten Blätter unten sind sattgrün.',
    lupe: 'Zwischen den Blattadern ist das junge Blatt hell, die Adern selbst bleiben grün. Keine Käfer, keine Pilze.',
    labor: { S: .29, N: 4.3 }, bild: { pflanze: 'jung', lupe: 'adern', karte: 'hell' }, heilt: ['ssa'], bis: 60, dauer: 35, max: .22,
    warum: 'Schwefel wandert kaum aus alten Blättern ab, deshalb hungern die jungen zuerst. Genau daran unterscheidet man ihn vom Stickstoffmangel. Raps braucht 30 bis 40 kg S je Hektar, am einfachsten über schwefelhaltigen Dünger im Februar oder März. Mehr KAS hätte es verschlimmert, weil dann noch mehr Schwefel zum Einbauen fehlt.',
  };
  F.mangan = {
    name: 'Manganmangel', k: ['gerste', 'weizen'], b: [15, 32], h: [85, 265], p: .7,
    wenn: (f) => (f.boden === 'sand' || f.ph >= 6.9) && !f.k.gewalzt, kopf: 'zeigt blasse Flächen, nur die Fahrspuren sind grün.',
    blick: 'Die mittleren Blätter sind streifig fleckig und knicken in der Mitte ab. In den Radspuren vom Säen stehen die Pflanzen kräftig und grün.',
    lupe: 'Graugrüne bis braune Streifen und Punkte zwischen den Blattadern, ohne Pilzrasen und ohne Pusteln.',
    spaten: 'Der Boden ist puffig locker, der Fuß sinkt ein. Die Wurzeln sind gesund.',
    labor: { Mn: 14 }, bild: { pflanze: 'knick', lupe: 'mangan', karte: 'spuren', boden: 'puffig' }, heilt: ['mangan'], bis: 37, dauer: 45, max: .2,
    warum: 'In lockerem, gut durchlüftetem Boden liegt Mangan in einer Form vor, die Wurzeln nicht aufnehmen. Wo Räder den Boden angedrückt haben, geht es, deshalb die grünen Spuren. Sofort hilft Mangan übers Blatt, vorbeugend hilft Walzen nach der Saat.',
  };
  F.sauer = {
    name: 'Saurer Boden', k: ['gerste', 'sgerste', 'raps', 'ruebe', 'bohne'], b: [14, 40], p: .85, wenn: (f) => f.phWert < W.phSoll(f) - .45,
    kopf: 'wächst ungleichmäßig, in Nestern bleiben die Pflanzen klein.',
    blick: 'In Nestern bleiben die Pflanzen zurück, mit gelblichen und rötlichen Blatträndern. Daneben stehen normale.',
    spaten: 'Die Bodenstruktur ist in Ordnung. Die Wurzeln sind kurz, verdickt und kaum verzweigt.',
    labor: { P: .21 }, bild: { pflanze: 'klein', wurzel: 'stummel', karte: 'nester' }, heilt: ['kalk'], dauer: 60, max: .1, nurStopp: .4,
    warum: 'Bei niedrigem pH-Wert löst sich Aluminium im Boden und schädigt die Wurzelspitzen, dazu wird Phosphor festgelegt. Kalk im Bestand hilft nur wenig, weil er kaum einwandert. Richtig ist eine Kalkung auf die Stoppel mit Einarbeiten. Der pH-Test zeigt das Jahr für Jahr rechtzeitig.',
  };
  F.verdichtet = {
    name: 'Bodenverdichtung', k: ['weizen', 'gerste', 'sgerste', 'raps', 'bohne', 'mais', 'ruebe', 'roggen', 'kartoffel'], b: [16, 55], p: .9, wenn: (f) => f.druck > .32,
    kopf: 'bleibt am Vorgewende und in Streifen deutlich kürzer.',
    blick: 'Kurze, blasse Pflanzen in Streifen und am Vorgewende, wo oft gefahren wurde.',
    spaten: 'Unter 20 cm liegen waagrechte Platten mit glatten Flächen. Die Wurzeln knicken darauf seitlich ab.',
    bild: { pflanze: 'klein', boden: 'platte', wurzel: 'knick', karte: 'rand' }, heilt: [], dauer: 60, max: .04,
    warum: 'Jemand ist auf nassem Boden gefahren und hat die Poren zusammengepresst. Im Bestand lässt sich das nicht reparieren. Nach der Ernte bei trockenem Boden tief lockern, danach sofort wieder Wurzeln hineinbringen, etwa mit einer Zwischenfrucht. Den eigentlichen Verlust zeigt die Zeile zur Verdichtung.',
  };
  F.staunass = {
    name: 'Staunässe', k: ['weizen', 'gerste', 'raps', 'bohne', 'mais', 'ruebe', 'sgerste', 'roggen', 'kartoffel'], b: [12, 50], p: .5, wenn: (f) => f.nass > 17 && f.boden !== 'sand',
    kopf: 'wird in der Senke gelb.',
    blick: 'In der Senke sind die Pflanzen gelb, unten wie oben. Die Erde glänzt nass.',
    spaten: 'Unter der Krume ist der Boden graublau mit Rostflecken und riecht nach faulen Eiern. Die Wurzelspitzen sind braun und weich.',
    labor: { N: 2.6 }, bild: { pflanze: 'gelb', boden: 'nass', wurzel: 'faul', karte: 'senke' }, heilt: [], dauer: 25, max: .08,
    warum: 'Im wassergesättigten Boden fehlt den Wurzeln Luft. Sie nehmen nichts mehr auf, die Pflanze sieht aus, als fehle Stickstoff. Düngen hilft da nicht und ist auf wassergesättigtem Boden verboten. Man muss abwarten, bis es abtrocknet, und auf Dauer für tiefe Wurzeln und eine gute Struktur sorgen.',
  };
  F.frosthub = {
    name: 'Auswinterung durch Frosthub', k: ['weizen', 'gerste'], b: [12, 30], h: [195, 240], p: .4, wenn: (f) => f.frostwechsel > 21 && !f.k.gewalzt2,
    kopf: 'sieht nach dem Winter welk aus.',
    blick: 'Die Pflanzen welken, obwohl der Boden feucht ist. Sie sitzen locker und lassen sich leicht herausziehen.',
    spaten: 'Die oberen Zentimeter sind hohl und aufgefroren. Viele Wurzeln sind in 3 cm Tiefe abgerissen.',
    bild: { pflanze: 'welk', boden: 'puffig', wurzel: 'gerissen', karte: 'hell' }, heilt: ['walze'], bis: 31, dauer: 28, max: .16,
    warum: 'Wechsel aus Frost und Tauen hebt den Boden an und zerreißt die Wurzeln. Walzen bei abgetrocknetem Boden drückt die Pflanzen wieder an, und sie wurzeln nach.',
  };
  F.kruste = {
    name: 'Verschlämmter Boden', k: ['sgerste', 'ruebe', 'raps', 'mais', 'weizen', 'gerste'], b: [0, 11], p: .8, wenn: (f) => f.boden !== 'sand' && f.k.guss > 17,
    kopf: 'hat nach dem Starkregen eine graue, glatte Oberfläche.',
    blick: 'Die Oberfläche ist hart und glatt mit feinen Rissen. Nur vereinzelt kommen Pflanzen durch, einige Keimlinge liegen gekrümmt unter der Platte.',
    spaten: 'Obenauf sitzt eine 2 cm dicke, harte Kruste. Darunter ist der Boden krümelig, Keimlinge winden sich unter der Platte.',
    bild: { pflanze: 'luecke', boden: 'kruste', karte: 'grau' }, heilt: ['striegel', 'walze'], bis: 13, dauer: 12, max: .3,
    warum: 'Starkregen zerschlägt feine Krümel, der Schluff fließt zusammen und trocknet zu einer Kruste. Die Keimlinge kommen nicht durch und bekommen keine Luft. Striegel oder Cambridgewalze brechen die Kruste, aber nur in den ersten Tagen. Ein gröberes Saatbett verschlämmt weniger.',
  };
  F.schnecken = {
    name: 'Ackerschnecken', k: ['raps', 'weizen'], b: [9, 16], h: [10, 120], p: .45, wenn: (f) => f.k.feuchtTage > 5, n: [0, 6, 1],
    kopf: 'hat kahle Stellen am Rand.',
    blick: 'Am Feldrand fehlen Pflanzen, andere sind bis auf den Stiel abgefressen. Silbrige Schleimspuren auf den Erdklumpen.',
    lupe: (n) => `Unter ausgelegten Brettern liegen im Mittel ${n} Nacktschnecken je Kontrollstelle.`,
    bild: { pflanze: 'loch', lupe: 'schnecke', karte: 'randkahl' }, heilt: ['schneck'], bis: 18, dauer: 12, max: .34,
    warum: 'Schnecken sitzen in Hohlräumen unter Stroh und Klumpen und fressen bei Nässe nachts. Köder wirken, solange die Pflanzen klein sind. Feines, angewalztes Saatbett und mehrmaliges flaches Grubbern nehmen ihnen den Unterschlupf.',
  };
  F.erdfloh = {
    name: 'Rapserdfloh', k: ['raps'], b: [10, 15], p: .6, n: [3, 24, 10], kopf: 'hat Löcher in den Blättern.',
    blick: 'Die kleinen Blätter sind siebartig durchlöchert.',
    lupe: (n) => `Runde Löcher und Schabestellen, glänzend blauschwarze Käfer springen weg. An 30 Pflanzen ausgezählt fehlen im Mittel ${n} % der Blattfläche.`,
    gelb: (n) => `${n * 2} Rapserdflöhe`, bild: { pflanze: 'loch', lupe: 'loecher' }, heilt: ['insekt'], bis: 17, dauer: 14, max: .22,
    warum: 'Der Käfer frisst an den Keimblättern, schlimmer sind später seine Larven in den Blattstielen. Die Schwelle liegt bis zum Vierblattstadium bei 10 % zerfressener Blattfläche. Darunter wächst Raps darüber hinweg.',
  };
  F.ruessler = {
    name: 'Großer Rapsstängelrüssler', k: ['raps'], b: [19, 40], h: [205, 250], p: .55, n: [0, 19, 5],
    gelb: (n) => `${n} große Rapsstängelrüssler (grau, schwarze Füße)`, lupe: (n) => (n >= 5 ? 'Einzelne winzige Einstiche mit weißem Rand am Stängel.' : null), bild: { lupe: 'stich' },
    heilt: ['insekt'], bis: 35, dauer: 16, max: .2,
    warum: 'Das Weibchen legt seine Eier in den Haupttrieb, der sich dann krümmt und platzt. Von der Straße sieht man nichts. Nur die Gelbschale im zeitigen Frühjahr verrät den Zuflug: ab 5 Käfern in drei Tagen wird behandelt, bevor sie Eier ablegen.',
  };
  F.glanz = {
    name: 'Rapsglanzkäfer', k: ['raps'], b: [50, 58], p: .85, n: [1, 19, 10],
    blick: 'Auf den Knospen glitzern kleine schwarze Käfer.', lupe: (n) => `Metallisch schwarze Käfer nagen Knospen an. Im Mittel ${n} Käfer je Pflanze.`, gelb: (n) => `${n * 6} Rapsglanzkäfer`,
    bild: { pflanze: 'kaefer', lupe: 'glanz' }, heilt: ['insekt'], bis: 60, dauer: 12, max: .2,
    warum: 'Der Käfer will Pollen. Vor der Blüte beißt er dafür Knospen auf, sobald die ersten Blüten offen sind, bestäubt er sogar. Ein kräftiger Bestand verträgt bis 10 Käfer je Pflanze.',
  };
  F.hernie = {
    name: 'Kohlhernie', k: ['raps', 'senf'], b: [16, 50], p: .9, wenn: (f) => W.abstand(f, 'raps') <= 2 && f.phWert < 6.9, kopf: 'welkt mittags in Nestern.',
    blick: 'An warmen Tagen welken einzelne Nester, die Blätter werden rötlich. Abends erholen sie sich.',
    spaten: 'An den Wurzeln sitzen dicke, knollige Wucherungen, innen weiß und fest.',
    bild: { pflanze: 'welk', wurzel: 'gallen', karte: 'nester' }, heilt: [], dauer: 60, max: .3,
    warum: 'Der Erreger lebt als Dauerspore bis zu 20 Jahre im Boden und braucht Raps, Senf oder Kohl. Ein Mittel dagegen gibt es nicht. Es helfen nur Anbaupausen von mindestens drei, besser fünf Jahren, Kalk und widerstandsfähige Sorten.',
  };
  F.mehltau = {
    name: 'Echter Mehltau', k: getreide, b: [31, 58], p: .4, n: [10, 95, 60], kopf: 'hat weiße Beläge an den Blättern.',
    blick: 'Auf den unteren Blättern sitzen weiße, watteartige Polster, die sich abwischen lassen.',
    lupe: (n) => `Mehlig weiße Pusteln, ältere graubraun mit schwarzen Punkten. ${n} von 100 Pflanzen sind befallen.`,
    bild: { pflanze: 'weiss', lupe: 'mehltau' }, heilt: ['fungi'], bis: 61, dauer: 35, max: .13,
    warum: 'Mehltau sieht schlimm aus, schadet aber erst, wenn viele Pflanzen betroffen sind. Dichte, stark gedüngte Bestände bekommen ihn eher. Die Schwelle liegt bei 60 % befallenen Pflanzen, in Wintergerste bei 50 %.',
  };
  F.gelbrost = {
    name: 'Gelbrost', k: ['weizen'], b: [32, 59], p: .5, kopf: 'zeigt einzelne gelbe Nester.',
    blick: 'In runden Nestern sind die oberen Blätter gelb gestreift. An den Hosen bleibt gelber Staub hängen.',
    lupe: 'Zitronengelbe Pusteln, wie mit der Nähmaschine in Reihen zwischen den Blattadern.',
    bild: { pflanze: 'streifen', lupe: 'gelbrost', karte: 'nestergelb' }, heilt: ['fungi'], bis: 65, dauer: 24, max: .34,
    warum: 'Gelbrost verdoppelt sich bei kühlem, feuchtem Wetter in wenigen Tagen. Deshalb gilt keine Prozentschwelle: Schon die ersten Nester werden behandelt.',
  };
  F.septoria = {
    name: 'Septoria tritici', k: ['weizen'], b: [33, 60], p: .75, wenn: (f) => f.k.regenSchoss > 28, n: [8, 70, 30], kopf: 'wird von unten her braun.',
    blick: 'Die unteren Blätter haben längliche braune Flecken. Die oberen drei Blätter sind noch grün.',
    lupe: (n) => `In den abgestorbenen Flecken sitzen kleine schwarze Punkte, wie Pfeffer. ${n} von 100 Halmen sind befallen.`,
    bild: { pflanze: 'braununten', lupe: 'septoria' }, heilt: ['fungi'], bis: 65, dauer: 32, max: .26,
    warum: 'Die schwarzen Punkte sind die Fruchtkörper. Regentropfen schleudern die Sporen Blatt für Blatt nach oben. Entscheidend ist, die obersten drei Blätter gesund zu halten, sie füllen das Korn. Ab 30 % befallenen Halmen lohnt die Behandlung.',
  };
  F.netz = {
    name: 'Netzflecken', k: ['gerste', 'sgerste'], b: [31, 54], p: .6, n: [5, 55, 20], kopf: 'hat braune Flecken auf den Blättern.',
    blick: 'Dunkelbraune längliche Flecken mit gelbem Hof auf den unteren und mittleren Blättern.',
    lupe: (n) => `Im Fleck liegt ein feines Netz aus dunklen Längs- und Querlinien. ${n} von 100 Pflanzen sind befallen.`,
    bild: { pflanze: 'braununten', lupe: 'netz' }, heilt: ['fungi'], bis: 61, dauer: 30, max: .22,
    warum: 'Der Pilz überdauert auf Gerstenstroh und Ausfallgerste. Gerste nach Gerste mit wenig Bodenbearbeitung fördert ihn. Ab 20 % befallenen Pflanzen wird behandelt.',
  };
  F.gelbverzwergung = {
    name: 'Gelbverzwergungsvirus', k: ['gerste', 'weizen'], b: [21, 32], h: [195, 260], p: .8, wenn: (f) => f.k.frueh > 9, kopf: 'hat gelbe, niedrige Nester.',
    blick: 'Runde Nester mit kurzen, leuchtend gelben Pflanzen, die viele kleine Triebe haben. Der Boden darunter sieht aus wie überall.',
    lupe: 'Das Blatt ist gleichmäßig gelb von der Spitze her. Keine Pusteln, keine Flecken, keine Läuse mehr zu sehen.',
    spaten: 'Boden und Wurzeln unterscheiden sich nicht von der Umgebung.',
    bild: { pflanze: 'gelbklein', karte: 'nestergelb' }, heilt: [], dauer: 50, max: .24,
    warum: 'Blattläuse haben das Virus im warmen Herbst übertragen. Jetzt im Frühjahr hilft kein Mittel mehr. Vorbeugen heißt: nicht vor dem 20. September säen und Ausfallgetreide früh einarbeiten, denn dort sitzen die Läuse.',
  };
  F.aehrenlaus = {
    name: 'Blattläuse an der Ähre', k: ['weizen', 'sgerste'], b: [67, 76], p: .7, n: [10, 95, 65],
    blick: 'An manchen Ähren sitzen Läuse, die Blätter kleben vom Honigtau.', lupe: (n) => `Grüne und rötliche Läuse zwischen den Spelzen, dazwischen Marienkäferlarven. ${n} von 100 Ähren sind besetzt.`,
    bild: { pflanze: 'laus', lupe: 'laus' }, heilt: ['insekt'], bis: 77, dauer: 18, max: .1,
    warum: 'Läuse saugen den Saft, der ins Korn soll. Bis 65 % besetzten Ähren erledigen das Marienkäfer, Schwebfliegen und Schlupfwespen meist selbst. Ein unnötiges Insektizid tötet genau diese Helfer.',
  };
  F.bohnenlaus = {
    name: 'Schwarze Bohnenlaus', k: ['bohne', 'ruebe'], b: [30, 60], p: .7, n: [2, 40, 10], kopf: 'hat einzelne schwarze Triebspitzen.',
    blick: 'An den Triebspitzen sitzen dichte schwarze Kolonien, vor allem am Feldrand.', lupe: (n) => `Mattschwarze Läuse dicht an dicht, Ameisen dazwischen. ${n} von 100 Pflanzen sind befallen.`,
    bild: { pflanze: 'lausspitze', lupe: 'schwarzlaus' }, heilt: ['insekt'], bis: 63, dauer: 22, max: .28,
    warum: 'Die Bohnenlaus kommt vom Rand und vermehrt sich sehr schnell, dabei verkrüppeln die Triebspitzen. Ab 10 % befallenen Pflanzen wird behandelt. In der Blüte nur abends nach dem Bienenflug.',
  };
  F.phosphor = {
    name: 'Kältestarre im Mais', k: ['mais'], b: [12, 18], p: .8, wenn: (f, w) => w.t < 12.5, kopf: 'färbt sich violett.',
    blick: 'Die unteren Blätter und Stängel sind rötlich violett. Der Bestand steht seit Tagen still.', lupe: 'Das Blatt ist an Rändern und Spitze violett, aber unverletzt.',
    spaten: 'Struktur gut, Wurzeln weiß und gesund, aber noch kurz. Der Boden fühlt sich kalt an.', labor: { P: .24 },
    bild: { pflanze: 'violett', lupe: 'violett' }, heilt: [], dauer: 10, max: .015, harmlos: 1,
    warum: 'Bei kaltem Boden nehmen die kurzen Maiswurzeln zu wenig Phosphor auf, die Blätter werden violett. Im Boden ist genug da. Sobald es warm wird, wächst sich das aus. Richtig ist: nichts tun.',
  };
  F.zuensler = {
    name: 'Maiszünsler', k: ['mais'], b: [66, 80], p: .85, wenn: (f) => f.zuensler > 0, kopf: 'hat abgeknickte Fahnen.',
    blick: 'Einige Pflanzen sind über dem Kolben abgebrochen, am Knick liegt Bohrmehl.', lupe: 'Ein Bohrloch im Stängel, darin eine graubraune Raupe mit dunklem Kopf.',
    bild: { pflanze: 'bruch', lupe: 'raupe' }, heilt: [], dauer: 30, max: .16,
    warum: 'Die Raupe überwintert unten im Maisstoppel. Steckt sie im Stängel, erreicht sie kein Mittel mehr. Vorbeugen heißt: Maisstoppeln nach der Ernte klein machen und sauber unterpflügen. Ob du gepflügt hast, entscheidet also über das nächste Jahr, auch auf dem Nachbarfeld.',
  };
  F.cercospora = {
    name: 'Cercospora-Blattflecken', k: ['ruebe'], b: [39, 45], p: .8, n: [1, 30, 5], kopf: 'hat helle Punkte auf den Blättern.',
    blick: 'Auf den Blättern sitzen kleine runde Flecken, grau mit rotem Rand.', lupe: (n) => `Runde Flecken von 2 bis 3 mm, hellgrau mit rotbraunem Rand und schwarzen Pünktchen. ${n} von 100 Blättern sind befallen.`,
    bild: { pflanze: 'punkte', lupe: 'cercospora' }, heilt: ['fungi'], bis: 48, dauer: 45, max: .25,
    warum: 'Der Pilz liebt warme, feuchte Sommer. Verliert die Rübe Blätter, treibt sie neue und verbraucht dafür ihren Zucker. Ab 5 % befallenen Blättern wird behandelt.',
  };
  F.fuchs = {
    name: 'Ackerfuchsschwanz', k: ['weizen', 'gerste', 'roggen'], b: [51, 70], p: 1, wenn: (f) => f.unkraut > .34, kopf: 'hat dunkle, dünne Ähren über dem Getreide.',
    blick: 'Über dem Getreide stehen schmale, dunkle Scheinähren. Das ist Ackerfuchsschwanz.', bild: { pflanze: 'gras', karte: 'dunkel' }, heilt: [], dauer: 10, max: .01,
    warum: 'Zu diesem Zeitpunkt wirkt kein Mittel mehr, und die Samen fallen schon aus. Frühe Saat, viel Wintergetreide und Verzicht auf den Pflug fördern das Gras. Sommerungen, spätere Saat und Pflügen drängen es zurück. Den Verlust zeigt die Zeile zum Unkraut.',
  };
  F.braunrost = {
    name: 'Braunrost', k: ['roggen'], b: [37, 62], p: .7, n: [8, 75, 30], kopf: 'hat rostrote Punkte auf den Blättern.',
    blick: 'Auf den Blättern sitzen rostbraune Pünktchen, die an den Fingern abfärben.', lupe: (n) => `Rotbraune, runde Pusteln, regellos über das Blatt verstreut. ${n} von 100 Pflanzen sind befallen.`,
    bild: { pflanze: 'rost', lupe: 'braunrost' }, heilt: ['fungi'], bis: 69, dauer: 30, max: .24,
    warum: 'Braunrost liebt Wärme und taunasse Nächte. Anders als beim Gelbrost sitzen die Pusteln einzeln und nicht in Reihen. In Roggen ist er die wichtigste Krankheit. Ab 30 % befallenen Pflanzen wird behandelt.',
  };
  F.krautfaeule = {
    name: 'Kraut- und Knollenfäule', k: ['kartoffel'], b: [22, 84], p: .8, wenn: (f) => (f.k.nassTage || 0) >= 3 && W.S.tag - (f.k.belag ?? -99) > 12, wieder: 13, kopf: 'hat dunkle Flecken im Kraut.',
    blick: 'Braune Flecken mit hellgrünem Rand an Blattspitzen und Stängeln. Es riecht muffig.', lupe: 'Auf der Blattunterseite liegt am Rand der braunen Flecken ein weißer, zarter Pilzrasen.',
    bild: { pflanze: 'braun', lupe: 'krautfaeule', karte: 'nester' }, heilt: ['fungi'], bis: 88, dauer: 22, max: .4,
    warum: 'Der Pilz braucht Nässe und 10 bis 23 °C, dann verdoppelt er sich in wenigen Tagen, und Regen spült Sporen bis zu den Knollen. Wer vor oder gleich nach feuchtwarmen Tagen behandelt und den Belag nach etwa zwölf Tagen erneuert, hält das Kraut gesund.',
  };
  F.kartoffelkaefer = {
    name: 'Kartoffelkäfer', k: ['kartoffel'], b: [25, 68], p: .75, n: [3, 32, 15], kopf: 'hat angefressene Triebe.',
    blick: 'An einzelnen Stauden fehlen die Blätter bis auf die Rippen.', lupe: (n) => `Dicke rote Larven mit zwei Reihen schwarzer Punkte. Im Mittel ${n} Larven je Pflanze.`,
    bild: { pflanze: 'loch', lupe: 'kartoffelkaefer' }, heilt: ['insekt'], bis: 72, dauer: 22, max: .26,
    warum: 'Nicht der Käfer, sondern seine Larven fressen die Stauden kahl. Unter etwa 15 Larven je Pflanze gleicht die Kartoffel den Verlust aus. In der Blüte erst abends spritzen.',
  };
  Object.entries(F).forEach(([id, x]) => { x.id = id; });
  window.FALL = F;
})();
