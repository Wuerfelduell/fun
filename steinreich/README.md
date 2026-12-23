# Steinreich

Alle zusammen auf Schatzsuche: Eine Reisegruppe plündert Dschungeltempel, bevor der Bus abfährt. Wer dran ist, verschiebt einmal eine Reihe oder Spalte des Tempels, geht vier Schritte und wirft Schätze weiter. Für 1 bis 6 Leute an einem Handy, allein führt man zwei Figuren.
Live unter https://wuerfelduell.github.io/fun/steinreich/

- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen die Zahlen zum Drehen, die Fähigkeiten der sechs Leute und die zehn Tempel mit ihrer Zeit je Figurenzahl. Tempel werden aus einer festen Zahl (`same`) gewürfelt: Wer an einem Tempel etwas anderes als `zeit` oder Texte ändert, bekommt einen anderen Plan und muss neu messen. `reise()` würfelt die Tempel der Rundreise.
- `bilder.js`: Platten, Leute, Kugel, Affe, Schätze als SVG. `texte.js`: Sprüche. `ton.js`: Geräusche. `game.js`: Ablauf und Oberfläche; sie spielt die Mitschrift der Regeln (`mitschrift`) Ereignis für Ereignis ab.

Nach Änderungen:

- `node steinreich/test/simulate.js 24 [Tempel] [Figuren]` lässt ein Computerteam spielen, das jeden siebten Zug verpatzt. Gut ist auf „Pünktlich“: anfangs etwa 85 bis 100 Prozent geschafft, später 60 bis 95. `MESSEN=1` zeigt, wie viele Züge es ohne Zeitdruck braucht, `REISE=1` spielt Rundreisen, `STUFE=schwer` ändert die Zeit.
- `node steinreich/test/browser.js [Bilderordner]` spielt ganze Tempel am simulierten Handy über die Oberfläche.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
