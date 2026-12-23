# Schafe klauen

Jeder lenkt einen Hütehund, treibt Schafe in seine Ecke und klaut sie den anderen. Für 1 bis 4 Leute an einem Handy, Bots füllen die freien Ecken. Live: https://wuerfelduell.github.io/fun/schafe/

- **Lenken:** auf dem eigenen Farbfeld ziehen. **Bellen:** antippen. Das scheucht Schafe, wirft andere Hunde um und verjagt den Wolf.
- Drei Runden, die Schafe werden zusammengezählt: Wiese, Heide (goldenes Schaf zählt 3), Nacht (mit Wolf). Bei Gleichstand gibt es ein Stechen.
- Vor dem eigenen Hund haben Schafe im eigenen Pferch keine Angst. Dem Führenden büxt ab und zu eins aus.
- Am Rechner: Rot mit Pfeiltasten und Leertaste, Blau mit WASD und Q.

| Datei | Inhalt |
|---|---|
| `herde.js` | Regeln, Schafe, Hunde, Wolf und die Werte zum Einstellen. Läuft auch in Node. |
| `bots.js` | die Bots und ihre drei Stufen |
| `zeichnen.js`, `ton.js` | Bild und Geräusche |
| `spiel.js` | Ablauf, Lenkfelder, Karten |

Prüfen: `node schafe/test/simulate.js` (Bots gegeneinander) und `node schafe/test/browser.js` (simuliertes Handy)
