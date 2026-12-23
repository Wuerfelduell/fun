/* Der Gegner. Er sieht nur, was ein Mensch auch sähe: eigene Hand, gespielte Karten, gezeigte Karten.
   Den Rest würfelt er viele Male aus, spielt jeden Zug darin durch und nimmt den besten.
   Sobald Farbzwang gilt, rechnet er jede ausgewürfelte Verteilung bis zum letzten Stich genau aus. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln;
  const { farbe, rang, wert } = R;

  /** Eine Verteilung, wie sie aus Sicht von p sein könnte. */
  function auswuerfeln(s, p, rnd) {
    const g = 1 - p, w = R.kopie(s);
    const weg = new Set([...s.hand[p], ...s.gespielt, ...s.bekannt[g]]);
    const auf = s.talon.length ? s.talon[s.talon.length - 1] : -1;
    weg.add(auf);
    const rest = [];
    for (let c = 0; c < 20; c++) if (!weg.has(c)) rest.push(c);
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const hand = s.bekannt[g].slice(), talon = [];
    for (const c of rest) (hand.length < s.hand[g].length && !s.nicht[g].includes(c) ? hand : talon).push(c);
    if (auf >= 0) talon.push(auf);
    w.hand[g] = hand;
    w.talon = talon;
    return w;
  }

  /** Exakte Lösung bei Farbzwang, Wert in Punkten aus Sicht von Spieler 0. */
  function loesen(s, a = -3, b = 3) {
    if (s.ende) return s.ende.sieger === 0 ? s.ende.punkte : -s.ende.punkte;
    const p = s.dran, max = p === 0;
    if (!s.tisch.length && s.stiche[p] && R.summe(s, p) >= 66) return max ? R.lohn(s, p) : -R.lohn(s, p);
    let best = max ? -4 : 4;
    const zuege = R.spielbar(s).sort((x, y) => wert(y) - wert(x));
    const ps = s.tisch.length ? [] : R.paare(s);
    for (const c of zuege) {
      const n = R.kopie(s);
      let v = null;
      if (ps.includes(farbe(c)) && (rang(c) === 1 || rang(c) === 2)) {
        R.tun(n, { t: 'ansage', f: farbe(c) });
        if (R.summe(n, p) >= 66) v = max ? R.lohn(n, p) : -R.lohn(n, p);
      }
      if (v === null) {
        R.tun(n, { t: 'karte', c });
        if (n.tisch.length === 2) R.einziehen(n);
        v = loesen(n, a, b);
      }
      if (max) { if (v > best) best = v; if (v > a) a = v; } else { if (v < best) best = v; if (v < b) b = v; }
      if (a >= b) break;
    }
    return best;
  }

  /** Einfache Faustregeln, auch für das schnelle Durchspielen. */
  function faustregel(s) {
    const p = s.dran, h = R.spielbar(s);
    if (R.darfMelden(s) && R.summe(s, p) >= 66) return { t: 'genug' };
    if (R.darfTauschen(s)) return { t: 'tausch' };
    const ps = R.paare(s);
    if (ps.length) return { t: 'ansage', f: ps.includes(s.atout) ? s.atout : ps[0] };
    const preis = (c) => {
      let k = wert(c) + (farbe(c) === s.atout ? 7 : 0);
      if (rang(c) === 1 || rang(c) === 2) { const q = farbe(c) * 5 + 3 - rang(c); if (!s.gespielt.includes(q)) k += 3; }
      return k;
    };
    const billig = (l) => l.reduce((x, y) => (preis(y) < preis(x) ? y : x));
    if (!s.tisch.length) return { t: 'karte', c: billig(h) };
    const a = s.tisch[0].c, st = h.filter((c) => R.sticht(s, a, c));
    const fertig = st.find((c) => R.summe({ ...s, stiche: [1, 1] }, p) + wert(a) + wert(c) >= 66);
    if (fertig !== undefined) return { t: 'karte', c: fertig };
    const farbig = st.filter((c) => farbe(c) !== s.atout);
    if (farbig.length) return { t: 'karte', c: farbig.reduce((x, y) => (wert(y) > wert(x) ? y : x)) };
    if (st.length && wert(a) >= 10) return { t: 'karte', c: billig(st) };
    const klein = billig(h);
    if (st.length && wert(klein) >= 10) return { t: 'karte', c: billig(st) };
    return { t: 'karte', c: klein };
  }

  function durchspielen(s) {
    while (!s.ende) {
      if (s.tisch.length === 2) { R.einziehen(s); continue; }
      if (R.zwang(s)) return loesen(s);
      R.tun(s, faustregel(s));
    }
    return s.ende.sieger === 0 ? s.ende.punkte : -s.ende.punkte;
  }

  function kandidaten(s) {
    const ps = R.paare(s), l = [];
    for (const c of R.spielbar(s)) {
      const paar = ps.includes(farbe(c)) && (rang(c) === 1 || rang(c) === 2);
      l.push(paar ? { t: 'ansage', f: farbe(c), c } : { t: 'karte', c });
    }
    if (R.darfZudrehen(s)) l.push({ t: 'zu' });
    return l;
  }

  const STUFEN = {
    leicht: { fehler: 0.3 },
    wild: { welten: 3, mut: -0.6 },    // dreht zu, sobald es halbwegs geht
    mittel: { welten: 4, mut: 0.7 },
    fest: { welten: 9, mut: 0.4 },
    brav: { welten: 16, mut: 99 },     // dreht niemals zu
    streng: { welten: 40, mut: 0.3 },
    schwer: { welten: 90, mut: 0.2 },
  };

  /** Überlegt in kleinen Schritten: jeder Aufruf von schritt() eine Verteilung, fertig() liefert den Zug. */
  function denker(s, stufe, rest = [7, 7], rnd = Math.random) {
    const st = STUFEN[stufe], p = s.dran, vz = p === 0 ? 1 : -1;
    const sofort = (z) => ({ fertig: true, schritt() {}, zug: () => z });
    if (R.darfMelden(s) && R.summe(s, p) >= 66) return sofort({ t: 'genug' });
    if (R.darfTauschen(s)) return sofort({ t: 'tausch' });
    if (!st.welten) {
      if (s.angesagt === null && rnd() < st.fehler) {
        const h = R.spielbar(s);
        return sofort({ t: 'karte', c: h[Math.floor(rnd() * h.length)] });
      }
      return sofort(faustregel(s));
    }
    const k = kandidaten(s), sum = k.map(() => 0), gut = k.map(() => 0);
    let wahl = 0;
    if (k.length === 1) return sofort(k[0]);
    let n = 0;
    return {
      get fertig() { return n >= st.welten; },
      schritt() {
        const w = auswuerfeln(s, p, rnd);
        k.forEach((z, i) => {
          const x = R.kopie(w);
          R.tun(x, z);
          if (z.t === 'ansage') { if (R.darfMelden(x) && R.summe(x, p) >= 66) R.tun(x, { t: 'genug' }); else R.tun(x, { t: 'karte', c: z.c }); }
          const v = vz * durchspielen(x);
          if (v > 0) gut[i]++;
          // mehr Punkte, als zum Bummerl fehlen, bringen nichts
          sum[i] += v > 0 ? Math.min(v, rest[p]) : -Math.min(-v, rest[1 - p]);
        });
        n++;
      },
      /** Anteil der gewonnenen Verteilungen beim zuletzt gewählten Zug. */
      chance: () => gut[wahl] / n,
      zug() {
        let b = -1, bv = -1e9;
        k.forEach((z, i) => {
          const v = sum[i] / n - (z.t === 'zu' ? st.mut : 0) - (z.c !== undefined ? wert(z.c) * 0.004 : 0);
          if (v > bv) { bv = v; b = i; }
        });
        wahl = b;
        return k[b];
      },
    };
  }

  function sofortZug(s, stufe, rest, rnd) {
    const d = denker(s, stufe, rest, rnd);
    while (!d.fertig) d.schritt();
    return d.zug();
  }

  const B = { denker, zug: sofortZug, loesen, auswuerfeln, faustregel, STUFEN };
  if (typeof module !== 'undefined') module.exports = B; else window.Bot = B;
})();
