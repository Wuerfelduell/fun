# Eselsrücken

Rangierbahnhof mit Ablaufberg, für einen Menschen am Handy im Hochformat.
Live unter https://wuerfelduell.github.io/fun/eselsruecken/

| Datei | Inhalt |
|---|---|
| `engine.js` | Regeln ohne Bildschirm: Gleisplan, Rollen, Bremse, Berglok, Zugbildung (`reihung`). Stellgrößen in `C` |
| `plan.js` | die zehn Schichten, das Würfeln der Wagen und der Rechner, der jede Schicht zur Probe fährt. Abfahrtszeit = Zeit des Rechners mal `luft` |
| `bild.js`, `game.js`, `ton.js` | Zeichnung, Bedienung, Geräusche |

Vorn im Zug ist unten im Gleis. Ein Wagen `{linie, halt}` ist an keinen Zug gebunden, `zug` dient nur dem Rechner.

Echte Vorschriften im Spiel: letztes oder vorletztes Fahrzeug braucht eine wirkende Bremse (EBO § 35), Schutzwagen zwischen
Klasse 1 und Klasse 3 (RID 7.5.3), Rangierzettel „vorsichtig verschieben“. Die 5 und 2,5 km/h beim Aufstoßen sind Spielwerte.

Prüfen: `node eselsruecken/test/simulate.js` und `node eselsruecken/test/browser.js [Bilderordner]`.
Bei Änderungen `?v=` in `index.html` hochzählen.
