# Schieflage

Alle zusammen in einem klapprigen U-Boot ohne Ruder. Gelenkt wird mit dem Gewicht der Crew: Stehen mehr im Bug, sinkt das Boot, stehen mehr im Heck, steigt es. Reihum, für 1 bis 6 Leute an einem Handy, allein führt man zwei Figuren.
Live unter https://wuerfelduell.github.io/fun/schieflage/

- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen die Zahlen zum Drehen: Handgriffe, wie viel Wasser das Boot verträgt, wie oft es knackt (`TAKT`, nach Zahl der Figuren). `FAHRTEN` beschreibt die zehn Fahrten. Ihre Karten würfelt `karte()` aus der Zahl `saat`, sie sehen also immer gleich aus. `etappe()` würfelt die Etappen der großen Fahrt.
- `bilder.js`: Crew, Boot, Räume und Karte als SVG. `texte.js`: Sprüche und Orden fürs Logbuch. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.

Nach Änderungen:

- `node schieflage/test/simulate.js 24` prüft, ob alle Perlen erreichbar sind, und lässt ein einfaches Computerteam fahren, das jeden siebten Zug verstolpert. Dahinter gehen eine Fahrt (`eis`, `grosse`) und die Zahl der Figuren. `STUFE=leicht` oder `schwer` ändert die See, `SCHUSSEL=0` lässt das Team fehlerfrei spielen. Gut ist auf „Nordsee“: anfangs fast immer geschafft, später zu etwa 65 bis 95 Prozent, Atlantis um 60.
- `node schieflage/test/browser.js [Bilderordner]` spielt ganze Fahrten am simulierten Handy über die Oberfläche.
- Wer `saat` oder andere Werte einer Fahrt ändert, bekommt eine neue Karte. Laufende Spielstände behalten ihre alte.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
