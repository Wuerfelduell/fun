# Langfinger

Alle zusammen gegen die Bank: reihum schleichen, sich als Einrichtung tarnen und die Beute ins Auto bringen. Für 1 bis 6 Leute an einem Handy, allein führt man zwei Figuren.
Live unter https://wuerfelduell.github.io/fun/langfinger/

- `karten.js`: die zehn Banken als kleine Pläne, mit Zeit und verlangter Beute. Die Zeichen sind oben erklärt.
- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen die Zahlen zum Drehen: Schritte, Preise, Glocken, Zeit je Kopf und `TAKT`, also wie oft die Wachen bei wie vielen Leuten gehen. `serie()` würfelt Banken für die Einbruchserie.
- `bilder.js`: Bank, Figuren, Tarnungen und Beute als SVG. Die Finger kommen aus `../spiele/fingers.js`. `texte.js`: Sprüche der Wachen und die Zeitung. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.

Nach Änderungen:

- `node langfinger/test/simulate.js 60` prüft, ob in jeder Bank alles erreichbar ist, und lässt ein einfaches Computerteam einbrechen. Dahinter gehen eine Bank (`klo`) und die Zahl der Figuren, `STUFE=leicht` oder `schwer` ändert die Wachen. Gut ist auf „Wach“: anfangs fast immer geschafft, später zu etwa 55 bis 90 Prozent.
- `node langfinger/test/browser.js [Bilderordner]` spielt ganze Einbrüche am simulierten Handy über die Oberfläche.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
