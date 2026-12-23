# Wackelkontakt

Elektriker spielen: Störungen suchen und Anlagen verdrahten, allein mit eigenem Betrieb oder zu zweit bis sechst der Reihe nach. Vanilla JS, SVG und Canvas, kein Build.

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

## Grenzwerte

Nachgeschlagen im Dezember 2026, in frei zugänglichen Quellen. Die Norm OVE E 8101 selbst ist kostenpflichtig und wurde nicht gelesen.

| Wert im Spiel | Quelle |
| --- | --- |
| Automat höchstens 16, 20, 25, 35 A bei 1,5, 2,5, 4, 6 mm² (Verlegeart B2, drei belastete Adern, 25 °C); gedämmte Wand A2: 13, 16, 20, 25 A | [ABB, Leitungsdimensionierung, Tabelle 3](https://library.e.abb.com/public/a19220198bd04e058074627e0d8f1523/2CDC400027D0104_Rev_E_Kabel_Leitungsdimensionierung_DE_2023-10_WEB.pdf) (deutsche Norm) |
| Höchstens 10 A vor Lichtschaltern für 10 A, Steckdosen 2,5 mm² mit 16 A, Isolation 1 MΩ, Kurzschlussstrom das 1,5-Fache des Auslösestroms (B16: 1,5 × 5 × 16 = 120 A) | [WKO, Seminar zur OVE E 8101](https://www.wko.at/noe/gewerbe-handwerk/elektro-gebaeude-alarm-kommunikation/02-druckversion-seminar-e8101.pdf) |
| FI löst zwischen halbem und ganzem Nennstrom aus, 50 V Berührungsspannung | [ABB, Fragen zum FI](https://new.abb.com/low-voltage/de/produkte/installationsgeraete/fehlerstrom-schutzeinrichtungen/faq) |
| Prüftaste mindestens alle sechs Monate, Landwirtschaft monatlich (wenn der Hersteller nichts anderes sagt) | [WKO, Anlagenüberprüfung](https://www.wko.at/noe/gewerbe-handwerk/elektro-gebaeude-alarm-kommunikation/01-anlagenueberpruefung-2021.pdf) |
| Fünf Sicherheitsregeln, Reihenfolge und Ausnahme bei Regel 4 | [ESV 2012, § 12](https://www.jusline.at/gesetz/esv_2012/paragraf/12.pdf) |
| Ableitstrom 3,5 mA | [TU Braunschweig, Geräteprüfung](https://www.tu-braunschweig.de/fileadmin/Redaktionsgruppen/Verwaltung/GB3/hilfe_pruefung_gem_dguv_vorschrift_3.pdf) |
| Alte Farben bis 1965 (für Deutschland belegt) | [Bosch](https://www.bosch-diy.com/at/de/all-about-diy/stromkabel-farben) |

Ohne Beleg, Richtwerte des Spiels: Schutzleiter unter 1 Ω, Erder höchstens 100 Ω. Netzspannung 207 bis 253 V wurde nicht nachgeschlagen.

## Vereinfacht

Auf Übersicht gekürzt: Absicherung ohne Häufung und Umgebungstemperatur, Kurzschlussstrom wird angezeigt, aber nicht abgenommen, Blindströme nur als Widerstand, Auslösezeiten ohne Kennlinie, Preise und Minuten frei gewählt. Das Spiel ist keine Anleitung für echte Arbeiten.
