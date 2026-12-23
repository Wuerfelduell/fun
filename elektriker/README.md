# Wackelkontakt

Elektriker spielen: Störungen suchen und Anlagen verdrahten, allein mit eigenem Betrieb oder zu zweit bis viert der Reihe nach. Vanilla JS, SVG und Canvas, kein Build.

**Bei jeder Änderung `?v=` in `index.html` hochzählen**, sonst mischt das Handy alte und neue Dateien.

Der Kern: Die Anlage wird wirklich als Netz ausgerechnet. Kein Messwert steht irgendwo als Text. Auch selbst eingebaute Fehler verhalten sich deshalb richtig, und jede funktionierende Lösung gilt.

| Datei | Inhalt |
| --- | --- |
| `netz.js` | Rechenkern: Knoten, Widerstände, drei Phasen, Auslösen, Relais |
| `teile.js` | Kästen: Klemmen, innere Verbindungen, was sich selbst schaltet |
| `anlagen.js` | die 12 Anlagen in heilem Zustand, Räume, Leitungen, `soll` |
| `pruefung.js` | Abnahme an einer Kopie, Texte zu jedem Mangel (`MANGEL`) |
| `faelle.js` | Fehlerarten (`brich`), Störungen, Neubauten, Zufallsfehler |
| `bild.js`, `dosen.js` | Haus bei Nacht, offene Dose |
| `stelle.js` | Arbeiten auf der Baustelle: messen, klemmen, schalten, tauschen |
| `hand.js`, `griffe.js` | Rahmen und Handgriffe |
| `firma.js`, `duell.js`, `ui.js`, `handbuch.js` | Betrieb (`wackelkontakt.v1`), Reihum und Sabotage, Seiten, Nachschlagen |

## Neue Störung oder Anlage

- Störung: Zeile in `FALL`. Sie muss bei der Abnahme durchfallen und danach reparierbar sein.
- Anlage: `boxen`, `kabel`, `soll`. Heil muss sie ohne Mangel durchgehen.
- Danach `node elektriker/test/pruefen.js`.

## Regeln, die bleiben sollen

- Keine Hinweise auf den nächsten Schritt. Gesagt wird nur, was im Weg ist.
- Eigene Pfuscherei bleibt still, bis jemand misst oder abnimmt. Dann kommen Messwert und Erklärung.
- Alles lässt sich wieder lösen. Der Koffer vom Anfang reicht für jede Störung.

## Vereinfacht

Allgemeines Fachwissen ohne nachgeschlagene Quelle, auf Übersicht gekürzt: höchste Absicherung nur nach Querschnitt, Blindströme nur als Widerstand, Auslösezeiten ohne Kennlinie, Preise und Minuten frei gewählt. Das Spiel ist keine Anleitung für echte Arbeiten.
