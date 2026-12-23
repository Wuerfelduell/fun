# Kipp-Vier

Vier in einer Reihe, nur darf man statt eines Einwurfs auch das Brett kippen, und alle Steine rutschen.
1 bis 6 Leute an einem Handy, reihum, freie Plätze können Bots übernehmen.
Live unter https://wuerfelduell.github.io/fun/kippvier/

- `regeln.js`: alle Regeln ohne Bild. Zahlen zum Drehen stehen oben: `KIPPER`, `JOKERTAKT`, `SEITE`, `BRETTER`.
- `bot.js`: Computergegner, rechnet einige Züge voraus.
- `raetsel.js`: Aufbau und Löser der Rätsel, `raetsel-bretter.js`: die 40 Rätsel, erzeugt von `test/raetsel-bauen.js`. Gemerkte Lösungen hängen an der Nummer, also neue nur hinten anfügen.
- `brett.js`: Leinwand mit Brett, Steinen, Wackelaugen und Eingabe. Spielt die Schritte ab, die `Regeln.zug` zurückgibt.
- `game.js`: Startseite, Ablauf, Anzeigen. `ton.js`: Geräusche.

Nach jeder Änderung die Zahl hinter `?v=` in `index.html` erhöhen, sonst mischen Handys alte und neue Dateien.

Nach Änderungen an Regeln oder Bots:

- `node kippvier/test/simulate.js [Partien]` prüft die Regeln und lässt Bots gegeneinander spielen. Gut ist: zu zweit etwa 35 Züge, ab drei Leuten 65 bis 110, jede Partie endet, zäh schlägt locker fast immer.
- `node kippvier/test/raetsel.js` prüft, dass jedes Rätsel genau in der angegebenen Zugzahl aufgeht.
- `node kippvier/test/browser.js [Bilderordner] [Spielerzahl]` spielt Partien am simulierten Handy durch.
