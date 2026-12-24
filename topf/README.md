# Tonstörung

Töpferspiel für 1 bis 6 Leute an einem Handy, reihum. Alle ziehen am selben Topf auf der Drehscheibe. Der Ton wird dabei nicht mehr, nur dünner, und irgendwann sackt der Topf zusammen.
Live unter https://wuerfelduell.github.io/fun/topf/

- **Griff:** Wand anfassen und ziehen: hoch, weiter, enger oder zusammendrücken. Loslassen beendet den Zug. Der Weg je Griff ist begrenzt (Balken unten), und jeder Griff macht den Ton etwas weicher.
- **Not ablesen:** Blasse Stellen sind dünn. Gesicht, Schweiß und Wackeln zeigen, wie nah das Ende ist. Kippt er, bleibt gut eine halbe Sekunde, ihn zu retten.
- **Scherbengericht** (gegeneinander, auf Wunsch mit Computern): Die Kundschaft will ihn hoch, breit, bauchig und so weiter. Jede neue Kerbe gehört dem, der sie zieht. Ab Kerbe 11 darf man abschneiden, dann kassieren alle. Wer ihn ruiniert, verliert seine Kerben und 3 Punkte.
- **Aufträge** (allein oder gemeinsam): 24 Vorlagen und ein Topf des Tages, Sterne nach Deckung. Zu mehrt kann jede Hand nur eine Richtung (`HAENDE`).

| Datei | Inhalt |
|---|---|
| `topf.js` | der Ton: 40 Ringe, jeder behält seine Menge. Ohne Bildschirm, läuft in Node. Alle Zahlen stehen in `Z`. |
| `regeln.js` | Bestellungen, Kerben, Abrechnung, Computer |
| `auftraege.js` | Vorlagen, Griffe, Sterne |
| `malen.js`, `klang.js` | Leinwand, Geräusche |
| `spiel.js` | Ablauf, Finger, Menüs. Speicher: `tonstoerung.v1` |

Das Modell: Wandstärke = Tonmenge / (Umfang × Höhe). Ein Ring gibt nach, wenn die Last darüber zu groß ist für seine Wandstärke im Quadrat (wie beim Beulen dünner Zylinder); schräge Wände, Überhang und schlanke Hälse zählen extra. Die Zahlen sind fürs Spielgefühl gewählt, nicht gemessen.

Nach Änderungen: alle `?v=` in `index.html` erhöhen und

- `node topf/test/regeln.js [Partien] [2 bis 6 oder s]`: Computer gegeneinander, ob die Plätze fair und die Stärken richtig gereiht sind.
- `node topf/test/auftraege.js [1 bis 6 oder t] [Teil] [Teile]`: ob jede Vorlage schaffbar ist. Nach Änderungen am Ton mit `1` neu rechnen und in `ZAHLEN` eintragen. Neue Aufträge nur hinten anhängen, die Sterne hängen an der Nummer.
- `node topf/test/browser.js [1 bis 6 oder a1 bis a6] [Bilderordner]`: ganze Partie oder ein Auftrag mit Fingern am simulierten Handy.

Schriften: Corben und Karla, beide SIL Open Font License, siehe `fonts/`.
