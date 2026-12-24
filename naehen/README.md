# Platzangst

Schneider-Spiel für 1 bis 6 Leute an einem Handy, reihum. Alle nähen am selben Anzug, während der Kunde darin isst. Wo eine Speise hinrutscht, zieht es an den Nähten.
Live unter https://wuerfelduell.github.io/fun/naehen/

- **Zug:** höchstens eine Naht nähen, dann eine von vier Speisen servieren. An einer Naht zieht die Summe dessen, was in den beiden Teilen links und rechts steckt. Zieht es stärker, als das Garn hält, platzt sie.
- **Platzen:** Beide Teile sind danach leer, und jeder Nachbar, der über eine geschlossene Naht dranhängt, bekommt 1 dazu. So entstehen Kettenreaktionen. Es reißt immer die engste Naht zuerst.
- **Nähmaschine:** Finger halten und den Stoff so ziehen, dass die Linie unter der Nadel bleibt. Sauber hält 1 mehr, krumm 1 weniger. Wer das nicht will, stellt im Menü „Näht von selbst“ ein.
- **Schluss:** Der Kunde singt drei Töne. Überall +1, bei den zwei hohen Tönen in je einer zufälligen Zone +2.
- **Festmahl:** jeder für sich, auf Wunsch mit Computern. Jede Naht zählt, was an ihr zieht, Goldfaden doppelt, jede fremde geplatzte Naht 2. `TRINKGELD` gleicht den Vorteil der späteren Plätze aus.
- **Aufträge:** 24 und einer für jeden Tag, allein oder alle gemeinsam. Es zählt, wie viele Nähte am Ende halten.

| Datei | Inhalt |
|---|---|
| `kunden.js` | Schnittmuster der sechs Kunden. Nähte entstehen von selbst, wo zwei Teile eine Kante teilen. |
| `regeln.js` | Garne, Speisen, Platzen, Punkte, Computer. Ohne Bildschirm, läuft in Node. Alle Zahlen stehen oben. |
| `auftraege.js` | die Aufträge und ihre Sterne |
| `bild.js`, `ton.js` | Kunden, Nähte, Speisen, Geräusche |
| `maschine.js` | die Nähmaschine |
| `game.js` | Ablauf, Finger, Menüs. Speicher: `platzangst.buch` (Sterne, Einstellungen), `platzangst.partie1` und `platzangst.partien` (laufende Partie) |

Nach Änderungen: alle `?v=` in `index.html` erhöhen und

- `node naehen/test/simulate.js 200 [Kunde]`: Computer gegeneinander. Gut ist: kein Platz in der Reihenfolge ist deutlich besser, der Meister schlägt den Lehrling.
- `node naehen/test/auftraege.js`: rechnet die Sterne aus. Nötig, sobald sich Regeln, Kunden oder Aufträge ändern; Ergebnis in `ZIELE` eintragen. Neue Aufträge nur hinten anhängen, die Sterne hängen an der Nummer.
- `node naehen/test/browser.js [Bilderordner]`: 13 ganze Partien mit Fingern am simulierten Handy, etwa eine Minute.

Schriften: Gorditas und Sofia Sans Semi Condensed, beide SIL Open Font License, siehe `fonts/`.
