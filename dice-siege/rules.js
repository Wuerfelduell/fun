/* Dice Siege, die Regeln. Ohne Anzeige, damit Spiel und Simulation (test/simulate.js) dieselben benutzen.
   Jede Funktion ändert den Spielstand g und gibt zurück, was dabei passiert ist: eine Liste von Ereignissen.
   Zwei Spielarten: 'siege' (jeder gegen jeden) und 'dragon' (alle zusammen gegen einen Drachen, der als letzter Eintrag in g.players sitzt). */
{
  const FACES = ['sword', 'sword', 'shield', 'coin', 'coin', 'skull'];
  const COST = { repair: 3, wall: 2, arrows: 2, ballista: 5, sabotage: 4, die: 7, wheel: 3 };
  const MAX_ARMOR = 8, MAX_DICE = 10, START_DICE = 5, ROLLS = 3, BUST_DAMAGE = 2, FURY = 11;
  /* Leben je Burg und Startgold je Platz, nach Zahl der Burgen. Beides per Simulation eingestellt:
     Die Reihenfolge soll möglichst egal sein, und zu viert soll es nicht ewig dauern. */
  const HP = { 1: 50, 2: 55, 3: 48, 4: 38, 5: 32, 6: 28 }, HUNT_HP = { 1: 40, 2: 38, 3: 34, 4: 30, 5: 28, 6: 26 }; // HUNT_HP: gegen den Drachen
  const START_GOLD = { 1: [4], 2: [3, 5], 3: [4, 6, 8], 4: [3, 6, 8, 10], 5: [5, 6, 7, 7, 7], 6: [5, 7, 7, 7, 7, 7] };

  /* Burgherren: jede Burg hat einen, jeder kann etwas anderes. */
  const LORDS = {
    blech: { name: 'Blech', full: 'Graf Blech', text: 'Bekommt jeden Zug 1 Rüstung.' },
    geiz: { name: 'Geiz', full: 'Gräfin Geiz', text: 'Bekommt jeden Zug 1 Gold extra.' },
    wut: { name: 'Wut', full: 'Herzog Wut', text: 'Ab 3 Schwertern macht der Wurf 2 Schaden mehr.' },
    fortuna: { name: 'Fortuna', full: 'Fürstin Fortuna', text: 'Gewinnt Doppelt oder nichts öfter: 56 statt 50 %.' },
    bruch: { name: 'Bruch', full: 'Baron Bruch', text: 'Hält einen Totenkopf mehr aus, und jeder zahlt ihm beim Kassieren 1 Gold.' },
    salbe: { name: 'Salbe', full: 'Äbtissin Salbe', text: 'Heilt jeden Zug 1 Leben.' },
    finger: { name: 'Langfinger', full: 'Prinz Langfinger', text: 'Klaut dem Ziel 1 Gold, wenn er Schwerter kassiert.' },
    eile: { name: 'Eile', full: 'Markgräfin Eile', text: 'Jeder Wurf, den sie nicht braucht, zahlt 1 Gold.' },
  };
  /* Ereignisse: ab Runde 3 jede zweite Runde eins. now wirkt sofort, die anderen gelten für die ganze Runde. */
  const NEWS = {
    market: { name: 'Markttag', text: 'Alles am Markt kostet diese Runde 1 Gold weniger.' },
    fog: { name: 'Nebel', text: 'Diese Runde trifft nur jedes zweite Schwert.' },
    moon: { name: 'Vollmond', text: 'Beim Kassieren zahlt jeder Totenkopf 2 Gold.' },
    rage: { name: 'Angriffslust', text: 'Diese Runde macht jeder Wurf mit Schwertern 2 Schaden mehr.' },
    curse: { name: 'Fluch', text: 'Eine Pleite kostet diese Runde 5 Leben statt 2.' },
    rain: { name: 'Goldregen', text: 'Jede Burg bekommt 3 Gold.', now: true },
    storm: { name: 'Sturm', text: 'Jede Burg verliert die Hälfte ihrer Rüstung.', now: true },
    feast: { name: 'Burgfest', text: 'Jede Burg heilt 3 Leben.', now: true },
  };
  /* Drachen: Leben gegen 1 bis 6 Burgen, Grundschaden, Wut (alle so viele Runden 1 Schaden mehr) */
  const DRAGONS = [
    { name: 'Lindwürmchen', hp: [42, 84, 104, 120, 120, 128], dmg: 6, fury: 4 },
    { name: 'Feuerzeug', hp: [47, 94, 117, 135, 135, 144], dmg: 6.2, fury: 4 },
    { name: 'Dampfnudel', hp: [52, 105, 130, 150, 150, 160], dmg: 6.1, fury: 3 },
    { name: 'Brandmeister', hp: [57, 116, 143, 165, 165, 176], dmg: 6.2, fury: 3 },
    { name: 'Weltuntergang', hp: [62, 126, 156, 180, 180, 192], dmg: 5.6, fury: 2 },
  ];

  const CROWD = { 1: 0.95, 2: 1.85, 3: 1.3, 4: 1.65, 5: 1.4, 6: 1.65 }; // Drachenschaden nach Zahl der Burgen, die noch stehen

  /** So viele Totenköpfe sind eine Pleite: 5 Würfel 3, 6 bis 7 Würfel 4, 8 bis 9 Würfel 5, 10 Würfel 6. */
  const bustAt = (n) => 3 + Math.max(0, Math.floor((n - 4) / 2));
  const bust = (g) => bustAt(g.dice.length) + (me(g).lord === 'bruch' ? 1 : 0);
  /** Gleiche Würfel bringen mehr: Dreier +1, Vierer +2, Fünfer +4, ab sechs +6. */
  const combo = (n) => (n < 3 ? 0 : [1, 2, 4, 6][Math.min(3, n - 3)]);

  /** seats: ein Eintrag je Burg, true heißt Bot. opts: { rng, lords: [id], mode, level (0 bis 4), news, first } */
  function newGame(seats, opts = {}) {
    const n = seats.length, dragon = opts.mode === 'dragon', hp = (dragon ? HUNT_HP : HP)[n], first = (opts.first || 0) % n, d = DRAGONS[opts.level || 0];
    const g = {
      n, rng: opts.rng || Math.random, mode: dragon ? 'dragon' : 'siege', level: opts.level || 0, news: opts.news !== false, event: null, lastEvent: null,
      maxHp: hp, first, cur: first, target: dragon ? n : (first + 1) % n, ally: first, round: 1, turns: 0, phase: 'roll', rolls: ROLLS, dice: [], pending: false, winner: null, won: false, over: false,
      players: seats.map((bot, i) => ({ bot: !!bot, lord: (opts.lords && opts.lords[i]) || null, hp, max: hp, armor: 0, gold: START_GOLD[n][(i - first + n) % n], dice: START_DICE, out: false, dealt: 0, busts: 0, bets: 0, best: 0 })),
    };
    if (dragon) { const life = d.hp[n - 1]; g.players.push({ dragon: true, bot: true, hp: life, max: life, armor: 0, gold: 99, dice: 0, out: false }); plan(g); }
    startTurn(g, true);
    return g;
  }
  const me = (g) => g.players[g.cur];
  const boss = (g) => (g.mode === 'dragon' ? g.players[g.n] : null);
  const alive = (g) => g.players.map((p, i) => i).filter((i) => i < g.n && !g.players[i].out);
  function nextAlive(g, i) { for (let k = 1; k <= g.n; k++) { const j = (i + k) % g.n; if (!g.players[j].out) return j; } return i; }

  function startTurn(g, first) {
    const p = me(g), ev = [];
    g.phase = 'roll'; g.rolls = ROLLS; g.pending = false; g.turns++; g.ally = g.cur;
    g.dice = Array.from({ length: p.dice }, () => ({ f: null, held: false }));
    if (!first) {
      p.gold++;
      if (g.n > 2 && g.mode === 'siege') { // Trostgold für die Burg, die allein am wenigsten Leben hat
        const l = alive(g).map((i) => g.players[i].hp), low = Math.min(...l);
        if (p.hp === low && l.filter((x) => x === low).length === 1) { p.gold++; ev.push({ t: 'underdog', i: g.cur }); }
      }
      if (p.lord === 'geiz') p.gold++;
    }
    if (p.lord === 'blech') ev.push(armor(g, g.cur, 1));
    if (p.lord === 'salbe') ev.push(heal(g, g.cur, 1));
    if (g.mode === 'dragon') g.target = g.n;
    else if (g.target === g.cur || g.players[g.target].out) g.target = nextAlive(g, g.cur);
    return ev;
  }
  /** Gegen den Drachen zielt man nicht auf Burgen, sondern wählt, wen man schützt. */
  function setTarget(g, i) {
    if (g.over || !g.players[i] || g.players[i].out || i >= g.n) return false;
    if (g.mode === 'dragon') { g.ally = i; return true; }
    if (i === g.cur) return false;
    g.target = i; return true;
  }

  /* ---------- Wirkungen ---------- */
  function hurt(g, i, n, pierce) {
    const p = g.players[i], blocked = pierce ? 0 : Math.min(p.armor, n), dealt = Math.min(p.hp, n - blocked);
    p.armor -= blocked; p.hp -= dealt;
    if (i !== g.cur && !me(g).out) me(g).dealt = (me(g).dealt || 0) + dealt;
    return { t: 'hurt', i, blocked, n: dealt };
  }
  const heal = (g, i, n) => { const p = g.players[i], a = Math.min(n, p.max - p.hp); p.hp += a; return { t: 'heal', i, n: a }; };
  const armor = (g, i, n) => { const p = g.players[i], a = Math.max(0, Math.min(n, MAX_ARMOR - p.armor)); p.armor += a; return { t: 'armor', i, n: a }; };
  const gold = (g, i, n) => { g.players[i].gold += n; return { t: 'gold', i, n }; };

  const WHEEL = [
    { id: 'jackpot', fx: (g, a) => [gold(g, a, 8)] },
    { id: 'nothing', fx: () => [] },
    { id: 'fireball', fx: (g, a, b) => [hurt(g, b, 5, true)] },
    { id: 'stone', fx: (g, a) => [armor(g, a, 3)] },
    { id: 'backfire', fx: (g, a) => [hurt(g, a, 3, true)] },
    { id: 'thief', fx: (g, a, b) => { const s = Math.min(3, g.players[b].gold); return [gold(g, b, -s), gold(g, a, s)]; } },
    { id: 'quake', fx: (g) => [...alive(g), ...(boss(g) ? [g.n] : [])].map((i) => hurt(g, i, 3, true)) },
    { id: 'blessing', fx: (g, a) => [heal(g, a, 4)] },
    { id: 'bankrupt', fx: (g, a) => [gold(g, a, -g.players[a].gold)] },
    { id: 'lightning', fx: (g, a, b) => [hurt(g, b, 2, true)] },
    { id: 'lucky', fx: (g, a) => { const p = g.players[a]; if (p.dice >= MAX_DICE) return [gold(g, a, 4)]; p.dice++; return [{ t: 'die', i: a }]; } },
    { id: 'meteor', fx: (g, a, b) => [hurt(g, b, 7, true)] },
  ];

  /** Gefallene Burgen aussortieren und schauen, ob das Spiel vorbei ist. */
  function fallen(g) {
    const ev = [], b = boss(g);
    if (b && b.hp <= 0 && !b.out) { b.out = true; g.over = g.won = true; g.phase = 'over'; return [{ t: 'slain' }, { t: 'over', winner: null }]; }
    g.players.forEach((p, i) => { if (i < g.n && !p.out && p.hp <= 0) { p.out = true; ev.push({ t: 'fall', i }); } });
    if (!ev.length || g.over) return ev;
    const left = alive(g), humans = g.players.some((p) => !p.bot);
    if (left.length <= (b ? 0 : 1)) { g.over = true; g.winner = b ? null : left.length ? left[0] : g.cur; }
    else if (humans && left.every((i) => g.players[i].bot)) { g.over = true; g.winner = null; } // nur noch Bots: niemand muss ihnen zusehen
    if (g.over) { g.phase = 'over'; ev.push({ t: 'over', winner: g.winner }); return ev; }
    if (!b && g.players[g.target].out) g.target = nextAlive(g, g.cur);
    if (g.players[g.ally].out) g.ally = g.cur;
    if (me(g).out) g.phase = 'shop';
    return ev;
  }

  /* ---------- Würfeln ---------- */
  const counts = (g) => { const c = { sword: 0, shield: 0, coin: 0, skull: 0 }; for (const d of g.dice) if (d.f) c[d.f]++; return c; };
  const loose = (g) => g.dice.filter((d) => !d.held && d.f !== 'skull');
  const canRoll = (g) => g.phase === 'roll' && !g.pending && g.rolls > 0 && loose(g).length > 0;
  const fresh = (g) => !g.dice.some((d) => d.f);
  const canHold = (g, i) => g.phase === 'roll' && !g.pending && g.rolls > 0 && !fresh(g) && !!g.dice[i] && g.dice[i].f !== 'skull';
  const canBank = (g) => g.phase === 'roll' && !g.pending && !fresh(g);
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
    if (counts(g).skull < bust(g)) return [];
    g.phase = 'shop'; me(g).busts++;
    return [{ t: 'bust', i: g.cur }, hurt(g, g.cur, g.event === 'curse' ? 5 : BUST_DAMAGE, true), ...fallen(g)];
  }
  /** Was der Wurf beim Kassieren bringt, mit Kombos, Burgherr und Ereignis. */
  function yields(g, c = counts(g), left = g.rolls) {
    let s = c.sword + combo(c.sword), coin = c.coin + combo(c.coin);
    if (c.sword) {
      if (me(g).lord === 'wut' && c.sword >= 3) s += 2;
      if (g.event === 'rage') s += 2;
      if (g.event === 'fog') s = Math.ceil(s / 2);
    }
    if (g.event === 'moon') coin += 2 * c.skull;
    if (me(g).lord === 'bruch') coin += c.skull;
    if (me(g).lord === 'eile') coin += left;
    return { sword: s, shield: c.shield + combo(c.shield), coin };
  }
  /** Wurf einlösen. what und mult kommen vom Münzwurf: 2 verdoppelt, 0 streicht. */
  function bank(g, what = null, mult = 1) {
    const y = yields(g), m = (f) => (what === 'all' || what === f ? mult : 1), ev = [], p = me(g);
    const sw = y.sword * m('sword'), sh = y.shield * m('shield'), co = y.coin * m('coin');
    if (what) p.bets += mult ? 1 : 0;
    if (sh) ev.push(armor(g, g.ally, sh));
    if (co) ev.push(gold(g, g.cur, co));
    if (sw) {
      const h = { ...hurt(g, g.target, sw, false), swords: sw }; ev.push(h); p.best = Math.max(p.best, h.n + h.blocked);
      if (p.lord === 'finger') { const s = Math.min(1, g.players[g.target].gold); if (s) ev.push(gold(g, g.target, -s), gold(g, g.cur, s)); }
    }
    g.phase = 'shop';
    return [...ev, ...fallen(g)];
  }
  const luck = (g) => (me(g).lord === 'fortuna' ? 0.56 : 0.5);
  const flip = (g) => g.rng() < luck(g);

  /* ---------- Markt ---------- */
  const cost = (g, k) => COST[k] - (g.event === 'market' ? 1 : 0);
  function canBuy(g, k) {
    const p = me(g), a = g.players[g.ally];
    if (g.phase !== 'shop' || p.out || p.gold < cost(g, k)) return false;
    if (k === 'repair') return a.hp < a.max;
    if (k === 'wall') return a.armor < MAX_ARMOR;
    if (k === 'die') return p.dice < MAX_DICE;
    if (k === 'sabotage') return g.players[g.target].armor > 0;
    return true;
  }
  function buy(g, k) {
    const p = me(g), t = g.target, ev = [];
    p.gold -= cost(g, k);
    if (k === 'repair') ev.push(heal(g, g.ally, 3));
    if (k === 'wall') ev.push(armor(g, g.ally, 2));
    if (k === 'arrows') ev.push(hurt(g, t, 2, false));
    if (k === 'ballista') ev.push(hurt(g, t, 4, true));
    if (k === 'sabotage') { const a = g.players[t].armor; g.players[t].armor = 0; ev.push({ t: 'sabotage', i: t, n: a }); }
    if (k === 'die') { p.dice++; ev.push({ t: 'die', i: g.cur }); }
    return [...ev, ...fallen(g)];
  }
  const spin = (g) => Math.floor(g.rng() * WHEEL.length);
  const land = (g, idx) => { const ev = WHEEL[idx].fx(g, g.cur, g.target); return [...ev, ...fallen(g)]; };

  /* ---------- Drache ---------- */
  /** Der Drache sagt vorher an, was er am Ende der Runde tut. Je zwei Burgen holt er einmal aus. */
  function plan(g) {
    const d = DRAGONS[g.level], b = boss(g), l = alive(g), n = (d.dmg + Math.floor((g.round - 1) / d.fury)) * CROWD[l.length], pool = [...l];
    b.plans = [];
    for (let k = 0; k < Math.ceil(l.length / 2); k++) {
      const i = pool.splice(Math.floor(g.rng() * pool.length), 1)[0], u = g.rng(), one = b.plans.some((p) => !['fire', 'bite'].includes(p.do));
      if (g.round === 1 || one || u < 0.45) b.plans.push({ do: 'fire', i, n: Math.round(n) + 2 });
      else if (u < 0.65 && l.length > 1) b.plans.push({ do: 'sweep', n: Math.round(n * 0.55) + 1 });
      else if (u < 0.82) b.plans.push({ do: 'bite', i, n: Math.round(n * 0.7) });
      else if (u < 0.92 || b.hp > b.max * 0.7) b.plans.push({ do: 'scales', n: 2 + g.level + 2 * l.length });
      else b.plans.push({ do: 'nap', n: (3 + g.level) * l.length });
    }
  }
  /** Was der Drache der Burg i in dieser Runde antun will, nach Abzug ihrer Rüstung. */
  function threat(g, i, armored = true) {
    const b = boss(g); let a = armored ? g.players[i].armor : 0, n = 0;
    for (const p of b ? b.plans : []) if (p.do === 'sweep' || p.i === i) { const s = p.do === 'bite' ? 0 : Math.min(a, p.n); a -= s; n += p.n - s; }
    return n;
  }
  function dragonActs(g) {
    const b = boss(g), ev = [];
    for (const p of b.plans) {
      if (g.over) break;
      if (p.i !== undefined && g.players[p.i].out) p.i = alive(g)[0];
      ev.push({ t: 'dragon', plan: p });
      if (p.do === 'fire' || p.do === 'bite') ev.push(hurt(g, p.i, p.n, p.do === 'bite'));
      if (p.do === 'sweep') alive(g).forEach((i) => ev.push(hurt(g, i, p.n, false)));
      if (p.do === 'scales') { b.armor += p.n; ev.push({ t: 'armor', i: g.n, n: p.n }); }
      if (p.do === 'nap') ev.push(heal(g, g.n, p.n));
      ev.push(...fallen(g));
    }
    return ev;
  }

  /* ---------- Rundenwechsel ---------- */
  function newRound(g) {
    const ev = []; g.round++; g.event = null;
    if (g.news && g.round >= 3 && g.round % 2) {
      const ids = Object.keys(NEWS).filter((k) => k !== g.lastEvent), id = ids[Math.floor(g.rng() * ids.length)];
      g.event = g.lastEvent = id; ev.push({ t: 'news', id });
      if (id === 'rain') alive(g).forEach((i) => ev.push(gold(g, i, 3)));
      if (id === 'feast') alive(g).forEach((i) => ev.push(heal(g, i, 3)));
      if (id === 'storm') alive(g).forEach((i) => { const p = g.players[i], a = Math.ceil(p.armor / 2); if (a) { p.armor -= a; ev.push({ t: 'armor', i, n: -a }); } });
      if (NEWS[id].now) g.event = null;
    }
    /* Damit sich niemand ewig einmauert: Irgendwann bröckeln alle Burgen, eine letzte Mauer bleibt aber stehen. */
    if (g.mode === 'siege' && g.round >= FURY) {
      const n = g.round - FURY + 1; ev.push({ t: 'fury', n });
      alive(g).forEach((i) => { const p = g.players[i], a = Math.min(n, p.hp - 1); if (a > 0) { p.hp -= a; ev.push({ t: 'hurt', i, blocked: 0, n: a }); } });
    }
    return ev;
  }
  function endTurn(g) {
    const ev = [], order = (i) => (i - g.first + g.n) % g.n; let nx = nextAlive(g, g.cur);
    if (order(nx) <= order(g.cur)) {
      if (boss(g)) { ev.push(...dragonActs(g)); if (g.over) return ev; nx = g.players[g.first].out ? nextAlive(g, g.first) : g.first; }
      ev.push(...newRound(g));
      if (boss(g)) plan(g);
    }
    g.cur = nx;
    return [...ev, { t: 'turn', i: nx }, ...startTurn(g, false)];
  }

  const api = {
    FACES, COST, HP, START_GOLD, MAX_ARMOR, MAX_DICE, ROLLS, WHEEL, LORDS, NEWS, DRAGONS, FURY, bustAt, bust, threat, combo, yields, luck, cost, boss, newGame, me, alive, nextAlive, setTarget,
    counts, fresh, canRoll, canHold, canBank, canGamble, roll, settle, bank, flip, canBuy, buy, spin, land, endTurn,
  };
  if (typeof module !== 'undefined') module.exports = api; else window.Rules = api;
}
