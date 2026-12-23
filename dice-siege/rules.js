/* Dice Siege, die Regeln. Ohne Anzeige, damit Spiel und Simulation (test/simulate.js) dieselben benutzen.
   Jede Funktion ändert den Spielstand g und gibt zurück, was dabei passiert ist: eine Liste von Ereignissen. */
{
  const FACES = ['sword', 'sword', 'shield', 'coin', 'coin', 'skull'];
  const COST = { repair: 3, wall: 2, arrows: 2, ballista: 5, sabotage: 4, die: 7, wheel: 3 };
  const MAX_ARMOR = 8, MAX_DICE = 10, START_DICE = 5, ROLLS = 3, BUST_DAMAGE = 2;
  /* Leben je Burg und Startgold je Platz, nach Zahl der Burgen. Beides per Simulation eingestellt:
     Die Reihenfolge soll möglichst egal sein, und zu viert soll es nicht ewig dauern. */
  const HP = { 2: 30, 3: 30, 4: 25 };
  const START_GOLD = { 2: [3, 4], 3: [3, 6, 9], 4: [3, 6, 8, 10] };

  /** So viele Totenköpfe sind eine Pleite: 5 Würfel 3, 6 bis 7 Würfel 4, 8 bis 9 Würfel 5, 10 Würfel 6. */
  const bustAt = (n) => 3 + Math.max(0, Math.floor((n - 4) / 2));

  /** seats: ein Eintrag je Burg, true heißt Bot. */
  function newGame(seats, rng = Math.random) {
    const n = seats.length, hp = HP[n];
    const g = {
      n, rng, maxHp: hp, cur: 0, target: 1, round: 1, turns: 0, phase: 'roll', rolls: ROLLS, dice: [], pending: false, winner: null, over: false,
      players: seats.map((bot, i) => ({ bot: !!bot, hp, armor: 0, gold: START_GOLD[n][i], dice: START_DICE, out: false })),
    };
    startTurn(g, true);
    return g;
  }
  const me = (g) => g.players[g.cur];
  const alive = (g) => g.players.map((p, i) => i).filter((i) => !g.players[i].out);
  function nextAlive(g, i) { for (let k = 1; k <= g.n; k++) { const j = (i + k) % g.n; if (!g.players[j].out) return j; } return i; }

  function startTurn(g, first) {
    const p = me(g), ev = [];
    g.phase = 'roll'; g.rolls = ROLLS; g.pending = false; g.turns++;
    g.dice = Array.from({ length: p.dice }, () => ({ f: null, held: false }));
    if (!first) {
      p.gold++;
      if (g.n > 2) { // Trostgold für die Burg, die allein am wenigsten Leben hat
        const l = alive(g).map((i) => g.players[i].hp), low = Math.min(...l);
        if (p.hp === low && l.filter((x) => x === low).length === 1) { p.gold++; ev.push({ t: 'underdog', i: g.cur }); }
      }
    }
    if (g.target === g.cur || g.players[g.target].out) g.target = nextAlive(g, g.cur);
    return ev;
  }
  function setTarget(g, i) {
    if (g.over || i === g.cur || !g.players[i] || g.players[i].out) return false;
    g.target = i; return true;
  }

  /* ---------- Wirkungen ---------- */
  function hurt(g, i, n, pierce) {
    const p = g.players[i], blocked = pierce ? 0 : Math.min(p.armor, n), dealt = Math.min(p.hp, n - blocked);
    p.armor -= blocked; p.hp -= dealt;
    return { t: 'hurt', i, blocked, n: dealt };
  }
  const heal = (g, i, n) => { const p = g.players[i], a = Math.min(n, g.maxHp - p.hp); p.hp += a; return { t: 'heal', i, n: a }; };
  const armor = (g, i, n) => { const p = g.players[i], a = Math.min(n, MAX_ARMOR - p.armor); p.armor += a; return { t: 'armor', i, n: a }; };
  const gold = (g, i, n) => { g.players[i].gold += n; return { t: 'gold', i, n }; };

  const WHEEL = [
    { id: 'jackpot', fx: (g, a) => [gold(g, a, 8)] },
    { id: 'nothing', fx: () => [] },
    { id: 'fireball', fx: (g, a, b) => [hurt(g, b, 5, true)] },
    { id: 'stone', fx: (g, a) => [armor(g, a, 3)] },
    { id: 'backfire', fx: (g, a) => [hurt(g, a, 3, true)] },
    { id: 'thief', fx: (g, a, b) => { const s = Math.min(3, g.players[b].gold); return [gold(g, b, -s), gold(g, a, s)]; } },
    { id: 'quake', fx: (g) => alive(g).map((i) => hurt(g, i, 3, true)) },
    { id: 'blessing', fx: (g, a) => [heal(g, a, 4)] },
    { id: 'bankrupt', fx: (g, a) => [gold(g, a, -g.players[a].gold)] },
    { id: 'lightning', fx: (g, a, b) => [hurt(g, b, 2, true)] },
    { id: 'lucky', fx: (g, a) => { const p = g.players[a]; if (p.dice >= MAX_DICE) return [gold(g, a, 4)]; p.dice++; return [{ t: 'die', i: a }]; } },
    { id: 'meteor', fx: (g, a, b) => [hurt(g, b, 7, true)] },
  ];

  /** Gefallene Burgen aussortieren und schauen, ob das Spiel vorbei ist. */
  function fallen(g) {
    const ev = [];
    g.players.forEach((p, i) => { if (!p.out && p.hp <= 0) { p.out = true; ev.push({ t: 'fall', i }); } });
    if (!ev.length || g.over) return ev;
    const left = alive(g), humans = g.players.some((p) => !p.bot);
    if (left.length <= 1) { g.over = true; g.winner = left.length ? left[0] : g.cur; }
    else if (humans && left.every((i) => g.players[i].bot)) { g.over = true; g.winner = null; } // nur noch Bots: niemand muss ihnen zusehen
    if (g.over) { g.phase = 'over'; ev.push({ t: 'over', winner: g.winner }); return ev; }
    if (g.players[g.target].out) g.target = nextAlive(g, g.cur);
    if (me(g).out) g.phase = 'shop';
    return ev;
  }

  /* ---------- Würfeln ---------- */
  const counts = (g) => { const c = { sword: 0, shield: 0, coin: 0, skull: 0 }; for (const d of g.dice) if (d.f) c[d.f]++; return c; };
  const loose = (g) => g.dice.filter((d) => !d.held && d.f !== 'skull');
  const canRoll = (g) => g.phase === 'roll' && !g.pending && g.rolls > 0 && loose(g).length > 0;
  const canHold = (g, i) => g.phase === 'roll' && !g.pending && g.rolls > 0 && g.rolls < ROLLS && !!g.dice[i] && g.dice[i].f !== 'skull';
  const canBank = (g) => g.phase === 'roll' && !g.pending && g.rolls < ROLLS;
  const canGamble = (g, what) => { if (!canBank(g)) return false; const c = counts(g); return what === 'all' ? c.sword + c.shield + c.coin > 0 : c[what] > 0; };
  /** Wirft alle losen Würfel. Danach muss settle() folgen, das die Pleite prüft. */
  function roll(g) {
    const l = loose(g);
    for (const d of l) d.f = FACES[Math.floor(g.rng() * 6)];
    g.rolls--; g.pending = true;
    return l;
  }
  function settle(g) {
    g.pending = false;
    if (counts(g).skull < bustAt(g.dice.length)) return [];
    g.phase = 'shop';
    return [{ t: 'bust', i: g.cur }, hurt(g, g.cur, BUST_DAMAGE, true), ...fallen(g)];
  }
  /** Wurf einlösen. what und mult kommen vom Münzwurf: 2 verdoppelt, 0 streicht. */
  function bank(g, what = null, mult = 1) {
    const c = counts(g), m = (f) => (what === 'all' || what === f ? mult : 1), ev = [];
    const sw = c.sword * m('sword'), sh = c.shield * m('shield'), co = c.coin * m('coin');
    if (sh) ev.push(armor(g, g.cur, sh));
    if (co) ev.push(gold(g, g.cur, co));
    if (sw) ev.push({ ...hurt(g, g.target, sw, false), swords: sw });
    g.phase = 'shop';
    return [...ev, ...fallen(g)];
  }
  const flip = (g) => g.rng() < 0.5;

  /* ---------- Markt ---------- */
  function canBuy(g, k) {
    const p = me(g);
    if (g.phase !== 'shop' || p.out || p.gold < COST[k]) return false;
    if (k === 'repair') return p.hp < g.maxHp;
    if (k === 'wall') return p.armor < MAX_ARMOR;
    if (k === 'die') return p.dice < MAX_DICE;
    if (k === 'sabotage') return g.players[g.target].armor > 0;
    return true;
  }
  function buy(g, k) {
    const p = me(g), t = g.target, ev = [];
    p.gold -= COST[k];
    if (k === 'repair') ev.push(heal(g, g.cur, 3));
    if (k === 'wall') ev.push(armor(g, g.cur, 2));
    if (k === 'arrows') ev.push(hurt(g, t, 2, false));
    if (k === 'ballista') ev.push(hurt(g, t, 4, true));
    if (k === 'sabotage') { const a = g.players[t].armor; g.players[t].armor = 0; ev.push({ t: 'sabotage', i: t, n: a }); }
    if (k === 'die') { p.dice++; ev.push({ t: 'die', i: g.cur }); }
    return [...ev, ...fallen(g)];
  }
  const spin = (g) => Math.floor(g.rng() * WHEEL.length);
  const land = (g, idx) => { const ev = WHEEL[idx].fx(g, g.cur, g.target); return [...ev, ...fallen(g)]; };

  function endTurn(g) {
    const nx = nextAlive(g, g.cur);
    if (nx <= g.cur) g.round++;
    g.cur = nx;
    return startTurn(g, false);
  }

  const api = { FACES, COST, HP, START_GOLD, MAX_ARMOR, MAX_DICE, ROLLS, WHEEL, bustAt, newGame, me, alive, nextAlive, setTarget, counts, canRoll, canHold, canBank, canGamble, roll, settle, bank, flip, canBuy, buy, spin, land, endTurn };
  if (typeof module !== 'undefined') module.exports = api; else window.Rules = api;
}
