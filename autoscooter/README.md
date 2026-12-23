# Autoscooter

Ein Knopf je Mensch, eine Platte hoch über dem Rummelplatz: die anderen runterschubsen. Für 1 bis 4 Leute an einem Handy. Live: https://wuerfelduell.github.io/fun/autoscooter/

- **Steuern:** halten gibt Gas, loslassen dreht das Auto. Nach jedem Gasstoß dreht es andersherum.
- **Runde:** wer zuletzt oben ist, bekommt den Punkt. Drei Punkte gewinnen. Nach 8 Sekunden bröckelt die Platte von außen nach innen.
- **Raus und trotzdem dabei:** Ausgeschiedene kreisen als Reifen um die Platte, ein Druck schießt ihn hinein.
- **Kisten:** Boxhandschuh (ein sehr harter Stoß), Gewicht (groß und schwer), Turbo, Strom weg (alle anderen stehen kurz).
- **Platten:** normal, mit Loch, mit Flipperpilzen, als Karussell.
- **Bots** füllen auf vier Autos auf: lieb, normal, fies oder ohne. Einstellen unter Pause, „Spieler und Bots“.

Am Rechner: Leertaste, L, Q, P. Escape ist Pause.

| Datei | Inhalt |
|---|---|
| `engine.js` | Regeln und Physik, läuft auch in Node. Stellwerte oben in `C`. |
| `bot.js` | der Bot, drückt denselben Knopf |
| `bild.js`, `ton.js` | Zeichnen und Geräusche |
| `game.js` | Ablauf, Knöpfe, Punkte |

Prüfen: `node autoscooter/test/simulate.js` (Dauer und Fairness), `node autoscooter/test/browser.js [Bilderordner]` (ganze Partien im simulierten Handy, braucht Playwright)
