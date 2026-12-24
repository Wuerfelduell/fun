/* Notdienst: allein oder alle gemeinsam an einem Schlüssel. Neue Aufträge nur hinten anhängen, die Sterne hängen an der Nummer. */
(() => {
  /* Kunde, Kerben, Hinweise, Hörrohr, Kaffee, Lötzinn */
  const ROH = [
    ['tropf', 4, 2, 1, 0, 0], ['hund', 5, 2, 1, 0, 0], ['santa', 5, 3, 0, 1, 0], ['ritter', 4, 2, 1, 0, 1],
    ['miezner', 5, 2, 1, 0, 0], ['pirat', 5, 3, 1, 1, 0], ['yeti', 5, 2, 1, 0, 0], ['graf', 5, 3, 1, 0, 0],
    ['paul', 5, 3, 1, 0, 0], ['hulda', 6, 3, 1, 1, 0], ['hund', 7, 2, 0, 1, 0], ['ritter', 5, 3, 1, 0, 1],
    ['tropf', 6, 1, 2, 0, 0], ['yeti', 6, 3, 1, 0, 0], ['miezner', 6, 3, 1, 1, 0], ['santa', 7, 4, 1, 0, 0],
    ['paul', 6, 4, 1, 0, 1], ['graf', 6, 3, 1, 1, 0], ['pirat', 7, 3, 1, 0, 0], ['hund', 7, 0, 2, 0, 0],
    ['ritter', 6, 3, 1, 1, 1], ['yeti', 7, 3, 2, 0, 0], ['paul', 7, 4, 1, 1, 0], ['hulda', 7, 4, 0, 0, 0],
  ];
  /* [Versuche, übrige Versuche für den dritten Stern], ausgerechnet mit test/auftraege.js */
  const ZIELE = [[11,6],[11,5],[11,5],[10,5],[12,5],[10,5],[12,5],[12,5],[13,5],[12,5],[12,3],[9,3],[16,5],[12,4],[11,4],[13,4],[13,4],[13,5],[14,4],[16,5],[11,4],[14,5],[15,6],[13,4]];
  const mach = ([kunde, n, hinweise, hoer, kaffee, zinn], z) => ({ kunde, n, hinweise, hoer, kaffee, zinn, versuche: z[0], ziel: z[1] });
  const LISTE = ROH.map((r, i) => mach(r, ZIELE[i] || [99, 1]));
  /* Jeden Tag einer, für alle derselbe */
  const heute = (tag = new Date()) => { const nr = tag.getFullYear() * 372 + tag.getMonth() * 31 + tag.getDate(); return { nr, auftrag: LISTE[8 + ((nr * 7) % 16)], saat: (nr * 7919) | 0 }; };
  const A = { LISTE, ROH, heute };
  if (typeof module !== 'undefined') module.exports = A; else window.Auftraege = A;
})();
