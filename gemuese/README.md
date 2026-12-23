# Krawallgemüse

Gemüsebanden bewerfen sich reihum auf Erdinseln in einem riesigen Suppentopf. Für 1 bis 4 Leute an einem Handy, freie Plätze können Bots übernehmen. Live: https://wuerfelduell.github.io/fun/gemuese/

- Ein Zug: 45 Sekunden gehen, springen, zielen, ein Wurf. Am Gemüse nach hinten ziehen und loslassen, zurück zur Mitte ziehen bricht ab. Daneben ziehen schiebt das Bild, zwei Finger zoomen.
- Löcher bleiben. Wer in die Suppe fällt, ist weg. Nach sieben Runden steigt die Suppe.
- Gärgläser stehen herum und knallen mit, wenn man sie trifft.
- Vier Landschaften: Beet, Brot, Käse, Torte. Zehn Turnierstufen für einen allein, mit Sternen.
- Kisten bringen 30 Leben oder eine besondere Waffe.

| Datei | Inhalt |
|---|---|
| `welt.js` | Gelände, Waffen, Flug, Sturz. Ohne Bild, läuft auch in Node. Neue Waffe: Eintrag in `WAFFEN` und Bild in `DING`. |
| `turnier.js` | die zehn Turnierstufen |
| `bot.js` | probiert Standorte und Würfe durch, drei Stufen |
| `zeichnen.js`, `ton.js` | Bilder und Geräusche |
| `spiel.js` | Ablauf, Bedienung, Kamera |

Prüfen: `node gemuese/test/bots.js` (Bots spielen ganze Runden), `node gemuese/test/turnier.js` (jede Stufe schaffbar) und `node gemuese/test/handy.js 2 hoch` (nachgestelltes Handy, braucht Webserver und Playwright, siehe dort).
