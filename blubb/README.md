# Blubb

Schiffe versenken in der Badewanne, für 1 bis 6 Leute an einem Handy. Freie Plätze können Bots übernehmen.
Live unter https://wuerfelduell.github.io/fun/blubb/

- `regeln.js`: alle Regeln. Preise und andere Zahlen zum Drehen stehen oben in der Datei.
- `bot.js`: die drei Bots, sie sehen nur, was alle sehen (`Regeln.sicht`). Unten in der Datei steht die Wannen-Liga (`LIGA`), ein Eintrag je Gegner.
- `figuren.js`: Schiffe, Kapitäne und Zeichen als SVG. `wanne.js`: das Spielfeld auf dem Canvas. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.

Jedes Schiff trägt eine von zwei Waffen (`SCHIFFE[id].waffen`), gewählt beim Aufstellen. Überraschungen für alle Wannen stehen in `ereignis()`.

Ab fünf Mitspielern ist die Wanne 6 × 6 statt 8 × 8 und der Dampfer fehlt (`KLEIN` in `regeln.js`), damit eine Partie nicht länger dauert als zu viert.

Nach Änderungen in `index.html` die Zahl hinter `?v=` erhöhen, sonst mischt der Browser alte und neue Dateien. Dann:

- `node blubb/test/simulate.js` lässt Bots spielen und prüft dabei jeden Zug. Gut ist: kein Vorteil für den Ersten, zu zweit etwa 20 Züge, keine Waffe weit weg von 50 % Siegen. Die Ligagegner werden von Lumpi (rund 90 %) bis König Stöpsel (rund 30 %) schwerer.
- `node blubb/test/browser.js [Bilderordner]` spielt Partien am simulierten Handy durch.
