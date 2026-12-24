# Stangenware

Gerüstbauer-Spiel fürs Handy, 1 bis 6 Leute, reihum. Kein Build. Live: https://wuerfelduell.github.io/fun/geruest/

**Bei jeder Änderung alle `?v=` in `index.html` hochzählen**, sonst mischt das Handy alte und neue Dateien.

## Idee

Das Gerüst wird abgebaut, obwohl oben noch gearbeitet wird. Es biegt sich, schwankt und stürzt nach einer echten Rechnung ein.

- **Abbauen** (gegeneinander, allein gegen zwei Computer): Jeder zieht reihum ein Teil heraus und bekommt dessen Punkte. Danach wird die Ansage wahr: Jemand geht ein Feld weiter, der Kran liefert etwas Schweres (frühestens jeden vierten Zug, dann mit halber Wahrscheinlichkeit, ein fester Takt träfe immer dieselben Plätze), oder es weht. Kleine Verluste kosten 1 je Teil. Ab 6 Teilen oder bei einem Absturz ist die Baustelle vorbei: −8 und −2 je Absturz. Drei Baustellen, ab vier Leuten zwei. Wer anfängt, wird gelost, denn früh dran zu sein ist ein kleiner Vorteil. Die nächste Baustelle beginnt, wer hinten liegt. Je Partie einmal Jause (aussetzen), Pfiff (Ansage selbst wählen) und Akkord (zwei Teile).
- **Aufbauen** (allein oder gemeinsam, reihum je drei Teile): 24 Aufträge. Billig bauen, bei der Abnahme steigen alle hinauf, dann bläst der Wind von beiden Seiten.

Ob ein Teil trägt, merkt man am Klopfen, am Widerstand beim Ziehen und daran, wie langsam und weit das Gerüst schwingt. Eine Warnung gibt es nicht.

| Datei | Inhalt |
|---|---|
| `statik.js` | Stabwerk mit Steifigkeitsmatrix, Knicken, abhebenden Füßen, fortschreitendem Einsturz. Läuft auch in Node. |
| `regeln.js` | Baustellen, Zug, Punkte, Computerspieler. Läuft auch in Node. |
| `auftraege.js` | die 24 Aufträge und die Abnahme. Neue nur hinten anhängen, die Sterne hängen an der Nummer |
| `buehne.js` | zeigt Biegen, Schwanken, Einsturz und Leute, Biegung 15-fach übertrieben |
| `malen.js`, `ton.js` | Bilder (alles gezeichnet) und Geräusche |
| `spiel.js` | Ablauf und Bedienung |

Die Gewichte und Steifigkeiten sind fürs Spiel gesetzt, viel weicher als ein echtes Gerüst.

Gespeichert wird unter `stangenware.v1` (Sterne, Ton, Computerstärke, laufende Partie).

## Prüfen

```
node geruest/test/regeln.js 10 1 4        # Computer gegeneinander: 10 Partien, Stärke 1, vier Leute
node geruest/test/auftraege.js 0 6 9      # billigste Lösung für Auftrag 0 bis 5 suchen, je 9 Sekunden
node geruest/test/handy.js 6 /tmp         # ganze Partie mit Fingern (braucht Playwright), Aufträge siehe Dateikopf
```

Nach Änderungen an `statik.js` oder an Gewichten `gut` in `auftraege.js` neu suchen.

Schriften: Big Shoulders Display und Atkinson Hyperlegible Next, SIL Open Font License, siehe `fonts/`.
