/* Stutzig: die Aufträge für allein oder gemeinsam. Neue nur hinten anhängen, die Sterne hängen an der Nummer.
   figs [Figur, gespiegelt], zuege, laenge der Schere, wuchs (0 = wächst nicht), kiste (Geräte), nester [x, y] für die ganze Zeit,
   ziege: alle so viele Züge kommt sie ungefragt. ZIELE: Prozent für 1, 2 und 3 Sterne, gerechnet von test/auftraege.js. */
((welt) => {
  const AUFTRAEGE = [
    { name: 'Frau Kern', text: 'Ein Herz fürs Vorgartl. Mein Mann merkt sich den Hochzeitstag sonst nie.', figs: [['herz']], zuege: 8, wuchs: 0 },
    { name: 'Schwammerlsepp', text: 'Einen Pilz. Den findet dann wenigstens jeder.', figs: [['pilz']], zuege: 8, wuchs: 0 },
    { name: 'Tante Mizzi', text: 'Eine Katze. Die echte kratzt, die da soll nur schauen.', figs: [['katze']], zuege: 9, wuchs: 0.2 },
    { name: 'Bauer Loibl', text: 'Ein Huhn. Lebensgroß war gestern.', figs: [['huhn']], zuege: 10, wuchs: 0.3 },
    { name: 'Der Bademeister', text: 'Eine Ente. Meine Ziege stört dich eh nicht, oder?', figs: [['ente', 1]], zuege: 10, wuchs: 0.3, ziege: 4 },
    { name: 'Wirt zum Durst', text: 'Ein Bierkrug, und die Schablone vom Brauer liegt bei.', figs: [['krug']], zuege: 9, kiste: { schablone: 2 } },
    { name: 'Oma Resi', text: 'Einen Hasen. Zu Ostern hat ihn wer gegessen.', figs: [['hase']], zuege: 10 },
    { name: 'Vogelwart Finker', text: 'Eine Eule. In der Hecke wird gebrütet, da schneidest mir nicht hin.', figs: [['eule']], zuege: 10, nester: [[24, 22], [84, 84]] },
    { name: 'Die Kaiserin', text: 'Eine Krone. Mit der Motorsäge, wir haben nicht ewig Zeit.', figs: [['krone']], zuege: 7, kiste: { saege: 3 } },
    { name: 'Kindergarten', text: 'Ein Elefant! Nein, ein Elefant! Ja, ein Elefant!', figs: [['elefant']], zuege: 12 },
    { name: 'Herr und Frau Zank', text: 'Er will eine Katze, sie einen Hasen. Macht beide halbwegs glücklich.', figs: [['katze'], ['hase', 1]], zuege: 10, wuchs: 0.3 },
    { name: 'Señor Stachl', text: 'Ein Kaktus, bitte. Gießen musst du ihn trotzdem.', figs: [['kaktus']], zuege: 11, wuchs: 0.6 },
    { name: 'Zwergenverein', text: 'Ein Zwerg. Mit kurzer Schere, das ist bei uns Brauch.', figs: [['zwerg']], zuege: 14, laenge: 30 },
    { name: 'Teestube Zugig', text: 'Eine Teekanne. Der Henkel braucht ein Loch, sonst greift keiner hin.', figs: [['teekanne']], zuege: 12, kiste: { schablone: 1 } },
    { name: 'Schloss am See', text: 'Einen Schwan, bitte mit Hals.', figs: [['schwan']], zuege: 12 },
    { name: 'Ziegenhof Meck', text: 'Eine Schnecke. Die Ziegen helfen mit, ob du willst oder nicht.', figs: [['schnecke', 1]], zuege: 12, ziege: 3, kiste: { ziege: 1 } },
    { name: 'Gärtnerei Tropf', text: 'Eine Gießkanne. Unser Dünger wirkt, du wirst es merken.', figs: [['kanne', 1]], zuege: 13, wuchs: 1.1 },
    { name: 'Museum für Altes', text: 'Ein Dino. Bitte nur, was wissenschaftlich gesichert ist.', figs: [['dino']], zuege: 13 },
    { name: 'Fischer Blasi', text: 'Einen Wal. Im Teich war er dreimal so groß.', figs: [['wal', 1]], zuege: 13, kiste: { saege: 1 } },
    { name: 'Zwei Schwestern', text: 'Pilz oder Herz, wir einigen uns nie. Mach was dazwischen.', figs: [['pilz'], ['herz']], zuege: 10, kiste: { schablone: 1 } },
    { name: 'Brutgebiet Süd', text: 'Ein Huhn, aber es brüten schon drei andere drin.', figs: [['huhn', 1]], zuege: 12, nester: [[24, 20], [84, 58], [58, 94]] },
    { name: 'Hofrat Eilig', text: 'Ein Elefant in sechs Zügen. Zeit ist Geld.', figs: [['elefant', 1]], zuege: 6, laenge: 75, kiste: { saege: 1, schablone: 1, ziege: 1 } },
    { name: 'Dschungelbad', text: 'Ein Dino mitten im Wildwuchs, und die Ziege ist wieder los.', figs: [['dino', 1]], zuege: 15, wuchs: 1.1, ziege: 5, kiste: { schablone: 1 } },
    { name: 'Weltausstellung', text: 'Den schönsten Schwan aller Zeiten. Kein Druck.', figs: [['schwan', 1]], zuege: 18, laenge: 38, wuchs: 0.8, nester: [[86, 18]], kiste: { schablone: 2 } },
  ];
  const ZIELE = [[44,58,68], [39,51,60], [41,54,63], [46,60,71], [40,51,61], [49,63,75], [46,60,71], [26,34,40], [40,51,61], [41,54,63], [40,51,61], [35,45,53], [48,62,74], [50,66,77], [43,56,66], [41,53,63], [37,48,57], [47,61,72], [38,50,59], [43,56,66], [42,55,64], [44,57,67], [49,64,75], [40,51,61]];
  const LEUTE = ['Frau Holunder', 'Herr Grünzweig', 'Opa Rechen', 'Familie Laubfrosch', 'Die Nachbarin', 'Pfarrer Buchs', 'Doktor Moos'];
  /** Der Auftrag des Tages: für alle gleich, aus dem Datum gewürfelt. */
  function heute(R, F, d = new Date()) {
    const tag = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(), w = R.wuerfler(tag * 7919), aus = (l) => l[Math.floor(w() * l.length)], id = aus(Object.keys(F.FIGUREN)), fig = F.FIGUREN[id];
    const A = { nr: 'tag' + tag, name: aus(LEUTE), text: `Heute hätte ich gern das hier: ${fig.name}. Morgen will ich wieder was anderes.`, figs: [[id, w() < 0.5 ? 1 : 0]], zuege: 10 + Math.floor(w() * 4), wuchs: aus([0.3, 0.5, 0.8]), kiste: {}, saat: tag };
    A.kiste[aus(['schablone', 'saege', 'ziege'])] = 1; if (w() < 0.35) A.ziege = 4; if (w() < 0.35) A.nester = [[aus([12, 88]), aus([20, 95])]];
    A.ziel = [40, 55, 70]; return A;
  }
  const A = { AUFTRAEGE, ZIELE, heute, ziel: (i) => ZIELE[i] || [40, 55, 70] };
  if (typeof module !== 'undefined') module.exports = A; else welt.Auftraege = A;
})(this);
