# Grundstückshai

Brettspiel für 1 bis 6 Leute an einem Handy, reihum, freie Plätze können Bots übernehmen.
Live unter https://wuerfelduell.github.io/fun/hai/

- `regeln.js`: alle Regeln, das Brett (`FELDER`) und die Karten (`KARTEN`). Zahlen zum Drehen stehen am Anfang der Datei. `optionen(s)` nennt die erlaubten Züge, `mach(s, zug)` führt einen aus und liefert die Ereignisse für die Oberfläche.
- `bot.js`: Züge und Gebote der Bots. Sie sehen nur, was alle sehen.
- `figuren.js`: Haie, Häuser und Sonderfelder als SVG. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Gespeichert wird unter `hai.stand` (laufende Partie) und `hai.optionen`.

Miete = Grundmiete mal (eigene Häuser im zusammenhängenden Revier, höchstens fünf, + Stockwerke auf dem Haus).

- Bretter stehen in `BRETTER`: ein geschlossener Weg über alle Felder. Bis vier Haie 4 x 5 mit 14 Häusern, ab fünf 4 x 6 mit 18 Häusern und weniger Runden (`runden()`). Welches Haus wo steht, wird jede Partie gemischt und in `s.brett` gespeichert. `lege(s.brett)` legt es auf und tauscht dabei den Inhalt von `FELDER`, `HAEUSER` und `NACHBARN` aus, nicht die Listen selbst.
- `KANN`: was jeder Hai besonders gut kann. `NEWS`: die Meeresnachrichten in jeder zweiten Runde, `s.news` gilt bis zum Rundenende.
- Bot-Stufe `s.stark`: 0 zahm, 1 schlau, 2 bissig. Wer in Auktionen weniger zahlt, spielt besser; die zahmen überzahlen.
- `lade(s)` bringt ältere Spielstände auf den heutigen Aufbau.

Nach Änderungen:

- `node hai/test/simulate.js [Partien]` prüft das Gleichgewicht. Gut ist: alle Sitze gewinnen etwa gleich oft, der Startspieler auch, und keine sture Spielweise liegt deutlich über ihrem Anteil.
- `node hai/test/browser.js [Bilderordner]` spielt Partien am simulierten Handy durch.
