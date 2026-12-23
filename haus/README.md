# Bruchbude

Sanieren und bauen: Wohnungen herrichten, Häuser umbauen, neu bauen, Störungen suchen. Vanilla JS, SVG und Canvas, kein Build.

**Bei jeder Änderung `?v=` in `index.html` hochzählen**, sonst mischt das Handy alte und neue Dateien.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `daten.js` | Mängel, Werkzeug, Arbeiten, Auftragsarten, Handbuch |
| `faelle.js` | Störungen: Prüfungen, Maßnahmen, Fälle mit Messwerten und Auflösung |
| `bau.js` | Regeln: Zeit, Geld, Reihenfolge, Rückbau, Abnahme, Speichern (`bruchbude.v1`) |
| `welt.js` | Bilder von Zimmer und Haus, sie folgen dem Baustand |
| `ui.js` | Menüs und Listen |
| `hand.js` | Rahmen der Handgriffe: Canvas, Finger, Ton, Fragebogen |
| `griffe-*.js` | die 22 Handgriffe: Rohbau, Ausbau, Technik |

## Eine Arbeit (`ARBEIT` in `daten.js`)

- `nach`: muss vorher fertig sein, mit dem Satz, was im Weg ist. `zuerst`: darf noch nicht passiert sein.
- `spiel` und `p`: Handgriff und Werte. `wahl` und `urteil`: stattdessen eine Entscheidung.
- `dazu`: Mängel aus den Umständen, zum Beispiel zu kurze Trockenzeit.
- `art` und `prueft`: Prüfung, sie findet Mängel mit passendem `bei`.
- `einmal`: lässt sich nicht zurückbauen. `liefer`: Lieferzeit in Tagen.

## Regeln, die bleiben sollen

- Keine Hinweise auf den nächsten Schritt. Gesagt wird nur, was im Weg ist.
- Fehler bleiben still, bis jemand prüft oder abnimmt. Dann kommen Messwert und Erklärung.
- Was eine andere Arbeit blockiert, hat einen sichtbaren Knopf zum Rückgängigmachen.
- `Hand.jetzt.spiel.stand()` und `Hand.jetzt.punkt(x, y)` sind für Tests da.

## Quellen

Alle Texte sind in eigenen Worten. Nachgesehen:

- U-Werte bei Änderungen am Altbau (Außenwand und Dach 0,24, Fenster 1,3, Dachfenster 1,4): Gebäudemodernisierungsgesetz, Anlage 7, buzer.de
- Installationszonen nach DIN 18015-3 und Überbindemaß beim Mauern: baunetzwissen.de
- Restfeuchte und Trockenzeit von Estrich: clean-invoice.com
- Abstände von Ständern und Schrauben im Trockenbau: baustoffshop.de
- Klebefläche bei Dämmplatten: keim.com
- Gefälle von Abwasserrohren: sanier.de
- Zahnung beim Fliesenlegen: hausjournal.net

Allgemeines Fachwissen ohne nachgeschlagene Quelle: Betondeckung, alte Aderfarben, Jahr des Asbestverbots, Heizungswerte, Einstecktiefe beim Pressen. Kerve höchstens ein Viertel der Sparrenhöhe ist eine Faustregel. Preise, Bauzeiten und Statik sind für das Spiel vereinfacht.
