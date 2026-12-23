# Pudelwohl

Kegeln auf Bahnen, die es im Gasthaus nicht gibt, reihum für 1 bis 6 Leute an einem Handy, auch gegen einen oder drei Bots. Wer in die Rinne wirft (ein „Pudel"), wird vom Pudel ausgebellt. Live: https://wuerfelduell.github.io/fun/kegeln/

- **Kegelabend:** 6 der 18 Bahnen (ab fünf Leuten 4), die erste ist immer der Stammtisch. Je zwei Würfe. Ein Kegel 1 Punkt, alle Neune auf einmal 15, mit zwei Würfen 12, Kranz (nach dem ersten Wurf steht nur der König) 12. Ein Pudel kostet 2 Punkte in die Kasse, die Kasse holt der Nächste mit allen Neunen auf einmal.
- **Gemeinheiten:** Wer gerade dran war, darf dem Nächsten etwas auf die Bahn legen (`ITEMS` in `physik.js`). Jeder bekommt drei der sechs, jede einmal pro Partie.
- **Ansage:** Zwei Würfe je Bahn, jeder auf volle Kegel. Vorher ansagen, wie viele fallen: mindestens so viele gibt die angesagte Zahl, genau so viele das Doppelte, weniger nichts.
- **Hausnummer:** Ein Wurf je Bahn, die Zahl kommt als Hunderter, Zehner oder Einer in eins von zwei Häusern. Höchste Summe gewinnt.
- **Bahnen üben:** allein, mit Rekord je Bahn (`localStorage`, `kegeln.best`). Bots gibt es in drei Stärken (`LEVEL` in `bot.js`).
- Gleichstand: ein Stechen auf einer weiteren Bahn.
- Steuerung: Kugel seitlich schieben, nach oben wischen. Wischtempo = Tempo, Neigung = Richtung, Bogen = Drall (`swipe` in `spiel.js`).

| Datei | Inhalt |
|---|---|
| `bahnen.js` | die Bahnen als Daten, Felder stehen oben in der Datei |
| `physik.js` | Kugel und Kegel als echte Körper im Raum. Läuft auch in Node, gleicher Wurf ergibt immer das Gleiche. |
| `bot.js` | probiert Würfe in einer Kopie der Welt durch; `HAND` ist seine Treffsicherheit |
| `zeichnen.js`, `ton.js` | Bild (three.js) und Geräusche; `LOOK` ist die Kulisse je Bahn |
| `spiel.js` | Ablauf, Punkte, Bedienung |
| `lib/three.js` | three.js 0.188 (MIT), mit esbuild auf das Nötige verkleinert. Fehlt eine Klasse, muss sie dort neu hineingebündelt werden. |

Nach Änderungen die `?v=` in `index.html` erhöhen, sonst mischt der Browser alte und neue Dateien. Läuft es dauerhaft ruckelig, malt `relax` in `zeichnen.js` gröber.

Prüfen: `node kegeln/test/regeln.js [bahn]` (jede Bahn schaffbar, Wurf wiederholbar) und `node kegeln/test/handy.js 2 abend` (ganze Partie im nachgestellten Handy).
