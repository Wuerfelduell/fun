# Eselsrücken

Rangierbahnhof mit Ablaufberg im Hochformat: 15 Schichten, Tagesdienst und Dauerdienst für einen, Wettdienst reihum für 2 bis 6. Zu fünft und sechst ist er kürzer, und jeder hat eine eigene, gleich schwere Wagenreihe (`wetteKurz`).
Live unter https://wuerfelduell.github.io/fun/eselsruecken/

| Datei | Inhalt |
|---|---|
| `engine.js` | Regeln ohne Bildschirm: Gleisplan, Rollen, Bremse, Berglok, Zugbildung (`reihung`). Stellgrößen in `C` |
| `plan.js` | die Schichten, Tages-, Dauer- und Wettdienst, das Würfeln der Wagen und der Rechner, der jede Schicht zur Probe fährt. Abfahrtszeit = Zeit des Rechners mal `luft` |
| `bild.js`, `game.js`, `ton.js` | Zeichnung, Bedienung, Geräusche |

Vorn im Zug ist unten im Gleis. Ein Wagen `{linie, halt}` ist an keinen Zug gebunden, `zug` dient nur dem Rechner.

Echte Vorschriften im Spiel: letztes oder vorletztes Fahrzeug braucht eine wirkende Bremse (EBO § 35), Schutzwagen zwischen
Klasse 1 und Klasse 3 (RID 7.5.3), Rangierzettel „vorsichtig verschieben“. Die 5 und 2,5 km/h beim Aufstoßen sind Spielwerte.

Weiterspielen: `game.js` schreibt jeden Handgriff mit seinem Zeitschritt mit (`hand()`), gespeichert wird nur Plan und Protokoll
(`eselsruecken.v1`, Feld `lauf`). Beim Fortsetzen läuft alles nach. Deshalb darf die Oberfläche die Regeln nur über `hand()` ändern, und
wer `engine.js` oder `plan.js` so ändert, dass ein Lauf anders ausginge, zählt `FASSUNG` hoch. Sterne und Rekorde bleiben davon unberührt.

Prüfen: `node eselsruecken/test/simulate.js` und `node eselsruecken/test/browser.js [Bilderordner]`.
Bei Änderungen `?v=` in `index.html` hochzählen.
