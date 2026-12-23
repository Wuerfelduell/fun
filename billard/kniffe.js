/* Zwölf Kniffe für allein: alle Roten mit einem einzigen Stoß versenken, Weiße und Blaue bleiben draußen. Ungefähr nach Schwierigkeit.
   loesung: Winkel, Kraft, Seite, Hoch wie in Welt.spiele(). test/regeln.js prüft, dass jede Lösung geht, auch leicht daneben gezielt.
   Wer Physik oder Tische ändert, muss die Lagen neu prüfen. */
(function (root) {
  'use strict';
  root.KNIFFE = [
    { tisch: 'stamm', weiss: [277, 410], rot: [[298, 310]], blau: [[288, 336], [289, 370], [219, 464], [71, 183]], loesung: [3.351, 0.85, 0, -0.8] },
    { tisch: 'tuer', weiss: [254, 446], rot: [[268, 345]], blau: [[204, 548], [315, 377], [140, 387], [153, 271]], loesung: [4.691, 0.4, 0, 0.8] },
    { tisch: 'sushi', weiss: [139, 469], rot: [[86, 504], [125, 450]], blau: [[278, 191], [252, 81], [192, 352], [208, 378]], loesung: [3.51, 0.85, 0, 0] },
    { tisch: 'wurm', weiss: [215, 380], rot: [[67, 519]], blau: [[133, 66], [90, 72]], loesung: [2.409, 0.4, 0, 0] },
    { tisch: 'teller', weiss: [110, 482], rot: [[59, 382]], blau: [[70, 422], [152, 523], [78, 59], [55, 100]], loesung: [3.979, 0.6, 0.8, 0] },
    { tisch: 'flipper', weiss: [269, 471], rot: [[300, 552], [245, 485]], blau: [[48, 188], [261, 52], [211, 349], [212, 548]], loesung: [2.233, 0.85, 0.8, 0] },
    { tisch: 'eis', weiss: [78, 411], rot: [[70, 378], [229, 330]], blau: [[198, 311], [75, 531], [266, 139], [176, 312]], loesung: [4.664, 0.6, 0, 0] },
    { tisch: 'sanduhr', weiss: [200, 439], rot: [[113, 268]], blau: [[158, 369], [132, 293], [230, 254], [147, 343]], loesung: [4.252, 0.85, 0.8, 0] },
    { tisch: 'ring', weiss: [92, 381], rot: [[320, 530]], blau: [[236, 483], [52, 77], [293, 508], [98, 494]], loesung: [0.356, 0.6, 0.8, 0] },
    { tisch: 'wander', weiss: [295, 528], rot: [[278, 540]], blau: [[202, 443], [95, 418], [192, 422]], loesung: [0.188, 0.6, 0, -0.8] },
    { tisch: 'glas', weiss: [85, 424], rot: [[157, 362], [84, 380]], blau: [[148, 308], [105, 542], [125, 313], [155, 276]], loesung: [5.043, 0.6, 0, 0] },
    { tisch: 'stamm', weiss: [109, 442], rot: [[44, 360]], blau: [[144, 314], [217, 289], [71, 406], [94, 413]], loesung: [3.393, 0.85, 0.8, 0] },
  ];
  /** Welt für einen Kniff: Weiße, dann Rot (0), dann Blau (1). */
  root.kniffWelt = function (k, K, def) {
    const w = new K.Welt(def); w.lege(K.WEISS, ...k.weiss); k.rot.forEach(p => w.lege(0, ...p)); k.blau.forEach(p => w.lege(1, ...p)); return w;
  };
  root.kniffGeschafft = (k, stoss) => !stoss.versenkt.includes(-1) && !stoss.versenkt.includes(1) && stoss.versenkt.filter(f => f === 0).length === k.rot.length;
  if (typeof module !== 'undefined') module.exports = { KNIFFE: root.KNIFFE, kniffWelt: root.kniffWelt, kniffGeschafft: root.kniffGeschafft };
})(typeof window !== 'undefined' ? window : globalThis);
