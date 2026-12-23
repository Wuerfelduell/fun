# Durchhänger

Bergrettung zum Gemeinsam-Spielen: Alle hängen am selben Seil und holen verirrte Touristen aus der Wand. Wer abrutscht, wird von den Nachbarn gehalten oder reißt sie mit. Reihum, für 1 bis 6 Leute an einem Handy, allein führt man zwei Figuren.
Live unter https://wuerfelduell.github.io/fun/bergrettung/

- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen die Zahlen zum Drehen: Seillänge, Kräfte, was ein Griff oder Band hält (`HALT`), wie oft Bröselgriffe brechen, die Zeit nach Zahl der Figuren (`TEMPO`). `EINSAETZE` beschreibt die zehn Einsätze, ihre Wände würfelt `wand()` aus der Zahl `saat`. `einsatz()` würfelt die Einsätze der Hochsaison. `sturz()` rechnet aus, wer beim Abrutschen hält, wer mitgerissen wird und wo alle landen.
- `bilder.js`: Team, Gäste, Wand und Zeichen als SVG. `texte.js`: Sprüche und Orden. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.

Nach Änderungen:

- `node bergrettung/test/simulate.js 24` lässt ein Computerteam klettern, das jeden siebten Zug verstolpert, und prüft dabei, dass das Seil nie zu lang und niemand überlastet ist. Dahinter gehen ein Einsatz (`eis`, `saison`) und die Zahl der Figuren. `STUFE=leicht` oder `schwer` ändert das Wetter, `SCHUSSEL=0` lässt das Team fehlerfrei spielen. Gut ist auf „Bergwetter“: 85 bis 100 Prozent, Watschenspitz 65 bis 100. Menschen brauchen deutlich mehr Züge als das Team, deshalb soll ihm ungefähr die halbe Zeit übrig bleiben.
- `node bergrettung/test/browser.js [Bilderordner]` spielt ganze Einsätze am simulierten Handy über die Oberfläche.
- Wer `saat` oder andere Werte eines Einsatzes ändert, bekommt eine neue Wand. Laufende Spielstände behalten ihre alte.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
