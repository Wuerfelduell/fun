# Pistenkaiser

Skigebiet-Spiel: Lifte bauen, Pisten zeichnen, walzen, beschneien, Störungen beheben.
Live unter https://wuerfelduell.github.io/fun/skigebiet/ und in der Spiele-App. Reines JavaScript ohne Build.

| Datei | Inhalt |
|---|---|
| `berg.js` | Höhenfeld, Schrägansicht (`Berg.ort` Welt zu Bild, `Berg.welt` zurück), Gelände malen, Bäume, Dorf |
| `netz.js` | Lifttypen (`TYP`), Pisten vermessen, Verbindungen nach Lage, Gäste auf Liften und Pisten |
| `betrieb.js` | Wetter, Schnee, Nachtschicht, Nachfrage, Geld, Ziele, Speichern (`pistenkaiser.v1`) |
| `anlass.js` | Anlässe (`ART`): Angebot am Abend, Bedingungen, Abrechnung bei Betriebsschluss. Stand in `S.anlass` |
| `stoerung.js` | Störungen: Messungen (`PRUEF`), Arbeiten (`TUN`), Fälle mit Lösung und Erklärung (`FALL`) |
| `hand.js` | Handgriffe auf der Leinwand (`Hand.start(name, p, fertig)`), auch Raupe fahren und Lawinen sprengen |
| `ansicht.js` | Kamera, Standbild und alles Bewegte auf der Karte |
| `ui.js` | Oberfläche, Bauen mit dem Finger, Tagesablauf, Störungsansicht |

**Ablauf:** Abend (bauen, Nachtschicht einteilen), Früh (Bericht, sprengen, aufsperren), Tag (läuft in Echtzeit). Gespeichert wird abends und in der Früh, ein abgebrochener Tag beginnt neu.

**Verbindungen:** Es gibt keine von Hand gesetzten Kreuzungen. Was näher als `NAH` beieinander liegt, hängt zusammen (`Netz.vernetze`).

**Neue Störung:** Eintrag in `FALL` mit Meldung, abweichenden Befunden `b`, Lösung `loes` und `warum`. Mehrere Fälle dürfen dieselbe Meldung haben. Ein Befund, der sich durch eine Teilreparatur ändert, nimmt drei Parameter `(z, l, g)`; `g` sind die erledigten Arbeiten. Das Spiel sagt nie, was als Nächstes zu tun ist oder dass eine Arbeit falsch war, erst die Erklärung am Ende.

**Karte neu malen:** `Ansicht.szene` baut Bäume, Häuser und Lifte neu (langsam), `Ansicht.pistenbild` nur die Pisten (schnell). Tagsüber nur das zweite.

**Stimmung:** `froh(a, d, grund)` in `netz.js` sammelt Gründe, der Abendbericht zeigt die stärksten als Zitat (`SAGEN` in `ui.js`).

**Alte Spielstände:** Neue Felder (`S.anlass`, `S.skischule`, `p.licht`, `p.plan.licht`) dürfen fehlen, `v` bleibt 1.

**Zeit:** `TAGSEK` echte Sekunden je Betriebstag, `FAHR` Fahrsekunden je echter Sekunde. Die Leute fahren also langsamer, als die Uhr läuft, sonst sähe man nur Striche.

**Nach jeder Änderung** die Zahl hinter `?v=` in `index.html` erhöhen.

Fachliches in eigenen Worten: Feuchtkugel nach Stull (2011), Pistenfarben nach mittlerer Steigung (blau bis 25 %, rot bis 40 %), Lawinenhänge zwischen 30 und 45 Grad. Preise sind Spielwerte.
