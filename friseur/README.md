# Kahlschlag

Friseurspiel fürs Handy, 1 bis 6 Leute, reihum. Kein Build. Live: https://wuerfelduell.github.io/fun/friseur/

**Bei jeder Änderung alle `?v=` in `index.html` hochzählen**, sonst mischt das Handy alte und neue Dateien.

## Idee

Der Kopf ist nass, und nasses Haar ist länger als trockenes. Die gestrichelte Linie zeigt die trockene Wunschfrisur. Wie weit eine Strähne beim Föhnen hochspringt, muss man an ihrer Welligkeit abschätzen.

- **Haare lassen** (gegeneinander, allein gegen zwei Computer): Jeder macht reihum einen Schnitt am selben Kopf. Passt eine Strähne nach dem Föhnen, gehört sie dem, der sie zuletzt geschnitten hat (+1). Zu kurz kostet den, der sie zu kurz gemacht hat, 1, Ohr oder Nase 3. „Föhnen!“ beendet den Kopf: +5, wenn man dann vorne liegt, sonst −5. Je Partie einmal Haarwasser, Probeföhn und Schluckauf, je Kopf einmal die Maschine. Den nächsten Kopf beginnt, wer führt, weil spät dran zu sein ein Vorteil ist.
- **Salon** (allein oder gemeinsam reihum): 24 Köpfe, begrenzte Schnitte, dann Föhn und zwei trockene Schnitte zum Ausbessern. Sterne ab 50, 72 und 88 von 100.

Kein Hinweis während des Schneidens, was zu kurz ist. Das zeigt erst der Föhn, danach steht dabei, warum.

| Datei | Inhalt |
|---|---|
| `haar.js` | Strähnen, Wunschformen, Schnitt, Maschine, Schrumpfen, Urteil. Läuft auch in Node. |
| `kunden.js` | die Kundschaft. Neue nur hinten anhängen, `schnitte` mit `test/regeln.js` eichen |
| `regeln.js` | Partie, Punkte, Computerspieler. Läuft auch in Node. |
| `malen.js`, `ton.js` | Bilder (alles gezeichnet) und Geräusche |
| `spiel.js` | Ablauf und Bedienung |

Eine Strähne hat eine feste Mittellinie. Sichtbar ist davon `s · (1 − k · (1 − w))`: `s` Haarlänge, `k` Schwund, `w` Nässe. Der Schwund je Haartyp ist fürs Spiel gesetzt, nicht nachgemessen.

Gespeichert wird unter `kahlschlag.v1` (Sterne, Ton, Computerstärke, laufende Partie).

## Prüfen

```
node friseur/test/regeln.js 20        # Salon eichen, Computer gegeneinander
node friseur/test/handy.js 6 /tmp     # ganze Partie mit Fingern, s4 = Salonkunde 4 (braucht Playwright)
```

Schriften: Sansita Swashed und Albert Sans, SIL Open Font License, siehe `fonts/`.
