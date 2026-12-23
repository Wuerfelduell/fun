# Zitterpartie

Darts für 1 bis 6 Leute reihum an einem Handy, freie Plätze mit Bots. Die Hand wackelt: Finger auflegen, halten, schieben, bei grünem Ring loslassen.

- **Tour:** 5 oder 10 Scheiben, reihum je ein Pfeil, drei pro Kopf und Scheibe. Pfeile bleiben stecken; wer knapp neben einen fremden trifft, haut ihn samt Punkten heraus. Letzte Scheibe doppelt, bei Gleichstand Stechen.
- **301:** klassische Scheibe, je drei Pfeile, auf genau null.
- **Überbieten** (`leben`): mehr treffen als der Wurf davor, sonst ist ein Leben weg und es hängt eine neue Scheibe da. Zu zweit fünf Leben, sonst drei.
- **Allein:** Tour und 301 gehen auch ohne Gegner um den Rekord, jede Scheibe lässt sich einzeln üben.
- **Joker:** Zielwasser (ruhige Hand), Brocken (haut weiter raus), Goldpfeil (doppelt). Platz „Kind“: ruhigere Hand.
- **Zu fünft und sechst** kürzer: zwei Pfeile je Scheibe, 201 statt 301, zwei Leben (`VIELE` in `regeln.js`).

| Datei | |
|---|---|
| `scheiben.js` | die fünfzehn Scheiben: Bewegung, Trefferflächen, Punkte. Läuft auch in Node |
| `regeln.js` | Ablauf, Raushauen, Nerven, Stechen, 301. Der Zustand ist reines JSON und wird vor jedem Wurf gespeichert |
| `hand.js` | wie die Hand wackelt; hier stellt man die Schwierigkeit ein (`WEITE`, `MUEDE`, `KIND`) |
| `bot.js` | Bots sind an dieselbe wackelige Hand gebunden |
| `zeichnen.js` | das ganze Bild auf zwei Leinwänden |
| `game.js` | Startseite, Ablauf, Finger, Anzeigen |

Eine Scheibe dazutun: Eintrag in `scheiben.js`, Zeichnung unter demselben Namen in `MALEN` (`zeichnen.js`).
Die Fingerfiguren kommen aus `../spiele/fingers.js`.

Prüfen: `node darts/test/simulate.js 12` (Regeln, Bot-Partien, Punkte je Scheibe) und `node darts/test/browser.js` (ganze Partie mit Fingerzügen, Aufruf steht in der Datei).

Nach Änderungen die `?v=`-Zahlen in `index.html` erhöhen, sonst mischt der Browser alte und neue Dateien.
