// Regeln von Futterneid. Reine Spiellogik ohne Oberfläche, läuft auch in Node.
(function (root) {
  const KARTEN = typeof module !== 'undefined' ? require('./map.js') : root.KARTEN;
  // Alles zur gerade gespielten Karte. NAH2: Felder, die genau einen Sprung über ein anderes Feld entfernt sind.
  let KARTE, F, N, ISL, NB, MEMBERS, GEBIET, NAH2;
  function nimm(k) {
    KARTE = KARTEN[k] || KARTEN[0]; F = KARTE.fields; N = F.length; ISL = KARTE.islands; NB = F.map(f => f.nb); GEBIET = F.map(f => f.island);
    MEMBERS = ISL.map((_, k) => F.map((f, i) => f.island === k ? i : -1).filter(i => i >= 0));
    NAH2 = NB.map((nb, i) => [...new Set(nb.flatMap(j => NB[j]))].filter(j => j !== i && !nb.includes(j)));
  }
  nimm(0);
  // Tierkräfte (Nummer = Tier): Krabben verteidigen sich einmal je Runde auch allein mit 2 Würfeln, Wale
  // bekommen bei der ersten Eroberung im Zug eine Truppe dazu, Enten verschieben überallhin und
  // unterwegs kommt eine dazu, Frösche springen beim Angreifen auch über ein Feld hinweg,
  // und ihr erster Sprung im Zug gewinnt bei Gleichstand. Schweinen wird einmal im Zug ein Wurf ohne Treffer
  // erlassen, und wer Quallen als Erster in einer Runde ein Feld abnimmt, verliert dabei eine Truppe.
  const KRABBE = 0, WAL = 1, ENTE = 2, FROSCH = 3, SCHWEIN = 4, QUALLE = 5;
  const kann = (s, p, t) => !!s.kraft && s.players[p].animal === t;
  const SETS = [4, 6, 8, 10, 12, 15];                         // Wert der eingelösten Kartensätze, danach je 5 mehr bis 30
  const setValue = n => n < SETS.length ? SETS[n] : Math.min(30, 15 + 5 * (n - SETS.length + 1));
  // Kurze Partie: Wer so viele Felder hält, bis er wieder dran ist, gewinnt (nach Anzahl der Spieler)
  // Das Ziel sinkt jede Runde um eins, damit die Partie sicher endet.
  const SHORT = { 2: .75, 3: .5834, 4: .5, 5: .375, 6: .3334 };
  // Lange Partie: alle Felder, erst ab Runde lang(P) sinkt das Ziel ebenfalls. Zu fünft und sechst dauert eine Runde
  // länger, da sinkt es früher und schneller.
  const lang = P => P > 4 ? 6 : 12, tempo = P => P > 4 ? 2 : 1;
  const goalAt = (P, round, short) => Math.max(Math.floor(N / P) + (round > (P > 4 ? 6 : 14) ? 1 : 2), short ? Math.round(N * SHORT[P]) + 1 - round : N - Math.max(0, round + 1 - lang(P)) * tempo(P));
  const START = 1.5;                                          // Zusatztruppen je Feld beim Start

  const count = (s, p) => { let n = 0; for (let i = 0; i < N; i++) if (s.own[i] === p) n++; return n; };
  const troops = (s, p) => { let n = 0; for (let i = 0; i < N; i++) if (s.own[i] === p) n += s.arm[i]; return n; };
  const holds = (s, p, k) => MEMBERS[k].every(i => s.own[i] === p);
  const bonus = (s, p) => ISL.reduce((n, isl, k) => n + (holds(s, p, k) ? isl.bonus : 0), 0);
  const income = (s, p) => Math.max(3, Math.floor(count(s, p) / 3)) + bonus(s, p) + (s.players[p].plus || 0);
  const alive = s => s.players.filter(p => p.alive).length;

  function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const COMP = (P, p) => Math.floor(p * (P === 2 ? 3 : P === 6 && N < 30 ? .7 : 1) * N / 24);               // Ausgleich für spätere Sitze
  // opts: { players: [{ animal, kind: 'mensch'|'bot', level, start?, plus? }], short, karte, kraft, first?, rnd? }
  // start: zusätzliche Starttruppen, plus: zusätzliche Verstärkung in jedem Zug
  function create(opts) {
    nimm(opts.karte || 0);
    const rnd = opts.rnd || Math.random, P = opts.players.length, first = opts.first === undefined ? Math.floor(rnd() * P) : opts.first;
    const s = {
      v: 2, karte: opts.karte || 0, kraft: !!opts.kraft, schale: null, weg: {}, mark: opts.players.map(() => false), players: opts.players.map(p => ({ ...p, alive: true, cards: [], luck: 0, taken: 0, lost: 0 })),
      own: Array(N).fill(-1), arm: Array(N).fill(1), turn: first, first, round: 1, phase: 'place', pool: 0, placed: [],
      won: false, sets: 0, pending: null, short: !!opts.short, goal: goalAt(P, 1, opts.short), winner: -1,
    };
    // Mehrere Verteilungen auslosen und die ausgeglichenste nehmen: niemand startet mit fast fertiger Insel.
    // Geht es nicht auf, bekommen die ein Feld mehr, die später dran sind.
    let best = null;
    for (let t = 0; t < 40; t++) {
      const own = Array(N); shuffle([...Array(N).keys()], rnd).forEach((f, i) => own[f] = N % P ? (first + P - 1 - i % P) % P : i % P);
      let bad = 0; const per = Array(P).fill(0);
      MEMBERS.forEach((m, k) => { for (let p = 0; p < P; p++) { const n = m.filter(i => own[i] === p).length, q = n / m.length; per[p] += q * q * ISL[k].bonus; if (q > .7) bad += 2; if (q === 1) bad += 20; } });
      bad += Math.max(...per) - Math.min(...per);
      if (!best || bad < best.bad) best = { bad, own };
    }
    s.own = best.own;
    // Starttruppen: jeder gleich viele, höchstens 5 je Feld. Wer später dran ist, bekommt etwas mehr.
    for (let p = 0; p < P; p++) {
      const mine = s.own.map((o, i) => o === p ? i : -1).filter(i => i >= 0);
      let extra = Math.round(N / P * (1 + START)) - mine.length + COMP(P, (p - first + P) % P) + (s.players[p].start || 0);
      while (extra > 0) { const f = mine[Math.floor(rnd() * mine.length)]; if (s.arm[f] < 5 || !mine.some(i => s.arm[i] < 5)) { s.arm[f]++; extra--; } }
    }
    begin(s);
    return s;
  }
  // Hat p das Ziel am Ende seines letzten Zuges erreicht und hält es noch? Dann gewinnt p, sobald p wieder dran ist.
  const holding = (s, p) => s.players[p].alive && s.mark[p] && count(s, p) >= s.goal;
  function finish(s, p) { s.phase = 'over'; s.winner = p; s.pending = null; }
  // Spielstände aus der ersten Fassung kennen neue Angaben noch nicht
  function lade(s) { nimm(s.karte || 0); s.weg = s.weg || {}; if (s.schale === undefined) s.schale = null; return s; }
  function begin(s) {
    if (holding(s, s.turn)) return finish(s, s.turn);
    s.mark[s.turn] = false;
    s.phase = 'place'; s.pool = income(s, s.turn); s.placed = []; s.won = false; s.pending = null;
    if (s.players[s.turn].animal === KRABBE) s.schale = null;
    if (s.players[s.turn].animal === QUALLE) s.nessel = false;
    s.satz = s.glueck = false;
  }

  // Karten: 0 Gabel, 1 Messer, 2 Löffel. Satz = drei gleiche oder drei verschiedene.
  const isSet = c => c.length === 3 && (new Set(c).size === 1 || new Set(c).size === 3);
  function findSet(cards) {
    for (let a = 0; a < cards.length; a++) for (let b = a + 1; b < cards.length; b++) for (let c = b + 1; c < cards.length; c++) if (isSet([cards[a], cards[b], cards[c]])) return [a, b, c];
    return null;
  }
  const mustTrade = s => s.phase === 'place' && s.players[s.turn].cards.length >= 5;
  // faktor: 1 normal, beim Zocken 2 oder 0
  function trade(s, idx, faktor = 1) {
    const pl = s.players[s.turn];
    if (s.phase !== 'place' || !isSet(idx.map(i => pl.cards[i]))) return 0;
    pl.cards = pl.cards.filter((_, i) => !idx.includes(i));
    const v = setValue(s.sets++) * faktor; s.pool += v; return v;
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

  const springt = (s, a, b) => kann(s, s.own[a], FROSCH) && NAH2[a].includes(b);
  const frisch = (s, a, b) => !s.satz && springt(s, a, b);   // der erste Sprung im Zug
  const canAttack = (s, a, b) => s.phase === 'attack' && !s.pending && s.own[a] === s.turn && s.own[b] !== s.turn && s.arm[a] > 1 && (NB[a].includes(b) || springt(s, a, b));
  const ziele = (s, a) => [...NB[a], ...(kann(s, s.own[a], FROSCH) ? NAH2[a] : [])].filter(b => s.own[b] !== s.own[a]);
  // Erwartete Verluste des Verteidigers minus des Angreifers je Wurf, für die Glücksstatistik
  // je Wurf mit a gegen d Würfel, bei dem höchstens m Paare zählen (Schlüssel 'adm', mit 's' beim ersten
  // Froschsprung im Zug: da gewinnt bei Gleichstand der Angriff)
  const EXP = {};
  for (let a = 1; a <= 3; a++) for (let d = 1; d <= 2; d++) for (let m = 1; m <= Math.min(a, d); m++) for (const s of ['', 's']) {
    const tot = 6 ** (a + d), res = {}; let mean = 0;
    for (let i = 0; i < tot; i++) {
      let x = i; const A = [], D = [];
      for (let j = 0; j < a; j++) { A.push(x % 6); x = Math.floor(x / 6); }
      for (let j = 0; j < d; j++) { D.push(x % 6); x = Math.floor(x / 6); }
      A.sort((p, q) => q - p); D.sort((p, q) => q - p);
      let la = 0, ld = 0; for (let j = 0; j < m; j++) A[j] + (s ? 1 : 0) > D[j] ? ld++ : la++;
      res[la] = (res[la] || 0) + 1 / tot; mean += (ld - la) / tot;
    }
    EXP[a + '' + d + m + s] = { mean, p: res, m };
  }
  // Würfelzahlen: [Angriff, Verteidigung, zählende Paare]
  function wuerfel(a, d, schale) { const na = Math.min(3, a - 1), nd = schale ? 2 : Math.min(2, d); return [na, nd, Math.min(na, nd, d)]; }

  // Krabbenschale: Einmal je Runde verteidigt sich eine einzelne Krabbe mit 2 Würfeln, bis der Kampf um ihr Feld vorbei ist
  const schale = (s, b) => kann(s, s.own[b], KRABBE) && (s.schale == null || s.schale === b);
  const schwein = (s, p) => kann(s, p, SCHWEIN) && !s.glueck, nesselt = (s, q) => kann(s, q, QUALLE) && !s.nessel;
  function roll(s, a, b, rnd) {
    if (!canAttack(s, a, b)) return null;
    rnd = rnd || Math.random;
    const [na, nd, m] = wuerfel(s.arm[a], s.arm[b], schale(s, b));
    const sprung = frisch(s, a, b); if (sprung) s.satz = true;
    if (nd > s.arm[b]) s.schale = b;
    const dice = n => Array.from({ length: n }, () => 1 + Math.floor(rnd() * 6)).sort((x, y) => y - x);
    const A = dice(na), D = dice(nd); let la = 0, ld = 0;
    for (let i = 0; i < m; i++) A[i] + (sprung ? 1 : 0) > D[i] ? ld++ : la++;
    const p = s.turn, q = s.own[b], e = EXP[na + '' + nd + m + (sprung ? 's' : '')], frei = schwein(s, p), erlassen = frei && !ld;
    if (erlassen) { la = 0; s.glueck = true; }
    const diff = ld - la - e.mean - (frei ? e.p[m] * m : 0), brennt = nesselt(s, q);
    s.players[p].luck += diff; s.players[q].luck -= diff;
    s.players[p].lost += la; s.players[q].lost += ld;
    s.arm[a] -= la; s.arm[b] -= ld;
    const r = { a: A, d: D, m, sprung, erlassen, la, ld, plus: 0, nessel: 0, won: false, out: -1, over: false, foe: q };
    if (s.arm[b] === 0) {
      if (!s.won && kann(s, p, WAL)) r.plus = 1;
      r.won = true; s.won = true; s.own[b] = p; s.players[p].taken++; (s.weg[q] = s.weg[q] || []).push(b);
      const min = Math.min(na, s.arm[a] - 1) || 1, max = s.arm[a] - 1;
      s.arm[a] -= min; s.arm[b] = min + r.plus;                        // Mindestbesatzung rückt sofort ein
      if (brennt && s.arm[b] > 1) { s.arm[b]--; s.players[p].lost++; r.nessel = 1; s.nessel = true; }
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
    if (kann(s, s.own[f], ENTE)) return new Set(s.own.map((o, i) => o === s.own[f] && i !== f ? i : -1).filter(i => i >= 0));
    const seen = new Set([f]), st = [f];
    while (st.length) for (const o of NB[st.pop()]) if (!seen.has(o) && s.own[o] === s.own[f]) { seen.add(o); st.push(o); }
    seen.delete(f); return seen;
  }
  function move(s, a, b, n) {
    if (s.phase !== 'move' || s.own[a] !== s.turn || !reach(s, a).has(b)) return false;
    n = Math.min(n, s.arm[a] - 1); if (n < 1) return false;
    s.arm[a] -= n; s.arm[b] += n + (kann(s, s.turn, ENTE) ? 1 : 0); endTurn(s); return true;
  }
  function endTurn(s, rnd) {
    if (s.phase === 'over') return null;
    if (s.pending) follow(s, 0);
    s.weg[s.turn] = [];
    let card = null;
    if (s.won) { card = Math.floor((rnd || Math.random)() * 3); s.players[s.turn].cards.push(card); }
    s.mark[s.turn] = count(s, s.turn) >= s.goal;
    let t = s.turn;
    do { t = (t + 1) % s.players.length; if (t === s.first) { s.round++; s.goal = goalAt(s.players.length, s.round, s.short); } } while (!s.players[t].alive);
    s.turn = t; begin(s); return card;
  }

  // Siegchance: P(Angreifer mit a Truppen erobert Feld mit d), dazu erwartete Reste
  const memo = new Map();
  function odds(a, d, schale, sprung, schwein) {
    if (a > 60 || d > 60) { const f = 60 / Math.max(a, d); a = Math.max(2, Math.round(a * f)); d = Math.max(1, Math.round(d * f)); }
    if (d <= 0) return { p: 1, left: a, def: 0 };
    if (a <= 1) return { p: 0, left: 0, def: d };
    const k = a * 800 + d * 8 + (schale ? 1 : 0) + (sprung ? 2 : 0) + (schwein ? 4 : 0); let r = memo.get(k); if (r) return r;
    const e = EXP[wuerfel(a, d, schale).join('') + (sprung ? 's' : '')]; let p = 0, L = 0, D = 0;
    for (const la in e.p) { const o = schwein && +la === e.m ? odds(a, d, schale) : odds(a - la, d - (e.m - la), schale, false, schwein); p += e.p[la] * o.p; L += e.p[la] * o.p * o.left; D += e.p[la] * (1 - o.p) * o.def; }
    r = { p, left: p ? L / p : 0, def: p < 1 ? D / (1 - p) : 0 };
    memo.set(k, r); return r;
  }

  const chance = (s, a, b) => odds(s.arm[a], s.arm[b], schale(s, b), frisch(s, a, b), schwein(s, s.turn));

  const api = {
    get KARTE() { return KARTE; }, get F() { return F; }, get N() { return N; }, get NB() { return NB; }, get NAH2() { return NAH2; }, get ISL() { return ISL; }, get MEMBERS() { return MEMBERS; }, get GEBIET() { return GEBIET; },
    KARTEN, nimm, lade, kann, KRABBE, WAL, ENTE, FROSCH, SCHWEIN, QUALLE, lang, tempo, schwein, nesselt, springt, frisch, schale, ziele, chance, goalAt, holding, create, count, troops, holds, bonus, income, alive, isSet, findSet, setValue, mustTrade, trade, place, unplace, toAttack, canAttack, roll, follow, toMove, reach, move, endTurn, odds,
  };
  if (typeof module !== 'undefined') module.exports = api; else root.Regeln = api;
})(this);
