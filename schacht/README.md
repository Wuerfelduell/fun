# Schicht im Schacht

Düsteres, hartes Überlebensspiel für alle zusammen: 1911, verschüttet im Bergwerk, und der Ausgang ist zugemauert. Reihum, für 1 bis 6 Leute an einem Handy. Allein führt man drei Figuren, zu zweit jeder zwei.
Live unter https://wuerfelduell.github.io/fun/schacht/

Der Kern: Was im Licht steht, rührt sich nicht. Was im Dunkeln steht, kommt näher. Ein Lichtkegel endet am Ersten, der drinsteht, also auch an den eigenen Leuten. Nach jeder Runde kommt das Dunkel. Alles ist vorher berechenbar und wird angezeigt, Zufall steckt nur im Bau einer Sohle und in der Rast dazwischen.

- `regeln.js`: alle Regeln ohne Oberfläche. Oben stehen Schwierigkeit, Figuren, Dinger und Gegenstände, unten die Entscheidungen in der Rast (`RAST`).
- `bild.js`: Spielfeld auf Canvas (helles und finsteres Bild, dazwischen eine Lichtmaske) und die Köpfe als SVG. `game.js`: Ablauf und Oberfläche. `ton.js`: Geräusche.
- Das steigende Wasser ist Absicht: Ohne Zeitdruck kann man sich an einem Loch einigeln, und die Runde endet nie.
- Ein neues Ding braucht einen Eintrag in `DINGER`, sein Ziel in `wohin()`, einen Körper in `wesen()` und Augen in `AUGEN`.

Nach Änderungen:

- `node schacht/test/simulate.js 60 [Leute]` lässt Computerteams klettern, `STUFE=nacht` oder `letzte` ändert die Schwierigkeit. Gut ist, wenn auf „Frühschicht“ in etwa drei von vier Schichten jemand heimkommt und auf „Letzte Schicht“ in etwa der Hälfte. Die Teams rechnen jeden Zug durch, echte Leute verlieren öfter.
- `node schacht/test/browser.js [Bilderordner]` spielt ganze Schichten am simulierten Handy über die Oberfläche.
- Nach Änderungen an css oder js die `?v=`-Zahlen in `index.html` erhöhen.
