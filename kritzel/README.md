# Kritzelkönig

Zeichenspiel für 1 bis 6 Leute an einem Handy. Live: https://wuerfelduell.github.io/fun/kritzel/

- **Reihum zeichnet einer, die anderen rufen.** Der König (der Computer) rät laut mit. Errät er das Bild zuerst, gehören die Kronen ihm.
- Der Zeichner wählt zwischen einem Wort, das der König kennt, und einem kniffligeren, das er nie errät. Farben sieht er auch nicht.
- Fünf Kronen laufen ab. Ab drei Leuten bekommen Zeichner und Rater je den Rest, zu zweit spielt man gemeinsam gegen den König. Errät es niemand, bekommt der König 2.
- **Wetten:** Vor jedem Bild bietet der König ein Handicap an (`BEFEHLE` in `spiel.js`), etwa „Zittrige Hand“. Klappt es, gibt es 2 Kronen extra, sonst bekommt sie der König.
- **Finale** (ab zwei Leuten): Der König zeichnet, wer es erkennt, drückt auf seine Farbe und wählt aus neun Wörtern. Kronen zählen doppelt.
- **Eigene Wörter** vom Startbild kommen bei jedem zweiten kniffligen Wort dran. Wie oft jeder zeichnet, steht in `LÄNGEN`.
- **Modus „Nur der König“:** Er zeichnet jedes Bild, alle drücken um die Wette wie im Finale (allein: Wort antippen). Zu zweit spielt man hier gegeneinander. Zahl der Bilder: `BILDER`.
- **Allein:** abwechselnd zeichnen (der König muss es erkennen) und raten (der König zeichnet, neun Wörter zur Wahl).

| Datei | Inhalt |
|---|---|
| `woerter.js` | `BLIND`: Wörter, die der König nicht kennt, frei erweiterbar. `BEKANNT`: Reihenfolge gehört zum Netz, nie umsortieren. |
| `auge.js`, `netz.bin` | erkennt Strichzeichnungen, läuft ganz am Handy, etwa 15 ms je Bild |
| `vorlagen.json` | Bilder, die der König zeichnet (`bilder`), und Wörter, die er gut genug erkennt fürs Spiel allein (`sicher`) |
| `koenig.js`, `ton.js` | Figur, Geräusche, Stimme (Sprachausgabe des Handys) |
| `spiel.js` | Ablauf und Bedienung. `LAUNEN` stellt ein, wie schnell und mutig der König rät. |
| `lernen/` | Neu lernen: `klassen.txt` je Wort die ersten 3,9 MB aus `quickdraw_dataset/full/simplified` nach `roh/`, dann `lesen.py`, `lernen.py 4` (etwa 35 Minuten, tensorflow-cpu und numba), `ausgeben.py ../`. Neue Vorlagen vorher ansehen. |

Prüfen: `node kritzel/test/handy.js [Bilderordner]` spielt mit 1 bis 6 Leuten durch, `node kritzel/test/auge.js proben.json` vergleicht das Auge mit dem Netz beim Lernen.

Netz und Vorlagen stammen aus dem [Quick, Draw! Dataset](https://github.com/googlecreativelab/quickdraw-dataset) von Google, CC BY 4.0.
