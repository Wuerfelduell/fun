# Sofa so gut

Ein Umzug, alle zusammen gegen Türstöcke, Kater und Feierabend. Reihum zieht immer einer an einem Griff, für 1 bis 6 Leute an einem Handy. Allein führt man zwei Träger.
Live unter https://wuerfelduell.github.io/fun/umzug/

Der Kern: Möbel sind echte Körper, von oben gesehen. Man zieht an einem Ende, der Rest dreht sich mit. Die letzten zwei Träger bleiben am Möbel stehen: Sie geben mehr Puste (weiterer Weg), belegen ihren Griff und können festhalten, dann dreht sich alles um sie. Schleifen an der Wand kostet Kaution, am Ende muss alles ganz in den Wagen passen.

- `regeln.js`: Physik, Möbel, Wohnungen und Regeln ohne Oberfläche. Oben stehen Möbel, Preise und Schwierigkeit, dann die zehn Wohnungen. `schub()` ist ein winziger Schritt der Physik, `fertig()` alles, was nach einem Zug passiert (rutschen, Gefälle, Tür, Kater). `saison()` würfelt den nächsten Auftrag der Umzugssaison.
- `bilder.js`: Zeichnungen. `texte.js`: Sprüche und Bewertungen. `ton.js`: Geräusche. `game.js`: Ablauf und Oberfläche.
- Bei jedem Stück einer Wohnung steht hinten ein Platz im Wagen, und die Stücke stehen in einer Reihenfolge, die sicher aufgeht. Beides braucht nur das Computer-Team im Test.
- Ein neues Möbel braucht Einträge in `MOEBEL` (regeln.js) und `AUSSEHEN` (bilder.js).

Nach Änderungen:

- `node umzug/test/simulate.js 5 [Wohnung] [Figuren]` lässt ein Computer-Team umziehen, das jeden siebten Handgriff verpatzt. `STUFE=leicht` oder `schwer`, `SPIEGEL=1` spiegelt die Wohnung. Gut ist auf „Zackig“: mindestens vier von fünf, mit etwa einem Drittel der Züge übrig, denn Menschen brauchen mehr Züge.
- `node umzug/test/browser.js [Bilderordner]` spielt ganze Umzüge am simulierten Handy mit Fingerbewegungen, dauert gut zwei Minuten.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
