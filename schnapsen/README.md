# Schnapsen

Zweierschnapsen für die Sechserbande: gegen sieben Wirtshausgegner, als Turnier (Preisschnapsen) oder zu zweit an einem Handy mit verdeckten Karten.

- `regeln.js`: die Regeln ohne Bild. Auch im Test mit Node nutzbar.
- `bot.js`: die Gegner. Sie sehen nur, was ein Mensch sähe, würfeln den Rest aus und rechnen ab Farbzwang genau. Stärke und Mut zum Zudrehen stehen in `STUFEN`, die Personen in `GEGNER` (`game.js`).
- `karten.js`: Karten (doppeldeutsch und französisch) und Köpfe als SVG.
- `turnier.js`: Turnierplan und Preise.
- `game.js`: Ablauf, Bewegung, Menüs. Der Spielstand liegt in `localStorage` (`schnapsen.stand1`, `stand2`, `standT` fürs Turnier), dazu `schnapsen.turnier`, `schnapsen.speis` (Preise), `schnapsen.bilanz` und `schnapsen.opt`. Nach Änderungen `?v=` in `index.html` erhöhen.

Hausregeln: Ansagen, Tauschen und Zudrehen schon vor dem ersten Stich erlaubt. Keiner meldet 66: letzter Stich zählt 1 Punkt. Verzocktes Zudrehen: 2 Punkte für den anderen, 3 wenn er beim Zudrehen keinen Stich hatte. 7:0 zählt als zwei Bummerl.

Prüfen: `node test/regeln.js`, `node test/turnier.js`, `node test/staerke.js 60 fest,mittel`, `node test/browser.js [Bilderordner]`.
Schriften: Grenze Gotisch und Alegreya Sans (SIL Open Font License, siehe `fonts/`).
