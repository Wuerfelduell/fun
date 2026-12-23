# Richtfest

Stahlbau-Spiel: Hallen und Kranbahnen montieren, schweißen, klemmen, vermessen, abnehmen lassen.
Live unter https://wuerfelduell.github.io/fun/stahlbau/ und in der Spiele-App. Reines JavaScript ohne Build.

| Datei | Inhalt |
|---|---|
| `spiele.js` | Alle Handgriffe auf der Leinwand (`Hand.start(name, p, fertig)`), dazu Geräusche und Zeichenhilfen |
| `montage.js` | Handgriffe für Schrauberaufträge: anreißen, bohren, einpassen, lösen |
| `daten.js` | Mängel mit Erklärung, Werkzeug, Arbeiten, Auftragsarten, Tabellenbuch |
| `faelle.js` | Störungen: was man messen kann, was man tun kann, die Fälle mit Lösung und Erklärung |
| `welt.js` | Das Baustellenbild in Schrägansicht, aus Quadern gezeichnet |
| `bau.js` | Regeln: Zeit, Wetter, Geld, Reihenfolge, Prüfen, Abnahme, Speichern (`richtfest.v1`) |
| `ui.js` | Oberfläche |

**Grundsatz:** Das Spiel sagt, was im Weg steht, aber nie, was als Nächstes kommt oder dass etwas falsch war. Fehler findet man beim Prüfen, sonst findet sie die Prüferin bei der Abnahme. Dort steht dann auch die Erklärung.

**Leute:** `LEUTE` in `daten.js`. Wer eine Arbeit dreimal sauber gemacht hat (`G.koennen`), kann sie abgeben. Das Ergebnis kommt dann aus `Bau.machenLassen`, manchmal mit einem Fehler, den nur eine Prüfung zeigt.

**Übungsplatz:** `UEBEN` in `daten.js`, die Angaben baut `Bau.uebung`.

**Neue Arbeit:** Eintrag in `ARBEIT`. `nach` sind Arbeiten, die vorher stehen müssen, `zuerst` solche, die noch nicht fertig sein dürfen. Danach in `TYP` unter `plan` (Pflicht laut Vertrag) oder `extra` eintragen. Beim Zurückbauen geht alles mit runter, was daran hängt.

**Neuer Mangel:** Eintrag in `MANGEL`. `bei` und `auch` nennen das Prüfverfahren, das ihn findet.

**Neuer Fall:** Eintrag in `FALL` mit Klage, abweichenden Befunden `b`, Lösung `loes` und `warum`. `Bau.HEILT` sagt, welche Messwerte nach einer Maßnahme wieder normal sind.

**Nach jeder Änderung** die Zahl hinter `?v=` in `index.html` erhöhen.

Zahlen: EN 1090-2:2018 (Anhang B, Tabellen B.9, B.17, B.22), Arbeitshilfen von bauforumstahl (HV-Schrauben, Kranbahnen), Profilliste von ArcelorMittal. Gerundet, zum Lernen gedacht, kein Ersatz für Norm und Montageanweisung.
