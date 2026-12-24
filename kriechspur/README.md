# Kriechspur

Schneckenrennen mit Wetten für 1 bis 6 Leute an einem Handy, reihum, freie Plätze können Bots übernehmen.
Live unter https://wuerfelduell.github.io/fun/kriechspur/

Fünf von acht Schnecken kriechen über ein Beet mit 5 Bahnen und 12 Feldern. Wer dran ist, setzt Kröten, legt ein Ding hin oder ruft eine Schnecke. Danach kriecht eine: die gerufene, sonst eine aus dem Beutel. Nach drei Rennen gewinnt, wer die meisten Kröten hat.

- `regeln.js`: alle Regeln, die Schnecken (`SCHNECKEN`), Dinge (`DINGE`) und das Wetter je Rennen (`WETTER`). `erlaubt(s, zug)` prüft einen Zug, `mach(s, zug)` führt ihn aus und liefert die Ereignisse für die Anzeige.
- `wohin()` entscheidet, welche Bahn eine Schnecke nimmt: Futter vor Schleim vor trocken, bei Gleichstand geradeaus, dann zur Mitte. Ohne Zufall, damit man vorausplanen kann. Zufällig sind nur Wurf und Los.
- Die Quoten entstehen aus 700 ausgewürfelten Rennen ab dem jetzigen Stand, minus 5 Prozent für die Kröte. Wer nur setzt, verliert deshalb auf Dauer. Der Vorteil kommt vom Nachhelfen nach dem Setzen.
- `bot.js`: Züge der Bots. Sie sehen nur, was alle sehen. `bahn.js`: Rennbahn auf Canvas, ohne Regeln. `figuren.js`: Schnecken, Dinge, Käfer, Kröte. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Gespeichert wird unter `kriechspur.stand` (laufende Partie) und `kriechspur.optionen`.
- Nach jeder Änderung die `?v=` in `index.html` erhöhen.

Nach Änderungen:

- `node kriechspur/test/simulate.js [Partien]` prüft einzelne Regeln und das Gleichgewicht. Gut ist: alle Sitze gewinnen etwa gleich oft, jede Schnecke gewinnt zwischen 10 und 30 Prozent ihrer Rennen, sture Spielweisen verlieren gegen Bots.
- `node kriechspur/test/browser.js [Bilderordner]` spielt Partien am simulierten Handy durch.
