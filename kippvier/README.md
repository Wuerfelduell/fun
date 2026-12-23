# Kipp-Vier

Vier in einer Reihe, nur darf man statt eines Einwurfs auch das Brett kippen, und alle Steine rutschen.
1 bis 4 Leute an einem Handy, reihum, freie Plätze können Bots übernehmen.
Live unter https://wuerfelduell.github.io/fun/kippvier/

- `regeln.js`: alle Regeln ohne Bild. Zahlen zum Drehen stehen oben: `KIPPER`, `JOKERTAKT`, `SEITE`, `BRETTER`.
- `bot.js`: Computergegner, rechnet einige Züge voraus.
- `brett.js`: Leinwand mit Brett, Steinen, Wackelaugen und Eingabe. Spielt die Schritte ab, die `Regeln.zug` zurückgibt.
- `game.js`: Startseite, Ablauf, Anzeigen. `ton.js`: Geräusche.

Nach Änderungen an Regeln oder Bots:

- `node kippvier/test/simulate.js [Partien]` prüft die Regeln und lässt Bots gegeneinander spielen. Gut ist: zu zweit etwa 35 Züge, zu dritt und viert 65 bis 95, jede Partie endet, zäh schlägt locker fast immer.
- `node kippvier/test/browser.js [Bilderordner]` spielt Partien am simulierten Handy durch.
