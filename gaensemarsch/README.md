# Gänsemarsch

Die Zootiere sind ausgebrochen. Alle zusammen sammeln sie ein und bringen sie im Gänsemarsch heim, bevor der Bürgermeister den Zoo zusperrt. Reihum, für 1 bis 6 Leute an einem Handy, allein führt man zwei Figuren.
Live unter https://wuerfelduell.github.io/fun/gaensemarsch/

Der Kern: Gefangene Tiere laufen hintereinander nach, aber nicht jedes verträgt sich mit seinem Nachbarn. Neue Tiere kommen immer ans Ende, sortiert wird durch Tauschen mit den anderen. Nach jedem Zug laufen freie Tiere sichtbar angekündigt zu ihrem Ziel und stellen dort Unfug an.

- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen die Zahlen zum Drehen (`SCHRITTE`, `STUFEN`, `MEHR`), dann die elf Tiere, die sechs Figuren und die zehn Ausbrüche mit ihren Karten. `streit()` sagt, wer sich nicht verträgt, `plan()`, was ein freies Tier als Nächstes tut, `fertig()` macht alles, was nach einem Zug passiert. `schicht()` würfelt die Überstunden. Wo die Tiere anfangs stehen, wird jedes Mal gewürfelt.
- `bilder.js`: Tiere, Figuren und Stadt als SVG. Die Finger kommen aus `../spiele/fingers.js`. `texte.js`: Sprüche und Schlagzeilen. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Ein neues Tier braucht einen Eintrag in `TIERE`, ein Bild in `TIER`, sein Ziel in `ZIEL` und auf den Karten, Sprüche in `UNFUG`.

Nach Änderungen:

- `node gaensemarsch/test/simulate.js 24 [Ausbruch|schicht] [Figuren]` prüft Karten und Regeln und lässt ein Computerteam spielen, das jeden fünften Zug verpatzt. `STUFE=leicht` oder `schwer`, `SCHUSSEL=0` ohne Patzer. Gut ist auf „Safari“: anfangs fast immer geschafft, später zu etwa 75 bis 100 Prozent, der letzte Ausbruch um 60. Das Team übersieht nie einen Zoff, Menschen schon.
- `node gaensemarsch/test/browser.js [Bilderordner]` spielt ganze Ausbrüche am simulierten Handy über die Oberfläche, `NUR=tag,bahn` nur einzelne.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
