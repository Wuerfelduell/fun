# Querschläger

Billard für 1 bis 6 Leute an einem Handy, reihum. Live: https://wuerfelduell.github.io/fun/billard/

- Jeder hat eine Farbe. Erst alle eigenen Kugeln ins Loch, dann die Schwarze. Eigene versenkt: nochmal dran.
- Weiße im Loch oder nichts getroffen: Der Nächste legt die Weiße hin, wo er will. Schwarze zu früh: Sie kommt zurück und eine eigene dazu.
- Kugeln je Farbe: 5 zu zweit, 4 zu dritt, 3 zu viert, 2 zu fünft und zu sechst.
- Kneipentour: drei zufällige Tische (ab fünf Leuten zwei), ein Punkt je eigener Kugel, drei extra für den Tischsieg. Oder einen Tisch aussuchen. Allein: mit wenigen Stößen abräumen, gegen den eigenen Rekord. Bot in drei Stärken.
- Joker (abschaltbar): Jeder bekommt je Tisch zwei von vier, einer gilt für einen Stoß. Kunststöße (Kombi, über Bande, mehrere auf einmal) bringen einen neuen, höchstens drei auf der Hand.
- Kniffe für allein: zwölf Lagen, alle Roten mit einem Stoß. Nach fünf Fehlversuchen stellt das Spiel Richtung und Effet richtig ein.
- Steuerung: auf dem Tisch wischen dreht den Queue (langsam oder weit weg von der Weißen genauer), Tippen zielt direkt hin. Unten den Queue zurückziehen und loslassen. Während Kugeln rollen, spult Tippen vor. Der rosa Punkt auf der Weißen stellt den Effet ein. Am Rechner gehen auch Pfeiltasten und Enter.

| Datei | Inhalt |
|---|---|
| `tische.js` | die zwölf Tische als Daten, Aufbau steht oben in der Datei |
| `physik.js` | Gleiten, Rollen, Effet, Bande und die Extras der Tische. Läuft auch in Node, gleicher Stoß ergibt immer das Gleiche. |
| `regeln.js` | wertet einen Stoß aus, kennt Joker und Kunststöße |
| `kniffe.js` | die Kniffe mit Lösung. Nach Änderungen an Physik oder Tischen neu prüfen. |
| `bot.js` | probiert Stöße in einer Kopie der Welt durch |
| `zeichnen.js`, `ton.js`, `titel.svg` | Bilder und Geräusche |
| `spiel.js` | Ablauf und Bedienung |

Prüfen: `node billard/test/regeln.js 2 [Tisch]` (Regeln, Effet, Joker, Kniffe, ganze Partien Bot gegen Bot) und `node billard/test/handy.js 4 tour` (ganze Tour im nachgestellten Handy).
