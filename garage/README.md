# Schrauberbude

Eine kleine Autowerkstatt: annehmen, messen, zerlegen, Teile suchen, reparieren. Hochformat, Fingerbedienung, ein Spieler.
Live unter https://wuerfelduell.github.io/fun/garage/

Ohne Bauschritt und ohne Abhängigkeiten. Jede Datei hängt ein paar Namen an `window`, die Reihenfolge steht in `index.html`.

| Datei | Inhalt |
|---|---|
| `cars.js` | 22 Autos mit Maßen, Füllmengen, Drehmomenten und Seitenansicht (`CARS`, `CarArt`) |
| `scenes.js` | Baugruppen zum Zerlegen: Teile, Schrauben, Reihenfolge, Zeichnung (`SCENES`) |
| `cases.js` | Kundenklagen, Prüfungen, Fehler mit Messwerten und Erklärung (`KLAGEN`, `PROBEN`, `FEHLER`) |
| `data.js` | Werkzeug, Öl und Mittel, Hebebühnen, Leute, Stufen, alle Preise |
| `game.js` | Regeln ohne Darstellung: Zeit, Geld, Lieferungen, Passung, Rechnung, Rückläufer (`Spiel`) |
| `handgriffe.js`, `handspiele.js` | Schrauben, Hammer, Presse, Mischen, Schweißen und die übrigen Handgriffe (`Griff`) |
| `griffplan.js` | welcher Handgriff an welchem Teil kommt (`HAND`) |
| `halle.js`, `ui.js` | Werkstattbild und Oberfläche |

**Neuer Fehler:** Eintrag in `FEHLER` mit Klage `c`, Befunden je Prüfung `b`, Befunden je Teil `t`, Lösung `fix`, der Prüfung, die ihn verrät (`key`), und der Erklärung `warum`.

Drehmomente, Grenzwerte und Füllmengen sind gerundete Richtwerte aus öffentlich zugänglichen Quellen. Am echten Auto gelten die Angaben des Herstellers.
