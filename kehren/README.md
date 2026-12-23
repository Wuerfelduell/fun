# Schwarzarbeit

Rauchfangkehrer-Spiel für 1 bis 6 Leute an einem Handy, reihum. Live: https://wuerfelduell.github.io/fun/kehren/

- **Straße:** Vier Häuser im Querschnitt, für alle dieselben. Wer dran ist, kehrt einen Rauchfang oder räumt einen Ofen aus. Ein Haus, das sauber und leer ist, wird durch ein neues ersetzt.
- **Kehren:** Der Besen hängt am Seil und folgt dem Finger, 14 Sekunden lang. Gelöster Ruß fällt mit Verzögerung in den Ofen. Im gelben Bereich pufft es irgendwo, die Stelle (`grenze`) wird für jedes Haus gewürfelt. Dann ist der Kehrlohn weg, dazu 3 Taler Strafe. Funde bleiben.
- **Ausräumen** zahlt weniger je Schaufel als Kehren (`LOHN_OFEN` gegen `LOHN`), gehört aber dem, der es tut. Wer viel herunterholt, füttert also den Nächsten.
- **Goldknopf:** einmal pro Partie, verdoppelt Kehrlohn und Strafe.
- **Gesellenprüfung:** 24 feste Rauchfänge für einen allein. Ausräumen und Besenwechsel kosten Zeit.
- Zu fünft und sechst gibt es weniger Züge pro Kopf (`RUNDEN`), damit eine Partie nicht viel länger dauert.

| Datei | Inhalt |
|---|---|
| `regeln.js` | Rauchfänge, Kehren, Taler, Bots, Prüfungen. Läuft auch in Node. |
| `zeichnen.js`, `ton.js` | Bilder und Geräusche |
| `spiel.js` | Ablauf und Bedienung |

Wer etwas ändert, erhöht die `?v=`-Nummern in `index.html`. Gespeichert wird unter `schwarzarbeit.v1` (Einstellungen, Sterne, laufende Partie). Die Sterne hängen an der Nummer der Prüfung: neue Startwerte in `SEEDS` nur hinten anhängen.

Prüfen: `node kehren/test/regeln.js` (Prüfungen lösbar, Partien ausgewogen) und `node kehren/test/handy.js 6` (ganze Partie mit nachgestellten Fingern, auch `-1`, `-3` und `pruefung`).

Schriften: Kavoon und Familjen Grotesk, beide SIL Open Font License, siehe `fonts/LICENSE`.
