# Lügenbaron

Bluffspiel für 1 bis 6 Leute an einem Handy, freie Plätze können Bots übernehmen. Ab fünf Menschen liegt der Tisch quer, drei an jeder langen Kante.
Live unter https://wuerfelduell.github.io/fun/luegenbaron/

- `regeln.js`: alle Regeln und die 18 Fundstücke (`DINGE`) und die Launen des Abends (`LAUNEN`, Sonderregeln für eine Runde). Zahlen zum Drehen stehen in der ersten Zeile der Datei.
- `bot.js`: Gebote und Anklagen der Bots. Sie sehen nur, was alle sehen. Ihre Charaktere stehen in `CHARAKTERE`.
- `figuren.js`: Barone, Fundstücke und Sack als SVG. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.

Nach jeder Änderung die `?v=`-Zahlen in `index.html` erhöhen.

Nach Änderungen an Regeln oder Bots:

- `node luegenbaron/test/simulate.js` prüft das Gleichgewicht. Gut ist: etwa 40 % der Ansagen gelogen, zwei Drittel angeklagt, keine sture Spielweise gewinnt deutlich öfter als ihr Anteil.
- `node luegenbaron/test/browser.js [Bilderordner]` spielt Partien am simulierten Handy durch.
