# Kuhfo

Außerirdische landen auf dem Bauernhof und wollen die drei Kühe. Alle verteidigen sie zusammen, bis der Hahn kräht. Reihum mit Karten, für 1 bis 6 Leute an einem Handy, allein führt man zwei Figuren.
Live unter https://wuerfelduell.github.io/fun/kuhfo/

Der Kern: Jeder Strahl ist vorher zu sehen und trifft ein Feld, nicht eine bestimmte Kuh. Also schiebt, dreht und tauscht man, bis er ins Leere geht oder den Kollegen erwischt. Pro Zug zwei Karten aus der Hand, eine darf man dem Nächsten zustecken, und bis „Fertig“ lässt sich alles zurücknehmen. Danach beamen, landen und laufen die Außerirdischen. Eine Nacht dauert eine feste Zahl von Zügen, egal wie viele mitspielen.

- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen Schwierigkeit, Wesen, Karten, Figuren und die zehn Nächte mit Hof und `wellen` (ein Buchstabe pro Landung). `spiele()` spielt eine Karte, `gefahr()` sagt, wen es gleich erwischt, `fertig()` macht alles nach einem Zug. Beide geben Ereignisse zurück, die `zeige()` in `game.js` abspielt. `dauernacht()` würfelt die endlosen Nächte.
- `bilder.js`: alles Gezeichnete als SVG, auch die Filmplakate. `texte.js`: Sprüche und Kritiken. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Eine neue Karte braucht `KARTE`, `MENGE`, ihre Wirkung in `spiele()`, ein Bild in `SPIEL` und einen Klang. Ein neues Wesen braucht `WESEN`, `KURZ` und ein Bild in `ALIEN`.

Nach Änderungen:

- `node kuhfo/test/simulate.js 100 [Nacht|dauer] [Leute]` prüft die Regeln und lässt ein Computerteam spielen, das nur jede achte Möglichkeit sieht und jeden fünften Zug verpatzt. Gut ist auf „Bauernschlau“: anfangs 95 bis 100 Prozent geschafft, später 75 bis 95, das Mutterschiff um 60. Mit `BLICK=1 SCHUSSEL=0` sieht das Team alles und rettet meist drei Kühe. `STUFE=leicht` oder `schwer`.
- `node kuhfo/test/browser.js [Bilderordner]` spielt ganze Nächte am simulierten Handy über die Oberfläche, `NUR=milch,schiff` nur einzelne.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
