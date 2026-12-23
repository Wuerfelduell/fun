/* Zweierschnapsen, reine Regeln ohne Bild. Der Zustand ist schlichtes JSON.
   Karte = Farbe * 5 + Rang, Rang 0 Unter/Bube, 1 Ober/Dame, 2 König, 3 Zehner, 4 Ass. */
(() => {
  const WERT = [2, 3, 4, 10, 11];
  const farbe = (c) => Math.floor(c / 5);
  const rang = (c) => c % 5;
  const wert = (c) => WERT[c % 5];

  function mischen(rnd = Math.random) {
    const d = [...Array(20).keys()];
    for (let i = 19; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  }

  function geben(geber, rnd) {
    const d = mischen(rnd);
    const vor = 1 - geber;
    const hand = [[], []];
    hand[vor] = d.slice(0, 5);
    hand[geber] = d.slice(5, 10);
    const talon = d.slice(10); // vorne wird abgehoben, ganz hinten liegt die offene Atoutkarte
    return {
      geber, hand, talon, atout: farbe(talon[9]),
      zu: null,            // nach dem Zudrehen: { wer, augen, stiche } mit dem Stand des Gegners
      dran: vor, tisch: [],
      stiche: [0, 0], augen: [0, 0], ansagen: [0, 0],
      angesagt: null,      // Farbe, aus der jetzt König oder Ober ausgespielt werden muss
      gespielt: [],
      bekannt: [[], []],   // Karten auf der Hand, die der Gegner gesehen hat
      nicht: [[], []],     // Karten, die jemand nach Farbzwang sicher nicht hat
      ende: null,          // { sieger, punkte, grund }
    };
  }

  const kopie = (s) => ({
    ...s,
    hand: [s.hand[0].slice(), s.hand[1].slice()],
    talon: s.talon.slice(), tisch: s.tisch.slice(),
    stiche: s.stiche.slice(), augen: s.augen.slice(), ansagen: s.ansagen.slice(),
    gespielt: s.gespielt.slice(),
    bekannt: [s.bekannt[0].slice(), s.bekannt[1].slice()],
    nicht: [s.nicht[0].slice(), s.nicht[1].slice()],
  });

  /** Ansagen zählen erst mit dem ersten eigenen Stich. */
  const summe = (s, p) => (s.stiche[p] ? s.augen[p] + s.ansagen[p] : 0);
  const zwang = (s) => !!s.zu || s.talon.length === 0;
  const offen = (s) => !s.zu && s.talon.length >= 2;
  const sticht = (s, a, b) => (farbe(a) === farbe(b) ? rang(b) > rang(a) : farbe(b) === s.atout);

  function spielbar(s) {
    const h = s.hand[s.dran];
    if (!s.tisch.length) {
      return s.angesagt === null ? h.slice() : h.filter((c) => farbe(c) === s.angesagt && (rang(c) === 1 || rang(c) === 2));
    }
    if (!zwang(s)) return h.slice();
    const a = s.tisch[0].c;
    const gleich = h.filter((c) => farbe(c) === farbe(a));
    if (gleich.length) {
      const hoch = gleich.filter((c) => rang(c) > rang(a));
      return hoch.length ? hoch : gleich;
    }
    const tr = h.filter((c) => farbe(c) === s.atout);
    return tr.length ? tr : h.slice();
  }

  const amZug = (s) => !s.ende && !s.tisch.length && s.angesagt === null;
  const darfTauschen = (s) => amZug(s) && offen(s) && s.hand[s.dran].includes(s.atout * 5);
  const darfZudrehen = (s) => amZug(s) && offen(s);
  const paare = (s) => (amZug(s) ? [0, 1, 2, 3].filter((f) => s.hand[s.dran].includes(f * 5 + 1) && s.hand[s.dran].includes(f * 5 + 2)) : []);
  /** Ausmelden: nach einem gewonnenen Stich oder gleich nach einer Ansage. */
  const darfMelden = (s) => !s.ende && !s.tisch.length && s.stiche[s.dran] > 0;

  /** Punkte, die p bekommt, wenn p diese Runde gewinnt. */
  function lohn(s, p) {
    const g = 1 - p;
    if (s.zu && s.zu.wer !== p) return s.zu.stiche === 0 ? 3 : 2;
    const st = s.zu ? s.zu.stiche : s.stiche[g];
    const au = s.zu ? s.zu.augen : summe(s, g);
    return st === 0 ? 3 : au < 33 ? 2 : 1;
  }
  const schluss = (s, p, punkte, grund) => { s.ende = { sieger: p, punkte, grund }; };

  function tauschen(s) {
    const p = s.dran, u = s.atout * 5, i = s.talon.length - 1, auf = s.talon[i];
    s.hand[p][s.hand[p].indexOf(u)] = auf;
    s.talon[i] = u;
    s.bekannt[p] = s.bekannt[p].filter((c) => c !== u).concat(auf);
  }
  function zudrehen(s) {
    const g = 1 - s.dran;
    s.zu = { wer: s.dran, augen: summe(s, g), stiche: s.stiche[g] };
  }
  function ansagen(s, f) {
    const p = s.dran;
    s.angesagt = f;
    s.ansagen[p] += f === s.atout ? 40 : 20;
    for (const c of [f * 5 + 1, f * 5 + 2]) if (!s.bekannt[p].includes(c)) s.bekannt[p].push(c);
  }
  function melden(s) {
    const p = s.dran;
    if (summe(s, p) >= 66) schluss(s, p, lohn(s, p), 'genug');
    else schluss(s, 1 - p, (s.zu && s.zu.wer === p ? s.zu.stiche : s.stiche[1 - p]) === 0 ? 3 : 2, 'falsch');
  }
  function spielen(s, c) {
    const p = s.dran;
    if (s.tisch.length && zwang(s)) {
      const a = s.tisch[0].c, no = s.nicht[p];
      for (let x = 0; x < 20; x++) {
        const f = farbe(x);
        if (f === farbe(a) && (farbe(c) !== f || (rang(c) < rang(a) && rang(x) > rang(a)))) no.push(x);
        else if (f === s.atout && farbe(c) !== farbe(a) && farbe(c) !== s.atout) no.push(x);
      }
    }
    s.hand[p].splice(s.hand[p].indexOf(c), 1);
    s.bekannt[p] = s.bekannt[p].filter((x) => x !== c);
    s.gespielt.push(c);
    s.tisch.push({ p, c });
    s.angesagt = null;
    s.dran = 1 - p;
  }
  const stichSieger = (s) => (sticht(s, s.tisch[0].c, s.tisch[1].c) ? s.tisch[1].p : s.tisch[0].p);

  /** Zwei Karten liegen: Stich einziehen und nachziehen. */
  function einziehen(s) {
    const w = stichSieger(s);
    s.augen[w] += wert(s.tisch[0].c) + wert(s.tisch[1].c);
    s.stiche[w]++;
    s.tisch = [];
    s.dran = w;
    if (!s.zu && s.talon.length) {
      s.hand[w].push(s.talon.shift());
      const x = s.talon.shift();
      s.hand[1 - w].push(x);
      if (!s.talon.length) s.bekannt[1 - w].push(x);
    }
    if (!s.hand[0].length && !s.hand[1].length) {
      if (s.zu) {
        const z = s.zu.wer;
        if (w === z && summe(s, z) >= 66) schluss(s, z, lohn(s, z), 'genug');
        else schluss(s, 1 - z, lohn(s, 1 - z), 'verzockt');
      } else if (summe(s, w) >= 66) schluss(s, w, lohn(s, w), 'genug');
      else schluss(s, w, 1, 'letzter');
    }
    return w;
  }

  function tun(s, z) {
    if (z.t === 'karte') spielen(s, z.c);
    else if (z.t === 'ansage') ansagen(s, z.f);
    else if (z.t === 'tausch') tauschen(s);
    else if (z.t === 'zu') zudrehen(s);
    else if (z.t === 'genug') melden(s);
  }

  const R = {
    WERT, farbe, rang, wert, mischen, geben, kopie, summe, zwang, offen, sticht, spielbar, amZug,
    darfTauschen, darfZudrehen, paare, darfMelden, lohn, stichSieger, einziehen, tun,
  };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
