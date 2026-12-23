// Regeln von Futterneid. Reine Spiellogik ohne Oberfläche, läuft auch in Node.
(function (root) {
  const KARTE = typeof module !== 'undefined' ? require('./map.js') : root.KARTE;
  const F = KARTE.fields, N = F.length, ISL = KARTE.islands;
  const NB = F.map(f => f.nb);
  const MEMBERS = ISL.map((_, k) => F.map((f, i) => f.island === k ? i : -1).filter(i => i >= 0));
  const SETS = [4, 6, 8, 10, 12, 15];                         // Wert der eingelösten Kartensätze, danach je 5 mehr bis 30
  const setValue = n => n < SETS.length ? SETS[n] : Math.min(30, 15 + 5 * (n - SETS.length + 1));
  // Kurze Partie: Wer so viele Felder hält, bis er wieder dran ist, gewinnt (nach Anzahl der Spieler)
  // Das Ziel sinkt jede Runde um eins, damit die Partie sicher endet.
  const SHORT = { 2: 18, 3: 14, 4: 12 };
  // Lange Partie: alle Felder, erst ab Runde LONG sinkt das Ziel ebenfalls.
  const LONG = 12;
  const goalAt = (P, round, short) => Math.max(Math.floor(N / P) + 2, short ? SHORT[P] + 1 - round : N - Math.max(0, round + 1 - LONG));
  const START = 1.5;                                          // Zusatztruppen je Feld beim Start

  const count = (s, p) => { let n = 0; for (let i = 0; i < N; i++) if (s.own[i] === p) n++; return n; };
  const troops = (s, p) => { let n = 0; for (let i = 0; i < N; i++) if (s.own[i] === p) n += s.arm[i]; return n; };
  const holds = (s, p, k) => MEMBERS[k].every(i => s.own[i] === p);
  const bonus = (s, p) => ISL.reduce((n, isl, k) => n + (holds(s, p, k) ? isl.bonus : 0), 0);
  const income = (s, p) => Math.max(3, Math.floor(count(s, p) / 3)) + bonus(s, p);
  const alive = s => s.players.filter(p => p.alive).length;

  function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const COMP = (P, p) => p * (P === 2 ? 3 : 1);               // Ausgleich für spätere Sitze
  // opts: { players: [{ animal, kind: 'human'|'bot', level }], short: bool, rnd }
  function create(opts) {
    const rnd = opts.rnd || Math.random, P = opts.players.length, first = opts.first === undefined ? Math.floor(rnd() * P) : opts.first;
    const s = {
      v: 2, mark: opts.players.map(() => false), players: opts.players.map(p => ({ ...p, alive: true, cards: [], luck: 0, taken: 0, lost: 0 })),
      own: Array(N).fill(-1), arm: Array(N).fill(1), turn: first, first, round: 1, phase: 'place', pool: 0, placed: [],
      won: false, sets: 0, pending: null, short: !!opts.short, goal: goalAt(P, 1, opts.short), winner: -1,
    };
    // Mehrere Verteilungen auslosen und die ausgeglichenste nehmen: niemand startet mit fast fertiger Insel.
    let best = null;
    for (let t = 0; t < 40; t++) {
      const own = Array(N); shuffle([...Array(N).keys()], rnd).forEach((f, i) => own[f] = i % P);
      let bad = 0; const per = Array(P).fill(0);
      MEMBERS.forEach((m, k) => { for (let p = 0; p < P; p++) { const n = m.filter(i => own[i] === p).length, q = n / m.length; per[p] += q * q * ISL[k].bonus; if (q > .7) bad += 2; if (q === 1) bad += 20; } });
      bad += Math.max(...per) - Math.min(...per);
      if (!best || bad < best.bad) best = { bad, own };
    }
    s.own = best.own;
    // Starttruppen: jeder gleich viele, höchstens 5 je Feld. Wer später dran ist, bekommt etwas mehr.
    for (let p = 0; p < P; p++) {
      const mine = s.own.map((o, i) => o === p ? i : -1).filter(i => i >= 0);
      let extra = Math.round(mine.length * START) + COMP(P, (p - first + P) % P);
      while (extra > 0) { const f = mine[Math.floor(rnd() * mine.length)]; if (s.arm[f] < 5) { s.arm[f]++; extra--; } }
    }
    begin(s);
    return s;
  }
  // Hat p das Ziel am Ende seines letzten Zuges erreicht und hält es noch? Dann gewinnt p, sobald p wieder dran ist.
  const holding = (s, p) => s.players[p].alive && s.mark[p] && count(s, p) >= s.goal;
  function finish(s, p) { s.phase = 'over'; s.winner = p; s.pending = null; }
  function begin(s) {
    if (holding(s, s.turn)) return finish(s, s.turn);
    s.mark[s.turn] = false;
    s.phase = 'place'; s.pool = income(s, s.turn); s.placed = []; s.won = false; s.pending = null;
  }

  // Karten: 0 Gabel, 1 Messer, 2 Löffel. Satz = drei gleiche oder drei verschiedene.
  const isSet = c => c.length === 3 && (new Set(c).size === 1 || new Set(c).size === 3);
  function findSet(cards) {
    for (let a = 0; a < cards.length; a++) for (let b = a + 1; b < cards.length; b++) for (let c = b + 1; c < cards.length; c++) if (isSet([cards[a], cards[b], cards[c]])) return [a, b, c];
    return null;
  }
  const mustTrade = s => s.phase === 'place' && s.players[s.turn].cards.length >= 5;
  function trade(s, idx) {
    const pl = s.players[s.turn];
    if (s.phase !== 'place' || !isSet(idx.map(i => pl.cards[i]))) return 0;
    pl.cards = pl.cards.filter((_, i) => !idx.includes(i));
    const v = setValue(s.sets++); s.pool += v; return v;
  }

  function place(s, f, n) {
    n = Math.min(n, s.pool);
    if (s.phase !== 'place' || s.own[f] !== s.turn || n < 1) return 0;
    s.arm[f] += n; s.pool -= n; s.placed.push([f, n]); return n;
  }
  function unplace(s) {
    if (s.phase !== 'place' || !s.placed.length) return null;
    const [f, n] = s.placed.pop(); s.arm[f] -= n; s.pool += n; return [f, n];
  }
  function toAttack(s) { if (s.phase !== 'place' || s.pool > 0 || mustTrade(s)) return false; s.phase = 'attack'; s.placed = []; return true; }

  const canAttack = (s, a, b) => s.phase === 'attack' && !s.pending && s.own[a] === s.turn && s.own[b] !== s.turn && s.arm[a] > 1 && NB[a].includes(b);
  // Erwartete Verluste des Verteidigers minus des Angreifers je Wurf, für die Glücksstatistik
  const EXP = {};
  (function () {
    for (let a = 1; a <= 3; a++) for (let d = 1; d <= 2; d++) {
      const tot = 6 ** (a + d), res = {}; let mean = 0;
      for (let i = 0; i < tot; i++) {
        let x = i; const A = [], D = [];
        for (let j = 0; j < a; j++) { A.push(x % 6); x = Math.floor(x / 6); }
        for (let j = 0; j < d; j++) { D.push(x % 6); x = Math.floor(x / 6); }
        A.sort((p, q) => q - p); D.sort((p, q) => q - p);
        let la = 0, ld = 0; for (let j = 0; j < Math.min(a, d); j++) A[j] > D[j] ? ld++ : la++;
        res[la] = (res[la] || 0) + 1 / tot; mean += (ld - la) / tot;
      }
      EXP[a + '' + d] = { mean, p: res, m: Math.min(a, d) };
    }
  })();

  function roll(s, a, b, rnd) {
    if (!canAttack(s, a, b)) return null;
    rnd = rnd || Math.random;
    const na = Math.min(3, s.arm[a] - 1), nd = Math.min(2, s.arm[b]);
    const dice = n => Array.from({ length: n }, () => 1 + Math.floor(rnd() * 6)).sort((x, y) => y - x);
    const A = dice(na), D = dice(nd); let la = 0, ld = 0;
    for (let i = 0; i < Math.min(na, nd); i++) A[i] > D[i] ? ld++ : la++;
    const p = s.turn, q = s.own[b], diff = ld - la - EXP[na + '' + nd].mean;
    s.players[p].luck += diff; s.players[q].luck -= diff;
    s.players[p].lost += la; s.players[q].lost += ld;
    s.arm[a] -= la; s.arm[b] -= ld;
    const r = { a: A, d: D, la, ld, won: false, out: -1, over: false, foe: q };
    if (s.arm[b] === 0) {
      r.won = true; s.won = true; s.own[b] = p; s.players[p].taken++;
      const min = Math.min(na, s.arm[a] - 1) || 1, max = s.arm[a] - 1;
      s.arm[a] -= min; s.arm[b] = min;                        // Mindestbesatzung rückt sofort ein
      if (max > min) s.pending = { from: a, to: b, more: max - min };
      if (count(s, q) === 0) { r.out = q; s.players[q].alive = false; s.players[p].cards.push(...s.players[q].cards); s.players[q].cards = []; }
      if (alive(s) === 1) { finish(s, p); r.over = true; }
    }
    return r;
  }
  // Nach der Eroberung: weitere n Truppen nachziehen
  function follow(s, n) {
    const m = s.pending; if (!m) return false;
    n = Math.max(0, Math.min(n, m.more)); s.arm[m.from] -= n; s.arm[m.to] += n; s.pending = null; return true;
  }
  function toMove(s) { if (s.phase !== 'attack' || s.pending) return false; s.phase = 'move'; return true; }
  // Alle eigenen Felder, die von f aus über eigenes Gebiet erreichbar sind
  function reach(s, f) {
    const seen = new Set([f]), st = [f];
    while (st.length) for (const o of NB[st.pop()]) if (!seen.has(o) && s.own[o] === s.own[f]) { seen.add(o); st.push(o); }
    seen.delete(f); return seen;
  }
  function move(s, a, b, n) {
    if (s.phase !== 'move' || s.own[a] !== s.turn || !reach(s, a).has(b)) return false;
    n = Math.min(n, s.arm[a] - 1); if (n < 1) return false;
    s.arm[a] -= n; s.arm[b] += n; endTurn(s); return true;
  }
  function endTurn(s, rnd) {
    if (s.phase === 'over') return null;
    if (s.pending) follow(s, 0);
    let card = null;
    if (s.won) { card = Math.floor((rnd || Math.random)() * 3); s.players[s.turn].cards.push(card); }
    s.mark[s.turn] = count(s, s.turn) >= s.goal;
    let t = s.turn;
    do { t = (t + 1) % s.players.length; if (t === s.first) { s.round++; s.goal = goalAt(s.players.length, s.round, s.short); } } while (!s.players[t].alive);
    s.turn = t; begin(s); return card;
  }

  // Siegchance: P(Angreifer mit a Truppen erobert Feld mit d), dazu erwartete Reste
  const memo = new Map();
  function odds(a, d) {
    if (a > 60 || d > 60) { const f = 60 / Math.max(a, d); a = Math.max(2, Math.round(a * f)); d = Math.max(1, Math.round(d * f)); }
    if (d <= 0) return { p: 1, left: a, def: 0 };
    if (a <= 1) return { p: 0, left: 0, def: d };
    const k = a * 100 + d; let r = memo.get(k); if (r) return r;
    const e = EXP[Math.min(3, a - 1) + '' + Math.min(2, d)]; let p = 0, L = 0, D = 0;
    for (const la in e.p) { const o = odds(a - la, d - (e.m - la)); p += e.p[la] * o.p; L += e.p[la] * o.p * o.left; D += e.p[la] * (1 - o.p) * o.def; }
    r = { p, left: p ? L / p : 0, def: p < 1 ? D / (1 - p) : 0 };
    memo.set(k, r); return r;
  }

  const api = { KARTE, N, NB, ISL, MEMBERS, goalAt, holding, create, count, troops, holds, bonus, income, alive, isSet, findSet, setValue, mustTrade, trade, place, unplace, toAttack, canAttack, roll, follow, toMove, reach, move, endTurn, odds };
  if (typeof module !== 'undefined') module.exports = api; else root.Regeln = api;
})(this);
