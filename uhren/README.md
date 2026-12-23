# Unruhestifter

Uhrmacher-Spiel für 1 bis 6 Leute an einem Handy, reihum. Live: https://wuerfelduell.github.io/fun/uhren/

- **Räderwerk:** Alle bauen an einem gemeinsamen Uhrwerk. Wer dran ist, setzt Triebe (klein) und Räder (groß) so ein, dass sie etwas Laufendes berühren. Nachbarn drehen sich gegeneinander, ein Kreis aus drei Rädern klemmt also. Wer eine Komplikation in der richtigen Richtung anschließt, bekommt ihren Wert, jedes Teil auf dem Kraftweg bringt seinem Besitzer 1 Punkt (Rubin 2). Verkehrt herum kostet 3.
- **Ruhige Hand:** Ab dem zweiten Teil im selben Zug muss man die schwingende Unruh im Grünen treffen (`ZONE`). Daneben, und alle Teile dieses Zugs samt Punkten sind weg.
- Der allererste Zug einer Uhr hat nur ein Teil, sonst gewinnt der Startspieler zu oft. Die nächste Uhr beginnt der Letzte.
- **Gangprobe:** Jeder stellt mit 7 Griffen Uhren auf der Zeitwaage ein. Die Hebel haften und rutschen dann. Wenigste Fehlerpunkte gewinnen.
- **Kundenuhren:** 30 Rätsel für einen allein. Fehler zeigen sich erst beim Aufziehen.

| Datei | Inhalt |
|---|---|
| `regeln.js` | Zapfenraster, Drehrichtung, Kraftweg, Punkte, Bots. Läuft auch in Node. |
| `aufgaben.js` | die Kundenuhren, erzeugt mit `test/aufgaben.js` |
| `gang.js`, `gangspiel.js` | Gangprobe: Rechnung und Bedienung |
| `zeichnen.js`, `ton.js` | Bilder und Geräusche |
| `spiel.js` | Ablauf, Menü, Räderwerk, Kundenuhren |

**Raster:** Zapfen im Dreiecksraster, Abstand 1. Trieb 12 Zähne, Radius 0,5. Rad 30 Zähne, Radius √3 − 0,5. Trieb an Trieb kämmt bei Abstand 1, Trieb an Rad bei √3, Rad an Rad nie. Weil 12 und 30 durch 6 teilbar sind, passen die Zähne überall.

**Aus der Quelle:** Abfall vor Gang einstellen, 270 bis 310 Grad Schwung liegend, weniger hängend, Abfall unter 0,5 ms gut ([Witschi, Prüfmethoden](https://www.witschi.com/wp-content/uploads/firmwares/PUrQ7loZ/20251118_-witschi_pruefmethoden-mechanischer-uhren_de.pdf)); Chronometer −4 bis +6 s/Tag, bis 1 ms noch annehmbar, Magnetismus macht die Uhr schnell bei gesundem Schwung ([Straphabit](https://straphabit.com/blogs/straphabit-reviews/how-to-use-a-timegrapher)). **Fürs Spiel gesetzt:** wie weit ein Hebel wirkt, dass der Klötzchenträger den Rücker zu einem Viertel mitnimmt, +150 s/Tag durch Magnetismus, die Fehlerpunkte.

Gespeichert wird unter `unruhestifter.v1` (Einstellungen, Sterne, laufende Partie). Die Sterne hängen an der Nummer der Uhr: neue nur hinten anhängen. Wer etwas ändert, erhöht die `?v=`-Nummern in `index.html`.

Prüfen:

```
node uhren/test/regeln.js 100 2      # Bots gegeneinander, Besetzung 0 bis 5
node uhren/test/aufgaben.js          # alle Kundenuhren lösbar?
python3 -m http.server 8123 &
node uhren/test/handy.js 6 /tmp      # ganze Partie mit Fingern; auch -1, a9 (Kundenuhr 9), g6 (Gangprobe)
```

Schriften: Federo und Cabin, beide SIL Open Font License, siehe `fonts/`.
