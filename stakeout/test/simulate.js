/* Lässt Bots gegeneinander spielen und zeigt, ob das Spiel fair und spannend ist. Aufruf: node test/simulate.js [Partien] */
const R = require('../rules.js'), B = require('../bot.js');
const N = +process.argv[2] || 200;
function match(n, opts = {}) {
  const s = R.newGame(Array(n).fill(true), opts), levels = opts.levels, t = { duels: 0, taken: 0, acts: 0, cards: 0, mid: null, last: null };
  while (!s.over) {
    s.level = levels ? levels[s.cur] : 'normal';
    const a = B.next(s); t.acts++;
    if (a.do === 'place') R.place(s, a.k, a.n);
    if (a.do === 'card') { R.play(s, a.id, a.k); t.cards++; }
    if (a.do === 'attack') {
      R.attack(s, a.k, a.n, a.load); if (levels) s.level = levels[s.duel.def];
      const d = B.defence(s); R.defend(s, d.n, d.load); R.spin(s);
      while (s.duel.stage === 'again') { R.again(s, B.again(s)); if (s.duel.stage === 'spin') R.spin(s); }
      t.duels++; t.taken += s.duel.attWins; R.settle(s);
    }
    if (a.do === 'end') { R.endTurn(s); if (!t.mid && s.round > s.rounds / 2) t.mid = R.ranking(s)[0]; if (!t.last && s.round === s.rounds) t.last = R.ranking(s); }
    for (const [k, h] of Object.entries(s.hexes)) if (h.chips > R.CAP || (h.owner !== null) !== (h.chips > 0)) throw new Error('Feld kaputt ' + k + JSON.stringify(h));
    if (s.players.some((p) => p.bank < 0 || p.cards.length > R.HAND)) throw new Error('Kasse kaputt');
  }
  const w = s.players.map((_, i) => R.worth(s, i)).sort((a, b) => b - a);
  return { s, t, margin: w[0] - w[1], top: w[0] };
}
const pct = (x) => (100 * x).toFixed(0) + ' %', avg = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const JOBS = {
  ...Object.fromEntries([2, 3, 4, 5, 6].map((n) => [`${n} Spieler`, () => {
    const M = n > 4 ? Math.ceil(N / 2) : N, r = Array.from({ length: M }, () => match(n)), win = Array(n).fill(0), all = (x, k) => x.s.players.reduce((a, p) => a + p[k], 0); r.forEach((x) => win[x.s.winner]++);
    return `Siege nach Reihenfolge ${win.map((x) => pct(x / M)).join(' ')} | Duelle ${avg(r.map((x) => x.t.duels)).toFixed(1)}, erobert ${pct(avg(r.map((x) => x.t.taken / Math.max(1, x.t.duels))))} | Tricks ${avg(r.map((x) => x.t.cards)).toFixed(1)} | Tresore ${avg(r.map((x) => all(x, 'heists'))).toFixed(1)} | raus ${avg(r.map((x) => x.s.players.filter((p) => p.out).length)).toFixed(2)} | Jackpots ${avg(r.map((x) => all(x, 'pots'))).toFixed(1)} | wer zur Halbzeit führt, gewinnt ${pct(avg(r.map((x) => +(x.t.mid === x.s.winner))))} | Vorsprung ${avg(r.map((x) => x.margin)).toFixed(0)} bei ${avg(r.map((x) => x.top)).toFixed(0)}`;
  }])),
  ...Object.fromEntries([['normal', 'easy'], ['hard', 'normal']].map(([a, b]) => [`${a} gegen ${b}`, () => {
    let w = 0; for (let i = 0; i < N; i++) { const l = i % 2 ? [a, b] : [b, a]; w += l[match(2, { levels: l }).s.winner] === a; }
    return pct(w / N);
  }])),
  Hausregeln: () => Object.keys(R.HOUSE).map((h) => { const r = Array.from({ length: Math.ceil(N / 7) }, () => match(3, { house: h })); return `${h} ${avg(r.map((x) => x.top)).toFixed(0)}`; }).join(', '),
};
if (require.main === module) {
  const { Worker, isMainThread, workerData } = require('worker_threads');
  if (isMainThread) { // jeder Teil rechnet für sich, höchstens vier gleichzeitig
    const todo = Object.keys(JOBS), go = () => { const j = todo.shift(); if (j) new Worker(__filename, { argv: [N], workerData: j }).on('exit', go); };
    for (let i = 0; i < 4; i++) go();
  } else console.log(`${workerData}: ${JOBS[workerData]()}`);
}
module.exports = { match };
