# Dachschaden

Dachdeckerspiel fürs Handy, auf Deutsch, ohne Build. Allein ein Betrieb mit Aufträgen, zu mehrt an einem Handy reihum: **Sturmnacht** (1 bis 6, gemeinsam) und **Dachgleiche** (2 bis 6, gegeneinander).

## Dateien

| Datei | Inhalt |
| --- | --- |
| `hand.js` | Rahmen für alle Handgriffe: Leinwand, Finger, Knöpfe, Geräusche |
| `griffe-deckung.js`, `griffe-dicht.js` | die Handgriffe, je einer ist `SPIELE.name` |
| `leck.js` | Wo läuft das Wasser? Rechnet Tropfstelle, Holzfeuchte und Schlauchprobe aus den Defekten |
| `daten.js` | Aufträge, Mängel mit Erklärung, Werkzeug, Handbuch |
| `faelle.js` | undichte Dächer: Fälle, mögliche Arbeiten, Auflösung |
| `firma.js` | Zeit, Wetter, Geld, Ruf, offene Dächer, Übergabe, Speichern (`dachschaden.v1`) |
| `bilder.js`, `ui.js`, `style.css` | Bilder und Oberfläche |
| `nacht.js`, `sturm.js` | Sturmnacht: Regeln ohne Bild, Oberfläche (`dachschaden.nacht.v1`) |
| `wette.js` | Dachgleiche |

## Regeln, die bleiben sollen

- Kein Hinweis auf den nächsten Schritt. Fehler bleiben still, bis geprüft oder übergeben wird, dann steht dabei, warum es falsch war.
- Alles Sichtbare lässt sich antippen, jede Arbeit lässt sich noch einmal machen (Zettel).
- Neue Handgriffe brauchen `schluss()` und eine Güte `g` von 0 bis 1, sonst gehen sie in der Dachgleiche nicht.
- Einen Leckfall nie mit fertigem Text für die Tropfstelle anlegen, nur mit Defekten. Danach `test/faelle.js` laufen lassen.
- Bei jeder Änderung alle `?v=` in `index.html` hochzählen.

## Sturmnacht

Drei Taten je Zug, danach eine Böe und Regen. Lockere Ziegel in der getroffenen Reihe fliegen weg, durch Löcher füllt sich der Kübel darunter, was überläuft, zählt als Wasser im Haus. Die nächsten zwei Böen sind sichtbar. 12 Böen bis vier Leute, 15 zu fünft, 18 zu sechst. Die Grenzen in `STUFE` sind mit einfachen Mitspielern durchgerechnet: Wer vorausschaut und trifft, gewinnt den Herbststurm in rund drei von vier Nächten, den Orkan in rund einer von drei.

## Prüfen

Braucht Playwright.

```
node dach/test/nacht.js                 # Schwierigkeit der Sturmnacht
node dach/test/faelle.js                # jeder Leckfall ist mit der richtigen Arbeit lösbar
node dach/test/griffe.js [name]         # Handgriffe mit echten Fingerbewegungen
node dach/test/betrieb.js [auftrag ...] # Aufträge über die sichtbaren Knöpfe bis zur Übergabe
node dach/test/zumehrt.js nacht 6       # Partie zu Ende spielen, auch: wette 5
```

## Woher die Werte kommen

- Regeldachneigung, Lattenabstand über Zusammenschieben und Auseinanderziehen, Fugen: WKO Österreich, Deckregeln Tondachziegel
- Biberschwanz, Lattenabstand je Neigung: Wienerberger Österreich
- Schiefer, Rechteck-Doppeldeckung und Befestigung: Baunetz Wissen
- Bitumen, Naht mindestens 8 cm, Anschluss mindestens 15 cm hoch: Sika, Verlegeanleitung
- Zink falzen und löten (ab 10 °C, Falz 25 mm, Lötkolben um 250 °C, Salmiakstein, Flussmittel abwaschen, Kupfer oberhalb von Zink): Rheinzink
- Absturz: Bauarbeiterschutzverordnung §§ 87 und 90, WKO „Sicherheit am Dach“. Leiter 3:1 bis 4:1 und mindestens 1 m Überstand: WKO
- Rinne, 3 bis 5 mm Gefälle je Meter, Hakenabstand: baustoffshop.de
- Holzfeuchte und Schimmel im Dach, Sturmklammern: Baunetz Wissen
- Gründach, Aufbau und Gewicht: Planungsgrundlagen Dachbegrünung
- Marder nicht zwischen März und Juni aussperren: Stadt München

Vereinfacht oder ohne Quelle: das Klammermuster (echte Dächer brauchen eine Windsogberechnung), die Windgrenze von 60 km/h, das Wettermodell, 12 bis 15 % Holzfeuchte als trocken, Preise und Stunden. Das Spiel ersetzt keine Ausbildung.
