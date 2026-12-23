/* Die Bots probieren jede Möglichkeit an einer Kopie des Spielstands aus und nehmen die beste.
   Sie kennen nur, was sie wissen dürfen: fremde Deckel und fremde Karten sind in der Kopie unbekannt. */
(function (root) {
  const R = root.Regeln || require('./regeln.js');
  const { N } = R;
  // Chance, mit zwei Würfeln genau k Felder weit zu treffen (einzeln oder zusammen)
  const TREFFER = [0, 11, 12, 14, 14, 15, 17, 6, 6, 5, 3, 2, 1].map((x) => x / 36);
  const abstand = (von, nach) => R.mod(nach - von);

  function kopie(s, ich) {
    const k = JSON.parse(JSON.stringify(s));
    for (const d of k.deckel) if (d.von !== ich) d.art = '?';
    k.spieler.forEach((p, i) => { if (i !== ich) p.hand = p.hand.map(() => 'schubser'); });
    return k;
  }

  const wertPos = (pos) => (pos < 0 ? 0 : pos >= N ? 62 : 9 + pos);

  function stand(s, p) {
    const sp = s.spieler[p];
    let w = sp.hand.length * 3.5;
    for (const f of sp.fig) {
      w += wertPos(f.pos) - (f.klebt ? 5 : 0);
      if (f.pos < 0 || f.pos >= N) continue;
      const c = R.zelle(s, sp.seat, f.pos);
      let gefahr = 0;
      if (!R.sicher(s, c)) {
        s.spieler.forEach((q, k) => {
          if (k === p) return;
          for (const g of q.fig) {
            if (g.pos < 0) { if (c === R.tuer(s, q.seat)) gefahr += 0.5; continue; }
            if (g.pos >= N || g.klebt) continue;
            const d = abstand(R.zelle(s, q.seat, g.pos), c);
            if (d >= 1 && d <= 12 && g.pos + d < N) gefahr += TREFFER[d];
          }
        });
      }
      const dw = abstand(s.wirt, c);
      if (dw >= 1 && dw <= 12 && !R.istTuer(s, c)) gefahr += 0.06 * (s.spieler.length - 1) / 3;
      w -= Math.min(0.8, gefahr) * (wertPos(f.pos) - 4) * 0.8;
    }
    return w;
  }

  /** Was die Deckel, die p kennt, voraussichtlich bringen. */
  function deckelWert(s, p) {
    const wirkung = { luke: -24, knall: -24, lacke: -7, kleber: -8, freibier: 5, fund: 5 };
    let w = 0;
    for (const d of s.deckel) {
      const e = wirkung[d.art];
      if (!e) continue;
      s.spieler.forEach((q, k) => {
        for (const f of q.fig) {
          if (f.pos < 0 || f.pos >= N) continue;
          const a = abstand(R.zelle(s, q.seat, f.pos), d.feld);
          if (a < 1 || a > 12 || f.pos + a >= N) continue;
          if (k === p) w += TREFFER[a] * e * (e < 0 ? 0.3 : 1);
          else w -= TREFFER[a] * e * 0.5;
        }
      });
    }
    return w;
  }

  function wert(s, p, art) {
    if (s.sieger === p) return 1e6;
    if (s.sieger !== null) return -1e6;
    const andere = s.spieler.map((_, q) => (q === p ? -Infinity : stand(s, q))).filter((x) => x > -Infinity);
    const vorn = Math.max(...andere), summe = andere.reduce((a, b) => a + b, 0) / andere.length;
    const hass = art === 'gemein' ? [0.45, 0.45] : [0.05, 0.1];
    return stand(s, p) - vorn * hass[0] - summe * hass[1] + deckelWert(s, p) - (s.bange || 0) * 4;
  }

  const mitte = () => 0.5;

  /** Bester Rest des Zuges, wenn nur noch gewürfelte Züge kommen. */
  function restWert(s, p, art) {
    const z = s.phase === 'zug' ? R.zuege(s) : [];
    if (!z.length) return wert(s, p, art);
    let best = -Infinity;
    for (const m of z) {
      const k = JSON.parse(JSON.stringify(s));
      R.zieheFigur(k, m.d, m.i, mitte);
      best = Math.max(best, restWert(k, p, art));
    }
    return best;
  }

  /** Nächste Aktion: {tu:'wurf'} | {tu:'wirt',feld} | {tu:'zug',d,i} | {tu:'karte',h,z} | {tu:'ende'} */
  function waehle(s0, rnd = Math.random) {
    const p = s0.amZug, art = s0.spieler[p].bot || 'gemein', s = kopie(s0, p);
    const wackel = () => (art === 'lieb' ? rnd() * 9 : rnd() * 0.5);
    if (s.phase === 'wirt') {
      let best = null, bw = -Infinity;
      for (const feld of R.wirtZiele(s, R.paschWeite(s))) {
        const k = JSON.parse(JSON.stringify(s));
        R.paschWirt(k, feld, mitte);
        const w = restWert(k, p, art) + wackel();
        if (w > bw) { bw = w; best = { tu: 'wirt', feld }; }
      }
      return best;
    }
    const basis = restWert(s, p, art);
    let best = s.phase === 'wurf' ? { tu: 'wurf' } : { tu: 'ende' }, bw = -Infinity;
    if (s.phase === 'zug') {
      for (const m of R.zuege(s)) {
        const k = JSON.parse(JSON.stringify(s));
        R.zieheFigur(k, m.d, m.i, mitte);
        const w = restWert(k, p, art) + wackel();
        if (w > bw) { bw = w; best = { tu: 'zug', d: m.d, i: m.i }; }
      }
    }
    // Karten müssen sich lohnen: sie haben in der Hand einen Wert, und nur eine geht pro Zug.
    const huerde = art === 'lieb' ? 9 : 3;
    let kw = basis + huerde, karte = null;
    s.spieler[p].hand.forEach((kart, h) => {
      let ziele = R.kartenZiele(s, kart);
      if (R.KARTEN[kart].deckel && ziele.length) {
        // nur Felder, auf denen bald jemand landen kann
        const nah = ziele.filter((z) => s.spieler.some((q) => q.fig.some((f) => f.pos >= 0 && f.pos < N && abstand(R.zelle(s, q.seat, f.pos), z.feld) <= 7)));
        ziele = nah.length ? nah : ziele.slice(0, 1);
      }
      for (const z of ziele) {
        let mw = 0;
        const proben = kart === 'nochmal' ? 8 : 1;   // ein neuer Wurf ist Glückssache: Durchschnitt nehmen
        for (let q = 0; q < proben; q++) {
          const k = JSON.parse(JSON.stringify(s));
          R.spieleKarte(k, h, z, proben > 1 ? rnd : mitte);
          mw += restWert(k, p, art) / proben;
        }
        const w = mw + (art === 'lieb' ? rnd() * 4 : 0) + (s.spieler[p].hand.length >= 4 ? 2.5 : 0);
        if (w > kw) { kw = w; karte = { tu: 'karte', h, z }; }
      }
    });
    return karte || best;
  }

  root.Bot = { waehle };
  if (typeof module !== 'undefined') module.exports = root.Bot;
})(typeof window !== 'undefined' ? window : globalThis);
