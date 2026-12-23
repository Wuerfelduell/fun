# Kneifzange

Reihum ein Kabel durchschneiden oder kneifen: ein Spiel um Chancen und Nerven für 1 bis 6 Leute an einem Handy, freie Plätze können Bots übernehmen.
Live unter https://wuerfelduell.github.io/fun/kneifzange/

- `regeln.js`: alle Regeln. Oben stehen die Zahlen zum Drehen: Münzen und scharfe Kabel je Farbe, Topf, Wetten, die zehn Bomben und die Tour (alle zusammen gegen immer gierigere Bomben).
- `bot.js`: Die Bots spielen jeden Zug im Kopf oft durch und wissen nur, was alle sehen. `nerv` macht sie zu Angsthasen oder Zockern.
- `bilder.js`: Bomben, Kabel und Zange als SVG. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.

Nach Änderungen:

- `node kneifzange/test/simulate.js 60 bots` prüft das Gleichgewicht (eine Zahl dahinter nimmt nur diese Zahl an Leuten), `tour` statt `bots` die Tour (im Mittel etwa fünf Bomben), ohne beides auch gegen sture Spielweisen. Gut ist: keine sture Spielweise gewinnt öfter als ihr Anteil, und zu viert kneift im Schnitt etwa einer je Bombe.
- `node kneifzange/test/browser.js [Bilderordner]` spielt Partien am simulierten Handy durch.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
