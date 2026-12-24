# Schlüsselreiz

Schlüsseldienst-Spiel für 1 bis 6 Leute an einem Handy, reihum. Alle feilen am selben Schlüssel, um ausgesperrte Kunden heimzubringen.
Live unter https://wuerfelduell.github.io/fun/schluessel/

- **Schloss:** 4 bis 7 Kerben, jede mit geheimer Tiefe 1 bis 6. Nachbarn unterscheiden sich höchstens um 2 Stufen (Waldi 1, Graf Zahnweh 3).
- **Zug:** eine Kerbe beliebig viele Stufen tiefer feilen, dann probieren. „Klemmt noch“: zu flach. „Klick“: genau richtig. „Zu tief“: wird mit Kaugummi gestopft und ist erledigt.
- **Hinweise** des Kunden stimmen immer, nur bei Party-Paul ist genau einer falsch. Die Merkpunkte am Schlüssel rechnen Proben, Hörrohr und Nachbarregel mit, die Hinweise absichtlich nicht.
- **Wettfeilen:** Ein Klick bringt 1 je Stufe dieses Zugs plus das Trinkgeld der Kerbe (jedes „Klemmt noch“ legt 1 dazu). Zu tief kostet 2, die letzte Kerbe bringt 2 extra. Wer am wenigsten hat, beginnt beim nächsten Kunden. Vier Kunden, zu fünft und sechst drei.
- **Notdienst:** 24 Aufträge und einer für jeden Tag, allein oder gemeinsam. Jede Probe kostet Geduld, der dritte Kaugummi bricht den Schlüssel ab. Bei jedem Versuch ist das Schloss neu, nur beim Auftrag des Tages nicht.

| Datei | Inhalt |
|---|---|
| `kunden.js` | die zehn Kunden, ihre Sonderregeln und Sprüche |
| `regeln.js` | Schlösser, Hinweise, Proben, Werkzeug, Computer. Ohne Bildschirm, läuft in Node. Alle Zahlen stehen oben. |
| `auftraege.js` | die Aufträge und ihre Sterne |
| `bild.js`, `ton.js` | Kunden, Türen, Schlüssel und Schloss, Geräusche |
| `game.js` | Ablauf, Finger, Menüs. `STRICH` ist der Reibeweg je Stufe. Speicher: `schluesselreiz.buch` (Sterne, Einstellungen), `schluesselreiz.partie` (laufende Partie) |

Nach Änderungen: alle `?v=` in `index.html` erhöhen und

- `node schluessel/test/simulate.js 100`: Computer gegeneinander. Gut ist: kein Sitzplatz ist deutlich besser, der Meister schlägt den Gesellen.
- `node schluessel/test/auftraege.js`: rechnet Geduld und Sterne aus. Nötig, sobald sich Regeln, Kunden oder Aufträge ändern; Ergebnis in `ZIELE` eintragen. Neue Aufträge nur hinten anhängen, die Sterne hängen an der Nummer.
- `node schluessel/test/browser.js [Bilderordner]`: 14 ganze Partien mit Fingern am simulierten Handy, etwa eine halbe Minute.

Schriften: Rowdies und Red Hat Text, beide SIL Open Font License, siehe `fonts/`.
