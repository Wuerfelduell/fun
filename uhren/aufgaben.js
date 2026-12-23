/* Die Kundenuhren. Erzeugt mit test/aufgaben.js, ziel = wenigste Teile, die die Suche gefunden hat.
   Die Sterne hängen an der Nummer: neue Uhren nur hinten anhängen. */
(function (root) {
  const A = [
    { kunde: 'Frau Huber', wort: 'Steht seit Ostern.', art: 'tasche', feder: 48, schrauben: [29, 33], komp: [[38, 'glocke', 1]], rad: 0, ziel: 3 },
    { kunde: 'Herr Kuchta', wort: 'Die Sonne geht nicht auf.', art: 'kuckuck', feder: 55, schrauben: [9, 38], komp: [[39, 'sonne', 1]], rad: 0, ziel: 3 },
    { kunde: 'Die Mesnerin', wort: 'Der Zeiger schläft in der Predigt.', art: 'turm', feder: 36, schrauben: [17, 27], komp: [[63, 'sekunde', 1]], rad: 0, ziel: 3 },
    { kunde: 'Onkel Ferdl', wort: 'Bitte bis zum Mittagessen.', art: 'tasche', feder: 48, schrauben: [28, 24, 44, 16], komp: [[14, 'sekunde', -1]], rad: 0, ziel: 4 },
    { kunde: 'Familie Gockel', wort: 'Seit Wochen verschlafen alle.', art: 'kuckuck', feder: 55, schrauben: [39, 60, 2, 56], komp: [[8, 'hahn', 1]], rad: 0, ziel: 5 },
    { kunde: 'Der Türmer', wort: 'Datum und Glocke streiten.', art: 'turm', feder: 36, schrauben: [6, 14, 15, 16], komp: [[19, 'glocke', 1], [20, 'datum', -1]], rad: 0, ziel: 5 },
    { kunde: 'Oma Resi', wort: 'Ein Erbstück. Nicht fallen lassen!', art: 'tasche', feder: 48, schrauben: [18, 28, 11, 37], komp: [[32, 'sonne', 1], [17, 'kuckuck', 1]], rad: 0, ziel: 6 },
    { kunde: 'Herr Specht', wort: 'Der Kuckuck von nebenan lacht schon.', art: 'kuckuck', feder: 55, schrauben: [10, 36, 44, 64], komp: [[37, 'sekunde', -1], [16, 'sonne', -1]], rad: 0, ziel: 5 },
    { kunde: 'Pfarrer Lang', wort: 'Der Hahn soll zum Läuten krähen.', art: 'turm', feder: 36, schrauben: [4, 58, 9, 13, 10], komp: [[61, 'glocke', -1], [2, 'hahn', -1]], rad: 1, ziel: 4 },
    { kunde: 'Die Schaffnerin', wort: 'Auf die Sekunde, sonst fährt er ab.', art: 'tasche', feder: 48, schrauben: [35, 4, 57, 38, 18], komp: [[20, 'sekunde', -1], [3, 'sonne', -1]], rad: 1, ziel: 6 },
    { kunde: 'Wirt Poldi', wort: 'Damit ich weiß, wann Sperrstund ist.', art: 'kuckuck', feder: 55, schrauben: [32, 30, 62, 54, 63, 45, 48, 51], komp: [[34, 'datum', 1], [14, 'sonne', -1]], rad: 1, ziel: 6 },
    { kunde: 'Der Bürgermeister', wort: 'Es kommt die Zeitung, also schnell.', art: 'turm', feder: 36, schrauben: [41, 62, 47, 23, 8, 21, 18, 60], komp: [[9, 'herz', -1], [59, 'glocke', -1]], rad: 1, ziel: 6 },
    { kunde: 'Tante Mizzi', wort: 'Spielt nur noch traurige Lieder.', art: 'tasche', feder: 48, schrauben: [36, 16, 56, 40, 44, 39, 30, 2], komp: [[14, 'herz', 1], [11, 'kuckuck', 1]], rad: 1, ziel: 6 },
    { kunde: 'Herr Waldkauz', wort: 'Er ruft bei Vollmond zu spät.', art: 'kuckuck', feder: 55, schrauben: [37, 52, 57, 53, 2, 61], komp: [[11, 'mond', 1], [33, 'kuckuck', -1], [32, 'sekunde', 1]], rad: 1, ziel: 6 },
    { kunde: 'Das Stadttheater', wort: 'Die Sonne bitte erst im dritten Akt.', art: 'turm', feder: 36, schrauben: [32, 5, 41, 47, 11, 53], komp: [[58, 'glocke', -1], [46, 'sonne', -1], [4, 'herz', -1]], rad: 1, ziel: 8 },
    { kunde: 'Frau Doktor', wort: 'Zum Pulszählen.', art: 'tasche', feder: 48, schrauben: [37, 35, 47, 42, 44, 53, 50, 61, 14], komp: [[30, 'herz', -1], [16, 'sonne', 1], [7, 'sekunde', 1]], rad: 2, ziel: 7 },
    { kunde: 'Der Wecker-Franz', wort: 'Drei Reparaturen, keine hat gehalten.', art: 'kuckuck', feder: 55, schrauben: [32, 37, 36, 63, 34, 56, 49, 31, 15], komp: [[9, 'datum', -1], [58, 'kuckuck', -1], [24, 'sonne', -1]], rad: 2, ziel: 7 },
    { kunde: 'Kloster Sankt Still', wort: 'Einmal am Tag ist laut erlaubt.', art: 'turm', feder: 36, schrauben: [37, 27, 11, 44, 25, 31, 33, 17, 62], komp: [[4, 'kuckuck', 1], [0, 'hahn', -1], [64, 'glocke', 1]], rad: 2, ziel: 7 },
    { kunde: 'Die Musiklehrerin', wort: 'Bitte im Takt.', art: 'tasche', feder: 48, schrauben: [53, 28, 56, 54, 26, 43, 3, 29, 45, 51, 10, 19], komp: [[16, 'datum', 1], [32, 'kuckuck', -1], [12, 'herz', -1]], rad: 1, ziel: 8 },
    { kunde: 'Hütte am Joch', wort: 'Hat eine Lawine überlebt.', art: 'kuckuck', feder: 55, schrauben: [61, 28, 11, 36, 35, 56, 64, 22, 26, 44, 42, 45], komp: [[10, 'kuckuck', 1], [21, 'sonne', 1], [37, 'herz', 1]], rad: 1, ziel: 8 },
    { kunde: 'Der Zirkus', wort: 'Alles auf einmal, wie immer.', art: 'turm', feder: 36, schrauben: [53, 12, 49, 10, 44, 13, 21, 47, 6], komp: [[9, 'hahn', 1], [58, 'glocke', 1], [39, 'sonne', 1], [5, 'kuckuck', -1]], rad: 2, ziel: 10 },
    { kunde: "Käpt'n Molnar", wort: 'Stammt aus einem Schiff ohne Schiff.', art: 'tasche', feder: 48, schrauben: [57, 36, 3, 17, 46, 39, 30, 29, 44], komp: [[9, 'datum', 1], [18, 'herz', 1], [7, 'glocke', 1], [51, 'hahn', -1]], rad: 2, ziel: 9 },
    { kunde: 'Frau Tausendschön', wort: 'Der Kuckuck ist mein Verlobter.', art: 'kuckuck', feder: 55, schrauben: [9, 56, 23, 44, 3, 64, 51, 25, 29], komp: [[22, 'kuckuck', -1], [2, 'hahn', 1], [20, 'mond', -1], [18, 'glocke', 1]], rad: 2, ziel: 8 },
    { kunde: 'Sternwarte Süd', wort: 'Mond und Sonne nie vertauschen.', art: 'turm', feder: 36, schrauben: [49, 31, 33, 1, 30, 18, 34, 25, 5, 17, 48, 28], komp: [[0, 'mond', 1], [46, 'sonne', 1], [19, 'hahn', 1], [60, 'glocke', 1]], rad: 2, ziel: 10 },
    { kunde: 'Baron Pendel', wort: 'Geld spielt keine Rolle. Zeit schon.', art: 'tasche', feder: 48, schrauben: [2, 55, 21, 22, 24, 53, 54, 41, 14, 62, 30, 28], komp: [[23, 'kuckuck', 1], [4, 'hahn', -1], [19, 'mond', 1], [27, 'glocke', 1]], rad: 2, ziel: 10 },
    { kunde: 'Das Uhrenmuseum', wort: 'Bitte nichts dazuerfinden.', art: 'kuckuck', feder: 55, schrauben: [62, 24, 36, 28, 44, 40, 54, 51, 52, 64], komp: [[14, 'datum', 1], [25, 'glocke', -1], [11, 'mond', -1], [58, 'sekunde', -1], [2, 'sonne', -1]], rad: 2, ziel: 10 },
    { kunde: 'Der Nachtwächter', wort: 'Ich hab ja Zeit.', art: 'turm', feder: 36, schrauben: [7, 22, 24, 51, 16, 52, 11, 62, 14, 28], komp: [[61, 'glocke', -1], [64, 'sekunde', 1], [46, 'hahn', 1], [26, 'mond', -1], [2, 'kuckuck', 1]], rad: 2, ziel: 10 },
    { kunde: 'Die Erfinderin', wort: 'Den Plan habe ich gegessen.', art: 'tasche', feder: 48, schrauben: [42, 30, 56, 36, 9, 57, 50, 32, 15, 63], komp: [[23, 'glocke', -1], [8, 'hahn', 1], [38, 'sonne', 1], [4, 'datum', 1], [20, 'sekunde', -1]], rad: 2, ziel: 10 },
    { kunde: 'Graf Zahn', wort: 'An dem Werk sind vier Meister zerbrochen.', art: 'kuckuck', feder: 55, schrauben: [4, 56, 62, 58, 23, 3, 27, 60, 29, 11, 47, 16, 53], komp: [[22, 'hahn', 1], [52, 'mond', 1], [18, 'herz', -1], [33, 'sonne', -1], [2, 'datum', 1]], rad: 3, ziel: 11 },
    { kunde: 'Der alte Meister', wort: 'Zeig, was du gelernt hast.', art: 'turm', feder: 36, schrauben: [58, 13, 55, 50, 7, 56, 11, 19, 54, 29, 27, 35, 37], komp: [[20, 'herz', 1], [6, 'datum', 1], [18, 'sekunde', -1], [64, 'sonne', 1], [52, 'mond', -1]], rad: 3, ziel: 12 },
  ];
  if (typeof module !== 'undefined') module.exports = A; else root.AUFGABEN = A;
})(typeof self !== 'undefined' ? self : this);
