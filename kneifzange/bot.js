/* Bots: spielen jede Möglichkeit viele Male im Kopf durch. Sie wissen nur, was alle sehen. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln;
  const PROBEN = (typeof process !== 'undefined' && Number(process.env.PROBEN)) || 90;

  function kopie(s) { return { ...s, players: s.players.map((p) => ({ ...p })), kabel: s.kabel.map((k) => ({ ...k })), wetten: s.wetten.map((w) => ({ ...w })) }; }
  /** Eine Welt, die zu allem Bekannten passt: die unbekannten Kabel werden neu verteilt. */
  function welt(s) {
    const w = kopie(s);
    for (let f = 0; f < 3; f++) {
      const l = R.lage(s, f), n = l.von + Math.floor(Math.random() * (l.bis - l.von + 1));
      R.misch(w.kabel.filter((k) => k.f === f && !k.ab && !k.mark)).forEach((k, i) => { k.scharf = i < n; });
    }
    return w;
  }
  /** Je Farbe ein unbekanntes Kabel, dazu ein sicher harmloses, falls eins bekannt ist. */
  function auswahl(s) {
    const l = [];
    for (let f = 0; f < 3; f++) {
      const frei = s.kabel.map((_, i) => i).filter((i) => s.kabel[i].f === f && !s.kabel[i].ab);
      const gut = frei.find((i) => s.kabel[i].mark && !s.kabel[i].scharf), blind = R.misch(frei.filter((i) => !s.kabel[i].mark))[0];
      if (gut !== undefined) l.push(gut); else if (blind !== undefined) l.push(blind);
    }
    return l.length ? l : s.kabel.map((_, i) => i).filter((i) => !s.kabel[i].ab).slice(0, 1);
  }
  /** Schnelle Faustregel für das Weiterspielen im Kopf. */
  function faust(s) {
    const p = s.players[s.amZug], topf = s.topf / R.dabei(s).length;
    let best = -1, wert = -1;
    for (const i of auswahl(s)) { const w = (1 - R.gefahr(s, i).p) * (p.beute + topf + R.wert(s, s.kabel[i].f)); if (w > wert) { wert = w; best = i; } }
    if (R.darf.kneifen(s) && p.beute + (0.5 - Math.random()) * 4 >= wert) R.kneifen(s); else R.schneiden(s, best);
  }
  function nutzen(s, i) {
    const da = s.players, ich = da[i].geld, rest = da.reduce((n, p, k) => (k === i ? n : n + p.geld), 0) / (da.length - 1);
    return ich - 0.5 * rest;
  }
  function probe(s, tu) {
    const i = s.amZug; let sum = 0;
    for (let n = 0; n < PROBEN; n++) {
      const w = welt(s); tu(w);
      while (w.phase === 'zug') faust(w);
      sum += nutzen(w, i);
    }
    return sum / PROBEN;
  }
  /** Der nächste Zug: { tu: 'schneiden' | 'kneifen' | 'spicken' | 'schubsen' | 'doppelt', i } */
  function zug(s) {
    const p = s.players[s.amZug], l = [], letzte = s.nr === s.bomben.length - 1;
    // Nerven: Angsthasen rechnen das Kneifen schöner, Zocker das Weitermachen.
    const mut = (p.nerv - 0.5) * (2 + 0.3 * p.beute) * s.mal;
    for (const i of auswahl(s)) l.push({ tu: 'schneiden', i, w: probe(s, (w) => R.schneiden(w, i)) + mut });
    if (R.darf.kneifen(s)) l.push({ tu: 'kneifen', w: probe(s, (w) => R.kneifen(w)) });
    if (R.darf.schubsen(s)) l.push({ tu: 'schubsen', w: probe(s, (w) => R.schubsen(w)) - (letzte ? 0 : 3) });
    if (R.darf.doppelt(s)) {
      const c = l.filter((o) => o.tu === 'schneiden').reduce((a, b) => (b.w > a.w ? b : a)).i;
      l.push({ tu: 'doppelt', w: probe(s, (w) => { R.doppelt(w); R.schneiden(w, c); }) + mut - (letzte ? 0 : 4) });
    }
    if (R.darf.spicken(s)) {
      const c = auswahl(s).filter((i) => !s.kabel[i].mark).sort((a, b) => s.kabel[b].f - s.kabel[a].f)[0];
      if (c !== undefined) l.push({ tu: 'spicken', i: c, w: probe(s, (w) => { R.spicken(w, c); faust(w); }) - (letzte ? 0 : 3) });
    }
    for (const o of l) o.w += (Math.random() - 0.5) * 1.5 * s.mal;
    return l.reduce((a, b) => (b.w > a.w ? b : a));
  }
  /** Wer holt den Topf? Tippt, was im Kopf am häufigsten herauskommt. */
  function wette(s) {
    const n = {};
    for (let i = 0; i < 50; i++) { const w = welt(s); w.wetten = []; while (w.phase === 'zug') faust(w); for (const k of w.ausgang.wer.length ? w.ausgang.wer : [-1]) n[k] = (n[k] || 0) + 1 + Math.random() * 0.3; }
    return Number(Object.keys(n).reduce((a, b) => (n[b] > n[a] ? b : a)));
  }
  const art = (p) => (p.nerv < 0.33 ? 'Angsthase' : p.nerv > 0.67 ? 'Zocker' : 'Rechner');
  const B = { zug, wette, art };
  if (typeof module !== 'undefined') module.exports = B; else window.Bot = B;
})();
