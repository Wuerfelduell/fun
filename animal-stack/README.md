# Animal Stack

Holztiere auf der Arche stapeln, für 1 bis 6 Leute an einem Handy. Live: https://wuerfelduell.github.io/fun/animal-stack/

- **2 bis 6 Spieler:** reihum setzt jeder ein Tier. Fällt im eigenen Zug etwas ins Wasser, kostet das eins von zwei Herzen. Wer zuletzt übrig ist, gewinnt. Nach jeder Partie fängt der Nächste an. Zu fünft und sechst haben nach zwei Runden alle nur noch ein Herz (Endspurt), damit eine Partie kaum länger dauert als zu viert.
- **Bot:** dasselbe zu zweit gegen den Rechner.
- **Rekord:** drei Herzen, der höchste Turm zählt, je Unterlage eine eigene Bestmarke.
- **Reise:** 24 Aufgaben mit Sternen (`tasks.js`).

Sechs Unterlagen: Arche, Zwei Flöße (Loch in der Mitte), Nussschale, Eisscholle (rutschig), Kutter (alle paar Züge eine Welle), Wippe.

Joker: *Weiter* gibt das Tier dem Nächsten, *Tausch* nimmt das nächste Tier, *Kleber* hält es fest, *Ring* macht einen Sturz gratis, *Pumpe* gibt dem Nächsten ein Riesentier. Neue Joker und Herzen stecken in den Blasen neben der Turmspitze: mit dem Tier berühren und nichts verlieren.

Steuerung: wischen zum Zielen, Pfeile antippen (15°) oder halten zum Drehen, dann „Loslassen“. Am Rechner Pfeiltasten, Q/E und Leertaste.

| Datei | Inhalt |
|---|---|
| `animals.js` | die Tiere: Kontur und Bemalung. Ein neues Tier ist ein neuer Eintrag, mehr nicht. |
| `tasks.js` | die 24 Aufgaben der Reise |
| `physics.js` | Körper aus den Konturen, Unterlagen (`MAPS`), Turm, Bot. Läuft auch in Node. |
| `draw.js`, `scene.js` | Tiere, Himmel, Meer, Arche |
| `game.js`, `sound.js` | Ablauf, Bedienung, Kamera, Geräusche |
| `lib/planck.min.js` | Physik (planck.js 1.5.1, MIT) |

Nach Änderungen die `?v=` in `index.html` erhöhen.

Prüfen: `node animal-stack/test/simulate.js`
