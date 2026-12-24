# Sattelfest

Speditionsspiel für 1 bis 6 Leute an einem Handy, reihum, ein Zug ist ein Arbeitstag. Allein als „Eigene Firma" ohne Ende oder gegen Computer.
Live unter https://wuerfelduell.github.io/fun/sattelfest/

## Worum es geht

Fracht von der Börse holen, Touren planen und möglichst keinen Kilometer leer fahren. Wer am Schluss das meiste Geld hat, gewinnt.

- **Lenkzeit:** 9 Stunden am Tag, zweimal pro Woche 10, nach 4,5 Stunden 45 Minuten Pause, Schicht 13 Stunden. Darüber hinaus geht es „schwarz" weiter, mit Kontrolle und Sekundenschlaf als Risiko.
- **Rückfracht:** Städte mit hohem `aus` verladen viel. Fracht in tote Ecken ist gut bezahlt, von dort zurück gibt es wenig.
- **Laderaum:** 11 Reihen, Achslasten nach dem Hebelgesetz (`achsen` in `regeln.js`). Eine einzelne Fracht steht von selbst richtig, beim Mischen muss man schieben. Plane wird von der Seite entladen, der Kühler nur von hinten.
- **Ausschreibung:** Ein großer Auftrag geht an den, der ihn am billigsten fährt.
- **Stammkunden:** Wer bei einem Kunden vorn liegt, bekommt 12 % mehr.

Entfernungen, Tempo und Mautsätze sind gerundet, Kosten und Frachtpreise fürs Spiel angepasst.

## Dateien

- `regeln.js`: alle Regeln ohne Oberfläche, Stellschrauben am Anfang. `schritt()` ist ein Stück des Tages und treibt sowohl die Vorschau als auch die echte Fahrt an, darum stimmt die geplante Ankunft, solange nichts dazwischenkommt.
- `daten.js`: Waren, Kunden, Lkw, Fahrer, Ausbauten, Ereignisse, Nachrichten, Ziele.
- `karte.js`: Städte, Straßen, Maut, Wegsuche. `landkarte.js`: Umrisse aus Natural Earth (gemeinfrei).
- `bot.js`: Computergegner in drei Stufen. `bilder.js`: Zeichnungen. `kartenbild.js`: Karte mit Kamera. `spiel.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Gespeichert wird unter `sattelfest.firma`, `sattelfest.match`, `sattelfest.optionen` und `sattelfest.setup`. Städte und Straßen nur hinten anhängen: Lkw merken sich die Nummer der Straße.

## Nach Änderungen

- Alle `?v=` in `index.html` erhöhen.
- `node sattelfest/test/simulate.js [Partien]` prüft Regeln, Sitze, Heimatstädte und das Wachstum der eigenen Firma.
- `node sattelfest/test/handy.js [Bilderordner]` spielt Partien zu eins bis sechs am simulierten Handy.
