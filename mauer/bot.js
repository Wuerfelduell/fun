/* Der Bot: rechnet jeden Zug durch und schaut, was er dem Nächsten übrig lässt. */
(function (root) {
  'use strict';
  const R = root.Regeln || require('./regeln.js');
  const HAND = { leicht: 2.6, mittel: 1.5, schwer: 0.8 }, LAUNE = { leicht: 3, mittel: 1, schwer: 0.2 };

  function zuege(w, palette, mitAb) {
    const r = [];
    palette.forEach((L, slot) => { for (let ab = 0; ab <= (mitAb ? L - 1 : 0); ab++) for (const [x, y] of w.plaetze(L - ab)) r.push({ slot, x, y, n: L - ab, ab }); });
    return r;
  }
  const bester = (w, palette) => zuege(w, palette, false).reduce((m, z) => Math.max(m, R.taler(w.probe(z.x, z.y, z.n))), -3);

  /** palette: sichtbare Längen. gaben(x, y, n): Wert der Zettel unter dem Stein. */
  function zug(w, palette, stufe, gaben = () => 0, plane = false, rnd = Math.random) {
    let best = null;
    for (const z of zuege(w, palette, true)) {
      z.wert = R.taler(w.probe(z.x, z.y, z.n), z.n, z.ab, plane) + gaben(z.x, z.y, z.n);
      if (stufe !== 'leicht' && !plane) {
        const n = w.st.length, neu = w.legen(z.x, z.y, z.n, 0); z.wert -= (stufe === 'schwer' ? 0.6 : 0.3) * bester(w, palette.filter((_, i) => i !== z.slot));
        neu.forEach(b => w.weg(b)); w.st.length = n;
      }
      z.wert += (rnd() - 0.5) * LAUNE[stufe]; if (!best || z.wert > best.wert) best = z;
    }
    return best;
  }
  const gauss = rnd => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
  /** Schläge, bis der Stein sitzt: [[stelle, mm] ...] */
  function schlaege(b, stufe, max, rnd = Math.random) {
    const q = { l: b.l, r: b.r }, r = [];
    while (r.length < max && Math.max(q.l, q.r) > 1.4) {
      const l = Math.max(0, q.l), m = Math.max(0, q.r), d = Math.max(l, m), s = l > m ? m / l - 1 : m > l ? 1 - l / m : 0;
      const z = [Math.max(-1, Math.min(1, s + gauss(rnd) * HAND[stufe] * 0.08)), Math.max(0.6, Math.min(10, d + gauss(rnd) * HAND[stufe] - (r.length ? 0 : 0.4)))]; R.klopf(q, z[0], z[1]); r.push(z);
    }
    return r;
  }
  root.Bot = { zug, schlaege };
  if (typeof module !== 'undefined') module.exports = root.Bot;
})(typeof window !== 'undefined' ? window : globalThis);
