# Spanferkel

Tischlerei: Möbel bauen und reparieren, allein als Werkstatt oder zu zweit bis zu sechst reihum im Duell. Vanilla JS, SVG und Canvas, kein Build.

**Bei jeder Änderung `?v=` in `index.html` hochzählen**, sonst mischt das Handy alte und neue Dateien.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `daten.js` | Mängel, Werkzeugwand, Maschinen, 11 Möbel mit ihren Arbeiten, Handbuch |
| `faelle.js` | 14 Reparaturen: Prüfungen, Maßnahmen, Fälle mit Messwerten und Auflösung |
| `bude.js` | Regeln: Zeit, Geld, Reihenfolge, Trocknen, Neumachen, Übergabe, Speichern (`spanferkel.v1`) |
| `holz.js` | gerechnete Maserung je Holzart, Quaderzeichner für Möbel |
| `bilder.js` | die Möbel aus Quadern je nach Baustand, Werkstatt, Werkzeugbilder |
| `ui.js` | Startseite, Hobelbank, Werkzeugwand, Listen |
| `duell.js` | Duell reihum: Holz ziehen, Handgriffe, Gemeinheiten, Belastungsprobe. Zu fünft und zu sechst kürzer (`LAUF_VIELE`) |
| `hand.js` | Rahmen der Handgriffe: Canvas, Finger, Ton, Fragebogen |
| `griffe-*.js` | die Handgriffe: Zuschnitt, Verbindung, Oberfläche und Einbau |

## Eine Arbeit (`arb` in `daten.js`)

- `w`: Werkzeug an der Wand. `nach`: muss vorher fertig sein. `offen`: der Satz, der bei anderen Arbeiten sagt, was fehlt.
- `spiel` und `p`: Handgriff und Werte. `wahl` und `urteil`: stattdessen eine Entscheidung.
- `klinge`: wird dabei stumpfer. `masch`: geht auch mit der Maschine. `braucht`: geht nur damit. `trocken`: Stunden bis zum Weitermachen.

## Regeln, die bleiben sollen

- Keine Hinweise auf den nächsten Schritt. Gesagt wird nur, was im Weg ist.
- Fehler bleiben still, bis jemand prüft oder übergibt. Dann kommen Messwert und Erklärung. Im Duell kommen sie sofort.
- Jede Arbeit lässt sich über den Arbeitszettel neu machen, jede Maßnahme bei Reparaturen auch.
- Nach einem fertigen Teilschritt (Sägeschnitt, Brett an der Kreissäge) muss der Finger neu ansetzen.
- `Hand.jetzt.spiel.stand()`, `.schluss()` und `Hand.jetzt.punkt(x, y)` sind für Tests und das Duell da.

## Quellen

Alle Texte sind in eigenen Worten. Nachgesehen:

- Klötze am Glas, Lage und Abstand zur Ecke: baunetzwissen.de, hausjournal.net
- Schwindmaß von Fichte: hausjournal.net
- Offene Zeit, Leimmenge, Pressdruck, Holzfeuchte beim Leimen: Datenblatt Ponal Wasserfest
- Topfbohrung 35 mm, 13 mm tief: sanier.de
- Steigung, Auftritt, Schrittmaß: sanier.de
- Zapfen ein Drittel der Holzdicke, von beiden Seiten stemmen: heimwerker.de

Allgemeines Fachwissen ohne nachgeschlagene Quelle: Schwindmaße der anderen Hölzer, Schräge der Schwalben, Abstand Topf zu Türkante, Körnungen, Schärfwinkel, Wärmebehandlung gegen Holzwurm, Luft unter Türen. Preise und Arbeitszeiten sind für das Spiel vereinfacht.
