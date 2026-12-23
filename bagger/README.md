# Tiefstapler

Baggerspiel, reihum an einem Handy. Eine Grube im Querschnitt, ein Bagger, ein Löffel voll je Zug.

- **Wettbaggern** (gegen 1 oder 3 Computer, zu zweit bis zu sechst): Aushub, Funde und Fahnen bringen Taler.
- **Aufträge** (allein oder bis zu sechst gemeinsam): 24 Gruben mit begrenzter Zahl an Löffeln, je drei Sterne.

## Dateien

| | |
|---|---|
| `regeln.js` | Boden, Löffel, Rutschen, Funde, Felder, Taler. Ohne Bildschirm, läuft in Node. Alle Zahlen stehen oben. |
| `plaene.js` | Formen, Böden, Zufallsgruben, die 24 Aufträge. Neue nur hinten anhängen, die Sterne hängen an der Nummer. |
| `ziele.js` | Löffelgrenzen der Aufträge, erzeugt von `test/ziele.js` |
| `bot.js` | Computer: probiert Striche an Kopien der Grube aus |
| `bild.js`, `figuren.js`, `ton.js` | Leinwand, kleine SVG-Bilder, Geräusche aus dem Synthesizer |
| `spiel.js` | Züge, Finger, Joker, Wetter, Menüs, Speicher (`tiefstapler.v1`) |

## Wie der Boden rechnet

240 Spalten zu 5 cm. Jede hat eine Oberkante des gewachsenen Bodens (`s`) und losen Boden darauf (`l`). Jede Bodenart hält eine senkrechte Wand bis zu einer gewissen Höhe (`c`) und darüber einen Böschungswinkel (`t`). Was steiler ist, wird lose und fließt ab. Regen und Rüttler senken beides. Die Winkel lehnen sich an die üblichen Baugruben-Regeln an (weich 45, steifer Lehm 60, Fels 80 Grad), sind aber fürs Spiel gerundet und keine Auskunft für echte Gruben.

`Plaene.mach` flacht jeden Plan so weit ab, dass er im jeweiligen Boden trocken von selbst steht. Sonst wäre er nicht schaffbar.

## Prüfen

```
node bagger/test/regeln.js plaene          # steht jeder Plan?
node bagger/test/regeln.js klein|mittel|gross
node bagger/test/ziele.js                  # nach Änderungen an Regeln oder Aufträgen: schreibt ziele.js neu
python3 -m http.server 8123 &
node bagger/test/handy.js m6 mittel /tmp   # ganze Partie mit Fingern; auch b1, b3, a13 (Auftrag 13)
```

Nach jeder Änderung alle `?v=` in `index.html` hochzählen.
