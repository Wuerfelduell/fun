# Sechserbande

Die Spiele-App: ein Handy, ein bis sechs Leute, viele kleine Spiele.
Live unter https://wuerfelduell.github.io/fun/spiele/

## Ein Spiel dazutun

1. Das Spiel liegt in einem eigenen Ordner neben `spiele/` und hat eine eigene `index.html`. Es läuft auch einzeln.
2. Sein Eintrag in `games.js` beschreibt es. Die Felder sind dort erklärt.
3. Das Kachelbild liegt in `art/<id>.svg` (quadratisch, ohne Schrift).

### In welchen Tab?

Unter „Alle“ steht jedes Spiel von selbst. In die anderen Tabs kommt es über das Feld `tabs`, zum Beispiel `tabs: ['lustig', 'gegeneinander']`:

| Wert | Gemeint ist |
|---|---|
| `'handwerk'` | Handwerksspiele: Tischler, Installateur, Elektriker, Stahlbau, Sanierung. Die Schrauberbude bleibt auf Wunsch draußen. |
| `'lustig'` | Es wird gelacht: albernes Thema, Chaos, Schadenfreude |
| `'gegeneinander'` | Jeder spielt für sich und einer gewinnt, auch gegen Bots |
| `'gemeinsam'` | Alle spielen zusammen gegen das Spiel, man gewinnt oder verliert miteinander |

Trifft das nur für manche Spielerzahlen zu, gehört sie dazu: Kritzelkönig ist nur zu zweit gemeinsam und hat deshalb `'gemeinsam:2'`. Ein Bereich geht auch: `'gemeinsam:2-4'`.
Nach einem Spiel landet man wieder in dem Tab, aus dem man es gestartet hat. Direkter Link: `spiele/#handwerk`.
Die Tabs selbst stehen in `TABS` in `games.js`.

Die App öffnet das Spiel im Vollbild in einem Rahmen (`iframe`), mit `?players=N` für die gewählte Zahl der Menschen.

## Was das Spiel können muss

- **Zurück zur Auswahl:** ein sichtbarer Knopf oder Menüpunkt. Ein Link auf `../spiele/` genügt, mit dem Helfer geht `Bande.home()`.
- **`?players=N`:** direkt mit N Leuten starten. Fehlt der Wert, selbst fragen.
- Hochformat ab 360 × 640 Pixel, Bedienung mit dem Finger. Wer nur quer gut aussieht, trägt `orient: 'quer'` ein.

## Zu fünft und zu sechst auf einem Handy

Mehrspieler-Spiele gehen bis zu sechs Leuten. Ein Spiel wird erst dann zu fünft oder sechst angeboten, wenn sein Eintrag in `games.js` das sagt: `players: [1, 6]`, dazu passende Bereiche in `tabs` (`'gemeinsam:2-6'`). Kann ein Spiel nur fünf, steht dort `[1, 5]`.

**Farben.** Platz 5 ist Pink, Platz 6 Türkis, beide aus `Bande.colors`. Auf Pink, Türkis und Gelb gehört dunkle Schrift (`#2b1145`), weiße ist dort nicht lesbar. Farbe allein reicht bei sechs Leuten nicht: Name, Gesicht oder Zeichen immer dazu.

**Reihum (der Normalfall).** Das Handy wandert oder liegt in der Mitte, und nur einer ist dran.

- Unten gibt es einen einzigen Bereich mit großen Knöpfen, in der Farbe dessen, der dran ist. Nicht sechs kleine Bereiche.
- Oben steht eine Leiste mit allen sechs. In einer Reihe bleiben bei 360 Pixeln Breite rund 53 Pixel pro Platz: genug für Farbe, Gesicht und eine Zahl. Sollen Name und mehrere Werte hinein, besser zwei Reihen zu je drei mit rund 110 Pixeln.
- Die Reihenfolge ist die Sitzordnung: von Platz 1 bis 6 einmal im Kreis herum.
- Wer nicht dran ist, wartet auf bis zu fünf Züge. Deshalb kurze Züge und bei fünf und sechs Leuten weniger Runden. Eine Partie soll zu sechst nicht viel länger dauern als zu viert.

**Alle gleichzeitig.** Das geht mit sechs Leuten nur quer.

- `orient: 'quer'`, Handy in der Mitte, drei Leute an jeder langen Kante. Unten sitzen 1, 2, 3 von links nach rechts, oben 4, 5, 6 von rechts nach links, damit es im Kreis herumgeht. Die obere Reihe ist um 180 Grad gedreht.
- Pro Person ein Knopf, mindestens 90 Pixel breit und 64 hoch.
- Nie verlangen, dass sechs Finger zugleich liegen bleiben. Ein iPhone meldet bei mehr als fünf Berührungen gar keine mehr. Kurzes Tippen geht, Halten und Wischen mit sechs Leuten nicht.

**Größen.** Schrift ab 12 Pixel, Knöpfe ab 44 × 44, Namen auf der Leiste höchstens acht Zeichen.

**Bots.** Wer allein oder zu zweit spielt, soll nicht plötzlich gegen fünf Bots antreten: Bots füllen von selbst nur bis zu so vielen Plätzen auf wie bisher.

**Vor dem Eintrag prüfen:**

- eine ganze Partie mit `?players=5` und `?players=6` bei 360 × 640, quer bei 640 × 360
- Startplätze, Karten, Spielfeld und Punkteliste reichen für sechs, auch Listen mit genau vier Farben oder Namen im eigenen Code
- mit 1 bis 4 Leuten ist alles wie vorher, und alte Spielstände laden noch
- `Bande.win(4)` und `Bande.win(5)` werden für Pink und Türkis aufgerufen

## Helfer (freiwillig)

`<script src="../spiele/bande.js"></script>` stellt `Bande` bereit:

| | |
|---|---|
| `Bande.players` | Zahl der Menschen, 1 bis 6, oder `null` |
| `Bande.colors`, `Bande.names` | die sechs Spielerfarben: Rot, Blau, Gelb, Grün, Pink, Türkis |
| `Bande.home()` | zurück zur Auswahl |
| `Bande.win(i)` | Spieler `i` (0 bis 5) hat gewonnen und bekommt auf dem Startbildschirm einen Ring |
| `Bande.onPause(fn)` | `fn(true)` beim Anhalten, `fn(false)` beim Weiterspielen |
