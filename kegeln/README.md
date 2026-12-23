# Pudelwohl

Kegeln auf Bahnen, die es im Gasthaus nicht gibt, reihum für 1 bis 4 Leute an einem Handy, auch gegen einen oder drei Bots. Wer in die Rinne wirft (ein „Pudel"), wird vom Pudel ausgebellt. Live: https://wuerfelduell.github.io/fun/kegeln/

- **Kegelabend:** 6 der 12 Bahnen, die erste ist immer der Stammtisch. Je zwei Würfe. Ein Kegel 1 Punkt, alle Neune auf einmal 15, mit zwei Würfen 12, Kranz (nach dem ersten Wurf steht nur der König) 12. Ein Pudel kostet 2 Punkte in die Kasse, die Kasse holt der Nächste mit allen Neunen auf einmal.
- **Gemeinheiten:** Wer gerade dran war, darf dem Nächsten Banane, Igel oder Kaugummi auf die Bahn legen, jedes einmal pro Partie.
- **Hausnummer:** Ein Wurf je Bahn, die Zahl kommt als Hunderter, Zehner oder Einer in eins von zwei Häusern. Höchste Summe gewinnt.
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

Prüfen: `node kegeln/test/regeln.js [bahn]` (jede Bahn schaffbar, Wurf wiederholbar) und `node kegeln/test/handy.js 2 abend` (ganze Partie im nachgestellten Handy).
