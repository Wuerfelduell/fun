/* Dice Siege, der Bot. next(g) sagt, was die Burg am Zug als Nächstes tut:
   { do: 'target', i } | { do: 'roll', hold: [bool] } | { do: 'bank' } | { do: 'gamble', what } | { do: 'buy', k } | { do: 'end' }
   Er sieht nur, was auch Menschen sehen. g.brain stellt ihn ein: 'easy', 'normal' oder 'hard'. */
{
  const R = typeof module !== 'undefined' ? require('./rules.js') : window.Rules;
  const KILL = 25, CAUTION = 0.35, FACE = ['sword', 'shield', 'coin'];
  /* slip: so oft handelt er aus dem Bauch heraus; deep: denkt alle übrigen Würfe zu Ende */
  const BRAINS = { easy: { slip: 0.45 }, normal: { slip: 0.15 }, hard: { slip: 0, deep: true } };
  const brain = (g) => BRAINS[g.brain] || BRAINS.normal;

  /** Wie dringend braucht die geschützte Burg Rüstung? Im Duell gegen den Drachen zählt, was er angesagt hat. */
  function shieldWorth(g, n) {
    const a = g.players[g.ally], room = Math.min(n, R.MAX_ARMOR - a.armor), b = R.boss(g);
    if (!b) return room * 0.8;
    const due = b.plans.reduce((t, p) => t + (p.do === 'sweep' || (p.do === 'fire' && p.i === g.ally) ? p.n : 0), 0) - a.armor, now = Math.max(0, Math.min(room, due));
    return now * (a.hp <= due + 3 ? 2 : 1.05) + (room - now) * 0.45;
  }
  /** Was ist ein Wurf wert, in Lebenspunkten gerechnet? */
  function worth(g, c, mult, left = g.rolls) {
    const y = R.yields(g, c, left), t = g.players[g.target], sw = y.sword * (mult.sword ?? 1), sh = y.shield * (mult.shield ?? 1), co = y.coin * (mult.coin ?? 1);
    const broken = Math.min(t.armor, sw), dealt = Math.min(t.hp, sw - broken);
    return dealt + broken * 0.7 + shieldWorth(g, sh) + co * 0.95 + (dealt >= t.hp ? KILL : 0);
  }

  const FACT = [1]; for (let i = 1; i <= 10; i++) FACT[i] = FACT[i - 1] * i;
  const DROPS = [1, 2, 3, 4, 5, 6, 7].map((set) => FACE.filter((f, j) => set >> j & 1));
  /** Erwarteter Wert, wenn die Würfel mit den Seiten in drop noch einmal rollen. rolls > 0: danach darf er noch weiterwürfeln. */
  function reroll(g, c, drop, rolls, memo) {
    const keep = { ...c }; let k = 0;
    for (const f of drop) { k += keep[f]; keep[f] = 0; }
    if (!k) return -Infinity;
    const bust = R.bust(g), hurt = g.event === 'curse' ? 5.5 : 2.5, lost = -hurt - (R.me(g).hp <= Math.floor(hurt) ? KILL : 0);
    let sum = 0;
    for (let s = 0; s <= k; s++) for (let h = 0; s + h <= k; h++) for (let m = 0; s + h + m <= k; m++) {
      const x = k - s - h - m; // Totenköpfe
      const pr = FACT[k] / (FACT[s] * FACT[h] * FACT[m] * FACT[x]) * 2 ** (s + m) / 6 ** k;
      sum += pr * (c.skull + x >= bust ? lost : value(g, { sword: keep.sword + s, shield: keep.shield + h, coin: keep.coin + m, skull: c.skull + x }, rolls, memo));
    }
    return sum;
  }
  function value(g, c, rolls, memo) {
    const now = worth(g, c, {}, rolls);
    if (!rolls) return now;
    const id = `${c.sword},${c.shield},${c.coin},${rolls}`;
    if (memo.has(id)) return memo.get(id);
    const v = Math.max(now, ...DROPS.map((d) => reroll(g, c, d, rolls - 1, memo))); memo.set(id, v);
    return v;
  }

  /** Billigster Weg, Burg oder Drachen i jetzt im Markt zu Fall zu bringen: erster Einkauf oder null. */
  function finisher(g, i) {
    const t = g.players[i], purse = R.me(g).gold, price = (k) => R.cost(g, k); let best = null;
    for (const sab of t.armor > 0 ? [0, 1] : [0]) for (let b = 0; b * price('ballista') <= purse; b++) {
      const wall = sab ? 0 : t.armor, left = t.hp - 4 * b, a = left > 0 ? Math.ceil((left + wall) / 2) : 0;
      const sum = sab * price('sabotage') + b * price('ballista') + a * price('arrows');
      if (sum <= purse && (!best || sum < best.sum)) best = { sum, k: sab ? 'sabotage' : b ? 'ballista' : 'arrows' };
    }
    return best;
  }

  /** Ziel: wer gleich fällt, sonst wer gerade am stärksten dasteht. Menschen und Bots zählen gleich. */
  function chooseTarget(g) {
    if (R.boss(g)) return needy(g);
    const foes = R.alive(g).filter((i) => i !== g.cur), reach = R.me(g).dice * 0.55 + R.me(g).gold;
    const score = foes.map((i) => { const p = g.players[i]; return p.hp + p.armor <= reach ? 200 - p.hp - p.armor : p.hp + p.armor * 0.7 + p.dice * 2 + p.gold * 0.2 + g.rng() * 6; });
    return foes[score.indexOf(Math.max(...score))];
  }
  /** Gegen den Drachen: die Burg, die gerade am dringendsten Schutz braucht. */
  function needy(g) {
    const l = R.alive(g), risk = (i) => { const a = g.players[i], due = R.threat(g, i); return (a.hp - due) + a.armor * 0.3 - (due ? 6 : 0) - (i === g.cur ? 1 : 0); };
    return l.reduce((a, b) => (risk(b) < risk(a) ? b : a));
  }

  function shop(g) {
    const p = R.me(g), t = g.players[g.target], b = R.boss(g), can = (k) => R.canBuy(g, k);
    if (b) { const f = finisher(g, g.n); if (f && can(f.k)) return { do: 'buy', k: f.k }; }
    else { // wer jetzt zu Fall zu bringen ist: am liebsten das aktuelle Ziel, sonst irgendeine
      const l = R.alive(g).filter((i) => i !== g.cur && finisher(g, i));
      if (l.includes(g.target)) return { do: 'buy', k: finisher(g, g.target).k };
      if (l.length) return { do: 'target', i: l[Math.floor(g.rng() * l.length)] };
    }
    if (b) { // Erst retten, wen der Drache gleich trifft
      const a = g.players[g.ally], due = R.threat(g, g.ally);
      if (due > 0 && a.hp <= due) { if (!b.plans.some((q) => q.do === 'bite') && can('wall')) return { do: 'buy', k: 'wall' }; if (can('repair')) return { do: 'buy', k: 'repair' }; }
      if (p.dice < 7 && g.round < 8 && can('die')) return { do: 'buy', k: 'die' };
      if (p.dice < 6 && g.round <= 3) return { do: 'end' };
      if (a.hp < a.max * 0.45 && can('repair')) return { do: 'buy', k: 'repair' };
    }
    const scared = p.hp <= g.maxHp / 3 && g.rng() < CAUTION;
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
    const B = brain(g), slip = () => g.rng() < B.slip;
    if (g.phase === 'shop') {
      const good = shop(g);
      if (good.do !== 'buy' || !slip()) return good;
      const l = Object.keys(R.COST).filter((k) => R.canBuy(g, k)); // irgendwas kaufen, oder gar nichts
      return g.rng() < 0.4 || !l.length ? { do: 'end' } : { do: 'buy', k: l[Math.floor(g.rng() * l.length)] };
    }
    if (R.fresh(g)) {
      if (g.aimed !== g.turns) { // einmal je Zug zielen
        g.aimed = g.turns;
        const i = chooseTarget(g);
        if (i !== (R.boss(g) ? g.ally : g.target)) return { do: 'target', i };
      }
      return { do: 'roll', hold: g.dice.map(() => false) };
    }
    const c = R.counts(g), now = worth(g, c, {});
    if (g.rolls > 0) {
      if (slip()) return g.rng() < 0.5 && g.dice.some((d) => d.f === 'coin' || d.f === 'shield') ? { do: 'roll', hold: g.dice.map((d) => d.f === 'sword') } : { do: 'bank' };
      let best = null; const memo = new Map();
      for (const drop of DROPS) { const v = reroll(g, c, drop, B.deep ? g.rolls - 1 : 0, memo); if (!best || v > best.v) best = { v, drop }; }
      if (best.v > now + 0.05) return { do: 'roll', hold: g.dice.map((d) => d.f !== 'skull' && !best.drop.includes(d.f)) };
    }
    // Doppelt oder nichts: wenn es sich rechnet, und ab und zu aus Spaß am Zocken.
    let bet = null; const q = R.luck(g);
    for (const what of [...FACE, 'all']) if (R.canGamble(g, what)) {
      const all = (m) => (what === 'all' ? { sword: m, shield: m, coin: m } : { [what]: m }), v = worth(g, c, all(2)) * q + worth(g, c, all(0)) * (1 - q);
      if (!bet || v > bet.v) bet = { v, what };
    }
    if (bet && (bet.v > now + 0.5 || (bet.v >= now - 0.3 && g.rng() < 0.15))) return { do: 'gamble', what: bet.what };
    return { do: 'bank' };
  }

  const api = { next, chooseTarget, BRAINS };
  if (typeof module !== 'undefined') module.exports = api; else window.Bot = api;
}
