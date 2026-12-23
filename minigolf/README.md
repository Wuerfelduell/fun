# Lochfraß

Minigolf auf dem Esstisch, für 1 bis 6 Leute an einem Handy. Das Loch ist ein hungriger Mund. Live: https://wuerfelduell.github.io/fun/minigolf/

- Reihum hat jeder einen Schlag. Bälle stoßen sich an: wer in den Mund geschubst wird, ist fertig, wer einen anderen in die Suppe schubst, schadet ihm nicht (er kommt ohne Strafschlag zurück).
- Selbst in die Suppe: ein Schlag extra. Nach 6 Schlägen ist Schluss, dann zählt die Bahn 7.
- Runde mit 6 oder 12 zufälligen oder allen 18 Bahnen (ab fünf Leuten 4, 8 oder 12), wenigste Schläge gewinnt. Eine angefangene Runde lässt sich vom Menü aus fortsetzen (gespeichert wird nach jeder Bahn).
- Gewürze (abschaltbar, nicht allein): Chili schenkt einen Schlag, Honig lässt den Mund den Ball bis zum Ende des nächsten Schlags anziehen, Pfeffer lässt ihn niesen und bläst alle anderen Bälle weg.
- Allein gibt es je Bahn bis zu drei Sterne (unter Soll, Soll, geschafft). Mit allen 54 wird der Schläger golden. Der Bot hat drei Stärken.
- Tempo: Finger halten spult vor, kurz vor dem Mund läuft es in Zeitlupe.
- Steuerung: irgendwo auf dem Bild nach hinten ziehen, loslassen. Zurück zum Anfang ziehen bricht ab.

| Datei | Inhalt |
|---|---|
| `bahnen.js` | die Bahnen als Daten, Aufbau steht oben in der Datei |
| `physik.js` | Ball, Bande, Hügel, Bänder, Röhren, Mund. Läuft auch in Node, gleicher Schlag ergibt immer das Gleiche. |
| `bot.js` | probiert Schläge in einer Kopie der Welt durch |
| `zeichnen.js`, `ton.js` | Bilder und Geräusche |
| `spiel.js` | Ablauf, Bedienung, Punktekarte |

Prüfen: `node minigolf/test/bahnen.js` (jede Bahn schaffbar, Schläge im Schnitt) und `node minigolf/test/handy.js 4 13-18` (ganze Runde im nachgestellten Handy).
