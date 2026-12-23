/* Rauswurf: alle Regeln, ohne Bild und Ton. Der Spielstand `s` ist reines JSON.
   Jede Aktion ändert `s` und gibt eine Liste von Ereignissen zurück, die game.js der Reihe nach zeigt. */
(function (root) {
  const N = 36;            // Felder im Rundgang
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
    kugel:    { name: 'Kegelkugel',   n: 2, text: 'Rollt von deiner Figur 6 Felder weit. Die erste Figur im Weg fliegt raus.' },
    nochmal:  { name: 'Nochmal!',     n: 3, text: 'Wirf die übrigen Würfel neu.' },
    luke:     { name: 'Kellerluke',   n: 3, deckel: 1, boese: 1, text: 'Wer drauftritt, fällt durch und landet draußen.' },
    lacke:    { name: 'Bierlacke',    n: 3, deckel: 1, boese: 1, text: 'Wer drauftritt, rutscht 5 Felder zurück.' },
    kleber:   { name: 'Kaugummi',     n: 3, deckel: 1, boese: 1, text: 'Wer drauftritt, klebt fest und setzt mit der Figur einen Zug aus.' },
    knall:    { name: 'Knallfrosch',  n: 1, deckel: 1, boese: 1, text: 'Wer drauftritt und wer gleich daneben steht, fliegt raus.' },
    freibier: { name: 'Freibier',     n: 3, deckel: 1, text: 'Wer drauftritt, läuft beschwingt 5 Felder weiter.' },
    fund:     { name: 'Fundsache',    n: 2, deckel: 1, text: 'Wer drauftritt, zieht 2 Karten.' },
  };
  const DECKELARTEN = Object.keys(KARTEN).filter((k) => KARTEN[k].deckel);

  const mod = (a) => ((a % N) + N) % N;
  // Bis zu viert hat das Wirtshaus vier Haustüren (alle 9 Felder), zu fünft und sechst sechs (alle 6 Felder).
  const abschnitt = (s) => s.abschnitt || 9;
  const tuer = (s, seat) => seat * abschnitt(s);
  const istTuer = (s, c) => c % abschnitt(s) === 0;
  const istBank = (s, c) => c % abschnitt(s) === (abschnitt(s) === 9 ? 5 : 4);     // hier wirft einen keine Figur raus
  const istSchank = (s, c) => c % abschnitt(s) === (abschnitt(s) === 9 ? 3 : 2);   // hier gibt es eine Karte
  const sicher = (s, c) => s.haus !== 'bank' && istBank(s, c);
  const zelle = (s, seat, pos) => (pos >= 0 && pos < N ? mod(tuer(s, seat) + pos) : -1);

  /** Die Hausordnung gilt eine Partie lang für alle. */
  const HAUS = {
    normal: { name: 'Normaler Abend', text: 'Alles wie immer.' },
    laune:  { name: 'Wirt mit Laune', text: 'Nach jeder Runde stapft der Wirt von selbst bis zu 6 Felder weiter. Wo er stehen bleibt, fliegt jeder raus.' },
    fest:   { name: 'Kartenrunde', text: 'Alle beginnen mit 3 Karten und dürfen 2 pro Zug spielen.' },
    deckel: { name: 'Deckelabend', text: 'Es liegen doppelt so viele Bierdeckel herum, und immer wieder kommt einer dazu.' },
    tuer:   { name: 'Offene Tür', text: 'Hinein kommt man mit jeder Zahl, nicht nur mit 1 oder 6.' },
    bank:   { name: 'Frisch gestrichen', text: 'Die Bänke schützen heute niemanden.' },
  };

  function mische(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /** Felder, auf die ein Bierdeckel passt. */
  function freieFelder(s) {
    const out = [];
    for (let c = 0; c < N; c++) if (!istTuer(s, c) && !istBank(s, c) && !istSchank(s, c) && c !== s.wirt && !wer(s, c) && !s.deckel.some((d) => d.feld === c)) out.push(c);
    return out;
  }

  /** spieler: [{ seat: 0..5, bot: null | 'lieb' | 'gemein' }], figuren: 2 oder 3 */
  function neu({ spieler, figuren = 3, beginnt = 0, haus = 'normal' }, rnd = Math.random) {
    const s = {
      v: 1, figuren, amZug: beginnt, phase: 'wurf', wuerfel: [], karteGespielt: false, zug: 1,
      haus, abschnitt: spieler.length > 4 ? 6 : 9, wirt: 0, deckel: [], stapel: [], ablage: [], sieger: null,
      spieler: spieler.map((p) => ({
        seat: p.seat, bot: p.bot || null, hand: [], raus: 0, geworfen: 0, fallen: 0,
        fig: Array.from({ length: figuren }, (_, i) => ({ pos: i ? -1 : 0, klebt: 0 })),
      })),
    };
    s.wirt = abschnitt(s) === 9 ? 4 : 3;
    for (const k in KARTEN) for (let i = 0; i < KARTEN[k].n; i++) s.stapel.push(k);
    mische(s.stapel, rnd);
    // In jedem Abschnitt liegen schon Deckel, von denen niemand weiß, was darunter ist.
    for (let c = 0; c < N; c += abschnitt(s)) for (let k = 0; k < (haus === 'deckel' ? 2 : 1); k++) {
      const frei = freieFelder(s).filter((f) => f >= c && f < c + abschnitt(s));
      if (frei.length) s.deckel.push({ feld: frei[Math.floor(rnd() * frei.length)], art: DECKELARTEN[Math.floor(rnd() * DECKELARTEN.length)], von: -1 });
    }
    const start = haus === 'fest' ? START_KARTEN + 1 : START_KARTEN;
    s.spieler.forEach((_, i) => { for (let k = 0; k < start; k++) zieh(s, i, [], rnd); });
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
      for (let i = 0; i < sp.fig.length; i++) if (sp.fig[i].pos >= 0 && zelle(s, sp.seat, sp.fig[i].pos) === feld) return { p, i };
    }
    return null;
  }

  function wirfRaus(s, ziel, von, ev, rnd) {
    const sp = s.spieler[ziel.p];
    ev.push({ t: 'raus', p: ziel.p, i: ziel.i, feld: zelle(s, sp.seat, sp.fig[ziel.i].pos), von });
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
    const feld = zelle(s, sp.seat, f.pos);
    const d = s.deckel.findIndex((x) => x.feld === feld);
    if (d >= 0) {
      const { art, von } = s.deckel.splice(d, 1)[0];
      if (von >= 0) s.ablage.push(art);
      ev.push({ t: 'deckel', p, i, feld, art, von });
      if (KARTEN[art] && KARTEN[art].boese && von >= 0 && von !== p) s.spieler[von].fallen = (s.spieler[von].fallen || 0) + 1;
      if (art === 'luke') wirfRaus(s, { p, i }, 'luke', ev, rnd);
      else if (art === 'knall') {
        const nah = [wer(s, mod(feld - 1)), wer(s, mod(feld + 1))];
        wirfRaus(s, { p, i }, 'knall', ev, rnd);
        for (const w of nah) if (w) wirfRaus(s, w, 'knall', ev, rnd);
      }
      else if (art === 'lacke') rutsch(s, p, i, -5, p, ev, rnd);
      else if (art === 'freibier') rutsch(s, p, i, 5, p, ev, rnd);
      else if (art === 'kleber') f.klebt = p === s.amZug ? 2 : 1;
      else if (art === 'fund') { zieh(s, p, ev, rnd); zieh(s, p, ev, rnd); }
      else if (art === '?') s.bange = (s.bange || 0) + 1;   // nur in der Vorschau der Bots
    } else if (istSchank(s, feld)) zieh(s, p, ev, rnd);
  }

  /** Unfreiwillige Bewegung: nie hinter die eigene Tür, nie über den Rundgang hinaus. */
  function rutsch(s, p, i, um, von, ev, rnd) {
    const sp = s.spieler[p], f = sp.fig[i], start = f.pos, r = Math.sign(um);
    let ziel = Math.max(0, Math.min(N - 1, start + um));
    const besetzt = (pos) => {
      const w = wer(s, zelle(s, sp.seat, pos));
      return w && !(w.p === p && w.i === i) && (w.p === p || sicher(s, zelle(s, sp.seat, pos)));
    };
    while (ziel !== start && besetzt(ziel)) ziel -= r;   // nicht auf eigene Leute und nicht auf eine besetzte Bank
    if (ziel === start) { ev.push({ t: 'bleibt', p, i }); return; }
    const w = wer(s, zelle(s, sp.seat, ziel));
    f.pos = ziel;
    ev.push({ t: 'rutsch', p, i, von: start, nach: ziel });
    if (zelle(s, sp.seat, ziel) === s.wirt) { wirfRaus(s, { p, i }, 'wirt', ev, rnd); return; }
    if (w) wirfRaus(s, w, von, ev, rnd);
    ankommen(s, p, i, ev, rnd);
  }

  /** Wohin käme Figur i von Spieler p mit n Augen? null, wenn es nicht geht. */
  function ziel(s, p, i, n, ausWuerfel = true) {
    const sp = s.spieler[p], f = sp.fig[i];
    if (f.klebt) return null;
    let pos;
    if (f.pos < 0) { if (!ausWuerfel || (n !== 6 && n !== 1 && s.haus !== 'tuer')) return null; pos = 0; } else pos = f.pos + n;
    if (pos >= N + s.figuren) return null;
    if (pos >= N) return sp.fig.some((g) => g.pos === pos) ? null : { pos, feld: -1, wirft: null };
    const feld = zelle(s, sp.seat, pos);
    if (feld === s.wirt) return null;
    const w = wer(s, feld);
    if (w && (w.p === p || sicher(s, feld))) return null;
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
    for (let k = 1; k <= weit; k++) { const c = mod(s.wirt + k); if (!istTuer(s, c)) out.push(c); }
    return out;
  }
  const paschWeite = (s) => s.wuerfel[0].n + s.wuerfel[1].n;

  function wirtGeht(s, feld, ev, rnd, von = s.amZug) {
    const start = s.wirt;
    s.wirt = feld;
    ev.push({ t: 'wirt', von: start, nach: feld });
    const d = s.deckel.findIndex((x) => x.feld === feld);
    if (d >= 0) { const x = s.deckel.splice(d, 1)[0]; if (x.von >= 0) s.ablage.push(x.art); ev.push({ t: 'aufgeraeumt', feld, art: x.art }); }
    const w = wer(s, feld);
    if (w) wirfRaus(s, w, von, ev, rnd);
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

  const kartenZu = (s) => Number(s.karteGespielt) >= (s.haus === 'fest' ? 2 : 1);

  /** Womit lässt sich diese Karte gerade spielen? Liste möglicher Angaben, leer = geht nicht. */
  function kartenZiele(s, art) {
    const p = s.amZug, ich = s.spieler[p], out = [];
    const rund = (q) => s.spieler[q].fig.map((f, i) => ({ p: q, i, pos: f.pos })).filter((f) => f.pos >= 0 && f.pos < N);
    const fremde = s.spieler.flatMap((_, q) => (q === p ? [] : rund(q)));
    if (kartenZu(s) || (s.phase !== 'wurf' && s.phase !== 'zug')) return out;
    if (KARTEN[art].deckel) {
      for (const feld of freieFelder(s)) out.push({ feld });
    } else if (art === 'platzda') for (const a of rund(p)) for (const b of fremde) out.push({ i: a.i, p: b.p, j: b.i });
    else if (art === 'schubser') for (const b of fremde) { if (b.pos > 0) out.push({ p: b.p, j: b.i }); }
    else if (art === 'stamperl') { for (const a of rund(p)) if (ziel(s, p, a.i, 4, false)) out.push({ i: a.i }); }
    else if (art === 'wirt') for (const c of wirtZiele(s, WIRT_WEIT)) out.push({ feld: c });
    else if (art === 'gezinkt') {
      if (s.phase === 'zug') s.wuerfel.forEach((w, d) => { if (!w.weg) for (let n = 1; n <= 6; n++) if (n !== w.n) out.push({ d, n }); });
    } else if (art === 'nochmal') { if (s.phase === 'zug' && s.wuerfel.some((w) => !w.weg)) out.push({}); }
    else if (art === 'kugel') { for (const a of rund(p)) { const t = kugelTrifft(s, zelle(s, ich.seat, a.pos)); if (t.wer && t.wer.p !== p) out.push({ i: a.i }); } }
    else if (art === 'langfinger') { if (ich.hand.length) s.spieler.forEach((q, k) => { if (k !== p && q.hand.length) out.push({ p: k }); }); }
    else if (art === 'sperrstund') { if (fremde.some((b) => b.pos > 0)) out.push({}); }
    return out;
  }

  /** Die Kugel rollt an besetzten Bänken vorbei und bleibt am Wirt liegen. */
  function kugelTrifft(s, von) {
    for (let k = 1; k <= 6; k++) {
      const c = mod(von + k);
      if (c === s.wirt) return { feld: c, wer: null };
      const w = wer(s, c);
      if (w && !sicher(s, c)) return { feld: c, wer: w };
    }
    return { feld: mod(von + 6), wer: null };
  }

  function spieleKarte(s, h, z, rnd = Math.random) {
    const p = s.amZug, art = s.spieler[p].hand[h], ev = [];
    if (!art) return ev;
    if (!kartenZiele(s, art).some((k) => Object.keys(k).every((x) => k[x] === z[x]))) return ev;
    s.spieler[p].hand.splice(h, 1);
    s.karteGespielt = Number(s.karteGespielt) + 1;
    if (KARTEN[art].deckel) {
      s.deckel.push({ feld: z.feld, art, von: p });
      ev.push({ t: 'gelegt', p, feld: z.feld });
      return ev;
    }
    s.ablage.push(art);
    ev.push({ t: 'gespielt', p, art });
    if (art === 'platzda') {
      const a = s.spieler[p], b = s.spieler[z.p], ca = zelle(s, a.seat, a.fig[z.i].pos), cb = zelle(s, b.seat, b.fig[z.j].pos);
      a.fig[z.i].pos = mod(cb - tuer(s, a.seat));
      b.fig[z.j].pos = mod(ca - tuer(s, b.seat));
      ev.push({ t: 'tausch', p, i: z.i, q: z.p, j: z.j });
    } else if (art === 'schubser') rutsch(s, z.p, z.j, -3, p, ev, rnd);
    else if (art === 'stamperl') laufe(s, z.i, ziel(s, p, z.i, 4, false), ev, rnd);
    else if (art === 'wirt') wirtGeht(s, z.feld, ev, rnd);
    else if (art === 'gezinkt') { s.wuerfel[z.d].n = z.n; ev.push({ t: 'gedreht', d: z.d, n: z.n }); }
    else if (art === 'nochmal') { for (const w of s.wuerfel) if (!w.weg) w.n = 1 + Math.floor(rnd() * 6); ev.push({ t: 'neuwurf', n: s.wuerfel.map((w) => w.n) }); }
    else if (art === 'kugel') {
      const von = zelle(s, s.spieler[p].seat, s.spieler[p].fig[z.i].pos), t = kugelTrifft(s, von);
      ev.push({ t: 'kugel', von, nach: t.feld });
      if (t.wer) wirfRaus(s, t.wer, p, ev, rnd);
    } else if (art === 'langfinger') {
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

  /** Damit keine Partie ewig dauert: Nach so vielen Runden ist Zapfenstreich. */
  const letzteRunde = (s) => (s.figuren === 2 ? 24 : 38);
  const amTisch = (sp) => sp.fig.filter((f) => f.pos >= N).length;
  const weg = (sp) => sp.fig.reduce((a, f) => a + (f.pos >= N ? N : f.pos + 1), 0);
  /** Rangliste: mehr am Tisch, dann der weitere Weg, dann mehr Rauswürfe. */
  function rang(s) {
    return s.spieler.map((_, p) => p).sort((a, b) => {
      const x = s.spieler[a], y = s.spieler[b];
      return (b === s.sieger) - (a === s.sieger) || amTisch(y) - amTisch(x) || weg(y) - weg(x) || y.geworfen - x.geworfen;
    });
  }
  function zapfenstreich(s, ev) {
    s.sieger = rang(s)[0]; s.phase = 'ende'; s.zapfen = true;
    ev.push({ t: 'zapfen' }, { t: 'sieg', p: s.sieger });
  }

  function weiter(s, rnd = Math.random) {
    if (s.phase === 'ende') return [];
    for (const f of s.spieler[s.amZug].fig) if (f.klebt) f.klebt--;
    s.amZug = (s.amZug + 1) % s.spieler.length;
    s.phase = 'wurf'; s.wuerfel = []; s.karteGespielt = 0; s.zug++;
    const ev = [];
    if ((s.zug - 1) % s.spieler.length === 0) {   // eine Runde ist um
      const runde = (s.zug - 1) / s.spieler.length, ende = letzteRunde(s);
      if (runde >= ende) { zapfenstreich(s, ev); return ev; }
      if (runde === ende - 5) ev.push({ t: 'warnung' });
      if (s.haus === 'laune') {
        const ziele = wirtZiele(s, 6);
        wirtGeht(s, ziele[Math.floor(rnd() * ziele.length)], ev, rnd, 'wirt');
      } else if (s.haus === 'deckel' && runde % 2 === 0) {
        const frei = freieFelder(s);
        if (frei.length) { const feld = frei[Math.floor(rnd() * frei.length)]; s.deckel.push({ feld, art: DECKELARTEN[Math.floor(rnd() * DECKELARTEN.length)], von: -1 }); ev.push({ t: 'neudeckel', feld }); }
      }
    }
    ev.push({ t: 'dran', p: s.amZug });
    return ev;
  }

  root.Regeln = {
    N, HAND_MAX, KARTEN, HAUS, mod, abschnitt, sicher, tuer, istTuer, istBank, istSchank, zelle, neu, wer, ziel, zuege, wuerfle, wirtZiele, paschWeite, kartenZu, letzteRunde, rang,
    paschWirt, zieheFigur, kartenZiele, spieleKarte, kannKarte, zugVorbei, darfEnden, weiter,
  };
  if (typeof module !== 'undefined') module.exports = root.Regeln;
})(typeof window !== 'undefined' ? window : globalThis);
