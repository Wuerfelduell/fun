# Backpfeife

Bäcker-Spiel für 1 bis 6 Leute an einem Handy, reihum. Alle backen in einem Ofen; Teig geht auf und schiebt die anderen Brote in die Glut oder über die Kante zum Dackel.
Live unter https://wuerfelduell.github.io/fun/backpfeife/

- **Zug:** höchstens ein Brot heraus und einen Teig hinein, dann vergeht Zeit. Teig wächst am stärksten quer zum Schnitt, also zielt man beim Drehen.
- **Wettbacken:** jeder für sich, sechs Öfen, auf Wunsch mit Computern. Eine Runde Backzeit ist immer eine Runde am Tisch, egal wie viele mitspielen; der Ofen wächst mit der Zahl der Leute.
- **Trinkgeld:** Der erste Platz hatte mit gleich starken Computern rund 9 Punkte Vorsprung auf den letzten. `TRINKGELD` gleicht das aus.
- **Nachtschicht:** 24 Nächte und eine Nacht des Tages, allein oder alle gemeinsam. Hier vergeht je Zug eine Drittelrunde.

| Datei | Inhalt |
|---|---|
| `regeln.js` | Teige, Öfen, Physik, Punkte, Computer. Ohne Bildschirm, läuft in Node. Alle Zahlen stehen oben. |
| `naechte.js` | die Nachtschichten und wie viele Züge sie haben |
| `bilder.js`, `ton.js` | Leinwand, Zeichen, Geräusche |
| `game.js` | Ablauf, Finger, Menüs. Speicher: `backpfeife.buch` (Sterne, Einstellungen), `backpfeife.partie1` und `backpfeife.partien` (laufende Partie allein und zu mehrt) |

Die Physik: Jedes Brot ist ein konvexes Vieleck mit 20 Ecken. Ein Takt besteht aus 24 kleinen Schritten, in denen alles ein wenig wächst und Überlappungen nach Masse auseinandergeschoben werden. Wer keinen Platz mehr hat, wächst nicht weiter. Der Computer probiert Plätze an Kopien des Ofens aus und rechnet mit 8 statt 24 Schritten.

Begriffe wie Gare, Schießer, Schwaden und Ankleben (Bäcker sagen Anschuss) stammen aus dem Handwerk. Backzeiten und Triebe sind fürs Spiel gewählt, kein Rezept.

Nach Änderungen: alle `?v=` in `index.html` erhöhen und

- `node backpfeife/test/simulate.js 4 [Ofen]`: Computer gegeneinander. Gut ist: kein Platz in der Reihenfolge ist deutlich besser, der Meister schlägt den Lehrling.
- `node backpfeife/test/naechte.js [Teil] [Teile]`: wie viele Züge jede Nacht braucht. Nötig, sobald sich Teige, Öfen oder Bestellungen ändern; Ergebnis in `ZUEGE` eintragen.
- `node backpfeife/test/browser.js [Bilderordner]`: 13 ganze Partien mit Fingern am simulierten Handy, etwa eine Minute.

Schriften: Shrikhand und Gabarito, beide SIL Open Font License, siehe `fonts/`.
