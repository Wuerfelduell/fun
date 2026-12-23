# Schnapsen

Zweierschnapsen für die Viererbande: gegen Ferdl, Resi oder den Hofrat, oder zu zweit an einem Handy mit verdeckten Karten.

- `regeln.js`: die Regeln ohne Bild. Auch im Test mit Node nutzbar.
- `bot.js`: die drei Gegner. Sie sehen nur, was ein Mensch sähe, würfeln den Rest aus und rechnen ab Farbzwang genau. Stärke steht in `STUFEN`.
- `karten.js`: Karten (doppeldeutsch und französisch) und Köpfe als SVG.
- `game.js`: Ablauf, Bewegung, Menüs. Der Spielstand liegt in `localStorage` (`schnapsen.stand1`, `schnapsen.stand2`).

Hausregeln: Ansagen, Tauschen und Zudrehen schon vor dem ersten Stich erlaubt. Keiner meldet 66: letzter Stich zählt 1 Punkt. Verzocktes Zudrehen: 2 Punkte für den anderen, 3 wenn er beim Zudrehen keinen Stich hatte. 7:0 zählt als zwei Bummerl.

Prüfen: `node test/regeln.js`, `node test/staerke.js`, `node test/browser.js [Bilderordner]`.
Schriften: Grenze Gotisch und Alegreya Sans (SIL Open Font License, siehe `fonts/`).
