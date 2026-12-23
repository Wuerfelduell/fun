/* Rauswurf: alle Regeln, ohne Bild und Ton. Der Spielstand `s` ist reines JSON.
   Jede Aktion ändert `s` und gibt eine Liste von Ereignissen zurück, die game.js der Reihe nach zeigt. */
(function (root) {
  const N = 36;            // Felder im Rundgang
  const VIERTEL = N / 4;   // Abstand der Haustüren
  const HAND_MAX = 4;
  const START_KARTEN = 2;
  const WIRT_WEIT = 6;     // so weit geht der Wirt mit der Karte „Herr Wirt!"

  // pos einer Figur: -1 draußen, 0..N-1 Schritte ab der eigenen Tür, N.. Stühle am Stammtisch
  const KARTEN = {
    platzda:  { name: 'Platz da!',    n: 3, text: 'Tausche eine eigene Figur mit einer fremden im Rundgang.' },
    schubser: { name: 'Schubser',     n: 4, text: 'Schiebe eine fremde Figur 3 Felder zurück. Wer dort steht, fliegt raus.' },
    stamperl: { name: 'Stamperl',     n: 4, text: 'Eine eigene Figur geht 4 Felder extra.' },
    wirt:     { name: 'Herr Wirt!',   n: 3, text: 'Schick den Wirt bis zu 6 Felder weit. Wer dort steht, fliegt raus.' },
    gezinkt:  { name: 'Gezinkt',      n: 3, text: 'Dreh einen Würfel auf die Zahl, die du brauchst.' },
    langfinger: { name: 'Langfinger', n: 2, text: 'Zieh jemandem eine Karte aus der Hand.' },
    sperrstund: { name: 'Sperrstund', n: 2, text: 'Bei allen anderen geht die vorderste Figur 3 Felder zurück.' },
    luke:     { name: 'Kellerluke',   n: 3, deckel: 1, boese: 1, text: 'Wer drauftritt, fällt durch und landet draußen.' },
    lacke:    { name: 'Bierlacke',    n: 3, deckel: 1, boese: 1, text: 'Wer drauftritt, rutscht 5 Felder zurück.' },
    kleber:   { name: 'Kaugummi',     n: 3, deckel: 1, boese: 1, text: 'Wer drauftritt, klebt fest und setzt mit der Figur einen Zug aus.' },
    freibier: { name: 'Freibier',     n: 3, deckel: 1, text: 'Wer drauftritt, läuft beschwingt 5 Felder weiter.' },
    fund:     { name: 'Fundsache',    n: 2, deckel: 1, text: 'Wer drauftritt, zieht 2 Karten.' },
  };
  const DECKELARTEN = Object.keys(KARTEN).filter((k) => KARTEN[k].deckel);

  const mod = (a) => ((a % N) + N) % N;
  const tuer = (seat) => seat * VIERTEL;
  const istTuer = (c) => c % VIERTEL === 0;
  const istBank = (c) => c % VIERTEL === 5;     // hier wirft einen keine Figur raus
  const istSchank = (c) => c % VIERTEL === 3;   // hier gibt es eine Karte
  const zelle = (seat, pos) => (pos >= 0 && pos < N ? mod(tuer(seat) + pos) : -1);

  function mische(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /** spieler: [{ seat: 0..3, bot: null | 'lieb' | 'gemein' }], figuren: 2 oder 3 */
  function neu({ spieler, figuren = 3, beginnt = 0 }, rnd = Math.random) {
    const s = {
      v: 1, figuren, amZug: beginnt, phase: 'wurf', wuerfel: [], karteGespielt: false, zug: 1,
      wirt: tuer(0) + 4, deckel: [], stapel: [], ablage: [], sieger: null,
      spieler: spieler.map((p) => ({
        seat: p.seat, bot: p.bot || null, hand: [], raus: 0, geworfen: 0,
        fig: Array.from({ length: figuren }, (_, i) => ({ pos: i ? -1 : 0, klebt: 0 })),
      })),
    };
    for (const k in KARTEN) for (let i = 0; i < KARTEN[k].n; i++) s.stapel.push(k);
    mische(s.stapel, rnd);
    // In jedem Viertel liegt schon ein Deckel, von dem niemand weiß, was darunter ist.
    for (let q = 0; q < 4; q++) {
      const frei = [1, 2, 4, 6, 7, 8].map((d) => q * VIERTEL + d).filter((c) => c !== s.wirt);
      s.deckel.push({ feld: frei[Math.floor(rnd() * frei.length)], art: DECKELARTEN[Math.floor(rnd() * DECKELARTEN.length)], von: -1 });
    }
    s.spieler.forEach((_, i) => { for (let k = 0; k < START_KARTEN; k++) zieh(s, i, [], rnd); });
    return s;
  }

  function zieh(s, p, ev, rnd) {
    const sp = s.spieler[p];
    if (sp.hand.length >= HAND_MAX) { ev.push({ t: 'voll', p }); return; }
    if (!s.stapel.length) { s.stapel = mische(s.ablage, rnd); s.ablage = []; }
    if (!s.stapel.length) return;
    sp.hand.push(s.stapel.pop());
    ev.push({ t: 'karte', p });
  }

  function wer(s, feld) {
    for (let p = 0; p < s.spieler.length; p++) {
      const sp = s.spieler[p];
      for (let i = 0; i < sp.fig.length; i++) if (sp.fig[i].pos >= 0 && zelle(sp.seat, sp.fig[i].pos) === feld) return { p, i };
    }
    return null;
  }

  function wirfRaus(s, ziel, von, ev, rnd) {
    const sp = s.spieler[ziel.p];
    ev.push({ t: 'raus', p: ziel.p, i: ziel.i, feld: zelle(sp.seat, sp.fig[ziel.i].pos), von });
    sp.fig[ziel.i].pos = -1; sp.fig[ziel.i].klebt = 0;
    sp.raus++;
    if (typeof von === 'number' && von !== ziel.p) s.spieler[von].geworfen++;
    zieh(s, ziel.p, ev, rnd);   // die Rachekarte
  }

  /** Eine Figur ist auf ihrem Feld angekommen: Schank oder Deckel. */
  function ankommen(s, p, i, ev, rnd) {
    const sp = s.spieler[p], f = sp.fig[i];
    if (f.pos >= N) {
      ev.push({ t: 'sitzt', p, i });
      if (sp.fig.every((g) => g.pos >= N)) { s.sieger = p; s.phase = 'ende'; ev.push({ t: 'sieg', p }); }
      return;
    }
    const feld = zelle(sp.seat, f.pos);
    const d = s.deckel.findIndex((x) => x.feld === feld);
    if (d >= 0) {
      const { art, von } = s.deckel.splice(d, 1)[0];
      if (von >= 0) s.ablage.push(art);
      ev.push({ t: 'deckel', p, i, feld, art, von });
      if (art === 'luke') wirfRaus(s, { p, i }, 'luke', ev, rnd);
      else if (art === 'lacke') rutsch(s, p, i, -5, p, ev, rnd);
      else if (art === 'freibier') rutsch(s, p, i, 5, p, ev, rnd);
      else if (art === 'kleber') f.klebt = p === s.amZug ? 2 : 1;
      else if (art === 'fund') { zieh(s, p, ev, rnd); zieh(s, p, ev, rnd); }
      else if (art === '?') s.bange = (s.bange || 0) + 1;   // nur in der Vorschau der Bots
    } else if (istSchank(feld)) zieh(s, p, ev, rnd);
  }

  /** Unfreiwillige Bewegung: nie hinter die eigene Tür, nie über den Rundgang hinaus. */
  function rutsch(s, p, i, um, von, ev, rnd) {
    const sp = s.spieler[p], f = sp.fig[i], start = f.pos, r = Math.sign(um);
    let ziel = Math.max(0, Math.min(N - 1, start + um));
    const besetzt = (pos) => {
      const w = wer(s, zelle(sp.seat, pos));
      return w && !(w.p === p && w.i === i) && (w.p === p || istBank(zelle(sp.seat, pos)));
    };
    while (ziel !== start && besetzt(ziel)) ziel -= r;   // nicht auf eigene Leute und nicht auf eine besetzte Bank
    if (ziel === start) { ev.push({ t: 'bleibt', p, i }); return; }
    const w = wer(s, zelle(sp.seat, ziel));
    f.pos = ziel;
    ev.push({ t: 'rutsch', p, i, von: start, nach: ziel });
    if (zelle(sp.seat, ziel) === s.wirt) { wirfRaus(s, { p, i }, 'wirt', ev, rnd); return; }
    if (w) wirfRaus(s, w, von, ev, rnd);
    ankommen(s, p, i, ev, rnd);
  }

  /** Wohin käme Figur i von Spieler p mit n Augen? null, wenn es nicht geht. */
  function ziel(s, p, i, n, ausWuerfel = true) {
    const sp = s.spieler[p], f = sp.fig[i];
    if (f.klebt) return null;
    let pos;
    if (f.pos < 0) { if (!ausWuerfel || (n !== 6 && n !== 1)) return null; pos = 0; } else pos = f.pos + n;
    if (pos >= N + s.figuren) return null;
    if (pos >= N) return sp.fig.some((g) => g.pos === pos) ? null : { pos, feld: -1, wirft: null };
    const feld = zelle(sp.seat, pos);
    if (feld === s.wirt) return null;
    const w = wer(s, feld);
    if (w && (w.p === p || istBank(feld))) return null;
    return { pos, feld, wirft: w };
  }

  function zuege(s) {
    const out = [];
    if (s.phase !== 'zug') return out;
    s.wuerfel.forEach((w, d) => {
      if (w.weg || (d === 1 && !s.wuerfel[0].weg && s.wuerfel[0].n === w.n)) return;
      s.spieler[s.amZug].fig.forEach((_, i) => { const z = ziel(s, s.amZug, i, w.n); if (z) out.push({ d, i, ...z }); });
    });
    return out;
  }

  function wuerfle(s, rnd = Math.random) {
    const a = 1 + Math.floor(rnd() * 6), b = 1 + Math.floor(rnd() * 6);
    s.wuerfel = [{ n: a, weg: false }, { n: b, weg: false }];
    s.phase = a === b ? 'wirt' : 'zug';
    const ev = [{ t: 'wurf', a, b }];
    if (a === b) ev.push({ t: 'pasch' });
    return ev;
  }

  /** Der Wirt läuft im Uhrzeigersinn und bleibt auf keiner Haustür stehen. */
  function wirtZiele(s, weit) {
    const out = [];
    for (let k = 1; k <= weit; k++) { const c = mod(s.wirt + k); if (!istTuer(c)) out.push(c); }
    return out;
  }
  const paschWeite = (s) => s.wuerfel[0].n + s.wuerfel[1].n;

  function wirtGeht(s, feld, ev, rnd) {
    const start = s.wirt;
    s.wirt = feld;
    ev.push({ t: 'wirt', von: start, nach: feld });
    const d = s.deckel.findIndex((x) => x.feld === feld);
    if (d >= 0) { const x = s.deckel.splice(d, 1)[0]; if (x.von >= 0) s.ablage.push(x.art); ev.push({ t: 'aufgeraeumt', feld, art: x.art }); }
    const w = wer(s, feld);
    if (w) wirfRaus(s, w, s.amZug, ev, rnd);
  }

  function paschWirt(s, feld, rnd = Math.random) {
    const ev = [];
    if (s.phase !== 'wirt' || !wirtZiele(s, paschWeite(s)).includes(feld)) return ev;
    wirtGeht(s, feld, ev, rnd);
    s.phase = 'zug';
    return ev;
  }

  function zieheFigur(s, d, i, rnd = Math.random) {
    const w = s.wuerfel[d], ev = [];
    const z = s.phase === 'zug' && w && !w.weg && ziel(s, s.amZug, i, w.n);
    if (!z) return ev;
    w.weg = true;
    laufe(s, i, z, ev, rnd);
    return ev;
  }

  function laufe(s, i, z, ev, rnd) {
    const f = s.spieler[s.amZug].fig[i];
    ev.push({ t: 'lauf', p: s.amZug, i, von: f.pos, nach: z.pos });
    f.pos = z.pos;
    if (z.wirft) wirfRaus(s, z.wirft, s.amZug, ev, rnd);
    ankommen(s, s.amZug, i, ev, rnd);
  }

  /** Womit lässt sich diese Karte gerade spielen? Liste möglicher Angaben, leer = geht nicht. */
  function kartenZiele(s, art) {
    const p = s.amZug, ich = s.spieler[p], out = [];
    const rund = (q) => s.spieler[q].fig.map((f, i) => ({ p: q, i, pos: f.pos })).filter((f) => f.pos >= 0 && f.pos < N);
    const fremde = s.spieler.flatMap((_, q) => (q === p ? [] : rund(q)));
    if (s.karteGespielt || (s.phase !== 'wurf' && s.phase !== 'zug')) return out;
    if (KARTEN[art].deckel) {
      for (let c = 0; c < N; c++) {
        if (!istTuer(c) && !istBank(c) && !istSchank(c) && c !== s.wirt && !wer(s, c) && !s.deckel.some((d) => d.feld === c)) out.push({ feld: c });
      }
    } else if (art === 'platzda') for (const a of rund(p)) for (const b of fremde) out.push({ i: a.i, p: b.p, j: b.i });
    else if (art === 'schubser') for (const b of fremde) { if (b.pos > 0) out.push({ p: b.p, j: b.i }); }
    else if (art === 'stamperl') { for (const a of rund(p)) if (ziel(s, p, a.i, 4, false)) out.push({ i: a.i }); }
    else if (art === 'wirt') for (const c of wirtZiele(s, WIRT_WEIT)) out.push({ feld: c });
    else if (art === 'gezinkt') {
      if (s.phase === 'zug') s.wuerfel.forEach((w, d) => { if (!w.weg) for (let n = 1; n <= 6; n++) if (n !== w.n) out.push({ d, n }); });
    } else if (art === 'langfinger') { if (ich.hand.length) s.spieler.forEach((q, k) => { if (k !== p && q.hand.length) out.push({ p: k }); }); }
    else if (art === 'sperrstund') { if (fremde.some((b) => b.pos > 0)) out.push({}); }
    return out;
  }

  function spieleKarte(s, h, z, rnd = Math.random) {
    const p = s.amZug, art = s.spieler[p].hand[h], ev = [];
    if (!art) return ev;
    if (!kartenZiele(s, art).some((k) => Object.keys(k).every((x) => k[x] === z[x]))) return ev;
    s.spieler[p].hand.splice(h, 1);
    s.karteGespielt = true;
    if (KARTEN[art].deckel) {
      s.deckel.push({ feld: z.feld, art, von: p });
      ev.push({ t: 'gelegt', p, feld: z.feld });
      return ev;
    }
    s.ablage.push(art);
    ev.push({ t: 'gespielt', p, art });
    if (art === 'platzda') {
      const a = s.spieler[p], b = s.spieler[z.p], ca = zelle(a.seat, a.fig[z.i].pos), cb = zelle(b.seat, b.fig[z.j].pos);
      a.fig[z.i].pos = mod(cb - tuer(a.seat));
      b.fig[z.j].pos = mod(ca - tuer(b.seat));
      ev.push({ t: 'tausch', p, i: z.i, q: z.p, j: z.j });
    } else if (art === 'schubser') rutsch(s, z.p, z.j, -3, p, ev, rnd);
    else if (art === 'stamperl') laufe(s, z.i, ziel(s, p, z.i, 4, false), ev, rnd);
    else if (art === 'wirt') wirtGeht(s, z.feld, ev, rnd);
    else if (art === 'gezinkt') { s.wuerfel[z.d].n = z.n; ev.push({ t: 'gedreht', d: z.d, n: z.n }); }
    else if (art === 'langfinger') {
      const hand = s.spieler[z.p].hand;
      s.spieler[p].hand.push(hand.splice(Math.floor(rnd() * hand.length), 1)[0]);
      ev.push({ t: 'geklaut', p, q: z.p });
    } else if (art === 'sperrstund') {
      for (let k = 1; k < s.spieler.length; k++) {
        const q = (p + k) % s.spieler.length;
        let vorn = -1;
        s.spieler[q].fig.forEach((f, i) => { if (f.pos > 0 && f.pos < N && (vorn < 0 || f.pos > s.spieler[q].fig[vorn].pos)) vorn = i; });
        if (vorn >= 0) rutsch(s, q, vorn, -3, p, ev, rnd);
      }
    }
    return ev;
  }

  const kannKarte = (s) => s.spieler[s.amZug].hand.some((k) => kartenZiele(s, k).length > 0);
  /** Der Zug endet von selbst, sobald beide Würfel weg sind oder gar nichts mehr geht. */
  const zugVorbei = (s) => s.phase === 'zug' && (s.wuerfel.every((w) => w.weg) || (!zuege(s).length && !kannKarte(s)));
  /** Von Hand beenden darf nur, wer keine Figur mehr ziehen kann. */
  const darfEnden = (s) => s.phase === 'zug' && !zuege(s).length;

  function weiter(s) {
    if (s.phase === 'ende') return [];
    for (const f of s.spieler[s.amZug].fig) if (f.klebt) f.klebt--;
    s.amZug = (s.amZug + 1) % s.spieler.length;
    s.phase = 'wurf'; s.wuerfel = []; s.karteGespielt = false; s.zug++;
    return [{ t: 'dran', p: s.amZug }];
  }

  root.Regeln = {
    N, VIERTEL, HAND_MAX, KARTEN, mod, tuer, istTuer, istBank, istSchank, zelle, neu, wer, ziel, zuege, wuerfle, wirtZiele, paschWeite,
    paschWirt, zieheFigur, kartenZiele, spieleKarte, kannKarte, zugVorbei, darfEnden, weiter,
  };
  if (typeof module !== 'undefined') module.exports = root.Regeln;
})(typeof window !== 'undefined' ? window : globalThis);
