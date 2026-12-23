# Schafe klauen

Jeder lenkt einen Hütehund, treibt Schafe in seine Ecke und klaut sie den anderen. Für 1 bis 4 Leute an einem Handy, Bots füllen die freien Ecken. Live: https://wuerfelduell.github.io/fun/schafe/

- **Lenken:** auf dem eigenen Farbfeld ziehen. **Bellen:** antippen. Das scheucht Schafe, wirft andere Hunde um und verjagt den Wolf.
- Drei oder sechs Runden, die Schafe werden zusammengezählt. Erst die Wiese, dann in zufälliger Reihenfolge: Heide (goldenes Schaf zählt 3), Winter (Glatteis), Schwarze Schafe (kosten 2), Alm (Ziegenbock), Nacht (Wolf). Bei Gleichstand gibt es ein Stechen.
- Fundsachen: Der Knochen macht schnell, dem Futtereimer laufen die Schafe nach.
- Zwei Teams: Rot mit Blau, Gelb mit Grün. Zu zweit spielt man so zusammen gegen die Bots.
- Hirtenprüfung: zwölf Aufgaben für einen allein, bis zu drei Sterne nach Zeit.
- Vor dem eigenen Hund haben Schafe im eigenen Pferch keine Angst. Dem Führenden büxt ab und zu eins aus.
- Am Rechner: Rot mit Pfeiltasten und Leertaste, Blau mit WASD und Q.

| Datei | Inhalt |
|---|---|
| `herde.js` | Regeln, Schafe, Hunde, Wolf und die Werte zum Einstellen. Läuft auch in Node. |
| `bots.js` | die Bots und ihre drei Stufen |
| `pruefung.js` | die Aufgaben der Hirtenprüfung mit ihren Zeiten |
| `zeichnen.js`, `ton.js` | Bild und Geräusche |
| `spiel.js` | Ablauf, Lenkfelder, Karten |

Prüfen: `node schafe/test/simulate.js` (Bots gegeneinander) und `node schafe/test/browser.js` (simuliertes Handy)
