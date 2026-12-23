# Rauswurf

Laufspiel für 1 bis 4 Leute an einem Handy, freie Plätze können Bots übernehmen.
Live unter https://wuerfelduell.github.io/fun/rauswurf/

Alle Figuren müssen einmal durchs Wirtshaus an den eigenen Stammtisch. Zwei Würfel, zwei Züge, Zugzwang. Bei Pasch schickt man den Wirt los. Karten und verdeckte Bierdeckel machen es gemein.

- `regeln.js`: alle Regeln, der Spielstand ist reines JSON. Karten und ihre Anzahl stehen in `KARTEN`; ändert sich die Summe (35), auch `test/simulate.js` anpassen.
- `bot.js`: probiert jeden Zug an einer Kopie aus. Fremde Karten und Deckel kennt er nicht.
- `bilder.js`: Brett, Figuren, Karten als SVG. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Speicher: `rauswurf.stand` (laufende Partie), `rauswurf.wahl`, `rauswurf.gelesen`, `rauswurf.stumm`.

Nach Änderungen an Regeln oder Bots:

- `node rauswurf/test/simulate.js [Partien]` prüft Regeln und Gleichgewicht. Gut ist: kein „OFFEN", alle Plätze gewinnen etwa gleich oft, zu viert um 115 Züge.
- `node rauswurf/test/browser.js [Bilderordner]` spielt vier Partien am simulierten Handy durch.
