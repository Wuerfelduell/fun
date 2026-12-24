# Schiebung!

Casino-Abend mit Spielgeld (Nüsse) für 1 bis 6 Leute an einem Handy, reihum, auf Wunsch mit Computern.
Live unter https://wuerfelduell.github.io/fun/schiebung/

- **Setzen:** Eine Kugel fällt durchs Nagelbrett in eines von sieben Fächern. Jedes hat eine Quote, und die Quote beim Setzen gilt bis zum Schluss.
- **Schrauben:** Danach baut man ein Teil ans Brett (Latte, Prallpilz, Kaugummi, Magnet, Quirl, Föhn, Zange, Schieber). Die Quoten werden neu berechnet, dann ist der Nächste dran und macht dasselbe dagegen.
- **Reihenfolge:** Zuletzt schrauben ist der beste Platz. Den bekommt der Ärmste, sein Nachbar fängt an, es geht im Kreis.
- **Pfand:** Hut, Fliege und Jacke bringen je 8 Nüsse und kosten am Ende je 10.
- **Launen:** Jede Kugel hat eine Sonderregel, die letzte zahlt doppelt. Zu zweit gibt es zwei Runden je Kugel.

| Datei | Inhalt |
|---|---|
| `brett.js` | Nägel, Teile, Kugelphysik. Ohne Bildschirm, läuft in Node. Zahlen in `Z`, Bretter in `BRETTER`. |
| `regeln.js` | Partie, Quoten, Einsätze, Pfand, Launen, Computer. Zahlen in `Z`. |
| `figuren.js`, `malen.js`, `klang.js` | Gäste (SVG), Leinwand, Geräusche |
| `spiel.js` | Ablauf, Finger, Menüs. Speicher: `schiebung.v1` |

Die Quoten sind ehrlich: Das Spiel lässt vorher 1200 Kugeln durch dasselbe Brett fallen, mit demselben Code wie die echte, und zählt. Die echte Kugel wird frisch gewürfelt.

Nach Änderungen alle `?v=` in `index.html` erhöhen und

- `node schiebung/test/regeln.js [Partien] [Plätze] [Stärken, z. B. 123] [lang]`: ob die Plätze fair und die Stärken richtig gereiht sind.
- `node schiebung/test/browser.js [1 bis 6] [Bilderordner]`: ganzer Abend mit Fingern am simulierten Handy. `BREIT=640 HOCH=360` prüft quer.

Schriften: Limelight und Hanken Grotesk, beide SIL Open Font License, siehe `fonts/`.
