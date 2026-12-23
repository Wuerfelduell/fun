# Schlitzohr

Eine Autorennbahn auf dem Wohnzimmerboden, ein Knopf je Mensch. Für 1 bis 4 Leute an einem Handy. Live: https://wuerfelduell.github.io/fun/schlitzohr/

- **Steuern:** halten gibt Gas, loslassen bremst. Bricht das Heck aus, ist es höchste Zeit; wer dann nicht loslässt, fliegt und verliert gut eine Sekunde.
- **Start:** Gas genau bei Grün gibt Schwung, zu früh drehen die Reifen durch.
- **Gerecht:** In der Weiche rückt jede Spur eine weiter. Bei vier Autos und vier Runden fährt jeder jede Spur einmal. Darum ist `lapsFor` immer ein Vielfaches der Spuren.
- **Gegeneinander:** Windschatten, Auffahren schiebt den Vordermann, wer hinausfliegt, räumt außen mit ab.
- **Auf der Bahn:** Blitz (kurzer Schub), Glibber (weniger Halt).
- **Strecken:** Teppichrunde, Der Achter (Kreuzung auf einer Höhe), Sockensprung (nur mit Tempo), Licht aus (die Katze haut auf die Bahn).
- **Pokal:** alle vier Strecken, 5, 3, 2 und 1 Punkt. Oder eine einzelne Strecke.
- **Bots** füllen auf vier Autos auf: lahm, flott, fies oder ohne.

Am Rechner: Leertaste, L, Q, P. Escape ist Pause.

| Datei | Inhalt |
|---|---|
| `engine.js` | Strecken, Physik und Bots, läuft auch in Node. Stellwerte oben in `C`, Strecken in `TRACKS`. |
| `bild.js`, `ton.js` | Zeichnen und Geräusche |
| `game.js` | Ablauf, Knöpfe, Punkte |

Prüfen: `node schlitzohr/test/simulate.js` (Tempo und Fairness), `node schlitzohr/test/browser.js [Bilderordner]` (ganze Pokale im simulierten Handy, braucht Playwright)
