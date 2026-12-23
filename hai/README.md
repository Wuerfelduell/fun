# Grundstückshai

Brettspiel für 1 bis 4 Leute an einem Handy, reihum, freie Plätze können Bots übernehmen.
Live unter https://wuerfelduell.github.io/fun/hai/

- `regeln.js`: alle Regeln, das Brett (`FELDER`) und die Karten (`KARTEN`). Zahlen zum Drehen stehen am Anfang der Datei. `optionen(s)` nennt die erlaubten Züge, `mach(s, zug)` führt einen aus und liefert die Ereignisse für die Oberfläche.
- `bot.js`: Züge und Gebote der Bots. Sie sehen nur, was alle sehen.
- `figuren.js`: Haie, Häuser und Sonderfelder als SVG. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Gespeichert wird unter `hai.stand` (laufende Partie) und `hai.optionen`.

Miete = Grundmiete mal (eigene Häuser im zusammenhängenden Revier + Stockwerke auf dem Haus).

Nach Änderungen:

- `node hai/test/simulate.js [Partien]` prüft das Gleichgewicht. Gut ist: alle Sitze gewinnen etwa gleich oft, der Startspieler auch, und keine sture Spielweise liegt deutlich über ihrem Anteil.
- `node hai/test/browser.js [Bilderordner]` spielt Partien am simulierten Handy durch.
