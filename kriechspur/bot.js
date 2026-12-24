/* Züge der Bots. Sie sehen nur, was alle sehen: Bahn, Wetten, Quoten und ihre eigenen Dinge. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln;
  /* Wert der offenen Wetten: eigene zählen voll, fremde ein wenig dagegen */
  function wert(s, ich, c, neid) {
    let v = 0;
    for (const w of s.wetten) { const x = c[w.art][w.i] * R.gewinn(w); v += w.p === ich ? x : -neid * x; }
    return v;
  }
  function plaetze(s, d) {
    const b = s.b, l = [], art = R.DINGE[d].ziel;
    if (art === 'schnecke') b.s.forEach((_, i) => l.push({ a: 'ding', d, i }));
    else if (art === 'stups') b.s.forEach((_, i) => l.push({ a: 'ding', d, i, r: 1 }, { a: 'ding', d, i, r: -1 }));
    else for (let m = 0; m < R.BAHNEN; m++) for (let c = 1; c < R.ZIEL; c++) {
      // Nur Felder kurz vor einer Schnecke lohnen sich.
      const nah = b.s.some((x) => c > x.c && c - x.c < 4 && Math.abs(m - x.l) <= (d === 'seife' ? 0 : 1)); if (nah && (d !== 'kanne' || (c % 2 && m % 2))) l.push({ a: 'ding', d, l: m, c });
    }
    return l.filter((z) => R.erlaubt(s, z));
  }
  /* o: Zufall für den Bot, damit Tests wiederholbar bleiben */
  function zug(s, o = { z: (Math.random() * 2 ** 31) | 0 }) {
    const ich = s.dran, p = s.p[ich], b = s.b, stark = s.stark, meine = s.wetten.filter((w) => w.p === ich), vorn = Math.max(...b.s.map((x) => x.c));
    const n = [40, 70, 130][stark], neid = [0, 0.15, 0.3][stark], saat = Math.floor(R.zufall(o) * 1e9);
    const jetzt = R.chancen(b, n, saat), basis = wert(s, ich, jetzt, neid);
    let best = null, plus = -1e9;
    const nimm = (z, v) => { v += R.zufall(o) * [14, 4, 1][stark]; if (v > plus) { plus = v; best = z; } };

    // Setzen: Die Quote ist fair, der Vorteil kommt erst durchs Nachhelfen. Darum früh setzen und lieber, solange Dinge auf der Hand sind.
    const helfen = p.hand.length * (vorn < 6 ? 1 : vorn < 9 ? 0.6 : 0.2);
    for (const art of ['sieg', 'last']) b.s.forEach((_, i) => {
      const q = s.quoten[art][i]; if (!q) return;
      const passt = meine.some((w) => w.art === art && w.i === i) ? 0.5 : 1, reiz = Math.max(0, 1 - Math.abs(Math.log(q / 4)) * 0.45);
      const gegen = meine.some((w) => w.i === i && w.art !== art) ? 0.2 : 1;
      if (p.gutschein) nimm({ a: 'wette', art, i, gratis: true }, 14 + helfen * 3 * reiz * gegen);
      const letztesRennen = s.rennen === s.von, fuehrt = R.rang(s)[0].i === ich, hinten = Math.max(...s.p.map((x) => x.geld)) - p.geld;
      const gesetzt = meine.reduce((a, w) => a + (w.gratis ? 0 : w.satz), 0), deckel = (p.geld + gesetzt) * (letztesRennen && !fuehrt ? 0.75 : 0.4);
      let satz = p.geld >= 200 && stark ? 50 : 20; if (letztesRennen && hinten > 60 && stark === 2) satz = Math.max(satz, Math.round(p.geld * 0.5));
      satz = Math.min(satz, p.geld);
      if (satz > 0 && gesetzt + satz <= deckel) nimm({ a: 'wette', art, i, satz }, helfen * reiz * passt * gegen * satz * 0.09 - satz * 0.05);
    });
    // Hinlegen: ausprobieren, wie sehr es den eigenen Wetten hilft.
    if (s.wetten.length) for (const d of p.hand) for (const z of plaetze(s, d)) {
      const k = R.kopie(b); R.lege(k, z); nimm(z, wert(s, ich, R.chancen(k, n, saat), neid) - basis - (vorn < 6 ? 4 : 1));
    }
    // Rufen: vorziehen, wer der eigenen Wette nützt, und ein Ding nachziehen.
    for (const i of b.k) {
      const w = R.SCHNECKEN[b.s[i].id].wurf; let v = 0;
      if (meine.length || neid) for (const x of w) {
        const k = R.kopie(b); k.k.splice(k.k.indexOf(i), 1); const aus = R.kriech(k, i, x), m = R.letzte(k);
        const c = aus ? { sieg: k.s.map((y) => +(y.c >= R.ZIEL)), last: k.s.map((y) => +(y.c === m)) } : R.chancen(k, Math.ceil(n / w.length), saat);
        v += wert(s, ich, c, neid) / w.length;
      }
      nimm({ a: 'ruf', i }, v - (meine.length || neid ? basis : 0) + (p.hand.length < R.HAND_MAX && vorn < 9 ? 3 : 0));
    }
    return best;
  }
  if (typeof module !== 'undefined') module.exports = { zug }; else window.Bot = { zug };
})();
