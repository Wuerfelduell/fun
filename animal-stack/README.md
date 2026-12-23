# Animal Stack

Holztiere auf der Arche stapeln, für 1 bis 4 Leute an einem Handy. Live: https://wuerfelduell.github.io/fun/animal-stack/

- **2 bis 4 Spieler:** reihum setzt jeder ein Tier. Fällt im eigenen Zug etwas ins Wasser, kostet das eins von zwei Herzen. Wer zuletzt übrig ist, gewinnt. Jeder darf sein Tier einmal weitergeben.
- **Gegen den Bot:** dasselbe zu zweit gegen den Rechner.
- **Rekordjagd:** drei Herzen, der höchste Turm zählt.

Steuerung: wischen zum Zielen, Pfeile antippen (15°) oder halten zum Drehen, dann „Loslassen“. Am Rechner Pfeiltasten, Q/E und Leertaste.

| Datei | Inhalt |
|---|---|
| `animals.js` | die Tiere: Kontur und Bemalung. Ein neues Tier ist ein neuer Eintrag, mehr nicht. |
| `physics.js` | Körper aus den Konturen, Turm, Bot. Läuft auch in Node. |
| `draw.js`, `scene.js` | Tiere, Himmel, Meer, Arche |
| `game.js`, `sound.js` | Ablauf, Bedienung, Kamera, Geräusche |
| `lib/planck.min.js` | Physik (planck.js 1.5.1, MIT) |

Prüfen: `node animal-stack/test/simulate.js`
