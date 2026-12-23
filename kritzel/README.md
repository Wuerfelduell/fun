# Kritzelkönig

Zeichenspiel für 1 bis 4 Leute an einem Handy. Live: https://wuerfelduell.github.io/fun/kritzel/

- **Reihum zeichnet einer, die anderen rufen.** Der König (der Computer) rät laut mit. Errät er das Bild zuerst, gehören die Kronen ihm.
- Der Zeichner wählt zwischen einem Wort, das der König kennt, und einem kniffligeren, das er nie errät. Farben sieht er auch nicht.
- Fünf Kronen laufen ab. Zu dritt und viert bekommen Zeichner und Rater je den Rest, zu zweit spielt man gemeinsam gegen den König. Errät es niemand, bekommt der König 2.
- **Allein:** abwechselnd zeichnen (der König muss es erkennen) und raten (der König zeichnet, neun Wörter zur Wahl).

| Datei | Inhalt |
|---|---|
| `woerter.js` | `BLIND`: Wörter, die der König nicht kennt, frei erweiterbar. `BEKANNT`: Reihenfolge gehört zum Netz, nie umsortieren. |
| `auge.js`, `netz.bin` | erkennt Strichzeichnungen, läuft ganz am Handy, etwa 15 ms je Bild |
| `vorlagen.json` | Bilder, die der König zeichnet (`bilder`), und Wörter, die er gut genug erkennt fürs Spiel allein (`sicher`) |
| `koenig.js`, `ton.js` | Figur, Geräusche, Stimme (Sprachausgabe des Handys) |
| `spiel.js` | Ablauf und Bedienung. `LAUNEN` stellt ein, wie schnell und mutig der König rät. |
| `lernen/` | Neu lernen: `klassen.txt` je Wort die ersten 3,9 MB aus `quickdraw_dataset/full/simplified` nach `roh/`, dann `lesen.py`, `lernen.py 4` (etwa 35 Minuten, tensorflow-cpu und numba), `ausgeben.py ../`. Neue Vorlagen vorher ansehen. |

Prüfen: `node kritzel/test/handy.js [Bilderordner]` spielt mit 1 bis 4 Leuten durch, `node kritzel/test/auge.js proben.json` vergleicht das Auge mit dem Netz beim Lernen.

Netz und Vorlagen stammen aus dem [Quick, Draw! Dataset](https://github.com/googlecreativelab/quickdraw-dataset) von Google, CC BY 4.0.
