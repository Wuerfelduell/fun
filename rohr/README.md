# Rohrkrepierer

Installateur-Spiel: Störungen an Heizung, Wasser und Abfluss suchen, Bäder und Heizungen einbauen. Allein mit eigenem Betrieb oder reihum zu zweit bis zu sechst. Vanilla JS, SVG und Canvas, kein Build.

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
- Reihum: `saat` gibt allen dieselbe Aufgabe. Zu fünft und sechst sind zwei statt drei Häuser voreingestellt, damit die Partie nicht länger dauert, und beim Handgriff punkten die besten drei.

## Test

Server auf Port 8123 im Ordner darüber, dann `node test/browser.js griffe|faelle|bau|reihum|bilder`, bei `reihum` dahinter die Zahl der Leute. Er tippt sichtbare Knöpfe und macht die Handgriffe mit echten Fingerbewegungen.

## Quellen

Alle Texte in eigenen Worten. Nachgesehen:

- Druckprobe Trinkwasser (11 bar, 10 Minuten, unverpresst 3 bar): Prüfprotokoll nach ÖNORM EN 806-4, geberit.at
- Gefälle 1 bis 5 % (ÖNORM B 2501): Geberit Leitfaden Abwasser, geberit.at
- Speicher 60 °C, Zirkulation 55 °C: ÖNORM B 5019, wko.at. Auslauf 55 °C, 70 °C für 3 Minuten: Merkblatt Warmwasser der Med Uni Graz zu ÖNORM B 1921. Kaltwasser höchstens 25 °C, im Ein- und Zweifamilienhaus genügen am Auslauf 50 °C: Vortrag zu ÖNORM B 1921, wko.at. Wachstum bei 25 bis 45 °C: AGES
- Leitungen frühestens 72 Stunden vor dem Betrieb füllen, sonst alle 72 Stunden spülen: nussbaum.ch (Schweizer Richtlinie)
- Vordruck Höhe plus 0,3 bar, Fülldruck 0,3 bis 0,5 bar darüber, heiß 0,5 bar unter dem Sicherheitsventil, Weichlöten bis 28 mm: haustechnikdialog.de
- Fußbodenheizung 4 bis 6 bar, ablesen nach 30, 60 und 90 Minuten (EN 1264-4): haustechnikdialog.de. Aufheizen nach 21 und 7 Tagen: Protokoll von Vogel & Noot
- 2100 Volllaststunden im Einfamilienhaus ohne Warmwasser (VDI 2067, gilt für Düsseldorf): haustechnikdialog.de. Gegenprobe mit der Schweizer Formel, Liter durch 265: 8 kW im Spiel wären dort 7,3 kW
- Leistung bei 55/45 °C: gerechnet mit dem Exponenten 1,3 (sbz-monteur.de), (30/50)^1,3 = 0,51
- Kein Absperrhahn zwischen Sicherheitsventil und Speicher, Tropfen nur beim Aufheizen: Montageanleitung auf hornbach.at
- Schlauch im Pool: Rohrbelüfter Typ HD reicht nur bis Kategorie 3, Pool ohne Aufbereitung braucht freien Auslauf (EN 1717): bdew.de
- Rückstauklappe zwei Mal im Jahr: Land Steiermark
- Gasgeruch, 128, Prüfabstände: Land Tirol, Stadt Wien (MA 36)

Allgemeines Fachwissen ohne nachgeschlagene Quelle: Dübel, Hanflagen, Heizkurven, Lautstärke und Durchfluss der Pumpe. Preise, Zeiten und das Rechenmodell sind vereinfacht.
