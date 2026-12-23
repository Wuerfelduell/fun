# Fruchtfolge

Ein Hof mit echten Feldern: Boden bearbeiten, säen, düngen, Krankheiten erkennen, ernten, verkaufen.
Live unter https://wuerfelduell.github.io/fun/acker/ und in der Spiele-App. Reines JavaScript ohne Build.

| Datei | Inhalt |
|---|---|
| `daten.js` | Kulturen, Böden, Felder (Umriss auf der Karte), Maschinen, Mittel, Klima, Handbuch |
| `faelle.js` | Mängel, Krankheiten, Schädlinge: wann, Befunde, was hilft, Erklärung |
| `welt.js` | Regeln ohne Oberfläche: Zeit, Wetter, Boden, Wachstum, Arbeiten, Ertrag, Geld, Speichern (`fruchtfolge.v1`, `.2`, `.3`) |
| `duell.js` | Zu zweit bis zu sechst abwechselnd (`T`): Züge, Bieten, Leihen, Wetten, Ergebnis, Speichern (`fruchtfolge.duell`) |
| `bilder.js` | Alles Gezeichnete: Karte, Feld von oben, Bestand von der Seite, Lupe, Spaten, Fahrzeuge |
| `fahren.js` | Fahren mit dem Finger, Abdrehprobe, Dreschwerk, Ton |
| `ui.js` | Oberfläche |

**Grundsatz:** Das Spiel sagt, was im Weg steht, aber nie, was als Nächstes kommt oder dass etwas falsch war. Unkluges ist erlaubt. Die Erklärung steht im Erntebericht, Zeile für Zeile mit ihrem Anteil am Ertrag.

**Zeit:** `Hoftag` 0 ist der 1. August. Phasen in `daten.js` sind `[Hoftag, BBCH]`, Werte über 365 liegen im nächsten Hofjahr.

**Zu mehreren:** Ab drei Leuten dauert ein Zug gegeneinander einen Monat (`takt`), und die Aushilfe fährt umsonst (`flott`). Die kurze Partie beginnt mit `W.neuImMaerz`. Preisdruck durch Verkäufe gilt erst nach der Runde, damit der erste Platz keinen Vorteil hat. `W.S` ist immer der Hof, der gerade dran ist, `T.mit(i, fn)` rechnet kurz auf dem anderen. Wetter (`wsaat`) und Markt (`msaat`) haben eigene Zufallsfolgen, damit beide Höfe dasselbe erleben. Im Markt müssen darum an jedem Tag gleich viele Zufallszahlen gezogen werden, egal was der Spieler getan hat.

**Neues Feld im Spielstand:** in `auffrischen` (`welt.js`) für ältere Stände ergänzen.

**Neuer Fall:** Eintrag in `faelle.js`, Felder stehen dort oben erklärt. Die Bilder heißen in `bilder.js` gleich (`pflanze`, `lupe`, `boden`, `wurzel`, `karte`). `n: [von, bis, Schwelle]` macht daraus einen Schädling, bei dem Nichtstun unter der Schwelle richtig ist.

**Regeln prüfen:** `daten.js`, `faelle.js` und `welt.js` laufen in Node, wenn `window` und `localStorage` vorgetäuscht werden. So lassen sich Jahre in Sekunden durchspielen.

**Nach jeder Änderung** die Zahl hinter `?v=` in `index.html` erhöhen.

Zahlen: Stickstoffbedarf und Abschläge nach Düngeverordnung (Anlage 4), Schadschwellen nach der Übersicht des LTZ Augustenberg, Preise von Dezember 2026. Der Rest sind übliche Faustzahlen, gerundet und zum Lernen gedacht. Kein Ersatz für Beratung oder Gebrauchsanleitung.
