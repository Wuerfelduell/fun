/* Regeln von Querschläger, ohne Bilder und ohne Physik.
   Jeder hat eine Farbe. Erst alle eigenen Kugeln ins Loch, dann die Schwarze: gewonnen.
   Eigene versenkt: nochmal dran. Weiße im Loch oder nichts getroffen: Foul, der Nächste legt die Weiße hin, wo er will.
   Schwarze zu früh: sie kommt zurück, und eine eigene Kugel dazu. */
(function (root) {
  'use strict';
  const WEISS = -1, SCHWARZ = 8;
  /** Kugeln je Farbe bei n Spielern. */
  const KUGELN = { 1: 8, 2: 5, 3: 4, 4: 3, 5: 2, 6: 2 };

  /** Joker, je einer für einen Stoß. Zu Beginn eines Tischs hat jeder zwei, für einen Kunststoß gibt es einen dazu. */
  const JOKER = {
    bombe: { name: 'Bombe', text: 'Beim ersten Treffer fliegt alles auseinander.' },
    geist: { name: 'Geisterkugel', text: 'Die Weiße geht durch fremde Kugeln hindurch.' },
    gross: { name: 'Große Klappe', text: 'Alle Löcher sind viel größer.' },
    nochmal: { name: 'Zweiter Versuch', text: 'Du bist nach diesem Stoß auf jeden Fall nochmal dran.' },
  };
  /** War ein eigener Treffer ein Kunststoß? */
  function kunst(stoss, cur) {
    const k = stoss.kunst.filter(q => q.wer === cur);
    return k.some(q => q.kombi) ? 'Kombi!' : k.some(q => q.bande || q.vorbande) ? 'Über Bande!' : k.length > 2 ? 'Gleich drei!' : k.length > 1 ? 'Doppelt!' : null;
  }

  /** rest: noch liegende Kugeln je Farbe (wird geändert). stoss: { erste, versenkt }. */
  function werte(rest, cur, stoss, joker) {
    const s = stoss.versenkt, weiss = s.includes(WEISS), foul = weiss ? 'weiss' : stoss.erste === null ? 'luft' : null, vorher = rest[cur];
    for (const w of s) if (w >= 0 && w < rest.length) rest[w]--;
    const eigene = vorher - rest[cur], fremde = s.filter(w => w >= 0 && w < rest.length && w !== cur), out = { foul, weiss, eigene, fremde, sieg: false, nochmal: false, zurueck: [], frueh: false };
    if (s.includes(SCHWARZ)) {
      if (!foul && rest[cur] === 0) { out.sieg = true; return out; }
      out.zurueck.push(SCHWARZ); out.frueh = rest[cur] > 0;
      if (rest[cur] < KUGELN[rest.length]) { out.zurueck.push(cur); rest[cur]++; }
    }
    out.nochmal = !foul && !out.zurueck.length && (eigene > 0 || joker === 'nochmal');
    return out;
  }
  root.Regeln = { KUGELN, WEISS, SCHWARZ, JOKER, werte, kunst };
  if (typeof module !== 'undefined') module.exports = root.Regeln;
})(typeof window !== 'undefined' ? window : globalThis);
