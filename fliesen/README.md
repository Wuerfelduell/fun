# Verfliest

Fliesenleger-Spiel für 1 bis 6 Leute an einem Handy, abwechselnd.
Live unter https://wuerfelduell.github.io/fun/fliesen/

Reihum nimmt jeder eine Fliese von der gemeinsamen Palette und legt sie auf den eigenen Boden. Alle haben denselben Raum und dieselben Wünsche der Kundschaft. Was nicht passt, wird geschnitten, der Rest kommt in den Eimer. Wo vier Fliesen in einem Punkt zusammenstoßen, ist das eine Kreuzfuge und kostet Punkte. Vorbild ist der römische Verband.

- Allein: 24 Baustellen mit Sternen, eine Baustelle des Tages, Wettfliesen gegen 1 bis 3 Computer. Zu mehrt: Wettfliesen, auf Wunsch mit Computern dazu.
- `regeln.js`: alle Regeln und die Computergegner, der Spielstand ist reines JSON. `WUENSCHE` sind die Kundenwünsche, `FORMATE` die Fliesen und ihre Häufigkeit.
- `raeume.js`: Baustellen und Wetträume als Textpläne, dazu die Sternegrenzen in `ZIELE`.
- Die Palette hängt nur von Saat und Runde ab. Eine Baustelle bringt also jedes Mal dieselben Fliesen, man kann sie verbessern.
- `bilder.js` zeichnet alles, `schnitt.js` ist der Fliesenschneider, `game.js` Ablauf und Oberfläche, `ton.js` die Geräusche.
- Speicher: `verfliest.buch` (Punkte, Einstellungen), `verfliest.partie1` und `verfliest.partien` (laufende Partie allein und zu mehrt).

Nach Änderungen: `?v=` in `index.html` erhöhen und

- `node fliesen/test/simulate.js [Partien]` prüft Regeln, Dauer und Gleichgewicht. Gut ist: kein Fehler, zu sechst unter 45 Züge.
- `node fliesen/test/ziele.js [Teil] [Teile]` rechnet die Sternegrenzen neu. Nötig, sobald sich Regeln, Wünsche, Formate oder Baustellen ändern.
- `node fliesen/test/browser.js [Bilderordner]` spielt Partien am simulierten Handy durch, mit echtem Tippen, Ziehen und Schneiden.
