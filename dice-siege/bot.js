/* Dice Siege, der Bot. next(g) sagt, was die Burg am Zug als Nächstes tut:
   { do: 'target', i } | { do: 'roll', hold: [bool] } | { do: 'bank' } | { do: 'gamble', what } | { do: 'buy', k } | { do: 'end' }
   Er sieht nur, was auch Menschen sehen. */
{
  const R = typeof module !== 'undefined' ? require('./rules.js') : window.Rules;
  const KILL = 25, CAUTION = 0.35, FACE = ['sword', 'shield', 'coin'];

  /** Was ist ein Wurf wert, in Lebenspunkten gerechnet? */
  function worth(g, c, mult) {
    const p = R.me(g), t = g.players[g.target], sw = c.sword * (mult.sword ?? 1), sh = c.shield * (mult.shield ?? 1), co = c.coin * (mult.coin ?? 1);
    const broken = Math.min(t.armor, sw), dealt = Math.min(t.hp, sw - broken);
    return dealt + broken * 0.7 + Math.min(sh, R.MAX_ARMOR - p.armor) * 0.8 + co * 0.95 + (dealt >= t.hp ? KILL : 0);
  }

  /** Erwarteter Wert, wenn die Würfel mit den Seiten in drop noch einmal rollen (einen Wurf weit vorausgeschaut). */
  const FACT = [1]; for (let i = 1; i <= 10; i++) FACT[i] = FACT[i - 1] * i;
  function reroll(g, c, drop) {
    const keep = { ...c }; let k = 0;
    for (const f of drop) { k += keep[f]; keep[f] = 0; }
    if (!k) return -Infinity;
    const bust = R.bustAt(g.dice.length), hurt = -2.5 - (R.me(g).hp <= 2 ? KILL : 0);
    let sum = 0;
    for (let s = 0; s <= k; s++) for (let h = 0; s + h <= k; h++) for (let m = 0; s + h + m <= k; m++) {
      const x = k - s - h - m; // Totenköpfe
      const pr = FACT[k] / (FACT[s] * FACT[h] * FACT[m] * FACT[x]) * 2 ** (s + m) / 6 ** k;
      sum += pr * (c.skull + x >= bust ? hurt : worth(g, { sword: keep.sword + s, shield: keep.shield + h, coin: keep.coin + m }, {}));
    }
    return sum;
  }

  /** Billigster Weg, die Burg i jetzt im Markt zu Fall zu bringen: erster Einkauf oder null. */
  function finisher(g, i) {
    const t = g.players[i], purse = R.me(g).gold; let best = null;
    for (const sab of t.armor > 0 ? [0, 1] : [0]) for (let b = 0; b * 5 <= purse; b++) {
      const wall = sab ? 0 : t.armor, left = t.hp - 4 * b, a = left > 0 ? Math.ceil((left + wall) / 2) : 0;
      const cost = sab * R.COST.sabotage + b * R.COST.ballista + a * R.COST.arrows;
      if (cost <= purse && (!best || cost < best.cost)) best = { cost, k: sab ? 'sabotage' : b ? 'ballista' : 'arrows' };
    }
    return best;
  }

  /** Ziel: wer gleich fällt, sonst wer gerade am stärksten dasteht. Menschen und Bots zählen gleich. */
  function chooseTarget(g) {
    const foes = R.alive(g).filter((i) => i !== g.cur), reach = R.me(g).dice * 0.55 + R.me(g).gold;
    const score = foes.map((i) => { const p = g.players[i]; return p.hp + p.armor <= reach ? 200 - p.hp - p.armor : p.hp + p.armor * 0.7 + p.dice * 2 + p.gold * 0.2 + g.rng() * 6; });
    return foes[score.indexOf(Math.max(...score))];
  }

  function shop(g) {
    const p = R.me(g), t = g.players[g.target], scared = p.hp <= g.maxHp / 3 && g.rng() < CAUTION;
    for (const i of R.alive(g)) if (i !== g.cur) { const f = finisher(g, i); if (f) return i === g.target ? { do: 'buy', k: f.k } : { do: 'target', i }; }
    const can = (k) => R.canBuy(g, k);
    if (!scared && p.dice < 7 && can('die')) return { do: 'buy', k: 'die' };
    if (!scared && p.dice < 6 && g.round <= 4) return { do: 'end' }; // auf den nächsten Würfel sparen
    if (scared && p.armor < 4 && can('wall')) return { do: 'buy', k: 'wall' };
    if (scared && can('repair')) return { do: 'buy', k: 'repair' };
    if (t.armor >= 3 && can('ballista')) return { do: 'buy', k: 'ballista' };
    if (t.armor <= 1 && can('arrows')) return { do: 'buy', k: 'arrows' };
    if (p.gold >= 6 && can('wheel') && g.rng() < 0.4) return { do: 'buy', k: 'wheel' };
    if (can('ballista')) return { do: 'buy', k: 'ballista' };
    if (can('wall') && p.armor < 4) return { do: 'buy', k: 'wall' };
    return { do: 'end' };
  }

  function next(g) {
    if (g.phase === 'shop') return shop(g);
    if (g.rolls === R.ROLLS) {
      if (g.aimed !== g.turns) { // einmal je Zug zielen
        g.aimed = g.turns;
        const i = chooseTarget(g);
        if (i !== g.target) return { do: 'target', i };
      }
      return { do: 'roll', hold: g.dice.map(() => false) };
    }
    const c = R.counts(g), now = worth(g, c, {});
    if (g.rolls > 0) {
      let best = null;
      for (let set = 1; set < 8; set++) {
        const drop = FACE.filter((f, j) => set >> j & 1), v = reroll(g, c, drop);
        if (!best || v > best.v) best = { v, drop };
      }
      if (best.v > now + 0.05) return { do: 'roll', hold: g.dice.map((d) => d.f !== 'skull' && !best.drop.includes(d.f)) };
    }
    // Doppelt oder nichts: wenn es sich rechnet, und ab und zu aus Spaß am Zocken.
    let bet = null;
    for (const what of [...FACE, 'all']) if (R.canGamble(g, what)) {
      const all = (m) => (what === 'all' ? { sword: m, shield: m, coin: m } : { [what]: m }), v = (worth(g, c, all(2)) + worth(g, c, all(0))) / 2;
      if (!bet || v > bet.v) bet = { v, what };
    }
    if (bet && (bet.v > now + 0.5 || (bet.v >= now - 0.3 && g.rng() < 0.15))) return { do: 'gamble', what: bet.what };
    return { do: 'bank' };
  }

  const api = { next, chooseTarget };
  if (typeof module !== 'undefined') module.exports = api; else window.Bot = api;
}
