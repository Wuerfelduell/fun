# Glühwürmchen

Schmiede: Eisen glühen, hämmern, biegen, schweißen, härten. Allein mit Kunden und Ruf, oder reihum mit 2 bis 6 Leuten an einem Handy. Vanilla JS, SVG und Canvas, kein Build.

**Bei jeder Änderung `?v=` in `index.html` hochzählen**, sonst mischt das Handy alte und neue Dateien.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `stahl.js` | Glühfarben, Anlassfarben, Stahlsorten, Härte nach Abschrecken und Anlassen |
| `eisen.js` | Das Eisen als Reihe von Scheiben: Hammerschlag, Aufheizen, Abkühlen, Vergleich mit der Zielform |
| `formen.js` | Zielformen beim Schmieden |
| `hand.js` | Rahmen der Handgriffe (Leinwand, Finger, Ton), aus `tischlerei/` übernommen |
| `griffe-feuer.js`, `griffe-amboss.js` | die Handgriffe |
| `daten.js` | Mängel, Prüfungen, Geräte, 15 Werkstücke mit ihren Arbeiten, Handbuch |
| `faelle.js` | 12 Reklamationen: Proben, Ursachen, Auflösung |
| `betrieb.js` | Regeln der Werkstatt, Speichern (`gluehwuermchen.v1`) |
| `bilder.js` | Werkstück auf der Tafel, Stationszeichen, Glühwürmchen |
| `ui.js` | Startbild, Werkstatt, Listen |
| `runde.js` | Klingenprobe (gegeneinander) und Ein Eisen für alle (zusammen) |

`stahl.js`, `eisen.js` und `formen.js` laufen auch in Node.

## Das Rechenmodell

- Ein Schlag drückt die höchste Stelle unter dem Hammer zuerst. Das Volumen bleibt gleich: Was in der Dicke fehlt, geht in Länge oder Breite, je nach Hammerform (`HAMMER.a`).
- Abkühlen und Aufheizen folgen der Wärmestrahlung, Dünnes wird schneller heiß und kalt. Das Feuer arbeitet zehnmal so schnell wie in Wirklichkeit.
- Der gewählte Stahl gilt für alle weiteren Arbeiten. Wer für ein Messer Baustahl nimmt, kann es nicht härten.
- Das Bild auf der Tafel zeigt die wirklich geschmiedete Form, nicht eine gezeichnete Vorlage.

## Ein Werkstück dazutun

Form in `formen.js`, dann `node test/rechnen.js`: Ein Rechenschmied zeigt, ob sie zu schaffen ist. Danach Eintrag in `STUECK` (`daten.js`). `nach` sagt, was vorher fertig sein muss, `weg`, was eine Arbeit zunichtemacht. Die Arbeiten eines bestehenden Stücks dürfen nicht mehr werden, sonst hängen alte Spielstände.

## Regeln, die bleiben sollen

- Keine Hinweise auf den nächsten Schritt. Gesagt wird nur, was im Weg ist.
- Fehler bleiben still, bis jemand prüft oder übergibt. Dann kommen Messwert und Erklärung. In den Runden kommen sie sofort.
- Jede Arbeit lässt sich an ihrer Station noch einmal machen.
- Temperatur gibt es als Farbe und Farbname, in Grad erst mit dem Pyrometer.

## Tests

`node test/rechnen.js` prüft die Formen. Für den Rest einen Server auf Port 8123 im Ordner über `schmiede/` starten:
`node test/spielen.js griffe`, `stueck haken,messer`, `faelle`, `gegen 6`, `team 3`. Er tippt sichtbare Knöpfe und bewegt den Finger. `node test/bilder.js` macht Bilder aller Bildschirme.

## Quellen

Alle Texte in eigenen Worten. Nachgesehen:

- Glühfarben mit Temperaturen: Tabelle nach Chapman, en.wikipedia.org (Red heat)
- Anlassfarben und Härte in HRC für 0,40, 0,50, 0,70 und 0,95 % Kohlenstoff: anvilfire.com. Dazwischen wird linear gerechnet, die Quelle nennt etwa 2 HRC Unsicherheit
- Anlasstemperatur je Werkzeug: engineeringtoolbox.com
- C45: schmieden 1100 bis 850 °C, härten 820 bis 860 °C. C60: 1100 bis 800 °C, 800 bis 840 °C in Öl oder Wasser: Werkstoffblätter saarstahl.com. Als Werkzeugstahl C45U härtet man bei 800 bis 830 °C in Wasser: meusburger.com
- 90MnCrV8 (1.2842): 0,9 % C, härten 790 bis 820 °C in Öl: eschmannstahl.de
- Nur über 0,3 % Kohlenstoff lohnt sich Härten: chemie.de
- Feuerschweißen, Flussmittel, warum heller nicht immer besser ist: Universität Kiel, tf.uni-kiel.de. Hitzen für Strecken, Stauchen, Lochen, Dorn nach zwei bis drei Schlägen kühlen: FAO, fao.org/3/ah637e
- Funkenbilder nach Kohlenstoffgehalt: en.wikipedia.org (Spark testing)

Allgemeines Fachwissen ohne nachgeschlagene Quelle: Schmiede- und Härtebereich von C75, Schmiedebereich von 90MnCrV8, Temperaturen, ab denen Stahl verbrennt, Schweißbereich je Stahl, Keilwinkel, Curiepunkt 769 °C, Oberflächen, die Ursachen der Reklamationen. Preise, Zeiten und Kräfte sind für das Spiel vereinfacht.

Schriften: Grenze und Grenze Gotisch (Omnibus-Type), SIL Open Font License.
