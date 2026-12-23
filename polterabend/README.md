# Polterabend

Alle zusammen gegen die Geister: Geräte aufstellen, herausfinden, in welchen Möbeln sie sitzen, und sie vor Mitternacht einsaugen. Reihum, für 1 bis 6 Leute an einem Handy, allein führt man zwei Figuren.
Live unter https://wuerfelduell.github.io/fun/polterabend/

Der Kern: Aufgestellte Geräte bleiben stehen und zeigen immer den Stand von jetzt. Nach jedem Zug bewegt sich höchstens ein Geist nach seiner eigenen Regel, und an den geänderten Zahlen sieht man, wohin.

- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen Schwierigkeit, Geister, Geräte, Figuren, Zimmer und die zehn Häuser (Plan, Geister, Zeit, Nerven). `nacht()` würfelt Häuser für die Spuknacht.
- `bilder.js`: Möbel, Geister, Geräte und Hüte als SVG. Die Finger kommen aus `../spiele/fingers.js`. `texte.js`: Flüche und Sprüche. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Ein neuer Geist braucht einen Eintrag in `GEISTER`, seine Bewegung in `ziele()`, ein Bild in `GEIST` und Sprüche in `GEFANGEN`.

Nach Änderungen:

- `node polterabend/test/simulate.js 40 [Haus] [Figuren]` lässt zwei Computerteams jagen, `STUFE=leicht` oder `schwer` ändert die Schwierigkeit, Haus `nacht` ist die Spuknacht. Gut ist auf „Gruselig“: „lässig“ anfangs fast immer, später zu etwa 60 bis 85 Prozent, „schlau“ über 85.
- `node polterabend/test/browser.js [Bilderordner]` spielt ganze Jagden am simulierten Handy über die Oberfläche.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
