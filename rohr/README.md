# Rohrkrepierer

Installateur-Spiel: Störungen an Heizung, Wasser und Abfluss suchen, Bäder und Heizungen einbauen. Allein mit eigenem Betrieb oder reihum zu zweit bis zu viert. Vanilla JS, SVG und Canvas, kein Build.

**Bei jeder Änderung `?v=` in `index.html` hochzählen**, sonst mischt das Handy alte und neue Dateien.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `anlage.js` | Die drei Anlagen: Rechenmodell, Bauteile, Messungen |
| `faelle.js` | Teile für den Bus, Arbeiten (`TUN`), Störungen (`FALL`) mit Erklärung |
| `daten.js` | Mängel, Werkzeug, Einbau-Aufträge (`BAU`), Handbuch |
| `bilder.js` | Haus mit Anlage, Einbau-Baustellen |
| `firma.js` | Regeln: Betrieb, Abrechnung, Speichern (`rohrkrepierer.v1`), dazu `Reihum` (`rohrkrepierer.reihum.v1`) |
| `ui.js` | Menüs, Listen, Ablauf |
| `hand.js`, `griffe-*.js` | Rahmen und die 18 Handgriffe |

## Eine Störung dazutun

1. In `anlage.js` wirkt ein neuer Defekt `s.F.name` auf Druck, Durchfluss oder Text einer Messung.
2. In `faelle.js` heilt mindestens eine Arbeit diesen Namen (`heilt`), und die Arbeit steht bei einem Teil derselben Anlage unter `tun`.
3. Der Fall in `FALL` heißt gleich wie der Defekt. Klage und Erklärung müssen zu den gerechneten Werten passen.

## Regeln, die bleiben sollen

- Keine Hinweise auf den nächsten Schritt. Gesagt wird nur, was im Weg ist.
- Alles Sichtbare im Haus lässt sich antippen.
- Fehler bleiben still, bis abgenommen wird, dann kommt die Erklärung. Jede Einbau-Arbeit hat „Noch einmal machen“.
- `offen` bei einem Mangel heißt: Die Störung ist trotz Arbeit nicht behoben.
- Reihum: `saat` gibt allen dieselbe Aufgabe.

## Test

Server auf Port 8123 im Ordner darüber, dann `node test/browser.js griffe|faelle|bau|reihum|bilder`. Er tippt sichtbare Knöpfe und macht die Handgriffe mit echten Fingerbewegungen.

## Quellen

Alle Texte in eigenen Worten. Nachgesehen:

- Druckprobe Trinkwasser (11 bar, 10 Minuten, unverpresst 3 bar): Prüfprotokoll nach ÖNORM EN 806-4, geberit.at
- Fülldruck 0,3 bis 0,5 bar über dem Vordruck, Weichlöten bis 28 mm, Estrich nach 21 und 7 Tagen aufheizen: haustechnikdialog.de
- Speicher 60 °C, Auslauf 55 °C, Kaltwasser höchstens 20 °C: Merkblatt Warmwasser der Med Uni Graz zu ÖNORM B 1921

Allgemeines Fachwissen ohne nachgeschlagene Quelle: Leistung bei 55/45 °C, Heizlast aus Ölverbrauch, Gefälle, 6 bar bei der Fußbodenheizung, Sicherheitsgruppe, Dübel, Hanflagen. Preise, Zeiten und das Rechenmodell sind vereinfacht.
