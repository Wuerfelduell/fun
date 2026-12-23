# Schlauchsteher

Alle zusammen gegen das Feuer: ein Würfelspiel für 1 bis 6 Leute an einem Handy, reihum. Allein führt man zwei Figuren.
Live unter https://wuerfelduell.github.io/fun/schlauchsteher/

- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen die Zahlen zum Drehen: Würfel, Glut, Sprungchancen, Figuren, Bewohner, Kiste und die zwölf Einsätze als kleine Pläne. `nacht()` würfelt Häuser für die Nachtschicht.
- `bilder.js`: Haus, Zimmer, Feuer und Figuren als SVG. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.

Nach Änderungen:

- `node schlauchsteher/test/simulate.js 40` lässt ein gut abgestimmtes Computerteam spielen, dahinter gehen ein Einsatz (`turm` oder `nacht`) und die Zahl der Leute. `STUFE=sanft` oder `wild` ändert die Hitze. Gut ist: „heiß“ gelingt dem Computer anfangs fast immer, später zu etwa 75 bis 95 Prozent. Echte Runden liegen darunter.
- `node schlauchsteher/test/browser.js [Bilderordner]` spielt ganze Einsätze am simulierten Handy über die Oberfläche. Ob das Team gewinnt, ist dort egal.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
