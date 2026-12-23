/* Werkstoffkunde: Glühfarben, Anlassfarben, Stahlsorten, Härte. Reine Rechnung ohne Bild, läuft auch in Node.
   Alles, was das Spiel über Temperatur und Härte sagt, kommt von hier. Quellen stehen in README.md. */
(() => {
  const enge = (x, a, b) => Math.max(a, Math.min(b, x));
  /** Stützstellen [x, wert] linear verbinden. */
  function zwischen(l, x) {
    if (x <= l[0][0]) return l[0][1];
    for (let i = 1; i < l.length; i++) if (x <= l[i][0]) { const u = (x - l[i - 1][0]) / (l[i][0] - l[i - 1][0]), a = l[i - 1][1], b = l[i][1]; return Array.isArray(a) ? a.map((q, k) => q + (b[k] - q) * u) : a + (b - a) * u; }
    return l[l.length - 1][1];
  }
  const GLUT = [[20, [104, 112, 128]], [480, [88, 92, 108]], [580, [88, 48, 58]], [680, [128, 28, 30]], [780, [176, 32, 26]], [870, [212, 52, 28]], [970, [238, 88, 26]], [1080, [252, 138, 34]], [1180, [255, 188, 62]], [1270, [255, 226, 124]], [1330, [255, 246, 208]], [1450, [255, 255, 255]]];
  const ANLASS = [[195, [206, 212, 218]], [216, [232, 222, 160]], [232, [226, 196, 92]], [254, [184, 128, 52]], [264, [150, 84, 72]], [277, [122, 70, 140]], [293, [48, 84, 182]], [332, [112, 160, 206]], [371, [146, 152, 160]], [500, [120, 124, 134]]];
  const rgb = (q) => `rgb(${q.map(Math.round).join()})`;
  const glut = (T) => rgb(zwischen(GLUT, T)), anlass = (T) => rgb(zwischen(ANLASS, T));
  const GLUTNAME = [[480, 'grau'], [594, 'schwarzrot'], [705, 'sehr dunkelrot'], [815, 'dunkelrot'], [871, 'kirschrot'], [982, 'hellkirschrot'], [1093, 'orange'], [1259, 'gelb'], [1315, 'gelbweiß'], [9999, 'weiß']];
  const ANLASSNAME = [[205, 'blank'], [224, 'blassgelb'], [243, 'strohgelb'], [259, 'gelbbraun'], [271, 'braunrot'], [285, 'purpur'], [312, 'blau'], [350, 'hellblau'], [9999, 'grau']];
  const name = (l, T) => l.find((q) => T < q[0])[1];

  /** c: Kohlenstoff in %. schm: Schmiedebereich. haert: Härtebereich. brenn: ab hier sprüht und verbrennt er. mittel: was ihn richtig härtet. */
  const STAHL = {
    s235: { n: 'Baustahl S235', c: 0.15, schm: [850, 1250], brenn: 1390, haert: null, mittel: [], kg: 1.6 },
    c45: { n: 'C45', c: 0.45, schm: [850, 1100], brenn: 1330, haert: [820, 860], mittel: ['wasser'], kg: 2.6 },
    c60: { n: 'C60', c: 0.6, schm: [800, 1100], brenn: 1290, haert: [800, 840], mittel: ['wasser', 'oel'], kg: 3.1 },
    c75: { n: 'C75', c: 0.75, schm: [800, 1080], brenn: 1260, haert: [790, 830], mittel: ['oel'], kg: 4.2 },
    mn90: { n: '90MnCrV8', c: 0.9, schm: [850, 1050], brenn: 1220, haert: [790, 820], mittel: ['oel'], kg: 7.5 },
  };
  /** Härte in HRC nach dem Anlassen, je Kohlenstoffgehalt. Erste Zeile: nur abgeschreckt. */
  const HRC = [[0.4, [[20, 54], [216, 51], [254, 49], [293, 47], [332, 45], [371, 42], [538, 30]]], [0.5, [[20, 59], [216, 55], [254, 53], [293, 51], [343, 47], [371, 46], [538, 32]]], [0.7, [[20, 64], [216, 59], [271, 57], [293, 56], [332, 54], [371, 51], [538, 36]]], [0.95, [[20, 67], [216, 63], [254, 61], [293, 59], [332, 57], [371, 54], [538, 39]]]];
  function hrc(st, Tanlass) {
    const c = STAHL[st].c;
    if (c < 0.3) return 12;
    return zwischen(HRC.map(([k, l]) => [k, zwischen(l, Tanlass)]), c);
  }
  /** Welche Anlasstemperatur ergibt diese Härte? */
  function anlassFuer(st, h) { let T = 180; while (T < 540 && hrc(st, T) > h) T += 1; return T; }
  /** Härte nach dem Abschrecken von T in ein Mittel. */
  function abgeschreckt(st, T, mittel) {
    const S = STAHL[st];
    if (!S.haert) return 12;
    const voll = hrc(st, 20), u = enge((T - (S.haert[0] - 55)) / 45, 0, 1);
    return 18 + (voll - 18) * u * (mittel === 'oel' && !S.mittel.includes('oel') ? 0.55 : 1);
  }
  /** Wie weich ist das Eisen? 1 bei 1100 °C, kalt 0. */
  const weich = (T) => Math.exp((T - 1100) / 260) * enge((T - 560) / 160, 0, 1);

  const Stahl = { STAHL, enge, zwischen, glut, anlass, glutname: (T) => name(GLUTNAME, T), anlassname: (T) => name(ANLASSNAME, T), hrc, anlassFuer, abgeschreckt, weich, CURIE: 769, GLUTNAME, ANLASSNAME };
  if (typeof module !== 'undefined') module.exports = Stahl; else window.Stahl = Stahl;
})();
