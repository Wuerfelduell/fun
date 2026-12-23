# Rauswurf

Laufspiel für 1 bis 6 Leute an einem Handy, freie Plätze können Bots übernehmen.
Live unter https://wuerfelduell.github.io/fun/rauswurf/

Alle Figuren müssen einmal durchs Wirtshaus an den eigenen Stammtisch. Zwei Würfel, zwei Züge, Zugzwang. Bei Pasch schickt man den Wirt los. Karten und verdeckte Bierdeckel machen es gemein.

- `regeln.js`: alle Regeln, der Spielstand ist reines JSON. Karten und ihre Anzahl stehen in `KARTEN`; ändert sich die Summe (41), auch `test/simulate.js` anpassen.
- Bis zu viert vier Haustüren mit 9 Feldern Abstand und 2 oder 3 Figuren, zu fünft und sechst sechs Türen mit 6 Feldern Abstand und 2 Figuren. Der Rundgang hat immer 36 Felder.
- `HAUS` in `regeln.js`: die Hausordnungen, eine wird je Partie gezogen. Nach `letzteRunde` Runden ist Zapfenstreich.
- `bot.js`: probiert jeden Zug an einer Kopie aus. Fremde Karten und Deckel kennt er nicht.
- `bilder.js`: Brett, Figuren, Karten als SVG. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Speicher: `rauswurf.stand` (laufende Partie), `rauswurf.wahl`, `rauswurf.gelesen`, `rauswurf.erste`, `rauswurf.stumm`.

Nach Änderungen an Regeln oder Bots:

- `node rauswurf/test/simulate.js [Partien]` prüft Regeln und Gleichgewicht. Gut ist: kein „OFFEN", alle Plätze gewinnen etwa gleich oft, zu viert um 130 Züge, zu sechst um 105.
- `node rauswurf/test/browser.js [Bilderordner]` spielt sechs Partien (1 bis 6 Leute) am simulierten Handy durch.
