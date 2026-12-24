# Stutzig

Gärtner-Spiel für 1 bis 6 Leute an einem Handy, reihum. Alle schneiden an einer Hecke, drei Kunden wollen drei verschiedene Figuren. Was nicht mehr am Stamm hängt, fällt ab.
Live unter https://wuerfelduell.github.io/fun/hecke/

- **Heckenstreit:** Ein Zug ist ein Schnitt oder ein Gerät, danach darf man ein Fähnchen zu einem Kunden stecken. Jeder hat für jeden Kunden eines; wer früher steckt, bekommt den höheren Wert. Am Ende zählt nur die Figur, der die Hecke am ähnlichsten sieht: Wert mal Ähnlichkeit. Zwei bis drei Gärten, auf Wunsch mit Computern.
- **Aufträge:** 24 Kunden und einer des Tages, allein oder alle gemeinsam, bis zu drei Sterne.
- **Altes Holz:** Was in allen drei Figuren steckt, lässt sich nicht schneiden. Ohne diese Regel schnitten sich die Spieler gegenseitig alles weg, und übrig blieb ein Stumpf.
- **Trinkgeld:** Späte Plätze kommen seltener an die hohen Fähnchen. `TRINKGELD` gleicht das aus, gemessen mit gleich starken Computern.

| Datei | Inhalt |
|---|---|
| `figuren.js` | die 18 Figuren als Formen, Raster und Umriss |
| `regeln.js` | Hecke, Schneiden, Wachsen, Punkte, Computer. Ohne Bildschirm, läuft in Node. Alle Zahlen stehen oben. |
| `auftraege.js` | die Aufträge und ihre Sterne |
| `bild.js`, `ton.js` | Hecke, Gesichter, Garten, Geräusche |
| `game.js` | Ablauf, Finger, Menüs. Speicher: `stutzig.buch` (Sterne, Einstellungen), `stutzig.partie1` und `stutzig.partien` (laufende Partie allein und zu mehrt) |

Die Hecke ist ein Feld aus 100 × 110 Zellen. Ähnlichkeit ist Schnittmenge durch Vereinigung mit der Figur; 0 % ist die ungeschnittene Hecke, 100 % sind schon bei 88 % der möglichen Deckung erreicht. Eine neue Figur braucht einen Eintrag in `FIGUREN`, ein Gesicht in `GESICHT` (`bild.js`) und muss den Stamm (Spalten 48 bis 52, ab Zeile 66) enthalten.

Nach Änderungen: alle `?v=` in `index.html` erhöhen und

- `node hecke/test/simulate.js 24 [Leute]`: Computer gegeneinander. Gut ist: alle Plätze der Reihenfolge ähnlich, der Sieger um 50 %. Mit `x` als drittem Wert spielen Lehrling, Geselle und Meister.
- `node hecke/test/auftraege.js [Teil] [Teile]`: Sterne neu rechnen, sobald sich Regeln, Figuren oder Aufträge ändern. Ergebnis in `ZIELE` eintragen. Neue Aufträge nur hinten anhängen, die Sterne hängen an der Nummer.
- `node hecke/test/browser.js [Bilderordner oder -] [Fälle]`: 13 ganze Partien mit Fingern am simulierten Handy.

Schriften: Chango und Familjen Grotesk, beide SIL Open Font License, siehe `fonts/`.
