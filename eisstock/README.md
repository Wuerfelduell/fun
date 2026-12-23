# Stockfinster

Eisstockschießen am nächtlichen Teich, reihum für 1 bis 6 Leute an einem Handy, auch gegen einen oder drei Bots. Live: https://wuerfelduell.github.io/fun/eisstock/

- Ziel ist die Daube, hier eine Taube mit Haube. Sind alle Stöcke geschossen, zählt der nächste 3 Punkte und jeder weitere desselben Spielers vor dem ersten fremden 2. Gemessen wird vom Stockrand.
- Zu zweit 4 Kehren mit je 4 Stöcken, zu dritt 3 × 3, zu viert 4 × 3, zu fünft 5 × 2, zu sechst 4 × 2 (in Teams 3 × 2). Jede Kehre beginnt jemand anderes, weil der letzte Schuss ein Vorteil ist; nur zu sechst einzeln kommt nicht jeder einmal als Letzter dran, sonst würde es zu lang. Zu fünft und sechst wählt man am Wilden Teich seine zwei Stöcke aus allen drei Sorten. Bei Gleichstand entscheidet eine weitere Kehre unter den Führenden.
- Stöcke vor der roten Linie, im Schnee oder im Wasser sind weg. Verlässt die Daube das Haus, flattert sie in die Mitte zurück.
- „Wilder Teich": jede Kehre ein Ereignis (`EVENTS` in `spiel.js`) und drei Sorten Stöcke (`TYPES` in `physik.js`). „Klassisch": beides nicht.
- Zu viert (auch mit drei Bots) geht zwei gegen zwei: Rot und Gelb gegen Blau und Grün, ein gemeinsames Punktekonto. Zu sechst drei gegen drei oder drei Paare.
- „Kunststücke": zwölf Aufgaben für allein (`aufgaben.js`), Sterne nach Versuchen.
- Steuerung: irgendwo auf dem Bild zurückziehen, loslassen. Gleicher Zug ergibt mit jeder Stocksorte die gleiche Weite. Wer weit unten anfasst, hat weniger Weg bis zum Bildrand, dann zählt jeder Pixel mehr. Pfeile geben Drall, das Auge zeigt das Haus aus der Nähe, Tippen spult Bot-Züge vor.

| Datei | Inhalt |
|---|---|
| `physik.js` | Eis, Stöße, Daube, Wertung. Läuft auch in Node, gleicher Schuss ergibt immer das Gleiche. |
| `bot.js` | probiert Schüsse in einer Kopie der Welt durch; `HAND` mal `LEVEL` ist seine Treffsicherheit |
| `aufgaben.js` | die Kunststücke als Daten |
| `zeichnen.js`, `ton.js` | Bilder und Geräusche |
| `spiel.js` | Ablauf, Kamera, Bedienung |

Wer hier etwas ändert, erhöht die `?v=`-Nummern in `index.html`, sonst mischt der Browser alte und neue Dateien.

Prüfen: `node eisstock/test/regeln.js`, `node eisstock/test/aufgaben.js` (jede Aufgabe schaffbar?) und `node eisstock/test/handy.js 2 wild` (ganze Partie im nachgestellten Handy).
