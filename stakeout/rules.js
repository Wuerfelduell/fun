/* Stakeout, die Regeln. Ohne Anzeige: läuft im Browser und in Node.
   Alle Funktionen ändern den Spielstand s und geben eine Liste von Ereignissen zurück, die die Anzeige abspielt. */
(function (root) {
  'use strict';
  const SIZE = (n) => (n > 4 ? 4 : 3); // Radius der Karte
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  const CAP = 10; // so viele Chips passen auf ein Feld, mehr kann man auch nicht einsetzen
  const BANK = 15; // so viel passt in die Kasse, was die Auszahlung darüber hinaus bringt, verfällt
  const MOVES = 3, RAISE = 5, HAND = 3, LAND = 3, LOADED = 0.2, UNDERDOG = 0.08, PULL = 1 / 3;
  const EDGE = { land: 0, mid: 0, bunker: 4, vault: 4 };
  const VAULT = 6, LOOT = 15, POT = 8, POT_GROWTH = 4;
  /* Startkapital in der Reihenfolge, in der die Spieler drankommen. Gleicht den Vorteil des ersten Zugs aus, siehe test/simulate.js. */
  const START = { 2: [8, 12], 3: [13, 11, 3], 4: [12, 12, 12, 5], 5: [18, 15, 11, 8, 6], 6: [18, 16, 13, 11, 8, 5] };
  const ROUNDS = { 2: [8, 12], 3: [7, 10], 4: [6, 9], 5: [5, 7], 6: [5, 7] }; // kurze und lange Partie
  /* Die Plätze liegen im Uhrzeigersinn, für jeden sieht die Karte gleich aus. */
  const HOMES = { 2: [[0, 3], [0, -3]], 3: [[0, 3], [-3, 0], [3, -3]], 4: [[-3, 3], [-3, 0], [3, -3], [3, 0]],
    5: [[0, 4], [-4, 4], [-4, 0], [4, -4], [4, 0]], 6: [[0, 4], [-4, 4], [-4, 0], [0, -4], [4, -4], [4, 0]] };
  /* Zu fünft bleibt oben eine Ecke frei. Sie fehlt auf der Karte, sonst hätten ihre Nachbarn mehr Platz. */
  const GAP = ['0,-4', '1,-4', '-1,-3', '0,-3'];

  const CARDS = {
    load: { name: 'Gezinktes Rad', text: 'Im Duell: 20 % mehr für dich.', duel: true, weight: 3 },
    again: { name: 'Nochmal!', text: 'Duell verloren? Das Rad dreht noch einmal.', duel: true, weight: 3 },
    bribe: { name: 'Bestechung', text: 'Ein fremdes Nachbarfeld mit höchstens 3 Chips läuft zu dir über.', aim: true, weight: 2 },
    ball: { name: 'Abrissbirne', text: 'Halbiert die Chips auf einem fremden Feld, egal wo.', aim: true, weight: 2 },
    vein: { name: 'Goldader', text: 'Eins deiner Felder zahlt ab jetzt 1 mehr.', aim: true, weight: 2 },
    alarm: { name: 'Alarmanlage', text: 'Eins deiner Felder wird zum Bunker.', aim: true, weight: 2 },
    shift: { name: 'Überstunden', text: 'Du hast in diesem Zug 2 Züge mehr.', weight: 2 },
    thief: { name: 'Taschendieb', text: 'Klaut jedem Gegner bis zu 3 Chips aus der Kasse.', weight: 2 },
  };
  const HOUSE = {
    none: { name: 'Keine Hausregel', text: 'Heute läuft alles normal.' },
    gold: { name: 'Goldrausch', text: 'Die besten Felder zahlen 4 statt 3.' },
    crates: { name: 'Kistenregen', text: 'Jede Runde kommen drei Kisten statt einer.' },
    underdog: { name: 'Herz für Außenseiter', text: 'Wer weniger Fächer am Rad hat, bekommt 8 % geschenkt.' },
    pot: { name: 'Dicker Pott', text: 'Der Jackpot ist von Anfang an gut gefüllt und wächst schneller.' },
    shift: { name: 'Doppelschicht', text: 'Alle haben 4 Züge statt 3.' },
    rich: { name: 'Volle Taschen', text: 'Alle starten mit 8 Chips mehr.' },
  };

  const key = (q, r) => q + ',' + r, MID = key(0, 0);
  const dist = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[0] + a[1] - b[0] - b[1]));
  const need = (ok, msg) => { if (!ok) throw new Error(msg); };
  const whole = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
  /* Schnell, weil der Bot damit jeden Schritt durchprobiert. */
  function clone(s) {
    const c = { ...s, order: s.order.slice(), hexes: {}, players: s.players.map((p) => ({ ...p, cards: p.cards.slice() })), duel: s.duel && { ...s.duel, load: s.duel.load.slice(), again: s.duel.again.slice() } };
    for (const k in s.hexes) c.hexes[k] = { ...s.hexes[k] };
    return c;
  }
  function shuffle(l, rng) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }

  /** Alle Felder, die wegen der Symmetrie gleich sein müssen: Drehung bei 2, 3, 5 und 6 Spielern, Spiegelung bei 4. */
  function orbit(n, q, r) {
    const l = n > 4 ? [[q, r], [-r, q + r], [-q - r, q], [-q, -r], [r, -q - r], [q + r, -q]] : n === 2 ? [[q, r], [-q, -r]] : n === 3 ? [[q, r], [-q - r, q], [r, -q - r]] : [[q, r], [-q, q + r], [q, -q - r], [-q, -r]];
    return [...new Set(l.map(([a, b]) => key(a, b)))];
  }

  const AROUND = {};
  for (let q = -4; q <= 4; q++) for (let r = -4; r <= 4; r++) AROUND[key(q, r)] = DIRS.map(([a, b]) => key(q + a, r + b));
  const neighbours = (s, k) => AROUND[k].filter((x) => s.hexes[x]);

  function makeMap(n, rng, house) {
    const top = house === 'gold' ? 4 : 3, homes = HOMES[n], size = SIZE(n), big = n > 4;
    for (;;) {
      const hexes = {}, seen = new Set([MID]), groups = [];
      for (let q = -size; q <= size; q++) for (let r = -size; r <= size; r++) if (Math.abs(q + r) <= size && !(n === 5 && GAP.includes(key(q, r)))) hexes[key(q, r)] = { q, r, kind: 'land', pay: 1, owner: null, chips: 0, crate: false };
      Object.assign(hexes[MID], { kind: 'mid', pay: 2 });
      homes.forEach(([q, r], i) => { Object.assign(hexes[key(q, r)], { kind: 'vault', pay: 3, owner: i, chips: VAULT }); seen.add(key(q, r)); });
      for (const k of Object.keys(hexes)) if (!seen.has(k)) {
        const keys = orbit(n, hexes[k].q, hexes[k].r).filter((x) => hexes[x] && hexes[x].kind === 'land'); keys.forEach((x) => seen.add(x));
        groups.push({ keys, home: Math.min(...keys.flatMap((x) => homes.map((h) => dist(h, [hexes[x].q, hexes[x].r])))), mid: dist([0, 0], [hexes[k].q, hexes[k].r]) });
      }
      shuffle(groups, rng);
      let holes = big ? 6 + Math.floor(rng() * 2) * 6 : Math.floor(rng() * 3) * n, gold = big ? 12 : 6, silver = big ? 18 : 12;
      const land = [];
      for (const g of groups) if (holes >= g.keys.length && g.home > 1 && g.mid > 1) { g.keys.forEach((k) => delete hexes[k]); holes -= g.keys.length; } else land.push(g);
      for (const g of land) {
        const pay = gold > 0 ? top : silver > 0 ? 2 : 1;
        if (gold > 0) gold -= g.keys.length; else silver -= g.keys.length;
        g.keys.forEach((k) => { hexes[k].pay = pay; });
      }
      const spots = shuffle(land.filter((g) => g.keys.length >= Math.min(n, 5)), rng);
      if (spots.length < 2) continue;
      spots[0].keys.forEach((k) => { hexes[k].kind = 'bunker'; });
      const crates = spots.find((g, i) => i > 0 && g.home > 1) || spots[1];
      crates.keys.forEach((k) => { hexes[k].crate = true; });
      const s = { hexes }, found = new Set([MID]), queue = [MID];
      while (queue.length) for (const k of neighbours(s, queue.pop())) if (!found.has(k)) { found.add(k); queue.push(k); }
      if (found.size === Object.keys(hexes).length) return hexes;
    }
  }

  /** seats: Liste mit true für jeden Bot. */
  function newGame(seats, opts = {}) {
    const rng = opts.rng || Math.random, n = seats.length, house = HOUSE[opts.house] ? opts.house : 'none', first = (opts.first || 0) % n;
    const s = {
      n, hexes: makeMap(n, rng, house), house, rounds: opts.rounds || ROUNDS[n][0], round: 1, first, cur: first, moves: 0, turns: 1,
      order: seats.map((_, i) => (first + i) % n).slice(1), // wer in dieser Runde noch drankommt
     
      pot: house === 'pot' ? 24 : POT, duel: null, over: false, winner: null,
      players: seats.map((bot, i) => ({
        bot: !!bot, bank: START[n][(i - first + n) % n] + (house === 'rich' ? 8 : 0), cards: ['load', 'again'], out: false,
        home: key(...HOMES[n][i]), won: 0, lost: 0, heists: 0, pots: 0,
      })),
    };
    startTurn(s, rng);
    return s;
  }

  const me = (s) => s.players[s.cur];
  const owned = (s, p) => Object.keys(s.hexes).filter((k) => s.hexes[k].owner === p);
  /** Felder mit Verbindung zum eigenen Tresor. Nur sie zahlen. */
  function linked(s, p) {
    const home = s.players[p].home, l = new Set();
    if (!s.hexes[home] || s.hexes[home].owner !== p) return l;
    const queue = [home]; l.add(home);
    while (queue.length) for (const k of neighbours(s, queue.pop())) if (s.hexes[k].owner === p && !l.has(k)) { l.add(k); queue.push(k); }
    return l;
  }
  const income = (s, p) => [...linked(s, p)].reduce((t, k) => t + s.hexes[k].pay, 0);
  const worth = (s, p) => owned(s, p).reduce((t, k) => t + s.hexes[k].chips + LAND * s.hexes[k].pay, s.players[p].bank);
  const idle = (s) => !s.over && !s.duel;
  const borders = (s, k, p) => neighbours(s, k).some((x) => s.hexes[x].owner === p);
  /** Felder, auf die der aktuelle Spieler setzen kann. */
  const targets = (s) => (idle(s) && s.moves > 0 && me(s).bank > 0 ? Object.keys(s.hexes).filter((k) => maxStake(s, k) > 0) : []);
  function maxStake(s, k) {
    const h = s.hexes[k];
    if (h.owner === s.cur) return Math.min(me(s).bank, CAP - h.chips);
    if (h.owner !== null && s.round === 1) return 0; // Schonfrist: In der ersten Runde greift niemand an
    return borders(s, k, s.cur) ? Math.min(me(s).bank, CAP) : 0;
  }

  /** Was nicht mehr aufs Feld passt, wandert in die Kasse. */
  function trim(s, k) { const h = s.hexes[k], over = h.chips - CAP; if (over > 0) { h.chips = CAP; s.players[h.owner].bank += over; } }
  function drawCard(rng) {
    const ids = Object.keys(CARDS); let u = rng() * ids.reduce((t, i) => t + CARDS[i].weight, 0);
    return ids.find((i) => (u -= CARDS[i].weight) < 0) || ids[0];
  }
  function openCrate(s, k, rng) {
    const h = s.hexes[k], p = s.players[h.owner];
    if (!h.crate) return [];
    h.crate = false;
    if (p.cards.length >= HAND) { p.bank += 5; return [{ t: 'crate', i: h.owner, k, chips: 5 }]; }
    const card = drawCard(rng); p.cards.push(card);
    return [{ t: 'crate', i: h.owner, k, card }];
  }

  /** Chips auf ein freies oder eigenes Feld setzen. */
  function place(s, k, n, rng = Math.random) {
    const h = s.hexes[k];
    need(idle(s) && s.moves > 0 && h && (h.owner === null || h.owner === s.cur) && whole(n, maxStake(s, k)), 'Hier geht das nicht');
    const fresh = h.owner === null;
    me(s).bank -= n; h.chips += n; h.owner = s.cur; s.moves--;
    return [{ t: 'place', i: s.cur, k, n, fresh }, ...openCrate(s, k, rng)];
  }

  /** Ein fremdes Feld angreifen: Der Einsatz kommt aufs Rad. */
  function attack(s, k, n, load = false) {
    const h = s.hexes[k];
    need(idle(s) && s.moves > 0 && h && h.owner !== null && h.owner !== s.cur && whole(n, maxStake(s, k)), 'Kein Angriff möglich');
    me(s).bank -= n; s.moves--;
    s.duel = { k, att: s.cur, def: h.owner, a: n, d: h.chips, edge: EDGE[h.kind], raise: 0, load: [false, false], again: [false, false], stage: 'defend', u: null, attWins: null };
    if (load) spend(s, s.cur, 'load', 0);
    return [{ t: 'attack', i: s.cur, k, n }];
  }
  function spend(s, p, card, side) {
    const c = s.players[p].cards, i = c.indexOf(card);
    need(i >= 0, 'Diese Karte fehlt'); c.splice(i, 1);
    if (side !== undefined) s.duel[card][side] = true;
  }
  /** Chance des Angreifers. */
  function odds(s, a, d, edge = 0, load = [false, false]) {
    let p = a / (a + d + edge);
    if (s.house === 'underdog' && p !== 0.5) p += p < 0.5 ? UNDERDOG : -UNDERDOG;
    p += (load[0] ? LOADED : 0) - (load[1] ? LOADED : 0);
    return Math.min(0.95, Math.max(0.05, p));
  }
  const duelOdds = (s) => odds(s, s.duel.a, s.duel.d, s.duel.edge, s.duel.load);
  const maxRaise = (s) => Math.max(0, Math.min(RAISE, CAP - s.duel.d, s.players[s.duel.def].bank));

  function defend(s, n = 0, load = false) {
    const d = s.duel;
    need(d && d.stage === 'defend' && (n === 0 || whole(n, maxRaise(s))), 'So geht die Verteidigung nicht');
    s.players[d.def].bank -= n; s.hexes[d.k].chips += n; d.d += n; d.raise = n;
    if (load) spend(s, d.def, 'load', 1);
    d.stage = 'spin';
    return n ? [{ t: 'raise', i: d.def, k: d.k, n }] : [];
  }
  function spin(s, rng = Math.random) {
    const d = s.duel; need(d && d.stage === 'spin', 'Nichts zu drehen');
    d.u = rng(); d.attWins = d.u < duelOdds(s);
    const side = d.attWins ? 1 : 0, loser = side ? d.def : d.att;
    d.stage = s.players[loser].cards.includes('again') && !d.again[side] ? 'again' : 'settle';
    return d;
  }
  function again(s, yes) {
    const d = s.duel; need(d && d.stage === 'again', 'Kein zweiter Versuch');
    const side = d.attWins ? 1 : 0;
    if (yes) { spend(s, side ? d.def : d.att, 'again', side); d.stage = 'spin'; } else d.stage = 'settle';
  }
  /** Von den verlorenen Chips bekommt der Sieger die Hälfte, der Rest ist weg. */
  function settle(s, rng = Math.random) {
    const d = s.duel; need(d && d.stage === 'settle', 'Das Duell läuft noch');
    const h = s.hexes[d.k], lost = d.attWins ? d.d : d.a, prize = Math.floor(lost / 2), win = d.attWins ? d.att : d.def, lose = d.attWins ? d.def : d.att, ev = [];
    s.duel = null; s.players[win].won++; s.players[lose].lost++;
    ev.push({ t: 'duel', k: d.k, win, lose, taken: d.attWins, lost, prize });
    if (!d.attWins) { h.chips = d.d + prize; trim(s, d.k); return ev; }
    h.owner = win; h.chips = d.a + prize; trim(s, d.k);
    if (h.kind === 'vault') ev.push(...rob(s, d.k, win, lose));
    else if (!owned(s, lose).length) ev.push(...knockOut(s, win, lose));
    ev.push(...openCrate(s, d.k, rng), ...checkEnd(s));
    return ev;
  }
  /** Tresor geknackt: Es gibt eine feste Beute, und das beste Feld des Opfers wird sein neuer Tresor. */
  function rob(s, k, win, lose) {
    const v = s.players[lose], left = owned(s, lose);
    s.players[win].bank += LOOT; s.players[win].heists++;
    s.hexes[k].kind = 'land';
    const ev = [{ t: 'rob', i: win, from: lose, k, n: LOOT }];
    if (!left.length) return ev.concat(knockOut(s, win, lose));
    const rank = (x) => s.hexes[x].chips + 2 * s.hexes[x].pay + (s.hexes[x].kind === 'mid' ? -99 : 0) - 2 * neighbours(s, x).filter((y) => ![null, lose].includes(s.hexes[y].owner)).length;
    v.home = left.sort((a, b) => rank(b) - rank(a))[0];
    if (v.home !== MID) s.hexes[v.home].kind = 'vault';
    ev.push({ t: 'home', i: lose, k: v.home });
    return ev;
  }
  function knockOut(s, win, lose) {
    const v = s.players[lose], n = v.bank;
    v.out = true; v.bank = 0; v.cards = []; s.players[win].bank += n;
    return [{ t: 'out', i: lose, by: win, n }];
  }

  /** Felder, auf die eine Trickkarte passt; für Karten ohne Ziel eine leere Liste. */
  function cardTargets(s, id, p = s.cur) {
    const all = Object.keys(s.hexes), h = (k) => s.hexes[k], foe = (k) => h(k).owner !== null && h(k).owner !== p;
    if (id === 'bribe') return all.filter((k) => foe(k) && h(k).chips <= 3 && ['land', 'mid'].includes(h(k).kind) && borders(s, k, p));
    if (id === 'ball') return all.filter((k) => foe(k) && h(k).chips > 1);
    if (id === 'vein') return all.filter((k) => h(k).owner === p && h(k).pay < 5);
    if (id === 'alarm') return all.filter((k) => h(k).owner === p && h(k).kind === 'land');
    return [];
  }
  function canPlay(s, id) {
    if (!idle(s) || !me(s).cards.includes(id) || CARDS[id].duel) return false;
    if (id === 'thief') return s.players.some((p, i) => i !== s.cur && p.bank > 0);
    return !CARDS[id].aim || cardTargets(s, id).length > 0;
  }
  function play(s, id, k, rng = Math.random) {
    need(canPlay(s, id) && (!CARDS[id].aim || cardTargets(s, id).includes(k)), 'Diese Karte geht hier nicht');
    spend(s, s.cur, id);
    const h = s.hexes[k], ev = [{ t: 'card', i: s.cur, id, k }];
    if (id === 'bribe') {
      const from = h.owner; h.owner = s.cur; ev.push({ t: 'bribe', k, i: s.cur, from });
      if (!owned(s, from).length) ev.push(...knockOut(s, s.cur, from));
      ev.push(...openCrate(s, k, rng), ...checkEnd(s));
    }
    if (id === 'ball') { const n = Math.floor(h.chips / 2); h.chips -= n; ev.push({ t: 'ball', k, n }); }
    if (id === 'vein') { h.pay++; ev.push({ t: 'vein', k }); }
    if (id === 'alarm') { h.kind = 'bunker'; ev.push({ t: 'alarm', k }); }
    if (id === 'shift') s.moves += 2;
    if (id === 'thief') s.players.forEach((p, i) => { const n = i === s.cur ? 0 : Math.min(3, p.bank); if (n) { p.bank -= n; me(s).bank += n; ev.push({ t: 'steal', i: s.cur, from: i, n }); } });
    return ev;
  }

  /** Auszahlung, und wer die Mitte hält, zieht am Automaten. */
  function startTurn(s, rng) {
    const p = me(s), n = income(s, s.cur), ev = [{ t: 'turn', i: s.cur }];
    const fits = Math.max(0, Math.min(n, BANK - p.bank));
    /* Zu zweit wäre der erste Zug ein Vorteil, deshalb darf man da nur einmal setzen. */
    s.moves = MOVES + (s.house === 'shift' ? 1 : 0) - (s.turns === 1 && s.n === 2 ? 2 : 0); p.bank += fits;
    ev.push({ t: 'income', i: s.cur, n: fits, spill: n - fits });
    if (s.hexes[MID].owner === s.cur) {
      const won = rng() < PULL, n = s.pot;
      ev.push({ t: 'pull', i: s.cur, won, n });
      if (won) { p.bank += n; p.pots++; s.pot = POT; }
    }
    return ev;
  }
  function dropCrates(s, rng) {
    const ev = [], all = Object.keys(s.hexes), l = all.filter((k) => s.hexes[k].kind !== 'vault' && !s.hexes[k].crate);
    let room = (s.house === 'crates' ? 6 : 3) - all.filter((k) => s.hexes[k].crate).length;
    for (let i = s.house === 'crates' ? 3 : 1; i > 0 && room > 0 && l.length; i--, room--) {
      const free = l.filter((k) => s.hexes[k].owner === null), from = free.length ? free : l, k = from[Math.floor(rng() * from.length)];
      l.splice(l.indexOf(k), 1); s.hexes[k].crate = true; ev.push({ t: 'drop', k });
    }
    return ev;
  }
  /** Der Letzte bekommt jede Runde eine Trickkarte, wenn er noch Platz auf der Hand hat. */
  function comfort(s, rng) {
    const i = ranking(s).filter((x) => !s.players[x].out).pop(), p = s.players[i];
    if (p.cards.length >= HAND) return [];
    const card = drawCard(rng); p.cards.push(card);
    return [{ t: 'comfort', i, card }];
  }
  function endTurn(s, rng = Math.random) {
    need(idle(s), 'Erst das Duell fertig spielen');
    let ev = [];
    do {
      if (!s.order.length) {
        if (s.round === s.rounds) return finish(s);
        s.round++; s.pot += s.house === 'pot' ? 7 : POT_GROWTH;
        /* In der letzten Runde fängt der Reichste an, und der Ärmste hat das letzte Wort. */
        s.order = s.round === s.rounds ? ranking(s) : s.players.map((_, i) => (s.first + i) % s.n);
        ev = [{ t: 'round', n: s.round }, ...dropCrates(s, rng), ...comfort(s, rng)];
      }
      s.cur = s.order.shift();
    } while (me(s).out);
    s.turns++;
    return ev.concat(startTurn(s, rng));
  }
  /** Früher Schluss: nur noch einer übrig, oder nur noch Bots. */
  function checkEnd(s) {
    const alive = s.players.filter((p) => !p.out);
    return alive.length === 1 || (s.players.some((p) => !p.bot) && alive.every((p) => p.bot)) ? finish(s) : [];
  }
  /** Am Ende gehört der Jackpot dem, der die Mitte hält. Es gewinnt das größte Vermögen, bei Gleichstand das größere Land. */
  function finish(s) {
    const o = s.hexes[MID].owner, ev = [];
    if (o !== null && s.pot) { s.players[o].bank += s.pot; ev.push({ t: 'final', i: o, n: s.pot }); s.end = s.pot; s.pot = 0; }
    s.over = true; s.winner = ranking(s)[0];
    ev.push({ t: 'over', i: s.winner });
    return ev;
  }
  function ranking(s) {
    const v = s.players.map((p, i) => [p.out ? -1 : worth(s, i), owned(s, i).length, (i - s.first + s.n) % s.n]);
    return v.map((_, i) => i).sort((a, b) => v[b][0] - v[a][0] || v[b][1] - v[a][1] || v[b][2] - v[a][2]);
  }

  const api = {
    CAP, BANK, LOOT, ROUNDS, START, MOVES, RAISE, HAND, LAND, EDGE, CARDS, HOUSE, MID, PULL, newGame, clone, me, neighbours, owned, linked, income, worth, idle, targets, maxStake,
    place, attack, odds, duelOdds, maxRaise, defend, spin, again, settle, cardTargets, canPlay, play, endTurn, ranking, borders,
  };
  if (typeof module !== 'undefined') module.exports = api; else root.Rules = api;
})(typeof window === 'undefined' ? globalThis : window);
