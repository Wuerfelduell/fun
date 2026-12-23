# Mauerblümchen

Maurer-Spiel für 1 bis 6 Leute an einem Handy, reihum. Alle mauern an derselben Wand; wo die Fugen zu knapp übereinander stehen, wächst ein Blümchen. Live: https://wuerfelduell.github.io/fun/mauer/

- **Runde:** Stein von der Palette (vier offene, einer unter der Plane) auf die Mauer ziehen, setzen, auf die Schnur klopfen. Taler gibt es für versetzte Fugen, genau gefüllte Lücken, volle Schichten und ruhige Hände, siehe `taler` und `sitz` in `regeln.js`. Drei Mauern: Garten, Haus, Burg. Allein gegen einen oder drei Bots.
- Fugen brauchen mindestens einen halben Stein Abstand (`VERSATZ`). Mit einem Viertel blühte fast nie etwas.
- Der erste Platz hat einen Vorteil. Ausgeglichen wird mit Startkapital je Platz (`ANFANG`) und Trinkgeld für alle mit einem Stein weniger (`TRINKGELD`), beides mit Bots durchgerechnet.
- Eine Mauer hat immer gleich viele Steine, egal wie viele mitspielen. Deshalb dauert es zu sechst kaum länger.
- **Denkaufgaben:** 24 Pläne mit festem Vorrat, alle nachweislich ohne Blümchen lösbar. **Akkord:** nur klopfen, bis drei Steine schief sind.

| Datei | Inhalt |
|---|---|
| `regeln.js` | Mauer, Fugen, Taler, Klopfen, Löser. Läuft auch in Node. |
| `bot.js` | rechnet alle Züge durch und sieht nach, was er dem Nächsten lässt |
| `aufgaben.js` | die Denkaufgaben, erzeugt mit `test/aufgaben-bauen.js` |
| `zeichnen.js`, `ton.js` | Bilder und Geräusche |
| `spiel.js` | Ablauf und Bedienung; Mauern in `WAENDE`, Werkzeug in `ZEUG` |

Wer etwas ändert, erhöht die `?v=`-Nummern in `index.html`. Sterne hängen an der Nummer der Aufgabe, neue Aufgaben also nur hinten anhängen.

Prüfen: `node mauer/test/regeln.js`, `node mauer/test/allein.js` und `node mauer/test/handy.js 6 haus` (ganze Partie mit nachgestellten Fingern).

Schriften: Caprasimo und Instrument Sans, beide SIL Open Font License, siehe `fonts/LICENSE`.
