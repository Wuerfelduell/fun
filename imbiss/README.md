# Extrawurst

Eine Imbissbude, alle zusammen, kurze Schichten: Wer das Handy bekommt, erbt das Chaos. Für 1 bis 6 Leute an einem Handy.
Live unter https://wuerfelduell.github.io/fun/imbiss/

- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen die Zahlen zum Drehen: Garzeiten, Gäste, die sechs Orte, Ziele in Euro je Sekunde (`TEMPO`), Schichten je Zahl der Leute (`PLAN`), Mitbringsel und Ausrüstung. `rat()` sagt, was als Nächstes sinnvoll ist: für die Tipps in den ersten zwei Schichten und für die Tests.
- `bilder.js`: Essen, Gäste, Pannen und Orte als SVG. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Gespeichert wird in `imbiss.stand` (Sterne, Rekorde, Ausrüstung) und `imbiss.lauf` (der laufende Abend, bei jedem Schichtwechsel).

Nach Änderungen:

- `node imbiss/test/simulate.js 200` spielt viele Abende mit verschieden flinken Aushilfen. Gut ist: Anfänger holen meistens einen Stern, Geübte zwei bis drei.
- `node imbiss/test/browser.js [Bilderordner]` spielt sechs Abende mit einem bis sechs Leuten am simulierten Handy durch, etwa eine Minute.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
