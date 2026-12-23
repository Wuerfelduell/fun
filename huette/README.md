# Abstich

Ein ganzes Hüttenwerk auf einem Bild: Hafen, Förderbänder, Sinteranlage, Hochofen, Stahlwerk, Strangguss, Kühlbecken, Breitband, Grobblech, Kaltwalzwerk, Verzinkung, Beschichtung und Werkbahn laufen gleichzeitig.
Live unter https://wuerfelduell.github.io/fun/huette/ und in der Spiele-App. Reines JavaScript ohne Build.

| Datei | Inhalt |
|---|---|
| `daten.js` | Anlagen mit Reglern, Verschleißteilen und Störungsfällen, Sorten mit Vorschriften, Rohstoffe, Handbuch |
| `werk.js` | Das Rechenmodell: Stoffe, Prozesswerte, Bahn, Verschleiß, Stillstand, Aufträge, Speichern (`abstich.v1`). Ohne Bild, läuft in Node |
| `bild.js` | Das Werksbild mit Tag und Nacht |
| `schnitt.js` | Schnittbild je Anlage, zeigt echte Werte |
| `hand.js` | Handgriffe (`Hand.start(name, titel, fertig)`) |
| `ui.js` | Oberfläche |

**Rechengröße** ist die Schmelze zu 180 t. Sie heißt im Code Los und trägt ihre Messwerte in `w` bis zur Prüfung mit.

**Grundsatz:** Das Spiel zeigt Anzeige und Vorschrift nebeneinander, sagt aber nie, was zu tun ist. Ob es passt, sagt die Prüfung am Ende, dort steht auch die Erklärung.

**Neue Sorte:** Eintrag in `PRODUKT` mit Weg und `soll`. `test/simulate.js` prüft, ob es Einstellungen gibt, die alle Vorschriften einhalten.

**Neues Teil:** Eintrag unter `teile` der Anlage, mit eigenem Fall. Wie es die Werte verschlechtert, steht in den Prozessfunktionen in `werk.js` (`schlimm`).

**Prüfen:** `node test/simulate.js` und `node test/browser.js` (Teile a, b und h können nebeneinander laufen).

**Nach jeder Änderung** die Zahl hinter `?v=` in `index.html` erhöhen.

Die Zahlen sind gerundete Richtwerte zum Lernen, keine Werksvorschrift. Werk und Kunden sind erfunden.
