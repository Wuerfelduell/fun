/* Die 24 Nachtschichten. Bestellung: „2 semmel gold“ = zwei goldbraune Semmeln. gold, resch oder egal.
   Neue nur hinten anhängen, die Sterne hängen an der Nummer. Die Zahl der Züge steht in ZUEGE, errechnet mit test/naechte.js, die ersten acht haben einen Zug Luft dazu. */
(() => {
  const N = [
    ['Der erste Ofen', 'stein', '3 semmel egal, 2 semmel gold', 'Die Wirtin', 'Fünf Semmeln fürs Frühstück. Hauptsache, sie sind nicht schwarz.'],
    ['Laib und Seele', 'stein', '2 laib gold, 3 semmel gold', 'Der Pfarrer', 'Zwei schöne Laibe für den Altar, Semmeln für danach.'],
    ['Resche Typen', 'stein', '3 semmel resch, 2 laib gold, 1 laib resch', 'Der Feuerwehrhauptmann', 'Resch, bitte. Mit Rauch kennen wir uns aus.'],
    ['Lange Leitung', 'stein', '3 wecken gold, 2 semmel resch, 1 wecken resch', 'Die Telefonistin', 'Ich nehm was Langes, ich hab Zeit.'],
    ['Um die Ecke', 'eck', '3 semmel gold, 2 laib gold, 2 wecken gold', 'Der Taxler', 'Stell es mir an die Ecke, ich halte kurz.'],
    ['Sonntagszopf', 'eck', '3 striezel gold, 2 semmel resch, 2 laib gold', 'Oma Hilda', 'Der Striezel muss glänzen wie mein Bub im Anzug.'],
    ['Ziegelei', 'eck', '3 kasten gold, 3 semmel gold, 1 laib resch', 'Der Maurer', 'Das Kastenbrot darf ruhig tragend sein.'],
    ['Wem der Germ auskam', 'stein', '3 bombe gold, 3 semmel gold, 1 wecken gold', 'Der Lehrling', 'Ich hab beim Germ ein Komma vergessen.'],
    ['Zwischen zwei Feuern', 'zwei', '4 semmel gold, 2 wecken resch, 2 laib gold', 'Der Scheidungsanwalt', 'Halbe-halbe, wie immer.'],
    ['Goldene Mitte', 'zwei', '3 striezel gold, 3 laib gold, 2 semmel resch', 'Der Bürgermeister', 'Bitte nichts zu Dunkles und nichts zu Helles. Ich stehe zur Wahl.'],
    ['Heiße Kante', 'zwei', '3 kasten gold, 3 wecken gold, 2 bombe egal', 'Die Architektin', 'Rechte Winkel. Bis auf die Bomben, da bin ich offen.'],
    ['Pfeilerbrot', 'saeule', '4 semmel gold, 2 laib gold, 2 striezel gold', 'Der Mesner', 'Der Pfeiler war zuerst da.'],
    ['Säulenheilige', 'saeule', '3 wecken gold, 2 laib resch, 3 semmel resch', 'Der Turnverein', 'Wir brauchen Kraft und etwas zum Festhalten.'],
    ['Engpass', 'saeule', '2 kasten gold, 3 bombe gold, 3 wecken gold', 'Der Hausmeister', 'Wer quetscht, der wischt.'],
    ['Schräge Vögel', 'schief', '5 semmel gold, 2 laib gold', 'Der Zimmerer', 'Der Herd ist gerade. Das Haus ist schief.'],
    ['Rutschpartie', 'schief', '3 wecken gold, 3 semmel resch, 2 striezel gold', 'Der Skilehrer', 'Immer schön den Hang im Auge behalten.'],
    ['Hundstage', 'schief', '3 laib gold, 2 bombe gold, 3 semmel gold, 1 kasten egal', 'Der Tierarzt', 'Der Dackel hat Diät. Bitte gut aufpassen.'],
    ['Karussell', 'dreh', '4 semmel gold, 2 laib gold, 2 wecken gold', 'Die Schaustellerin', 'Einmal rundherum, dann ist es gut.'],
    ['Ringelspiel', 'dreh', '3 striezel gold, 3 semmel resch, 2 laib resch', 'Der Kapellmeister', 'Im Dreivierteltakt, wenn es geht.'],
    ['Schwindelfrei', 'dreh', '3 bombe gold, 2 kasten gold, 3 wecken gold', 'Die Seiltänzerin', 'Ich schau nicht hin, sagt mir einfach, wann es fertig ist.'],
    ['Kirtag', 'stein', '5 semmel gold, 3 laib gold, 2 wecken resch, 1 striezel gold', 'Der Festausschuss', 'Das ganze Dorf kommt. Auch die aus dem Nachbardorf.'],
    ['Hochzeitssuppe', 'eck', '4 striezel gold, 4 semmel gold, 2 laib resch, 1 bombe egal', 'Die Braut', 'Er hat Ja gesagt. Jetzt brauchen wir Brot.'],
    ['Großkampftag', 'zwei', '3 kasten gold, 3 laib gold, 3 wecken gold, 3 semmel resch', 'Die Kaserne', 'Zwölf Stück. Um sechs. Weggetreten.'],
    ['Meisterprüfung', 'dreh', '3 semmel resch, 3 laib resch, 2 wecken gold, 2 striezel gold, 2 bombe gold', 'Die Innung', 'Wir schauen nur zu. Und schreiben mit.'],
  ];
  const ZUEGE = [10, 14, 18, 15, 16, 15, 21, 13, 18, 16, 18, 16, 21, 16, 15, 14, 18, 16, 22, 16, 20, 23, 21, 26];
  const lies = (t) => t.split(', ').flatMap((x) => { const [n, s, w] = x.split(' '); return Array.from({ length: +n }, () => ({ t: s, w })); });
  const NAECHTE = N.map(([name, ofen, b, wer, text], i) => ({ nr: i, name, ofen, bestellt: lies(b), wer, text, zuege: ZUEGE[i] || 20, saat: 100 + i }));
  /** Die Nacht des Tages: jeden Tag ein anderer Ofen mit anderen Bestellungen. */
  function tagesnacht(R, tag) { const w = R.wuerfler(tag), pick = (l) => l[Math.floor(w() * l.length)], ofen = pick(Object.keys(R.OEFEN)), sorten = [...R.SORTEN].sort(() => w() - 0.5).slice(0, 3), bestellt = []; sorten.forEach((t, k) => { const n = 4 - k, resch = Math.floor(w() * 2.4); for (let i = 0; i < n; i++) bestellt.push({ t, w: i < resch ? 'resch' : i === n - 1 ? 'egal' : 'gold' }); }); return { nr: 'tag', name: 'Nacht des Tages', ofen, bestellt, wer: 'Laufkundschaft', text: 'Jede Nacht kommt jemand anderer. Was er will, steht auf dem Zettel.', zuege: 19 + (ofen === 'schief' ? 2 : 0), saat: tag % 100000 }; }
  const X = { NAECHTE, tagesnacht, lies }; if (typeof module !== 'undefined') module.exports = X; else window.Naechte = X;
})();
