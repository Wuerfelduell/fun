# Schrauberbude

Eine kleine Autowerkstatt: annehmen, messen, zerlegen, Teile suchen, reparieren. Hochformat, Fingerbedienung, ein Spieler.
Live unter https://wuerfelduell.github.io/fun/garage/

Ohne Bauschritt und ohne Abhängigkeiten. Jede Datei hängt ein paar Namen an `window`, die Reihenfolge steht in `index.html`.

| Datei | Inhalt |
|---|---|
| `cars.js` | 22 Autos mit Maßen, Füllmengen, Drehmomenten und Seitenansicht (`CARS`, `CarArt`) |
| `scenes.js` | Baugruppen zum Zerlegen: Teile, Schrauben, Reihenfolge, Zeichnung (`SCENES`) |
| `karosserie.js` | Türen, Kotflügel, Stoßstangen und Leuchten zum Abbauen, Bild der Lackschäden am Auto (`Karo`) |
| `karte.js` | Auto-Karte: welche Baugruppe wo am Auto sitzt, Zeichen und schmale Leiste (`Karte`) |
| `cases.js` | Kundenklagen, Prüfungen, Fehler mit Messwerten und Erklärung (`KLAGEN`, `PROBEN`, `FEHLER`) |
| `lackfaelle.js` | dasselbe für Lack: 14 Prüfungen, 3 Klagen, 18 Fehler |
| `data.js` | Werkzeug, Öl und Mittel, Hebebühnen, Leute, Stufen, alle Preise |
| `game.js` | Regeln ohne Darstellung: Zeit, Geld, Lieferungen, Passung, Rechnung, Rückläufer (`Spiel`) |
| `handgriffe.js`, `handspiele.js` | Schrauben, Hammer, Presse, Mischen, Schweißen und die übrigen Handgriffe (`Griff`) |
| `griffplan.js` | welcher Handgriff an welchem Teil kommt (`HAND`) |
| `lackbuehne.js` | Die Bühne des Lackplatzes in WebGL2 (`Buehne`): Farbe, Glanz, Rauheit und Höhe je Zelle, Spiegelung der Röhren, Handlampe. Ohne WebGL2 oder mit `?ohnegl` zeichnet sie einfacher |
| `lackspiele.js` | Handspiele direkt auf der Bühne: schleifen, spritzen, spachteln, ausbeulen, kneten, polieren (`LackSpiel`) |
| `lack.js` | Schichten und Zustand jedes Außenteils, was jeder Arbeitsschritt bewirkt, Lackplatz (`Lack`) |
| `halle.js`, `ui.js` | Werkstattbild und Oberfläche |

**Kein Vorsagen:** Das Spiel soll lehren. Es sagt, was man sieht oder was im Weg ist, aber nie, wo ein Teil sitzt oder was der nächste Schritt wäre. Fehler, die in echt möglich sind, gehen auch hier und haben Folgen: sichtbare Mängel kosten Sterne, versteckte bringen das Auto nach Tagen zurück (`suenden` in `lack.js`).

**Gleiche Teile:** Zündspulen, Kerzen, Einspritzventile und Batteriemodule passen auf jeden Platz (`sippe` in `game.js`). `motor.spule3` ist am Auto der Platz, in `neu`, `done` und `blick` das Stück, das dort gekommen ist. Welches Stück wo sitzt, steht in `j.drin`, was auf der Werkbank liegt, in `j.lose`. In Prüftexten ist `{n}` der Platz, an dem sich der Fehler gerade zeigt.

**Was geht noch, wenn etwas fehlt?** Umparken, Probefahrt und jede Prüfung fragen die Tabelle `BRAUCHT` und `TRINKT` in `game.js`. Neue Teile und Prüfungen gehören dort eingetragen, sonst darf alles fehlen.

**Spielstände:** Stand 1 liegt unter `schrauberbude.v1`, die anderen unter `.2` und `.3`, der offene in `.offen`. Alte Stände bringt `auffrischen` auf den neuen Aufbau, unlesbare werden als `.defekt` aufgehoben.

**Neue Baugruppe:** Eintrag in `SCENES`, dazu in `karte.js` der Ort (`ORTE`), der Name und ein Zeichen.

**Nach jeder Änderung** die Zahl hinter `?v=` in `index.html` erhöhen, sonst mischen Handys alte und neue Dateien.

**Neuer Fehler:** Eintrag in `FEHLER` mit Klage `c`, Befunden je Prüfung `b`, Befunden je Teil `t`, Lösung `fix`, der Prüfung, die ihn verrät (`key`), und der Erklärung `warum`.

Das Vollbild gehört in der Spiele-App dem äußeren Fenster (`bande.full`), allein geöffnet merkt sich das Spiel den Schalter selbst (`schrauberbude.voll`). Der Akku-Drehmomentschlüssel zieht auf den Wert in `G.dm` an, richtig oder falsch entscheidet `akkuUrteil` in `handgriffe.js`.

Drehmomente, Grenzwerte und Füllmengen sind gerundete Richtwerte aus öffentlich zugänglichen Quellen. Am echten Auto gelten die Angaben des Herstellers.
