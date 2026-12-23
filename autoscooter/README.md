# Autoscooter

Ein Knopf je Mensch, eine Platte hoch über dem Rummelplatz: die anderen runterschubsen. Für 1 bis 6 Leute an einem Handy. Live: https://wuerfelduell.github.io/fun/autoscooter/

- **Steuern:** halten gibt Gas, loslassen dreht das Auto. Nach jedem Gasstoß dreht es andersherum.
- **Rundenarten:** drei Punkte gewinnen, jede Runde bringt einen. Im „Mix“ wechseln sie sich ab.
  - *Oben bleiben:* wer zuletzt oben ist. Nach 8 Sekunden bröckelt die Platte. Ausgeschiedene kreisen als Reifen herum und schießen sich hinein.
  - *Krone:* 9 Sekunden festhalten. Ein guter Rempler klaut sie. Wer fällt, schwebt gleich zurück.
  - *Sterne:* 7 sammeln. Harte Treffer und Stürze kosten Sterne.
- **Teams:** Rot und Blau gegen Gelb und Grün; zu zweit heißt das gemeinsam gegen die Bots. Teams brauchen bei Krone und Sternen etwas mehr.
- **Kisten:** Boxhandschuh, Gewicht, Turbo, Strom weg, Rettungsballon (ein Sturz frei), Ölspur.
- **Platten:** normal, Loch, Flipper, Karussell, Eis, Zahnrad, Kehrmaschine (ganz außen kommt der Besen nicht hin).
- **Rummel-Tour** für einen allein: zehn Stationen mit Boss und bis zu drei Sternen, in `tour.js`.
- **Bots** füllen auf vier Autos auf: lieb, normal, fies oder keine.

**Zu fünft und zu sechst** sitzen drei Leute an jeder langen Kante, egal wie das Handy liegt. Hier wird getippt statt gehalten: ein Tipper gibt kurz Gas (`C.tap`), mehrere verlängern es. Ein iPhone verwirft nämlich alle Berührungen, sobald es mehr als fünf sind. Die Platte ist größer, die Rempler sind sanfter, zwei Punkte gewinnen, Krone und Sterne brauchen weniger. Teams sind die beiden Tischseiten; zu fünft fährt dafür ein Bot mit.

Einstellungen, Tour-Sterne und Ton liegen im `localStorage` unter `autoscooter.*`. Nach Änderungen an JS oder CSS die `?v=` in `index.html` erhöhen.

Am Rechner: Leertaste, L, Q, P. Escape ist Pause.

| Datei | Inhalt |
|---|---|
| `engine.js` | Regeln und Physik, läuft auch in Node. Stellwerte oben in `C`. |
| `tour.js` | die Stationen der Tour |
| `bot.js` | der Bot, drückt denselben Knopf |
| `bild.js`, `ton.js` | Zeichnen und Geräusche |
| `game.js` | Ablauf, Knöpfe, Punkte |

Prüfen: `node autoscooter/test/simulate.js` (Dauer und Fairness), `node autoscooter/test/browser.js [Bilderordner]` (ganze Partien im simulierten Handy, braucht Playwright)
