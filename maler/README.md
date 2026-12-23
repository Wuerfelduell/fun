# Tapetenwechsel

Malerspiel fürs Handy, auf Deutsch, ohne Build. Allein ein Malerbetrieb mit Kunden, zu mehrt reihum an einem Handy: **Wandstreit** (gegeneinander, 2 bis 6, allein gegen zwei Computer) und **Ein Kübel für alle** (gemeinsam, 1 bis 6).

**Bei jeder Änderung alle `?v=` in `index.html` hochzählen**, sonst mischt das Handy alte und neue Dateien.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `farbe.js` | Pigmente mischen (Kubelka-Munk mit drei Kanälen), Farbabstand, Farbtöne des Fächers |
| `wand.js` | die Wand als Raster: Farbe, Höhe, nasser Film, Ansätze, Läufer, Spachtelmasse |
| `hand.js` | Rahmen der Handgriffe (Leinwand, Finger, Ton), aus `dach/` übernommen |
| `muster.js` | Tapeten und Musterwalzen, gezeichnet in Zentimetern |
| `szene.js` | Fenster, Türen, Steckdosen, Kanten zum Abkleben |
| `griffe-farbe.js`, `griffe-tapete.js` | die Handgriffe, je einer ist `SPIELE.name` |
| `daten.js` | Untergründe, 17 Kunden, Geräte, Handbuch |
| `betrieb.js` | Zeit, Geld, was jede Arbeit ändert, Übergabe mit Erklärung, Speichern (`tapetenwechsel.v1`) |
| `bilder.js`, `ui.js`, `style.css` | Zimmerbild, Startbild, Oberfläche |
| `streit.js`, `kuebel.js` | die beiden Spiele zu mehrt |

`farbe.js` und `wand.js` laufen auch in Node.

## Regeln, die bleiben sollen

- Die Wand im Zimmerbild ist dieselbe wie im Handgriff. Deckung, Ansätze und Läufer entstehen durch das Streichen und werden nirgends dazugewürfelt.
- Kein Hinweis auf den nächsten Schritt. Gesagt wird nur, was im Weg ist. Fehler bleiben still bis zur Übergabe, dann steht dabei, warum.
- Jeder Fehler lässt sich vor der Übergabe reparieren: abschleifen, wegputzen, überstreichen, Tapete abziehen.
- Farbmischen vergleicht immer trocken. Nass sieht die Farbe dunkler aus, das ist Absicht.

## Wandstreit

Eine Ladung Farbe je Zug, angesetzt wird an der eigenen Fläche. Fremde nasse Farbe wird Matsch (zählt für niemanden), trockene wird übermalt, doppelt Gestrichenes hält einmal stand. Nass bleibt eine Stelle genau eine Runde. Runden: 7, 6, 5, 4, 4 für 2 bis 6 Leute. Je einmal pro Partie: Farbbeutel, Folie, volle Wanne. Jede Farbe hat ein eigenes Muster, damit man sie auch ohne Farbensehen unterscheidet.

## Prüfen

Braucht Playwright.

```
node maler/test/betrieb.js [auftrag ...]  # Aufträge über sichtbare Knöpfe und echte Fingerbewegungen, erwartet 4 Sterne
node maler/test/zumehrt.js 5              # beide Spiele mit 5 Leuten zu Ende
```

Alle Aufträge nacheinander dauern lange, besser vier Gruppen gleichzeitig.

## Woher die Werte kommen

- Wisch-, Klebeband-, Kratz- und Benetzungsprobe: ISB Bayern, „Untergrundprüfungen“; Maler- und Gipserunternehmer-Verband, Merkblatt 92 (über kabe-farben.ch)
- Nikotinsperre: Leimfarbe vorher abwaschen, rund 6 Stunden Trockenzeit: Schöner Wohnen Farbe, Merkblatt 2479
- Nass in nass, 4 bis 6 Stunden bis zur nächsten Farbe, Krepp vor dem Durchtrocknen abziehen: toom.de, „Wände richtig streichen“
- Papiertapete rund 10 Minuten weichen, 12 bis 24 Stunden trocknen: toom.de, „Mustertapete tapezieren“. Rollenlänge 10,05 m, Vlies ohne Weichzeit: heimwerker.de
- Schimmel: bis etwa 0,5 m² selbst, 70- bis 80-prozentiger Alkohol, kein Essig: Umweltbundesamt

Vereinfacht oder ohne nachgeschlagene Quelle: Trockenzeiten von Tiefgrund, Haftgrund, Lack und Spachtelmasse, Feuchtewerte, Farbverbrauch, Pigmentwerte, Preise, die Breite von Rollen und Musterwalze (doppelt so breit wie in Wirklichkeit), Schimmel auf Putz (dort ist das Entfernen in Wirklichkeit schwieriger als auf glatten Flächen). Das Spiel ersetzt keine Ausbildung.

Schriften: Familjen Grotesk und Oleo Script, SIL Open Font License.
