# Stakeout

Strategie und Glücksspiel für 1 bis 6 Leute an einem Handy, freie Plätze übernehmen Bots. Gespielt wird mit erfundenen Chips.
Live: https://wuerfelduell.github.io/fun/stakeout/ und in der Sechserbande (`../spiele/`).

Jeder setzt pro Zug dreimal Chips: auf eigenes Land, auf ein freies Nachbarfeld oder auf ein fremdes. Beim Angriff dreht sich das Rad, und jeder Chip ist dort ein Fach. Wer nach der letzten Runde das größte Vermögen hat, gewinnt. Ab fünf Leuten ist die Karte größer. Die vollständigen Regeln stehen im Spiel unter „Regeln“.

- `rules.js`: Regeln ohne Anzeige, alle Stellschrauben stehen oben
- `bot.js`: die Bots (zahm, normal, fies)
- `game.js`, `faces.js`, `sound.js`, `style.css`: Anzeige, Zeichnungen und Geräusche
- `app.html`: leitet von der alten Adresse weiter

Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.

Prüfen: `node test/simulate.js 120` lässt Bots gegeneinander spielen und zeigt, ob das Spiel fair ist (etwa eine Minute). `node test/browser.js` spielt mit Playwright ganze Partien im Browser, die Adresse kommt aus `URL`.

Schriften: Alfa Slab One und Archivo, SIL Open Font License (siehe `fonts/`).
