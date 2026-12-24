# Schöne Bescherung

Heiligabend, Eisregen, und das Christkind hat Gips. Alle zusammen schubsen Packerl übers Glatteis, bis sie über die Fußmatte der richtigen Familie rutschen, bevor der Sternspritzer ausgeht. Reihum, für 1 bis 6 Leute an einem Handy, allein führt man zwei Engerl.
Live unter https://wuerfelduell.github.io/fun/bescherung/

Der Kern: Mit Schwung rutscht alles, bis etwas im Weg steht, und gibt den Schwung ans nächste Packerl weiter. Kleine Schritte und sanftes Schieben gehen auch, kosten aber genauso einen Handgriff. Die anderen Engerl halten Packerl auf, Splitt auch. Alles, was nach dem Zug passiert (Kinder am Fenster, Onkel, Welpe, Krampus, Schneepflug), ist vorher sichtbar angekündigt.

- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen die Zahlen zum Drehen (`GRIFFE`, `STRAFE`, `ZEIT`, `GRUPPE`, `STUFEN`), dann die 24 Türchen. Das Dorf eines Türchens ist fest (`dorfSaat`), Startplätze werden jedes Mal gewürfelt. `rutsch()` und `stoss()` sind der Kern, `fertig()` macht alles, was nach einem Zug passiert, `schuebe()` zählt, wie weit ein Packerl noch von daheim weg ist. Danach richtet sich die Zeit. `nachlieferung()` würfelt die Endlosrunde.
- Alle Züge liefern eine Liste von Ereignissen, die `zeige()` in `game.js` der Reihe nach abspielt. Eine neue Art Ereignis braucht dort einen Zweig.
- `bilder.js`: alles als SVG, die Finger kommen aus `../spiele/fingers.js`. `texte.js`: Geschenke, Sprüche, Erklärungen. `ton.js`: Geräusche.

Nach Änderungen:

- `node bescherung/test/simulate.js 12 [Türchen|1-6|post] [Leute]` prüft Dörfer und Regeln und lässt ein Computerteam spielen, das jeden vierten Zug verpatzt. `STUFE=leicht` oder `schwer`, `SCHUSSEL=0` ohne Patzer. Gut ist auf „Normal“: anfangs fast immer geschafft, später zu etwa 60 bis 95 Prozent. Alle Türchen auf einmal dauern ein paar Minuten, in Bereichen nebeneinander geht es schneller.
- `node bescherung/test/browser.js [Bilderordner]` spielt ganze Türchen am simulierten Handy über die Oberfläche, `NUR=1,24` nur einzelne.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
