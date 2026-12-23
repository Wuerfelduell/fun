# Viererbande

Die Spiele-App: ein Handy, ein bis vier Leute, viele kleine Spiele.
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

## Helfer (freiwillig)

`<script src="../spiele/bande.js"></script>` stellt `Bande` bereit:

| | |
|---|---|
| `Bande.players` | Zahl der Menschen, 1 bis 4, oder `null` |
| `Bande.colors`, `Bande.names` | die vier Spielerfarben: Rot, Blau, Gelb, Grün |
| `Bande.home()` | zurück zur Auswahl |
| `Bande.win(i)` | Spieler `i` (0 bis 3) hat gewonnen und bekommt auf dem Startbildschirm einen Ring |
| `Bande.onPause(fn)` | `fn(true)` beim Anhalten, `fn(false)` beim Weiterspielen |
