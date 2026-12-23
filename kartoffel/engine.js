/* Heiße Kartoffel: die Regeln, ohne Anzeige. Läuft im Browser und in Node (test/simulate.js).
   Eine Kartoffel ist unterwegs ('flug'), klebt beim Fänger fest ('klebt') oder darf weg ('frei').
   Beim freien Halten lädt sie sich auf: je länger gehalten, desto länger klebt sie beim Nächsten. */
(function (root) {
  const FLUG = .42;            // Sekunden in der Luft, die Zündschnur steht solange still
  const LADEN = .9;          // so lange halten lädt voll auf
  const KLEB_MIN = .25, KLEB_MAX = 2.4;
  const LUFT = .5;             // so viel Zündschnur bleibt nach einem Fang mindestens
  const PUSTEN = 1.5;          // so viel Zündschnur frisst einmal Pusten
  const HERZEN = 3;

  const SORTEN = {
    normal: { von: 7, bis: 17 },
    schnell: { von: 3.5, bis: 7.5, name: 'Frühkartoffel', text: 'Kurze Zündschnur!' },
    still: { von: 6, bis: 14, name: 'Schlafkartoffel', text: 'Sie verrät nicht, wann sie knallt.' },
    kaese: { von: 8, bis: 17, kleb: 1.4, name: 'Käsekartoffel', text: 'Klebt viel länger!' },
    zwilling: { von: 8, bis: 17, zahl: 2, name: 'Zwillinge', text: 'Zwei Kartoffeln auf einmal!' },
  };

  /** bots: Liste aus true (Bot) und false (Mensch), eine je Spieler. */
  function neu(bots, rnd = Math.random) {
    return {
      rnd, runde: 0, sorte: 'normal', laeuft: false, ende: null, kartoffeln: [], letzter: null,
      spieler: bots.map((bot) => ({ bot, herzen: HERZEN, gepustet: false })),
    };
  }
  const lebt = (s, i) => s.spieler[i].herzen > 0;
  const lebende = (s) => s.spieler.map((_, i) => i).filter((i) => lebt(s, i));

  function sorteWaehlen(s) {
    if (s.runde < 3 || s.rnd() > .5) return 'normal';
    const wahl = ['schnell', 'still', 'kaese'];
    if (lebende(s).length > 2) wahl.push('zwilling');
    const neue = wahl.filter((w) => w !== s.vorige);
    return s.vorige = neue[Math.floor(s.rnd() * neue.length)];
  }

  /** Nächste Runde vorbereiten. Sie läuft erst mit los(). */
  function runde(s) {
    s.runde++;
    s.sorte = sorteWaehlen(s);
    s.spieler.forEach((p) => { p.gepustet = false; });
    const art = SORTEN[s.sorte], da = lebende(s);
    let erster = Math.floor(s.rnd() * da.length);
    s.kartoffeln = [];
    for (let k = 0; k < (art.zahl || 1); k++) {
      const schnur = art.von + s.rnd() * (art.bis - art.von);
      // Die Gesichter kippen ungefähr, nie genau: sonst könnte man die Zeit ablesen.
      const marken = [.36, .6, .82].map((m) => m + (s.rnd() - .5) * .12);
      s.kartoffeln.push({ nr: k, bei: da[(erster + k) % da.length], von: null, lage: 'flug', t: 0, kleb: KLEB_MIN, ladung: 0, schnur, ganz: schnur, marken, stufe: 0, wunsch: null });
    }
  }
  function los(s) { s.laeuft = true; }

  /** Spieler i tippt auf Spieler ziel. Klebt sie noch, merkt sie sich das Ziel und fliegt sofort danach los. */
  function werfen(s, i, ziel) {
    if (!s.laeuft || i === ziel || !lebt(s, ziel)) return false;
    const meine = s.kartoffeln.filter((k) => k.bei === i && k.lage !== 'flug');
    const k = meine.filter((x) => x.lage === 'frei').sort((a, b) => b.t - a.t)[0] || meine[0];
    if (!k) return false;
    if (k.lage === 'klebt') { k.wunsch = ziel; return 'gemerkt'; }
    ab(s, k, ziel);
    return 'geworfen';
  }
  function ab(s, k, ziel) {
    k.kleb = (KLEB_MIN + (KLEB_MAX - KLEB_MIN) * k.ladung) * (SORTEN[s.sorte].kleb || 1);
    k.von = k.bei; k.bei = ziel; k.lage = 'flug'; k.t = 0; k.wunsch = null;
  }

  /** Wer raus ist, darf je Runde einmal in die Glut pusten. */
  function pusten(s, i) {
    const p = s.spieler[i];
    if (!s.laeuft || lebt(s, i) || p.gepustet) return false;
    p.gepustet = true;
    s.kartoffeln.forEach((k) => { k.schnur = Math.max(.3, k.schnur - PUSTEN); });
    return true;
  }

  /** Einen Zeitschritt weiter. Gibt zurück, was passiert ist. */
  function schritt(s, dt) {
    const was = [];
    if (!s.laeuft) return was;
    for (const k of s.kartoffeln) {
      k.t += dt;
      if (k.lage === 'flug') {
        if (k.t < FLUG) continue;
        k.lage = 'klebt'; k.t = 0; k.ladung = 0; k.schnur = Math.max(k.schnur, LUFT);
        was.push({ art: 'fang', k, i: k.bei });
        continue;
      }
      k.schnur -= dt;
      if (k.schnur <= 0) {
        s.laeuft = false; s.letzter = k.bei;
        const p = s.spieler[k.bei]; p.herzen--;
        was.push({ art: 'knall', k, i: k.bei, raus: p.herzen === 0 });
        const rest = lebende(s);
        if (rest.length === 1) { s.ende = rest[0]; was.push({ art: 'ende', i: rest[0] }); }
        return was;
      }
      const stufe = k.marken.filter((m) => 1 - k.schnur / k.ganz > m).length;
      if (stufe > k.stufe) { k.stufe = stufe; was.push({ art: 'stufe', k, i: k.bei }); }
      if (k.lage === 'klebt' && k.t >= k.kleb) {
        k.lage = 'frei'; k.t = 0;
        was.push({ art: 'frei', k, i: k.bei });
        if (k.wunsch !== null && lebt(s, k.wunsch)) { const i = k.bei; ab(s, k, k.wunsch); was.push({ art: 'wurf', k, i }); }
      } else if (k.lage === 'frei') k.ladung = Math.min(1, k.t / LADEN);
    }
    return was;
  }

  /* Der Bot sieht nur, was alle sehen: das Gesicht, nicht die Zündschnur. koennen 0 bis 1. */
  function botZug(s, k, koennen) {
    // Gute Bots laden voll auf und werfen erst beim letzten Gesicht sofort; schwache zucken zu früh oder träumen.
    const r = s.rnd, sicht = s.sorte === 'still' ? 1 : k.stufe;
    const reaktion = .2 + (1 - koennen) * .3 + r() * .2;
    if (sicht === 3) return reaktion + (r() > koennen ? r() * .7 : 0);
    const plan = LADEN * (r() < koennen ? .85 + r() * .15 : r() * .7);
    return Math.max(reaktion, plan) + (r() > koennen ? r() * .5 : 0);
  }
  function botZiel(s, i, k) {
    const wahl = lebende(s).filter((x) => x !== i);
    const gewicht = wahl.map((x) => 1 + (x === k.von ? .6 : 0) + s.spieler[x].herzen * .25 - s.kartoffeln.filter((q) => q !== k && q.bei === x).length * .4);
    let z = s.rnd() * gewicht.reduce((a, b) => a + b, 0);
    for (let n = 0; n < wahl.length; n++) if ((z -= gewicht[n]) <= 0) return wahl[n];
    return wahl[wahl.length - 1];
  }

  const E = { FLUG, HERZEN, SORTEN, neu, runde, los, werfen, pusten, schritt, lebt, lebende, botZug, botZiel };
  if (typeof module !== 'undefined') module.exports = E; else root.Regeln = E;
})(this);
