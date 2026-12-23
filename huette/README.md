# Abstich

Ein ganzes Hüttenwerk auf einem Bild: Hafen, Förderbänder, Sinteranlage, Hochofen, Stahlwerk, Strangguss, Kühlbecken, Breitband, Grobblech, Kaltwalzwerk, Verzinkung, Beschichtung, Kraftwerk, Elektroofen und Werkbahn laufen gleichzeitig.
Live unter https://wuerfelduell.github.io/fun/huette/ und in der Spiele-App. Reines JavaScript ohne Build.

| Datei | Inhalt |
|---|---|
| `daten.js` | Anlagen mit Reglern, Verschleißteilen und Störungsfällen, Sorten mit Vorschriften, Rohstoffe, Handbuch |
| `faelle.js` | Zweiter Störungsfall je Teil (der erste steht in `daten.js`), damit Auswendiglernen nicht hilft |
| `werk.js` | Das Rechenmodell: Stoffe, Prozesswerte, Bahn, Verschleiß, Stillstand, Aufträge, Speichern (`abstich.v1`). Ohne Bild, läuft in Node |
| `bild.js` | Das Werksbild mit Tag und Nacht |
| `schnitt.js` | Schnittbild je Anlage, zeigt echte Werte |
| `hand.js` | Handgriffe (`Hand.start(name, titel, fertig, opt)`). `blasen` und `walzen` fahren eine echte Schmelze, ihr Ergebnis (`l.hand`) ersetzt das Rezept |
| `ui.js` | Oberfläche |

**Rechengröße** ist die Schmelze zu 180 t. Sie heißt im Code Los und trägt ihre Messwerte in `w` bis zur Prüfung mit.

**Grundsatz:** Das Spiel zeigt Anzeige und Vorschrift nebeneinander, sagt aber nie, was zu tun ist. Ob es passt, sagt die Prüfung am Ende, dort steht auch die Erklärung.

**Neue Sorte:** Eintrag in `PRODUKT` mit Weg und `soll`. `test/simulate.js` prüft, ob es Einstellungen gibt, die alle Vorschriften einhalten.

**Neues Teil:** Eintrag unter `teile` der Anlage, mit eigenem Fall, dazu ein zweiter in `faelle.js`. Wie es die Werte verschlechtert, steht in den Prozessfunktionen in `werk.js` (`schlimm`).

**Spielstände:** Neue Felder gehören in `frisch()` in `werk.js`. `auffrischen()` ergänzt beim Laden alles, was einem alten Stand fehlt: Regler, Sorten, Teile, Rohstoffe. `test/stand_v1.json` ist ein Stand aus der ersten Fassung, `test/browser.js` lädt ihn.

**Elektroofen:** Anlage mit `kauf`, sie ist erst da, wenn sie gebaut ist (`W.da(id)`). Welcher Ofen einen Auftrag macht, steht in `auftrag.ofen`. `auftrag.gruen` verlangt zusätzlich höchstens 0,8 t CO₂ je Tonne.

**Prüfen:** `node test/simulate.js` und `node test/browser.js` (Teile a, b, c, d, n und h können nebeneinander laufen).

**Nach jeder Änderung** die Zahl hinter `?v=` in `index.html` erhöhen.

**Quellen der wichtigsten Zahlen:** Zinkauflagen aus der Produktinformation Feinblech Z von thyssenkrupp, S355MC aus dem Datenblatt SSAB Domex 355MC, S355G10+M nach EN 10225, Tiefziehband aus US-Patent 5123971, Hochofenwerte aus einem veröffentlichten Betriebsbericht der HKM, Bandbeschichtung aus dem Knowledge Center von UL Prospector. Gas- und Strommengen, Kupfer, CO₂ und die Vorschriften der übrigen Sorten sind Richtwerte aus allgemeinem Wissen.

Die Zahlen sind gerundet und zum Lernen gedacht, keine Werksvorschrift. Werk und Kunden sind erfunden.
