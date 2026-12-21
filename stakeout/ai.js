/* Computer opponent: looks one action ahead and weighs each wheel by its odds. */
(function (root) {
  'use strict';
  const E = typeof module !== 'undefined' ? require('./engine.js') : root.Engine;
  const clone = (s) => JSON.parse(JSON.stringify(s));

  function side(s, p) {
    const left = s.rounds - s.round, keys = E.owned(s, p);
    let v = s.players[p].bank * (left ? 0.88 : 1) + s.players[p].loaded * 1.5 + s.players[p].respin * 3;
    const targets = Object.values(s.hexes).filter((h) => h.owner !== p);
    for (const k of keys) {
      const h = s.hexes[k];
      const tile = h.pay * (E.RULES.landWorth + left * 0.8) + (h.kind === 'jackpot' && left ? s.jackpot * 0.35 : 0) + (h.kind === 'vault' ? 250 : 0);
      let threat = 0;
      for (const n of E.neighbours(s, k)) {
        const o = s.hexes[n];
        if (o.owner === E.other(p) && o.chips > 1) threat = Math.max(threat, E.odds(o.chips - 1, h.chips, E.RULES.edge[h.kind]));
      }
      v += h.chips + tile * (1 - 0.45 * threat);
      if (h.chips > 1 && targets.length) {
        const near = Math.min(...targets.map((t) => Math.max(Math.abs(t.q - h.q), Math.abs(t.r - h.r), Math.abs(t.q + t.r - h.q - h.r)) + (t.kind === 'jackpot' ? -0.5 : 0)));
        v -= Math.min(h.chips, 12) * 0.05 * near;
      }
    }
    return v;
  }
  const value = (s, p) => (s.winner !== null ? (s.winner === p ? 1000 : -1000) : side(s, p) - side(s, E.other(p)));

  /* Expected value for p of spinning the current showdown. */
  function spinValue(s, p) {
    const pr = E.showdownOdds(s.showdown), res = [true, false].map((w) => {
      const c = clone(s); c.showdown.stage = 'settle'; c.showdown.attWins = w; c.showdown.loser = w ? c.showdown.def : c.showdown.att; E.settle(c); return value(c, p);
    });
    return pr * res[0] + (1 - pr) * res[1];
  }
  function best(list) {  return list.reduce((a, b) => (b.v > a.v ? b : a)); }
  function attempt(s, p, fn) { const c = clone(s); fn(c); return c.showdown ? spinValue(c, p) : value(c, p); }

  function chooseAnswer(s) {
    const p = s.showdown.att, opts = [];
    const add = (choice, loaded, tax) => opts.push({ choice, loaded, v: attempt(s, p, (c) => E.answer(c, choice, loaded)) - tax });
    add('fold', false, 0); add('stand', false, 0);
    if (s.players[p].bank >= s.showdown.raise) add('match', false, 0);
    if (s.players[p].loaded) add('stand', true, 1);
    return best(opts);
  }
  function chooseDefence(s) {
    const sd = s.showdown, p = sd.def, opts = [];
    const add = (choice, n, loaded, tax) => opts.push({ choice, n, loaded, v: attempt(s, p, (c) => {
      E.defend(c, choice, n, loaded);
      if (choice === 'raise') { const a = chooseAnswer(c); E.answer(c, a.choice, a.loaded); }
    }) - tax });
    if (s.hexes[sd.to].kind !== 'vault') add('fold', 0, false, 0);
    add('call', 0, false, 0);
    if (s.players[p].loaded) add('call', 0, true, 1);
    const max = Math.min(s.players[p].bank, sd.a);
    for (const n of new Set([Math.ceil(max / 2), max])) if (n > 0) add('raise', n, false, 0);
    return best(opts);
  }
  function chooseRespin(s) {
    const sd = s.showdown, tile = s.hexes[sd.to];
    const mine = sd.loser === sd.att ? E.showdownOdds(sd) : 1 - E.showdownOdds(sd);
    return tile.kind === 'vault' || (mine > 0.3 && (sd.a + sd.d >= 9 || tile.pay > 2 || s.round >= s.rounds - 2));
  }

  function chooseAction(s) {
    const p = s.turn, now = value(s, p), opts = [{ type: 'end', v: now + 0.15 }], bank = s.players[p].bank;
    const gap = E.worth(s, E.other(p)) - E.worth(s, p), left = s.rounds - s.round;
    if (!s.betUsed && s.actions === 0 && bank > 0) {
      if (left <= 1 && gap > 4) return { type: 'bet', i: gap > bank * 2 ? 2 : gap > bank ? 1 : 0, n: Math.min(bank, Math.max(1, Math.ceil(gap * 0.7))) };
      if (bank >= 6 && Math.random() < 0.25) return { type: 'bet', i: Math.floor(Math.random() * 2), n: Math.ceil(bank / 4) };
    }
    if (!s.actions) return opts[0];
    for (const k of E.owned(s, p)) {
      const fit = Math.min(bank, E.room(s, k));
      for (const n of new Set([Math.ceil(fit / 2), fit])) if (n > 0) {
        /* A drop is worth making if it sets up a follow-up move. */
        const c = clone(s); E.deploy(c, k, n);
        let v = value(c, p) - 0.3;
        if (c.actions) v = Math.max(v, moves(c, p, k).reduce((m, o) => Math.max(m, o.v), -1e9) - 0.3);
        opts.push({ type: 'deploy', k, n, v });
      }
      opts.push(...moves(s, p, k));
    }
    return best(opts);
  }
  function moves(s, p, k) {
    const out = [], max = s.hexes[k].chips - 1;
    if (max < 1) return out;
    for (const to of E.neighbours(s, k)) for (const n of new Set([1, Math.ceil(max / 2), max])) {
      if (s.hexes[to].owner === p && n > E.room(s, to)) continue;
      const enemy = s.hexes[to].owner === E.other(p);
      for (const loaded of enemy && s.players[p].loaded ? [false, true] : [false]) {
        const c = clone(s); E.move(c, k, to, n, loaded);
        let v;
        if (c.showdown) {
          const d = chooseDefence(c); E.defend(c, d.choice, d.n, d.loaded);
          if (c.showdown && c.showdown.stage === 'answer') { const a = chooseAnswer(c); E.answer(c, a.choice, a.loaded); }
          v = c.showdown ? spinValue(c, p) : value(c, p);
        } else v = value(c, p);
        out.push({ type: 'move', from: k, to, n, loaded, v: v - (loaded ? 1 : 0) });
      }
    }
    return out;
  }
  const api = { chooseAction, chooseDefence, chooseAnswer, chooseRespin };
  if (typeof module !== 'undefined') module.exports = api; else root.AI = api;
})(typeof window === 'undefined' ? globalThis : window);
