# Bruchbude

Sanieren und bauen: Wohnungen herrichten, Häuser umbauen, neu bauen, Störungen suchen. Vanilla JS, SVG und Canvas, kein Build.

**Bei jeder Änderung `?v=` in `index.html` hochzählen**, sonst mischt das Handy alte und neue Dateien.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `daten.js` | Mängel, Werkzeug, Arbeiten, Auftragsarten, Handbuch |
| `faelle.js` | Störungen: Prüfungen, Maßnahmen, Fälle mit Messwerten und Auflösung |
| `daten-mehr.js` | Heizung, Solar, Verteiler, Treppe, Keller, Terrasse, Küche, die Leute im Betrieb, weitere Störungen und Handbuchseiten. Hängt sich an `Daten` und `Faelle` an |
| `bau.js` | Regeln: Zeit, Geld, Reihenfolge, Rückbau, Abnahme, Speichern (`bruchbude.v1`) |
| `welt.js` | Bilder von Zimmer und Haus, sie folgen dem Baustand |
| `ui.js` | Menüs und Listen |
| `hand.js` | Rahmen der Handgriffe: Canvas, Finger, Ton, Fragebogen |
| `griffe-*.js` | die 30 Handgriffe: Rohbau, Ausbau, Technik, Haustechnik |

## Eine Arbeit (`ARBEIT` in `daten.js`)

- `nach`: muss vorher fertig sein, mit dem Satz, was im Weg ist. `zuerst`: darf noch nicht passiert sein.
- `spiel` und `p`: Handgriff und Werte. `wahl` und `urteil`: stattdessen eine Entscheidung.
- `dazu`: Mängel aus den Umständen, zum Beispiel zu kurze Trockenzeit.
- `art` und `prueft`: Prüfung, sie findet Mängel mit passendem `bei`.
- `einmal`: lässt sich nicht zurückbauen. `liefer`: Lieferzeit in Tagen.

## Leute

`Daten.LEUTE` sagt, wer welche Handgriffe kann, was der Tag kostet und wie oft etwas schiefgeht. `Daten.PFUSCH` sagt, was dabei schiefgeht; nur Mängel eintragen, die eine Prüfung finden kann. Laufende Arbeiten stehen in `S.lauf`, Entscheidungen (`wahl`) bleiben beim Spieler.

## Alte Spielstände

`Bau.auffrischen()` ergänzt, was fehlt. Der Vertrag einer Auftragsart (`plan`) darf nicht wachsen, sonst fehlt laufenden Baustellen plötzlich etwas. Neues kommt in neue Auftragsarten.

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
- Treppenmaße nach DIN 18065: sanier.de
- Strombelastbarkeit von 1,5 und 2,5 mm²: ABB ElektroSpicker, library.e.abb.com
- Gefälle, Splitt, Schotter und Fugen beim Pflaster, Kellerabdichtung von außen: baustoffshop.de
- 21 Tage Ruhe vor dem Aufheizen, 1,8 CM-%: clean-invoice.com
- Strangspannung bei Kälte: akkudoktor.net
- Heizlast aus dem Verbrauch, Vorlauf: Praxistipps Wärmepumpe, worms.de
- Bohren und Dübeln: sanier.de

Allgemeines Fachwissen ohne nachgeschlagene Quelle: Betondeckung, alte Aderfarben, Jahr des Asbestverbots, Heizungswerte, Einstecktiefe beim Pressen, 6 mm² mit 32 A, Drehmoment der Klemmen, 35 dB(A) nachts, 2,5 % Strom je Grad Vorlauf, Geländerabstand 12 cm, Abschnitte beim Freilegen, Gefälle der Drainage, Trockenzeit der Dickbeschichtung, Meldefristen für Solaranlagen, Wasserdruck. Kerve höchstens ein Viertel der Sparrenhöhe ist eine Faustregel. Preise, Bauzeiten und Statik sind für das Spiel vereinfacht.

## Geld, Ausbau, Auswahl

- Vom Gewinn eines Auftrags gehen 40 % für Steuern und Versicherung ab (`ABGABE` in `bau.js`).
- `Daten.AUSBAU` (in `daten-mehr.js`): sechs einmalige Anschaffungen. Stunden und Material einer Arbeit deshalb immer über `Bau.h(id)` und `Bau.mat(id)` holen, nie direkt aus `ARBEIT`.
- „Woche warten“ endet früher, wenn eine Lieferung kommt oder jemand fertig wird.
- Antworten bei Fragen und Entscheidungen werden gemischt, außer die erste beginnt mit einer Ziffer.
