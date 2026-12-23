/* Reparaturen: was man prüfen kann, was man tun kann, und die Fälle mit Lösung und Erklärung. */
(() => {
  const { wahl } = Hand;
  /** g Gruppe, h Stunden, normal: was ein gesundes Stück zeigt. tage: so lange wartet man auf das Ergebnis. */
  const PRUEFUNG = {
    klima: { g: 'raum', n: 'Raumklima messen', h: 0.25, normal: '21 °C, 47 % Luftfeuchte' },
    boden: { g: 'raum', n: 'Wasserwaage auf den Boden legen', h: 0.25, normal: 'eben, unter 1 mm auf 2 m' },
    lot: { g: 'raum', n: 'Zarge oder Gestell ins Lot nehmen', h: 0.25, normal: 'im Lot, 0,5 mm auf 2 m' },
    feuchte: { g: 'holz', n: 'Holzfeuchte messen', h: 0.25, normal: '8,4 %' },
    lineal: { g: 'holz', n: 'Lineal quer über die Fläche', h: 0.25, normal: 'unter 0,3 mm Luft' },
    tropfen: { g: 'holz', n: 'Wassertropfen auf alle Flächen setzen', h: 0.25, normal: 'perlt überall ab' },
    klopf: { g: 'holz', n: 'Oberfläche abklopfen', h: 0.25, normal: 'klingt überall satt' },
    mehl: { g: 'holz', n: 'Nach Löchern und Holzmehl suchen', h: 0.25, normal: 'nichts zu finden' },
    band: { g: 'holz', n: 'Klebeband über die Stelle, vier Wochen warten', h: 0.25, tage: 28, normal: 'Klebeband unversehrt' },
    diag: { g: 'bau', n: 'Diagonalen messen', h: 0.25, normal: 'gleich lang, auf 1 mm' },
    fugen: { g: 'bau', n: 'An jeder Verbindung ziehen', h: 0.25, normal: 'alle fest' },
    leimprobe: { g: 'bau', n: 'Alten Leim mit warmem Wasser betupfen', h: 0.25, normal: 'kein loser Leim zu sehen' },
    unten: { g: 'bau', n: 'Von unten und hinten anschauen', h: 0.25, normal: 'nichts auffällig, massive Teile können arbeiten' },
    beschlag: { g: 'bau', n: 'Bänder und Schrauben prüfen', h: 0.25, normal: 'alle Schrauben greifen' },
    kreide: { g: 'lauf', n: 'Kanten mit Kreide einreiben, zumachen', h: 0.25, normal: 'die Kreide bleibt überall heil' },
    papier: { g: 'lauf', n: 'Papierstreifen in die Dichtung klemmen', h: 0.25, normal: 'klemmt rundum fest' },
    glasl: { g: 'lauf', n: 'Glasleiste abnehmen, Klötze ansehen', h: 0.5, normal: 'alle Klötze sitzen' },
    gehen: { g: 'lauf', n: 'Langsam darübergehen, jemand horcht unten', h: 0.25, normal: 'kein Geräusch' },
  };
  /** heilt: Prüfungen, die danach normal sind. spiel: Handgriff mit Vorgaben. */
  const MASSNAHME = {
    gleiter: { g: 'raum', n: 'Verstellbare Gleiter unter die Beine', h: 0.5, eur: 14, heilt: [] },
    feuchter: { g: 'raum', n: 'Luftbefeuchter aufstellen', h: 0.5, eur: 90, heilt: ['klima'] },
    nichts: { g: 'raum', n: 'Nichts machen und erklären, warum', h: 0.25, eur: 0, heilt: [] },
    zargeneu: { g: 'raum', n: 'Zarge lösen und neu ausrichten', h: 3, eur: 25, spiel: 'zarge', p: { breite: 811, art: 'buche' }, heilt: ['lot'] },
    beinab: { g: 'holz', n: 'Ein Bein kürzen', h: 0.5, eur: 0, heilt: [] },
    abhobeln: { g: 'holz', n: 'Fläche abrichten', h: 3, eur: 0, spiel: 'hobel', klinge: 'hobel', p: { was: 'Die Platte wird eben gehobelt.', art: 'eiche' }, heilt: ['lineal'] },
    allesoel: { g: 'holz', n: 'Rohe Seiten nachölen, wie die Oberseite', h: 1, eur: 18, spiel: 'oberfl', p: { gut: ['hartoel'], art: 'eiche', ess: 'Die Oberseite ist mit Hartöl behandelt.' }, heilt: ['tropfen', 'lineal'] },
    waerme: { g: 'holz', n: 'Mit Wärme behandeln, innen über 55 °C', h: 6, eur: 180, heilt: ['mehl', 'band'] },
    kitten: { g: 'holz', n: 'Löcher mit Wachs schließen', h: 0.5, eur: 6, heilt: [] },
    blase: { g: 'holz', n: 'Furnier aufschneiden, Leim hinein, pressen', h: 1.5, eur: 8, spiel: 'zwingen', p: { flach: true, art: 'nuss' }, heilt: ['klopf'] },
    fleck: { g: 'holz', n: 'Mit Politur und Ballen ausreiben', h: 0.5, eur: 9, heilt: ['tropfen'] },
    ganzab: { g: 'holz', n: 'Alles abschleifen und neu behandeln', h: 8, eur: 60, spiel: 'schleif', p: { ziel: 180, art: 'nuss', furnier: true, was: 'Das Stück ist furniert.' }, heilt: ['tropfen'] },
    traeufel: { g: 'bau', n: 'Holzleim in die lockeren Fugen träufeln', h: 0.5, eur: 3, heilt: [] },
    neuleim: { g: 'bau', n: 'Zerlegen, alten Leim abwaschen, neu verleimen', h: 3, eur: 12, spiel: 'zwingen', p: { b: 420, h: 440, art: 'buche' }, heilt: ['fugen', 'leimprobe'] },
    langloch: { g: 'bau', n: 'Schrauben heraus, Nutklötze einsetzen, Riss ausspänen', h: 3, eur: 24, heilt: ['unten'] },
    winkel: { g: 'bau', n: 'Metallwinkel anschrauben', h: 0.5, eur: 8, heilt: [] },
    loecher: { g: 'bau', n: 'Schraubenlöcher ausdübeln und neu bohren', h: 1, eur: 5, spiel: 'bohren', klinge: null, p: { n: 2, tiefe: 14, dicke: 19, art: 'fichte', was: 'Eingeleimte Holzdübel neu anbohren.' }, heilt: ['beschlag'] },
    treppkeil: { g: 'bau', n: 'Keile unter den Stufen neu einleimen', h: 3, eur: 15, heilt: ['gehen', 'unten'] },
    stellen: { g: 'lauf', n: 'Bänder einstellen', h: 0.5, eur: 0, spiel: 'einstellen', p: { art: 'fichte' }, heilt: ['kreide'] },
    kante: { g: 'lauf', n: 'Türkante an der Reibstelle abhobeln', h: 1, eur: 0, spiel: 'hobel', klinge: 'hobel', p: { was: 'Nur die Schlosskante.', art: 'eiche' }, heilt: ['kreide'] },
    siegel: { g: 'lauf', n: 'Rohe Türkanten versiegeln', h: 0.5, eur: 8, heilt: ['tropfen', 'feuchte'] },
    dichtung: { g: 'lauf', n: 'Dichtung rundum erneuern', h: 1, eur: 22, heilt: [] },
    klotz: { g: 'lauf', n: 'Scheibe neu verklotzen', h: 1.5, eur: 12, spiel: 'klotz', p: { band: 'links' }, heilt: ['glasl', 'papier', 'diag'] },
    lade: { g: 'lauf', n: 'Schublade einpassen und wachsen', h: 1, eur: 2, spiel: 'passen', klinge: 'hobel', p: { art: 'nuss' }, heilt: ['kreide'] },
  };

  const FALL = {
    wackeltisch: { stufe: 0, bild: 'tisch', holz: 'buche', n: 'Der Tisch wackelt', preis: 130, klage: 'Seit dem Umzug wackelt der Küchentisch. In der alten Wohnung stand er bombenfest. Sägen Sie einfach ein Bein ab.', b: { boden: 'fällt zur Außenwand hin um 7 mm auf 2 m' }, loes: ['gleiter'], warum: 'Der Tisch war gerade, der Boden nicht. Ein gekürztes Bein hätte genau an diesen einen Platz gepasst und nirgends sonst.' },
    stuhl: { stufe: 0, bild: 'hocker', holz: 'buche', n: 'Omas Hocker geht aus dem Leim', preis: 170, klage: 'Ich habe schon dreimal Leim hineinlaufen lassen. Nach zwei Wochen wackelt er wieder.', b: { fugen: 'drei Zapfen lassen sich herausziehen', leimprobe: 'braune Kruste, wird weich und klebt: alter Hautleim', feuchte: '7,6 %' }, loes: ['neuleim'], warum: 'Weißleim hält auf Holz, nicht auf einer Kruste aus altem Leim. Hautleim löst sich mit warmem Wasser, dann ist das Holz wieder frei und die neue Fuge hält.' },
    haengetuer: { stufe: 0, bild: 'schranktuer', holz: 'fichte', n: 'Die Schranktür hängt', preis: 120, klage: 'Die Tür schleift unten. Mein Schwager hat sie eingestellt, zwei Tage später hing sie wieder.', b: { kreide: 'unten an der Griffseite abgerieben', beschlag: 'am oberen Band drehen beide Schrauben durch' }, loes: ['loecher', 'stellen'], warum: 'Einstellen hilft nichts, wenn die Schrauben im Holz keinen Halt haben. Erst kommen eingeleimte Dübel in die ausgeleierten Löcher, danach wird eingestellt.' },
    wasserring: { stufe: 0, bild: 'sideboard', holz: 'nuss', n: 'Weißer Ring auf der Anrichte', preis: 110, klage: 'Die heiße Teekanne! Jetzt ist da ein weißer Ring. Muss das alles abgeschliffen werden?', b: { tropfen: 'perlt ab, der Ring sitzt nur oben in der Politur', klopf: 'klingt überall satt' }, loes: ['fleck'], warum: 'Ein weißer Fleck ist Feuchte in der Politur, ein schwarzer sitzt im Holz. Weiß lässt sich ausreiben. Abschleifen hätte bei dünnem Furnier leicht den Träger freigelegt.' },
    winterriss: { stufe: 1, bild: 'tisch', holz: 'eiche', n: 'Der Tisch reißt jeden Winter', preis: 340, klage: 'Der Riss in der Platte wurde schon zweimal verkittet. Im Sommer sieht man ihn kaum.', b: { klima: '22 °C, 29 % Luftfeuchte', feuchte: '6,1 %', unten: 'zwölf Schrauben sitzen fest durch die Zargen in der Platte' }, loes: ['langloch'], warum: 'Im trockenen Winter will die Platte schmaler werden. Die festen Schrauben halten sie auseinander, also gibt das Holz nach und reißt. Kitt hält gegen diese Kraft nicht. Mit Nutklötzen darf sie sich bewegen.' },
    schuessel: { stufe: 1, bild: 'tisch', holz: 'eiche', n: 'Die neue Platte wird zur Schüssel', preis: 290, klage: 'Ich habe die Tischplatte selbst geölt, drei Schichten! Jetzt biegt sie sich an den Rändern hoch.', b: { lineal: '4 mm hohl auf der Oberseite', tropfen: 'oben perlt er ab, an der Unterseite zieht er sofort ein', feuchte: 'oben 8,2 %, unten 10,9 %', klima: '21 °C, 58 % Luftfeuchte' }, loes: ['allesoel'], warum: 'Nur die Oberseite war geölt. Unten nimmt das rohe Holz Feuchte auf und wird breiter, die Platte wölbt sich. Beide Seiten müssen gleich behandelt sein. Hobeln hätte nur bis zum nächsten Wetterwechsel geholfen.' },
    holzwurm: { stufe: 1, bild: 'kommode', holz: 'kiefer', n: 'Löcher in der Kommode', preis: 380, klage: 'Vom Flohmarkt. Unter der Kommode liegt jeden Morgen etwas Helles wie Mehl.', b: { mehl: 'runde Löcher 1,5 mm, darunter kleine Häufchen aus frischem, hellem Mehl', band: 'drei Löcher im Klebeband', feuchte: '13,8 %' }, loes: ['waerme'], warum: 'Frisches helles Mehl heißt: die Larven leben und fressen. Zugekittet fressen sie weiter. Über 55 °C im Kern überlebt keine, ganz ohne Gift.' },
    wurmruhe: { stufe: 1, bild: 'schranktuer', holz: 'kiefer', n: 'Holzwurm im Bauernschrank?', preis: 150, klage: 'Der ganze Schrank ist voller Löcher! Ich will eine Behandlung, egal was es kostet.', b: { mehl: 'viele Löcher mit dunklen, staubigen Rändern, kein frisches Mehl', feuchte: '7,9 %' }, loes: ['nichts'], warum: 'Dunkle Ränder und kein frisches Mehl: die Käfer sind seit Jahrzehnten fort. Bei 8 % Holzfeuchte können sich Larven auch kaum entwickeln. Ehrlich sein kostet einen Auftrag und bringt den nächsten.' },
    sommertuer: { stufe: 1, bild: 'zimmertuer', holz: 'eiche', n: 'Die Badtür klemmt nur im Sommer', preis: 230, klage: 'Jeden Sommer klemmt sie. Voriges Jahr wurde sie abgehobelt, im Winter zieht es jetzt durch den Spalt, und im Juli klemmt sie trotzdem.', b: { klima: '24 °C, 71 % Luftfeuchte', feuchte: '13,2 %', kreide: 'an der Schlosskante oben abgerieben', tropfen: 'auf der Fläche perlt er ab, an der abgehobelten Kante und oben zieht er ein' }, loes: ['kante', 'siegel'], warum: 'Nach dem Hobeln blieb die Kante roh und saugt seither Feuchte. Etwas abnehmen und sofort versiegeln, oben und unten auch, dann bewegt sich die Tür viel weniger.' },
    geistertuer: { stufe: 1, bild: 'zimmertuer', holz: 'buche', n: 'Die Tür geht von allein auf', preis: 260, klage: 'Nachts geht die Schlafzimmertür von allein auf. Die Bänder sind schon ausgetauscht worden.', b: { lot: 'Bandseite hängt 6 mm auf 2 m ins Zimmer', boden: 'fällt um 2 mm auf 2 m' }, loes: ['zargeneu'], warum: 'Eine Tür rollt immer zum tiefsten Punkt. Steht die Bandseite nicht im Lot, liegt der bei offener Tür. Neue Bänder ändern daran nichts.' },
    fensterzug: { stufe: 2, bild: 'fenster', holz: 'kiefer', n: 'Das Fenster schleift und zieht', preis: 330, klage: 'Erst zog es, dann haben wir neue Dichtungen gekauft. Jetzt schleift der Flügel auch noch unten beim Griff.', b: { papier: 'unten auf der Griffseite lässt sich der Streifen leicht herausziehen', diag: 'Flügel: 5 mm Unterschied', glasl: 'der Tragklotz oben auf der Griffseite fehlt', kreide: 'unten auf der Griffseite abgerieben', beschlag: 'alle Schrauben greifen' }, loes: ['klotz', 'stellen'], warum: 'Ohne den oberen Klotz hängt der Flügel wie ein loses Rechteck. Die Scheibe muss ihn schräg abstützen. Erst verklotzen, dann einstellen, die Dichtung war in Ordnung.' },
    knarzstufe: { stufe: 2, bild: 'treppe', holz: 'buche', n: 'Die Treppe verrät jeden', preis: 310, klage: 'Stufe vier und sieben knarzen so laut, dass die Kinder nicht heimlich aufstehen können. Eigentlich praktisch.', b: { gehen: 'Stufe 4 und 7 knarzen hinten beim Auftreten', unten: 'hinter Stufe 4 und 7 sitzen die Keile locker', klima: '22 °C, 34 % Luftfeuchte', feuchte: '6,9 %' }, loes: ['treppkeil'], warum: 'In trockener Luft ist das Holz geschwunden, und die Keile haben Luft bekommen. Holz reibt auf Holz. Neu eingeleimte Keile schließen die Lücke.' },
    kuerschner: { stufe: 2, bild: 'sideboard', holz: 'nuss', n: 'Beulen im Furnier', preis: 280, klage: 'Neben dem Heizkörper wirft das Sideboard Blasen. Kann man die wegschleifen?', b: { klopf: 'an zwei Stellen klingt es hohl', klima: '25 °C, 28 % Luftfeuchte', feuchte: '5,8 %' }, loes: ['blase'], warum: 'Unter der Beule ist nur Luft, das Furnier hat sich gelöst. Mit der Faser aufschneiden, Leim hinein, pressen. Wegschleifen macht ein Loch. Und weg vom Heizkörper mit dem Möbel.' },
    schublade: { stufe: 0, bild: 'kommode', holz: 'nuss', n: 'Die Schublade klemmt', preis: 140, klage: 'Man muss mit beiden Händen ziehen, und dann fliegt einem alles entgegen.', b: { kreide: 'an beiden Seiten hinten abgerieben', feuchte: '9,6 %', diag: 'gleich lang, auf 1 mm' }, loes: ['lade'], warum: 'Es reibt nur an ein paar Stellen. Genau dort kommt etwas weg, der Rest bleibt, und dann hilft Kerzenwachs. Rundum abgehobelt würde sie wackeln.' },
  };
  function neuerFall(id) {
    const F = FALL[id];
    return { id: Math.random().toString(36).slice(2, 9), art: 'fall', fall: id, typ: F.bild, holz: F.holz, n: F.n, kunde: wahl(Daten.KUNDEN), preis: F.preis, frist: F.b.band ? 32 : 4, kosten: 0, a: {}, b: {}, taten: [], m: [], x: {} };
  }
  const GRUPPEN = { raum: 'Raum', holz: 'Holz', bau: 'Verbindungen', lauf: 'Bewegung' };
  window.Faelle = { PRUEFUNG, MASSNAHME, FALL, GRUPPEN, neuerFall };
})();
