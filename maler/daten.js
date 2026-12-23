/* Aufträge, Untergründe, Geräte, Handbuch. Was eine Wand hat, steht in GRUND; der Kunde weiß davon meist nichts. */
(() => {
  // kreidet: Farbe oder Putz staubt ab. saugt: 0 bis 1. glatt: Glanz, auf dem nichts hält. fleck: schlägt durch. nass: Stunden, bis die Wand trocken ist
  const GRUND = {
    gesund: { saugt: 0.35, kreidet: 0.05, haftet: 1 },
    putz: { saugt: 0.9, kreidet: 0.1, haftet: 1 },
    staub: { saugt: 0.7, kreidet: 0.35, haftet: 0.8 },
    leim: { saugt: 0.8, kreidet: 0.95, haftet: 0.4 },
    latex: { saugt: 0, kreidet: 0, glatt: 1, haftet: 1 },
    nikotin: { saugt: 0.35, kreidet: 0.05, haftet: 1, fleck: 'nikotin' },
    wasser: { saugt: 0.5, kreidet: 0.05, haftet: 1, fleck: 'wasser', nass: 62 },
    schimmel: { saugt: 0.5, kreidet: 0.05, haftet: 1, fleck: 'schimmel' },
    altlack: { saugt: 0, kreidet: 0, glatt: 1, haftet: 1 },
  };
  /* ziel: der Reihe nach, was am Ende an der Wand sein soll.
     farbe: { art, ton }, streifen: { art, ton, cm: [[unten, oben]] }, tapete: { art, muster, sorte }, walze: { art, muster, ton }, lack: { art, ton } */
  const AUFTRAG = [
    { id: 'kind', ab: 0, wer: 'Familie Hofbauer', titel: 'Kinderzimmer', szene: 'fenster', grund: 'gesund', start: 'weiss', loecher: 4, risse: 0, ziel: [{ art: 'farbe', ton: 'marille' }], tage: 4, preis: 520, wunsch: 'Der Kleine will ‚so wie Marmelade‘. Von den alten Regalen sind ein paar Löcher da.' },
    { id: 'wg', ab: 0, wer: 'WG Neubaugasse', titel: 'Zimmer zurückgeben', szene: 'tuer', grund: 'gesund', start: 'zwetschke', loecher: 11, risse: 0, ziel: [{ art: 'farbe', ton: 'weiss' }], tage: 4, preis: 560, wunsch: 'Einmal weiß drüber, dann sieht der Vermieter nichts. Einmal reicht sicher, oder?' },
    { id: 'kueche', ab: 0, wer: 'Herr Pospisil', titel: 'Küche', szene: 'zwei', grund: 'latex', start: 'vanille', loecher: 3, risse: 0, ziel: [{ art: 'farbe', ton: 'salbei' }], tage: 5, preis: 640, wunsch: 'Die Wand war immer schön abwaschbar. Jetzt soll sie grün werden, aber dezent.' },
    { id: 'neubau', ab: 1, wer: 'Frau Yıldız', titel: 'Neubau, erstes Zimmer', szene: 'wand', grund: 'putz', start: 'weiss', loecher: 0, risse: 1, ziel: [{ art: 'farbe', ton: 'himmel' }], tage: 5, preis: 610, wunsch: 'Der Verputzer ist seit Wochen fertig, da war noch keine Farbe drauf. Bitte gleichmäßig, ich habe Seitenlicht.' },
    { id: 'beisl', ab: 1, wer: 'Beisl „Zum letzten Achterl“', titel: 'Gaststube', szene: 'fenster', grund: 'nikotin', start: 'weiss', loecher: 5, risse: 1, ziel: [{ art: 'farbe', ton: 'weiss' }], tage: 5, preis: 780, wunsch: 'Vierzig Jahre hat hier jeder geraucht. Letztes Mal war sie nach einer Woche wieder gelb.' },
    { id: 'oma', ab: 2, wer: 'Frau Swoboda, 84', titel: 'Altbau, Kabinett', szene: 'fenster', grund: 'leim', start: 'veltliner', loecher: 2, risse: 2, ziel: [{ art: 'farbe', ton: 'vanille' }], tage: 6, preis: 820, wunsch: 'Mein Mann hat 1961 gemalt, seither nie wieder. Hält noch pfenniggut!' },
    { id: 'cafe', ab: 2, wer: 'Café Schlagobers', titel: 'Streifen im Café', szene: 'tuer', grund: 'gesund', start: 'vanille', loecher: 3, risse: 0, ziel: [{ art: 'farbe', ton: 'vanille' }, { art: 'streifen', ton: 'ziegel', cm: [[90, 130]] }], tage: 5, preis: 890, wunsch: 'Vanille, und rundum ein Streifen von 90 bis 130 Zentimeter Höhe. Schnurgerade bitte.' },
    { id: 'traude', ab: 3, wer: 'Neffe von Tante Traude', titel: 'Tapete raus, Farbe rein', szene: 'fenster', grund: 'staub', start: 'vanille', alt: 'kreise', loecher: 6, risse: 2, ziel: [{ art: 'farbe', ton: 'donau' }], tage: 6, preis: 980, wunsch: 'Die Tapete ist von 1974. Bitte weg damit, bevor sie wieder modern wird.' },
    { id: 'rohr', ab: 3, wer: 'Hausverwaltung Nagl', titel: 'Nach dem Rohrbruch', szene: 'zwei', grund: 'wasser', start: 'weiss', loecher: 1, risse: 1, ziel: [{ art: 'farbe', ton: 'weiss' }], tage: 8, preis: 860, wunsch: 'Rohr ist repariert, war erst vorgestern. Der Fleck muss weg.' },
    { id: 'limo', ab: 3, wer: 'Herr Conti', titel: 'Streifen in der Speis', szene: 'wand', grund: 'putz', start: 'weiss', loecher: 2, risse: 0, ziel: [{ art: 'tapete', muster: 'strich', sorte: 'vlies' }], tage: 5, preis: 760, wunsch: 'Zitronen waren aus. Also Streifen. Auf der Rolle steht: Vlies, Kleister auf die Wand, ansatzfrei.' },
    { id: 'kommode', ab: 4, wer: 'Frau Dr. Lindner', titel: 'Kommode lackieren', szene: 'kommode', grund: 'altlack', start: 'maroni', loecher: 2, risse: 0, ziel: [{ art: 'lack', ton: 'taube' }], tage: 6, preis: 690, wunsch: 'Ein Erbstück, glänzt wie eine Speckschwarte. Bitte wie neu, ohne Tropfen.' },
    { id: 'schlaf', ab: 4, wer: 'Ehepaar Reiter', titel: 'Schlafzimmer mit Fleck', szene: 'fenster', grund: 'schimmel', start: 'weiss', loecher: 2, risse: 0, ziel: [{ art: 'farbe', ton: 'flieder' }], tage: 6, preis: 840, wunsch: 'Hinterm Kasten war es schwarz. Wir haben schon zweimal drübergemalt. Gelüftet wird eh, im Sommer.' },
    { id: 'palme', ab: 5, wer: 'Boutique Palmira', titel: 'Palmenhaus', szene: 'tuer', grund: 'staub', start: 'himbeer', loecher: 5, risse: 1, ziel: [{ art: 'tapete', muster: 'farn', sorte: 'vlies' }], tage: 6, preis: 1240, wunsch: 'Vliestapete, 64 Zentimeter Rapport, gerader Ansatz. Die Palmen müssen zusammenpassen!' },
    { id: 'salon', ab: 5, wer: 'Friseur Haarakiri', titel: 'Salon mit Musterwalze', szene: 'wand', grund: 'gesund', start: 'weiss', loecher: 3, risse: 0, ziel: [{ art: 'farbe', ton: 'mitternacht' }, { art: 'walze', ton: 'dotter', muster: 'faecher' }], tage: 6, preis: 1180, wunsch: 'Dunkelblau, und darauf mit der Musterwalze Fächer in Gold. Meine Oma hatte das auch.' },
    { id: 'bar', ab: 6, wer: 'Bar Sperrstunde', titel: 'Zwei Streifen', szene: 'zwei', grund: 'nikotin', start: 'ziegel', loecher: 6, risse: 1, ziel: [{ art: 'farbe', ton: 'kernoel' }, { art: 'streifen', ton: 'dotter', cm: [[60, 80], [100, 110]] }], tage: 7, preis: 1390, wunsch: 'Kernölgrün. Zwei gelbe Streifen: 60 bis 80 und 100 bis 110. Geraucht wird jetzt draußen.' },
    { id: 'hotel', ab: 7, wer: 'Hotel Kaiserschmarrn', titel: 'Suite mit Kranichen', szene: 'fenster', grund: 'leim', start: 'salbei', loecher: 3, risse: 2, ziel: [{ art: 'tapete', muster: 'kranich', sorte: 'papier' }], tage: 8, preis: 1690, wunsch: 'Papiertapete, 64 Zentimeter Rapport, versetzter Ansatz, 10 Minuten Weichzeit. Der Direktor misst nach.' },
    { id: 'altbau', ab: 7, wer: 'Architektin Baumann', titel: 'Salon im Altbau', szene: 'tuer', grund: 'staub', start: 'taube', alt: 'strich', loecher: 8, risse: 3, ziel: [{ art: 'farbe', ton: 'salbei' }, { art: 'walze', ton: 'vanille', muster: 'ranke' }], tage: 8, preis: 1720, wunsch: 'Alte Tapete runter, Salbei drauf, Ranken in Vanille darüber. Ansätze sehe ich sofort.' },
  ];
  // Danach kommen neue Kunden aus dem Zufall
  const LEUTE = ['Familie Gruber', 'Frau Novak', 'Herr Öztürk', 'Zahnarzt Dr. Bohrn', 'Kindergarten Regenbogen', 'Buchhandlung Eselsohr', 'Herr Magister Wimmer', 'Fahrschule Bremsweg', 'Frau Kovács', 'Tanzschule Zwetschgenknödel', 'Pension Alpenblick', 'Musiker im dritten Stock'];
  const RAUM = ['Wohnzimmer', 'Vorzimmer', 'Arbeitszimmer', 'Esszimmer', 'Warteraum', 'Stiegenhaus', 'Gästezimmer'];
  const SPRUCH = { gesund: 'Die Wand ist brav, hat nie jemandem etwas getan.', putz: 'Da war noch nie Farbe drauf.', staub: 'Beim Anlehnen wird das Sakko immer hell.', leim: 'Gemalt hat noch der Urgroßvater.', latex: 'Man konnte sogar Ketchup abwischen.', nikotin: 'Der Vormieter hat gern Zigarren geraucht.', wasser: 'Oben ist die Waschmaschine ausgelaufen, diese Woche.', schimmel: 'Hinter dem Kasten riecht es komisch.' };

  const GERAET = {
    rolle: { name: 'Breite Rolle', preis: 170, ton: 'marille', text: '88 statt 60 Zentimeter breit. Weniger Bahnen, weniger Ansätze.' },
    schleifer: { name: 'Schleifgiraffe', preis: 260, ton: 'ziegel', text: 'Schleift doppelt so schnell und auf größerer Fläche.' },
    messer: { name: 'Farbmessgerät', preis: 320, ton: 'flieder', text: 'Zeigt beim Föhnen, wie weit deine Farbe von der Vorlage weg ist.' },
    feuchte: { name: 'Feuchtemesser', preis: 90, ton: 'himmel', text: 'Misst, wie nass eine Wand innen noch ist.' },
    laser: { name: 'Kreuzlinienlaser', preis: 190, ton: 'himbeer', text: 'Linien sind von selbst in Waage.' },
    trockner: { name: 'Bautrockner', preis: 380, ton: 'donau', text: 'Nasse Wände trocknen dreimal so schnell.' },
    dampf: { name: 'Dampftapetenlöser', preis: 140, ton: 'taube', text: 'Alte Tapeten sind sofort weich, es reißt weniger.' },
    bus: { name: 'Zweiter Bus', preis: 900, ton: 'dotter', text: 'Drei Baustellen gleichzeitig statt zwei.' },
  };

  const BUCH = [
    ['Welche Wand habe ich da?', 'Wischprobe: Bleibt Farbe an der Hand, kreidet die Wand. Ist es nur Staub, bindet ihn Tiefgrund. Wird es mit Wasser ein weißer Brei, ist es Leimfarbe: Die muss ganz herunter. Klebebandprobe: Bleiben Blättchen am Band, trägt der alte Anstrich nichts Neues. Wasserprobe: Wird die Wand sofort dunkel, saugt sie stark. Perlt das Wasser ab, ist sie dicht und glatt.'],
    ['Grundierungen', 'Tiefgrund festigt und bremst das Saugen, er ist durchsichtig und trocknet etwa 12 Stunden. Sperrgrund hält Nikotin und Wasserränder zurück, die sich sonst im Wasser der neuen Farbe lösen und nach oben wandern, etwa 6 Stunden. Haftgrund hält auf Glattem, das vorher matt geschliffen wurde, etwa 6 Stunden. Sperrgrund und Haftgrund sind weiß.'],
    ['Farbe mischen', 'Pasten schlucken Licht. Jede weitere macht dunkler und stumpfer, deshalb mit so wenigen Tönen wie möglich auskommen. Schwarz nur spritzerweise. Nass wirkt der Ton dunkler, verglichen wird immer trocken. Ein Abstand unter 2 fällt fast niemandem auf, über 5 sieht ihn jeder. Wer nachmischen muss, trifft den alten Ton selten genau, also lieber genug anrühren: rund 1,2 Liter je Anstrich für so eine Wand.'],
    ['Streichen', 'Zuerst Ränder mit dem Pinsel, dann gleich die Fläche mit der Rolle, nass in nass. Trifft frische Farbe auf eine Kante, die schon angezogen hat, bleibt ein Ansatz sichtbar. Auf stark saugenden Wänden geht das in Sekunden. Zu viel Farbe läuft, ein frischer Läufer lässt sich noch ausrollen. Vor dem zweiten Anstrich 4 bis 6 Stunden trocknen lassen. Reines Gelb, Rot und Rosa decken schlecht.'],
    ['Abkleben', 'Band nur kleben ist zu wenig, erst angedrückt ist es dicht. Abziehen, solange die Farbe noch nicht durchgetrocknet ist, flach zurück und nicht zu schnell. Auf hartem Lack und trockener Farbe reißt die Kante mit.'],
    ['Löcher und Risse', 'Spachtelmasse schwindet beim Trocknen. Tiefe Löcher brauchen zwei Gänge. Danach schleifen, bei Licht von der Seite. Gespachtelte Stellen saugen anders als der Rest.'],
    ['Tapezieren', 'Eine Bahn ist hier 106 Zentimeter breit, eine Rolle 10,05 Meter lang. Der Rapport ist der Abstand, nach dem sich das Muster wiederholt. Bei geradem Ansatz sitzt es auf jeder Bahn gleich hoch, bei versetztem auf jeder zweiten um den halben Rapport tiefer. Deshalb länger zuschneiden als die Wand hoch ist. Vlies: Kleister auf die Wand, keine Weichzeit. Papier: Kleister auf die Bahn, rund 10 Minuten weichen lassen, jede Bahn gleich lang. Sonst dehnt sie sich an der Wand weiter und wirft Blasen. Nach dem Kleben 12 bis 24 Stunden trocknen lassen.'],
    ['Schimmel', 'Bis etwa einen halben Quadratmeter darf man selbst ran, mit Brille, Handschuhen und Maske. 70- bis 80-prozentiger Alkohol, gut lüften, keine offene Flamme. Essig hilft auf Putz nicht. Farbe darüber ist keine Lösung: Ohne trockene Wand kommt er wieder. Oft steht ein Kasten zu nah an der kalten Außenwand.'],
    ['Lackieren', 'Alten Lack matt schleifen, Haftgrund, dann zwei dünne Schichten. Lack läuft viel leichter als Wandfarbe. Zwischen den Schichten über Nacht trocknen lassen.'],
  ];
  window.Daten = { GRUND, AUFTRAG, LEUTE, RAUM, SPRUCH, GERAET, BUCH };
})();
