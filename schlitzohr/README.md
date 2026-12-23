# Schlitzohr

Eine Autorennbahn auf dem Wohnzimmerboden, ein Knopf je Mensch. Für 1 bis 6 Leute an einem Handy. Live: https://wuerfelduell.github.io/fun/schlitzohr/

- **Steuern:** halten gibt Gas, loslassen bremst. Bricht das Heck aus, ist es höchste Zeit; wer dann nicht loslässt, fliegt und verliert gut eine Sekunde.
- **Start:** Gas genau bei Grün gibt Schwung, zu früh drehen die Reifen durch.
- **Gerecht:** In der Weiche rückt jede Spur eine weiter. Bei vier Autos und vier Runden fährt jeder jede Spur einmal. Darum ist `lapsFor` immer ein Vielfaches der Spuren.
- **Gegeneinander:** Windschatten, Auffahren schiebt den Vordermann, wer hinausfliegt, räumt außen mit ab.
- **Auf der Bahn:** Blitz (kurzer Schub), Glibber (weniger Halt). Wer im Ziel ist, wirft den anderen mit jedem Druck Glibber in die Kurven.
- **Hilfen für Menschen:** ein weißer Ring zeigt am Start und nach dem Abflug das eigene Auto, ein gelb-roter Bogen, wie knapp das Heck hält.
- **Pokal 1:** Teppichrunde, Der Achter (Kreuzung auf einer Höhe), Sockensprung (nur mit Tempo), Licht aus (die Katze haut auf die Bahn).
- **Pokal 2:** Bahnübergang (Spielzeugzug), Herzrasen (Saugroboter quert die Bahn), Badetag (Pfützen), Überflieger (Sprung über die Kreuzung).
- **Wertung:** 5, 3, 2 und 1 Punkt je Rennen. Jede Strecke geht auch einzeln. Rekorde und allein gewonnene Pokale merkt sich das Handy.
- **Zu fünft und sechst:** je Strecke zwei Läufe zu höchstens drei Autos und drei Runden (`HEATS` in `game.js`), die Zeiten beider Läufe ergeben 8, 6, 4, 3, 2, 1 Punkte. Mehr als drei halten nie zugleich, weil ein iPhone höchstens fünf Finger meldet und sechs Spuren nicht auf die Bahn passen.
- **Bots** füllen auf vier Autos auf: lahm, flott, fies oder ohne. Sie reagieren so spät wie ein Daumen (`LEVELS` in `engine.js`) und fahren ruhiger, wenn sie den Menschen weit voraus sind.

Am Rechner: Leertaste, L, Q, P, B, M. Escape ist Pause.

| Datei | Inhalt |
|---|---|
| `engine.js` | Strecken, Physik und Bots, läuft auch in Node. Stellwerte oben in `C`, Strecken in `TRACKS`. |
| `bild.js`, `ton.js` | Zeichnen und Geräusche |
| `game.js` | Ablauf, Knöpfe, Punkte |

Prüfen: `node schlitzohr/test/simulate.js` (Tempo und Fairness), `node schlitzohr/test/menschen.js` (Anfänger, Geübte und Könner gegen jede Botstärke), `node schlitzohr/test/browser.js [Bilderordner]` (ganze Pokale im simulierten Handy, braucht Playwright)
