/* Stakeout, der Bot. Er probiert jeden möglichen Schritt an einer Kopie aus und nimmt den, nach dem er am besten dasteht. */
(function (root) {
  'use strict';
  const R = typeof module !== 'undefined' ? require('./rules.js') : root.Rules;
  /* noise: wie sehr er sich verschätzt; blind: so oft übersieht er einen Schritt; tricks: ob er an seine Karten denkt; deep: so viele Schritte denkt er zu Ende */
  const LEVELS = { easy: { noise: 12, blind: 0.6, tricks: 0.3 }, normal: { noise: 3, blind: 0.2, tricks: 0.9 }, hard: { noise: 0, blind: 0, tricks: 1, deep: 6 } };
  const CARD = 4;
  const W = { fear: 0.3, foe: 0.8, chip: 0.92, left: 1, step: 0.1, vault: 18, own: 2 };

  /** Was ein Feld bis zum Schluss noch wert ist. */
  function landValue(s, k, joined, w) {
    const h = s.hexes[k], left = s.rounds - s.round;
    let v = h.pay * (R.LAND + left * w.left * (joined ? 1 : 0.35)) + 0.4 * R.neighbours(s, k).length;
    if (k === R.MID) v += s.pot * Math.min(0.75, 0.3 + (left ? 0.18 * Math.min(2, left) : 0.4));
    return v;
  }
  /** Aussichten eines Spielers: Geld, Land und was ihm davon bald abgenommen werden könnte. */
  function outlook(s, p, w) {
    const pl = s.players[p];
    if (pl.out) return -30;
    const joined = R.linked(s, p);
    let v = pl.bank + pl.cards.length * CARD;
    for (const k of R.owned(s, p)) {
      const h = s.hexes[k], land = landValue(s, k, joined.has(k), w), vault = k === pl.home;
      v += h.chips * w.chip + land;
      const foes = new Set(R.neighbours(s, k).map((x) => s.hexes[x].owner).filter((o) => o !== null && o !== p));
      let worst = 0;
      for (const f of foes) {
        const a = Math.min(R.CAP, s.players[f].bank * 0.7 + 4), d = h.chips + R.EDGE[h.kind] + 0.6 * Math.min(R.RAISE, R.CAP - h.chips, pl.bank);
        worst = Math.max(worst, a / (a + d + 0.5));
      }
      v -= worst * w.fear * (1 + 0.15 * (foes.size - 1)) * (land + h.chips + (vault ? w.vault : 0));
    }
    return v;
  }
  function score(s, p, w = W) {
    if (s.over) return s.winner === p ? 500 : -500;
    const o = s.players.map((_, i) => (i === p ? -1e9 : outlook(s, i, w))), foes = o.filter((_, i) => i !== p);
    return outlook(s, p, w) - w.foe * (0.55 * Math.max(...foes) + 0.45 * foes.reduce((a, b) => a + b, 0) / foes.length);
  }

  const half = () => 0.5;
  /** Mittelwert aus gewonnenem und verlorenem Duell. */
  function afterDuel(s, p, w) {
    const chance = R.duelOdds(s), at = (win) => { const c = R.clone(s); c.duel.attWins = win; c.duel.stage = 'settle'; R.settle(c, half); return score(c, p, w); };
    return chance * at(true) + (1 - chance) * at(false);
  }
  function bestDefence(s, w) {
    const p = s.duel.def, most = R.maxRaise(s), has = s.players[p].cards.includes('load');
    let best = null;
    for (const n of new Set([0, Math.min(3, most), most])) for (const load of has ? [false, true] : [false]) {
      const c = R.clone(s); R.defend(c, n, load);
      const v = afterDuel(c, p, w);
      if (!best || v > best.v + (load ? 1 : 0)) best = { n, load, v };
    }
    return best;
  }

  const level = (s) => LEVELS[s.level] || LEVELS.normal;
  /** Alle möglichen Schritte mit ihrer Bewertung, die besten zuerst. */
  function options(s, L, w, rng) {
    const p = s.cur, mine = R.me(s), list = [];
    const add = (a, v) => { if (rng() >= L.blind) list.push({ ...a, v: v + (rng() - 0.5) * 2 * L.noise }); };
    for (const k of R.targets(s)) {
      const h = s.hexes[k], most = R.maxStake(s, k), foe = h.owner !== null && h.owner !== p;
      const stakes = new Set((foe ? [3, 5, 7, most] : h.owner === p ? [2, 4, most] : [1, 2, 3, 5]).map((n) => Math.min(n, most)));
      for (const n of stakes) {
        if (!foe) { const c = R.clone(s); R.place(c, k, n, half); add({ do: 'place', k, n }, score(c, p, w) - w.step); continue; }
        for (const load of mine.cards.includes('load') && n >= 5 ? [false, true] : [false]) {
          const c = R.clone(s); R.attack(c, k, n, load);
          R.defend(c, L.noise > 5 ? 0 : R.maxRaise(c)); add({ do: 'attack', k, n, load }, afterDuel(c, p, w) - (load ? 1.5 : 0));
        }
      }
    }
    if (rng() < L.tricks) for (const id of new Set(mine.cards)) {
      if (!R.canPlay(s, id)) continue;
      if (id === 'shift') { if (s.moves <= 1 && mine.bank >= 8) list.push({ do: 'card', id, v: score(s, p, w) + 3 }); continue; }
      for (const k of R.CARDS[id].aim ? R.cardTargets(s, id) : [undefined]) { const c = R.clone(s); R.play(c, id, k, half); add({ do: 'card', id, k }, score(c, p, w)); }
    }
    return list.sort((a, b) => b.v - a.v);
  }
  /** Was der nächste Schritt danach noch bringt. */
  function onward(c, p, L, w) {
    const v = score(c, p, w), best = c.over || c.cur !== p ? null : options(c, L, w, half)[0];
    return best ? Math.max(v, best.v) : v;
  }
  function ahead(s, a, L, w) {
    const p = s.cur, c = R.clone(s);
    if (a.do === 'place') { R.place(c, a.k, a.n, half); return onward(c, p, L, w) - w.step; }
    if (a.do === 'card') { R.play(c, a.id, a.k, half); return onward(c, p, L, w); }
    R.attack(c, a.k, a.n, a.load); R.defend(c, R.maxRaise(c));
    const chance = R.duelOdds(c), at = (win) => { const d = R.clone(c); d.duel.attWins = win; d.duel.stage = 'settle'; R.settle(d, half); return onward(d, p, L, w); };
    return chance * at(true) + (1 - chance) * at(false) - (a.load ? 1.5 : 0);
  }
  /** Nächster Schritt: {do:'place'|'attack', k, n, load} | {do:'card', id, k} | {do:'end'} */
  function next(s, rng = Math.random) {
    const L = level(s), w = L.w || W, base = score(s, s.cur, w), list = options(s, L, w, rng);
    if (!list.length || list[0].v - base < 0.25) return { do: 'end' };
    if (!L.deep || s.moves < 2) return list[0];
    return list.slice(0, L.deep).map((a) => ({ ...a, v: ahead(s, a, L, w) })).reduce((a, b) => (b.v > a.v ? b : a));
  }
  function defence(s, rng = Math.random) {
    const L = level(s);
    if (rng() < L.blind) return { n: Math.min(R.maxRaise(s), Math.floor(rng() * 4)), load: false };
    return bestDefence(s, L.w || W);
  }
  /** Lohnt sich ein zweiter Versuch? Bei kleinen Verlusten hebt er die Karte auf, gegen Ende nicht mehr. */
  function again(s) {
    const d = s.duel, h = s.hexes[d.k], lost = d.attWins ? d.d + h.pay * 3 : d.a;
    return h.kind === 'vault' || lost >= 6 || s.round >= s.rounds - 1;
  }

  const api = { next, defence, again, LEVELS, W };
  if (typeof module !== 'undefined') module.exports = api; else root.Bot = api;
})(typeof window === 'undefined' ? globalThis : window);
