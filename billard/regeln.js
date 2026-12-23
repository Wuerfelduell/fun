/* Regeln von Querschläger, ohne Bilder und ohne Physik.
   Jeder hat eine Farbe. Erst alle eigenen Kugeln ins Loch, dann die Schwarze: gewonnen.
   Eigene versenkt: nochmal dran. Weiße im Loch oder nichts getroffen: Foul, der Nächste legt die Weiße hin, wo er will.
   Schwarze zu früh: sie kommt zurück, und eine eigene Kugel dazu. */
(function (root) {
  'use strict';
  const WEISS = -1, SCHWARZ = 8;
  /** Kugeln je Farbe bei n Spielern. */
  const KUGELN = { 1: 8, 2: 5, 3: 4, 4: 3 };

  /** rest: noch liegende Kugeln je Farbe (wird geändert). stoss: { erste, versenkt }. */
  function werte(rest, cur, stoss) {
    const s = stoss.versenkt, weiss = s.includes(WEISS), foul = weiss ? 'weiss' : stoss.erste === null ? 'luft' : null, vorher = rest[cur];
    for (const w of s) if (w >= 0 && w < rest.length) rest[w]--;
    const eigene = vorher - rest[cur], fremde = s.filter(w => w >= 0 && w < rest.length && w !== cur), out = { foul, weiss, eigene, fremde, sieg: false, nochmal: false, zurueck: [], frueh: false };
    if (s.includes(SCHWARZ)) {
      if (!foul && rest[cur] === 0) { out.sieg = true; return out; }
      out.zurueck.push(SCHWARZ); out.frueh = rest[cur] > 0;
      if (rest[cur] < KUGELN[rest.length]) { out.zurueck.push(cur); rest[cur]++; }
    }
    out.nochmal = !foul && !out.zurueck.length && eigene > 0;
    return out;
  }
  root.Regeln = { KUGELN, WEISS, SCHWARZ, werte };
  if (typeof module !== 'undefined') module.exports = root.Regeln;
})(typeof window !== 'undefined' ? window : globalThis);
