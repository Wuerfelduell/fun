/* Die Spielregeln, ohne Oberfläche. Läuft im Browser (window.Regeln) und in Node.
   Eine Runde: Alle sagen einen Preis an (claim) und stecken heimlich Gold (honest) oder Steine in den Sack.
   Die höchste Ansage steht im Rampenlicht, bis jemand anklagt oder alle sie glauben. */
(() => {
  const START = 8, LOHN = 3, STRAFE_LUEGE = 3, STRAFE_KLAGE = 5, STRAFE_KLEIN = 1, BOHNE = 2, SCHATZ = 6, GOLD_JE_STERN = 5;

  /* stars: Sterne; kann: Sonderwirkung. Das Mondbeil kommt immer zuletzt. */
  const DINGE = {
    kugel: { name: 'Kanonenkugel', stars: 5, text: 'Einmal geritten, kaum gebraucht.' },
    hirsch: { name: 'Kirschbaumhirsch', stars: 5, text: 'Blüht jedes Frühjahr zwischen den Ohren.' },
    pferd: { name: 'Halbes Pferd', stars: 4, text: 'Trinkt viel, behält nichts.' },
    turm: { name: 'Kirchturmpferd', stars: 4, text: 'War bei Schneefall noch am Boden.' },
    enten: { name: 'Entenschnur', stars: 3, text: 'Zwölf Enten, ein Stück Speck.' },
    hase: { name: 'Achtbeinhase', stars: 3, text: 'Wird er müde, dreht er sich um.' },
    horn: { name: 'Eingefrorenes Posthorn', stars: 3, text: 'Das Lied von gestern taut gerade auf.' },
    zopf: { name: 'Rettungszopf', stars: 2, kann: 'zopf', text: 'Beim Lügen erwischt? Kostet dich nur noch 1 Gold.' },
    bohne: { name: 'Mondbohne', stars: 2, kann: 'bohne', text: 'Bringt dir jede Runde 2 Gold extra.' },
    rohr: { name: 'Horchrohr', stars: 2, kann: 'rohr', text: 'Falsche Anklagen kosten dich nur noch 1 Gold.' },
    schatz: { name: 'Sultansschatz', stars: 2, kann: 'schatz', text: 'Bringt dir sofort 6 Gold.' },
    beil: { name: 'Silberbeil vom Mond', stars: 6, text: 'Das letzte Stück des Abends.' },
  };

  const mische = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /** kinds: vier Einträge 'mensch' | 'bot' | null, Index = Farbe. rounds: 6 oder 9. */
  function neu(kinds, rounds, rnd = Math.random) {
    const ids = Object.keys(DINGE), extra = mische(ids.filter((i) => DINGE[i].kann), rnd), normal = mische(ids.filter((i) => !DINGE[i].kann && i !== 'beil'), rnd);
    const nExtra = rounds > 6 ? 3 : 2, vorn = mische([...extra.slice(0, nExtra), ...normal.splice(0, rounds > 6 ? 3 : 2)], rnd);
    const players = kinds.map((kind, seat) => kind && { seat, kind, gold: START, stars: 0, items: [], nose: 0, truths: 0, caught: 0, hits: 0 }).filter(Boolean);
    const s = { players, rounds, round: 0, deck: [...vorn, ...normal.slice(0, rounds - 1 - vorn.length), 'beil'], lot: [], hammer: Math.floor(rnd() * players.length), phase: 'neu', bids: [], order: [], spot: 0 };
    runde(s);
    return s;
  }

  const hat = (p, kann) => p.items.includes(kann);
  const lohn = (p) => LOHN + (hat(p, 'bohne') ? BOHNE : 0);
  const strafeLuege = (p) => (hat(p, 'zopf') ? STRAFE_KLEIN : STRAFE_LUEGE);
  const strafeKlage = (p) => (hat(p, 'rohr') ? STRAFE_KLEIN : STRAFE_KLAGE);
  const wert = (s) => s.lot.reduce((n, i) => n + DINGE[i].stars, 0);

  /** Nächste Runde: neues Stück dazu (Unverkauftes bleibt liegen), Hammer wandert, alle bekommen Gold. */
  function runde(s) {
    if (s.round) { s.hammer = (s.hammer + 1) % s.players.length; for (const p of s.players) p.gold += lohn(p); }
    s.lot.push(s.deck[s.round]);
    s.round++;
    s.phase = 'bieten'; s.bids = s.players.map(() => null); s.order = []; s.spot = 0;
  }

  /** Reihenfolge ab dem Hammer, so wird auch das Handy gereicht. */
  const reihum = (s) => s.players.map((_, i) => (s.hammer + i) % s.players.length);

  function biete(s, i, claim, honest) {
    if (s.phase !== 'bieten' || s.bids[i]) throw new Error('kein Gebot möglich');
    if (!(claim >= 0 && claim <= s.players[i].gold && claim % 1 === 0)) throw new Error('ungültiges Gebot');
    s.bids[i] = { claim, honest: claim ? !!honest : true };
  }

  /** Alle Ansagen auf den Tisch. Gleichstand: wer näher am Hammer sitzt. */
  function aufdecken(s) {
    if (s.bids.some((b) => !b)) throw new Error('es fehlen Gebote');
    s.order = reihum(s).filter((i) => s.bids[i].claim > 0).sort((a, b) => s.bids[b].claim - s.bids[a].claim);
    s.spot = 0; s.phase = s.order.length ? 'licht' : 'verkauft';
    return s.order;
  }
  const imLicht = (s) => (s.phase === 'licht' ? s.order[s.spot] : -1);

  function verkaufe(s, i) {
    const p = s.players[i], b = s.bids[i], paid = b.honest ? b.claim : 0, items = s.lot;
    p.gold -= paid; p.stars += wert(s); p.items.push(...items);
    if (items.includes('schatz')) p.gold += SCHATZ;
    if (b.honest) p.truths++; else p.nose++;
    s.lot = []; s.phase = 'verkauft';
    return { winner: i, paid, honest: b.honest, items };
  }

  /** Niemand klagt an: verkauft. */
  const glauben = (s) => verkaufe(s, imLicht(s));

  /** by klagt den im Rampenlicht an. Gelogen: raus und Strafe an den Ankläger, der Nächste rückt nach. */
  function anklagen(s, by) {
    const i = imLicht(s);
    if (i < 0 || by === i) throw new Error('keine Anklage möglich');
    const p = s.players[i], q = s.players[by], b = s.bids[i];
    if (b.honest) {
      const pay = Math.min(q.gold, strafeKlage(q)); q.gold -= pay; p.gold += pay;
      return { lie: false, pay, from: by, to: i, ...verkaufe(s, i) };
    }
    const pay = Math.min(p.gold, strafeLuege(p)); p.gold -= pay; q.gold += pay;
    p.nose++; p.caught++; q.hits++; s.spot++;
    if (s.spot >= s.order.length) s.phase = 'verkauft';
    return { lie: true, pay, from: i, to: by };
  }

  const vorbei = (s) => s.phase === 'verkauft' && s.round >= s.rounds;
  /** Am Ende zählen je 5 Gold wie ein Stern. */
  const punkte = (p) => p.stars + Math.floor(p.gold / GOLD_JE_STERN);
  /** Rangliste: Punkte, dann Gold. Gleich viel von beidem heißt geteilter Platz. */
  function rang(s) {
    const l = s.players.map((p, i) => ({ i, p, punkte: punkte(p) })).sort((a, b) => b.punkte - a.punkte || b.p.gold - a.p.gold);
    l.forEach((e, k) => { const v = l[k - 1]; e.platz = v && v.punkte === e.punkte && v.p.gold === e.p.gold ? v.platz : k + 1; });
    return l;
  }

  const api = { DINGE, neu, runde, reihum, biete, aufdecken, imLicht, glauben, anklagen, vorbei, rang, punkte, GOLD_JE_STERN, wert, lohn, hat, strafeLuege, strafeKlage };
  if (typeof module !== 'undefined') module.exports = api; else window.Regeln = api;
})();
