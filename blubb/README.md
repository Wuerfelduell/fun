# Blubb

Schiffe versenken in der Badewanne, für 1 bis 4 Leute an einem Handy. Freie Plätze können Bots übernehmen.
Live unter https://wuerfelduell.github.io/fun/blubb/

- `regeln.js`: alle Regeln. Preise und andere Zahlen zum Drehen stehen oben in der Datei.
- `bot.js`: die drei Bots. Sie sehen nur, was alle sehen (`Regeln.sicht`).
- `figuren.js`: Schiffe, Kapitäne und Zeichen als SVG. `wanne.js`: das Spielfeld auf dem Canvas. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.

Nach Änderungen:

- `node blubb/test/simulate.js` lässt Bots spielen und prüft dabei jeden Zug. Gut ist: kein Vorteil für den Ersten, zu zweit etwa 14 bis 20 Züge.
- `node blubb/test/browser.js [Bilderordner]` spielt Partien am simulierten Handy durch.
