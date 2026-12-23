/* Die wackelige Hand. Beim Halten wird sie erst ruhiger, dann müde. Läuft auch in Node. */
(function (wurzel) {
  'use strict';
  const RUHIG = 1.3, MUEDE = 2.7, RUTSCH = 5.6, WEITE = 27, PULS = 0.82, FLUG = 0.26;
  const ease = (v) => 1 - (1 - v) ** 2;
  /** Wie weit die Hand nach h Sekunden Halten ausschlägt, in Scheibeneinheiten. */
  const weite = (h, faktor) => WEITE * faktor * (h < RUHIG ? 1 - 0.7 * ease(h / RUHIG) : h < MUEDE ? 0.3 : 0.3 + (h - MUEDE) * 0.4);
  /** Ausschlag nach h Sekunden. f ist der Zufall dieses Wurfs, faktor kommt von Nerven und Zielwasser. */
  function wackeln(h, f, faktor) {
    const w = weite(h, faktor), u = h % PULS, k = Math.exp(-7 * u) * Math.min(1, u * 30) * 0.55, n = Math.floor(h / PULS), sp = 1 + Math.max(0, h - MUEDE) * 0.12;
    return {
      w,
      x: w * (0.68 * Math.sin(5.1 * h * sp + f) + 0.3 * Math.sin(12.3 * h * sp + f * 3) + k * Math.cos(f * 7 + n * 2.4)),
      y: w * (0.68 * Math.sin(6.3 * h * sp + f * 2) + 0.3 * Math.sin(14.1 * h * sp + f * 5) + k * Math.sin(f * 7 + n * 2.4)),
    };
  }
  const api = { RUHIG, MUEDE, RUTSCH, PULS, FLUG, WASSER: 0.3, KIND: 0.6, weite, wackeln };
  if (typeof module !== 'undefined') module.exports = api; else wurzel.Hand = api;
})(this);
