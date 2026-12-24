# Dice Siege

Würfeln, zocken und fremde Burgen schleifen, für 1 bis 6 Leute an einem Handy. Freie Plätze können Bots übernehmen.
Live: https://wuerfelduell.github.io/fun/dice-siege/ und in der Sechserbande (`../spiele/`).

Zwei Spielarten: „Jeder für sich“ (die letzte Burg gewinnt) und „Drachenjagd“ (alle zusammen gegen einen von fünf Drachen, der seine Angriffe ansagt). Jede Burg hat einen Burgherrn mit einer eigenen Stärke. Die vollständigen Regeln stehen im Spiel unter „Regeln“.

- `rules.js`: Regeln ohne Anzeige, alle Stellschrauben stehen oben
- `bot.js`: die Bots (zahm, normal, fies)
- `game.js`, `art.js`, `sound.js`, `style.css`: Anzeige, Zeichnungen und Geräusche

Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.

Prüfen: `node test/simulate.js 1200` lässt Bots gegeneinander und gegen die Drachen spielen und zeigt, ob das Spiel fair ist (unter einer halben Minute). `node test/browser.js` spielt mit Playwright ganze Partien im Browser, die Adresse kommt aus `URL`.

Schriften: Grenze Gotisch und Alegreya Sans, SIL Open Font License (siehe `fonts/`).
