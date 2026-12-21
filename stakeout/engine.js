/* Stakeout rules engine. No DOM: runs in the browser and in Node. */
(function (root) {
  'use strict';
  const RADIUS = 3;
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  const RULES = {
    actions: 3, firstTurnActions: 2, cap: 10, startBank: 8, startVault: 6,
    edge: { normal: 1, shield: 4, vault: 10, jackpot: 1 },
    loadedBonus: 0.2, jackpotStart: 10, jackpotGrowth: 1, jackpotOdds: 1 / 3,
    landWorth: 3,
    bets: [{ mult: 2, p: 0.48 }, { mult: 3, p: 0.32 }, { mult: 6, p: 0.16 }],
  };
  const key = (q, r) => q + ',' + r;
  const other = (p) => 1 - p;

  function neighbours(s, k) {
    const h = s.hexes[k];
    return DIRS.map(([dq, dr]) => key(h.q + dq, h.r + dr)).filter((n) => s.hexes[n]);
  }

  /* Every map is point-symmetric, so neither side gets better land. */
  function makeMap(rng) {
    for (;;) {
      const hexes = {}, half = [];
      for (let q = -RADIUS; q <= RADIUS; q++) for (let r = -RADIUS; r <= RADIUS; r++) {
        if (Math.abs(q + r) > RADIUS) continue;
        hexes[key(q, r)] = { q, r, kind: 'normal', pay: 1, owner: null, chips: 0 };
        if (q < 0 || (q === 0 && r < 0)) half.push([q, r]);
      }
      Object.assign(hexes['0,0'], { kind: 'jackpot', pay: 2 });
      Object.assign(hexes[key(-RADIUS, 0)], { kind: 'vault', pay: 3, home: 0 });
      Object.assign(hexes[key(RADIUS, 0)], { kind: 'vault', pay: 3, home: 1 });
      const dist = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[0] + a[1] - b[0] - b[1]));
      const pool = half.filter(([q, r]) => !(q === -RADIUS && r === 0));
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const both = ([q, r], fn) => { fn(key(q, r)); fn(key(-q, -r)); };
      let pits = 2;
      const land = [];
      for (const c of pool) {
        if (pits && dist(c, [0, 0]) > 1 && dist(c, [-RADIUS, 0]) > 1) { both(c, (k) => delete hexes[k]); pits--; } else land.push(c);
      }
      land.forEach((c, i) => both(c, (k) => {
        if (i < 3) hexes[k].pay = 3; else if (i < 7) hexes[k].pay = 2;
        if (i === 7) hexes[k].kind = 'shield';
      }));
      const seen = new Set(['0,0']), queue = ['0,0'];
      while (queue.length) for (const n of neighbours({ hexes }, queue.pop())) if (!seen.has(n)) { seen.add(n); queue.push(n); }
      if (seen.size === Object.keys(hexes).length) return hexes;
    }
  }

  function newGame(opts = {}) {
    const rng = opts.rng || Math.random;
    const s = {
      hexes: makeMap(rng), rounds: opts.rounds || 10, round: 1, turn: 0, starter: 0,
      actions: RULES.firstTurnActions, betUsed: false, jackpot: RULES.jackpotStart, showdown: null, winner: null, how: null,
      players: [0, 1].map(() => ({ bank: RULES.startBank, loaded: true, respin: true })),
    };
    s.starter = s.turn = rng() < 0.5 ? 0 : 1;
    for (const h of Object.values(s.hexes)) if (h.kind === 'vault') { h.owner = h.home; h.chips = RULES.startVault; }
    s.players[s.turn].bank += income(s, s.turn);
    return s;
  }

  const owned = (s, p) => Object.keys(s.hexes).filter((k) => s.hexes[k].owner === p);
  const income = (s, p) => owned(s, p).reduce((t, k) => t + s.hexes[k].pay, 0);
  const boardChips = (s, p) => owned(s, p).reduce((t, k) => t + s.hexes[k].chips, 0);
  const worth = (s, p) => s.players[p].bank + boardChips(s, p) + RULES.landWorth * income(s, p);
  const idle = (s) => s.winner === null && !s.showdown;
  const need = (ok, msg) => { if (!ok) throw new Error(msg); };
  const whole = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;

  const room = (s, k) => Math.max(0, RULES.cap - s.hexes[k].chips);
  /* A tile holds at most `cap` chips; anything above that goes home to the bank. */
  function trim(s, k) {
    const h = s.hexes[k], over = h.chips - RULES.cap;
    if (over > 0) { h.chips -= over; s.players[h.owner].bank += over; }
  }

  function deploy(s, k, n) {
    const me = s.players[s.turn], h = s.hexes[k];
    need(idle(s) && s.actions > 0 && h && h.owner === s.turn && whole(n, Math.min(me.bank, room(s, k))), 'Illegal deploy');
    me.bank -= n; h.chips += n; s.actions--;
  }

  /* Moves onto free or friendly land resolve at once; enemy land opens a showdown. */
  function move(s, from, to, n, loaded) {
    const a = s.hexes[from], b = s.hexes[to];
    need(idle(s) && s.actions > 0 && a && b && a.owner === s.turn && whole(n, a.chips - 1) && neighbours(s, from).includes(to), 'Illegal move');
    if (b.owner === s.turn) need(n <= room(s, to), 'That tile is full');
    a.chips -= n; s.actions--;
    if (b.owner === null || b.owner === s.turn) { b.owner = s.turn; b.chips += n; return 'moved'; }
    s.showdown = { from, to, att: s.turn, def: other(s.turn), a: n, d: b.chips, edge: RULES.edge[b.kind], raise: 0, loaded: [false, false], stage: 'defend', u: null, attWins: null };
    b.chips = 0;
    if (loaded) playLoaded(s, s.turn);
    return 'showdown';
  }

  function playLoaded(s, p) {
    if (!s.players[p].loaded) return;
    s.players[p].loaded = false; s.showdown.loaded[p] = true;
  }

  function odds(a, d, edge, attLoaded, defLoaded) {
    let p = a / (a + d + edge);
    if (attLoaded) p += RULES.loadedBonus;
    if (defLoaded) p -= RULES.loadedBonus;
    return Math.min(0.95, Math.max(0.05, p));
  }
  const showdownOdds = (sd) => odds(sd.a, sd.d, sd.edge, sd.loaded[sd.att], sd.loaded[sd.def]);
  const foldCost = (n) => Math.ceil(n / 4);

  const cashOut = (s) => Math.min(s.jackpot, RULES.landWorth * s.hexes[s.showdown.to].pay);

  function defend(s, choice, n, loaded) {
    const sd = s.showdown;
    need(sd && sd.stage === 'defend', 'Nothing to defend');
    const b = s.hexes[sd.to], me = s.players[sd.def];
    if (choice === 'fold') {
      need(b.kind !== 'vault', 'You cannot fold your vault');
      /* Cashing out: your stake goes home and the jackpot buys the land off you. */
      const paid = cashOut(s);
      s.jackpot -= paid; me.bank += sd.d + paid; b.owner = sd.att; b.chips = sd.a;
      s.showdown = null; return;
    }
    if (choice === 'raise') { need(whole(n, Math.min(me.bank, sd.a)), 'Illegal raise'); me.bank -= n; sd.d += n; sd.raise = n; }
    if (loaded) playLoaded(s, sd.def);
    sd.stage = choice === 'raise' ? 'answer' : 'spin';
  }

  function answer(s, choice, loaded) {
    const sd = s.showdown;
    need(sd && sd.stage === 'answer', 'Nothing to answer');
    const me = s.players[sd.att];
    if (choice === 'fold') {
      const cost = foldCost(sd.a);
      s.hexes[sd.from].chips += sd.a - cost; s.hexes[sd.to].chips = sd.d + cost; trim(s, sd.to); trim(s, sd.from);
      s.showdown = null; return;
    }
    if (choice === 'match') { need(me.bank >= sd.raise, 'Cannot match'); me.bank -= sd.raise; sd.a += sd.raise; }
    if (loaded) playLoaded(s, sd.att);
    sd.stage = 'spin';
  }

  function spin(s, rng = Math.random) {
    const sd = s.showdown;
    need(sd && sd.stage === 'spin', 'Nothing to spin');
    sd.u = rng(); sd.attWins = sd.u < showdownOdds(sd);
    const loser = sd.attWins ? sd.def : sd.att;
    sd.stage = s.players[loser].respin ? 'respin' : 'settle';
    sd.loser = loser;
  }

  function respin(s, yes) {
    const sd = s.showdown;
    need(sd && sd.stage === 'respin', 'No re-spin on offer');
    if (yes) { s.players[sd.loser].respin = false; sd.stage = 'spin'; } else sd.stage = 'settle';
  }

  /* Table stakes: the loser pays at most what the winner put in, and the rest goes home.
     Half of what is paid (rounded down) goes to the winner, half feeds the jackpot. */
  function settle(s) {
    const sd = s.showdown;
    need(sd && sd.stage === 'settle', 'Nothing to settle');
    const b = s.hexes[sd.to], won = sd.attWins ? sd.a : sd.d, put = sd.attWins ? sd.d : sd.a;
    const lost = Math.min(won, put), prize = Math.floor(lost / 2);
    s.players[sd.loser].bank += put - lost;
    s.jackpot += lost - prize;
    b.chips = won + prize;
    if (sd.attWins) b.owner = sd.att;
    trim(s, sd.to);
    s.showdown = null;
    if (sd.attWins && b.kind === 'vault') { s.winner = sd.att; s.how = 'vault'; }
    return { lost, prize, home: put - lost };
  }

  function bet(s, i, n, rng = Math.random) {
    const me = s.players[s.turn], b = RULES.bets[i];
    need(idle(s) && !s.betUsed && b && whole(n, me.bank), 'Illegal bet');
    s.betUsed = true; me.bank -= n;
    const u = rng(), won = u < b.p;
    if (won) me.bank += n * b.mult; else s.jackpot += n;
    return { u, won, amount: won ? n * b.mult : n };
  }

  /* Ends the turn, pays the next player and returns what happened. */
  function endTurn(s, rng = Math.random) {
    need(idle(s), 'Finish the showdown first');
    const next = other(s.turn);
    if (next === s.starter) {
      if (s.round === s.rounds) {
        const a = worth(s, 0), b = worth(s, 1);
        if (a !== b) { s.winner = a > b ? 0 : 1; s.how = 'worth'; return { over: true }; }
        const u = rng(); s.winner = u < 0.5 ? 0 : 1; s.how = 'tiebreak';
        return { over: true, u };
      }
      s.round++; s.jackpot += RULES.jackpotGrowth;
    }
    s.turn = next; s.actions = RULES.actions; s.betUsed = false;
    const paid = income(s, next); s.players[next].bank += paid;
    const out = { paid };
    if (s.hexes['0,0'].owner === next) {
      const u = rng(), won = u < RULES.jackpotOdds;
      out.pull = { u, won, amount: s.jackpot };
      if (won) { s.players[next].bank += s.jackpot; s.jackpot = RULES.jackpotStart; }
    }
    return out;
  }

  const api = { RULES, newGame, neighbours, owned, income, boardChips, worth, room, deploy, move, odds, showdownOdds, foldCost, cashOut, defend, answer, spin, respin, settle, bet, endTurn, other };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(typeof window === 'undefined' ? globalThis : window);
