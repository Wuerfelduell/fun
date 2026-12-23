/* Kipp-Vier, die Regeln. Reine Logik ohne Bild, läuft im Browser und in Node.
   Das Brett ist immer so gespeichert, wie man es sieht: Zeile 0 oben, die Schwerkraft zeigt nach unten.
   Gekippt wird, indem die Felder umgerechnet werden und danach alles fällt. */
(() => {
  const KIPPER = 3, SEITE = [0, 0, 7, 8, 9, 9, 9], NAGEL = 9, JOKER = 8;
  /** Dieser Wert kommt zu einem Stein dazu, wenn er klebt. Ein klebender Stein rutscht nie und hält andere auf. */
  const KLEBT = 16, SORTE = 15;
  /** Extras: jeder hat jedes einmal je Partie. Als Zug heißen sie 'B3' (Bombe in Spalte 3) und 'K3' (Klebestein). */
  const EXTRAS = ['B', 'K'];
  /** Alle so viele Runden fällt ein Joker, der für jeden zählt. Je mehr Leute sich gegenseitig blocken, desto öfter. */
  const JOKERTAKT = [0, 0, 4, 2, 1, 3 / 5, 2 / 6];

  /** Bretter: Felder mit Nägeln, je Seitenlänge. Sie müssen beim Drehen gleich bleiben. */
  const BRETTER = {
    glatt: () => [],
    nagel: (n) => (n % 2 ? [[n >> 1, n >> 1]] : [[n / 2 - 1, n / 2 - 1], [n / 2 - 1, n / 2], [n / 2, n / 2 - 1], [n / 2, n / 2]]),
    vier: (n) => [[2, 2], [2, n - 3], [n - 3, 2], [n - 3, n - 3]],
    windrad: (n) => [[1, 2], [2, n - 2], [n - 2, n - 3], [n - 3, 1]],
  };

  /** zufall liefert Werte von 0 bis 1 und bestimmt, wo der nächste Joker fällt. */
  function neu({ plaetze, ziel = 3, brett = 'glatt', beginnt = 0, takt = JOKERTAKT[plaetze], extras = false }, zufall = Math.random) {
    const n = SEITE[plaetze], feld = new Uint8Array(n * n);
    for (const [z, s] of BRETTER[brett](n)) feld[z * n + s] = NAGEL;
    const s = { n, plaetze, ziel, takt, feld, dran: beginnt, punkte: Array(plaetze).fill(0), kipper: Array(plaetze).fill(KIPPER), extras: Array.from({ length: plaetze }, () => (extras ? EXTRAS.slice() : [])), sieger: null };
    jokerAnsagen(s, zufall);
    return s;
  }
  /** jokerIn: Züge, bis er fällt. jokerSpalte: wo er fällt, -1 heißt unbekannt. Die Spalte steht vorher fest, damit man planen kann. */
  function jokerAnsagen(s, zufall) {
    s.jokerIn = Math.round(s.takt * s.plaetze); s.jokerSpalte = zufall && s.takt ? Math.floor(zufall() * s.n) : -1;
  }
  const kopie = (s) => ({ ...s, feld: s.feld.slice(), punkte: s.punkte.slice(), kipper: s.kipper.slice(), extras: s.extras.map((e) => e.slice()) });

  const frei = (s, spalte) => s.feld[spalte] === 0;
  const hatSteine = (s) => s.feld.some((v) => v && v !== NAGEL);
  /** Zeile, in der ein Stein in dieser Spalte liegen bliebe, oder -1. */
  function landung(s, spalte) {
    let z = -1;
    while (z + 1 < s.n && s.feld[(z + 1) * s.n + spalte] === 0) z++;
    return z;
  }
  /** Alle erlaubten Züge: Spaltennummern, dazu 'L' und 'R' fürs Kippen, mit extras auch 'B…' und 'K…'. */
  function zuege(s, extras) {
    const l = [];
    for (let i = 0; i < s.n; i++) if (frei(s, i)) l.push(i);
    if (s.kipper[s.dran] && hatSteine(s)) l.push('L', 'R');
    if (extras) for (const e of s.extras[s.dran]) for (let i = 0; i < s.n; i++) if (frei(s, i)) l.push(e + i);
    return l;
  }

  /** Lässt den angesagten Joker fallen. Ist seine Spalte voll, nimmt er die nächste freie daneben. */
  function jokerRein(s) {
    for (let d = 0; d < s.n; d++) for (const spalte of [s.jokerSpalte + d, s.jokerSpalte - d]) {
      if (spalte < 0 || spalte >= s.n || !frei(s, spalte)) continue;
      const zeile = landung(s, spalte); s.feld[zeile * s.n + spalte] = JOKER;
      return { art: 'joker', spalte, zeile };
    }
    return null;
  }

  /** Lässt alles fallen. Gibt die Wege als [von, nach] zurück. */
  function fallen(s) {
    const { n, feld } = s, wege = [];
    for (let x = 0; x < n; x++) {
      let boden = n - 1;
      for (let z = n - 1; z >= 0; z--) {
        const v = feld[z * n + x];
        if (v === NAGEL || v & KLEBT) boden = z - 1;
        else if (v) {
          if (boden !== z) { feld[boden * n + x] = v; feld[z * n + x] = 0; wege.push([z * n + x, boden * n + x]); }
          boden--;
        }
      }
    }
    return wege;
  }
  /** Feld nach dem Kippen: 'L' senkt die linke Seite, 'R' die rechte. */
  const gedreht = (n, i, wohin) => { const z = Math.floor(i / n), x = i % n; return wohin === 'L' ? (n - 1 - x) * n + z : x * n + n - 1 - z; };
  function drehen(s, wohin) {
    const alt = s.feld; s.feld = new Uint8Array(alt.length);
    for (let i = 0; i < alt.length; i++) if (alt[i]) s.feld[gedreht(s.n, i, wohin)] = alt[i];
  }

  const RICHTUNG = [[0, 1], [1, 0], [1, 1], [1, -1]];
  /** Alle Reihen ab vier Steinen einer Farbe, Joker zählen mit. Jede bringt einen Punkt, auch wenn sie länger ist. */
  function reihen(s) {
    const { n, feld } = s, gefunden = [];
    for (const [dz, dx] of RICHTUNG) for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) {
      const start = feld[z * n + x] & SORTE;
      if (!start || start === NAGEL || (z + 3 * dz >= n) || x + 3 * dx >= n || x + 3 * dx < 0) continue;
      const vz = z - dz, vx = x - dx, davor = vz >= 0 && vx >= 0 && vx < n ? feld[vz * n + vx] & SORTE : 0;
      if (davor === JOKER || davor === start) continue;
      for (let v = start === JOKER ? 1 : start; v <= (start === JOKER ? s.plaetze : start); v++) {
        if (davor === v) continue;
        const r = []; let eigene = 0;
        for (let a = z, b = x; a < n && b >= 0 && b < n; a += dz, b += dx) {
          const w = feld[a * n + b] & SORTE;
          if (w === v) eigene++; else if (w !== JOKER) break;
          r.push(a * n + b);
        }
        if (r.length >= 4 && eigene) gefunden.push({ wer: v - 1, felder: r });
      }
    }
    return gefunden;
  }
  /** Schnelle Vorprüfung nach einem Einwurf: Liegt dieser Stein in einer Reihe ab vier? */
  function trifft(s, z, x) {
    const { n, feld } = s, v = feld[z * n + x] & SORTE;
    for (const [dz, dx] of RICHTUNG) {
      let k = 1;
      for (const r of [1, -1]) for (let a = z + r * dz, b = x + r * dx; a >= 0 && a < n && b >= 0 && b < n; a += r * dz, b += r * dx) { const w = feld[a * n + b] & SORTE; if (w !== v && w !== JOKER) break; k++; }
      if (k >= 4) return true;
    }
    return false;
  }

  /** Führt einen Zug aus. Gibt die Schritte fürs Bild zurück:
      {art:'einwurf', wer, spalte, zeile, klebt} {art:'bombe', wer, spalte, zeile, weg} {art:'kippen', wohin} {art:'fallen', wege}
      {art:'vierer', reihen, kette} {art:'joker', spalte, zeile} {art:'auskippen'}
      Ohne zufall (so rechnet der Bot voraus) ist nur der schon angesagte Joker bekannt. */
  function zug(s, z, zufall) {
    const schritte = [], wer = s.dran; let kette = 0;
    const auswerten = () => {
      for (let r; (r = reihen(s)).length;) {
        for (const { wer: w, felder } of r) { s.punkte[w]++; for (const i of felder) s.feld[i] = 0; }
        if (!s.solo) for (let i = 0; i < s.plaetze; i++) s.kipper[i] = Math.min(KIPPER, s.kipper[i] + 1);
        schritte.push({ art: 'vierer', reihen: r, kette: ++kette, punkte: s.punkte.slice(), kipper: s.kipper.slice() }, { art: 'fallen', wege: fallen(s) });
      }
    };
    if (z === 'L' || z === 'R') {
      s.kipper[wer]--; drehen(s, z);
      schritte.push({ art: 'kippen', wohin: z }, { art: 'fallen', wege: fallen(s) });
      auswerten();
    } else {
      const extra = typeof z === 'string' ? z[0] : '', spalte = extra ? +z.slice(1) : z, zeile = landung(s, spalte);
      if (extra) s.extras[wer] = s.extras[wer].filter((e) => e !== extra);
      if (extra === 'B') { // Die Bombe räumt alles rundherum weg, nur Nägel halten stand.
        const weg = [];
        for (let a = Math.max(0, zeile - 1); a <= Math.min(s.n - 1, zeile + 1); a++) for (let b = Math.max(0, spalte - 1); b <= Math.min(s.n - 1, spalte + 1); b++) { const i = a * s.n + b; if (s.feld[i] && s.feld[i] !== NAGEL) { weg.push(i); s.feld[i] = 0; } }
        schritte.push({ art: 'bombe', wer, spalte, zeile, weg }, { art: 'fallen', wege: fallen(s) });
        auswerten();
      } else {
        s.feld[zeile * s.n + spalte] = wer + 1 + (extra ? KLEBT : 0);
        schritte.push({ art: 'einwurf', wer, spalte, zeile, klebt: extra === 'K' });
        if (trifft(s, zeile, spalte)) auswerten();
      }
    }
    if (s.solo) { if (s.punkte[0] >= s.ziel) s.sieger = 0; return schritte; } // Rätsel: niemand sonst ist dran
    const fertig = () => {
      const best = Math.max(...s.punkte);
      if (best < s.ziel) return false;
      // Gleichstand: wer gezogen hat, gewinnt, sonst der Nächste in der Reihe.
      for (let k = 0; k < s.plaetze && s.sieger === null; k++) { const i = (wer + k) % s.plaetze; if (s.punkte[i] === best) s.sieger = i; }
      return true;
    };
    if (fertig()) return schritte;
    if (s.jokerSpalte >= 0 && --s.jokerIn <= 0) {
      const j = jokerRein(s);
      jokerAnsagen(s, zufall);
      if (j) { schritte.push(j); auswerten(); if (fertig()) return schritte; }
    }
    s.dran = (wer + 1) % s.plaetze;
    if (!zuege(s).length) {
      for (let i = 0; i < s.feld.length; i++) if (s.feld[i] !== NAGEL) s.feld[i] = 0;
      s.kipper.fill(KIPPER);
      schritte.push({ art: 'auskippen' });
    }
    return schritte;
  }

  const R = { KIPPER, NAGEL, JOKER, KLEBT, SORTE, BRETTER, neu, kopie, frei, landung, zuege, zug, reihen, gedreht };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
